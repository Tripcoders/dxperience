"use client";

import { projects, type CaseStudy } from "@/content/projects";
import { useRouter } from "../core/router";
import { PaperText } from "../core/paper/paper-text";
import { ParallaxLayer } from "../core/parallax-layer";
import { RevealPiece } from "../core/reveal-piece";
import { WindowReveal } from "@/components/ui/window-reveal";
import {
  FlexCarousel,
  type FlexCarouselItem,
} from "@/components/ui/flex-carousel";

/**
 * Featured Work — the paper treatment: the "Featured work" title reveals
 * on entry with the codrops line rise (measured lines, expo ease, mask),
 * then the FlexCarousel thread through the invisible tilted glass fades
 * in as one piece (the gl-media alpha settle). Clicking the centered case
 * opens it; the row can also be dragged, wheeled or keyed through.
 * Closed by the centered "See all projects" dot-flood CTA.
 */

/** The featured set, in viewing order: Ink Games leads (its preview is
 *  the living loop — the video cover plays right in the row), Sapphire,
 *  Cloudbet, Capitec and Rewards close. Every case with a video cover
 *  carries it into the row; the rest ride their covers. */
const FEATURED_SLUGS = [
  "ink",
  "sapphire",
  "cloudbet",
  "capitec-ux-audit",
  "rewards",
] as const;

/** The role line under each card's title — varied per case so the row
 *  reads as the full practice: product design, UI/UX design and
 *  development all represented. */
const ROLE_LABELS: Record<string, string> = {
  ink: "Web Design & Development",
  sapphire: "Product Design & Development",
  cloudbet: "UI / UX Design",
  "capitec-ux-audit": "UX Audit & Redesign",
  rewards: "Product Design",
};

export function SelectedWork() {
  const { navigate } = useRouter();
  const featured = FEATURED_SLUGS.map((slug) =>
    projects.find((p) => p.slug === slug),
  ).filter((p): p is CaseStudy => Boolean(p));

  const items: FlexCarouselItem[] = featured.map((project) => ({
    src: project.coverVideo ? project.coverVideo.poster : project.cover,
    alt: project.coverAlt,
    title: project.title,
    subtitle: ROLE_LABELS[project.slug] ?? project.category,
    video: project.coverVideo
      ? { src: project.coverVideo.src, poster: project.coverVideo.poster }
      : undefined,
  }));

  return (
    <section className="featured section" aria-label="Featured work">
      <ParallaxLayer className="featured-head" range={28}>
        {/* The title only — the work speaks for itself. */}
        <PaperText as="h2" className="featured-title" duration={1.4}>
          Featured work
        </PaperText>
      </ParallaxLayer>

      {/* The lens row — every featured case study threading through the
          invisible glass, revealed as one window (the WindowGrid
          treatment: a small window at the row's bottom corner opens up
          and across into the full frame, the cards inside holding
          still — the carousel's own card intro is off so the window is
          the only reveal). Clicking the centered card opens the case
          study; drag, wheel or arrow-key through the set. */}
      <WindowReveal className="featured-carousel" corner="left">
        <div
          className="featured-carousel-stage"
          data-cursor="view"
          data-cursor-label="Open case"
        >
          <FlexCarousel
            items={items}
            preset="liquid"
            intro="none"
            cardHeight={0.62}
            gap={14}
            radius={14}
            squeeze={0.18}
            focusOnClick={false}
            captions
            onSelect={(index) => {
              const project = featured[index];
              if (project) navigate(`/work/${project.slug}`);
            }}
          />
        </div>
      </WindowReveal>

      <div className="featured-cta-wrap">
        <RevealPiece className="featured-cta-piece" duration={0.9}>
          <a
            className="cta"
            href="#/work"
            onClick={(e) => {
              e.preventDefault();
              navigate("/work");
            }}
          >
            <span className="cta-dot" />
            <span className="cta-text">See all projects</span>
            <span className="cta-arrow">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 16 16">
                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.343 8h11.314m0 0L8.673 3.016M13.657 8l-4.984 4.984" />
              </svg>
            </span>
          </a>
        </RevealPiece>
      </div>
    </section>
  );
}
