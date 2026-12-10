"use client";

/**
 * AnimatedContent — the React Bits scroll-reveal, ported to the site's
 * motion system.
 *
 * Everything the site renders reveals as it scrolls into view — text,
 * cards, UI chrome — on one shared motion language: the content travels
 * a short distance into place on the GSAP power3 curve while fading in,
 * optionally staggering its direct children. The wrapper starts hidden
 * (`visibility: hidden`) so nothing is ever seen "already loaded, static".
 *
 * Site integration (the deltas from the upstream component):
 *
 *  - Curtain gate — the page's two-act transition curtain owns the big
 *    moments: while it covers/uncovering (boot or a route swap) reveals
 *    HOLD. An element scrolled into view mid-transition waits for
 *    pageGate to open, then plays — so every view's entrance begins
 *    only after the panels have lifted ("page loads first, then
 *    everything reveals"). Scroll-triggered reveals after the gate is
 *    open play immediately, exactly as you scroll.
 *  - Lenis — the site's scroll engine feeds ScrollTrigger.update() on
 *    every Lenis frame (see paper/engine), so triggers track the
 *    virtual scroll natively; no scroller prop is needed for the
 *    window-scrolled pages.
 *  - Reduced motion — content is shown immediately, callbacks still run.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pageGate } from "./page-gate";
import { beat } from "./tempo";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const WIPES = {
  up: "linear-gradient(to top, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  down: "linear-gradient(to bottom, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  left: "linear-gradient(to left, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  right: "linear-gradient(to right, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  center:
    "radial-gradient(farthest-corner at 50% 50%, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
} as const;

export interface AnimatedContentProps {
  children: ReactNode;
  /** Selector or element of an alternative scroll container. */
  container?: string | HTMLElement;
  /** Travel distance into place, px. */
  distance?: number;
  /** Axis the content travels along. */
  direction?: "vertical" | "horizontal";
  /** Come in from the opposite side (above / from the left). */
  reverse?: boolean;
  /** Seconds the animation takes. */
  duration?: number;
  /** Any GSAP ease. */
  ease?: string;
  /** Opacity the content starts from. */
  initialOpacity?: number;
  /** Fade the content in (turn off to keep it opaque while it moves). */
  animateOpacity?: boolean;
  /** Scale the content starts from — defaults to the slight work-container
   *  settle (0.97 → 1) so every scroll reveal carries the same dimensional
   *  arrival as the work grid. */
  scale?: number;
  /** Blur the content starts from, px — comes into focus as it lands. */
  blur?: number;
  /** Rotation the content starts from, deg. */
  rotate?: number;
  /** Tips the content back in 3D so it flips up into place, deg. */
  tilt?: number;
  /** Reveal behind a soft moving edge instead of all at once. */
  wipe?: "none" | "up" | "down" | "left" | "right" | "center";
  /** How far into the viewport the top must be before animating (0-1). */
  threshold?: number;
  /** Seconds to wait before the animation starts. */
  delay?: number;
  /** Stagger each direct child this many seconds apart. */
  stagger?: number;
  /** Which child goes first when staggering. */
  staggerFrom?: "start" | "end" | "center" | "edges" | "random";
  /** Animate on scroll into view, or right away on mount. */
  trigger?: "scroll" | "mount";
  /** Play once, or replay + reverse on every enter/leave. */
  once?: boolean;
  /** Tie the animation to the scroll position (number smooths it). */
  scrub?: boolean | number;
  /** Hide the content again this many seconds after appearing (0 = keep). */
  disappearAfter?: number;
  /** Seconds the hide animation takes. */
  disappearDuration?: number;
  /** GSAP ease of the hide animation. */
  disappearEase?: string;
  onStart?: () => void;
  onComplete?: () => void;
  onDisappearanceComplete?: () => void;
  className?: string;
  style?: CSSProperties;
}

