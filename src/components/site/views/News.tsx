"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Minus, Plus, X } from "lucide-react";
import { news } from "@/content/news";
import { SplitWords } from "../core/reveal";
import { RevealPiece } from "../core/reveal-piece";
import { AnimatedContent } from "../core/animated-content";
import { ParallaxLayer } from "../core/parallax-layer";

const EASE = [0.16, 1, 0.3, 1] as const;

const categoryStyle: Record<string, string> = {
  Insight: "border-dx-fg/40 text-dx-fg",
  Studio: "border-dx-fg/25 text-dx-dim",
  "Shipping notes": "border-dx-fg/25 text-dx-mute",
};

/** News & updates — an inline reading experience, no route change needed. */
export function NewsView() {
  const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  return (
    <div className="dx-pad pb-28 pt-36 md:pt-48">
      <ParallaxLayer className="flex flex-wrap items-end justify-between gap-8" range={36}>
        <div>
          <AnimatedContent distance={24} duration={0.7} threshold={0.2}>
            <p className="dx-label mb-6 text-dx-accent">Journal</p>
          </AnimatedContent>
          <SplitWords
            as="h1"
            text="News & updates."
            className="dx-display text-[11vw] font-normal leading-[0.92] tracking-[-0.02em] sm:text-6xl md:text-7xl lg:text-8xl"
          />
        </div>
        <AnimatedContent distance={30} duration={0.8} delay={0.15} threshold={0.2}>
          <p className="max-w-sm text-sm leading-relaxed text-dx-mute md:text-base">
            Insights on design and AI, studio developments, and shipping notes —
            handcrafted notes for fellow builders.
          </p>
        </AnimatedContent>
      </ParallaxLayer>

      {/* Rows — the hairlines stay on the wrappers (list scaffolding);
          each entry reveals as one piece, the cascade capped so deeper
          rows still land snappily. */}

      <div className="mt-16 flex flex-col">
        {sorted.map((n, i) => {
          const open = openSlug === n.slug;
          return (
            <RevealPiece
              key={n.slug}
              className="border-t border-dx-line last:border-b"
              delay={Math.min(i * 0.08, 0.32)}
              duration={0.9}
              blur={7}
            >
              <article>
                <button
                  className="group flex w-full flex-wrap items-center gap-x-8 gap-y-3 py-8 text-left md:py-10"
                  onClick={() => setOpenSlug(open ? null : n.slug)}
                  aria-expanded={open}
                >
                  <span className="dx-label w-10 shrink-0 text-dx-mute/60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="dx-label w-24 shrink-0 text-dx-mute">{n.displayDate}</span>
                  <span
                    className={`dx-label rounded-full border px-3 py-1 !text-[9px] ${categoryStyle[n.category] ?? "border-dx-line text-dx-mute"}`}
                  >
                    {n.category}
                  </span>
                  <span className="dx-display-tight order-last w-full flex-1 text-2xl font-normal tracking-tight transition-all duration-500 group-hover:translate-x-2 sm:order-none sm:w-auto sm:text-3xl md:text-4xl">
                    {n.title}
                  </span>
                  <span className="dx-label hidden shrink-0 text-dx-mute md:block">
                    {n.readTime}
                  </span>
                  <motion.span
                    animate={{ rotate: open ? 90 : 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      open
                        ? "border-dx-accent bg-dx-accent text-dx-ink"
                        : "border-dx-line-strong text-dx-fg group-hover:border-dx-accent"
                    }`}
                  >
                    {open ? <Minus className="h-4 w-4" aria-hidden /> : <Plus className="h-4 w-4" aria-hidden />}
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="reader"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-10 pb-12 md:pl-[7.5rem] lg:grid-cols-12">
                        {n.cover ? (
                          <div className="lg:col-span-5">
                            <div className="dx-round relative aspect-[4/3] overflow-hidden border border-dx-line lg:aspect-auto lg:h-full lg:min-h-[18rem]">
                              <Image
                                src={n.cover}
                                alt={n.coverAlt ?? n.title}
                                fill
                                sizes="(min-width: 1024px) 40vw, 100vw"
                                className="object-cover"
                              />
                            </div>
                          </div>
                        ) : null}
                        <div className={n.cover ? "lg:col-span-7" : "lg:col-span-12"}>
                          <p className="dx-display-tight mb-8 text-xl font-normal leading-snug text-dx-fg md:text-2xl">
                            {n.excerpt}
                          </p>
                          <div className="flex flex-col gap-8">
                            {n.body.map((section, si) => (
                              <div key={si}>
                                {section.heading ? (
                                  <h3 className="dx-label mb-4 !text-[11px] text-dx-accent">
                                    {section.heading}
                                  </h3>
                                ) : null}
                                {section.paragraphs.map((p, pi) => (
                                  <p
                                    key={pi}
                                    className="mb-4 text-sm leading-relaxed text-dx-mute last:mb-0 md:text-base"
                                  >
                                    {p}
                                  </p>
                                ))}
                              </div>
                            ))}
                          </div>
                          <button
                            onClick={() => setOpenSlug(null)}
                            className="dx-label mt-8 inline-flex items-center gap-2 text-dx-mute transition-colors hover:text-dx-accent"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden /> Close
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            </RevealPiece>
          );
        })}
      </div>

      {/* Newsletter strip — one card piece, brightening out of blur. */}
      <RevealPiece className="mt-20" effect="fade" duration={1.0} blur={7}>
        <div className="dx-round border border-dx-line bg-dx-surface p-8 md:p-12">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <h2 className="dx-display-tight text-2xl font-normal md:text-3xl">
                Like what you see? There&apos;s more.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-dx-mute">
                Monthly inspiration, blog updates and creative process notes —
                handcrafted for fellow creators.
              </p>
            </div>
            <a
              href="mailto:taytronic416@gmail.com?subject=Newsletter%20signup"
              className="group inline-flex items-center gap-2 rounded-full border border-dx-line-strong px-6 py-3.5 text-sm font-medium transition-colors hover:border-dx-accent hover:bg-dx-accent hover:text-dx-ink"
            >
              Subscribe via email
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
            </a>
          </div>
        </div>
      </RevealPiece>
    </div>
  );
}
