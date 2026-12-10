"use client";

/**
 * PaperDragRows — the codrops-paper Culture mechanic, ported 1:1:
 *
 *  - rows of repeating cells wrapped infinitely (modulo over one SET
 *    span), drifting idly at 18px/s in opposite directions
 *  - pointer drag drives a spring (response 0.4, critically damped);
 *    release flings with the velocity tracker (0.1s window, 0.998 decay)
 *  - row speed feeds an "open" spring (response 0.25) that writes
 *    --paper-hover / --paper-warp (× 0.16) CSS vars — the DOM stand-in
 *    for the WebGL warp, ready for any styling hook
 *  - pressing the band floors the open state at 0.35
 *  - the whole frame LAGS the scroll: translateY(p² · cap) where
 *    cap = min(900, 80% viewport height) — the section drifts down as it
 *    enters and catches up as it leaves
 *
 * Everything runs on the shared engine write loop, gated by an
 * IntersectionObserver (50% margin) so off-screen rows cost nothing.
 */

import {
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Spring } from "./spring";
import { usePaper } from "./engine";

const LAG = 900;
const LAG_MAX = 0.8;
const DRIFT = 18;
const FULL = 34;
const PRESS = 0.35;
const WARP = 0.16;

/** Drag threshold, px. */
const THRESHOLD = 3;
/** Velocity tracker window (s) and fling decay. */
const V_WINDOW = 0.1;
const FLING_DECAY = 0.998;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** fling offset: velocity (px/s) → target travel (px). */
const flingOffset = (v: number, decay = FLING_DECAY) =>
  (v / 1e3) * (decay / (1 - decay));

/** Rolling velocity tracker (the domgl Velocity window). */
class VelocityTracker {
  private times: number[] = [];
  private values: number[] = [];

  constructor(
    private window = V_WINDOW,
    private cap = 32,
  ) {}

  reset() {
    this.times.length = 0;
    this.values.length = 0;
  }

  add(value: number, time: number) {
    this.times.push(time);
    this.values.push(value);
    if (this.times.length > this.cap) {
      this.times.shift();
      this.values.shift();
    }
  }

  velocity(now?: number): number {
    const n = this.times.length;
    if (n < 2) return 0;

    const last = this.times[n - 1]!;
    if (now !== undefined && now - last > this.window) return 0;

    let i = n - 1;
    while (i > 0 && last - this.times[i - 1]! <= this.window) i--;
    if (i === n - 1) i = n - 2;

    const dt = last - this.times[i]!;
    if (dt <= 0) return 0;

    return (this.values[n - 1]! - this.values[i]!) / Math.max(dt, 1 / 120);
  }
}

interface PaperDragRowsProps {
  /** One SET of row content — repeated to fill and wrap. */
  children: ReactNode;
  className?: string;
  /** Row orientations; 2 rows run opposite like the culture band. */
  rows?: 1 | 2;
  /** Repeat copies per row (must exceed viewport fill; wrap needs ≥ 2). */
  copies?: number;
  /** Idle drift speed, px/s. */
  drift?: number;
  /** Max scroll-lag travel, px (codrops 900; tune per host). 0 disables. */
  lag?: number;
  /** Cell class for warp styling hooks (--paper-hover / --paper-warp). */
  cellClassName?: string;
}

