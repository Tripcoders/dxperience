"use client";

/**
 * The background burst bridge — a one-listener pub/sub that lets any
 * component on the page drop a ripple into the site-wide GridDistortion
 * background without prop drilling a ref through the tree.
 *
 * GridBackground registers the real sink while it is mounted; everything
 * else just calls burst(x, y) with client coordinates.
 */

type BurstFn = (clientX: number, clientY: number) => void;

let sink: BurstFn | null = null;

/** Register (or clear) the current burst sink. Returns nothing — call
 *  again with null to clear. */
export function onBurst(fn: BurstFn | null) {
  sink = fn;
}

/** Drop a click-style ripple into the living background, if mounted. */
export function burst(clientX: number, clientY: number) {
  sink?.(clientX, clientY);
}
