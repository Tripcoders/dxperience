"use client";

/**
 * SmoothScroll — now the host of the codrops-paper scroll engine
 * (see ./paper/engine.tsx): Lenis at lerp 0.11 on fine-pointer devices,
 * one rAF loop driving every writer/ticker, snappy navigation scrolls.
 *
 * The exported useLenis keeps the legacy surface (ScrollTrigger bridge,
 * stop/start for menus and the boot gate) while usePaper exposes the
 * engine itself.
 */

import type { ReactNode } from "react";
import { PaperProvider } from "./paper/engine";

export { useLenis, usePaper } from "./paper/engine";

export function SmoothScroll({ children }: { children: ReactNode }) {
  return <PaperProvider>{children}</PaperProvider>;
}

/** Scroll to top instantly (used on view swaps — no animated jump).
 *
 * Bulletproofed for the "footer flash": the POSITIONAL form runs first —
 * it is synchronous and universally implemented — then the Lenis virtual
 * scroll is force-reset, then the options form runs inside a guard (a few
 * engines throw on unknown enum values; the positional call already did
 * the job by then). Whatever restores or drifts the scroll afterwards is
 * handled by the Shell's per-frame top-lock while the curtain is up. */
export function scrollTopImmediate(
  lenis: import("lenis").default | null,
) {
  window.scrollTo(0, 0);
  if (lenis) {
    lenis.scrollTo(0, { immediate: true, force: true });
  }
  try {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  } catch {
    /* engine rejects the enum — the positional call above already ran */
  }
}
