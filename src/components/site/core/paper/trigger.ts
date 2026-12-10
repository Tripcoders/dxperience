"use client";

/**
 * The reveal trigger — the codrops-paper gate: IntersectionObserver at
 * threshold 0.15, played once; elements already above the fold at mount
 * reveal immediately (their reveal is timed with the boot choreography,
 * not gated behind a scroll they may never make).
 *
 * The transition hold: while the site curtain is mid-flight (boot or a
 * route swap) the pageGate is closed and every trigger HOLDS its flip —
 * in-view elements wait for the panels to finish lifting, then reveal in
 * a short organic stagger (a jittered 60–300ms cascade on top of their
 * own transition delays). Elements triggered later by pure scrolling
 * (gate already open) flip immediately, exactly as before.
 */

import { useEffect, useRef, useState } from "react";
import { pageGate } from "../page-gate";

export function usePaperTrigger<T extends HTMLElement>(
  options?: { threshold?: number; enabled?: boolean; key?: number },
) {
  const ref = useRef<T | null>(null);
  const [on, setOn] = useState(false);
  const threshold = options?.threshold ?? 0.15;
  const enabled = options?.enabled ?? true;
  const key = options?.key ?? 0;

  useEffect(() => {
    if (!enabled) {
      const raf = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(raf);
    }

    const el = ref.current;
    if (!el) return;

    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const raf = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(raf);
    }

    const timers: number[] = [];
    const unsubs: (() => void)[] = [];

    /** Flip the piece on — held pieces cascade in with a small jitter so
     *  the post-curtain entrance reads as a quick, organic stagger. */
    const fire = (held: boolean) => {
      if (held) {
        timers.push(
          window.setTimeout(() => setOn(true), 50 + Math.random() * 150),
        );
      } else {
        setOn(true);
      }
    };

    /** Reveal through the transition hold: if the curtain is still up,
     *  subscribe and fire the moment it finishes. */
    const fireGated = () => {
      if (pageGate.isOpen()) {
        fire(false);
        return;
      }
      let done = false;
      unsubs.push(
        pageGate.subscribe(() => {
          if (done) return;
          done = true;
          fire(true);
        }),
      );
    };

    // Above the fold at mount → reveal now (one hidden frame first so
    // the transition always plays) — through the gate.
    if (el.getBoundingClientRect().top < window.innerHeight) {
      const raf = requestAnimationFrame(fireGated);
      return () => {
        cancelAnimationFrame(raf);
        for (const t of timers) window.clearTimeout(t);
        for (const u of unsubs) u();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          fireGated();
        }
      },
      { threshold },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      for (const t of timers) window.clearTimeout(t);
      for (const u of unsubs) u();
    };
  }, [threshold, enabled, key]);

  return { ref, on };
}
