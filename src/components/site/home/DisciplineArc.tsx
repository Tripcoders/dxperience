"use client";

/**
 * DisciplineArc — the "what I do" turn of the scroll narrative, told as
 * the ArcGallery: one full screen where the things I ship ride an endless
 * WebGL strip — each panel a LIVE, muted, looping clip of that discipline
 * at work (see ./drum-backdrops), its name above and its hook under it.
 * The clips are drawn on a uniform 4:3 card that letterboxes them, so the
 * whole frame of every video stays visible as it plays.
 *
 * The strip glides as the page scrolls over the section (the swell and
 * the colour split follow the scroll's speed), a drag or a swipe throws
 * it, and it never runs out at either end. The wheel is never taken from
 * the page — Lenis keeps its glide, so the section can't trap the scroll
 * (unlike the drum it replaces, no wheel ownership is needed at all).
 *
 * The section keeps the old dial's anchor (#what-we-do) and kicker, and
 * the heading rides the site's RevealPiece fade while the panels wipe in
 * one after another on first sight.
 */

import { ArcGallery } from "@/components/ui/arc-gallery";
import { RevealPiece } from "../core/reveal-piece";
import { ARC_ITEMS } from "./drum-backdrops";

export function DisciplineArc() {
  return (
    <section
      id="what-we-do"
      aria-label="What I do — my disciplines"
      className="relative bg-white"
    >
      <ArcGallery
        items={ARC_ITEMS}
        /* Every panel is the same uniform 4:3 card — a little taller than
         * the old 1.6 strip — and each clip is CONTAINED inside it, so the
         * entire video frame is always visible, letterboxed on the card
         * tone when its own shape is squarer. */
        ratio={4 / 3}
        fit="contain"
        /* The top band the strip must clear: the site's floating nav pill
            (≈130px) plus this section's kicker + heading stack. */
        top={230}
        curve={1}
        split={1}
        parallax={1}
        /* The site's ink and muted type colours, painted on the panels. */
        accent="#0a0a0c"
        ink="rgba(58,60,74,0.78)"
        titleWeight={500}
        captionWeight={400}
        /* The round button over a picture — the same white/hairline/ink
            pill voice as the drum's old arrows, teaching the drag. */
        cursor={
          <span
            className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(10,10,12,0.3)] bg-white text-[10px] font-medium tracking-[0.12em] text-[#0a0a0c] uppercase shadow-[0_18px_40px_-18px_rgba(10,10,16,0.4)]"
            style={{
              fontFamily: "var(--font-tech, ui-monospace, monospace)",
            }}
          >
            Drag
          </span>
        }
        className="cursor-grab [font-family:var(--font-display,'Aeonik',sans-serif)] active:cursor-grabbing"
      >
        {/* The section kicker + heading — centered on the strip's top
            band, fading in on entry while the panels wipe up beneath it.
            The hint swaps for touch. */}
        <RevealPiece
          className="pointer-events-none absolute top-[max(11vh,8.75rem)] left-1/2 z-10 w-[min(92vw,60rem)] -translate-x-1/2 text-center"
          duration={1.1}
        >
          <p
            className="text-[11px] font-medium tracking-[0.16em] text-[#74778d] uppercase"
            style={{
              fontFamily: "var(--font-tech, ui-monospace, monospace)",
            }}
          >
            {"\u2733\uFE0E What I do"}
          </p>
          <h2
            className="mt-[0.95rem] text-[clamp(1.7rem,3.1vw,2.7rem)] leading-[1.05] font-medium tracking-[-0.03em] text-[#0a0a0c]"
            style={{
              fontFamily:
                "var(--font-display, 'Aeonik', Helvetica, sans-serif)",
            }}
          >
            What I ship.{" "}
            <span className="text-[#74778d]">
              <span className="[@media(pointer:coarse)]:hidden">
                Scroll or drag.
              </span>
              <span className="hidden [@media(pointer:coarse)]:inline">
                Swipe to browse.
              </span>
            </span>
          </h2>
        </RevealPiece>
      </ArcGallery>
    </section>
  );
}
