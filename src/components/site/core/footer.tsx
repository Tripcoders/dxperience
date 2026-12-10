"use client";

/**
 * Footer — the fuzzy critter playground in the reference stacking context,
 * now entering on the codrops-paper lift: the whole sheet content starts
 * 16% of the footer's height above its resting place and slides down into
 * the frame, scroll-linked (translateY = -(1-p)·lift where p is the
 * footer's viewport progress) — the SiteFooter mechanic, tuned down from
 * the reference's 50% to share the stage with the critter choreography.
 */

import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { site } from "@/content/site";
import { Link, type RouteView } from "./router";
import { DxMark } from "./logo";
import { usePaper } from "./smooth-scroll";
import FuzzyCritterFooter, {
  type FooterColumn,
  type FooterLink,
} from "@/components/ui/fuzzy-critter-footer";

/** The reference 24px filled → arrow (newsletter submit + next-page band). */
function LongArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M1.9999 11.9998C1.9999 12.552 2.44762 12.9997 2.9999 12.9997H18.9757C18.8901 13.148 18.7838 13.2876 18.657 13.4144L12.2931 19.7784C11.9025 20.1689 11.9025 20.8021 12.2931 21.1926C12.6836 21.5831 13.3168 21.5831 13.7073 21.1926L22.1926 12.7073C22.5831 12.3168 22.5831 11.6836 22.1926 11.2931L22.1924 11.293L13.7071 2.80767C13.3166 2.41715 12.6834 2.41715 12.2929 2.80767C11.9024 3.1982 11.9024 3.82136 12.2929 4.22189L18.657 10.586C18.7836 10.7126 18.8896 10.8518 18.9752 10.9998H2.9999C2.44762 10.9997 1.9999 11.4475 1.9999 11.9998Z"
      />
    </svg>
  );
}

/** Where the next-page band sends you — the reference's page cycle. */
interface NextPage {
  to: string;
  /** Main title word(s); the band CSS uppercases them. */
  title: string;
  /** Extra title words, shown only when there is horizontal room (md+). */
  tail?: string;
  /** Accessible name used for the link's aria-label. */
  label: string;
}

const NEXT_PAGE: Record<RouteView, NextPage> = {
  home: { to: "/about", title: "About me", label: "About me" },
  about: { to: "/work", title: "Work", label: "Work" },
  work: { to: "/contact", title: "Contact", label: "Contact" },
  case: { to: "/contact", title: "Contact", label: "Contact" },
  news: { to: "/contact", title: "Contact", label: "Contact" },
  contact: { to: "/", title: "Home", label: "Home" },
};

/**
 * ScrollNavBand — the pinned black band beneath the white footer:
 * `#scroll-nav-content` wraps the mono-free uppercase stack — the
 * "Keep scrolling to learn more" subtitle, the next page's title as one
 * giant link with the NEXT PAGE progress rail to its right, and the five
 * cross markers laid on the closing line at 25% intervals.
 * All styling lives in the #scroll-nav-section block in globals.css.
 */
