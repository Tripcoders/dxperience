/**
 * DXPERIENCE brand mark — the preloader's pixel-block "D" monogram as a
 * pure SVG. Rendered in a single full color (currentColor) so it rides
 * black on the light canvas and flips white inside dark zones via CSS.
 *
 * 5×5 cell grid (gaps between blocks), row-major fill:
 *   X X X · ·
 *   X · · X ·
 *   X · · X ·
 *   X · · · X
 *   X X X X ·
 */
const CELLS: [number, number][] = [
  [0, 0], [1, 0], [2, 0],
  [0, 1], [3, 1],
  [0, 2], [3, 2],
  [0, 3], [4, 3],
  [0, 4], [1, 4], [2, 4], [3, 4],
];

const CELL = 18;
const GAP = 3.5;
const STEP = CELL + GAP;
/* 5 cells + 4 gaps = 104.5 units square */
const VIEW = 5 * CELL + 4 * GAP;

export function DxMark({
  className,
  title = "DXPERIENCE",
}: {
  className?: string;
  title?: string | false;
}) {
  return (
    <svg
      viewBox={`0 0 ${VIEW} ${VIEW}`}
      className={className}
      role={title ? "img" : "presentation"}
      aria-hidden={title ? undefined : true}
      fill="currentColor"
    >
      {title ? <title>{title}</title> : null}
      {CELLS.map(([col, row]) => (
        <rect
          key={`${col}-${row}`}
          x={col * STEP}
          y={row * STEP}
          width={CELL}
          height={CELL}
          rx={2.5}
        />
      ))}
    </svg>
  );
}

/**
 * Header lockup — the D mark beside the DXPERIENCE wordmark. The mark is
 * black on the light canvas (the requested full-black logo) and follows
 * #header-logo's color flip over dark zones.
 */
export function DxLogo({ className }: { className?: string }) {
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: "0.55em" }}>
      <DxMark className="dx-logo-mark" title={false} />
      <span className="dx-logo-word">DXPERIENCE</span>
    </span>
  );
}
