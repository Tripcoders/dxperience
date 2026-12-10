"use client";

/**
 * The fluid burst bridge — a one-listener pub/sub that lets any component on
 * the page drop ink into the site-wide SplashCursor field without prop
 * drilling a ref through the tree.
 *
 * FluidBackground registers the real sink while it is mounted; everything
 * else just calls fluidBurst(x, y) with client coordinates.
 */

type BurstFn = (clientX: number, clientY: number) => void;

let sink: BurstFn | null = null;

/** Register (or clear) the current burst sink. Returns a disposer. */
export function onFluidBurst(fn: BurstFn | null) {
  sink = fn;
}

/** Drop a click-style ink burst into the living background, if mounted. */
export function fluidBurst(clientX: number, clientY: number) {
  sink?.(clientX, clientY);
}
