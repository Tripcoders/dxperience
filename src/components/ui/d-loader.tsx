import type { CSSProperties } from "react";

/**
 * DLoader — the diamond pixel-chase preloader (shadcn "diamond" loader:
 * eight staggered pixel rects blinking in sequence around a diamond),
 * reshaped to the DXPERIENCE logo's own pixel-block "D" monogram.
 *
 * The animation is the diamond's, untouched — each cell lights instantly
 * then eases out over the full cycle (`0% → 0, 1% → 1, 100% → 0`,
 * ease-in-out, infinite), the delays staggered evenly so a bright head
 * chases around the shape with a fading tail. Only the SHAPE changed:
 * the D's thirteen blocks are ordered along its own outline (top edge →
 * right edge → tail → bottom edge → left edge) so the chase runs
 * continuously around the letterform instead of a diamond's ring.
 *
 * Geometry matches logo.tsx exactly (5×5 cell grid, 18u cells, 3.5u
 * gaps, 2.5u corner radius) so the loader reads as the brand mark
 * itself, flickering to life.
 */

/** The D's blocks in OUTLINE-TRACE order — the chase path. */
const TRACE: [number, number][] = [
  // top edge, left → right
  [0, 0], [1, 0], [2, 0],
  // right edge, down
  [3, 1], [3, 2],
  // the tail
  [4, 3],
  // bottom edge, right → left
  [3, 4], [2, 4], [1, 4], [0, 4],
  // left edge, up
  [0, 3], [0, 2], [0, 1],
];

const CELL = 18;
const GAP = 3.5;
const STEP = CELL + GAP;
/* 5 cells + 4 gaps = 104.5 units square (same viewBox as the logo) */
const VIEW = 5 * CELL + 4 * GAP;

/** One full chase cycle: stagger × cell count (the diamond used
 * 0.1s × 8 = 0.8s; the D has thirteen blocks → 1.3s). */
const STAGGER = 0.1;
const DURATION = TRACE.length * STAGGER;

export function DLoader({
  className,
  style,
  title = "Loading",
  colors,
  mode = "chase",
  fadeDuration = 1.3,
}: {
  className?: string;
  style?: CSSProperties;
  title?: string | false;
  /** Per-block fills — the boot logo passes the five agent hues so the
   *  mark wears the crew's colors. Cycled by index; omit for one ink. */
  colors?: string[];
  /** `chase` is the original pixel-chase (a bright head + fading tail
   *  running the outline). `fade` is the calm register: every block
   *  holds its color and breathes — a slow opacity swell rolling
   *  through the letterform, one block after the next. */
  mode?: "chase" | "fade";
  /** One breath in fade mode, seconds (default 1.3). */
  fadeDuration?: number;
}) {
  const chase = mode === "chase";
  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className={className}
      style={style}
      fill="currentColor"
      role={title ? "status" : "presentation"}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
    >
      <style>{`
        @keyframes d-loader-pixel {
          0% { opacity: 0; }
          1% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes d-loader-fade {
          0% { opacity: 0.14; }
          50% { opacity: 1; }
          100% { opacity: 0.14; }
        }
        ${TRACE.map(
          (_, i) =>
            `.d-loader-px-${i} { animation: ${chase ? "d-loader-pixel" : "d-loader-fade"} ${
              chase ? DURATION : fadeDuration
            }s ease-in-out ${(i * STAGGER).toFixed(2)}s infinite; }`,
        ).join("\n        ")}
        @media (prefers-reduced-motion: reduce) {
          ${TRACE.map((_, i) => `.d-loader-px-${i} { animation: none; opacity: 1; }`).join("\n          ")}
        }
      `}</style>
      {TRACE.map(([col, row], i) => (
        <rect
          key={`${col}-${row}`}
          className={`d-loader-px-${i}`}
          x={col * STEP}
          y={row * STEP}
          width={CELL}
          height={CELL}
          rx={2.5}
          fill={colors ? colors[i % colors.length] : undefined}
        />
      ))}
    </svg>
  );
}

export { DLoader as Diamond };
export default DLoader;