export function PaperDragRows({
  children,
  className,
  rows = 2,
  copies = 6,
  drift = DRIFT,
  lag = LAG,
  cellClassName,
}: PaperDragRowsProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const trackRefs = useRef<(HTMLDivElement | null)[]>([]);
  const paper = usePaper();

  useEffect(() => {
    const frame = frameRef.current;
    const area = areaRef.current;
    if (!frame || !area) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    const drag = new Spring(0, { response: 0.4, dampingRatio: 1 });
    const open = new Spring(0, { response: 0.25, dampingRatio: 1 });

    let pressed = false;
    let idle = 0;
    let last = 0;
    let visible = false;

    const spanOf = (track: HTMLDivElement) => {
      const kids = track.children;
      if (!kids || kids.length < 2) return 0;
      // The second copy marks one SET span.
      return (
        (kids[1] as HTMLElement).offsetLeft -
        (kids[0] as HTMLElement).offsetLeft
      );
    };

    const paint = () => {
      const x = idle + drag.value;

      trackRefs.current.forEach((track, i) => {
        if (!track) return;

        // Rows alternate direction — row B runs the opposite way, offset
        // half a span so the two tracks read as woven, never mirrored.
        const dir = i % 2 === 0 ? 1 : -1;
        const span = spanOf(track);
        const xx = dir * x + (i % 2 === 0 ? 0 : span * 0.5);

        const wrapped = span > 0 ? (((xx % span) + span) % span) - span : xx;

        track.style.transform = `translate3d(${wrapped.toFixed(2)}px, 0, 0)`;
      });

      const speed = Math.abs(x - last);
      last = x;

      open.setTarget(
        Math.max(pressed ? PRESS : 0, Math.min(1, speed / FULL)),
      );

      area.style.setProperty("--paper-hover", `${open.value}`);
      area.style.setProperty("--paper-warp", `${open.value * WARP}`);
    };

    const lagMax = lag;

    const lagFrame = () => {
      if (lagMax <= 0) return;

      const vh = window.innerHeight;
      const cap = Math.min(lagMax, vh * LAG_MAX);
      const box = frame.getBoundingClientRect();

      const p = clamp01((vh - box.top) / (box.height + vh + cap));

      area.style.transform = `translate3d(0, ${(p * p * cap).toFixed(2)}px, 0)`;
    };

    // ---- pointer drag → the drag spring (the bindDrag port, x-locked) ----
    let pointerId = -1;
    let dragging = false;
    let startX = 0;
    let startTarget = 0;
    const tracker = new VelocityTracker();

    const onDown = (e: PointerEvent) => {
      if (pointerId !== -1 || !e.isPrimary || e.button !== 0) return;

      pointerId = e.pointerId;
      dragging = false;
      pressed = true;
      startX = e.clientX;
      startTarget = drag.target;
      tracker.reset();
      tracker.add(startX, performance.now() / 1e3);

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;

      const now = performance.now() / 1e3;
      tracker.add(e.clientX, now);

      if (!dragging && Math.abs(e.clientX - startX) >= THRESHOLD) {
        dragging = true;
        try {
          area.setPointerCapture(pointerId);
        } catch {
          /* capture is best-effort */
        }
      }

      if (dragging) drag.setTarget(startTarget + (e.clientX - startX));
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;

      pointerId = -1;
      pressed = false;

      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      if (!dragging) return;

      dragging = false;

      const v = clamp(tracker.velocity() * 1000, -6000, 6000);
      drag.setTarget(drag.target + flingOffset(v));
      drag.addVelocity(v - drag.velocity);
    };

    area.addEventListener("pointerdown", onDown);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "50% 0px" },
    );
    io.observe(area);

    const write = (ratio: number) => {
      if (!visible) return;

      lagFrame();

      const dt = Math.max(ratio, 0.25) / 60;

      idle += drift * dt;
      if (!drag.sleeping) drag.step(dt);
      if (!open.sleeping) open.step(dt);

      paint();
    };

    paint();

    const stop = paper?.write(write);

    return () => {
      area.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      io.disconnect();
      stop?.();
    };
  }, [paper, drift, lag]);

  const rowDirs = rows === 2 ? [1, -1] : [1];

  return (
    <div ref={frameRef} className={`relative w-full ${className ?? ""}`}>
      <div
        ref={areaRef}
        className="w-full cursor-grab overflow-hidden will-change-transform select-none active:cursor-grabbing"
        style={{ touchAction: "pan-y" }}
      >
        <div className="flex flex-col gap-3">
          {rowDirs.map((_, r) => (
            <div
              key={r}
              ref={(el) => {
                trackRefs.current[r] = el;
              }}
              className="flex w-max shrink-0 items-center gap-6 will-change-transform"
            >
              {Array.from({ length: copies }, (_, c) => (
                <div key={c} className={`flex shrink-0 items-center ${cellClassName ?? ""}`} aria-hidden={c > 0}>
                  {children}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
