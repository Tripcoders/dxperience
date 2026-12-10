"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  type Transition,
} from "framer-motion";
import gsap from "gsap";
import { useReel } from "./reel";
import { CritterField3D } from "./critter-field-3d";
import { heroRuntime } from "./hero-progress";
import { ScrollExpand } from "@/components/ui/scroll-expand";
import DotField from "@/components/ui/dot-field";
import VariableProximity from "@/components/ui/variable-proximity";
import { pageGate } from "../core/page-gate";

/** The deal curve — the site-wide motion signature (the card-deal's
 *  rise-and-settle); the hero's own entry choreography runs on it too. */

const EASE = [0.22, 1, 0.36, 1] as const;

const WORD = "DXPERIENCE";

/** The hero's shrink runway, in multiples of the stage height (must match
 *  the handoff engine's RUNWAY — the crew's storyline is keyed to it). */
const RUNWAY = 1.45;

/** The close window — the raw runway progress at which the box starts
 *  closing. The crew hops out while the box HOLDS OPEN (the pops complete
 *  by ~76% of the runway); only then does the panel shrink into its tile
 *  and the veil melts it into the canvas. A realistic sequence: out of
 *  the box first, the box closes after. */
const CLOSE_START = 0.78;
const heroRemap = (p: number) =>
  p <= CLOSE_START ? 0 : Math.min(1, (p - CLOSE_START) / (1 - CLOSE_START));

/** Once the gated entrance has settled (ms), the cue's hover darts switch
 *  to the live spring — so they always feel snappy. */
const INTRO_SETTLE_MS = 1900;

/** The hero register — the role line: one masked statement riding the
 *  header band on the exact axis of the logo and the pills (blended into
 *  the header's own geometry — see #home-hero-title in globals.css).
 *  Keeps the VariableProximity display (Inter variable): under the
 *  cursor the letters swell through the weight/optical axes and tint
 *  toward the brand blue. The experience ledger (12 years UI/UX, 3 years
 *  agentic development, 1 year agentic AI engineering) lives on the
 *  Studio page now. */
const HEADLINE: string[] = ["UX Engineer and Agentic Software Developer"];

const CUE = ["scroll", "to", "explore"];

/** Deterministic index-seeded pseudo-random in [0, 1). */
function rand(i: number, s: number): number {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Em-relative dart vector for the cue's hover choreography — every word
 * carries its own preset offset (alternating horizontal sign so neighbors
 * part way), spring-driven there and back. All channels stay in em so
 * framer can tween between entrance, home, and dart states without unit
 * snapping.
 */
function scatterEm(
  i: number,
  mag = 1,
): { x: string; y: string; rotate: number } {
  const sign = i % 2 === 0 ? 1 : -1;
  return {
    x: `${(sign * (0.28 + rand(i, 1) * 0.85) * mag).toFixed(3)}em`,
    y: `${((rand(i, 2) - 0.5) * 1.05 * mag).toFixed(3)}em`,
    rotate: (rand(i, 3) - 0.5) * 34 * mag,
  };
}

/** The live spring shared by every dart-able cue word. */
const SCATTER_SPRING: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 17,
  mass: 0.85,
};

/** One "scroll to explore" word — scale/fade entrance after the headline
 *  (gated on the curtain), then the hover-dart treatment at a tamer
 *  magnitude. */
function CueWord({
  word,
  i,
  go,
  scattered,
  settled,
  reduced,
}: {
  word: string;
  i: number;
  go: boolean;
  scattered: boolean;
  settled: boolean;
  reduced: boolean;
}) {
  const dart = useMemo(() => scatterEm(i + 40, 0.45), [i]);
  return (
    <motion.span
      className="word"
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.55, y: "0.4em" }}
      animate={
        !go
          ? undefined
          : scattered && !reduced
            ? { x: dart.x, y: dart.y, rotate: dart.rotate, opacity: 1, scale: 1 }
            : { x: "0em", y: "0em", rotate: 0, opacity: 1, scale: 1 }
      }
      transition={
        (settled || scattered) && !reduced
          ? SCATTER_SPRING
          : { duration: 0.7, ease: EASE, delay: 0.95 + i * 0.08 }
      }
    >
      {word}
    </motion.span>
  );
}

