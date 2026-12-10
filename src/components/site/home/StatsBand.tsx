"use client";

import { stats } from "@/content/site";
import { Counter, Reveal } from "../core/reveal";

/** Counters band — the practice by the numbers. */
export function StatsBand() {
  return (
    <section aria-label="Studio by the numbers" className="border-t border-dx-line bg-dx-surface">
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal
            key={s.label}
            delay={i * 0.07}
            className={`flex flex-col gap-3 px-6 py-12 md:px-10 md:py-16 ${
              i % 2 === 1 ? "border-l border-dx-line" : ""
            } ${i >= 2 ? "border-t border-dx-line lg:border-t-0" : ""} ${
              i > 0 ? "lg:border-l lg:border-dx-line" : ""
            }`}
          >
            <span className="dx-display text-5xl font-normal tabular-nums md:text-6xl xl:text-7xl">
              <Counter value={s.value} suffix={s.suffix} />
            </span>
            <span className="dx-label text-dx-mute">{s.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
