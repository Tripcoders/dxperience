"use client";

import { useEffect, useRef, useState } from "react";

import GridDistortion, {
  type GridDistortionHandle,
} from "@/components/ui/grid-distortion";
import { onBurst } from "./burst";

/**
 * GridBackground — the site's living background: the GridDistortion
 * field (the React Bits effect), one fixed WebGL2 canvas parked behind
 * every section (z -1, above the body's own color, below all content).
 *
 * A soft abstract field — pale pastel wash on the light canvas, faint
 * indigo haze on the dark zones — stretched over a grid of cells that
 * the pointer drags around, clicks ripple apart, and a slow wander keeps
 * alive while the pointer rests. It replaces the old SplashCursor fluid
 * ink as THE background of the entire site.
 *
 * Blending with light AND dark backgrounds is solved with two renders of
 * the same field: the component follows the dark-zone registry
 * (body.is-dark — the same signal the sections use to flip the page
 * canvas). While ANY dark zone (the agentic tunnel, the Let's-Talk
 * chamber) holds the viewport, the field swaps to the dark image; the
 * swap re-loads the texture through the component's own intro scramble,
 * so the theme change reads as the cells shuffling and re-settling —
 * a dissolve, never a snap.
 *
 * The burst bridge (core/burst) lets the DisciplineDial ripple the field
 * as it turns — see the dial's turn-splash effect.
 *
 * Reduced motion: the field sits out entirely — the clean canvas color
 * is the calmest possible frame.
 */

const LIGHT_SRC = "/media/grid-field-light.jpg";
const DARK_SRC = "/media/grid-field-dark.jpg";

export function GridBackground() {
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const handleRef = useRef<GridDistortionHandle>(null);

  // prefers-reduced-motion: no field at all.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  // Follow the dark-zone registry (body.is-dark) — the same signal the
  // sections themselves use to flip the page canvas. The image swap runs
  // through GridDistortion's own load → scramble intro, which melts the
  // theme change instead of snapping it.
  useEffect(() => {
    const read = () => setDark(document.body.classList.contains("is-dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  // Bridge: anything on the page can ripple the field.
  useEffect(() => {
    onBurst((x, y) => handleRef.current?.ripple(x, y));
    return () => onBurst(null);
  }, []);

  if (reduced) return null;

  return (
    <div className="grid-bg" aria-hidden>
      <GridDistortion
        ref={handleRef}
        imageSrc={dark ? DARK_SRC : LIGHT_SRC}
        grid={18}
        radius={0.22}
        strength={0.16}
        relaxation={0.95}
        mode="drag"
        softness={0.2}
        chroma={0.08}
        idle={0.22}
        clickRipple
        intro
      />
    </div>
  );
}

export default GridBackground;
