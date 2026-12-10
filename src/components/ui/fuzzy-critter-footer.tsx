"use client";

/**
 * FUZZY CRITTER FOOTER — the physics playground footer.
 *
 * Ported from the reference code prompt: a fitted giant wordmark whose
 * glyphs arc while the footer scrolls in and straighten as it settles,
 * an orthographic THREE canvas floating above it, and the six fuzzy
 * critters (see ui/fuzzy-critters) dropped in when the footer is nearly
 * settled — grabbable, throwable, click-to-hop, idle hoppers, with fur
 * that sways, jolts on landing and brushes away from the pointer.
 *
 * Integration notes (the only deviations from the reference file):
 *  - the character construction lives in ui/fuzzy-critters so the hero
 *    crew and the avatar chips build the exact same creatures;
 *  - the root inherits the site typeface instead of the system stack;
 *  - the wordmark font-size adapts to the word length (and is then
 *    measured and fitted exactly) so long marks still span the sheet;
 *  - the rAF loop idles while the footer is off-screen.
 */

import * as React from "react";
import * as THREE from "three";
import {
  DEFAULT_CRITTERS,
  buildCritterRig,
  makeBlobTexture,
  type Critter,
  type CritterRig,
  type CritterSceneShared,
  type CritterShape,
} from "./fuzzy-critters";

export type { Critter, CritterShape } from "./fuzzy-critters";

export type FooterLink = { label: string; href: string };
export type FooterColumn = { title: string; links: FooterLink[] };

export type FuzzyCritterFooterProps = {
  /** The giant word along the bottom; it fits the footer width */
  wordmark?: string;
  /** Optional logo mark rendered as the word's FIRST glyph (e.g. the
   *  pixel-block D monogram before "EXPERIENCE") — it arcs with the
   *  word and is accounted for in the width fitting. */
  mark?: React.ReactNode;
  /** Small name over the tagline */
  name?: string;
  tagline?: string;
  /** Email shown UNDER the logo + tagline block (the primary contact
   *  line — kept out of the link columns so the long tagline and the
   *  socials never collide). */
  email?: string;
  columns?: FooterColumn[];
  legal?: FooterLink[];
  copyright?: string;
  /** The creatures that drop in, left to right */
  critters?: Critter[];
  /** Fall acceleration, stage px/s² */
  gravity?: number;
  /** Restitution off the floor, walls and each other (0–0.9) */
  bounce?: number;
  /** Breeze in the fur. 0 holds still. */
  wind?: number;
  /** Fur strands per creature, as a multiple of 10 000 */
  density?: number;
  /** Little synthesised blips on grab, click and landing */
  sound?: boolean;
  volume?: number;
  /** The wordmark arcs while the footer is partly on screen and straightens as it settles */
  curve?: boolean;
  /** Now and then a resting creature hops on its own */
  idleHops?: boolean;
  /** Label of the re-drop button. Empty string hides it. */
  dropLabel?: string;
  onDrop?: () => void;
  onCritterClick?: (shape: CritterShape) => void;
  className?: string;
};

