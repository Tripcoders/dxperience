"use client";

/**
 * SITE THREAD — the choreographed segmented stroke (the lusion.co way).
 *
 * Not one endless rope — a RELAY OF SEGMENTS. Each section of the page
 * owns its own stroke: it slides in from a SIDE edge (level — a ghost
 * control point beyond the edge keeps the arrival horizontal, never a
 * corner), sweeps through the section's whitespace, and slides out
 * level at the opposite edge. Then it STOPS. The pen goes quiet through
 * the gap between sections — nothing draws — until the next section
 * arrives and a NEW segment slides in from the edge the last one ended
 * on, wearing the next color. Draw, hold, draw, hold — a stop-start
 * rhythm scrubbed by the scrollbar, fully reversible.
 *
 * ARMING — nothing is visible on load. The first segment's entry sits
 * exactly where the pen head is once the hero has played out (the hero
 * visual veiled into the canvas AND the crew hopped out of the box,
 * ≈58% through the hero section) — so the very first scroll past that
 * point slides the first segment in from the RIGHT side edge, and the
 * thread rewinds back to nothing on the way up.
 *
 * THE PEN — each segment has its own draw window: its entry y through
 * its exit y (host space). The pen head rides ~62% down the viewport;
 * while it traverses a segment's window that segment draws, and the
 * moment it passes the exit the segment is complete and HOLDS. Sliver
 * sections and the padded gaps between segments are the stops. Tall
 * sections carry up to three segments — stop-start rhythm inside one
 * section, each entering the side the previous left.
 *
 * EDGES — every entry and exit is at the left/right side edge, level.
 * Segments never join each other (each is its own stroke in its own
 * y-band with a gap between), so the ugly join-break-join can never
 * happen; the only crossings are a segment's own graceful S-sweep.
 * Each end melts into its edge: the stroke's gradient fades to nothing
 * right around the canvas edge, so the line reads as arriving from and
 * departing into the frame.
 *
 * COLOR — each segment carries one solid color of the site cycle; the
 * next segment out wears the next color. The color changes BETWEEN
 * segments, never mid-stroke.
 *
 * Reduced motion: every segment renders statically, fully drawn.
 */

import { useEffect, useRef, useState } from "react";

/** The color cycle — one solid color per segment, stepping through the
 *  site's palette so each arrival reads as a new thread. */
const COLORS = [
  "#1a2ffb", // brand blue
  "#8b2ff7", // purple
  "#f255a8", // pink
  "#fb8b3c", // orange
  "#19c37d", // green
  "#1a2ffb", // electric blue
];

/** One choreographed segment: a single stroke with its own color and
 *  its own draw window (host-space y band). */
interface Seg {
  d: string;
  /** Solid stroke color. */
  color: string;
  /** Gradient axis (entry point → exit point) for the edge melt. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Draw window — the pen head inside [entryY, exitY] scrubs this
   *  segment; outside it, the segment is invisible (above) or complete
   *  (below). */
  entryY: number;
  exitY: number;
}

interface Built {
  w: number;
  h: number;
  segs: Seg[];
  stroke: number;
}

/** Where the pen head rides, as a fraction of the viewport height. */
const HEAD_BIAS = 0.62;
/** How far through the first section the thread arms (the home hero's
 *  veil completes ≈58% down its runway — the crew has hopped out and
 *  the panel is melting by then). */
const ARM_FRAC = 0.58;
/** The quiet band between segments (host-space px) — the STOP. */
const GAP = 0.18;
/** Sections shorter than this are skipped entirely — natural stops. */
const SLIVER = 0.14;
/** Slices taller than this get the mid-beat S-sweep (the intertwist). */
const SWEEP_MIN = 1.05;
/** A section this tall carries multiple segments (stop-start inside). */
const SLICE_SPAN = 1.6;
/** Max segments inside one section. */
const MAX_SLICES = 3;

type Pt = [number, number];

const r = (n: number) => Math.round(n * 10) / 10;

/** Catmull-Rom spline → cubic bezier segments (C1 continuous through all
 *  waypoints, so a segment flows — direction changes are curves, never
 *  corners). Ghost points beyond the side edges shape level arrivals and
 *  departures without ever being seen (the SVG clips at the canvas). */
function splineSegments(pts: Pt[]): { d: string; a: Pt; b: Pt }[] {
  const segs: { d: string; a: Pt; b: Pt }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1: Pt = [
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
    ];
    const c2: Pt = [
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
    ];
    segs.push({
      d: `M ${r(p1[0])} ${r(p1[1])} C ${r(c1[0])} ${r(c1[1])}, ${r(
        c2[0],
      )} ${r(c2[1])}, ${r(p2[0])} ${r(p2[1])}`,
      a: p1,
      b: p2,
    });
  }
  return segs;
}

/**
 * Weave the segments through the view's top-level sections. The first
 * beat (the hero) only supplies the arming line — segments start with
 * the SECOND beat, and the first one's entry is pinned to where the pen
 * head is at the arming scroll, so nothing draws before the hero has
 * played out. Every segment enters one side edge and exits the other;
 * the next segment enters the side the previous one ended on.
 */
