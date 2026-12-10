"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum tilt in degrees (± on both axes). */
  maxRotate?: number;
  /** Specular glare following the pointer. */
  glare?: boolean;
}

/**
 * Pointer-tracked 3D tilt — the lusion.co media-card warp: rotateX/rotateY
 * within ±maxRotate° (spring smoothed) plus a specular glare that follows
 * the pointer. Disabled on coarse pointers (touch) and reduced motion;
 * the card then renders perfectly flat.
 */
export function TiltCard({
  children,
  className = "",
  maxRotate = 7,
  glare = true,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  // matchMedia result cached on first use — pointer type doesn't change.
  const fineRef = useRef<boolean | null>(null);
  const isFinePointer = () => {
    if (fineRef.current === null) {
      fineRef.current =
        typeof window !== "undefined" &&
        window.matchMedia("(pointer: fine)").matches;
    }
    return fineRef.current;
  };

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const go = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const rotateX = useSpring(rx, { stiffness: 190, damping: 20, mass: 0.6 });
  const rotateY = useSpring(ry, { stiffness: 190, damping: 20, mass: 0.6 });
  const glareOpacity = useSpring(go, { stiffness: 160, damping: 22 });
  const glareBackground = useMotionTemplate`radial-gradient(120% 90% at ${gx}% ${gy}%, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.08) 34%, transparent 66%)`;

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || !isFinePointer()) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * maxRotate);
    rx.set(-(py - 0.5) * 2 * maxRotate);
    gx.set(px * 100);
    gy.set(py * 100);
    go.set(1);
  };

  const onPointerLeave = () => {
    rx.set(0);
    ry.set(0);
    go.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
      {glare ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
          style={{ background: glareBackground, opacity: glareOpacity }}
        />
      ) : null}
    </motion.div>
  );
}
