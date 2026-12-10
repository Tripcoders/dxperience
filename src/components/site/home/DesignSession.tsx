"use client";

/**
 * DESIGN SESSION — the living design-process visual for the reel card.
 *
 * A wireframe browser canvas where the agent crew designs a UI in real
 * time: colored agent cursors (each with its name tag) glide in from
 * their homes, grab elements and shift them — the hero block reflows,
 * the media block resizes from its corner handle, the CTA slides to a
 * new slot — while Atlas sketches a brand-new module in dashed outline
 * that solidifies as it completes. Then the human joins: the white
 * director cursor inspects the new module and approves it — the "human
 * approved" chip pops (the human in the loop). The layout ping-pongs —
 * every loop the crew redesigns back the other way, so the canvas never
 * stops moving. The stage wears a rotating border beam (the site's
 * blue→purple→pink thread colors) and a faint dot grid, the design
 * canvas's own texture.
 *
 * One rAF loop writes transforms/rects directly (no React re-renders),
 * gated by an IntersectionObserver and paused when hidden; the loop
 * timeline is 14s. Reduced motion renders the settled composition
 * statically.
 */

import { useEffect, useRef, useState } from "react";
import "./design-session.css";
import { Noise } from "@/components/ui/noise";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeIO = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** The loop, seconds. */
const T = 14;

/** A rectangle in stage fractions. */
interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The elements the crew moves — each has two layout states; the loop
 *  ping-pongs between them so every pass redesigns. */
interface ElemSpec {
  key: string;
  a: Rect;
  b: Rect;
  /** The task window (seconds) during which its agent moves it. */
  task: [number, number];
  /** Which corner the cursor grabs (the handle it rides). */
  handle?: "tl" | "br";
}

const ELEMS: ElemSpec[] = [
  {
    key: "hero",
    a: { x: 0.055, y: 0.17, w: 0.54, h: 0.36 },
    b: { x: 0.3, y: 0.15, w: 0.5, h: 0.3 },
    task: [1.6, 5.0],
    handle: "tl",
  },
  {
    key: "media",
    a: { x: 0.66, y: 0.17, w: 0.29, h: 0.36 },
    b: { x: 0.055, y: 0.55, w: 0.35, h: 0.34 },
    task: [3.2, 6.4],
    handle: "br",
  },
  {
    key: "cta",
    a: { x: 0.055, y: 0.6, w: 0.17, h: 0.085 },
    b: { x: 0.44, y: 0.52, w: 0.21, h: 0.09 },
    task: [0.8, 3.6],
    handle: "tl",
  },
];

/** The module Atlas sketches — fixed slot, drawn on each loop. */
const MODULE: Rect = { x: 0.45, y: 0.56, w: 0.49, h: 0.31 };
const SKETCH: [number, number] = [5.4, 8.6];

/** The cursors — the crew plus the human director. */
interface CursorSpec {
  key: string;
  label: string;
  color: string;
  home: { x: number; y: number };
}

const CURSORS: CursorSpec[] = [
  { key: "probe", label: "Probe", color: "#19c37d", home: { x: 0.86, y: 0.92 } },
  { key: "pixel", label: "Pixel", color: "#f255a8", home: { x: 0.5, y: 0.96 } },
  { key: "forge", label: "Forge", color: "#fb8b3c", home: { x: 0.1, y: 0.94 } },
  { key: "atlas", label: "Atlas", color: "#1a2ffb", home: { x: 0.95, y: 0.48 } },
];

/** Which element each agent works (index into ELEMS) / the sketch. */
const WORK: Record<string, number | "sketch"> = {
  probe: 2,
  pixel: 0,
  forge: 1,
  atlas: "sketch",
};

/** The human's beat — enters, inspects the module, approves, leaves. */
const HUMAN = {
  enter: 9.0,
  inspect: 10.0,
  click: 11.0,
  chip: 11.15,
  leave: 12.5,
  home: { x: 1.08, y: 0.72 },
};

