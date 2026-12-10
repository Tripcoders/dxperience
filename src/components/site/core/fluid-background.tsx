"use client";

import { useEffect, useRef, useState } from "react";
import {
  SplashCursor,
  type SplashCursorHandle,
} from "@/components/ui/splash-cursor";
import { onFluidBurst } from "./fluid";

/**
 * FluidBackground — the site's living background, conducted by the
 * SplashCursor fluid field (the pasted React Bits code prompt).
 *
 * It replaces the old LiquidField as THE background of the entire site: one
 * fixed WebGL2 canvas parked behind every section (z -1, above the body's
 * own color, below all content) rendering the ink-and-glow fluid that the
 * pointer drags around, clicks burst apart and — via the fluid burst bridge
 * — the DisciplineDial splashes as it turns.
 *
 * Blending with light AND dark backgrounds is the whole trick, solved two
 * ways at once:
 *
 *  1. `theme` — the component's own blend model. "light" composites the dye
 *     subtractively (ink on paper) so it reads on the pale lavender canvas;
 *     "dark" composites additively (glowing dye) so it reads on #0b0b12.
 *     The prop is read live every frame, so no GL context is rebuilt.
 *  2. the dark-zone registry — the same body.is-dark signal the old field
 *     followed. While ANY dark zone (the agentic tunnel, the Let's-Talk
 *     chamber) holds the viewport, the field flips to the dark blend model
 *     and back — melting in step with the body's own 0.6s background
 *     transition. The flip is masked with a short opacity dip so the ink
 *     re-interpretation reads as a dissolve, never a snap.
 *
 * The palette is the brand trio (site blue → purple → lime), cycled slowly;
 * in light mode each hue lands as ink of roughly its own color, in dark
 * mode as a glow of the same hue.
 *
 * Reduced motion: the field sits out entirely — the clean canvas color is
 * the calmest possible frame.
 */

const FLUID_PALETTE = ["#1a2ffb", "#8832f7", "#c1ff00"];

export function FluidBackground() {
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [dipping, setDipping] = useState(false);
  const handleRef = useRef<SplashCursorHandle>(null);

  // prefers-reduced-motion: no fluid at all.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  // Follow the dark-zone registry (body.is-dark) — the same signal the
  // sections themselves use to flip the page canvas.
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

  // Bridge: anything on the page can drop ink into the field.
  useEffect(() => {
    onFluidBurst((x, y) => handleRef.current?.burst(x, y));
    return () => onFluidBurst(null);
  }, []);

  if (reduced) return null;

  return (
    <SplashCursor
      ref={handleRef}
      className={dipping ? "fluid-bg is-dipping" : "fluid-bg"}
      colors={FLUID_PALETTE}
      rainbow={false}
      colorSpeed={0.9}
      intensity={0.6}
      size={1}
      force={1}
      swirl={3}
      trail={1.1}
      momentum={1}
      shading={1}
      glow={0.35}
      quality="medium"
      clickSplash
      intro
      theme={dark ? "dark" : "light"}
      zIndex={-1}
    />
  );
}

export default FluidBackground;
