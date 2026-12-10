"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { projects } from "@/content/projects";
import { WarpGrid } from "@/components/ui/warp-grid";
import { DXButton } from "../core/dx-button";
import { pageGate } from "../core/page-gate";
import { ParallaxLayer } from "../core/parallax-layer";
import { RevealPiece } from "../core/reveal-piece";

/**
 * A gentle entrance: rises and fades in, a beat after `delay` seconds.
 * Gate-aware — the rise only plays once the curtain transition has fully
 * lifted (pageGate open), so it never animates hidden behind the panels.
 */
function Rise({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const [go, setGo] = useState(() => pageGate.isOpen());
  useEffect(() => {
    if (go) return;
    return pageGate.subscribe(() => setGo(true));
  }, [go]);
  return (
    <div
      className={className}
      style={
        go
          ? { animation: `rh-rise 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s both` }
          : { opacity: 0 }
      }
    >
      <style>{`@keyframes rh-rise { from { opacity: 0; transform: translateY(28px); } } @media (prefers-reduced-motion: reduce) { @keyframes rh-rise { from { opacity: 0; } } }`}</style>
      {children}
    </div>
  );
}

/**
 * The work index — the WarpGrid treatment: every case study drawn in WebGL,
 * cards bending with the scroll's speed, arriving cards growing in turned,
 * titles rolling away while the page moves and typing back once it settles.
 * The liquid hover card is gone; the grid owns the motion now.
 */
export function WorkIndex() {
  // Referentially stable — the WebGL grid builds once per visit.
  const items = useMemo(
    () =>
      projects.map((p) => ({
        src: p.cover,
        alt: p.coverAlt,
        title: p.title,
        meta: `${p.industry} · ${p.year}`,
        href: `#/work/${p.slug}`,
        // A project with a video cover previews live on the grid —
        // the video loop plays over its poster.
        video: p.coverVideo?.src,
      })),
    [],
  );

  return (
    <div className="dx-pad pb-[16vh]">
      {/* One giant word with the count at its shoulder and an arrow at its
          foot, pointing down into the work. */}
      <header className="flex min-h-[42svh] items-end pt-[10vh] pb-[7vh]">
        <ParallaxLayer range={54} className="w-full">
        {/* The main title — the exact register of every case-study name
            ("Rewards", "Atlas"…): same display cut, same normal weight,
            same leading and tracking. One type system across the work. */}
        <Rise className="dx-display flex items-stretch gap-[0.14em] text-[13vw] font-normal leading-[0.9] tracking-[-0.02em] text-dx-fg sm:text-7xl md:text-8xl">
          {/* The tight line box would let the k hang into the grid; padding keeps its descender clear. */}
          <h1 className="pb-[0.2em]">The work.</h1>
          <div className="flex flex-col justify-between pt-[0.04em] pb-[1.05em] text-[0.2em] leading-none tracking-[-0.02em]">
            <span>{items.length}</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-[0.9em] w-[0.9em]">
              <path d="M4 4l12 12M16 6v10H6" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </div>
        </Rise>
        </ParallaxLayer>
      </header>
      <WarpGrid items={items} aspect={4 / 3} />
      {/* The closing band — rises into view with the site's shared fade-up
          reveal (scroll-triggered, like every element on the page). On small
          screens the heading and the site-standard button stack with real
          air between them; from sm up they share the baseline row again. */}
      <RevealPiece
        className="mt-[18vh]"
        duration={0.95}
        delay={0.08}
      >
        <ParallaxLayer range={36}>
          {/* The flex lives on a plain wrapper INSIDE the layer — ParallaxLayer
              parks its className on an outer div whose inner motion div holds
              the children, so a flex className there never reaches them. */}
          <div className="flex flex-col items-start gap-12 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
            {/* The tight line box would let the p's descender crowd the button
                under it; the padding keeps its descender clear. */}
            <p className="dx-display pb-[0.14em] text-[13vw] font-normal leading-[0.9] tracking-[-0.02em] text-dx-fg sm:text-7xl md:text-8xl">
              That&apos;s the lot.
            </p>
            <DXButton to="/contact" ariaLabel="Start a project">
              Start a project
            </DXButton>
          </div>
        </ParallaxLayer>
      </RevealPiece>
    </div>
  );
}