function weave(root: HTMLElement): Seg[] | null {
  const vh = window.innerHeight;
  const w = root.clientWidth || window.innerWidth;
  const sy = window.scrollY;
  const rect = root.getBoundingClientRect();
  const hostTop = rect.top;
  const hostDocTop = hostTop + sy;
  /* Positions are HOST-relative (the SVG spans the host element), so the
     viewport-rect subtraction cancels the live scroll offset. */
  const at = (el: Element) => el.getBoundingClientRect().top - hostTop;

  /* The beats — top-level sections (a section whose ancestry crosses
     another section — nested stages — is not a beat). Views built from
     plain blocks (no <section> at all) fall back to the host's own
     direct children, so every route gets its thread. */
  const all = Array.from(root.querySelectorAll("section"));
  let beats: Element[] = all.filter((s) => !s.parentElement?.closest("section"));
  if (!beats.length) {
    beats = Array.from(root.children).filter(
      (c) =>
        c instanceof HTMLElement &&
        !c.classList.contains("site-thread") &&
        c.getBoundingClientRect().height > 1,
    );
  }
  if (!beats.length) return null;

  const hero = beats[0];
  const heroRect = hero.getBoundingClientRect();

  /* The arming scroll — the hero has faded and the crew has hopped out
     (≈58% through the first section; always ≥ half a viewport in, so
     the thread is NEVER visible before the first screen has scrolled
     away). */
  const armScroll = Math.max(1, heroRect.top + sy + heroRect.height * ARM_FRAC);
  /* The entry floor — the host-space y below which the first segment may
     enter. It sits exactly where the pen head is at the arming scroll:
     the moment the head moves past it the first segment starts sliding
     in from the right edge. */
  let entryFloor = armScroll + vh * HEAD_BIAS - hostDocTop;
  if (entryFloor < vh * 0.2) return null; // degenerate layout — no thread

  /* Ghosts — control points beyond the side edges that keep every arrival
     and departure level (horizontal), so a segment always reads as
     sliding in and out of the frame's side edges, never cornering. */
  const GHOST = Math.max(90, w * 0.15);
  const R = w - 1; // right edge (1px inset keeps the cap pixel-tight)
  const L = 1; // left edge

  const segs: Seg[] = [];
  let fromRight = true; // the first segment slides in from the RIGHT
  let alt = 0; // alternates the mid-beat side for sweep variety
  let ci = 0; // the color index

  for (let i = 1; i < beats.length; i++) {
    const s = beats[i];
    const st = at(s);
    const sh = s.getBoundingClientRect().height;
    /* Slivers, and sections that end above the entry floor, add nothing
       — they are stops. */
    if (sh < vh * SLIVER) continue;
    if (st + sh < entryFloor + vh * 0.1) continue;

    /* Tall sections carry more than one segment — the stop-start rhythm
       plays inside a single section too. */
    const nSlices = Math.max(1, Math.min(MAX_SLICES, Math.floor(sh / (vh * SLICE_SPAN))));

    for (let k = 0; k < nSlices; k++) {
      const sliceTop = st + (sh * k) / nSlices;
      const sliceH = sh / nSlices;
      const exitY = sliceTop + sliceH * 0.84;
      /* The entry never rises above the running floor (the arm line for
         the first segment; the previous exit + the gap after that) —
         this is what makes the STOP between segments. */
      const entryY = Math.max(sliceTop + sliceH * 0.16, entryFloor);
      if (exitY - entryY < vh * 0.14) continue; // no room — a stop beat

      const entryX = fromRight ? R : L;
      const entryGhost = fromRight ? w + GHOST : -GHOST;
      const exitX = fromRight ? L : R;
      const exitGhost = fromRight ? -GHOST : w + GHOST;

      const pts: Pt[] = [];
      /* The entry — level at the edge, ghost beyond it. */
      pts.push([entryGhost, entryY]);
      pts.push([entryX, entryY]);

      /* The sweep — tall slices get a mid-beat S-curve (the intertwist);
       * short ones take the single diagonal across. */
      if (sliceH > vh * SWEEP_MIN) {
        const midX = w * ((alt++ % 2 === 0) === fromRight ? 0.42 : 0.58);
        pts.push([midX, sliceTop + sliceH * 0.52]);
      }

      /* The exit — level at the opposite edge, ghost beyond it. */
      pts.push([exitX, exitY]);
      pts.push([exitGhost, exitY]);

      const run = splineSegments(pts);
      if (!run.length) continue;
      const a = run[0].a;
      const b = run[run.length - 1].b;

      segs.push({
        d: run.map((g) => g.d).join(" "),
        color: COLORS[ci % COLORS.length],
        x1: a[0],
        y1: a[1],
        x2: b[0],
        y2: b[1],
        entryY,
        exitY,
      });
      ci++;

      /* The floor for the next entry — the gap IS the stop. */
      entryFloor = exitY + vh * GAP;
      /* The next segment comes out the side this one ended on. */
      fromRight = !fromRight;
    }
  }

  return segs.length ? segs : null;
}

