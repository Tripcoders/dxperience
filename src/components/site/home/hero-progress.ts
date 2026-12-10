"use client";

/**
 * The hero runtime — shared mutable scroll state for the hero storyline.
 *
 * The hero's ScrollExpand engine, the 3D critter field and the DOM
 * handoff layer all read/write these values per frame without going
 * through React state (scroll runs at 60fps; the tree must not re-render).
 *
 *  open  — the hero panel's eased openness, 0 (resting frame) → 1 (full
 *          bleed). Written by the Hero, read by the wordmark drift and
 *          anyone choreographing off the expansion.
 *  q     — the critter handoff progress, 0 (crew at home in the hero
 *          panel) → 1 (everyone landed in their workspace avatars).
 *          Written by the CritterHandoff engine, read by the 3D field
 *          (the pop-out exit) and the flying sprites themselves.
 */

export const heroRuntime = {
  open: 0,
  q: 0,
} as { open: number; q: number };
