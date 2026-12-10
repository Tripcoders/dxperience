"use client";

/**
 * usePaperCarousel — the TestimonialsSection drag carousel, ported 1:1:
 *
 *  - pointer drag tracks a unit position t; release snaps to the nearest
 *    index, or flings past it when the last 80ms of velocity exceed
 *    0.25px/ms (FLICK) in that direction
 *  - clicks (< 10px travel) cancel back to the resting index
 *  - the rendered position u eases toward t with lerp(0.1 · ratio) each
 *    frame — the settle glide
 *  - frames wrap infinitely: x = (((j - u)·w + w) mod span) - w (caller)
 *  - an auto-advance metronome: HOLD 5s at an index, then next() with a
 *    0.5s snappy sweep of the progress rail (fill scaleX in, flush out);
 *    a manual move finishes the held progress then clears
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { usePaper } from "./engine";
import { snappy, clamp01 } from "./easing";

const FLICK = 0.25;
const STALE = 80;
const CLICK = 10;
const SETTLED = 1e-4;

const lerp = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, t);

interface CarouselState {
  t: number;
  tc: number;
  u: number;
  target: number;
  active: boolean;
  railFill: number;
  railFlush: number;
}

export interface PaperCarousel {
  u: () => number;
  target: () => number;
  active: () => boolean;
  next: () => void;
  previous: () => void;
  /** Progress rail state: [fill, flush], both 0..1. */
  rail: () => [number, number];
  bind: (el: HTMLElement | null) => void;
}

interface Options {
  count: number;
  /** Live pixel width of one frame (the crop box). */
  step: () => number;
  /** Frame transform callback (the wrap math caller). */
  onMotion?: (u: number) => void;
  /** Target index changed (quote swap). */
  onTarget?: (target: number) => void;
  /** Auto-advance hold (seconds); 0 disables. */
  hold?: number;
  /** Sweep duration after hold / on manual finish (seconds). */
  sweep?: number;
  /** Pause auto-advance while true (dragging / off-screen). */
  paused?: () => boolean;
}