/** Measure the host and build the segment set. */
function build(root: HTMLElement): Built | null {
  const w = root.clientWidth || window.innerWidth;
  const h = Math.max(root.scrollHeight, root.getBoundingClientRect().height);
  const segs = weave(root);
  // weave() returns null for degenerate layouts (no beats, nothing past
  // the arming floor) — a view with no thread is fine, a crash is not.
  if (!segs || !segs.length || h < 2) return null;

  const portrait = w < 900 || window.innerHeight > window.innerWidth;
  const stroke = portrait
    ? Math.min(30, Math.max(14, w * 0.05))
    : Math.min(44, Math.max(20, w * 0.023));

  return { w, h, segs, stroke };
}

export function SiteThread() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [built, setBuilt] = useState<Built | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const upd = () => setReduced(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  /* The measure → build pipeline. Debounced so a burst of layout changes
     (route chunks, folders assembling, fonts) settles before the thread
     re-weaves; identical builds keep the previous state object so the
     scrub effect below doesn't re-run needlessly. */
  useEffect(() => {
    const root = rootRef.current;
    const host = root?.parentElement;
    if (!root || !host) return;

    let timer = 0;
    const measure = () => {
      const b = build(host);
      setBuilt((prev) => {
        if (
          prev &&
          b &&
          prev.w === b.w &&
          prev.h === b.h &&
          prev.segs.length === b.segs.length &&
          prev.segs.every((s, i) => s.d === b.segs[i].d)
        ) {
          return prev;
        }
        return b;
      });
    };
    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(measure, 160);
    };

    const ro = new ResizeObserver(schedule);
    ro.observe(host);
    ro.observe(document.body);
    window.addEventListener("resize", schedule);

    /* Late layout settle — a few delayed rebuilds catch chunks mounting,
       the folders assembling, and the sticky tracks sizing themselves. */
    const settles = [600, 1800, 4200].map((t) => window.setTimeout(schedule, t));

    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", schedule);
      window.clearTimeout(timer);
      settles.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  /* The scrub — each segment's path length is measured once and the pen
     head (62% down the viewport, mapped through the host's live
     position) drives that segment's dash window. Above the entry →
     nothing drawn (the pre-arm / pre-arrival state). Past the exit →
     fully drawn and HOLDING. Between the two → the segment slides in
     from its edge and draws across. Scrolling back up rewinds each
     segment exactly the same way. */
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !built || reduced) return;
    const paths = Array.from(
      root.querySelectorAll<SVGPathElement>("[data-seg]"),
    );
    if (!paths.length) return;

    const lens: number[] = [];
    for (const p of paths) lens.push(p.getTotalLength());
    if (!lens.some((l) => l > 0)) return;

    const apply = () => {
      const host = root.parentElement;
      const hostTop = host ? host.getBoundingClientRect().top : 0;
      const headY = window.innerHeight * HEAD_BIAS - hostTop;
      for (let i = 0; i < paths.length; i++) {
        const seg = built.segs[i];
        const p = paths[i];
        const len = lens[i];
        if (!seg || !len) continue;
        const span = Math.max(1, seg.exitY - seg.entryY);
        const t = Math.max(0, Math.min(1, (headY - seg.entryY) / span));
        const drawn = t * len;
        if (drawn >= len - 0.5) {
          p.style.strokeDasharray = "none";
        } else if (drawn <= 0.5) {
          p.style.strokeDasharray = `0 ${len + 10}`;
        } else {
          p.style.strokeDasharray = `${drawn} ${len + 10}`;
        }
      }
    };

    apply();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        apply();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [built, reduced]);

  if (!built || !built.segs.length) {
    /* The layer itself must exist for the measure pipeline (it reads the
       host through the layer's parent) — render it empty until the first
       build lands. */
    return (
      <div
        ref={rootRef}
        aria-hidden
        className="site-thread pointer-events-none absolute inset-0"
      />
    );
  }

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="site-thread pointer-events-none absolute inset-0"
    >
      <svg
        width={built.w}
        height={built.h}
        viewBox={`0 0 ${built.w} ${built.h}`}
        preserveAspectRatio="none"
        className="block h-full w-full"
      >
        <defs>
          {built.segs.map((s, i) => (
            <linearGradient
              key={i}
              id={`dx-thread-${i}`}
              gradientUnits="userSpaceOnUse"
              x1={s.x1}
              y1={s.y1}
              x2={s.x2}
              y2={s.y2}
            >
              {/* The edge melt — the stroke fades to nothing right around
                  each side edge, so every segment reads as arriving from
                  and departing into the frame. */}
              <stop offset="0%" stopColor={s.color} stopOpacity={0} />
              <stop offset="9%" stopColor={s.color} stopOpacity={1} />
              <stop offset="91%" stopColor={s.color} stopOpacity={1} />
              <stop offset="100%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        {built.segs.map((s, i) => (
          <path
            key={i}
            data-seg={i}
            d={s.d}
            fill="none"
            stroke={`url(#dx-thread-${i})`}
            strokeWidth={built.stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={reduced ? undefined : { strokeDasharray: `0 ${1e5}` }}
          />
        ))}
      </svg>
    </div>
  );
}