export function DesignSession() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const upd = () => setReduced(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    const stage = root.querySelector<HTMLElement>(".ds-stage");
    const elemEls = new Map<string, HTMLElement>();
    for (const e of ELEMS) {
      const el = root.querySelector<HTMLElement>(`[ds-elem="${e.key}"]`);
      if (el) elemEls.set(e.key, el);
    }
    const sketchDash = root.querySelector<SVGRectElement>(".ds-sketch-dash");
    const sketchDraw = root.querySelector<SVGRectElement>(".ds-sketch-draw");
    const sketchBody = root.querySelector<HTMLElement>(".ds-module-body");
    const cursorEls = new Map<string, HTMLElement>();
    for (const c of CURSORS) {
      const el = root.querySelector<HTMLElement>(`[ds-cursor="${c.key}"]`);
      if (el) cursorEls.set(c.key, el);
    }
    const humanEl = root.querySelector<HTMLElement>(".ds-cursor-human");
    const chip = root.querySelector<HTMLElement>(".ds-chip");
    if (!stage || !humanEl || !chip) return;

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(root);

    const t0 = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;

      const el = now - t0;
      const t = el % T;
      const lap = Math.floor(el / T);
      const forward = lap % 2 === 0;

      const sr = stage.getBoundingClientRect();

      /* The elements — each lerps between its two states over its task
         window (the direction ping-pongs every loop). */
      const rects = new Map<string, Rect>();
      for (const spec of ELEMS) {
        const from = forward ? spec.a : spec.b;
        const to = forward ? spec.b : spec.a;
        const p = easeIO(clamp01((t - spec.task[0]) / (spec.task[1] - spec.task[0])));
        const r = {
          x: lerp(from.x, to.x, p),
          y: lerp(from.y, to.y, p),
          w: lerp(from.w, to.w, p),
          h: lerp(from.h, to.h, p),
        };
        rects.set(spec.key, r);
        const node = elemEls.get(spec.key);
        if (node) {
          node.style.left = `${r.x * 100}%`;
          node.style.top = `${r.y * 100}%`;
          node.style.width = `${r.w * 100}%`;
          node.style.height = `${r.h * 100}%`;
        }
      }

      /* The sketch — dashed ghost always faintly present; the solid
         stroke draws on through the window (pathLength is normalized to
         100, so the dash math is scale-free), the body fades in at the
         end. On the reverse lap it un-draws. */
      const sp = easeIO(clamp01((t - SKETCH[0]) / (SKETCH[1] - SKETCH[0])));
      const drawP = forward ? sp : 1 - sp;
      if (sketchDraw) {
        sketchDraw.style.strokeDasharray = `${(100 * drawP).toFixed(2)} 120`;
        sketchDraw.style.opacity = drawP > 0.005 ? "1" : "0";
      }
      if (sketchDash) sketchDash.style.opacity = `${0.35 + 0.3 * drawP}`;
      if (sketchBody) {
        sketchBody.style.opacity = `${clamp01((drawP - 0.82) / 0.18)}`;
      }

      /* The agent cursors — home → handle → ride → home. */
      for (const c of CURSORS) {
        const node = cursorEls.get(c.key);
        if (!node) continue;
        const work = WORK[c.key];
        let hx = c.home.x;
        let hy = c.home.y;
        let grab = 0;

        if (work === "sketch") {
          const [s, e] = SKETCH;
          const p = clamp01((t - s) / (e - s));
          const target = { x: MODULE.x + MODULE.w * drawP, y: MODULE.y + MODULE.h * 0.5 };
          const inWin = smooth(clamp01((t - (s - 0.5)) / 0.5));
          const outWin = 1 - smooth(clamp01((t - (e + 0.1)) / 0.5));
          const k = Math.min(inWin, outWin);
          hx = lerp(c.home.x, target.x, k);
          hy = lerp(c.home.y, target.y, k) - 0.03 * Math.sin(t * 9);
          grab = k;
        } else {
          const spec = ELEMS[work];
          const r = rects.get(spec.key)!;
          const [s, e] = spec.task;
          const corner = spec.handle === "br" ? { x: r.x + r.w, y: r.y + r.h } : { x: r.x, y: r.y };
          const inWin = smooth(clamp01((t - (s - 0.5)) / 0.5));
          const outWin = 1 - smooth(clamp01((t - (e + 0.1)) / 0.5));
          const k = Math.min(inWin, outWin);
          hx = lerp(c.home.x, corner.x, k);
          hy = lerp(c.home.y, corner.y, k);
          grab = k;
        }

        node.style.transform = `translate(${(hx * sr.width).toFixed(1)}px, ${(hy * sr.height).toFixed(1)}px)`;
        node.style.opacity = grab > 0.04 || hy < sr.height * 0.93 ? "1" : "0.88";
      }

      /* The human — enters from off-stage right, inspects the module
         (a small orbit), clicks (the cursor dips), approves, leaves. */
      {
        let hx = HUMAN.home.x;
        let hy = HUMAN.home.y;
        let click = 0;
        if (t >= HUMAN.enter && t <= HUMAN.leave) {
          const target = {
            x: MODULE.x + MODULE.w * 0.62,
            y: MODULE.y + MODULE.h * 0.4,
          };
          const inK = smooth(clamp01((t - HUMAN.enter) / 0.7));
          const outK = smooth(clamp01((t - HUMAN.leave) / 0.5));
          const k = inK * (1 - outK);
          const orbit =
            t > HUMAN.inspect && t < HUMAN.click
              ? {
                  x: Math.sin((t - HUMAN.inspect) * 2.4) * 0.02,
                  y: Math.cos((t - HUMAN.inspect) * 2.9) * 0.014,
                }
              : { x: 0, y: 0 };
          hx = lerp(HUMAN.home.x, target.x + orbit.x, k);
          hy = lerp(HUMAN.home.y, target.y + orbit.y, k);
          click = Math.max(0, 1 - Math.abs(t - HUMAN.click) / 0.14);
        }
        humanEl.style.transform = `translate(${(hx * sr.width).toFixed(1)}px, ${(hy * sr.height).toFixed(1)}px) scale(${(1 - 0.22 * click).toFixed(3)})`;
        humanEl.style.opacity = t >= HUMAN.enter - 0.2 && t <= HUMAN.leave + 0.4 ? "1" : "0";
      }

      /* The approval chip — pops on the click, holds, pops out. */
      {
        const on = smooth(clamp01((t - HUMAN.chip) / 0.35));
        const off = 1 - smooth(clamp01((t - 12.6) / 0.4));
        const k = on * off;
        chip.style.opacity = `${k}`;
        chip.style.transform = `translate(-50%, -50%) scale(${(0.6 + 0.4 * smooth(k)).toFixed(3)})`;
      }
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [reduced]);

  return (
    <div ref={rootRef} className="design-session" aria-hidden>
      {/* The beam — the rotating conic border highlight (CSS animation). */}
      <span className="ds-beam" />
      <div className="ds-stage">
        {/* Browser chrome */}
        <div className="ds-chrome">
          {/* header grain — the browser chrome, its own material */}
          <Noise opacity={0.2} fps={12} size={0.85} blendMode="soft-light" />
          <span className="ds-chrome-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="ds-chrome-url">dxperience.studio/design.session</span>
          <span className="ds-chrome-pill">v2.4</span>
        </div>

        {/* The canvas — dot-grid texture */}
        <div className="ds-canvas">
          {/* Static skeleton: the nav */}
          <div className="ds-nav">
            <span className="ds-nav-mark" />
            <span className="ds-nav-line" />
            <span className="ds-nav-line" />
            <span className="ds-nav-btns" />
          </div>

          {/* The moving elements */}
          <div className="ds-elem ds-hero" ds-elem="hero">
            <span className="ds-elem-head" />
            <span className="ds-elem-line" />
            <span className="ds-elem-line is-short" />
          </div>
          <div className="ds-elem ds-media" ds-elem="media">
            <span className="ds-media-glyph" />
          </div>
          <div className="ds-elem ds-cta" ds-elem="cta">
            <span className="ds-cta-dot" />
            <span className="ds-cta-label" />
          </div>

          {/* The sketched module — dashed ghost + drawing stroke + body */}
          <div className="ds-module" style={reduced ? undefined : { opacity: 1 }}>
            <svg
              className="ds-module-svg"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <rect
                className="ds-sketch-dash"
                x="1" y="1" width="98" height="98"
                pathLength={100}
              />
              <rect
                className="ds-sketch-draw"
                x="1" y="1" width="98" height="98"
                pathLength={100}
              />
            </svg>
            <div className="ds-module-body">
              <span className="ds-elem-head" />
              <span className="ds-elem-line" />
            </div>
          </div>

          {/* The human approval chip */}
          <div className="ds-chip">
            <svg viewBox="0 0 12 12" fill="none">
              <path
                d="M2.2 6.4 4.8 9 9.8 3.2"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Human approved
          </div>
        </div>

        {/* The cursors — the crew (moving via the rAF engine) */}
        {CURSORS.map((c) => (
          <span key={c.key} className="ds-cursor" ds-cursor={c.key} style={{ "--ds-hue": c.color } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" className="ds-cursor-arrow">
              <path
                d="M5.5 3.2 18.1 12l-5.6 1.1-2.9 5.9-4.1-15.8Z"
                fill="currentColor"
                stroke="#0b0b12"
                strokeWidth="1.4"
              />
            </svg>
            <span className="ds-cursor-tag">{c.label}</span>
          </span>
        ))}
        {/* The human director */}
        <span className="ds-cursor ds-cursor-human">
          <svg viewBox="0 0 24 24" className="ds-cursor-arrow">
            <path
              d="M5.5 3.2 18.1 12l-5.6 1.1-2.9 5.9-4.1-15.8Z"
              fill="currentColor"
              stroke="#0b0b12"
              strokeWidth="1.4"
            />
          </svg>
          <span className="ds-cursor-tag">You</span>
        </span>
      </div>
    </div>
  );
}
