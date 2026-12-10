"use client";

/**
 * The codrops-paper scroll engine, ported to React.
 *
 * One Lenis instance (`lerp: 0.11`, fine-pointer devices only — touch and
 * reduced-motion users keep native scrolling), advanced by ONE rAF loop
 * that also drives every registered "writer" (per-frame DOM writers:
 * springs, marquees, parallax drift) and "ticker" (generic listeners), in
 * that order — exactly the lenis.client.ts plugin's frame():
 *
 *   ratio = min((time - prev) / (1000/60), 4)   // frame-time ratio, capped
 *   lenis.raf(time)
 *   for (writer of writers) writer(ratio)
 *   for (listener of listeners) listener(ratio)
 *
 * Writers step their physics with dt = max(ratio, 0.25) / 60 — the same
 * floor that keeps springs alive across dropped frames.
 *
 * scrollTo uses the site-wide `snappy` curve with duration 1 — the exact
 * navigation feel of the reference.
 */

import Lenis from "lenis";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { snappy, Tweens } from "./easing";

gsap.registerPlugin(ScrollTrigger);

export type WriteFn = (ratio: number) => void;

export interface PaperApi {
  /** True on hover-capable fine-pointer devices (the smooth-scroll gate). */
  mouse: boolean;
  /** Current scroll position (lenis-smoothed when active). */
  scrollY: () => number;
  /** Lenis velocity when smooth scrolling, else 0. */
  velocity: () => number;
  /** Snappy navigation scroll — element target, offset, or "bottom". */
  scrollTo: (target: HTMLElement | number | "bottom") => void;
  /** Register a per-frame DOM writer. Returns an unsubscribe. */
  write: (fn: WriteFn) => () => void;
  /** Register a per-frame listener (runs after writers). */
  tick: (fn: WriteFn) => () => void;
  /** The shared tween engine (text/media reveal clocks). */
  tweens: Tweens;
}

const PaperContext = createContext<PaperApi | null>(null);
/** Compat context — existing consumers read the raw Lenis instance. */
const LenisContext = createContext<Lenis | null>(null);

const POINTER = "(hover: hover) and (pointer: fine)";

/** Cap on the frame-time ratio — 4 dropped frames max per tick. */
const MAX_RATIO = 4;

export function usePaper(): PaperApi | null {
  return useContext(PaperContext);
}

export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

export function PaperProvider({ children }: { children: ReactNode }) {
  const [api, setApi] = useState<PaperApi | null>(null);
  const [lenisState, setLenisState] = useState<Lenis | null>(null);

  useEffect(() => {
    // Every load starts at the TOP — the browser's history scroll
    // restoration (a reload deep in the page would otherwise boot the
    // site already scrolled to the footer) is disabled and the window
    // is reset before anything reveals. The preloader covers the jump.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    const mouse =
      window.matchMedia(POINTER).matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The lenis instance — lerp 0.11, the reference feel. Touch/reduced
    // users scroll natively (lenis stays null; scrollY reads the window).
    let lenis: Lenis | null = null;
    if (mouse) lenis = new Lenis({ lerp: 0.11 });

    // Keep GSAP ScrollTrigger locked to the virtual scroll (legacy
    // scrub components still ride on it).
    const onScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", onScroll);

    const writers = new Set<WriteFn>();
    const listeners = new Set<WriteFn>();
    const tweens = new Tweens();

    let prev = 0;

    const frame = (time: number) => {
      requestAnimationFrame(frame);

      const ratio = prev
        ? Math.min((time - prev) / (1000 / 60), MAX_RATIO)
        : 1;
      prev = time;

      lenis?.raf(time);

      const dt = Math.max(ratio, 0.25) / 60;

      if (tweens.active) tweens.step(dt);

      for (const fn of writers) fn(ratio);
      for (const fn of listeners) fn(ratio);
    };

    const raf = requestAnimationFrame(frame);

    const api: PaperApi = {
      mouse,
      scrollY: () => (lenis ? lenis.scroll : window.scrollY),
      velocity: () => lenis?.velocity ?? 0,
      scrollTo: (target) => {
        if (lenis) {
          lenis.scrollTo(target as never, {
            duration: 1,
            easing: snappy,
          });
          return;
        }

        if (target === "bottom") {
          window.scrollTo({
            top: document.documentElement.scrollHeight,
            behavior: "smooth",
          });
        } else if (typeof target === "number") {
          window.scrollTo({ top: target, behavior: "smooth" });
        } else {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      },
      write: (fn) => {
        writers.add(fn);
        return () => {
          writers.delete(fn);
        };
      },
      tick: (fn) => {
        listeners.add(fn);
        return () => {
          listeners.delete(fn);
        };
      },
      tweens,
    };

    // Publish the api from a rAF callback (async publish keeps the effect
    // body free of synchronous setState).
    const publish = requestAnimationFrame(() => {
      setLenisState(lenis);
      setApi(api);
    });

    return () => {
      cancelAnimationFrame(publish);
      cancelAnimationFrame(raf);
      lenis?.off("scroll", onScroll);
      lenis?.destroy();
      writers.clear();
      listeners.clear();
    };
  }, []);

  return (
    <PaperContext.Provider value={api}>
      <LenisContext.Provider value={lenisState}>{children}</LenisContext.Provider>
    </PaperContext.Provider>
  );
}
