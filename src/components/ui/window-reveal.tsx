"use client";

/**
 * WindowReveal — the window-open container reveal, generalized to any
 * container: a card, a terminal, an image panel.
 *
 * The window-open, anchored to the BOTTOM-CENTRE: the PANE (a clipping
 * box) starts as a small window pinned to the bottom edge and opens
 * upward and outward into the full frame — the effect reads as rising
 * from below, never sliding in from a side. The CONTENT inside is
 * counter-scaled by the same amount, so it holds still and only settles
 * from 112% to 100%: the container reveals more of itself instead of
 * scaling.
 *
 * ONCE (the default): the window opens the first time the element
 * scrolls into view and never again — scrolling back up does not
 * reverse or re-trigger it; only a page reload replays the effect.
 *
 * The trigger is an IntersectionObserver (not ScrollTrigger): it fires
 * for elements that are ALREADY in view the moment they mount — no
 * dependency on scroll events, refresh timing or smooth-scroll
 * bookkeeping — so a window can never get stuck shut.
 */

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { type CSSProperties, type ReactNode, useRef } from "react";
import "./window-reveal.css";

export interface WindowRevealProps {
  /** The card / terminal / image to reveal, as one window. */
  children: ReactNode;
  /** Kept for API compatibility — the window always opens from the
   * bottom-centre now ("from down, up"), so corners no longer apply. */
  corner?: "left" | "right";
  /** How big the window starts, as a share of its frame, 0 to 1. */
  start?: number;
  /** How long the open takes, in seconds. */
  duration?: number;
  /** The content's settling zoom — the picture sits at 112% while shut
   *  and eases to 100% as the window opens. */
  settle?: number;
  /** Play only on the first scroll into view (default) — scrolling up
   *  never re-triggers or reverses it; a reload replays. When false,
   *  the replay-every-entry register. */
  once?: boolean;
  /** Seconds before the open starts — cascade siblings with i * 0.06. */
  delay?: number;
  /** Classes for the wrapper — it takes over the child's layout slot. */
  className?: string;
  /** Classes for the clipping pane, for sections that hang decor on it. */
  paneClassName?: string;
  /** Inline styles for the wrapper. */
  style?: CSSProperties;
  /** Wrapper id. */
  id?: string;
}

export function WindowReveal({
  children,
  corner,
  start = 0.26,
  duration = 1.4,
  settle = 1.12,
  once = true,
  delay = 0,
  className,
  paneClassName,
  style,
  id,
}: WindowRevealProps) {
  const root = useRef<HTMLDivElement>(null);
  // `corner` is intentionally unused — the reveal rises from the
  // bottom-centre. (Destructured out so it never leaks into props.)
  void corner;

  // One tween per element, set off by an IntersectionObserver — the
  // frame (which clips) scales up from its bottom-centre while the
  // content inside is counter-scaled by the same amount, so it holds
  // still. ONCE (default): plays the first time the element enters the
  // viewport and never again. matchMedia skips it all under reduced
  // motion. The observer fires for elements already in view at mount,
  // so nothing can get stuck shut.
  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const pane = el.querySelector<HTMLElement>("[data-wr-pane]");
      const content = el.querySelector<HTMLElement>("[data-wr-content]");
      if (!pane || !content) return;
      const mm = gsap.matchMedia();
      mm.add({ motion: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean };
        if (!motion) return;
        // Bottom-centre anchor: the window rises from below.
        gsap.set([pane, content], { transformOrigin: "50% 100%", force3D: true });
        // quickSetter needs the real properties: "scale" is a shorthand it doesn't expand.
        const paneX = gsap.quickSetter(pane, "scaleX");
        const paneY = gsap.quickSetter(pane, "scaleY");
        const picX = gsap.quickSetter(content, "scaleX");
        const picY = gsap.quickSetter(content, "scaleY");
        const state = { p: 0 };
        const render = () => {
          const frame = start + (1 - start) * state.p;
          const inner = (settle - (settle - 1) * state.p) / frame;
          paneX(frame);
          paneY(frame);
          picX(inner);
          picY(inner);
        };
        render();
        const played = { value: false };
        const reveal = gsap.to(state, {
          p: 1,
          duration,
          delay: Math.max(delay, 0),
          ease: "power3.out",
          onUpdate: render,
          paused: true,
          onComplete: () => {
            played.value = true;
          },
        });
        const play = () => {
          if (once && played.value) return;
          reveal.restart(true);
        };
        // pause(0) rewinds without calling onUpdate, so draw the shut window here too.
        const reset = () => {
          reveal.pause(0);
          state.p = 0;
          render();
        };

        if (once) {
          // The observer fires the moment the element enters the band
          // (top 88% of the viewport) — including elements already in
          // view at mount — then retires forever.
          const io = new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  play();
                  io.disconnect();
                }
              }
            },
            { rootMargin: "0px 0px -12% 0px", threshold: 0 },
          );
          io.observe(el);
          // Belt and braces: if the observer somehow never fires (an
          // ancestor with display:none at mount, say), re-check on the
          // next frames and after the layout has fully settled.
          const inBand = () => {
            const r = el.getBoundingClientRect();
            return r.top < window.innerHeight * 0.88 && r.bottom > window.innerHeight * 0.1;
          };
          const wake = () => {
            if (state.p === 0 && inBand()) play();
          };
          const raf = requestAnimationFrame(wake);
          const wakeEarly = window.setTimeout(wake, 600);
          const wakeLate = window.setTimeout(wake, 1800);
          return () => {
            io.disconnect();
            cancelAnimationFrame(raf);
            window.clearTimeout(wakeEarly);
            window.clearTimeout(wakeLate);
          };
        }

        // The replay register: opens entering from either direction,
        // shuts again once fully off screen, ready for the next pass.
        const io = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (e.isIntersecting) play();
            }
          },
          { rootMargin: "0px 0px -12% 0px", threshold: 0 },
        );
        io.observe(el);
        const ioOut = new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) reset();
            }
          },
          { rootMargin: "200px 0px 200px 0px", threshold: 0 },
        );
        ioOut.observe(el);
        return () => {
          io.disconnect();
          ioOut.disconnect();
        };
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [start, duration, settle, once, delay], revertOnUpdate: true },
  );

  return (
    <div id={id} ref={root} className={`wr${className ? " " + className : ""}`} style={style}>
      <div data-wr-pane className={`wr-pane${paneClassName ? " " + paneClassName : ""}`}>
        <div data-wr-content className="wr-content">{children}</div>
      </div>
    </div>
  );
}

export default WindowReveal;
