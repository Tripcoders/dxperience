"use client";

import { type ReactNode } from "react";
import { StepStack, type Step } from "@/components/ui/step-stack";
import { GridDistortion } from "@/components/ui/grid-distortion";

/**
 * ProcessStack — the studio's whole AI-native build process, told as a deck
 * of six steps dealt onto a living white sheet. The deck goes live while the
 * panel is still sliding in over the hero's veil: the headline scrubs up as
 * the sheet arrives and the first card is already rising as the pin settles,
 * so the hand-off from the hero reads as one choreographed motion with no
 * dead scroll between the two.
 *
 * The sheet is white, but alive — the site's liquid language, in daylight:
 *  - a GridDistortion light-silk surface the pointer drags around, with idle
 *    wander and click ripples, grounded by a soft cool tint,
 *  - the blue bloom — the light the cards fill with as they rise — pooling
 *    at the sheet's foot and lifting as the steps land,
 *  - and at the end the whole stage washes into the page canvas, so the
 *    next section melts in seamlessly.
 */

const TINT = "#1a2ffb"; // the site blue — the light
const TINT_INK = "#ffffff";

interface Stage {
  title: string;
  line: string;
  chips: string[];
}

const STAGES: Stage[] = [
  {
    title: "Agentic design",
    line: "Screens take shape agentically in Penpot.dev, then Claude design iterates the flows until they feel inevitable.",
    chips: ["Penpot.dev", "Claude design", "Flows"],
  },
  {
    title: "Claude Code iteration",
    line: "Design and build run as one loop — Claude Code turns each screen into typed React and I iterate screen after screen.",
    chips: ["Claude Code", "Next.js", "Strict TS"],
  },
  {
    title: "CodeRabbit review",
    line: "Every diff walks through CodeRabbit before a human reads it — logic, structure and regressions flagged early.",
    chips: ["CodeRabbit", "Reviews", "Diffs"],
  },
  {
    title: "Testing with TestSprite",
    line: "TestSprite and the heaviest AI testing platforms exercise every flow I ship — against real personas, at real scale.",
    chips: ["TestSprite", "E2E", "Personas"],
  },
  {
    title: "Structure & performance",
    line: "The codebase gets structured, class names fixed, and performance profiled until every interaction lands instantly.",
    chips: ["Architecture", "Perf", "CWV"],
  },
  {
    title: "Research to screens",
    line: "I own the UX research — personas, sessions, data — and translate the insights into screens that solve the problem.",
    chips: ["UX research", "Insights", "Data-driven"],
  },
];

/** One card face. Colours flow through --step-* vars, so the copy filled
 *  with the light re-inks itself to white-on-blue. Sized in cqw — the card
 *  itself is the container. */
function stageFace(s: Stage, i: number): ReactNode {
  return (
    <div className="ps-face">
      <div className="ps-face-in">
        <div className="ps-face-top">
          <span className="ps-face-index">{String(i + 1).padStart(2, "0")}</span>
          <span className="ps-face-star" aria-hidden>
            ✳
          </span>
        </div>
        <div className="ps-face-main">
          <span className="ps-face-title">{s.title}</span>
          <span className="ps-face-line">{s.line}</span>
        </div>
        <div className="ps-face-chips">
          {s.chips.map((chip) => (
            <span key={chip} className="ps-face-chip">
              {chip}
            </span>
          ))}
        </div>
        {/* Where you are in the deck: one segment per step, filled up to this one. */}
        <div className="ps-face-dots" aria-hidden>
          {STAGES.map((_, j) => (
            <span
              key={j}
              className="ps-face-dot"
              style={{
                background:
                  j <= i
                    ? "var(--step-accent, #1a2ffb)"
                    : "var(--step-track, rgb(10 10 11 / 0.1))",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

const STEPS: Step[] = STAGES.map((s, i) => ({
  label: `Step ${i + 1} of ${STAGES.length}: ${s.title}. ${s.line}`,
  content: stageFace(s, i),
}));

/**
 * The deck, on the white sheet. Six steps deal out of the silk; the giant
 * "How it works" line slides behind them the whole way through, and the
 * stage melts into the page canvas as the pin releases.
 */
export function ProcessStack() {
  return (
    <section className="processstack" aria-label="The process — how I build">
      <StepStack
        steps={STEPS}
        marquee="How it works"
        tint={TINT}
        tintInk={TINT_INK}
        length={6}
        aspect={1.14}
        radius={20}
        curl={110}
        bounce={0.5}
        className="processstack-host"
        marqueeClassName="ps-marquee"
      >
        {/* The sheet — white, but a living liquid-silk surface the pointer
            drags around, grounded into the page by the cool tint. The body
            stays light: this section is daylight, not night. */}
        <div className="ps-sheet" aria-hidden>
          <GridDistortion
            imageSrc="/media/process-light.png"
            grid={14}
            radius={0.2}
            strength={0.15}
            mode="drag"
            softness={1}
            chroma={0}
            idle={0.3}
            clickRipple
            intro
            className="ps-sheet-warp"
          />
          <div className="ps-sheet-tint" />
        </div>

        {/* The bloom — the light the cards fill with, pooling at the foot of
            the sheet and rising in the site blue as the steps land. */}
        <div className="ps-bloom" aria-hidden>
          <div className="ps-bloom-core" />
        </div>

        {/* The foot — the sheet dissolves toward the page canvas on the last
            stretch of the pin, so the melt has already begun. */}
        <div className="ps-foot" aria-hidden />

        {/* The headline — scrubs in while the panel is still sliding in over
            the hero's veil (--p runs slightly negative there, see the CSS),
            then lifts, blurs and fades as the first card lands (scrubbed by
            --p inline). */}
        <div className="ps-head">
          <div className="ps-head-rise">
            <p className="ps-kicker">
              <span aria-hidden>✳</span> How I build
            </p>
            <h2
              className="ps-title"
              style={{
                opacity: "clamp(0, 1 - (var(--p) + 0.02) * 11, 1)",
                translate: "0 calc(clamp(0, var(--p) + 0.02, 0.1) * -60svh)",
                filter: "blur(calc(clamp(0, var(--p) + 0.02, 0.1) * 60px))",
              }}
            >
              <span className="ps-title-line">One agentic loop, six moves.</span>
              <span className="ps-title-line ps-title-dim">
                Scroll to walk the deck.
              </span>
            </h2>
          </div>
        </div>

        {/* The signature — once every step is down, the promise fades in. */}
        <p className="ps-sig">
          Every engagement runs this loop — first screen to final audit, owned
          end to end.
        </p>

        {/* The release — the final wash: the whole stage melts into the page
            canvas right as the pin releases, so the next section arrives over
            pure canvas. One continuous page, no seam. */}
        <div className="ps-release" aria-hidden />
      </StepStack>
    </section>
  );
}
