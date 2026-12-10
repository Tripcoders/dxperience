"use client";

/**
 * DisciplineDrum — the "what I do" turn of the scroll narrative,
 * retold as the WordDrum: one full screen where the six disciplines
 * ride a cylinder of titles, turned by the wheel, a drag or a swipe,
 * each settling between two hairlines over its own EXPANDED backdrop —
 * the discipline's technologies and icons blown up to hero scale on
 * the site's dotted paper (see ./drum-backdrops).
 *
 * Scroll integration — the drum never traps the page:
 *   · while it doesn't fill the screen the wheel is left to the page
 *   · at the first/last title the wheel moving off the end is released
 *   · the moment it takes the wheel (onWheelOwnership) the section
 *     freezes Lenis's in-flight glide exactly where it is, so the
 *     smooth scroll and the drum never fight over the same notch
 *
 * The section keeps the old dial's anchor (#what-we-do) and kicker.
 */

import { useCallback } from "react";
import { WordDrum } from "@/components/ui/word-drum";
import { useLenis } from "../core/smooth-scroll";
import { DRUM_ITEMS } from "./drum-backdrops";

export function DisciplineDrum() {
  const lenis = useLenis();

  const handleWheelOwnership = useCallback(
    (owns: boolean) => {
      if (!lenis) return;
      if (owns) {
        // Freeze any in-flight glide exactly where it is — the drum
        // takes the wheel the instant it fills the screen.
        lenis.scrollTo(lenis.scroll, { immediate: true, force: true });
      }
      // Releasing needs nothing: the drum lets the boundary wheel
      // event bubble, and the still-running Lenis picks it up.
    },
    [lenis],
  );

  return (
    <section
      id="what-we-do"
      aria-label="What I do — my disciplines"
      className="relative"
    >
      <WordDrum
        items={DRUM_ITEMS}
        spacing={20}
        onWheelOwnership={handleWheelOwnership}
      />
      {/* The section kicker — the same voice the dial carried, pinned
          over the drum's top-left corner (the hint lives top-right). */}
      <p
        className="pointer-events-none absolute top-[max(4vh,1.3rem)] left-[max(5vw,40px)] z-10 text-[11px] font-medium uppercase tracking-[0.16em] text-[#74778d]"
        style={{ fontFamily: "var(--font-tech, ui-monospace, monospace)" }}
      >
        {"\u2733\uFE0E What I do"}
      </p>
    </section>
  );
}
