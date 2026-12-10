"use client";

/**
 * PaperDrift — the FeaturedGrid parallax mechanic: elements translate by
 * up to ±SHIFT·viewport-height as they cross the viewport, parked at 0 at
 * both resting edges. The drift position p is the element's center
 * distance from the viewport center, normalized to [-1, 1] over
 * (vh + height) / 2 — exactly the codrops formula:
 *
 *   p = (mid - vh/2) / ((vh + h) / 2)
 *   y = p * vh * 0.07
 *
 * Gated by IntersectionObserver (25% margin) and only on ≥650px
 * fine-pointer devices (useParallax), so touch users see no drift.
 */

import { useEffect, useRef, type ReactNode } from "react";
import { usePaper } from "./engine";

const SHIFT = 0.07;
const QUERY = "(min-width: 650px)";

interface PaperDriftProps {
  children: ReactNode;
  className?: string;
  /** Drift magnitude as a fraction of viewport height (codrops 0.07). */
  shift?: number;
  /** Extra translateY written onto the same transform (px), optional. */
  baseY?: () => number;
}

export function PaperDrift({
  children,
  className,
  shift = SHIFT,
}: PaperDriftProps) {
  const ref = useRef<HTMLDivElement>(null);
  const paper = usePaper();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      !paper?.mouse ||
      !window.matchMedia(QUERY).matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let visible = false;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible = entry.isIntersecting;
        }

        if (!visible) el.style.transform = "";
      },
      { rootMargin: "25% 0px" },
    );

    io.observe(el);

    let applied = 0;

    const write = () => {
      if (!visible) return;

      const vh = window.innerHeight;
      const box = el.getBoundingClientRect();

      const mid = box.top - applied + box.height * 0.5;
      const p = Math.max(
        -1,
        Math.min(1, (mid - vh * 0.5) / ((vh + box.height) * 0.5)),
      );

      applied = p * vh * shift;
      el.style.transform = `translate3d(0, ${applied.toFixed(2)}px, 0)`;
    };

    const stop = paper.write(write);

    return () => {
      io.disconnect();
      stop();
      el.style.transform = "";
    };
  }, [paper, shift]);

  return (
    <div ref={ref} className={className} style={{ willChange: "transform" }}>
      {children}
    </div>
  );
}