const CSS =
  ".fcf-root{position:relative;overflow:hidden;width:100%;box-sizing:border-box;padding:72px clamp(20px,5vw,64px) 0;border-top:1px solid var(--color-border);background:var(--color-background);color:var(--color-foreground);font-family:inherit;-webkit-font-smoothing:antialiased}" +
  ".fcf-root *,.fcf-root *::before,.fcf-root *::after{box-sizing:border-box}" +
  ".fcf-top{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,2fr);gap:48px}" +
  ".fcf-name{margin:0;font-size:22px;line-height:1.2;font-weight:500;letter-spacing:-.02em}" +
  ".fcf-tag{margin:8px 0 0;max-width:24ch;font-size:15px;line-height:1.5;color:var(--color-muted-foreground)}" +
  ".fcf-mail{display:inline-block;margin-top:16px;font-size:17px;font-weight:500;text-underline-offset:4px;text-decoration:underline;text-decoration-color:var(--color-border);transition:text-decoration-color .2s ease}" +
  ".fcf-mail:hover{text-decoration-color:currentColor}" +
  ".fcf-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}" +
  ".fcf-ct{margin:0 0 14px;font-size:13px;line-height:1.2;color:var(--color-muted-foreground)}" +
  ".fcf-list{margin:0;padding:0;list-style:none}" +
  ".fcf-list li{margin:0;line-height:1.3}" +
  ".fcf-list li+li{margin-top:10px}" +
  ".fcf-link{position:relative;z-index:3;color:var(--color-foreground);text-decoration:none;font-size:18px;transition:color .2s ease}" +
  ".fcf-link:hover{color:var(--color-muted-foreground)}" +
  ".fcf-link:focus-visible,.fcf-again:focus-visible{outline:2px solid var(--color-primary);outline-offset:3px;border-radius:2px}" +
  ".fcf-bottom{position:relative;z-index:3;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:12px 24px;margin-top:64px;padding-top:20px;border-top:1px solid var(--color-border);font-size:13px;line-height:1.3;color:var(--color-muted-foreground)}" +
  ".fcf-legal{display:inline-flex;flex-wrap:wrap;align-items:baseline;gap:20px}" +
  ".fcf-legal .fcf-link{font-size:16px;color:var(--color-muted-foreground)}" +
  ".fcf-legal .fcf-link:hover{color:var(--color-foreground)}" +
  ".fcf-again{margin:0;padding:0;border:0;background:none;font:inherit;line-height:inherit;color:var(--color-foreground);cursor:pointer;text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--color-border);transition:text-decoration-color .2s ease}" +
  ".fcf-again:hover{text-decoration-color:currentColor}" +
  ".fcf-word{position:relative;z-index:1;display:block;left:50%;width:max-content;margin:clamp(48px,7vw,110px) 0 0;padding:0 .065em .05em 0;transform:translateX(-50%);font-size:22vw;font-weight:400;letter-spacing:-.065em;line-height:.82;white-space:nowrap;color:var(--color-foreground);user-select:none;-webkit-user-select:none}" +
  ".fcf-ch{display:inline-block;transform-origin:50% 0}" +
  ".fcf-mark{display:inline-block;width:.74em;height:.74em;margin-right:.05em;transform-origin:50% 0}" +
  ".fcf-mark svg{display:block;width:100%;height:100%}" +
  ".fcf-stage{position:absolute;left:0;right:0;top:0;bottom:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .4s ease}" +
  ".fcf-stage.fcf-ready{opacity:1}" +
  ".fcf-canvas{position:absolute;inset:0;width:100%;height:100%;max-width:none;display:block}" +
  ".fcf-haze{position:absolute;left:0;right:0;top:0;height:150px;z-index:2;pointer-events:none}" +
  ".fcf-haze i{position:absolute;inset:0}" +
  ".fcf-haze i:nth-child(1){-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px);-webkit-mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%);mask-image:linear-gradient(#000 0%,#000 55%,transparent 100%)}" +
  ".fcf-haze i:nth-child(2){-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);-webkit-mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%);mask-image:linear-gradient(#000 0%,#000 30%,transparent 70%)}" +
  ".fcf-haze i:nth-child(3){-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);-webkit-mask-image:linear-gradient(#000 0%,transparent 45%);mask-image:linear-gradient(#000 0%,transparent 45%)}" +
  ".fcf-haze::after{content:'';position:absolute;inset:0;background:linear-gradient(var(--color-background),transparent 38%)}" +
  ".fcf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}" +
  "@media (hover:hover) and (pointer:fine){.fcf-root.fcf-over{cursor:grab}}" +
  ".fcf-root.fcf-grab,.fcf-root.fcf-grab *{cursor:grabbing !important;user-select:none;-webkit-user-select:none}" +
  "@media (max-width:760px){.fcf-top{grid-template-columns:minmax(0,1fr);gap:36px}.fcf-cols{grid-template-columns:repeat(2,minmax(0,1fr));row-gap:32px}.fcf-root{padding-bottom:clamp(56px,13vw,104px)}}" +
  "@media (min-width:761px) and (max-width:1100px){.fcf-root{padding-bottom:clamp(44px,7.5vw,88px)}}" +
  "@media (prefers-reduced-motion:reduce){.fcf-stage,.fcf-link,.fcf-again{transition:none}}";

const DEFAULT_COLUMNS: FooterColumn[] = [
  { title: "Product", links: [{ label: "Overview", href: "#" }, { label: "Pricing", href: "#" }, { label: "Changelog", href: "#" }, { label: "Roadmap", href: "#" }] },
  { title: "Company", links: [{ label: "About", href: "#" }, { label: "Careers", href: "#" }, { label: "Press", href: "#" }, { label: "Contact", href: "#" }] },
  { title: "Elsewhere", links: [{ label: "Journal", href: "#" }, { label: "Newsletter", href: "#" }, { label: "Community", href: "#" }, { label: "Press kit", href: "#" }] },
];
const DEFAULT_LEGAL: FooterLink[] = [{ label: "Privacy", href: "#" }, { label: "Terms", href: "#" }];

