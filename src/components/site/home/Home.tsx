"use client";

import { Hero } from "./Hero";
import { AgentWorkspace } from "./AgentWorkspace";
import { AgentIDE } from "./AgentIDE";
import { DisciplineArc } from "./DisciplineArc";
import { ReelIntro } from "./ReelIntro";
import { BroughtToLife } from "./BroughtToLife";
import { ImmersiveStatement } from "./ImmersiveStatement";
import { SelectedWork } from "./SelectedWork";
import { Voices } from "./Voices";
import { AgenticLoop } from "./AgenticLoop";
import { End } from "./End";
import { CritterHandoff } from "./critter-handoff";
import { ReelProvider } from "./reel";
import { PaperDragRows } from "../core/paper/paper-drag-rows";
import { RevealPiece } from "../core/reveal-piece";
import { marqueeWords } from "@/content/site";

/**
 * Disciplines band — the codrops-paper Culture mechanic: two rows of the
 * discipline chips drifting idly in opposite directions (18px/s), grabbable
 * — the drag drives a critically-damped spring (response 0.4) with a
 * velocity fling on release, and the row speed feeds the "open" spring
 * whose --paper-hover / --paper-warp vars swell the type (the DOM stand-in
 * for the WebGL warp). The band also lags the scroll a touch (p² travel)
 * as it crosses the viewport.
 */
function MarqueeBand() {
  return (
    <section className="home-marquee" aria-label="Disciplines">
      <RevealPiece duration={1.1}>
        <PaperDragRows
          className="home-marquee-rows"
          copies={4}
          lag={110}
          cellClassName="home-marquee-set"
        >
          {marqueeWords.map((word) => (
            <span key={word} className="home-marquee-word">
              <span>{word}</span>
              <span className="home-marquee-star" aria-hidden>
                ✳
              </span>
            </span>
          ))}
        </PaperDragRows>
      </RevealPiece>
    </section>
  );
}

/**
 * Home — the reference page anatomy, in order:
 * light hero (statement + the expanding dark canvas panel where the 3D
 * agent crew floats, then falls out of the box into the wash) → THE
 * AGENT WORKSPACE (the crew lands in their bubbles, beams on, working
 * the codebase in unison until the human approves the ship) → THE
 * AGENT IDE (the same loop, live: chat in, code out, tests green, human
 * in the thread) → THE DISCIPLINE ARC (one full screen where the six
 * disciplines ride an endless WebGL strip that swells and splits colour
 * with the scroll's speed — the page's own scroll glides it, a drag or a
 * swipe throws it, each panel carrying its discipline's technologies
 * expanded on the dotted paper) →
 * statement + jacks reel card → Bold Ideas rope section → immersive
 * device → featured work → disciplines marquee → THE FINAL IMAGE (the
 * agentic tunnel's own intro view, framed) which scroll-expands into the
 * full tunnel, plays the metallic tool-totem story, then zooms back out
 * into the framed image — the reverse expand — releasing the page into
 * the "Let's work together!" finale and the agent-filled footer.
 * The ReelProvider mounts the single fullscreen reel overlay.
 */
export function Home() {
  return (
    <ReelProvider>
      <Hero />
      {/* The storyline bridge — the crew pops out of the expanding hero
          and flies into their workspace avatars, scrubbed by scroll. */}
      <CritterHandoff />
      <AgentWorkspace />
      <AgentIDE />
      <DisciplineArc />
      <ReelIntro />
      <BroughtToLife />
      <ImmersiveStatement />
      <SelectedWork />
      <Voices />
      <MarqueeBand />
      <AgenticLoop />
      <End />
    </ReelProvider>
  );
}
