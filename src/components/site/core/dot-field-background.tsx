"use client";

import { useEffect, useState } from "react";

import DotField from "@/components/ui/dot-field";

/**
 * DotFieldBackground — the site's living background: the DotField lattice
 * (the React Bits effect), one fixed WebGL2 canvas parked behind every
 * section (z -1, above the body's own white, below all content).
 *
 * The page canvas is now full white, and the field is printed as INK on it
 * (lightMode): a fine blue→purple dot lattice that the cursor's lens bulges
 * and gathers, presses look deeper into, a slow wave keeps drifting and a
 * few dots at a time softly twinkle. It replaces the old GridDistortion
 * wash as THE background of the entire site.
 *
 * Blending with the white AND the dark zones is solved with the component's
 * own two blend models, swapped live (no GL context rebuild — the props are
 * read every frame):
 *
 *  1. light — lightMode prints the dots as ink (chroma-boosted, lightness
 *     capped) so the brand blue→purple gradient stays crisp on pure white,
 *     and the glow pool "develops" the ink darker instead of bleaching it.
 *  2. dark — while ANY dark zone (the agentic tunnel, the Let's-Talk
 *     chamber) holds the viewport via the body.is-dark registry, the same
 *     lattice flips to the additive blend: the dots read as glowing dye on
 *     #0b0b12 and the cursor pool blooms them toward white.
 *
 * The flip is masked with a short opacity dip so the ink re-interpretation
 * reads as a dissolve, never a snap.
 *
 * Reduced motion: the field sits out entirely — the clean white canvas is
 * the calmest possible frame.
 */

export function DotFieldBackground() {
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dipping, setDipping] = useState(false);

  // prefers-reduced-motion: no field at all.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  // Follow the dark-zone registry (body.is-dark) — the same signal the
  // sections themselves use to flip the page canvas. The blend-model swap
  // is melted through a short opacity dip so the theme change reads as a
  // dissolve instead of a snap.
  useEffect(() => {
    let timer = 0;
    const read = () => {
      const isDark = document.body.classList.contains("is-dark");
      setDark((prev) => {
        if (prev === isDark) return prev;
        // Melt the blend-model flip: dip the canvas while the existing ink
        // re-interprets, so the theme change reads as a dissolve.
        setDipping(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setDipping(false), 480);
        return isDark;
      });
    };
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  if (reduced) return null;

  return (
    <div className={dipping ? "dot-bg is-dipping" : "dot-bg"} aria-hidden>
      <DotField
        pattern="grid"
        dotRadius={dark ? 1.5 : 1.4}
        dotSpacing={dark ? 15 : 16}
        gradientFrom="#1a2ffb"
        gradientTo="#8832f7"
        gradientAngle={135}
        cursorRadius={260}
        bulgeStrength={0.55}
        glowColor="#ffffff"
        glowRadius={170}
        glowIntensity={0.75}
        baseOpacity={dark ? 0.35 : 0.42}
        waveAmplitude={4}
        sparkle
        speed={0.7}
        interactive
        holdToZoom
        intro
        lightMode={!dark}
        opacity={dark ? 0.8 : 1}
      />
    </div>
  );
}

export default DotFieldBackground;
