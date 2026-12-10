"use client";

import { ArrowUpRight } from "lucide-react";
import { news } from "@/content/news";
import { Link } from "../core/router";
import { SectionHead } from "../core/section";
import { Reveal } from "../core/reveal";

export function NewsTeaser() {
  const latest = [...news].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <section aria-label="News and updates" className="dx-pad border-t border-dx-line py-24 md:py-36">
      <SectionHead label="News & updates" index="Journal" />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
        <Reveal>
          <h2 className="dx-display-tight text-4xl font-normal md:text-6xl">
            Signals from
            <span className="text-dx-mute"> the studio.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <Link to="/news" className="dx-link-line dx-label text-dx-fg">
            All updates
          </Link>
        </Reveal>
      </div>

      <div className="mt-14">
        {latest.map((n, i) => (
          <Reveal key={n.slug} delay={i * 0.05}>
            <Link
              to="/news"
              className="group flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-dx-line py-7 last:border-b md:py-8"
            >
              <span className="dx-label w-24 shrink-0 text-dx-mute">{n.displayDate}</span>
              <span
                className={`dx-label rounded-full border px-3 py-1 !text-[9px] ${
                  n.category === "Insight"
                    ? "border-dx-accent/40 text-dx-accent"
                    : "border-dx-line text-dx-mute"
                }`}
              >
                {n.category}
              </span>
              <span className="dx-display-tight flex-1 text-xl font-normal tracking-tight transition-all duration-500 group-hover:translate-x-2 md:text-3xl">
                {n.title}
              </span>
              <span className="dx-label hidden text-dx-mute md:block">{n.readTime}</span>
              <ArrowUpRight
                className="h-5 w-5 text-dx-mute transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-dx-accent"
                aria-hidden
              />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
