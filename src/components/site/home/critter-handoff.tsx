"use client";

/**
 * CRITTER HANDOFF — the hero→workspace storyline.
 *
 * The scroll story in one sweep: as the hero panel holds open, the 3D
 * crew pops out of the box toward the viewer (see critter-field-3d) and
 * this layer catches them — the same characters as DOM sprites (their
 * avatar portraits), larger than life, hovering where they emerged,
 * gently bobbing, alive. Then, as the box closes and melts into the
 * canvas, they FALL — each sprite steps off its ledge, drops with real
 * gravity (accelerating downward — the scroll IS the fall), tumbles as
 * it picks up speed, and lands exactly in its agent's avatar circle in
 * the workspace cards — a soft catch, a little squash, the portrait
 * pops on (the avatar starts as an empty seat) and the sprite dissolves
 * into it.
 *
 * Everything is scrubbed by one progress value q (0 = crew at home in
 * the hero, 1 = everyone landed), so the whole choreography plays
 * forward and backward with the scrollbar — a storyline, not a movie.
 *
 * THE FALL'S CLOCK — the fall windows key off qClose, the q at which
 * the hero box starts closing (CLOSE_START of the shrink runway,
 * computed from live geometry): the crew hovers while the box holds,
 * then drops one by one as the box melts, so the eye reads "the box
 * cleans away, and they fall into their seats."
 *
 * The engine is a single rAF loop reading live geometry (no React state
 * per frame): the hero track for the expansion span, the critter canvas
 * for the emerge positions (projected through the same math the 3D
 * field uses), and the avatar elements for the landing targets. The
 * loop sleeps when q is pinned at 0 or 1 and wakes on scroll/resize.
 *
 * Reduced motion or no-WebGL (no portraits): the layer never mounts and
 * the avatars simply show their portraits.
 */

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { AGENTS, type AgentId } from "@/content/agents";
import { critterPortrait } from "../core/critter-avatar";
import {
  critterPopSpec,
  projectCritterSlots,
  type SlotProjection,
} from "./critter-field-3d";
import { heroRuntime } from "./hero-progress";

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Where on the runway the hero box starts closing (must match the
 *  Hero's CLOSE_START — the falls ride the close: the crew hovers while
 *  the box holds open, then drops as it melts away). */
const CLOSE_START = 0.78;

/** The fall's shape constants (t = the fall, 0 → 1). */
/** The step-off — the first stretch is a small lift (the hop off the
 *  ledge) before gravity takes over. */
const LIFT_T = 0.12;
const LIFT_H = 0.05;
/** The drop — accelerate (gravity) until this fraction of the fall,
 *  covering this fraction of the distance. */
const DROP_A = 0.72;
const DROP_COVER = 0.92;
/** The catch — the tail (from this fraction on) unwinds and settles. */
const CATCH_T = 0.86;

/** The gravity curve on the vertical: a small lift, then the
 *  accelerating drop, then the decelerating catch into the seat.
 *  Screen-down positive. */
function gravityY(t: number): number {
  if (t < LIFT_T) {
    return -Math.sin((t / LIFT_T) * Math.PI) * LIFT_H;
  }
  const u = (t - LIFT_T) / (1 - LIFT_T);
  if (u < DROP_A) {
    const v = u / DROP_A;
    return v * v * DROP_COVER;
  }
  const v = (u - DROP_A) / (1 - DROP_A);
  return DROP_COVER + (1 - DROP_COVER) * (1 - Math.pow(1 - v, 2));
}

/** The hero's shrink runway (must match the Hero's RUNWAY — the storyline
 *  is keyed to the same scroll span). */
const RUNWAY = 1.45;
/** Where on the runway the crew starts hopping out — as soon as the page
 *  has scrolled meaningfully, while the box still holds open. */
const START_FRAC = 0.14;
/** Where on each character's pop the DOM sprite takes over (mirrors the
 *  3D field's POP_HANDOFF — the sprite appears exactly where the 3D body
 *  is, opaque, and the body melts away under it: a relay baton pass). */
const POP_HANDOFF = 0.8;
/** Each fall lasts this much of q (staggered by index — the crew drops
 *  one by one as the box melts). */
const FALL_DUR = 0.44;
const FALL_STAGGER = 0.045;

interface Flier {
  agent: AgentId | null;
  el: HTMLImageElement;
  avatar: HTMLElement | null;
  /** emerge position + size, refreshed per frame from the projection */
  start: { x: number; y: number; size: number };
  /** frozen document-space hover point — captured the moment the pop
   *  completes, released again if the pop replays (scroll back up). */
  frozen: { x: number; y: number; size: number } | null;
  order: number;
  spin: number;
  arcSign: number;
  landed: boolean;
}