// #region physics
// Screen-space 2D bodies in stage pixels: x right, y up from the stage bottom.
// Everything here is plain math so the test can lift it and run it as shipped.

/** r: round collision radius between bodies; wall: visual half-width, so wide shapes stop at the stage edge instead of poking past it */
export type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number; wall: number; live: boolean; held: boolean; onFloor: boolean };
export type World = { w: number; h: number; floor: number; gravity: number; bounce: number };
export type Hand = { x: number; y: number };

/** Creature unit size in px for a stage width: one creature is ~1.36 units across. Phones get a smaller unit (all six fit side by side with breathing room — a crowded row was shoving critters up out of the frame); tablets share the desktop scale. */
export function unitFor(w: number) {
  return Math.max(34, Math.min(150, w < 640 ? w / 10.6 : w / 9.4));
}

/** Floor line, px above the stage bottom */
export function floorFor(unit: number) {
  return 10 + unit * 0.16;
}

export function makeBody(r: number, wall = r): Body {
  return { x: 0, y: -9999, vx: 0, vy: 0, a: 0, va: 0, r, wall, live: false, held: false, onFloor: false };
}

/** Where the i-th of n creatures enters: above the stage top, spread across, falling and tumbling */
export function dropStart(b: Body, i: number, n: number, world: World, rnd: () => number) {
  const lane = (i + 0.5 + (rnd() - 0.5) * 0.6) / n;
  b.live = true;
  b.held = false;
  b.onFloor = false;
  b.x = Math.min(world.w - b.wall, Math.max(b.wall, lane * world.w));
  b.y = world.h + b.r + 40 + rnd() * 160;
  b.vx = (rnd() - 0.5) * 140;
  b.vy = -60 - rnd() * 120;
  b.a = (rnd() - 0.5) * 1.2;
  b.va = (rnd() - 0.5) * 3;
}

/** Reduced motion: evenly spaced, resting on the floor, upright */
export function restInRow(bodies: Body[], world: World) {
  const gap = world.w / (bodies.length + 1);
  bodies.forEach((b, i) => {
    b.live = true;
    b.x = gap * (i + 1);
    b.y = world.floor + b.r;
    b.vx = b.vy = b.a = b.va = 0;
    b.onFloor = true;
  });
}

/** One substep. Returns landing strengths (0..1) by body index, for squash, fur shake and the thud. */
export function stepBodies(bodies: Body[], world: World, dt: number, hand: Hand | null): number[] {
  const impacts: number[] = [];
  const e = Math.max(0, Math.min(0.9, world.bounce));
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];
    impacts[i] = 0;
    if (!b.live) continue;
    if (b.held && hand) {
      // a stiff spring to the hand, kept inside the stage
      const tx = Math.min(world.w - b.wall, Math.max(b.wall, hand.x));
      const ty = Math.min(world.h - b.r * 0.6, Math.max(world.floor + b.r, hand.y));
      b.vx = (tx - b.x) * 18;
      b.vy = (ty - b.y) * 18;
      b.va += (-b.vx * 0.00025 - b.va) * 4 * dt;
    } else b.vy -= world.gravity * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
    b.onFloor = false;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < -80) impacts[i] = Math.min(1, -b.vy / 1400);
      b.vy = -b.vy * e;
      if (Math.abs(b.vy) < 60) b.vy = 0;
      b.onFloor = true;
      b.vx *= 1 - 3 * dt;
      // rolling: spin follows the ground speed
      b.va += (-b.vx / b.r - b.va) * Math.min(1, 3 * dt);
    }
    if (b.x - b.wall < 0) { b.x = b.wall; b.vx = Math.abs(b.vx) * e; }
    if (b.x + b.wall > world.w) { b.x = world.w - b.wall; b.vx = -Math.abs(b.vx) * e; }
    b.va *= 1 - 0.6 * dt;
    if (b.onFloor) {
      // sit back up: a spring toward upright on the shortest way round
      const tilt = Math.atan2(Math.sin(b.a), Math.cos(b.a));
      b.va += -tilt * 38 * dt;
      b.va *= 1 - 4 * dt;
    }
  }
  // soft discs: overlap pushed apart half each, closing speed reflected
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const p = bodies[i], q = bodies[j];
      if (!p.live || !q.live) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), min = (p.r + q.r) * 0.92;
      if (d <= 0 || d >= min) continue;
      const nx = dx / d, ny = dy / d, half = (min - d) / 2;
      p.x -= nx * half; p.y -= ny * half; q.x += nx * half; q.y += ny * half;
      const closing = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
      if (closing < 0) {
        const jn = (-(1 + e) * closing) / 2;
        p.vx -= jn * nx; p.vy -= jn * ny; q.vx += jn * nx; q.vy += jn * ny;
        const slide = (q.vx - p.vx) * -ny + (q.vy - p.vy) * nx;
        p.va += slide * 0.002; q.va -= slide * 0.002;
      }
    }
  }
  // a crowded row can shove a body back past a wall or into the floor: those have the last word
  for (const b of bodies) {
    if (!b.live) continue;
    if (b.x - b.wall < 0) b.x = b.wall;
    if (b.x + b.wall > world.w) b.x = world.w - b.wall;
    if (b.y - b.r < world.floor) {
      b.y = world.floor + b.r;
      if (b.vy < 0) b.vy = 0;
    }
    // a held body can't be shoved up out of the stage by the crowd it's dragged into
    if (b.held && hand && b.y > world.h - b.r * 0.6) b.y = world.h - b.r * 0.6;
  }
  return impacts;
}

