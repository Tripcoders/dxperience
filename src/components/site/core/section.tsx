"use client";

import type { ReactNode } from "react";
import { AnimatedContent } from "./animated-content";

interface SectionHeadProps {
  label: string;
  index?: string;
  title?: string;
  children?: ReactNode;
  className?: string;
}

/** Lusion-style section header — mono eyebrow with rule, then display title.
 *  The eyebrow row runs the site-wide AnimatedContent reveal (a short rise
 *  into place as it scrolls in), so every section's header carries the same
 *  motion language on every page. */
export function SectionHead({ label, index, title, children, className = "" }: SectionHeadProps) {
  return (
    <div className={className}>
      <AnimatedContent distance={28} duration={0.75} ease="power3.out" threshold={0.2}>
        <div className="flex items-center gap-4">
          <span className="dx-label text-dx-accent">{label}</span>
          <span className="h-px flex-1 bg-dx-line" aria-hidden />
          {index ? <span className="dx-label text-dx-mute">{index}</span> : null}
        </div>
      </AnimatedContent>
      {children}
    </div>
  );
}

interface EyebrowRowProps {
  left: string;
  right?: string;
  className?: string;
}

export function EyebrowRow({ left, right, className = "" }: EyebrowRowProps) {
  return (
    <div className={`flex items-baseline justify-between gap-6 ${className}`}>
      <span className="dx-label text-dx-mute">{left}</span>
      {right ? <span className="dx-label text-dx-mute">{right}</span> : null}
    </div>
  );
}

interface TagRowProps {
  items: string[];
  className?: string;
  separator?: string;
  /** "upper" (default) shouts the tags; "normal" keeps the given casing. */
  casing?: "upper" | "normal";
}

/** Wrap-safe discipline tags — the bullet glues to its item, so a line
 *  break can only fall between "WORD •" units, never before a dangling dot.
 *  Default voice is shouted (uppercase + semi-bold); `casing="normal"`
 *  keeps the items' own casing (title-case reads quieter). */
export function TagRow({
  items,
  className = "",
  separator = "•",
  casing = "upper",
}: TagRowProps) {
  return (
    <span className={`flex flex-wrap items-baseline gap-x-2 gap-y-1 ${className}`}>
      {items.map((item, i) => (
        <span
          key={item}
          className={`whitespace-nowrap font-semibold tracking-[0.08em] ${
            casing === "upper" ? "uppercase" : ""
          }`}
        >
          {item}
          {i < items.length - 1 ? (
            <span className="ml-2 font-normal text-dx-mute/50">{separator}</span>
          ) : null}
        </span>
      ))}
    </span>
  );
}
