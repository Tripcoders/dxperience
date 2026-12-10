"use client";

/**
 * LoadSquares — the loading readout: six little interconnected squares on a
 * shared hairline track, each one continuously flipping on its X axis and
 * revealing the next character color at every quarter-turn — the exact
 * palette of the six fuzzy residents (cloud yellow, flower pink, cube blue,
 * triangle red, bean green, puff purple). The per-square phase offsets pass
 * the colors down the row like a conveyor, so the row flickers through all
 * six colors while it loads. No "Loading" word anywhere — the flip IS the
 * loading signal.
 */

import type { CSSProperties } from "react";

/** The fuzzy cast's own colors — cloud, flower, cube, triangle, bean, puff. */
export const CRITTER_COLORS = [
  "#f0bc14",
  "#e26a9d",
  "#2e7ed6",
  "#fc3b2f",
  "#32b763",
  "#a88cf0",
] as const;

export function LoadSquares({
  size = 13,
  className = "",
}: {
  /** Square edge length, px. */
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={`dx-load-squares ${className}`}
      aria-hidden
      style={
        {
          "--dx-load-size": `${size}px`,
        } as CSSProperties
      }
    >
      {CRITTER_COLORS.map((_, i) => (
        <span
          key={i}
          className="dx-load-sq"
          /* One color-segment phase offset per square — the colors flow
             down the row. */
          style={{ animationDelay: `${(-0.3 * i).toFixed(2)}s` }}
        />
      ))}
    </div>
  );
}