function ScrollNavBand({ view }: { view: RouteView }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const next = NEXT_PAGE[view];

  // The band is the last section of the page, so "end end" completes exactly
  // when the band docks at the bottom of the viewport — a full 0→1 sweep.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });

  // Lime fill — useTransform's default clamp guards the overshoot edges.
  const barScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  // Light counter-drift: the title lags the scroll by a touch, so the band
  // feels pinned as it passes (no drift under reduced motion).
  const textY = useTransform(
    scrollYProgress,
    [0, 1],
    [reduced ? 0 : -20, reduced ? 0 : 20],
  );

  return (
    <section
      id="scroll-nav-section"
      aria-label="Continue to the next page"
      ref={ref}
    >
      <div id="scroll-nav-content">
        <p id="scroll-nav-subtitle">
          Keep scrolling
          <br />
          to learn more
        </p>

        <Link
          to={next.to}
          id="scroll-nav-main"
          ariaLabel={`Go to the ${next.label} page`}
        >
          <motion.span
            style={{ y: textY }}
            id="scroll-nav-text"
            className="group block"
          >
            {next.title}
            {next.tail ? (
              <span className="hidden md:inline">{`\u00A0${next.tail}`}</span>
            ) : null}
          </motion.span>

          <span id="scroll-nav-next">
            <span id="scroll-nav-next-text">Next page</span>
            <span id="scroll-nav-next-bar" aria-hidden>
              <motion.i
                id="scroll-nav-next-bar-inner"
                style={{ scaleX: barScale }}
              />
            </span>
            <span id="scroll-nav-next-arrow" aria-hidden>
              <LongArrow />
            </span>
          </span>
        </Link>

        <div id="scroll-nav-cross-line" aria-hidden>
          <span className="scroll-nav-cross" />
          <span className="scroll-nav-cross" />
          <span className="scroll-nav-cross" />
          <span className="scroll-nav-cross" />
          <span className="scroll-nav-cross" />
        </div>
      </div>
    </section>
  );
}

/** The footer's link columns — site routes (hash) and contact. The email
 *  lives under the logo + tagline block instead (see FuzzyCritterFooter),
 *  so the columns stay short and never collide with the long tagline. */
const COLUMNS: FooterColumn[] = [
  {
    title: "Studio",
    links: [
      { label: "About me", href: "#/about" },
      { label: "Work", href: "#/work" },
      { label: "Contact", href: "#/contact" },
    ],
  },
  {
    title: "Get in touch",
    links: [
      { label: "Start a project", href: "#/contact" },
      { label: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    ],
  },
  {
    title: "Elsewhere",
    links: site.socials as FooterLink[],
  },
];

const LEGAL: FooterLink[] = [
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

/**
 * Footer — the FuzzyCritterFooter carrying the site's content, mounted
 * in the reference stacking context (z-3 above the End chamber), with
 * the black next-page scroll band beneath it.
 *
 * `view` is the DISPLAYED route (not the live hash) — passed down by the
 * Shell so the band never advertises the next page mid-transition.
 */
export function Footer({ view }: { view: RouteView }) {
  const paper = usePaper();
  const sheetRef = useRef<HTMLDivElement>(null);
  const liftRef = useRef<HTMLDivElement>(null);

  // The codrops SiteFooter lift: the content rides -(1-p)·lift as the
  // sheet crosses into the viewport, settling to zero exactly when the
  // footer is fully in view. Scroll-linked, no easing — the reference
  // ties it 1:1 to the scrollbar.
  useEffect(() => {
    if (!paper) return;
    if (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const LIFT = 16;
    let last = Number.NaN;

    return paper.write(() => {
      const sheet = sheetRef.current;
      const inner = liftRef.current;
      if (!sheet || !inner) return;

      const rect = sheet.getBoundingClientRect();
      if (!rect.height) return;

      const p = Math.min(
        1,
        Math.max(0, (window.innerHeight - rect.top) / rect.height),
      );
      const y = -(1 - p) * LIFT;

      if (y !== last) {
        last = y;
        inner.style.transform = `translate3d(0, ${y.toFixed(3)}%, 0)`;
      }
    });
  }, [paper]);

  return (
    <>
      <div id="footer-sheet" aria-label="Footer" ref={sheetRef}>
        <div ref={liftRef} className="will-change-transform">
          <FuzzyCritterFooter
            wordmark="EXPERIENCE"
            mark={<DxMark title={false} />}
            name={site.name}
            tagline="Agentic experiences, engineered end-to-end."
            email={site.email}
            columns={COLUMNS}
            legal={LEGAL}
            copyright={`© ${new Date().getFullYear()} ${site.name}`}
          />
        </div>
      </div>

      <ScrollNavBand view={view} />
    </>
  );
}
