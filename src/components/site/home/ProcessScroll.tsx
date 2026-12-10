"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { processSteps } from "@/content/process";
import { SectionHead } from "../core/section";

/**
 * Sticky horizontal process strip — vertical scroll drives the x-axis
 * translation (the lusion.co scroll-linked section device).
 * Falls back to a vertical stack on mobile / reduced-motion.
 */
export function ProcessScroll() {
  const targetRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState(0);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: targetRef });
  const x = useTransform(scrollYProgress, [0, 1], [0, -range]);
  const progress = useTransform(scrollYProgress, [0, 1], [0.02, 1]);

  useEffect(() => {
    const measure = () => {
      const track = trackRef.current;
      if (!track) return;
      // The track is w-max, so its own scrollWidth === clientWidth.
      // The travel distance is content width minus the visible (viewport) width.
      const visible = track.parentElement?.clientWidth ?? window.innerWidth;
      setRange(Math.max(0, track.scrollWidth - visible));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const steps = (
    <>
      {processSteps.map((s) => (
        <article
          key={s.index}
          className="dx-round flex h-[28rem] w-[19rem] shrink-0 flex-col justify-between border border-dx-line bg-dx-surface p-7 transition-colors duration-500 hover:border-dx-accent/50 md:w-[24rem] md:p-9"
        >
          <div className="flex items-start justify-between">
            <span className="dx-display text-6xl font-light text-dx-fg/15 md:text-7xl">
              {s.index}
            </span>
            <span className="dx-label mt-2 text-dx-accent">Step</span>
          </div>
          <div>
            <h3 className="dx-display-tight mb-4 text-2xl font-normal md:text-3xl">
              {s.title}
            </h3>
            <p className="text-sm leading-relaxed text-dx-mute">{s.detail}</p>
          </div>
        </article>
      ))}
      <div className="flex h-[28rem] w-[19rem] shrink-0 flex-col justify-center md:w-[24rem]">
        <p className="dx-label mb-4 text-dx-accent">The loop</p>
        <p className="dx-display-tight text-3xl font-normal leading-tight md:text-4xl">
          Weekly cycles. Ship, measure, sharpen.
        </p>
        <p className="mt-5 text-sm leading-relaxed text-dx-mute">
          Every engagement runs the same cadence — full visibility at each step,
          validated output at each gate.
        </p>
      </div>
    </>
  );

  return (
    <section aria-label="My approach" className="border-t border-dx-line">
      {/* Desktop: horizontal scroll-linked */}
      <div className="hidden lg:block">
        <div ref={targetRef} className="relative h-[340vh]">
          <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
            <div className="dx-pad">
              <SectionHead label="My approach" index="05 steps" />
              <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
                <h2 className="dx-display-tight text-4xl font-normal xl:text-6xl">
                  From audit to deploy,
                  <span className="text-dx-mute"> without the hand-offs.</span>
                </h2>
                <p className="dx-label !text-[10px] text-dx-mute">
                  ↓ Scroll — the process moves sideways
                </p>
              </div>
            </div>
            <motion.div
              ref={trackRef}
              style={reduced ? undefined : { x }}
              className="dx-pad mt-12 flex w-max gap-6 will-change-transform"
            >
              {steps}
            </motion.div>
            <div className="dx-pad mt-12">
              <div className="h-px w-full bg-dx-line">
                <motion.div
                  className="h-full origin-left bg-dx-accent"
                  style={reduced ? { scaleX: 1 } : { scaleX: progress }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: vertical */}
      <div className="dx-pad py-24 lg:hidden">
        <SectionHead label="My approach" index="05 steps" />
        <h2 className="dx-display-tight mt-6 text-4xl font-normal">
          From audit to deploy,
          <span className="text-dx-mute"> without the hand-offs.</span>
        </h2>
        <div className="mt-12 flex flex-col gap-6">{steps}</div>
      </div>
    </section>
  );
}
