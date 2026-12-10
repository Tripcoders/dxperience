"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ClothImage } from "@/components/ui/cloth-image";
import { Noise } from "@/components/ui/noise";
import { site } from "@/content/site";
import { services } from "@/content/services";
import { processSteps, agenticWorkflow, stack, career, qualityGates } from "@/content/process";
import { faqs } from "@/content/testimonials";
import { DXButton } from "../core/dx-button";
import { Reveal, SplitWords } from "../core/reveal";
import { RevealPiece } from "../core/reveal-piece";
import { AnimatedContent } from "../core/animated-content";
import { SectionHead } from "../core/section";
import { ParallaxLayer } from "../core/parallax-layer";
import { WindowReveal } from "@/components/ui/window-reveal";

/** The experience ledger — the hero's old register, worked into the
 *  studio page: three ruled cells, each carrying its count as the big
 *  display figure, the unit set small beside it, and the discipline as
 *  the caption. Reads as the career band's own arithmetic. */
const LEDGER = [
  { count: "12", unit: "years", label: "UI/UX experience" },
  { count: "3", unit: "years", label: "agentic development" },
  { count: "1", unit: "year", label: "agentic AI engineering" },
] as const;

export function AboutView() {
  return (
    <div className="pb-0">
      {/* ── Header ── */}
      <header className="dx-pad pt-36 md:pt-48">
        <SplitWords
          as="h1"
          text="Architecting intelligent experiences."
          className="dx-display max-w-6xl text-[11vw] font-normal leading-[0.94] tracking-[-0.02em] sm:text-6xl md:text-7xl lg:text-8xl"
        />
        <AnimatedContent
          distance={36}
          duration={0.85}
          delay={0.15}
          stagger={0.1}
          threshold={0.2}
          className="mt-12 flex flex-wrap items-start justify-between gap-10"
        >
          <p className="max-w-2xl text-base leading-relaxed text-dx-mute md:text-lg">
            A remote-first product designer and client-side developer partnering with
            companies on short and long-term engagements — embedding as a consultant to
            own the entire journey, from problem discovery to shipping the final,
            pixel-perfect solution.
          </p>
          <div className="flex items-center gap-3 rounded-full border border-dx-line px-4 py-2.5">
            <span className="dx-pulse h-2 w-2 rounded-full bg-dx-accent" aria-hidden />
            <span className="dx-label !text-[10px] text-dx-dim">
              {site.availability} — {site.availabilityDetail}
            </span>
          </div>
        </AnimatedContent>

        {/* ── The experience ledger — the hero's old register, worked into
            the studio page as its own ruled band under the intro: the
            years behind the practice, each figure rising in as its own
            piece (the same hairline-grid arithmetic as the career band). */}
        <AnimatedContent
          distance={30}
          duration={0.8}
          stagger={0.1}
          threshold={0.25}
          className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line sm:grid-cols-3"
        >
          {LEDGER.map((row) => (
            <div key={row.label} className="bg-dx-surface p-6 md:p-7">
              <p className="dx-display flex items-baseline gap-2 font-normal">
                <span className="text-5xl leading-none tracking-tight md:text-6xl">
                  {row.count}
                </span>
                <span className="dx-label !text-[10px] text-dx-mute">{row.unit}</span>
              </p>
              <p className="mt-3 text-sm font-medium tracking-tight text-dx-fg">
                {row.label}
              </p>
            </div>
          ))}
        </AnimatedContent>
      </header>

      {/* ── Story ── */}
      <section className="dx-pad mt-24 grid gap-12 md:mt-32 lg:grid-cols-12" aria-label="Story">
        {/* Portrait — one window (the WindowGrid treatment: a small
            window at its bottom corner opens up and across into the
            full frame, the portrait inside holding still).
            The director's avatar (the same one that orchestrates the
            agent loop on the home page) floating on a LIVING SILK
            panel — no white card, no border box: the silk's own cool
            sheen is the whole surface, and a slow band of light drifts
            across it so the fabric reads as breathing. The face is the
            CUTOUT cloth itself, anchored to its own silhouette (the
            cutout-aware scan), fluttering in a live breeze from the
            moment it loads — no hover needed to see the effect
            (reduced motion / no WebGL keeps the plain image, laid out
            identically). */}
        <ParallaxLayer className="lg:col-span-5" range={34}>
        <WindowReveal corner="right">
          {/* The frame keeps the original 3:4 portrait proportions — the
              new high-definition cutout was cropped to match, so the
              character fills the silk edge to edge exactly as before. */}
          <div className="about-silk dx-round relative aspect-[3/4] overflow-hidden">
            <ClothImage
              src="/media/avatar.png"
              alt="The director — portrait avatar of the portfolio creator"
              fit="contain"
              seed={7}
              breeze={0.95}
              className="absolute inset-0 h-full w-full"
            />
            {/* The portrait's film grain — the same living register as the
                terminals: soft-light, low fps, so the silk + face read as
                printed material rather than a flat digital image. Rests
                under reduced motion. The only image on the site that
                carries an effect, by design. */}
            <Noise opacity={0.28} fps={14} size={1} blendMode="soft-light" zIndex={5} />
          </div>
        </WindowReveal>
        </ParallaxLayer>
        <ParallaxLayer className="lg:col-span-6 lg:col-start-7" range={20}>
          <SectionHead label="My story" />
          <div className="mt-8 flex flex-col gap-6">
            <Reveal delay={0.05}>
              <p className="dx-display-tight text-2xl font-normal leading-snug md:text-3xl">
                I don&apos;t just design interfaces — I architect systems that de-risk
                business ventures.
              </p>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="text-base leading-relaxed text-dx-mute md:text-lg">
                With over a decade of experience spanning front-end, back-end and AI
                development, the specialty is the deep dive: auditing bloated MVPs,
                restructuring technical debt into lean micro-solutions, and building
                high-fidelity products that bridge complex engineering and
                award-caliber UI.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <p className="text-base leading-relaxed text-dx-mute md:text-lg">
                A strong AI-centered design approach means moving fast and testing fast
                without compromising quality or compliance. This unified process
                eliminates friction between design and development — the final product
                is beautiful, technically sound, and perfectly aligned with business
                goals.
              </p>
            </Reveal>
            {/* Career band — the ruled frame stays put while each cell
                rises in as its own piece; the gap-px hairlines live on the
                grid, so the reveal wrappers slot straight into the cells. */}
            <div className="mt-2 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line sm:grid-cols-4">
              {career.map((c, i) => (
                <RevealPiece key={c.org} delay={i * 0.08} duration={0.8} blur={6}>
                  <div className="h-full bg-dx-surface p-4">
                    <p className="text-sm font-medium tracking-tight text-dx-fg">{c.org}</p>
                    <p className="dx-label mt-1.5 !text-[9px] text-dx-mute">{c.period}</p>
                  </div>
                </RevealPiece>
              ))}
            </div>
          </div>
        </ParallaxLayer>
      </section>

      {/* ── Value add ── */}
      <section className="dx-pad mt-28 md:mt-40" aria-label="Value add">
        <SectionHead label="My value add" index="04 pillars" />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {services.map((s, i) => (
            <RevealPiece key={s.index} delay={i * 0.08} duration={0.9} blur={7}>
              <div className="dx-round h-full border border-dx-line bg-dx-surface p-7 transition-colors hover:border-dx-accent/40 md:p-9">
                <div className="mb-6 flex items-baseline justify-between">
                  <span className="dx-label text-dx-accent">{s.index}</span>
                  <span className="dx-label !text-[9px] text-dx-mute">{s.hook}</span>
                </div>
                <h3 className="dx-display-tight mb-5 text-2xl font-normal md:text-3xl">
                  {s.title}
                </h3>
                <ul className="flex flex-col gap-3">
                  {s.items.map((item) => (
                    <li key={item.title} className="flex gap-3 text-sm leading-relaxed text-dx-mute">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-dx-accent" aria-hidden />
                      <span>
                        <strong className="font-medium text-dx-fg">{item.title}:</strong>{" "}
                        {item.detail}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </RevealPiece>
          ))}
        </div>
      </section>

      {/* ── Methodology ── */}
      <section className="mt-28 md:mt-40" aria-label="Methodology">
        <div className="dx-pad">
          <SectionHead label="Methodology" index="05 steps" />
          <AnimatedContent distance={40} duration={0.9} threshold={0.2} className="mt-6">
            <h2 className="dx-display-tight max-w-3xl text-4xl font-normal md:text-5xl">
              Bridging complex AI logic and human-centric design.
            </h2>
          </AnimatedContent>
        </div>
        <div className="dx-pad mt-12 flex flex-col">
          {processSteps.map((s, i) => (
            <Reveal key={s.index} delay={i * 0.04}>
              <div className="grid gap-4 border-t border-dx-line py-9 last:border-b md:grid-cols-12 md:gap-8">
                <div className="flex items-baseline gap-5 md:col-span-4">
                  <span className="dx-display text-5xl font-light text-dx-fg/15">{s.index}</span>
                  <h3 className="dx-display-tight text-xl font-normal md:text-2xl">{s.title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-dx-mute md:col-span-8 md:text-base">
                  {s.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── Agentic stack ── */}
      <section className="mt-28 md:mt-40" aria-label="The agentic stack">
        <div className="border-y border-dx-line bg-dx-surface">
          <div className="dx-pad py-20 md:py-28">
            <SectionHead label={agenticWorkflow.title} index="2027 stack" />
            <div className="mt-8 grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Reveal>
                  <h2 className="dx-display-tight text-3xl font-normal md:text-5xl">
                    {agenticWorkflow.hook}
                  </h2>
                </Reveal>
                <Reveal delay={0.1}>
                  <p className="mt-6 text-base leading-relaxed text-dx-mute md:text-lg">
                    {agenticWorkflow.narrative}
                  </p>
                </Reveal>
                <Reveal delay={0.18}>
                  <div className="mt-8">
                    <p className="dx-label mb-4 !text-[10px] text-dx-mute">
                      {qualityGates.title}
                    </p>
                    <ul className="grid gap-2">
                      {qualityGates.items.map((g) => (
                        <li
                          key={g.label}
                          className="flex items-baseline justify-between gap-4 border-b border-dx-line py-2.5 text-sm"
                        >
                          <span className="font-medium text-dx-fg">{g.label}</span>
                          <span className="font-tech text-xs text-dx-mute">{g.value}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {agenticWorkflow.pillars.map((p, i) => (
                  <RevealPiece key={p.title} delay={i * 0.08} duration={0.9} blur={7}>
                    <div className="dx-round h-full border border-dx-line bg-dx-bg p-6 transition-colors hover:border-dx-accent/40">
                      <p className="dx-label mb-3 text-dx-accent">A0{i + 1}</p>
                      <h3 className="mb-2 text-lg font-medium tracking-tight">{p.title}</h3>
                      <p className="text-sm leading-relaxed text-dx-mute">{p.detail}</p>
                    </div>
                  </RevealPiece>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tool stack ── */}
      <section className="dx-pad mt-28 md:mt-40" aria-label="Tech stack">
        <SectionHead label="My tech stack" index="Tools in the arsenal" />
        <Reveal>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-dx-mute md:text-lg">
            The working toolchain — runtimes, containers, AI review and
            deployment, each chosen for velocity with verification built in.
            Every tool earns its place in the pipeline; nothing ships on hype.
          </p>
        </Reveal>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line sm:grid-cols-2 lg:grid-cols-5">
          {stack.map((t, i) => (
            <RevealPiece key={t.name} delay={i * 0.08} duration={0.8} blur={6}>
              <div className="group h-full bg-dx-surface p-6 transition-colors hover:bg-dx-raised">
                <p className="dx-display-tight text-xl font-normal transition-colors group-hover:text-dx-accent">
                  {t.name}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-dx-mute">{t.note}</p>
              </div>
            </RevealPiece>
          ))}
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="dx-pad mt-28 md:mt-40" aria-label="Frequently asked questions">
        <SectionHead label="FAQ" index="06 questions" />
        <div className="mt-8 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <h2 className="dx-display-tight text-3xl font-normal md:text-4xl">
                Methodology, risk, and how engagements actually run.
              </h2>
              <p className="mt-5 text-sm leading-relaxed text-dx-mute md:text-base">
                If your product needs a deeper technical or strategic intervention not
                addressed below — schedule an architecture review.
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-8">
            <AnimatedContent
              distance={36}
              duration={0.85}
              stagger={0.09}
              threshold={0.15}
              className="w-full"
            >
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((f, i) => (
                  <AccordionItem key={f.q} value={`faq-${i}`} className="border-dx-line">
                    <AccordionTrigger className="group gap-6 py-6 text-left hover:no-underline">
                      <span className="dx-label !text-[10px] text-dx-accent">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="dx-display-tight flex-1 text-lg font-medium tracking-tight md:text-2xl">
                        {f.q}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-7 pl-0 text-sm leading-relaxed text-dx-mute md:pl-12 md:text-base">
                      {f.a}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <div className="border-t border-dx-line bg-dx-surface mt-28 md:mt-40">
        <AnimatedContent
          distance={32}
          duration={0.85}
          stagger={0.12}
          threshold={0.3}
          className="dx-pad flex flex-wrap items-center justify-between gap-6 py-12"
        >
          <p className="dx-display-tight max-w-md text-2xl font-normal md:text-3xl">
            Let&apos;s rock. Tell me about the problem.
          </p>
          <DXButton to="/contact">
            Start a project
          </DXButton>
        </AnimatedContent>
      </div>
    </div>
  );
}
