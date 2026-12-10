"use client";

/**
 * PaperFade — the gl-media reveal for DOM blocks: a plain alpha fade on
 * the power2Out (out1) curve, played once when the element enters the
 * viewport (IO 0.15). This is how every image/plane appears in
 * codrops-paper — no rise, no scale — just ink settling in.
 */

import type { CSSProperties, ReactNode } from "react";
import { usePaperTrigger } from "./trigger";
import { paperTiming } from "./paper-text";
import { beat } from "../tempo";

interface PaperFadeProps {
  children: ReactNode;
  className?: string;
  /** Seconds the fade takes (gl-media ~0.5–1.4; site voice 1.05). */
  duration?: number;
  /** Seconds before the fade starts. */
  delay?: number;
  style?: CSSProperties;
  as?: "div" | "section" | "figure" | "li" | "span";
}

export function PaperFade({
  children,
  className,
  duration = 1.05,
  delay = 0,
  style,
  as: Tag = "div",
}: PaperFadeProps) {
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const Comp = Tag as React.ElementType;

  return (
    <Comp
      ref={ref}
      className={`pf-fade${on ? " on" : ""} ${className ?? ""}`}
      style={{
        transitionDuration: `${beat(duration) * 1000}ms`,
        transitionDelay: `${beat(delay) * 1000}ms`,
        ...style,
      }}
    >
      {children}
    </Comp>
  );
}

/**
 * PaperLines — hard-wrapped line array revealed with the codrops line
 * rise (expo, fit stagger, one-line-height travel). The drop-in
 * replacement for the old SplitLines internals.
 */
export function PaperLines({
  lines,
  className,
  lineClassName,
  duration = 1.4,
  stagger = 0,
  delay = 0,
  as: Tag = "div",
  ariaLabel,
}: {
  lines: string[];
  className?: string;
  lineClassName?: string;
  duration?: number;
  stagger?: number;
  delay?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  ariaLabel?: string;
}) {
  const { ref, on } = usePaperTrigger<HTMLElement>();
  const Comp = Tag as React.ElementType;
  const n = lines.length;

  return (
    <Comp
      ref={ref}
      className={`pt-root ${className ?? ""}`}
      aria-label={ariaLabel}
    >
      {lines.map((line, k) => {
        const t = paperTiming(k, n, duration, delay, stagger, 0.5);
        return (
          <span key={k} className={`pt-mask ${lineClassName ?? ""}`}>
            <span
              className={`pt-in${on ? " on" : ""}`}
              style={{
                transitionDuration: `${t.duration * 1000}ms`,
                transitionDelay: `${t.delay * 1000}ms`,
              }}
            >
              {line}
            </span>
          </span>
        );
      })}
    </Comp>
  );
}
