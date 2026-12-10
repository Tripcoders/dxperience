"use client";

/**
 * PaperText — the <gl-text> reveal equivalent for DOM.
 *
 * Mechanics ported 1:1 from the codrops-paper text reveal:
 *
 *  - a linear progress clock over `duration` (1.4s default)
 *  - per line: t = expo(seq(progress, lineAt, line * 0.5)) — later lines
 *    start compressed into the remaining window (the "stagger fit")
 *  - the line rises from exactly one line-height below its mask
 *  - glyph mode: t = out3(seq(...)); alpha fade + 0.35em rise
 *
 * Implemented as CSS transitions on a `linear()` sampling of the exact
 * curves (see --paper-expo / --paper-out3 in globals.css), flipped by the
 * IO-0.15 trigger — zero per-frame JS, GPU-composited transforms.
 */

import {
  useMemo,
  type CSSProperties,
  type ElementType,
  type ReactNode,
} from "react";
import { useLineSplit } from "./split";
import { usePaperTrigger } from "./trigger";
import { beat } from "../tempo";

export interface PaperTiming {
  delay: number;
  duration: number;
}

/**
 * The seq/stagger timing for unit k of n — either an explicit per-unit
 * stagger (seconds), or the codrops "fit" compression where later units
 * start at a/(1+a) through the clock and finish with it.
 */
export function paperTiming(
  k: number,
  n: number,
  duration: number,
  delay: number,
  stagger: number,
  fitMax: number,
): PaperTiming {
  // Scaled by the global TEMPO (see tempo.ts) — every text reveal on the
  // site runs on the same quick metronome; the stagger fits stay intact.
  const d = beat(duration);
  const dl = beat(delay);
  const st = beat(stagger);

  if (stagger > 0 || n <= 1) {
    return { delay: dl + k * st, duration: d };
  }

  const fit = (k / (n - 1)) * fitMax;
  const a = fit / (1 + fit);

  return { delay: dl + a * d, duration: d / (1 + a) };
}

export type PaperTextMode = "line" | "glyph";

interface PaperTextProps {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Seconds for the linear progress clock (codrops default 1.4). */
  duration?: number;
  /** Explicit per-unit stagger, seconds (0 = fit compression). */
  stagger?: number;
  /** Seconds before the clock starts. */
  delay?: number;
  mode?: PaperTextMode;
  style?: CSSProperties;
}

export function PaperText({
  children,
  as: Tag = "div",
  className,
  duration = 1.4,
  stagger = 0,
  delay = 0,
  mode = "line",
  style,
}: PaperTextProps) {
  const { words, lines, measuring, setSpan, containerRef } = useLineSplit(children);
  const measured = !measuring && lines.length > 0;

  // The IO gate re-arms once the measured markup replaces the measure
  // pass (the observed element is re-created by that swap).
  const { ref: triggerRef, on } = usePaperTrigger<HTMLElement>({
    key: measured ? 1 : 0,
  });

  const totalChars = useMemo(
    () =>
      mode === "glyph"
        ? lines.reduce((n, line) => n + line.words.join(" ").length, 0)
        : 0,
    [lines, mode],
  );

  // Glyph start offsets per line (running char count).
  const glyphStarts = useMemo(() => {
    const starts: number[] = [];

    lines.reduce((acc, line) => {
      starts.push(acc);
      return acc + line.words.join(" ").length;
    }, 0);

    return starts;
  }, [lines]);

  const bind = (el: HTMLElement | null) => {
    containerRef.current = el;
    triggerRef.current = el;
  };

  // The measure pass — plain inline words, pixel-identical wrap.
  if (!measured) {
    const nodes: ReactNode[] = [];

    words.forEach((w, i) => {
      if (i > 0 && words[i - 1] !== "br") nodes.push(" ");
      nodes.push(
        w === "br" ? <br key={i} /> : <span key={i} ref={setSpan(i)}>{w}</span>,
      );
    });

    return (
      <Tag ref={bind} className={className} style={style}>
        {nodes}
      </Tag>
    );
  }

  const lineCount = lines.length;

  return (
    <Tag
      ref={bind}
      className={`pt-root ${className ?? ""}`}
      style={style}
    >
      {lines.map((line, k) => {
        if (mode === "glyph") {
          const start = glyphStarts[k] ?? 0;
          const text = line.words.join(" ");

          return (
            <span key={k} className="pt-line">
              {Array.from(text).map((c, ci) => {
                const t = paperTiming(
                  start + ci,
                  totalChars,
                  duration,
                  delay,
                  stagger,
                  0.6,
                );

                if (c === " ") {
                  return (
                    <span key={ci} className="pt-space">
                      {" "}
                    </span>
                  );
                }

                return (
                  <span
                    key={ci}
                    className={`pt-glyph${on ? " on" : ""}`}
                    style={{
                      transitionDuration: `${t.duration * 1000}ms`,
                      transitionDelay: `${t.delay * 1000}ms`,
                    }}
                  >
                    {c}
                  </span>
                );
              })}
              {line.br ? <br /> : null}
            </span>
          );
        }

        const t = paperTiming(k, lineCount, duration, delay, stagger, 0.5);

        return (
          <span key={k} className="pt-mask">
            <span
              className={`pt-in${on ? " on" : ""}`}
              style={{
                transitionDuration: `${t.duration * 1000}ms`,
                transitionDelay: `${t.delay * 1000}ms`,
              }}
            >
              {line.words.join(" ")}
            </span>
            {line.br ? <br /> : null}
          </span>
        );
      })}
    </Tag>
  );
}
