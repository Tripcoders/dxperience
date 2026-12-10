"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { RevealPiece } from "../core/reveal-piece";
import { EndCharacter } from "./end-character";
import { useWorkTogether } from "./work-together-modal";

/**
 * End — the reference finale: a 350vh scroll runway feeding a sticky,
 * full-viewport WHITE chamber. The light canvas is the whole point —
 * the footer (the same white sheet) slides up and fully blends in as
 * it animates in, no seam, no dark edge.
 *
 * THE COMPOSITION (every layer tied to the viewport, so the geometry
 * holds on phone, tablet and desktop alike):
 *   · the subtitle — its own top layer, high on the clear white,
 *     always above the character's crown, never over the fur;
 *   · the director — the real 3D fuzzy character peeking from behind
 *     the headline: face and eyes fully visible ABOVE the title's
 *     first line, chest and belly behind it;
 *   · the giant "Let's work together" — anchored below the face with
 *     generous space between it and the subtitle above;
 *   · the looping pill — anchored to the chamber's foot.
 *
 * THE PARALLAX EXIT — every layer rides its own curve on the way in,
 * and through the runway's final third they all accelerate upward
 * AHEAD of the scroll (the character fastest of all), so the chamber
 * visibly lifts away and hands the page straight into the footer.
 * The LIQUID carrier: the whole chamber rides a velocity-driven skew
 * — scrolling fast tips the layers a touch (spring-damped), and they
 * flow back level as the scroll settles.
 */
