"use client";

/**
 * ReelIntro — the first light beat after the hero's expanding panel veils
 * into the white canvas: the centered statement headline revealing on
 * entry with the codrops line rise (measured lines, expo ease, masks),
 * then the TEAM TERMINAL card — a wide, centered 16:9 dark rounded slab
 * where the studio owner, the Product Manager and the Cloud Engineer
 * run a full sprint in chat (the communication workflow, live).
 *
 * The whole card is the VIEW trigger (cursor label: "View"): clicking
 * it expands the terminal into the interactive CREW TERMINAL MODAL —
 * the same room, bigger, where the visitor can type and upload a spec
 * and the crew answers in character.
 */

import { useState } from "react";
import { PaperText } from "../core/paper/paper-text";
import { ParallaxLayer } from "../core/parallax-layer";
import { WindowReveal } from "@/components/ui/window-reveal";
import { TeamTerminal } from "./TeamTerminal";
import { CrewTerminalModal } from "./CrewTerminalModal";

export function ReelIntro() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="reelintro" aria-label="The team terminal">
      {/* The statement rides the page's parallax — its own drift rate
          against the reel card below. */}
      <ParallaxLayer className="reelintro-statement-grid" range={26}>
        <PaperText as="h2" className="reelintro-statement" duration={1.4}>
          Strategy, design, data, code — one practice
        </PaperText>
      </ParallaxLayer>

      {/* The terminal card — wide and centered, revealed as one window
          (the WindowGrid treatment: a small window pinned to its bottom
          corner opens up and across into the full frame, the terminal
          inside holding still). Static under the pointer — no liquid goo,
          no tilt; the life is the conversation itself. Clicking opens the
          bigger interactive view (the crew terminal modal). */}
      <div className="reelintro-grid">
        <WindowReveal className="reelintro-cardwrap" corner="right">
          <div
            className="reelintro-card"
            role="button"
            tabIndex={0}
            aria-label="Open the interactive team terminal"
            data-cursor="view"
            data-cursor-label="View"
            onClick={() => setExpanded(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setExpanded(true);
              }
            }}
          >
            {/* The terminal cover — Me (design + engineering), Rob (cloud
                dev) and Janice (product mngr) running a full sprint in
                chat — brief, plan, delegate, provision, ship — the
                communication workflow as a living conversation. The
                terminal is a UI surface, pinned exactly to the card (no
                drift, no inset): the conversation stays put while the
                page moves. */}
            <TeamTerminal />
          </div>
        </WindowReveal>
      </div>

      {/* The bigger view — the same room, interactive: chat + spec
          upload with the crew, answered in character. */}
      <CrewTerminalModal open={expanded} onClose={() => setExpanded(false)} />
    </section>
  );
}