/** Topmost live body under a point (later bodies draw on top) */
export function bodyAt(bodies: Body[], x: number, y: number) {
  for (let i = bodies.length - 1; i >= 0; i--) {
    const b = bodies[i];
    if (b.live && Math.hypot(b.x - x, b.y - y) < b.r * 0.95) return i;
  }
  return -1;
}

/** Wordmark arc for glyph i of n at bend w (0 = straight): em offsets and degrees */
export function arcFor(i: number, n: number, w: number) {
  const c = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
  return { x: w * 0.14 * c, y: w * 0.2 * c * c, deg: w * 13 * c };
}

/** How far the footer still has to scroll in: 1 = just entering, 0 = fully on screen */
export function bendFor(top: number, height: number, viewport: number) {
  const seen = (viewport - top) / Math.max(1, height);
  return 1 - Math.min(1, Math.max(0, seen));
}
// #endregion

/** Giant-word starting size: the reference's 22vw at 9 glyphs, scaled for
 *  longer marks — and for a leading logo mark (accounted as roughly one
 *  more glyph so the fitted word still spans without overflowing). */
function wordVw(word: string, hasMark = false) {
  const em = Math.max(4, (word.length + (hasMark ? 1.15 : 0)) * 0.56);
  return Math.min(22, 92 / em);
}

