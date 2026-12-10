"use client";

import { ShaderCanvas } from "../core/shader-canvas";
import { DXButton } from "../core/dx-button";
import { Reveal, SplitWords } from "../core/reveal";
import { useLiveChat } from "./LiveChatModal";

/** Closing argument — lusion.co's "Is your big idea ready to go wild?"
 *  device. The "Let's work together!" button opens the LIVE CHAT modal
 *  (chat now + book a meeting) instead of routing away. */
export function CTA() {
  const { open } = useLiveChat();

  return (
    <section aria-label="Start a project" className="relative overflow-hidden border-t border-dx-line">
      <ShaderCanvas
        className="absolute inset-0 h-full w-full opacity-90"
        base="#dfe1ec"
        c1="#f0f2f9"
        c2="#b9dcec"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-dx-bg via-transparent to-dx-bg"
      />

      <div className="dx-pad relative z-10 flex min-h-[75vh] flex-col items-center justify-center py-28 text-center">
        <Reveal>
          <p className="dx-label mb-8 text-dx-blue">
            One production slot open — Q1 2027
          </p>
        </Reveal>
        <SplitWords
          as="h2"
          text="Is your big idea ready to go wild?"
          className="dx-display max-w-5xl text-[11vw] font-normal leading-[0.98] sm:text-6xl md:text-7xl lg:text-8xl"
        />
        <Reveal delay={0.25}>
          <p className="mx-auto mt-8 max-w-xl text-base leading-relaxed text-dx-dim md:text-lg">
            Bring the ambitious version — strategy, design and production code,
            handled end to end, in one system.
          </p>
        </Reveal>
        <Reveal delay={0.35}>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
            <DXButton onClick={open} ariaLabel="Let's work together — chat now">
              Let&apos;s work together!
            </DXButton>
            <DXButton to="/work" variant="outline">
              Read a case study
            </DXButton>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
