"use client";

/**
 * Marquee — now the codrops-paper SiteMarquee mechanic: a constant-speed
 * track (SPEED 0.055 units/sec) advanced on the engine write loop,
 * wrapped by modulo over one repeat unit, only while visible
 * (IntersectionObserver, 100px margin). The old CSS-duration marquee
 * ran at a fixed seconds-per-viewport regardless of content width;
 * this one moves at a constant px/s — the reference feel.
 */

import type { ReactNode } from "react";
import { PaperMarquee } from "./paper/paper-marquee";

interface MarqueeProps {
  children: ReactNode;
  /** Kept for API compat — the paper marquee is constant-velocity. */
  duration?: number;
  className?: string;
  pauseOnHover?: boolean;
}

export function Marquee({
  children,
  duration: _duration = 36,
  className = "",
  pauseOnHover: _pauseOnHover = false,
}: MarqueeProps) {
  void _duration;
  void _pauseOnHover;

  return (
    <PaperMarquee className={`dx-mask-fade-x ${className}`}>
      {children}
    </PaperMarquee>
  );
}