export function End() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { open: openWorkTogether } = useWorkTogether();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });

  // The liquid channel — scroll velocity → spring → skew + micro-scale.
  // Fast scrolling tips the chamber ±2.4° and breathes its scale a hair;
  // the spring carries it back level, so the parallax layers flow up
  // like liquid instead of sliding on rails.
  const velocity = useVelocity(scrollYProgress);
  const smoothVel = useSpring(velocity, {
    stiffness: 90,
    damping: 22,
    mass: 0.6,
  });
  const liquidSkew = useTransform(
    smoothVel,
    [-1.4, -0.25, 0, 0.25, 1.4],
    reduced ? [0, 0, 0, 0, 0] : [2.4, 0.9, 0, -0.9, -2.4],
  );
  const liquidScale = useTransform(
    smoothVel,
    [-1.4, 0, 1.4],
    reduced ? [1, 1, 1] : [1.014, 1, 1.014],
  );

  // Rule strokes draw in with scroll — staggered from left
  const line1 = useTransform(scrollYProgress, [0.12, 0.4], [0, 1]);
  const line2 = useTransform(scrollYProgress, [0.2, 0.5], [0, 1]);
  const line3 = useTransform(scrollYProgress, [0.26, 0.56], [0, 1]);

  /* Multi-layer parallax — four-point curves: the entry ride, the
   * SETTLE (0.5 → 0.85: the composition holds rock-steady while the
   * chamber owns the viewport — every layer parked at its exact home
   * position), then THE RELEASE through the runway’s final stretch,
   * where every layer accelerates upward ahead of the scroll — the
   * character, the deepest layer, lifts the hardest (~26vh), so the
   * chamber reads as pouring itself into the footer. All scrubbed —
   * forward and backward. */
  const washY = useTransform(
    scrollYProgress,
    [0.04, 0.5, 0.85, 1],
    [reduced ? 0 : 48, 0, 0, reduced ? 0 : -140],
  );
  // The character — enters from behind the headline, rises to peek
  // over it (face and eyes clear above the title), holds through the
  // viewing window, then pours upward through the release (the
  // fastest layer — ~26vh of extra lift).
  const charY = useTransform(
    scrollYProgress,
    [0.04, 0.5, 0.85, 1],
    [reduced ? 0 : 170, 0, 0, reduced ? 0 : -260],
  );
  const charScale = useTransform(scrollYProgress, [0.06, 0.5], [reduced ? 1 : 0.88, 1]);
  // The type block — settles into its anchored slot below the face,
  // then rides the release.
  const titleY = useTransform(
    scrollYProgress,
    [0.04, 0.5, 0.85, 1],
    [reduced ? 0 : 64, 0, 0, reduced ? 0 : -170],
  );
  // The subtitle — its own curve; settles high on the clear white,
  // clears out early through the release.
  const subY = useTransform(
    scrollYProgress,
    [0.04, 0.5, 0.85, 1],
    [reduced ? 0 : 36, 0, 0, reduced ? 0 : -130],
  );
  // The bottom pill — a whisper of the same parallax.
  const pillY = useTransform(
    scrollYProgress,
    [0.04, 0.5, 0.85, 1],
    [reduced ? 0 : 30, 0, 0, reduced ? 0 : -110],
  );

  return (
    <section className="end" ref={ref} aria-label="Let's talk">
      <div className="end-sticky">
        {/* The LIQUID carrier — the whole chamber rides the velocity
            skew/scale so the parallax layers flow up together. */}
        <motion.div
          className="end-liquid"
          style={
            reduced
              ? undefined
              : { skewY: liquidSkew, scale: liquidScale, transformOrigin: "50% 42%" }
          }
        >
          {/* The living wash — a whisper of brand tint breathing at the
              top of the white chamber (the only non-white note), fading
              to pure white at the bottom so the footer sheet blends in
              with zero seam as it animates in. Rides the parallax as the
              slowest layer. */}
          <motion.div
            className="end-wash"
            style={reduced ? undefined : { y: washY }}
            aria-hidden
          />

          {/* The subtitle — its OWN top layer, high on the clear white
              chamber with real air below it: never over the character,
              never cramped against the headline. */}
          <motion.p
            className="end-subtitle"
            style={reduced ? undefined : { y: subY }}
          >
            Have an idea?
            <br />
            Tell me about your project
          </motion.p>

          {/* The centerpiece — the director: a real 3D fuzzy character
              (winking, talking, fur in the wind, gaze on the pointer)
              peeking from behind the headline. No circle, no plate —
              the critter itself, face clear above the title's first
              line, chest behind it. */}
          <motion.div
            className="end-character-stage"
            style={reduced ? undefined : { y: charY, scale: charScale }}
          >
            <EndCharacter className="end-character-canvas" />
          </motion.div>

          {/* The finale headline — anchored below the character's face
              (see .end-content: the block is biased down the chamber so
              the title owns the lower half), revealed as one piece by
              RevealPiece with the rule-stroke draws staying alive
              inside it. */}
          <RevealPiece
            className="end-content"
            effect="fade"
            duration={1.1}
            delay={0.05}
          >
            <motion.div style={{ y: titleY }}>
              <h2 className="end-title" aria-label="Let's work together!">
                <span>
                  Let&apos;s work
                  <motion.i
                    className="line-decoration"
                    style={{ scaleX: reduced ? 1 : line1 }}
                    aria-hidden
                  />
                </span>
                <span>
                  together!
                  <motion.i
                    className="line-decoration line-decoration-bottom"
                    style={{ scaleX: reduced ? 1 : line2 }}
                    aria-hidden
                  />
                  <motion.i
                    className="line-decoration line-decoration-bottom line-decoration-bottom2"
                    style={{ scaleX: reduced ? 1 : line3 }}
                    aria-hidden
                  />
                </span>
              </h2>
            </motion.div>
          </RevealPiece>
        </motion.div>

        {/* The finale's action — the “Let's work together” moment: the
            pill opens the inquiry modal right here (name, who they are,
            company, message, the resume toggle) instead of routing away. */}
        <motion.button
          type="button"
          className="end-bottom"
          /* x: "-50%" — framer's inline transform replaces the stylesheet's
             translateX(-50%), so the centering has to ride WITH the y:
             otherwise the parallax lift un-centers the pill. */
          style={reduced ? undefined : { y: pillY, x: "-50%" }}
          onClick={openWorkTogether}
          aria-label="Let's work together — send a message"
        >
          <span className="end-bottom-text-wrap">
            <span className="end-bottom-text" aria-hidden>
              Scroll to explore
            </span>
            <span className="end-bottom-text" aria-hidden>
              Let&apos;s work together
            </span>
          </span>
          <span className="end-arrow-wrap" aria-hidden>
            <svg className="end-arrow" viewBox="0 0 16 16" fill="none">
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                d="M8 2.343v11.314m0 0L3.016 8.673M8 13.657l4.984-4.984"
              />
            </svg>
            <svg className="end-arrow" viewBox="0 0 16 16" fill="none">
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
                d="M8 2.343v11.314m0 0L3.016 8.673M8 13.657l4.984-4.984"
              />
            </svg>
          </span>
          <span className="sr-only">Let&apos;s work together — send a message</span>
        </motion.button>
      </div>
    </section>
  );
}
