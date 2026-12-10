"use client";

import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

interface ParallaxLayerProps {
  children: ReactNode;
  className?: string;
  /** Vertical drift (px) across the layer's pass through the viewport —
   *  the block travels from +range (entering below) to −range (leaving
   *  above), so it moves at its own rate against the scroll. */
  range?: number;
  /** Optional horizontal drift (px) — same pass, sideways. */
  rangeX?: number;
}

/**
 * ParallaxLayer — the site-wide depth pass. The block drifts at its own
 * rate while it travels through the viewport (offset start/end → end/start),
 * so sections read as layered planes instead of flat strips — every page
 * carries the same parallax dimension. Scrubbed (plays forward and
 * backward), reduced-motion safe, and composable with the reveal system:
 * the drift rides on this wrapper, the reveal animates the content inside.
 */
export function ParallaxLayer({
  children,
  className = "",
  range = 48,
  rangeX = 0,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [range, -range]);
  const x = useTransform(scrollYProgress, [0, 1], [rangeX, -rangeX]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div
        className="h-full w-full will-change-transform"
        style={
          reduced
            ? undefined
            : { y, x: rangeX ? x : undefined }
        }
      >
        {children}
      </motion.div>
    </div>
  );
}
