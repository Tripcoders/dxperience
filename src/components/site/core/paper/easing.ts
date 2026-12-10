"use client";

/**
 * The codrops-paper easing vocabulary, ported 1:1 from the domgl vendor
 * library and the site's `snappy` util — including the tween micro-engine
 * that drives text-reveal progress (linear clock) and media alpha fades.
 */

/** The site-wide "snappy" curve — a hand-tuned linear() table (also exposed
 *  in codrops-paper's CSS as --ease-snappy). Used for scrollTo and sweeps. */
const SNAPPY = [
  0, 0.0191, 0.062, 0.1566, 0.3378, 0.5335, 0.6892, 0.8, 0.8686, 0.912,
  0.9469, 0.964, 0.9741, 0.981, 0.9859, 0.9896, 0.9923, 0.9946, 0.9961,
  0.9976, 0.9984, 0.9991, 0.9996, 0.9998, 1,
];

export const snappy = (t: number): number => {
  const x = Math.min(1, Math.max(0, t)) * (SNAPPY.length - 1);
  const i = Math.min(Math.floor(x), SNAPPY.length - 2);

  return (
    SNAPPY[i]! + (SNAPPY[i + 1]! - SNAPPY[i]!) * (x - i)
  );
};

/** The domgl ease table. */
export const EASE = {
  linear: (t: number) => t,
  /** power2Out — the media alpha fade. */
  out1: (t: number) => 1 - (1 - t) * (1 - t),
  /** power3Out — the testimonial line rise. */
  out2: (t: number) => 1 - Math.pow(1 - t, 3),
  /** power4Out — the glyph reveal ease. */
  out3: (t: number) => 1 - Math.pow(1 - t, 4),
  inOutExpo: (t: number) =>
    t === 0
      ? 0
      : t === 1
        ? 1
        : t < 0.5
          ? Math.pow(2, 20 * t - 10) / 2
          : (2 - Math.pow(2, -20 * t + 10)) / 2,
} as const;

/** The text-reveal ease — `1 - 2^(-10t)`, applied per line in the shader. */
export const expo = (t: number): number =>
  t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * `seq` — the reveal stagger. Progress is a linear clock over the whole
 * text; unit i starts late by its normalized position, compressed into the
 * remaining window (the codrops "stagger fit"):
 *
 *   stagger(p, amount) = clamp(p * (1 + amount) - amount)
 *
 * With step > 0 an explicit per-unit step is used instead.
 */
export function seq(
  progress: number,
  unitAt: number,
  fit: number,
  step = 0,
  span = 1,
): number {
  if (step <= 0) return clamp01(progress * (1 + fit) - fit);
  return clamp01((progress - unitAt * step) / Math.max(span, 1e-5));
}

/** Sample any ease into a CSS `linear(...)` curve string. */
export function linearCurve(
  fn: (t: number) => number,
  steps = 24,
): string {
  const parts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const v = fn(t);
    parts.push(
      i === 0
        ? `${Math.max(0, fn(0)).toFixed(4)}`
        : `${(i / steps).toFixed(4)} ${clamp01(v).toFixed(4)}`,
    );
  }

  return `linear(${parts.join(", ")})`;
}

export type EaseName = keyof typeof EASE;

interface TweenEntry {
  obj: Record<string, number>;
  key: string;
  from: number;
  to: number;
  elapsed: number;
  duration: number;
  delay: number;
  ease: (t: number) => number;
  onComplete?: () => void;
}

/** The domgl tween engine — numeric property tweens stepped on a clock. */
export class Tweens {
  private list: TweenEntry[] = [];

  to(
    obj: Record<string, number>,
    key: string,
    to: number,
    opts: {
      duration?: number;
      delay?: number;
      ease?: (t: number) => number;
      onComplete?: () => void;
    } = {},
  ) {
    this.kill(obj, key);

    const duration = opts.duration ?? 0.3;
    const delay = opts.delay ?? 0;

    if (duration <= 0 && delay <= 0) {
      obj[key] = to;
      opts.onComplete?.();
      return;
    }

    this.list.push({
      obj,
      key,
      from: obj[key] ?? 0,
      to,
      elapsed: 0,
      duration: Math.max(duration, 0),
      delay,
      ease: opts.ease ?? EASE.out1,
      onComplete: opts.onComplete,
    });
  }

  kill(obj: Record<string, number>, key?: string) {
    this.list = this.list.filter(
      (t) => t.obj !== obj || (key !== undefined && t.key !== key),
    );
  }

  get active(): boolean {
    return this.list.length > 0;
  }

  /** Advance by dt seconds. Returns true while tweens remain. */
  step(dt: number): boolean {
    if (!this.list.length) return false;

    const done: TweenEntry[] = [];

    for (const tween of this.list) {
      if (tween.delay > 0) {
        const used = Math.min(tween.delay, dt);
        tween.delay -= used;
        tween.elapsed += dt - used;
      } else {
        tween.elapsed += dt;
      }

      const t =
        tween.duration <= 0
          ? 1
          : Math.min(1, tween.elapsed / tween.duration);

      tween.obj[tween.key] = tween.from + (tween.to - tween.from) * tween.ease(t);

      if (tween.delay <= 0 && t >= 1) done.push(tween);
    }

    if (done.length) {
      this.list = this.list.filter((t) => !done.includes(t));
      for (const tween of done) tween.onComplete?.();
    }

    return this.list.length > 0;
  }
}
