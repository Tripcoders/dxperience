"use client";

/**
 * Reveal — now running the codrops-paper mechanics (same public API as
 * before, new motion inside):
 *
 *  - Reveal: the gl-media treatment — a plain alpha fade on power2Out,
 *    played once on the IO-0.15 gate (no rise: ink settles in).
 *  - SplitLines / SplitWords: the gl-text line/word reveal — each unit
 *    rises from one line-height below its mask on the expo curve, later
 *    units compressed into the clock's tail (the codrops stagger fit).
 *  - SplitChars: the glyph reveal — power4Out alpha + 0.35em rise.
 *
 * All animations are CSS transitions on exact `linear()` samplings of
 * the reference curves (globals.css: --paper-expo etc.), so reveals run
 * on the compositor with zero per-frame JS.
 */

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePaperTrigger } from "./paper/trigger";
import { paperTiming } from "./paper/paper-text";
import { beat } from "./tempo";

/** Unit rise travel: one full line-height (the gl-text offset). */
const RISE = "108%";
/** Glyph rise: 0.35em (the glyph-mode offset). */
const GLYPH_RISE = "0.35em";

/**
 * CSS-mode reveal — the exact reference device: `.reveal` class flips to
 * `.is-visible` via IntersectionObserver; the rise/fade runs in pure
 * CSS (see globals.css). Use this where the clone must match 1:1.
 */
