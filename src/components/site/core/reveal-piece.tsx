"use client";

/**
 * RevealPiece — now the codrops-paper element reveal: a plain alpha fade
 * on the power2Out curve (the gl-media treatment), played once on the
 * IO-0.15 gate. Same prop surface as before; the motion inside is the
 * reference's — blocks don't rise or flip in codrops-paper, their ink
 * just settles in.
 */

import type { CSSProperties, ReactNode } from "react";
import { usePaperTrigger } from "./paper/trigger";
import { beat } from "./tempo";

export interface RevealPieceProps {
  /** The card / element / block to reveal. Revealed as one piece. */
  children: ReactNode;
  /** Classes for the wrapper — it takes over the child's layout slot. */
  className?: string;
  /** Kept for API compat — the paper reveal is a pure alpha fade. */
  effect?: "fade" | "rise" | "flip" | "scale";
  /** Seconds before the piece starts — cascade siblings with i * 0.08. */
  delay?: number;
  /** Seconds the fade takes. */
  duration?: number;
  /** Kept for API compat (no blur in the paper reveal). */
  blur?: number;
  /** Kept for API compat. */
  tilt?: number;
  /** Kept for API compat. */
  offset?: number;
  /** Kept for API compat. */
  opacity?: number;
  /** Inline styles for the wrapper. */
  style?: CSSProperties;
  /** Wrapper id. */
  id?: string;
}

export function RevealPiece({
  children,
  className,
  delay = 0,
  duration = 1.05,
  style,
  id,
}: RevealPieceProps) {
  const { ref, on } = usePaperTrigger<HTMLDivElement>();

  return (
    <div
      id={id}
      ref={ref}
      className={`pf-fade pf-piece${on ? " on" : ""} ${className ?? ""}`}
      style={{
        transitionDuration: `${beat(duration) * 1000}ms`,
        transitionDelay: `${beat(delay) * 1000}ms`,
        ...style,
      }}
    >
      {/* The inner block fills the wrapper so stretched grid/flex cards
          keep their height through the reveal (the old
          .reveal-piece-inner contract). */}
      <span className="pf-piece-inner">{children}</span>
    </div>
  );
}
