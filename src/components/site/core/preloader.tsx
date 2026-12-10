"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DLoader } from "@/components/ui/d-loader";

/**
 * Boot sequence — black void, the brand's own pixel-block "D" running the
 * DIAMOND PRELOADER effect (the shadcn diamond pixel-chase: a bright head
 * with a fading tail running the letterform's outline, the animation the
 * diamond loader made famous — reshaped to our D). One ink, nothing else:
 * just the D, nicely. ©-year bottom-left.
 *
 * The exit is the SAME device as every route swap: once the chase has
 * played, the loader's content melts away and the shell hands the stage
 * directly to the site's curtain panels (same #0b0b12 ink), which uncover
 * with the tilted-column stagger — so the very first reveal of the site
 * is choreographically identical to every page-to-page transition.
 *
 * The boot runs QUICK (the site boots in a beat — every view is
 * statically imported, there is nothing to wait for): one full chase
 * cycle (1.3s) plus a short hold, melt and hand-off — under two seconds.
 */
export function Preloader({
  onDone,
}: {
  onDone: () => void;
}) {
  /** Content melt — the D and its furniture dissolve, just before the
   *  curtain hand-off. */
  const [clearing, setClearing] = useState(false);
  const [exiting, setExiting] = useState(false);
  /** The chase has played — the exit chain may begin. */
  const [counted, setCounted] = useState(false);

  // The boot beat — one full chase cycle around the D plus a short hold,
  // so the pixel-chase reads before the hand-off.
  useEffect(() => {
    const t = window.setTimeout(() => setCounted(true), 1750);
    return () => window.clearTimeout(t);
  }, []);

  // Exit chain — starts once the chase has settled. The loader holds a
  // beat, melts its content away, then hands the stage to the site
  // curtain in the same commit it unmounts (the shell disappears exactly
  // as the transition panels — the same ink — appear).
  // NOTE: `exiting` is deliberately NOT a dependency — flipping it would
  // re-run this effect and cancel the onDone timer mid-flight.
  useEffect(() => {
    if (!counted) return;
    const t0 = window.setTimeout(() => setClearing(true), 280);
    const t1 = window.setTimeout(() => {
      setExiting(true);
      onDone();
    }, 640);
    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
    };
  }, [counted, onDone]);

  return (
    <AnimatePresence>
      {!exiting && (
        <div key="preloader-shell" className="fixed inset-0 z-[95] bg-[#0b0b12]" aria-label="Loading">
          {/* content — melts away ahead of the curtain hand-off. The load
              readout is the D itself: the diamond pixel-chase running the
              letterform's outline, one ink, no extras. */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center px-6 py-8 md:px-10"
            animate={{ opacity: clearing ? 0 : 1 }}
            transition={{ duration: 0.34, ease: "easeOut" }}
          >
            <DLoader
              className="h-14 w-14 text-white md:h-[4.25rem] md:w-[4.25rem]"
              title={false}
              mode="chase"
            />
          </motion.div>

          {/* Bottom meta — the © year, centered. Holds through the
              boot, melts with the rest. */}
          <motion.div
            className="absolute inset-x-0 bottom-0 flex items-end justify-center px-6 pb-8 md:px-10"
            animate={{ opacity: clearing ? 0 : 1 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <span className="dx-label text-white/50">©2026</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