export function RevealCss({
  children,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "h2" | "p" | "figure" | "li" | "span";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            io.disconnect();
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Component = Tag as React.ElementType;
  return (
    <Component
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className ?? ""}`}
    >
      {children}
    </Component>
  );
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Kept for API compat — the paper fade is in-place (gl-media alpha). */
  y?: number;
  once?: boolean;
  as?: "div" | "section" | "figure" | "li" | "span";
  /** Seconds the fade takes. */
  duration?: number;
}

/** In-view alpha fade — the codrops media reveal (power2Out, once). */
export function Reveal({
  children,
  className,
  delay = 0,
  y: _y = 36,
  once = true,
  as = "div",
  duration = 1.05,
}: RevealProps) {
  void _y;
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const Comp = as as React.ElementType;

  return (
    <Comp
      ref={ref}
      className={`pf-fade${on ? " on" : ""} ${className ?? ""}`}
      style={{
        transitionDuration: `${beat(duration) * 1000}ms`,
        transitionDelay: `${beat(delay) * 1000}ms`,
      }}
    >
      {children}
    </Comp>
  );
}

interface SplitWordsProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  duration?: number;
}

/**
 * Word-masked reveal — the gl-text "word" mode: each word rises one
 * line-height out of its mask on the expo curve, staggered by the
 * codrops fit (later words start compressed into the clock's tail).
 */
export function SplitWords({
  text,
  className,
  wordClassName,
  delay = 0,
  stagger = 0,
  as = "h2",
  duration = 1.4,
}: SplitWordsProps) {
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const words = text.split(" ");
  const Comp = as as React.ElementType;

  return (
    <Comp ref={ref} className={`pt-root ${className ?? ""}`} aria-label={text}>
      {words.map((w, i) => {
        const t = paperTiming(
          i,
          words.length,
          duration,
          delay,
          stagger,
          0.6,
        );

        return (
          <span
            key={`${w}-${i}`}
            className={`pt-mask pt-mask-inline ${wordClassName ?? ""}`}
            aria-hidden
          >
            <span
              className={`pt-in${on ? " on" : ""}`}
              style={{
                transitionDuration: `${t.duration * 1000}ms`,
                transitionDelay: `${t.delay * 1000}ms`,
              }}
            >
              {w}
              {i < words.length - 1 ? "\u00A0" : ""}
            </span>
          </span>
        );
      })}
    </Comp>
  );
}

interface SplitLinesProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  duration?: number;
}

/**
 * Line-masked reveal — the gl-text default "line" mode: each line rises
 * one line-height out of its overflow mask, expo ease, the codrops
 * stagger fit across the linear clock.
 */
export function SplitLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0,
  as = "h2",
  duration = 1.4,
}: SplitLinesProps) {
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const Comp = as as React.ElementType;

  return (
    <Comp ref={ref} className={`pt-root ${className ?? ""}`}>
      {lines.map((l, i) => {
        const t = paperTiming(i, lines.length, duration, delay, stagger, 0.5);

        return (
          <span
            key={`${l}-${i}`}
            className={`pt-mask ${lineClassName ?? ""}`}
          >
            <span
              className={`pt-in${on ? " on" : ""}`}
              style={{
                transitionDuration: `${t.duration * 1000}ms`,
                transitionDelay: `${t.delay * 1000}ms`,
              }}
            >
              {l}
            </span>
          </span>
        );
      })}
    </Comp>
  );
}

interface SplitCharsProps {
  text: string;
  className?: string;
  charClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  duration?: number;
}

/**
 * Char reveal — the gl-text "glyph" mode: power4Out alpha fade plus a
 * 0.35em rise, staggered by the fit across the clock.
 */
export function SplitChars({
  text,
  className,
  charClassName,
  delay = 0,
  stagger = 0,
  as = "h2",
  duration = 1.4,
}: SplitCharsProps) {
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const chars = Array.from(text);
  const Comp = as as React.ElementType;

  return (
    <Comp ref={ref} className={`pt-root ${className ?? ""}`} aria-label={text}>
      {chars.map((c, i) => {
        const t = paperTiming(i, chars.length, duration, delay, stagger, 0.6);

        if (c === " ") {
          return (
            <span key={`sp-${i}`} className="pt-space" aria-hidden>
              {" "}
            </span>
          );
        }

        return (
          <span
            key={`${c}-${i}`}
            className={`pt-glyph${on ? " on" : ""} ${charClassName ?? ""}`}
            style={{
              transitionDuration: `${t.duration * 1000}ms`,
              transitionDelay: `${t.delay * 1000}ms`,
            }}
            aria-hidden
          >
            {c}
          </span>
        );
      })}
    </Comp>
  );
}

const SCRAMBLE_GLYPHS = "!<>-_\\/[]{}—=+*^?#";

interface ScrambleTextProps {
  text: string;
  className?: string;
  delay?: number;
  stepMs?: number;
  inView?: boolean;
  as?: "span" | "p" | "h1" | "h2" | "div";
}

/**
 * Scramble/decode text — random glyphs resolve into the real copy
 * left-to-right. (Content effect, unchanged by the paper port.)
 */
export function ScrambleText({
  text,
  className,
  delay = 0,
  stepMs = 34,
  inView = false,
  as = "span",
}: ScrambleTextProps) {
  const ref = useRef<HTMLElement>(null);
  const [display, setDisplay] = useState<string | null>(null);
  const Comp = as as React.ElementType;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let started = false;
    let interval: ReturnType<typeof setInterval> | undefined;
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let io: IntersectionObserver | undefined;

    const run = () => {
      if (started) return;
      started = true;
      const chars = Array.from(text);
      timeout = setTimeout(() => {
        let locked = 0;
        interval = setInterval(() => {
          locked += 1;
          if (locked >= chars.length) {
            setDisplay(text);
            if (interval) clearInterval(interval);
            return;
          }
          let out = "";
          for (let i = 0; i < chars.length; i++) {
            if (i < locked) out += chars[i];
            else if (chars[i] === " ") out += " ";
            else
              out += SCRAMBLE_GLYPHS[
                Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)
              ];
          }
          setDisplay(out);
        }, stepMs);
      }, delay);
    };

    if (inView) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            run();
            io?.disconnect();
          }
        },
        { threshold: 0.4 },
      );
      io.observe(el);
    } else {
      run();
    }

    return () => {
      if (interval) clearInterval(interval);
      if (timeout) clearTimeout(timeout);
      io?.disconnect();
    };
  }, [text, delay, stepMs, inView]);

  return (
    <Comp
      ref={ref as React.Ref<HTMLElement>}
      className={className}
      aria-label={text}
    >
      <span
        aria-hidden
        className={display === null ? "invisible" : undefined}
      >
        {display ?? text}
      </span>
    </Comp>
  );
}

/** Animated number counter for stats — counts up when scrolled into view. */
export function Counter({
  value,
  suffix = "",
  className,
  duration = 1.6,
}: {
  value: number;
  suffix?: string;
  className?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !ref.current) return;

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      if (ref.current) ref.current.textContent = `${value}${suffix}`;
      return;
    }

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - t, 4);
      if (ref.current)
        ref.current.textContent = `${Math.round(eased * value)}${suffix}`;
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, suffix, duration]);

  return (
    <span ref={ref} className={className}>
      0{suffix}
    </span>
  );
}
