"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { PaperText } from "../core/paper/paper-text";
import { PaperDrift } from "../core/paper/paper-drift";
import { ParallaxLayer } from "../core/parallax-layer";
import { WindowReveal } from "@/components/ui/window-reveal";
import { ModelLab } from "./ModelLab";

/**
 * Brought to Life — the reference statement beat: the two-line
 * "Hard problems, solved alive." display headline (each line scrub-revealed
 * word by word) inset from the page's left margin, the pitch paragraph
 * riding the same band on the right, and — below, centered — the flat
 * terminal-dark panel holding the MODEL LAB: a live console streaming
 * the agentic development workflow, four provider blocks racing the
 * same spec in real time. Every reveal tied to the scrollbar; no hover
 * effects — the panel stays calm under the pointer.
 */
export function BroughtToLife() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const panelY = useTransform(
    scrollYProgress,
    [0, 1],
    [reduced ? 0 : 56, reduced ? 0 : -56],
  );
  // Scroll-driven entrance warp: the panel arrives rotated in depth and
  // settles square as it crosses the viewport (the reference tilt-in).
  const panelWarp = useTransform(
    scrollYProgress,
    [0.08, 0.42],
    [reduced ? 0 : 12, 0],
  );

  return (
    <section
      ref={ref}
      aria-label="My craft"
      className="relative overflow-hidden py-[9vh]"
    >
      {/* The headline band — the display heading inset from the page
          margin (the iterated layout's quieter register), the pitch
          paragraph balancing it on the right. */}
      <div className="btl-band">
        <h2 className="btl-title">
          <PaperText as="span" className="btl-line" duration={1.4}>
            Product &amp; engineering
          </PaperText>
          <PaperText as="span" className="btl-line" duration={1.4} delay={0.18}>
            through AI and UX
          </PaperText>
        </h2>

        {/* Paragraph — its own parallax plane against the heading. */}
        <ParallaxLayer className="btl-para-wrap" range={42}>
          <PaperText as="p" className="btl-para" duration={1.4} delay={0.2}>
            I bring a deep understanding of product and engineering, and I use
            AI to bridge the two. With UX engineering and UX research at the
            core, I branch out user experience between product and engineering
            using critical thinking and critical analysis to solve the problems
            users face — turning data into insights, and insights into
            data-driven solutions. A solutionist approach to product
            development and scaling: building, maintaining, and continuously
            improving through countless iterations, countless testing, and
            countless feedback. Every metric becomes analysis, every analysis
            becomes a solution.
          </PaperText>
        </ParallaxLayer>
      </div>

      {/* The terminal panel — flat, centered and wide, carrying the
          MODEL LAB: a live console streaming the agentic development
          workflow — the .md files that invoke the best models, and the
          multi-model eval board racing each workflow to its winning
          model, with the human director approving the ship. The console
          IS the panel — one flat ink slab, hairline framed. Revealed as
          one window (the WindowGrid treatment: a small window at its
          bottom corner opens up and across into the full frame, the
          console inside holding still), with the codrops viewport-center
          drift (±6% vh) and the scroll-warped rotateY settle layered
          inside. Static under the pointer — no liquid, no tilt. */}
      <WindowReveal className="btl-panel-piece" corner="left">
        <PaperDrift shift={0.06}>
          <motion.div
            style={{ y: panelY, rotateY: panelWarp, transformPerspective: 1100 }}
          >
            {/* data-cursor="view" — the panel's margin around the console
                still shows the “View” disc cursor; the console itself
                (ModelLab) carries data-cursor="text" so hovering the
                arena swaps to the native text caret — the terminal
                register. */}
            <div className="btl-panel" data-cursor="view" data-cursor-label="View">
              <div className="btl-panel-window">
                <ModelLab />
              </div>
            </div>
          </motion.div>
        </PaperDrift>
      </WindowReveal>
    </section>
  );
}
