"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { services } from "@/content/services";
import { SectionHead } from "../core/section";
import { Reveal } from "../core/reveal";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Capability pillars as expandable rows — hover/keyboard accessible. */
export function Capabilities() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section aria-label="Capabilities" className="dx-pad border-t border-dx-line py-24 md:py-36">
      <SectionHead label="What I do" index="04 pillars" />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <h2 className="dx-display-tight max-w-2xl text-4xl font-normal md:text-6xl">
            Four disciplines,
            <span className="text-dx-mute"> one operating system.</span>
          </h2>
        </Reveal>
      </div>

      <div className="mt-16">
        {services.map((s, i) => {
          const isOpen = open === i;
          return (
            <Reveal key={s.index} delay={i * 0.04}>
              <div className="border-t border-dx-line last:border-b">
                <button
                  className="group flex w-full items-center gap-6 py-7 text-left md:gap-10 md:py-9"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                >
                  <span
                    className={`dx-label transition-colors ${
                      isOpen ? "text-dx-accent" : "text-dx-mute group-hover:text-dx-accent"
                    }`}
                  >
                    {s.index}
                  </span>
                  <span
                    className={`dx-display flex-1 text-3xl font-normal tracking-tight transition-all duration-500 md:text-5xl ${
                      isOpen ? "translate-x-2 text-dx-fg md:translate-x-4" : "text-dx-dim group-hover:translate-x-2 group-hover:text-dx-fg"
                    }`}
                  >
                    {s.title}
                  </span>
                  <span className="dx-label hidden max-w-[14rem] text-right !text-[10px] text-dx-mute md:block">
                    {s.hook}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.4, ease: EASE }}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? "border-dx-accent bg-dx-accent text-dx-ink"
                        : "border-dx-line-strong text-dx-fg group-hover:border-dx-accent"
                    }`}
                  >
                    <Plus className="h-5 w-5" aria-hidden />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-8 pb-10 md:grid-cols-12 md:pl-[4.5rem]">
                        <div className="md:col-span-8 lg:col-span-9">
                          <ul className="grid gap-5 sm:grid-cols-2">
                            {s.items.map((item) => (
                              <li key={item.title} className="border-l border-dx-line pl-4">
                                <p className="text-sm font-medium tracking-tight text-dx-fg md:text-base">
                                  {item.title}
                                </p>
                                <p className="mt-1.5 text-sm leading-relaxed text-dx-mute">
                                  {item.detail}
                                </p>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="flex flex-wrap content-start items-start gap-2 md:col-span-4 lg:col-span-3">
                          {s.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded-full border border-dx-line px-3 py-1.5 dx-label !text-[9px] text-dx-dim"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
