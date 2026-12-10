"use client";

import { marqueeWords } from "@/content/site";
import { Marquee } from "../core/marquee";
import { Reveal, SplitWords } from "../core/reveal";
import { DXButton } from "../core/dx-button";

/**
 * lusion.co's "Bold Ideas, Brought to Life" section — monumental two-line
 * display type, supporting paragraph, twin pill actions, and the proof grid.
 */
export function Manifesto() {
  return (
    <section aria-label="Manifesto" className="border-y border-dx-line bg-dx-bg">
      {/* Discipline marquee divider */}
      <div className="border-b border-dx-line py-4">
        <Marquee duration={42}>
          {marqueeWords.map((w) => (
            <span key={w} className="flex items-center">
              <span className="dx-label px-5 text-dx-mute">{w}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-dx-accent" aria-hidden />
            </span>
          ))}
        </Marquee>
      </div>

      <div className="dx-pad py-24 md:py-36">
        <Reveal>
          <p className="dx-label mb-10 text-dx-accent">The practice</p>
        </Reveal>

        <h2 className="dx-display text-[13vw] font-normal leading-[0.92] sm:text-[10vw] lg:text-[7.6rem]">
          <SplitWords as="span" text="Bold ideas," className="block" />
          <SplitWords as="span" text="brought to life." className="block" delay={0.16} />
        </h2>

        <div className="mt-14 grid gap-12 md:mt-20 md:grid-cols-12">
          <div className="md:col-span-7 lg:col-span-8">
            <Reveal>
              <p className="max-w-2xl text-base leading-relaxed text-dx-mute md:text-lg">
                I work at the seam of three problems: what engineering can
                build, what users can use, and what the product needs to win.
                UX research finds the friction; analytics proves we removed
                it; and deep AI fluency — models, tooling, agentic workflows,
                engineering through conversation — lets me plan, prototype
                and ship at a pace no single discipline can touch.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <DXButton to="/about" variant="outline">
                  My Approach
                </DXButton>
                <DXButton to="/work">
                  Featured Work
                </DXButton>
              </div>
            </Reveal>
          </div>
          <div className="md:col-span-5 lg:col-span-4">
            <Reveal delay={0.2}>
              <dl className="grid gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line">
                {[
                  ["Research", "personas, tests, data — the friction, found"],
                  ["Systems", "design + code, one build artifact"],
                  ["AI-fluent", "agentic workflows, shipping at model speed"],
                ].map(([t, d]) => (
                  <div key={t} className="bg-dx-surface p-5">
                    <dt className="dx-label mb-2 text-dx-accent">{t}</dt>
                    <dd className="text-sm leading-relaxed text-dx-dim">{d}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