export function AnimatedContent({
  children,
  container,
  distance = 72,
  direction = "vertical",
  reverse = false,
  duration = 0.6,
  ease = "power3.out",
  initialOpacity = 0,
  animateOpacity = true,
  scale = 0.97,
  blur = 0,
  rotate = 0,
  tilt = 0,
  wipe = "none",
  threshold = 0.1,
  delay = 0,
  stagger = 0,
  staggerFrom = "start",
  trigger = "scroll",
  once = true,
  scrub = false,
  disappearAfter = 0,
  disappearDuration = 0.5,
  disappearEase = "power3.in",
  onStart,
  onComplete,
  onDisappearanceComplete,
  className = "",
  style,
  ...props
}: AnimatedContentProps) {
  // The global metronome — every duration/delay/stagger is scaled by the
  // site TEMPO so ALL reveals (this component, the paper text system, the
  // pieces) land on the same quick clock. See core/tempo.ts.
  duration = beat(duration);
  delay = beat(delay);
  stagger = beat(stagger);
  const ref = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onStart, onComplete, onDisappearanceComplete });
  useEffect(() => {
    callbacksRef.current = { onStart, onComplete, onDisappearanceComplete };
  });

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    let scroller: string | HTMLElement | null = container ?? null;
    if (typeof scroller === "string")
      scroller = document.querySelector<HTMLElement>(scroller);

    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

    const ctx = gsap.context(() => {
      const targets =
        stagger > 0 && el.children.length ? Array.from(el.children) : [el];
      const horizontal = direction === "horizontal";
      const axis = horizontal ? "x" : "y";
      const sign = reverse ? -1 : 1;
      const mask = WIPES[wipe];

      gsap.set(el, { visibility: "visible" });

      if (reduce) {
        callbacksRef.current.onComplete?.();
        return;
      }

      const from: gsap.TweenVars = {
        [axis]: distance * sign,
        scale,
        opacity: animateOpacity ? initialOpacity : 1,
      };
      const to: gsap.TweenVars = {
        [axis]: 0,
        scale: 1,
        opacity: 1,
        duration,
        ease,
      };

      if (blur > 0) {
        from.filter = `blur(${blur}px)`;
        to.filter = "blur(0px)";
      }
      if (rotate) {
        from.rotation = rotate * sign;
        to.rotation = 0;
      }
      if (tilt) {
        const tiltAxis = horizontal ? "rotationY" : "rotationX";
        from[tiltAxis] = horizontal ? -tilt * sign : tilt * sign;
        to[tiltAxis] = 0;
        from.transformPerspective = 900;
        to.transformPerspective = 900;
      }
      if (mask) {
        gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
        from["--ac-wipe"] = 0;
        to["--ac-wipe"] = 1;
      }
      if (stagger > 0) to.stagger = { each: stagger, from: staggerFrom };

      const settle = () => {
        if (scrub) return;
        gsap.set(targets, {
          clearProps: mask
            ? "filter,transform,maskImage,webkitMaskImage"
            : "filter,transform",
        });
      };

      const disappear = () => {
        if (disappearAfter <= 0) return;
        const out: gsap.TweenVars = {
          [axis]: -distance * sign,
          scale: 0.8,
          opacity: animateOpacity ? initialOpacity : 0,
          delay: disappearAfter,
          duration: disappearDuration,
          ease: disappearEase,
          onComplete: () => callbacksRef.current.onDisappearanceComplete?.(),
        };
        if (blur > 0) out.filter = `blur(${blur}px)`;
        if (stagger > 0) out.stagger = { each: stagger, from: staggerFrom };
        gsap.to(targets, out);
      };

      const tl = gsap.timeline({
        paused: true,
        onStart: () => callbacksRef.current.onStart?.(),
        onComplete: () => {
          callbacksRef.current.onComplete?.();
          settle();
          if (once && !scrub) disappear();
        },
      });
      tl.fromTo(targets, from, to, scrub ? 0 : Math.max(delay, 0));

      /**
       * Play through the transition hold — while the curtain is up
       * (boot or a route swap) the reveal waits for the panels to
       * finish lifting, then starts. After the gate is open this is
       * a plain play().
       */
      const playGated = () => {
        if (pageGate.isOpen()) {
          tl.play();
          return;
        }
        let done = false;
        const fire = () => {
          if (done) return;
          done = true;
          window.clearTimeout(failsafe);
          tl.play();
        };
        const unsub = pageGate.subscribe(fire);
        // Failsafe — a stuck curtain must never freeze content hidden.
        const failsafe = window.setTimeout(() => {
          unsub();
          fire();
        }, 4000);
      };

      if (trigger === "mount") {
        playGated();
        return;
      }

      const start = `top ${(1 - threshold) * 100}%`;

      if (scrub) {
        ScrollTrigger.create({
          trigger: el,
          scroller: scroller ?? undefined,
          start,
          end: `top ${Math.max((1 - threshold) * 100 - 45, 5)}%`,
          scrub: scrub === true ? true : Math.max(Number(scrub) || 0, 0.01),
          animation: tl,
        });
        return;
      }

      ScrollTrigger.create({
        trigger: el,
        scroller: scroller ?? undefined,
        start,
        once,
        onEnter: playGated,
        onLeaveBack:
          once
            ? undefined
            : () => {
                if (mask)
                  gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
                tl.reverse();
              },
      });
    }, el);

    return () => ctx.revert();
  }, [
    container,
    distance,
    direction,
    reverse,
    duration,
    ease,
    initialOpacity,
    animateOpacity,
    scale,
    blur,
    rotate,
    tilt,
    wipe,
    threshold,
    delay,
    stagger,
    staggerFrom,
    trigger,
    once,
    scrub,
    disappearAfter,
    disappearDuration,
    disappearEase,
  ]);

  return (
    <div
      ref={ref}
      className={className}
      style={{ visibility: "hidden", ...style }}
      {...props}
    >
      {children}
    </div>
  );
}

export default AnimatedContent;
