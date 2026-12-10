"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

const LINES = [
  { text: "Step into the agentic era" },
  { text: "and let your product" },
  { text: "run wild." },
];

function StatementLine({
  line,
  index,
  total,
  progress,
}: {
  line: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const reduced = useReducedMotion();
  // Each line brightens in sequence as scroll progresses through the section
  const start = index / total;
  const end = Math.min(1, start + 1 / total + 0.08);
  const opacity = useTransform(progress, [start, end], [0.14, 1]);
  const y = useTransform(progress, [start, end], [reduced ? 0 : 48, 0]);

  return (
    <div className="overflow-hidden">
      <motion.p
        style={{ opacity, y }}
        className="dx-display text-[11.5vw] font-normal leading-[1.02] tracking-[-0.02em] text-dx-fg sm:text-[9vw] lg:text-[7.2vw]"
      >
        {line}
      </motion.p>
    </div>
  );
}

/**
 * lusion.co's "Step into a new world / and let your / imagination run wild"
 * device — display lines that live dim in the void and brighten line by
 * line as you scroll, headed by a "CONTINUE TO SCROLL" cue.
 */
export function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.82", "end 0.45"],
  });
  const footOpacity = useTransform(scrollYProgress, [0.75, 0.95], [0, 1]);

  return (
    <section aria-label="Manifest" className="relative border-t border-dx-line">
      {/* CONTINUE TO SCROLL — the playful lusion.co divider */}
      <div className="dx-pad flex items-center justify-center gap-4 py-10" aria-hidden>
        <span className="h-px w-10 bg-dx-line-strong" />
        <span className="dx-label !text-[9px] text-dx-mute">Continue to scroll</span>
        <span className="h-px w-10 bg-dx-line-strong" />
      </div>

      <div ref={ref} className="dx-pad pb-28 pt-6 md:pb-40 md:pt-10">
        <div className="flex flex-col gap-1 md:gap-2">
          {LINES.map((l, i) => (
            <StatementLine
              key={l.text}
              line={l.text}
              index={i}
              total={LINES.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
        <motion.p
          style={{ opacity: footOpacity }}
          className="dx-label mt-12 text-dx-mute"
        >
          The agentic stack — research, architecture, UX, code, shipped as one system.
        </motion.p>
      </div>
    </section>
  );
}