export function usePaperCarousel(options: Options): PaperCarousel {
  const { count, step, onMotion, onTarget, hold = 5, sweep = 0.5, paused } =
    options;

  const paper = usePaper();
  const state = useRef<CarouselState>({
    t: 0,
    tc: 0,
    u: 0,
    target: 0,
    active: false,
    railFill: 0,
    railFlush: 0,
  });

  // Latest callbacks without re-binding listeners.
  const cbs = useRef({ step, onMotion, onTarget });
  useEffect(() => {
    cbs.current = { step, onMotion, onTarget };
  });

  const wrap = useCallback(
    (i: number) => ((Math.round(i) % count) + count) % count,
    [count],
  );

  // The wrap fn in a ref so the stable `aim` never re-creates.
  const wrapRef = useRef(wrap);
  useEffect(() => {
    wrapRef.current = wrap;
  }, [wrap]);

  // aim is permanently stable — it reads count through the wrap ref.
  const aim = useCallback(() => {
    const s = state.current;
    const target = wrapRef.current(s.t);
    if (target !== s.target) {
      s.target = target;
      cbs.current.onTarget?.(target);
    }
  }, []);

  // The paused gate lives in a ref so the metronome never re-subscribes.
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  const next = useCallback(() => {
    state.current.t += 1;
    aim();
  }, [aim]);

  const previous = useCallback(() => {
    state.current.t -= 1;
    aim();
  }, [aim]);

  // ---- pointer drag (the useDragCarousel port) ----
  const bindRef = useRef<HTMLElement | null>(null);
  const [bound, setBound] = useState(false);

  const bind = useCallback((el: HTMLElement | null) => {
    bindRef.current = el;
    setBound(el !== null);
  }, []);

  useEffect(() => {
    const el = bindRef.current;
    if (!el || !bound) return;

    let pointerId = -1;
    let dragging = false;
    let cx = 0;
    let ox = 0;
    let ot = 0;
    let lx = 0;
    let lt = 0;
    let vx = 0;
    let speed = 2;

    const stepW = () => Math.max(1, cbs.current.step());

    const unlisten = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };

    const onDown = (e: PointerEvent) => {
      if (state.current.active || !e.isPrimary || e.button !== 0) return;

      state.current.active = true;
      dragging = false;
      pointerId = e.pointerId;

      speed = window.matchMedia("(width < 650px)").matches ? 3.5 : 2;

      cx = e.clientX;
      lx = e.clientX;
      lt = e.timeStamp;
      vx = 0;

      ot = state.current.t;
      ox = state.current.t + (e.clientX * speed) / stepW();

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onCancel);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;

      const dt = e.timeStamp - lt;
      if (dt > 0) vx = lerp(vx, (e.clientX - lx) / dt, 0.3);

      lx = e.clientX;
      lt = e.timeStamp;

      if (!dragging && Math.abs(e.clientX - cx) >= CLICK) {
        dragging = true;
        try {
          el.setPointerCapture(pointerId);
        } catch {
          /* best-effort */
        }
      }

      state.current.t = ox - (e.clientX * speed) / stepW();
      aim();
    };

    const onUp = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;

      state.current.active = false;
      pointerId = -1;
      unlisten();

      if (Math.abs(e.clientX - cx) < CLICK) {
        state.current.t = ot;
        aim();
        return;
      }

      // Snap: flick if the release velocity is fresh and fast.
      const v = e.timeStamp - lt < STALE ? vx : 0;
      const dir = v < 0 ? 1 : -1;

      state.current.t =
        Math.abs(v) > FLICK
          ? dir > 0
            ? Math.floor(state.current.tc) + 1
            : Math.ceil(state.current.tc) - 1
          : Math.round(state.current.tc);

      aim();
    };

    const onCancel = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;

      state.current.active = false;
      pointerId = -1;
      unlisten();

      state.current.t = ot;
      aim();
    };

    el.addEventListener("pointerdown", onDown);
    const noDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener("dragstart", noDrag);

    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("dragstart", noDrag);
      unlisten();
    };
  }, [bound, aim]);

  // ---- the frame loop: settle glide + auto-advance metronome ----
  useEffect(() => {
    if (!paper) return;

    let beat: "hold" | "finish" | "clear" = "hold";
    let tick = 0;
    let held = 0;
    let lastTarget = state.current.target;

    const rule = (fill: number, flush: number) => {
      state.current.railFill = fill;
      state.current.railFlush = flush;
    };

    return paper.write((ratio) => {
      const s = state.current;

      // Manual target change → finish the held progress, then clear.
      if (s.target !== lastTarget) {
        lastTarget = s.target;

        if (beat === "hold" && hold > 0) {
          held = clamp01(tick / hold);
          beat = "finish";
          tick = 0;
        }
      }

      // The settle glide.
      s.tc =
        Math.abs(s.t - s.tc) < SETTLED ? s.t : lerp(s.tc, s.t, 0.1 * ratio);

      if (s.tc !== s.u) {
        s.u = s.tc;
        cbs.current.onMotion?.(s.tc);
      }

      if (hold <= 0) return;

      const dt = Math.max(ratio, 0.25) / 60;

      if (beat === "hold") {
        if (s.active || pausedRef.current?.()) {
          tick = 0;
          rule(0, 0);
          return;
        }

        tick += dt;

        if (tick < hold) return rule(clamp01(tick / hold), 0);

        rule(1, 0);
        next();
        beat = "clear";
        tick = 0;
        return;
      }

      tick += dt;

      const t = snappy(tick / sweep);

      if (beat === "finish") {
        rule(held + (1 - held) * t, 0);
        if (tick >= sweep) {
          beat = "clear";
          tick = 0;
        }
        return;
      }

      rule(0, 1 - t);
      if (tick >= sweep) {
        beat = "hold";
        tick = 0;
      }
    });
  }, [paper, hold, sweep, next]);

  // The api object — rebuilt each render from stable parts (every method
  // reads the live refs), so no memo state to mutate or re-create.
  return {
    u: () => state.current.u,
    target: () => state.current.target,
    active: () => state.current.active,
    next,
    previous,
    rail: () => [state.current.railFill, state.current.railFlush] as [number, number],
    bind,
  };
}
