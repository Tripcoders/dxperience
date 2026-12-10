"use client";

/**
 * VOICES — the Quote Orbit (Louis Studios) carrying the site's own
 * client voices: a slowly turning wireframe globe where every testimonial
 * lives as a coloured avatar dot orbiting the sphere — click (or let the
 * autoplay step) and the dot melts into the floating quote card with its
 * quote, then folds back into orbit. Drag spins the globe; hover pauses
 * the autoplay. The piece is themed onto the site's own canvas — white
 * background, ink text, the brand blue accent, the hairline frame — so
 * it reads as one more section of the page, not a pasted widget.
 *
 * The roster: ten people from ten different sections of the globe —
 * latitudes spread from 22° to 65° and longitudes paced evenly (~36°
 * apart), so at any rotation a full handful of faces is riding the
 * visible hemisphere, easy to click, while the rest come around as the
 * globe keeps turning.
 */

import { QuoteOrbit, type QuoteVoice } from "@/components/ui/quote-orbit";
import { RevealPiece } from "../core/reveal-piece";

const VOICES: QuoteVoice[] = [
  {
    name: "Collin",
    role: "Product Lead · Austin",
    avatar: "/media/voices/collin.png",
    quote:
      "He deconstructed our onboarding friction and lifted conversion 25% — the redesign didn't just look better, it performed.",
    color: "#1a2ffb",
    ring: 45,
    angle: 10,
  },
  {
    name: "Marcus Chen",
    role: "Product Manager · Singapore",
    avatar: "/media/avatars/team-pm.png",
    quote:
      "He turned a tangled spec into a crisp, testable roadmap in days — the whole squad rallied behind the prototypes.",
    color: "#0ea5a5",
    ring: 60,
    angle: 46,
  },
  {
    name: "Matty Lawson",
    role: "Engineering Manager · London",
    avatar: "/media/voices/matty.png",
    quote:
      "A senior designer who talks shop with the backend team — every design landed beautiful and ready to ship.",
    color: "#8b2ff7",
    ring: 55,
    angle: 82,
  },
  {
    name: "Chloe Simat",
    role: "Founder & CEO · Sydney",
    avatar: "/media/voices/chloe.png",
    quote:
      "By streamlining our checkout UI and optimizing frontend performance, he directly contributed to a record-breaking quarter.",
    color: "#f255a8",
    ring: 32,
    angle: 118,
  },
  {
    name: "Jay Brooks",
    role: "Startup Founder · Toronto",
    avatar: "/media/avatars/team-cloud.png",
    quote:
      "From first wireframe to live product in six weeks — our investors thought we'd hired a whole agency.",
    color: "#f0bc14",
    ring: 45,
    angle: 154,
  },
  {
    name: "Leo V",
    role: "Head of Engineering · Amsterdam",
    avatar: "/media/voices/leo.png",
    quote:
      "He delivered high-fidelity UI and then wrote the React to match — his code is as clean as his designs.",
    color: "#fb8b3c",
    ring: 60,
    angle: 190,
  },
  {
    name: "Amara Osei",
    role: "Design Systems Lead · Accra",
    avatar: "/media/voices/amara.jpg",
    quote:
      "He built our design system's tokens and docs in one pass — every team ships consistent UI now, without pinging design.",
    color: "#32b763",
    ring: 22,
    angle: 226,
  },
  {
    name: "Jonas Weber",
    role: "Staff Engineer · Berlin",
    avatar: "/media/voices/jonas.jpg",
    quote:
      "Rare mix: motion design taste plus production TypeScript. Our Lighthouse scores went up, not down.",
    color: "#fc3b2f",
    ring: 52,
    angle: 262,
  },
  {
    name: "Priya Nair",
    role: "Head of Product · Bangalore",
    avatar: "/media/voices/priya.jpg",
    quote:
      "He turned our fuzzy AI feature brief into a tested prototype in two weeks — users got it instantly.",
    color: "#a88cf0",
    ring: 38,
    angle: 298,
  },
  {
    name: "Sofía Reyes",
    role: "Startup Founder · Mexico City",
    avatar: "/media/voices/sophia.jpg",
    quote:
      "The first partner who prototypes with real models instead of static mockups. Our fundraising demos got easier.",
    color: "#3bc4e8",
    ring: 65,
    angle: 334,
  },
];

export function Voices() {
  return (
    <section
      aria-label="Client voices"
      className="dx-pad isolate relative border-t border-dx-line"
    >
      <RevealPiece duration={1} blur={6}>
        <div className="voices-orbit-stage">
          <QuoteOrbit
            voices={VOICES}
            eyebrow="A little feedback"
            title="What the people I build with say."
            subtitle=""
            background="transparent"
            color="#0a0a0c"
            mutedColor="#74778d"
            accent="#1a2ffb"
            globeColor="#0a0a0c"
            lineColor="rgba(10, 10, 12, 0.13)"
            cardColor="rgba(255, 255, 255, 0.95)"
            font='Aeonik, "Helvetica Neue", Helvetica, Arial, sans-serif'
            uiFont="var(--font-tech)"
            frame={false}
            autoPlay
            interval={5600}
            draggable
            style={{ minHeight: 0 }}
          />
        </div>
      </RevealPiece>
    </section>
  );
}