/**
 * Hero — the reference anatomy (lusion.co @ 1920×911): a 12-column stage
 * whose title occupies columns 4–8 while the dark rounded visual canvas
 * spans all twelve beneath it, and a bottom registration strip with four
 * spinning crosses and the centered "scroll to explore" cue.
 *
 * The visual canvas is a ScrollExpand frame whose backdrop is the live
 * DotField lattice (the React Bits effect) — a field of brand blue→purple
 * dots printed as glowing dye on the dark panel: the cursor's lens
 * gathers and bulges them, presses look deeper, a slow wave rolls and a
 * few dots twinkle. The real fuzzy crew (the interactive critters)
 * floats over it. As the page scrolls the frame SHRINKS — smaller and
 * smaller, flowing into a small centered tile — while the crew pops out
 * of it toward the viewer and the handoff sprites fly them into their
 * workspace avatars; a canvas-colored veil melts the shrinking panel
 * into the white section that follows.
 *
 * Every entrance beat is gated on the page curtain: the title lines, the
 * wordmark, the cue and the frame's dealt landing all WAIT until the
 * transition panels have finished lifting, then play their staggered
 * choreography (see page-gate).
 */
export function Hero() {
  const reduced = useReducedMotion() ?? false;
  const { openReel } = useReel();
  // Live hero openness — drives the scroll-exit drifts
  // and (via the shared heroRuntime) the critter handoff storyline.
  const openness = useMotionValue(0);
  const anchorRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  // The proximity containers — the radius check anchors on these.
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wordRef = useRef<HTMLHeadingElement>(null);

  // The visual canvas — the ScrollExpand frame whose backdrop is the live
  // DotField lattice (the React Bits effect): a field of brand blue→purple
  // dots printed as glowing dye on the dark panel: the cursor's lens
  // gathers and bulges them, presses look deeper, a slow wave rolls and a
  // few dots twinkle. The real fuzzy crew (the interactive critters)
  // floats over it. As the page scrolls the frame SHRINKS — smaller and
  // smaller, flowing into a small centered tile — while the crew pops out
  // of it toward the viewer and the handoff sprites fly them into their
  // workspace avatars; a canvas-colored veil melts the shrinking panel
  // into the white section that follows.
  //
  // The panel's ENTRANCE is the window-open reveal (WindowGrid's
  // treatment, the site's shared reveal language): it starts as a small
  // window pinned to its own bottom-left corner and opens up and across
  // into the full frame — revealing more of the lattice instead of
  // scaling it — while the media inside is counter-scaled, holding still
  // and settling from 112% to 100%. See the entrance effect below.
  const windowContentRef = useRef<HTMLDivElement>(null);

  // The curtain hold — the entrance plays only once the transition
  // panels have finished lifting (or the failsafe timer trips).
  const [go, setGo] = useState(false);
  // Flip once the entrance has settled — switches the cue transitions to
  // the live spring so hover darts never replay entrance delays.
  const [settled, setSettled] = useState(false);
  const [cueScatter, setCueScatter] = useState(false);

  // The window-open entrance — played once, 1.5s after the curtain
  // lifts (the page's entry order: nav → headline → then this panel),
  // over 1.4s on power3.out — the exact numbers every other window on
  // the site opens with. The pane is the ScrollExpand frame itself
  // (the engine only ever writes its clip-path, so the scale composes);
  // the content is the counter-scaled media layer inside it. Both scale
  // from the resting panel's bottom-left corner (a CSS transform-origin
  // tracking the engine's measured --se-rest-* lengths), so the lattice
  // holds still while the window opens around it. The shut window is
  // drawn on mount and held (opacity 0) until it plays; reduced motion
  // keeps the plain CSS fade instead.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const frame = section.querySelector<HTMLElement>(".home-hero-frame");
    const content = windowContentRef.current;
    if (!frame || !content) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const START = 0.26;
    const SETTLE = 1.12;
    const state = { p: 0 };
    const render = () => {
      const f = START + (1 - START) * state.p;
      const inner = (SETTLE - (SETTLE - 1) * state.p) / f;
      frame.style.transform = `scale(${f}, ${f})`;
      content.style.transform = `scale(${inner}, ${inner})`;
    };
    render(); // the shut window, held until the curtain lifts
    if (!go) return;
    const t = window.setTimeout(() => {
      gsap
        .timeline()
        .to(frame, { opacity: 1, duration: 0.35, ease: "power2.out" }, 0)
        .to(state, { p: 1, duration: 1.4, ease: "power3.out", onUpdate: render }, 0);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [go]);

  useEffect(() => {
    if (pageGate.isOpen()) {
      const raf = requestAnimationFrame(() => setGo(true));
      return () => cancelAnimationFrame(raf);
    }
    const unsub = pageGate.subscribe(() => setGo(true));
    // Failsafe — a stuck curtain must never freeze the hero hidden.
    const t = window.setTimeout(() => setGo(true), 8000);
    return () => {
      unsub();
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!go) return;
    const t = window.setTimeout(() => setSettled(true), INTRO_SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [go]);

  // The ScrollExpand engine reports the eased openness each frame — the
  // shared runtime carries it to the critter field and the handoff
  // engine (the pop-out + fall-into-avatars storyline).
  const handleOpenness = useCallback(
    (o: number) => {
      openness.set(o);
      heroRuntime.open = o;
    },
    [openness],
  );

  return (
    <section
      id="home-hero"
      aria-label="Introduction"
      ref={sectionRef}
      className={go ? "is-go" : undefined}
    >
      <ScrollExpand
        useWindowScroll
        anchorRef={anchorRef}
        startRadius={24}
        endRadius={0}
        mediaZoom={1}
        mode="shrink"
        shrinkTo={{ x: 0.3, y: 0.33, w: 0.4, h: 0.34 }}
        veilRange={[0.42, 0.97]}
        scrollDistance={RUNWAY}
        holdDistance={0.05}
        smoothing={0.12}
        overlayScrim={0}
        veil="var(--color-canvas)"
        remap={heroRemap}
        className="home-hero-se"
        stageClassName="home-hero-stage"
        frameClassName="home-hero-frame"
        onProgress={handleOpenness}
        media={
          <div className="hero-window-content" ref={windowContentRef}>
            {/* The hero backdrop — the live DotField lattice (the React
                Bits effect): brand blue→purple dots printed as glowing dye
                on the dark panel. The cursor's lens gathers and bulges
                them anywhere over the canvas, a press looks deeper, a
                slow wave rolls through and a few dots at a time twinkle.
                Swells gently as the frame opens. */}
            <div className="hero-visual-bg" aria-hidden>
              <DotField
                pattern="grid"
                dotRadius={1.6}
                dotSpacing={13}
                gradientFrom="#1a2ffb"
                gradientTo="#a63cf7"
                gradientAngle={135}
                cursorRadius={260}
                bulgeStrength={0.6}
                glowColor="#ffffff"
                glowRadius={170}
                glowIntensity={0.85}
                baseOpacity={0.36}
                waveAmplitude={5}
                sparkle
                speed={0.8}
                interactive
                holdToZoom
                intro
                lightMode={false}
                opacity={1}
              />
            </div>

            {/* The critter field — the six fuzzy residents live here:
                the tower stacks lower-left (cube → cloud → puff) while
                the flower, the bean and the triangle orbit the sides,
                everyone blinking and gazing at the pointer. As the handoff
                begins they pop out of the box toward the viewer and hand
                off to the DOM sprites that fly them into their avatars
                (driven by the shared runtime, per frame). */}
            <CritterField3D />

            {/* Click-to-reel — the whole frame stays the play button */}
            <button
              type="button"
              className="hero-frame-click"
              onClick={openReel}
              aria-label="Play the DXPERIENCE showreel"
            />

            {/* Wordmark — rides the resting panel's bottom edge, drifts up
                and fades as the expansion completes (all via --se-o).
                The letters run the VariableProximity display: under the
                cursor they swell through the weight axis (Inter variable)
                and lift a touch — the same treatment as the title. */}
            <div className="hero-visual-word">
              <motion.h2
                className="hero-wordmark"
                aria-label={WORD}
                ref={wordRef}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.3em" }}
                animate={go ? { opacity: 1, y: "0em" } : undefined}
                transition={{ duration: 1.1, ease: EASE, delay: 0.55 }}
              >
                <VariableProximity
                  label={WORD}
                  className="hp-wordmark"
                  fromFontVariationSettings="'wght' 460, 'opsz' 32"
                  toFontVariationSettings="'wght' 900, 'opsz' 32"
                  containerRef={wordRef}
                  radius={180}
                  falloff="gaussian"
                  smoothing={0.16}
                  scale={1.05}
                />
                <span aria-hidden className="hero-wordmark-reg">
                  ®
                </span>
              </motion.h2>
            </div>
          </div>
        }
        backdrop={
          <>
            {/* The resting panel's shadow — a cheap box-shadow mirror of the
                anchor rect (a filter on the frame would tax the WebGL
                canvases). Fades out as the frame opens. */}
            <div className="home-hero-panel-shadow" aria-hidden />

            {/* Statement — reference position: grid-column 4 / span 5. Fades
                and lifts away as the frame opens past it (--se-o). Each
                line rises out of its mask (gated on the curtain), and the
                letters inside run the VariableProximity display — the
                cursor's proximity swells them through the weight/optical
                axes and tints them toward the brand blue. */}
            <h1
              id="home-hero-title"
              className="home-hero-title-scroll"
              ref={titleRef}
            >
              {HEADLINE.map((line, li) => (
                <span className="line" key={li}>
                  <motion.span
                    className="line-in"
                    initial={reduced ? { opacity: 0 } : { y: "1.15em", opacity: 0 }}
                    animate={go ? { y: "0em", opacity: 1 } : undefined}
                    transition={{
                      duration: 1.05,
                      ease: EASE,
                      delay: 0.12 + li * 0.12,
                    }}
                  >
                    <VariableProximity
                      label={line}
                      className="hp-line"
                      fromFontVariationSettings="'wght' 400"
                      toFontVariationSettings="'wght' 700"
                      staticWeights={[100, 300, 400, 500, 700, 900]}
                      containerRef={titleRef}
                      radius={120}
                      falloff="gaussian"
                      smoothing={0.16}
                      fromColor="#1e1f26"
                      toColor="#1a2ffb"
                    />
                  </motion.span>
                </span>
              ))}
            </h1>

            {/* The anchor — an invisible box occupying the exact reference
                panel slot; the ScrollExpand engine measures it to clip the
                resting frame. */}
            <div ref={anchorRef} className="home-hero-anchor" aria-hidden />

            {/* Bottom strip — reference: absolute, flush to the stage's
                bottom padding band, four registration crosses on the thirds
                + centered cue. Dissolves as soon as the expansion begins. */}
            <div
              id="home-hero-scroll-container"
              className="home-hero-strip-scroll"
            >
              <div
                id="home-hero-scroll-container-crosses"
                className="home-hero-strip-in"
                aria-hidden
              >
                {[0, 1, 2, 3].map((i) => (
                  <motion.span
                    key={i}
                    className="home-hero-scroll-container-cross"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={go ? { scale: 1, opacity: 1 } : undefined}
                    transition={{
                      type: "spring",
                      stiffness: 260,
                      damping: 18,
                      delay: 1.15 + i * 0.07,
                    }}
                  />
                ))}
              </div>
              <div
                id="home-hero-scroll"
                className="home-hero-strip-in"
                onMouseEnter={() => setCueScatter(true)}
                onMouseLeave={() => setCueScatter(false)}
              >
                <CueWord word={CUE[0]} i={0} go={go} scattered={cueScatter} settled={settled} reduced={reduced} />{" "}
                <CueWord word={CUE[1]} i={1} go={go} scattered={cueScatter} settled={settled} reduced={reduced} />{" "}
                <CueWord word={CUE[2]} i={2} go={go} scattered={cueScatter} settled={settled} reduced={reduced} />
              </div>
            </div>
          </>
        }
      />
    </section>
  );
}