export default function FuzzyCritterFooter({
  wordmark = "Tuftworks",
  mark,
  name = "Tuftworks",
  tagline = "Soft little things that sit on your desk.",
  email,
  columns = DEFAULT_COLUMNS,
  legal = DEFAULT_LEGAL,
  copyright = "© 2027 Tuftworks",
  critters = DEFAULT_CRITTERS,
  gravity = 2600,
  bounce = 0.32,
  wind = 1,
  density = 1,
  sound = true,
  volume = 0.4,
  curve = true,
  idleHops = true,
  dropLabel = "Drop them again",
  onDrop,
  onCritterClick,
  className,
}: FuzzyCritterFooterProps) {
  const rootRef = React.useRef(null as HTMLElement | null);
  const wordRef = React.useRef(null as HTMLDivElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const hazeRef = React.useRef(null as HTMLDivElement | null);
  const dropRef = React.useRef(() => {});
  const live = React.useRef({ onDrop, onCritterClick, sound, volume });
  // keep the callbacks fresh without re-running the scene effect
  React.useEffect(() => {
    live.current = { onDrop, onCritterClick, sound, volume };
  });
  const [ready, setReady] = React.useState(false);
  const [webglFailed, setWebglFailed] = React.useState(false);

  // ---- the scene: creatures, physics, pointer ----
  React.useEffect(() => {
    const root = rootRef.current, stage = stageRef.current;
    if (!root || !stage) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gl: THREE.WebGLRenderer;
    try {
      gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFailed(true);
      return; // no WebGL: the footer still works, just without its residents
    }
    gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    gl.setClearColor(0x000000, 0);
    gl.domElement.className = "fcf-canvas";
    stage.appendChild(gl.domElement);
    const scene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(0, 1, 1, 0, -2000, 2000);
    cam.position.z = 1000;
    const world: World = { w: 1, h: 1, floor: 10, gravity, bounce };
    let unit = 100;

    const place = () => {
      const row = root.querySelector(".fcf-bottom") as HTMLElement | null;
      const word = wordRef.current, haze = hazeRef.current;
      if (row) {
        const top = row.offsetTop + row.offsetHeight + 6;
        stage.style.top = top + "px";
        if (haze) {
          haze.style.top = top + "px";
          haze.style.height = Math.max(36, (word ? word.offsetTop : top + 150) - top - 4) + "px";
        }
      }
      world.w = Math.max(1, stage.clientWidth);
      world.h = Math.max(1, stage.clientHeight);
      gl.setSize(world.w, world.h, false);
      cam.right = world.w;
      cam.top = world.h;
      cam.updateProjectionMatrix();
      unit = unitFor(world.w);
      // The floor rides the giant word's BOTTOM edge on every device. On
      // desktop the wordmark's own block ends at the sheet's bottom (the
      // padding under it is 0), so this is the exact spot floorFor()
      // picked; on tablets and phones the sheet carries extra padding
      // below the word, and without this the residents settle in that
      // empty strip UNDER the letters instead of piling on the wordmark
      // like they do on desktop — the pile has to read the same
      // everywhere. The min() guard keeps the floor low enough that a
      // resting resident always clears the top of the stage.
      const wordEl = wordRef.current;
      const wordBottomFromStage = wordEl
        ? wordEl.offsetTop + wordEl.offsetHeight - stage.offsetTop
        : world.h;
      world.floor = Math.min(
        Math.max(floorFor(unit), world.h - wordBottomFromStage + floorFor(unit)),
        Math.max(1, world.h - unit * 0.9),
      );
      // the giant word spans the sheet exactly, whatever it says —
      // reset to the vw estimate first, then fit it precisely
      if (word) {
        word.style.fontSize = `${wordVw(wordmark, !!mark)}vw`;
        const room = root.clientWidth - 16;
        const w = word.scrollWidth;
        if (w > 0 && Math.abs(w - room) > 4) {
          const now = parseFloat(getComputedStyle(word).fontSize);
          word.style.fontSize = Math.floor((now * room) / w) + "px";
        }
      }
    };
    place();

    const clock = { value: 0 };
    const windU = { value: reduced ? 0 : wind };
    const sun = { value: new THREE.Vector3(0.4, 1, 0.8) };
    const shared: CritterSceneShared = { uTime: clock, uWind: windU, uSun: sun };
    const blob = makeBlobTexture();
    const white = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true });
    const strands = Math.round(10000 * Math.max(0.2, density) * (world.w < 640 ? 0.6 : 1));

    const bodies: Body[] = [];
    const rigs: CritterRig[] = critters.map((spec, i) => {
      const rig = buildCritterRig(spec, i, strands, shared, white);
      rig.outer.scale.setScalar(unit * rig.k);
      scene.add(rig.outer);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, toneMapped: false }),
      );
      shadow.position.z = -900;
      shadow.visible = false;
      scene.add(shadow);
      // the wall (the visual half-width the stage edges clamp to) carries
      // a little margin over the rig's fur-inclusive reach on the narrow
      // sheets — a lean off the edge reads worse there than it does on a
      // wide sheet. The wide sheet (desktop) keeps the original value:
      // its six residents only just fit in one row across the wordmark,
      // and any extra inset tips the pile into a second, taller row.
      const wallK = world.w < 640 ? 1.25 : world.w < 1100 ? 1.12 : 1;
      bodies.push(makeBody(unit * 0.68 * rig.k, unit * rig.reach * rig.k * wallK));
      // the rig's own shadow rides along for the loop
      (rig as CritterRig & { shadow?: THREE.Mesh }).shadow = shadow;
      return rig;
    });
    const shadows = rigs.map((r) => (r as CritterRig & { shadow?: THREE.Mesh }).shadow!);

    // ---- sound: tiny synthesised blips, only after a gesture ----
    let audio: AudioContext | null = null;
    const wake = () => {
      if (!live.current.sound) return;
      try {
        if (!audio) audio = new AudioContext();
        if (audio.state === "suspended") void audio.resume();
      } catch {
        audio = null;
      }
    };
    const blip = (from: number, to: number, dur: number, gain: number, type: OscillatorType = "sine") => {
      if (!audio || audio.state !== "running" || !live.current.sound) return;
      const t = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
      const peak = Math.max(0, Math.min(1, live.current.volume)) * gain;
      o.type = type;
      o.frequency.setValueAtTime(from, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    };
    const timers: number[] = [];
    const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)); };

    // ---- dropping in ----
    const drop = () => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      if (reduced) {
        restInRow(bodies, world);
        live.current.onDrop?.();
        return;
      }
      const start = performance.now();
      bodies.forEach((b, i) => {
        const at = i * 260 + Math.random() * 120;
        if (!b.live) {
          b.y = -9999;
          later(at, () => dropIn(i));
          return;
        }
        // already here: hop up and out through the haze first, never blink out; drop back in on the same cadence
        later(i * 70, () => {
          if (held === i) release();
          b.onFloor = false;
          b.vy = 1.25 * Math.sqrt(2 * world.gravity * Math.max(0, world.h - b.y + b.r * 1.5 + 60));
          b.vx += (Math.random() - 0.5) * 120;
          b.va += (Math.random() - 0.5) * 6;
          leaving[i] = start + 520 + at;
        });
      });
      live.current.onDrop?.();
    };
    const dropIn = (i: number) => {
      leaving[i] = 0;
      dropStart(bodies[i], i, bodies.length, world, Math.random);
      const r = rigs[i];
      r.spin = (Math.random() - 0.5) * 2;
      r.spinV = (Math.random() < 0.5 ? -1 : 1) * (3 + Math.random() * 4);
      r.sq = r.sqV = 0;
    };
    const leaving = bodies.map(() => 0);
    dropRef.current = drop;
    let dropped = false;
    const watch = () => {
      if (dropped) return;
      const r = root.getBoundingClientRect();
      if (bendFor(r.top, r.height, window.innerHeight) <= 0.015 || r.bottom <= window.innerHeight + 2) {
        dropped = true;
        later(curve && !reduced ? 260 : 0, drop);
      }
    };
    window.addEventListener("scroll", watch, { passive: true });
    window.addEventListener("resize", watch);

    // ---- pointer: gaze, brushing, grab, throw, click-to-hop ----
    let hx = -1e4, hy = -1e4, hvx = 0, hvy = 0, lastMove = 0;
    let held = -1, grabAt = { x: 0, y: 0 }, moved = false;
    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: r.bottom - e.clientY };
    };
    const track = (e: PointerEvent) => {
      const p = local(e), now = performance.now(), dt = Math.max(8, now - lastMove) / 1000;
      hvx = (p.x - hx) / dt;
      hvy = (p.y - hy) / dt;
      hx = p.x;
      hy = p.y;
      lastMove = now;
      if (Math.abs(hvx) > 4000 || Math.abs(hvy) > 4000) hvx = hvy = 0;
      if (held < 0) root.classList.toggle("fcf-over", bodyAt(bodies, p.x, p.y) >= 0);
    };
    const leave = () => {
      hx = hy = -1e4;
      root.classList.remove("fcf-over");
    };
    const dragMove = (e: PointerEvent) => {
      track(e);
      if (Math.hypot(hx - grabAt.x, hy - grabAt.y) > 6) moved = true;
    };
    const release = () => {
      window.removeEventListener("pointermove", dragMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (held >= 0) {
        const b = bodies[held];
        b.held = false;
        // the throw: the pointer's own velocity, capped
        b.vx = Math.max(-2600, Math.min(2600, hvx));
        b.vy = Math.max(-2600, Math.min(2600, hvy));
        if (!moved) {
          // a clean click: the critter hops
          b.onFloor = false;
          b.vy = 660 + Math.random() * 240;
          b.vx += (Math.random() - 0.5) * 160;
          blip(520, 880, 0.09, 0.14, "triangle");
          live.current.onCritterClick?.(rigs[held].shape);
        }
      }
      held = -1;
      root.classList.remove("fcf-grab");
    };
    const up = () => release();
    const down = (e: PointerEvent) => {
      wake();
      const p = local(e);
      const i = bodyAt(bodies, p.x, p.y);
      if (i < 0) return;
      e.preventDefault();
      held = i;
      bodies[i].held = true;
      grabAt = p;
      moved = false;
      track(e);
      root.classList.add("fcf-grab");
      blip(430 + Math.random() * 160, 620, 0.08, 0.12, "triangle");
      window.addEventListener("pointermove", dragMove);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };
    root.addEventListener("pointermove", track);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointerdown", down);

    // ---- the wordmark arc: bends while the footer scrolls in ----
    const chars = wordRef.current
      ? (Array.from(wordRef.current.querySelectorAll(".fcf-ch")) as HTMLElement[])
      : [];
    const bend = () => {
      const r = root.getBoundingClientRect();
      const w = curve && !reduced ? bendFor(r.top, r.height, window.innerHeight) : 0;
      chars.forEach((ch, i) => {
        const a = arcFor(i, chars.length, w);
        ch.style.transform = `translate(${a.x.toFixed(3)}em, ${a.y.toFixed(3)}em) rotate(${a.deg.toFixed(2)}deg)`;
      });
    };
    bend();
    window.addEventListener("scroll", bend, { passive: true });

    // ---- idle the loop while the footer is away ----
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { rootMargin: "80px" });
    io.observe(root);

    // ---- the loop ----
    let raf = 0;
    let last = performance.now();
    let first = true;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!onScreen && !first) return;
      clock.value += dt;
      const hand = held >= 0 ? { x: hx, y: hy } : null;
      const sub = 2;
      let impacts: number[] = [];
      for (let s = 0; s < sub; s++) impacts = stepBodies(bodies, world, dt / sub, hand);

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i], r = rigs[i];
        if (!b.live) {
          r.outer.visible = false;
          shadows[i].visible = false;
          continue;
        }
        // scheduled re-entry after the hop-out
        if (leaving[i] && now >= leaving[i]) { leaving[i] = 0; dropIn(i); }
        r.outer.visible = true;
        r.outer.position.set(b.x, b.y, 0);

        // landing: squash, fur jolt, a jiggle and the thud
        const hit = impacts[i] ?? 0;
        if (hit > 0.02) {
          r.sqV -= hit * 7;
          r.jvy -= hit * 260;
          r.u.uJolt.value = Math.min(1, r.u.uJolt.value + hit * 1.6);
          if (now - r.lastThud > 90) {
            r.lastThud = now;
            blip(150 + Math.random() * 60, 55, 0.13, 0.16 + hit * 0.3, "sine");
          }
        }
        // squash spring — flatten on impact, rebound past rest, settle
        r.sqV += (-90 * r.sq - 11 * r.sqV) * dt;
        r.sq += r.sqV * dt;
        // jiggle spring — the body mass lags the landing, in px
        r.jvx += (-140 * r.jx - 12 * r.jvx) * dt; r.jx += r.jvx * dt;
        r.jvy += (-140 * r.jy - 12 * r.jvy) * dt; r.jy += r.jvy * dt;
        r.inner.position.set(r.jx / (unit * r.k), r.jy / (unit * r.k), 0);
        // tumble: free spin eases out, and once grounded joins the upright spring
        r.spinV *= 1 - 3 * dt;
        if (b.onFloor) r.spinV += -r.spin * 30 * dt;
        r.spin += r.spinV * dt;
        r.outer.rotation.z = b.a + r.spin;
        const s = unit * r.k;
        r.outer.scale.set(s * (1 - r.sq * 0.55), s * (1 + r.sq * 0.8), s);

        // fur: the jolt rings out, the hand brushes strands aside
        r.u.uJolt.value *= 1 - Math.min(1, 5 * dt);
        if (r.u.uJolt.value < 0.001) r.u.uJolt.value = 0;
        const brushing = hx > -9000 && held !== i ? 1 : 0;
        r.u.uStroke.value += (brushing - r.u.uStroke.value) * Math.min(1, dt * 8);
        r.u.uHand.value.set((hx - b.x) / s, (hy - b.y) / s, 0.42);

        // gaze + blink
        const dx = hx - b.x, dy = hy - b.y, d = Math.hypot(dx, dy);
        const look = Math.min(1, d / 260);
        const gx = d > 1 ? (dx / d) * look : 0;
        const gy = d > 1 ? (dy / d) * look : 0;
        if (r.blink < 0 && clock.value >= r.blinkAt) r.blink = 0;
        let lid = 0;
        if (r.blink >= 0) {
          r.blink += dt / 0.14;
          if (r.blink >= 1) {
            r.blink = -1;
            r.blinkAt = clock.value + 1.8 + Math.random() * 4.2;
          } else lid = Math.sin(r.blink * Math.PI);
        }
        for (let e = 0; e < r.pupils.length; e++) {
          r.pupils[e].position.set(gx * 0.026, gy * 0.02, 0);
          r.pupils[e].scale.y = 1 - 0.85 * lid;
        }

        // now and then, a resting creature hops on its own
        if (idleHops && b.onFloor && !b.held && Math.random() < dt / 7) {
          b.onFloor = false;
          b.vy = 480 + Math.random() * 260;
          b.vx += (Math.random() - 0.5) * 140;
          r.u.uJolt.value = Math.min(1, r.u.uJolt.value + 0.25);
        }

        // the floor shadow — tight and dark when low, wide and faint when high
        const hgt = Math.max(0, b.y - b.r - world.floor);
        const sk = Math.max(0, 1 - hgt / 520);
        shadows[i].visible = sk > 0.02;
        if (shadows[i].visible) {
          shadows[i].position.set(b.x, world.floor + 1, -900);
          const sw = b.wall * 2 * (1.15 - 0.25 * sk);
          shadows[i].scale.set(sw, sw * 0.32, 1);
          (shadows[i].material as THREE.MeshBasicMaterial).opacity = 0.62 * sk;
        }
      }
      gl.render(scene, cam);
      if (first) {
        first = false;
        setReady(true);
      }
    };
    raf = requestAnimationFrame(loop);

    // fonts changing width moves the bottom bar and the word — re-place
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) void fonts.ready.then(() => place());
    const onResize = () => {
      place();
      for (const b of bodies) {
        if (!b.live) continue;
        b.x = Math.min(world.w - b.wall, Math.max(b.wall, b.x));
        if (b.y - b.r < world.floor) b.y = world.floor + b.r;
      }
      bend();
    };
    window.addEventListener("resize", onResize);
    watch();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", watch);
      window.removeEventListener("resize", watch);
      window.removeEventListener("scroll", bend);
      window.removeEventListener("resize", onResize);
      root.removeEventListener("pointermove", track);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", dragMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      rigs.forEach((r) => r.dispose());
      shadows.forEach((sh) => {
        sh.geometry.dispose();
        (sh.material as THREE.Material).dispose();
        scene.remove(sh);
      });
      white.dispose();
      blob.dispose();
      gl.dispose();
      if (gl.domElement.parentNode === stage) stage.removeChild(gl.domElement);
    };
  }, []);

  const chars = React.useMemo(() => wordmark.split(""), [wordmark]);

  return (
    <footer
      className={`fcf-root${className ? " " + className : ""}`}
      ref={rootRef as React.RefObject<HTMLElement>}
    >
      <style>{CSS}</style>
      <p className="fcf-sr">
        Footer — {critters.length} fuzzy creatures live here: drag them, throw
        them, or click one to make it hop.
      </p>

      <div className="fcf-top">
        <div>
          <p className="fcf-name">{name}</p>
          <p className="fcf-tag">{tagline}</p>
          {/* the primary contact — under the logo + tagline, clear of the
              link columns (the long tagline never runs into the socials) */}
          {email ? (
            <a className="fcf-link fcf-mail" href={`mailto:${email}`}>
              {email}
            </a>
          ) : null}
        </div>
        <div className="fcf-cols">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="fcf-ct">{col.title}</h3>
              <ul className="fcf-list">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a className="fcf-link" href={l.href}>
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="fcf-bottom">
        <span className="fcf-legal">
          <span>{copyright}</span>
          {legal.map((l) => (
            <a key={l.label} className="fcf-link" href={l.href}>
              {l.label}
            </a>
          ))}
        </span>
        {dropLabel ? (
          <button className="fcf-again" type="button" onClick={() => dropRef.current()}>
            {dropLabel}
          </button>
        ) : null}
      </div>

      {/* The stage — the creatures' canvas, floating above the word.
          The haze blurs them as they fall in through the top of the zone. */}
      <div
        className={`fcf-stage${ready ? " fcf-ready" : ""}`}
        ref={stageRef}
        aria-hidden
      />
      <div className="fcf-haze" ref={hazeRef} aria-hidden>
        <i />
        <i />
        <i />
      </div>

      <div
        className="fcf-word"
        ref={wordRef}
        style={{ fontSize: `${wordVw(wordmark, !!mark)}vw` }}
        aria-label={mark ? `D ${wordmark}` : wordmark}
      >
        {mark ? (
          <span className="fcf-ch fcf-mark" key="mark" aria-hidden>
            {mark}
          </span>
        ) : null}
        {chars.map((c, i) => (
          <span className="fcf-ch" key={i} aria-hidden>
            {c}
          </span>
        ))}
      </div>
    </footer>
  );
}
