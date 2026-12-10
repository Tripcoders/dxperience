"use client";

import { useEffect, type RefObject } from "react";

/**
 * Shared scroll-driven dark-mode manager — the reference flips the whole
 * body to #0b0b12 while a "dark zone" (the goal tunnel band, the Let's-Talk
 * chamber) holds the viewport. Multiple zones compose: the body stays dark
 * while ANY registered zone intersects, so overlapping observers can never
 * race each other off.
 *
 * In addition to observed zones, "forced" zones let a component pin the
 * body dark/light from imperative state (e.g. the agentic tunnel, whose
 * frame opens and closes on scroll progress rather than a simple
 * intersection).
 */
const zones = new Set<Element>();
const forced = new Map<string, boolean>();
let io: IntersectionObserver | null = null;

function sync() {
  let dark = zones.size > 0;
  if (!dark) {
    for (const value of forced.values()) {
      if (value) {
        dark = true;
        break;
      }
    }
  }
  document.body.classList.toggle("is-dark", dark);
}

function ensureObserver() {
  if (io || typeof window === "undefined") return;
  io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) zones.add(e.target);
        else zones.delete(e.target);
      }
      sync();
    },
    { rootMargin: "-12% 0px -12% 0px" },
  );
}

/** Register an element as a dark zone for its mounted lifetime. */
export function useDarkZone(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    ensureObserver();
    io?.observe(el);
    return () => {
      io?.unobserve(el);
      zones.delete(el);
      sync();
    };
  }, [ref]);
}

/**
 * Force the body dark (or release it) under a key — composes with the
 * observed zones. Call sites own the key's lifecycle; remember to release
 * on unmount.
 */
export function setForcedDarkZone(key: string, active: boolean) {
  if (typeof window === "undefined") return;
  if (forced.get(key) === active) return;
  forced.set(key, active);
  sync();
}

/** Remove a forced zone entirely (unmount cleanup). */
export function removeForcedDarkZone(key: string) {
  if (typeof window === "undefined") return;
  if (!forced.delete(key)) return;
  sync();
}
