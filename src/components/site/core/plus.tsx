/** Thin lusion.co registration mark — the "+" glyphs spacing their grid. */
export function PlusMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`h-5 w-5 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M10 2v16M2 10h16" />
    </svg>
  );
}
