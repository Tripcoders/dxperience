"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "framer-motion";

interface SpringCfg {
  type: "spring";
  stiffness: number;
  damping: number;
  mass: number;
}

/** Hover tracking — matches the original useSpring feel. */
const OUTER_HOVER: SpringCfg = { type: "spring", stiffness: 180, damping: 14, mass: 0.4 };
/** Release — lower damping for a small, subtle overshoot on the way home. */
const OUTER_RELEASE: SpringCfg = { type: "spring", stiffness: 170, damping: 12, mass: 0.5 };
/** Inner counter-drift — softer spring, so the content trails the wrapper. */
const INNER_HOVER: SpringCfg = { type: "spring", stiffness: 120, damping: 16, mass: 0.5 };
const INNER_RELEASE: SpringCfg = { type: "spring", stiffness: 110, damping: 11, mass: 0.55 };
/** The content rides at 0.45x the magnetic offset — parallax depth on hover. */
const INNER_FACTOR = 0.45;

/**
 * Magnetic wrapper — children drift toward the pointer while it hovers within
 * the bounds, springing back on leave. The reference site's signature button
 * physics, with an inner counter-drift layer: the content rides slightly
 * ahead of the container (0.45x, same direction, laggier spring) so the
 * element reads as having depth, and the release uses a softer-damped spring
 * for a gentle overshoot.
 */
export function Magnetic({
  children,
  strength = 0.35,
  className,
}: {
  children: ReactNode;
  strength?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const innerX = useMotionValue(0);
  const innerY = useMotionValue(0);
  const active = useRef<Array<AnimationPlaybackControls | null>>([]);

  // Stop any in-flight springs when the wrapper unmounts mid-glide.
  useEffect(
    () => () => {
      for (const a of active.current) a?.stop();
    },
    [],
  );

  const glide = (tx: number, ty: number, outer: SpringCfg, inner: SpringCfg) => {
    for (const a of active.current) a?.stop();
    active.current = [
      animate(x, tx, { ...outer, velocity: x.getVelocity() }),
      animate(y, ty, { ...outer, velocity: y.getVelocity() }),
      animate(innerX, tx * INNER_FACTOR, { ...inner, velocity: innerX.getVelocity() }),
      animate(innerY, ty * INNER_FACTOR, { ...inner, velocity: innerY.getVelocity() }),
    ];
  };

  const onMove = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const tx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const ty = (e.clientY - (rect.top + rect.height / 2)) * strength;
    glide(tx, ty, OUTER_HOVER, INNER_HOVER);
  };

  const onLeave = () => {
    if (reduced) {
      x.set(0);
      y.set(0);
      innerX.set(0);
      innerY.set(0);
      return;
    }
    glide(0, 0, OUTER_RELEASE, INNER_RELEASE);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <motion.span
        className="block will-change-transform"
        style={{ x: innerX, y: innerY }}
      >
        {children}
      </motion.span>
    </motion.div>
  );
}