export function CritterHandoff() {
  const reduced = useReducedMotion() ?? false;
  const [portraits, setPortraits] = useState<Record<string, string | null> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // Resolve the portraits once (also the WebGL capability probe — if the
  // offscreen renderer can't produce them there is no handoff to run).
  useEffect(() => {
    if (reduced) return;
    const map: Record<string, string | null> = {};
    let any = false;
    for (const a of AGENTS) {
      map[a.id] = critterPortrait(a.id);
      if (map[a.id]) any = true;
    }
    setPortraits(any ? map : null);
  }, [reduced]);

  // The engine — mounts only when portraits exist and motion is allowed.
  useEffect(() => {
    if (reduced || !portraits || !rootRef.current) return;
    const root = rootRef.current;

    const track = document.querySelector<HTMLElement>("#home-hero .scroll-expand__track");
    const field = document.querySelector<HTMLElement>("#home-hero .hero-agent-field");
    const workspace = document.querySelector<HTMLElement>("#agent-workspace");
    if (!track || !field || !workspace) return;

    // Avatars sit in the body while the handoff runs (portraits appear
    // only when their character lands).
    document.body.classList.add("dx-handoff");

    const mobile = () => window.matchMedia("(max-width: 812px)").matches;

    // ── The fliers ─────────────────────────────────────────────
    // One per agent (the five). The bean — the crew's friend, no agent,
    // no avatar — stays in the 3D field and pops out with everyone
    // without a DOM flight.
    const fliers: Flier[] = [];
    const flierEls: HTMLImageElement[] = [];
    for (const a of AGENTS) {
      const url = portraits[a.id];
      if (!url) continue;
      const img = document.createElement("img");
      img.src = url;
      img.alt = "";
      img.draggable = false;
      img.className = "critter-fly";
      img.dataset.agent = a.id;
      root.appendChild(img);
      flierEls.push(img);
      fliers.push({
        agent: a.id,
        el: img,
        avatar: null,
        start: { x: 0, y: 0, size: 120 },
        frozen: null,
        order: 0,
        spin: (Math.random() - 0.5) * 50,
        arcSign: 1,
        landed: false,
      });
    }

    // ── Progress ────────────────────────────────────────────────
    let raf = 0;
    let lastQ = -1;

    const frame = () => {
      raf = 0;
      const vh = window.innerHeight;
      const sy = window.scrollY;
      /* The shared geometry — the runway span (the crew pops while the
         box holds open) and the workspace arrival. */
      const span = Math.max(1, vh * RUNWAY);
      const trackDocTop = track.getBoundingClientRect().top + sy;
      const startY = trackDocTop + START_FRAC * span;
      const wsDocTop = workspace.getBoundingClientRect().top + sy;
      const endY = wsDocTop - vh * 0.22;
      const q = clamp((sy - startY) / Math.max(1, endY - startY), 0, 1);
      heroRuntime.q = q;
      /* qClose — the q at which the hero box starts closing (CLOSE_START
         of the runway, mapped into q). The falls ride the close: the
         crew hovers until the box begins to melt, then drops. */
      const closeScroll = trackDocTop + CLOSE_START * span;
      const qClose = clamp(
        (closeScroll - startY) / Math.max(1, endY - startY),
        0,
        1,
      );

      if (q <= 0.0005) {
        if (lastQ !== 0) {
          fliers.forEach((f) => {
            f.el.style.opacity = "0";
            if (f.avatar) delete f.avatar.dataset.landed;
            f.landed = false;
            f.frozen = null;
          });
          heroRuntime.q = 0;
          lastQ = 0;
        }
        return;
      }

      // Live geometry — the emerge spots (the projected 3D slots AT the
      // live q, pop included: exactly where each 3D body currently is).
      const fr = field.getBoundingClientRect();
      const proj = projectCritterSlots(fr, mobile(), q);
      const byAgent = new Map<string, SlotProjection>();
      for (const p of proj) if (p.agent) byAgent.set(p.agent, p);

      const now = performance.now();
      let allSettled = true;
      fliers.forEach((f, i) => {
        if (!f.agent) return;
        const av = (f.avatar ??= workspace.querySelector<HTMLElement>(
          `[data-aw-cell="${f.agent}"] .agent-av`,
        ));
        const slot = byAgent.get(f.agent);
        const pop = critterPopSpec(slot ? slot.order : i);
        const popT = clamp((q - pop.start) / pop.dur, 0, 1);
        const popEnd = pop.start + pop.dur;
        // Emerge spot — the projected slot (pop applied), or a synthesized
        // position for agents whose character isn't fielded on small
        // screens (they still follow the same pop schedule).
        const sx = slot
          ? slot.x
          : fr.left + fr.width * (0.28 + i * 0.12);
        const syy = slot
          ? slot.y
          : fr.top + fr.height * (0.42 + (i % 2) * 0.12);
        const sSize = slot
          ? slot.size
          : fr.height * 0.16 * (1 + 0.5 * popT);

        const order = slot ? slot.order : i;
        f.order = order;
        f.arcSign = (i % 2 === 0 ? 1 : -1) * (0.7 + (i % 3) * 0.3);

        // THE FREEZE — the moment the pop completes, the hover point is
        // pinned in DOCUMENT space: the sprite keeps its popped spot in
        // the world (scrolling with the page) while the box shrinks and
        // melts away beneath it. Scroll back into the pop and the pin
        // releases — the sprite tracks the live 3D body again.
        if (popT >= 1) {
          if (!f.frozen) {
            f.frozen = { x: sx + window.scrollX, y: syy + sy, size: sSize };
          }
        } else {
          f.frozen = null;
        }
        const frozen = f.frozen;
        const hx = frozen ? frozen.x : sx;
        const hy = frozen ? frozen.y - sy : syy;
        const hSize = frozen ? frozen.size : sSize;

        // THE RELAY — the sprite snaps on (opaque, no fade-in) exactly
        // where the 3D body is at POP_HANDOFF of its pop, covering it
        // while it melts away underneath. What you watch never flickers.
        const appear = popT >= POP_HANDOFF ? 1 : 0;

        // THE FALL WINDOW — starts as the box starts closing (staggered:
        // the crew drops one by one as it melts), runs into the
        // workspace's arrival, clamped so everyone is seated before q
        // lands at 1.
        const fallStart = Math.max(popEnd + 0.02, qClose + i * FALL_STAGGER);
        let fallEnd = Math.min(0.985, fallStart + FALL_DUR);
        if (fallEnd - fallStart < 0.1) {
          fallEnd = Math.min(0.985, fallStart + 0.1);
        }
        const t = clamp(
          (q - fallStart) / Math.max(0.02, fallEnd - fallStart),
          0,
          1,
        );

        // Landing target — the live avatar rect (tracks the card while
        // the section scrolls into place; exact when it settles).
        let ex = hx;
        let ey = hy;
        let eSize = hSize * 1.5;
        if (av) {
          const ar = av.getBoundingClientRect();
          ex = ar.left + ar.width / 2;
          ey = ar.top + ar.height / 2;
          eSize = ar.width * 0.98;
        }

        let px: number;
        let py: number;
        let size: number;
        let rot: number;
        let sq = 0;

        if (t <= 0) {
          // THE HOVER — alive at the frozen spot: a gentle bob and sway
          // while the box holds open beneath them.
          px = hx + Math.sin(now * 0.0011 + i * 1.9) * 2.5;
          py = hy + Math.sin(now * 0.0016 + i * 1.7) * 3;
          size = hSize * (1 + Math.sin(now * 0.0021 + i * 2.3) * 0.02);
          rot = Math.sin(now * 0.0013 + i) * 3;
        } else {
          // THE FALL — gravity. A small step-off lift, then the
          // accelerating drop (the scroll IS the fall — you watch them
          // come down), the horizontal drift easing out early so the
          // last stretch reads mostly vertical, a tumble that grows with
          // the fall and unwinds in the catch, and a soft squash as they
          // settle into the seat.
          const yP = gravityY(t);
          const xP = 1 - Math.pow(1 - t, 1.65);
          px = hx + (ex - hx) * xP;
          py = hy + (ey - hy) * yP;
          size =
            hSize +
            (eSize - hSize) * clamp(0.3 * xP + 0.7 * Math.max(0, yP), 0, 1);
          const catchT = clamp((t - CATCH_T) / (1 - CATCH_T), 0, 1);
          rot =
            f.spin *
              Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) *
              (1 - catchT) +
            Math.sin(t * Math.PI) * 10 * f.arcSign;
          // The landing squash — the little give as they land.
          sq = Math.sin(clamp((t - 0.88) / 0.12, 0, 1) * Math.PI) * 0.16;
        }

        // Land — crossfade onto the avatar portrait (pop on), sprite out.
        const landT = clamp((t - 0.94) / 0.06, 0, 1);
        const opacity = appear * (1 - landT);
        if (av) {
          const landed = t > 0.955;
          if (landed !== f.landed) {
            if (landed) av.dataset.landed = "true";
            else delete av.dataset.landed;
            f.landed = landed;
          }
        }
        if (t < 1 || q < 1) allSettled = false;

        f.el.style.opacity = `${opacity}`;
        f.el.style.width = `${size}px`;
        f.el.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) rotate(${rot}deg) scale(${(1 + sq * 0.7).toFixed(4)}, ${(1 - sq).toFixed(4)})`;
      });

      lastQ = q;

      // Sleep when the story is fully told (or not begun) — the scroll
      // listener below wakes the loop the moment it moves again.
      const pinned = (q >= 0.9995 && allSettled) || q <= 0.0005;
      if (!pinned) raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf) return;
      raf = requestAnimationFrame(frame);
    };

    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      document.body.classList.remove("dx-handoff");
      // Release any landed avatars and the shared progress.
      fliers.forEach((f) => {
        if (f.avatar) delete f.avatar.dataset.landed;
        f.frozen = null;
      });
      heroRuntime.q = 0;
      flierEls.forEach((el) => el.remove());
    };
  }, [reduced, portraits]);

  if (reduced || !portraits) return null;

  return (
    <div ref={rootRef} className="critter-handoff" aria-hidden>
      {/* fliers are created imperatively — the engine owns them per frame */}
    </div>
  );
}
