"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ChevronRight, ExternalLink, Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import type {
  CaseStudy as CaseStudyData,
  PillarTab,
  WireBlockKind,
  WireDevice,
} from "@/content/projects";
import { getNextProject } from "@/content/projects";
import { Link, useRouter } from "../core/router";
import { useLenis } from "../core/smooth-scroll";
import { ParallaxImage } from "../core/parallax";
import { ParallaxLayer } from "../core/parallax-layer";
import { SplitWords } from "../core/reveal";
import { DXButton } from "../core/dx-button";
import { AnimatedContent } from "../core/animated-content";
import { TagRow } from "../core/section";
import { WindowReveal } from "@/components/ui/window-reveal";
import { AnalyticsChart } from "./analytics-chart";
import { CapitecLiveDemo } from "./capitec-live-demo";

/* ── The work-view motion register ──────────────────────────────────
 * The window-open belongs to IMAGES and CARDS only: a small window
 * pinned to the bottom edge rises open into the full frame while the
 * content holds still, only settling from a slight zoom. Text never
 * animates — it renders immediately. Every reveal plays ONCE: scrolling
 * back up never re-triggers it; only a page reload replays the page. */
const WIN_IMAGE = { start: 0.26, settle: 1.12, duration: 1.4 } as const;
const WIN_CARD = { start: 0.42, settle: 1.04, duration: 1.2 } as const;

/** Intrinsic aspect of a screen capture (defaults to the phone tile). */
function aspectOf(s: { width?: number; height?: number }) {
  return (s.width ?? 804) / (s.height ?? 1748);
}

/** Slot classes + image sizes for a screen in the 2/4-column gallery,
 *  from its intrinsic aspect: portrait phone tiles keep their quarter
 *  slot, wide desktop captures span half the row, ultra-wide
 *  panoramas take the full row — on mobile, tablet and desktop alike. */
function screenLayout(s: { width?: number; height?: number }) {
  const ratio = aspectOf(s);
  if (ratio >= 1.9)
    return {
      span: "col-span-2 md:col-span-4",
      sizes: "(min-width: 1024px) 66vw, 100vw",
    };
  if (ratio >= 1.05)
    return {
      span: "col-span-2",
      sizes: "(min-width: 1024px) 34vw, (min-width: 768px) 46vw, 100vw",
    };
  return {
    span: "",
    sizes: "(min-width: 1024px) 17vw, (min-width: 768px) 22vw, 46vw",
  };
}

/** Slot classes + sizes for a legacy capture in the 1/2-column "before"
 *  gallery — tall desktop grabs take the half slot, wide ones the full
 *  row. */
function legacyLayout(s: { width?: number; height?: number }) {
  if (aspectOf(s) >= 1.9)
    return {
      span: "md:col-span-2",
      sizes: "(min-width: 1024px) 66vw, 100vw",
    };
  return {
    span: "",
    sizes: "(min-width: 1024px) 34vw, 100vw",
  };
}

/** A production frame with a skeleton pre-fill: the dot-grid pulse sits
 *  under every screen capture from the moment it mounts and fades away
 *  the instant the image decodes — no empty boxes, no pop-in, ever. The
 *  image itself starts fetching immediately (the case prefetches every
 *  one of its srcs on mount), so the skeleton is a bridge, not a wait. */
function MediaFrame({
  src,
  alt,
  width,
  height,
  sizes,
  className = "",
  children,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes: string;
  className?: string;
  children?: ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);
  // A cached image can finish before React attaches onLoad — catch it
  // in the ref callback (runs once the element is mounted).
  const attachImg = (el: HTMLImageElement | null) => {
    imgRef.current = el;
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
  };
  return (
    <div
      className={`dx-round relative overflow-hidden border border-dx-line bg-dx-surface ${className}`}
    >
      <Image
        ref={attachImg}
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        className="h-auto w-full"
      />
      {children}
      <span
        aria-hidden
        className={`media-skeleton pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}

/* ── ShowcasePlayer — the living screenshot ──────────────────────────
 * A capture of the shipped experience the reader can play, pause and
 * scrub. No autoplay: the poster frame is the promise, the reader's
 * click is the play button — video only ever loads on demand. */

function fmtTime(t: number) {
  const s = Math.floor(t % 60);
  const m = Math.floor(t / 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function ShowcasePlayer({
  src,
  poster,
  title,
  caption,
  notes,
  duration,
}: {
  src: string;
  poster: string;
  title: string;
  caption: string;
  notes: string[];
  duration: string;
}) {
  const vid = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);
  const [total, setTotal] = useState(0);
  const track = useRef<HTMLDivElement | null>(null);

  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  };

  const seekTo = (clientX: number) => {
    const v = vid.current;
    const el = track.current;
    if (!v || !el || !v.duration) return;
    const r = el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    v.currentTime = p * v.duration;
    setProgress(p);
    setTime(v.currentTime);
  };

  const onTrackPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    seekTo(e.clientX);
  };
  const onTrackMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) seekTo(e.clientX);
  };

  return (
    <div className="dx-round flex h-full flex-col overflow-hidden border border-dx-line bg-dx-surface">
      <div className="group relative cursor-pointer" onClick={toggle}>
        <video
          ref={vid}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          className="aspect-video w-full object-cover"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) {
              setProgress(v.currentTime / v.duration);
              setTime(v.currentTime);
            }
          }}
          onLoadedMetadata={(e) => setTotal(e.currentTarget.duration || 0)}
        />
        <span
          aria-hidden
          className={`absolute inset-0 flex items-center justify-center bg-dx-ink/10 transition-opacity duration-300 ${
            playing ? "opacity-0" : "opacity-100"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dx-ink/80 text-white backdrop-blur-sm">
            <Play className="ml-0.5 h-5 w-5" aria-hidden />
          </span>
        </span>
        <span className="dx-label absolute bottom-3 right-3 rounded-full bg-dx-ink/70 px-2.5 py-1 !text-[9px] text-white backdrop-blur-sm">
          {duration}
        </span>
      </div>
      <div className="flex items-center gap-3 border-b border-dx-line px-4 py-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? `Pause ${title}` : `Play ${title}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dx-line text-dx-fg transition-colors hover:border-dx-line-strong"
        >
          {playing ? <Pause className="h-3.5 w-3.5" aria-hidden /> : <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden />}
        </button>
        <div
          ref={track}
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          onPointerDown={onTrackPointer}
          onPointerMove={onTrackMove}
          className="relative flex h-4 flex-1 cursor-pointer items-center"
        >
          <span className="h-1 w-full rounded-full bg-dx-fg/15" aria-hidden />
          <span
            aria-hidden
            className="absolute left-0 h-1 rounded-full bg-dx-fg"
            style={{ width: `${progress * 100}%` }}
          />
          <span
            aria-hidden
            className="absolute h-2.5 w-2.5 rounded-full bg-dx-fg"
            style={{ left: `calc(${progress * 100}% - 5px)` }}
          />
        </div>
        <span className="dx-label shrink-0 !text-[9px] tabular-nums text-dx-mute">
          {fmtTime(time)} / {fmtTime(total)}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-base font-medium tracking-tight md:text-lg">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-dx-mute">{caption}</p>
        {notes.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2">
            {notes.map((n) => (
              <li key={n} className="flex items-start gap-2">
                <ChevronRight className="mt-1 h-3 w-3 shrink-0 text-dx-accent" aria-hidden />
                <span className="text-xs leading-relaxed text-dx-mute">{n}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ── PillarTabs — the showcase, playable ─────────────────────────────
 * The product's own pattern rebuilt: pill tabs swap full-color slides,
 * each with its headline, body and drifting asset chips — the reader
 * explores the pillars exactly the way a player would. */

const PILLAR_SPOTS = [
  { top: "12%", left: "6%" },
  { top: "8%", right: "9%" },
  { bottom: "20%", left: "8%" },
  { bottom: "10%", right: "7%" },
  { top: "42%", right: "3%" },
  { bottom: "38%", left: "3%" },
] as const;

function PillarTabs({ tabs }: { tabs: PillarTab[] }) {
  const [active, setActive] = useState(0);
  const tab = tabs[active];
  return (
    <div>
      <div
        role="tablist"
        aria-label="Product pillars"
        className="mb-4 flex flex-wrap gap-2"
      >
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`rounded-full border px-4 py-2 dx-label !text-[10px] transition-colors ${
              i === active
                ? "border-dx-fg bg-dx-fg text-white"
                : "border-dx-line text-dx-mute hover:border-dx-line-strong hover:text-dx-fg"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        key={active}
        className="pillar-slide dx-round relative min-h-[440px] overflow-hidden border border-dx-line md:min-h-[480px]"
        style={{ backgroundColor: tab.color, color: tab.ink }}
      >
        {tab.chips.map((c, i) => {
          const spot = PILLAR_SPOTS[i % PILLAR_SPOTS.length];
          return (
            <span
              key={c.label + i}
              aria-hidden
              className="pillar-chip absolute rounded-full border px-4 py-2 dx-label !text-[10px]"
              style={{
                ...spot,
                color: tab.ink,
                borderColor: "currentColor",
                opacity: 0.55,
                rotate: `${c.rotate}deg`,
                animationDuration: `${c.drift}s`,
                animationDelay: `${i * 0.7}s`,
              }}
            >
              {c.label}
            </span>
          );
        })}
        <div className="relative z-[2] flex min-h-[440px] flex-col justify-end p-7 md:min-h-[480px] md:p-12">
          <h3
            className="dx-display text-4xl font-normal uppercase leading-[0.95] tracking-[-0.02em] md:text-6xl"
            style={{ color: tab.ink }}
          >
            {tab.headline}
          </h3>
          <p
            className="mt-5 max-w-md text-sm leading-relaxed md:text-base"
            style={{ color: tab.ink, opacity: 0.78 }}
          >
            {tab.body}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-dx-mute">
        The shipped pattern, rebuilt live — switch pillars to see the
        color-coded sections the site swaps between.
      </p>
    </div>
  );
}

/* ── ResponsiveDuo — the responsive proof ────────────────────────────
 * The same screen rendered at two viewports, side by side, switchable
 * by the reader: every layout translated, nothing hand-waved. */

function ResponsiveDuo({
  spec,
}: {
  spec: {
    frames: { label: string; width: number }[];
    screens: { src: string; alt: string; label: string; note?: string; width?: number; height?: number }[];
  };
}) {
  const [pick, setPick] = useState(0);
  const screen = spec.screens[pick];
  const f0 = spec.frames[0] ?? { label: "Mobile", width: 390 };
  const f1 = spec.frames[1] ?? { label: "Tablet", width: 700 };
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Screens">
        {spec.screens.map((s, i) => (
          <button
            key={s.label}
            role="tab"
            aria-selected={i === pick}
            onClick={() => setPick(i)}
            className={`rounded-full border px-4 py-2 dx-label !text-[10px] transition-colors ${
              i === pick
                ? "border-dx-fg bg-dx-fg text-white"
                : "border-dx-line text-dx-mute hover:border-dx-line-strong hover:text-dx-fg"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-dx-mute">{screen.note ?? screen.label}</p>
      <div className="mt-6 grid grid-cols-2 gap-4 md:gap-6">
        {[f0, f1].map((f) => (
          <div key={f.label} className="min-w-0">
            <div
              className="dx-round mx-auto w-full overflow-hidden border border-dx-line bg-dx-surface"
              style={{ maxWidth: f.width }}
            >
              <div
                className="flex h-7 items-center justify-center gap-1.5 border-b border-dx-line/60"
                aria-hidden
              >
                <span className="h-1 w-1 rounded-full bg-dx-fg/25" />
                <span className="h-1 w-6 rounded-full bg-dx-fg/15" />
                <span className="h-1 w-1 rounded-full bg-dx-fg/25" />
              </div>
              <MediaFrame
                src={screen.src}
                alt={screen.alt}
                width={screen.width ?? 804}
                height={screen.height ?? 1748}
                sizes="(min-width: 768px) 40vw, 46vw"
                className="rounded-none border-0"
              />
            </div>
            <p className="dx-label mt-3 text-center !text-[9px] text-dx-mute">
              {f.width}px — {f.label}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-dx-mute">
        One layout system, two live viewports — switch screens above and
        read the same UI at both widths.
      </p>
    </div>
  );
}

/** Base TOC; UX-case sections inject when their data exists. */
function buildSections(project: CaseStudyData) {
  const sections: { id: string; label: string }[] = [
    { id: "overview", label: "Overview" },
  ];
  if (project.screens?.length)
    sections.push({ id: "screens", label: "Screens & UI" });
  if (project.videos?.items.length)
    sections.push({ id: "videos", label: "Showcases" });
  if (project.pillars?.tabs.length)
    sections.push({ id: "pillars", label: "Pillars" });
  if (project.responsive?.screens.length)
    sections.push({ id: "responsive", label: "Responsive" });
  sections.push(
    { id: "problem", label: "The problem" },
    { id: "research", label: project.sectionLabels?.research ?? "Research" },
  );
  if (project.codebases?.items.length)
    sections.push({ id: "codebases", label: "The codebases" });
  if (project.beforeAfter?.pairs.length)
    sections.push({ id: "beforeafter", label: "Before / after" });
  if (project.heuristics?.rows.length)
    sections.push({ id: "heuristics", label: "Heuristic eval" });
  if (project.wcag?.cards.length)
    sections.push({ id: "wcag", label: "Accessibility" });
  if (project.psychology?.cards.length)
    sections.push({ id: "psychology", label: "UX psychology" });
  if (project.personas?.cast.length)
    sections.push({ id: "personas", label: "Personas & stories" });
  sections.push({ id: "strategy", label: "Strategy" });
  if (project.process?.phases.length)
    sections.push({ id: "process", label: "The process" });
  if (project.wireframes?.frames.length)
    sections.push({ id: "wireframes", label: "Wireframes" });
  if (project.flows?.length)
    sections.push({ id: "flows", label: "UX flows" });
  if (project.liveDemo)
    sections.push({ id: "live", label: "Try it live" });
  if (project.testing)
    sections.push({ id: "testing", label: "Testing & analytics" });
  if (project.analytics?.charts.length)
    sections.push({ id: "analytics", label: "Analytics" });
  if (project.iterations?.versions.length)
    sections.push({ id: "iterations", label: "Design iterations" });
  sections.push(
    { id: "system", label: project.sectionLabels?.system ?? "System & AI" },
  );
  if (project.designLanguage)
    sections.push({ id: "language", label: "Design language" });
  if (project.motion?.items.length)
    sections.push({ id: "motion", label: "Motion system" });
  sections.push({ id: "engineering", label: "Engineering" });
  if (project.teardowns?.blocks.length)
    sections.push({ id: "teardown", label: "Teardown" });
  sections.push(
    { id: "outcomes", label: "Outcomes" },
    { id: "tradeoffs", label: "Trade-offs" },
  );
  return sections;
}

/** Acronyms that keep their caps through the title-caser. */
const ACRONYMS = new Set(["ux", "ui", "ai", "qa", "ar", "vr"]);

/** First letter uppercase, rest lowercase — per word, acronyms preserved
 *  ("strategy" → "Strategy", "ux" → "UX", "design system" → "Design
 *  System", "front-end" → "Front-End"). */
function titleCase(value: string): string {
  return value.replace(/[A-Za-z][A-Za-z0-9'’]*/g, (word) => {
    const lower = word.toLowerCase();
    if (ACRONYMS.has(lower)) return lower.toUpperCase();
    return word.charAt(0).toUpperCase() + lower.slice(1);
  });
}

function useScrollSpy(ids: string[]) {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-30% 0px -55% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  return (
    <div className="dx-round overflow-hidden border border-dx-line bg-dx-surface">
      <div className="flex items-center justify-between border-b border-dx-line px-5 py-3">
        <span className="dx-label !text-[10px] text-dx-mute">{lang}</span>
        <span className="flex gap-1.5" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-dx-fg/20" />
          <span className="h-2 w-2 rounded-full bg-dx-fg/35" />
          <span className="h-2 w-2 rounded-full bg-dx-fg/55" />
        </span>
      </div>
      <pre className="overflow-x-auto p-5 text-[13px] leading-relaxed">
        <code className="font-tech">
          {code.split("\n").map((line, i) => (
            <span key={i} className="grid grid-cols-[2rem_1fr]">
              <span className="select-none text-right text-dx-mute/50">{i + 1}</span>
              <span className={line.trimStart().startsWith("//") || line.trimStart().startsWith("#") ? "text-dx-mute" : "text-dx-dim"}>
                {line || " "}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/* ── Lo-fi wireframe kit ──────────────────────────────────────────
   Abstract gray geometry that reads as UI at any fidelity: dashed
   placeholders, filled CTAs, tiny annotations riding underneath. */

const wfBox = "border border-dashed border-dx-fg/30 bg-dx-fg/[0.03]";
const wfLabel =
  "dx-label mt-1.5 block !text-[8px] leading-tight text-dx-mute/70";

function WireBlock({ kind, label }: { kind: WireBlockKind; label?: string }) {
  switch (kind) {
    case "status":
      return (
        <div className="flex items-center justify-between" aria-hidden>
          <span className="h-1 w-5 rounded-full bg-dx-fg/25" />
          <span className="flex gap-1">
            <span className="h-1 w-1.5 rounded-full bg-dx-fg/25" />
            <span className="h-1 w-1.5 rounded-full bg-dx-fg/25" />
          </span>
        </div>
      );
    case "title":
      return (
        <div>
          <div className="h-4 w-2/3 rounded bg-dx-fg/20" aria-hidden />
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "search":
      return (
        <div
          className={`flex h-8 items-center gap-2 rounded-full px-3 ${wfBox}`}
          aria-hidden
        >
          <span className="h-2.5 w-2.5 rounded-full border border-dx-fg/40" />
          <span className="h-1.5 w-1/3 rounded bg-dx-fg/15" />
        </div>
      );
    case "segment":
      return (
        <div>
          <div className="flex gap-1.5" aria-hidden>
            <span className="h-7 flex-[1.2] rounded-lg bg-dx-fg/70" />
            <span className="h-7 flex-1 rounded-lg bg-dx-fg/15" />
            <span className="h-7 flex-1 rounded-lg bg-dx-fg/15" />
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "card":
      return (
        <div>
          <div
            className={`flex h-20 flex-col justify-between rounded-xl p-2.5 ${wfBox}`}
            aria-hidden
          >
            <span className="h-2 w-1/2 rounded bg-dx-fg/15" />
            <span className="flex items-end justify-between">
              <span className="h-6 w-6 rounded-lg bg-dx-fg/15" />
              <span className="h-1 w-1/3 rounded bg-dx-fg/15" />
            </span>
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "hero":
      return (
        <div
          className={`flex h-14 items-center justify-center rounded-lg ${wfBox}`}
        >
          {label && (
            <span className="dx-label !text-[10px] text-dx-dim">{label}</span>
          )}
        </div>
      );
    case "rows":
      return (
        <div>
          <div className="flex flex-col gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="flex h-8 items-center gap-2 rounded-lg border border-dx-fg/20 px-2"
              >
                <span className="h-2 w-2 rounded-full bg-dx-fg/20" />
                <span className="h-1.5 flex-1 rounded bg-dx-fg/15" />
                <span className="h-1 w-1 rotate-45 border-r border-b border-dx-fg/40" style={{ borderWidth: "1.5px" }} />
              </span>
            ))}
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "list":
      return (
        <div>
          <div className="flex flex-col gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="flex h-9 items-center gap-2.5 rounded-lg border border-dx-fg/20 px-2"
              >
                <span className="h-6 w-6 shrink-0 rounded-full bg-dx-fg/15" />
                <span className="flex flex-1 flex-col gap-1">
                  <span className="h-1.5 w-2/3 rounded bg-dx-fg/20" />
                  <span className="h-1 w-1/2 rounded bg-dx-fg/10" />
                </span>
                <span className="h-1 w-1 rotate-45 border-r border-b border-dx-fg/40" style={{ borderWidth: "1.5px" }} />
              </span>
            ))}
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "input":
      return (
        <div
          className={`flex h-10 items-center justify-center rounded-xl ${wfBox}`}
        >
          {label && (
            <span className="dx-label !text-[9px] text-dx-mute/80">{label}</span>
          )}
        </div>
      );
    case "textarea":
      return (
        <div className={`flex h-16 items-start p-2 rounded-xl ${wfBox}`}>
          {label && (
            <span className="dx-label !text-[9px] text-dx-mute/80">{label}</span>
          )}
        </div>
      );
    case "cta":
      return (
        <div className="flex h-10 items-center justify-center rounded-full bg-dx-fg shadow-[0_1px_2px_rgb(10_10_12/0.12)]">
          {label && (
            <span className="dx-label !text-[10px] text-white">{label}</span>
          )}
        </div>
      );
    case "tabbar":
      return (
        <div>
          <div className="flex items-center justify-between pt-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="flex flex-col items-center gap-1">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    i === 2 ? "bg-dx-fg/70" : "bg-dx-fg/25"
                  }`}
                />
                <span
                  className={`h-0.5 w-4 rounded ${
                    i === 2 ? "bg-dx-fg/50" : "bg-dx-fg/15"
                  }`}
                />
              </span>
            ))}
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "bubbles":
      return (
        <div>
          <div className="flex flex-col gap-1.5" aria-hidden>
            <span className="h-7 w-3/5 rounded-2xl rounded-bl-md bg-dx-fg/10" />
            <span className="h-7 w-2/5 self-end rounded-2xl rounded-br-md bg-dx-fg/25" />
            <span className="flex h-5 w-1/4 items-center justify-center gap-1 rounded-full bg-dx-fg/10">
              <span className="h-1 w-1 rounded-full bg-dx-fg/40" />
              <span className="h-1 w-1 rounded-full bg-dx-fg/40" />
              <span className="h-1 w-1 rounded-full bg-dx-fg/40" />
            </span>
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "empty":
      return (
        <div className="flex flex-col items-center gap-2 py-3" aria-hidden>
          <span className="h-10 w-10 rounded-full border border-dashed border-dx-fg/35" />
          <span className="h-1.5 w-2/3 rounded bg-dx-fg/15" />
          <span className="h-1.5 w-1/2 rounded bg-dx-fg/10" />
        </div>
      );
    case "balance":
      return (
        <div>
          <div className="flex items-end gap-2" aria-hidden>
            <span className="h-2 w-4 rounded bg-dx-fg/20" />
            <span className="h-7 w-24 max-w-full rounded bg-dx-fg/20" />
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
    case "avatar-row":
      return (
        <div>
          <div className="flex items-center gap-2.5" aria-hidden>
            <span className="h-9 w-9 shrink-0 rounded-full bg-dx-fg/15" />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="h-1.5 w-1/2 rounded bg-dx-fg/20" />
              <span className="h-1 w-1/3 rounded bg-dx-fg/10" />
            </span>
          </div>
          {label && <span className={wfLabel}>{label}</span>}
        </div>
      );
  }
}

/** The attention legend shared by every heat map. */
function HeatLegend() {
  return (
    <div className="flex items-center gap-3" aria-hidden>
      <span className="dx-label !text-[9px] text-dx-mute">Low</span>
      <span className="h-1.5 w-28 rounded-full bg-gradient-to-r from-sky-300 via-amber-400 to-red-600" />
      <span className="dx-label !text-[9px] text-dx-mute">High attention</span>
    </div>
  );
}

/* ── Device wireframe shells ─────────────────────────────────────
   The same lo-fi kit, dressed per viewport: a phone chrome for mobile
   frames, a tablet shell, a browser bar for desktop — so a frame reads
   as the device it was designed for, at every breakpoint of the page. */

function DeviceShell({
  device,
  children,
}: {
  device: WireDevice;
  children: ReactNode;
}) {
  if (device === "desktop") {
    return (
      <div className="dx-round overflow-hidden border border-dx-line bg-white shadow-[0_1px_2px_rgb(10_10_12/0.04)]">
        {/* browser chrome */}
        <div className="flex items-center gap-2.5 border-b border-dx-line/70 bg-dx-fg/[0.02] px-3 py-2" aria-hidden>
          <span className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-dx-fg/25" />
            <span className="h-1.5 w-1.5 rounded-full bg-dx-fg/35" />
            <span className="h-1.5 w-1.5 rounded-full bg-dx-fg/45" />
          </span>
          <span className="h-3.5 flex-1 rounded-full border border-dx-fg/15 px-2 pt-[3px]">
            <span className="dx-label block !text-[6px] leading-none text-dx-mute/70">https://</span>
          </span>
        </div>
        <div className="flex flex-col gap-2.5 p-3.5">{children}</div>
      </div>
    );
  }
  if (device === "tablet") {
    return (
      <div className="dx-round overflow-hidden border border-dx-line bg-white shadow-[0_1px_2px_rgb(10_10_12/0.04)]">
        {/* tablet chrome — camera dot + status row */}
        <div className="flex items-center justify-center gap-2 border-b border-dx-line/70 py-2" aria-hidden>
          <span className="h-1 w-1 rounded-full bg-dx-fg/30" />
          <span className="h-1 w-10 rounded-full bg-dx-fg/15" />
        </div>
        <div className="flex flex-col gap-2.5 p-4">{children}</div>
      </div>
    );
  }
  /* mobile — the default: status bar + home indicator */
  return (
    <div className="dx-round overflow-hidden border border-dx-line bg-white shadow-[0_1px_2px_rgb(10_10_12/0.04)]">
      <div className="flex items-center justify-between px-3 pt-2" aria-hidden>
        <span className="dx-label !text-[6px] text-dx-mute/60">9:41</span>
        <span className="h-1 w-8 rounded-full bg-dx-fg/25" />
        <span className="flex items-end gap-[2px]">
          <span className="h-1.5 w-[3px] rounded-[1px] bg-dx-fg/35" />
          <span className="h-2 w-[3px] rounded-[1px] bg-dx-fg/35" />
          <span className="h-2.5 w-[3px] rounded-[1px] bg-dx-fg/35" />
        </span>
      </div>
      <div className="flex flex-col gap-2.5 p-3.5">{children}</div>
      <div className="flex justify-center pb-2 pt-1" aria-hidden>
        <span className="h-[3px] w-9 rounded-full bg-dx-fg/25" />
      </div>
    </div>
  );
}

/** The label chip for a wireframe's device. */
function DeviceChip({ device }: { device: WireDevice }) {
  const label = device === "desktop" ? "Desktop" : device === "tablet" ? "Tablet" : "Mobile";
  return (
    <span className="dx-label rounded-full border border-dx-line px-2 py-0.5 !text-[8px] text-dx-mute">
      {label}
    </span>
  );
}

/* ── The audited-codebase cards ─────────────────────────────────── */

function CodebasesSection({ project }: { project: CaseStudyData }) {
  const data = project.codebases!;
  return (
    <section id="codebases" aria-label="The codebases" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "codebases")} — The Codebases</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {data.items.map((c, i) => (
          <WindowReveal key={c.name} {...WIN_CARD} corner={i % 2 ? "right" : "left"} delay={i * 0.07} className="h-full">
            <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
              <p className="dx-label mb-1 !text-[9px] text-dx-accent">{c.stack}</p>
              <h3 className="text-lg font-medium tracking-tight">{c.name}</h3>
              <p className="dx-label mt-1 !text-[9px] text-dx-mute">{c.host}</p>
              <p className="mt-3 text-sm leading-relaxed text-dx-mute">{c.detail}</p>
              <ul className="mt-4 flex flex-col gap-2 border-t border-dx-line pt-4">
                {c.costs.map((cost) => (
                  <li key={cost} className="flex items-baseline gap-2.5 text-[13px] leading-relaxed text-dx-dim">
                    <span className="text-red-500" aria-hidden>✗</span>
                    {cost}
                  </li>
                ))}
              </ul>
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── Before / after pairs ───────────────────────────────────────── */

function BeforeAfterSection({ project }: { project: CaseStudyData }) {
  const data = project.beforeAfter!;
  return (
    <section id="beforeafter" aria-label="Before and after" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "beforeafter")} — Before / After</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 flex flex-col gap-8">
        {data.pairs.map((pair, i) => (
          <WindowReveal key={pair.title} {...WIN_CARD} corner={i % 2 ? "right" : "left"} delay={i * 0.05}>
            <div className="dx-round border border-dx-line bg-dx-surface p-6 md:p-8">
              <h3 className="dx-display-tight mb-6 text-xl font-normal md:text-2xl">{pair.title}</h3>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
                <div className="rounded-xl border border-red-500/25 bg-red-500/[0.03] p-5">
                  <p className="dx-label mb-3 flex items-center gap-2 !text-[9px] text-red-600">
                    <span aria-hidden>✗</span> {pair.beforeLabel}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {pair.before.map((b) => (
                      <li key={b} className="flex items-baseline gap-2.5 text-[13px] leading-relaxed text-dx-dim">
                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-red-500/60" aria-hidden />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-emerald-600/25 bg-emerald-500/[0.03] p-5">
                  <p className="dx-label mb-3 flex items-center gap-2 !text-[9px] text-emerald-700">
                    <span aria-hidden>✓</span> {pair.afterLabel}
                  </p>
                  <ul className="flex flex-col gap-2.5">
                    {pair.after.map((a) => (
                      <li key={a} className="flex items-baseline gap-2.5 text-[13px] leading-relaxed text-dx-dim">
                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-emerald-600/70" aria-hidden />
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── Heuristic evaluation — scores as paired bars ───────────────── */

function HeuristicsSection({ project }: { project: CaseStudyData }) {
  const data = project.heuristics!;
  return (
    <section id="heuristics" aria-label="Heuristic evaluation" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "heuristics")} — Heuristic Evaluation</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 flex flex-col gap-3">
        {data.rows.map((row, i) => (
          <WindowReveal key={row.name} {...WIN_CARD} delay={i * 0.04}>
            <div className="dx-round border border-dx-line bg-dx-surface p-5 md:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
                <div className="md:col-span-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[15px] font-medium leading-snug tracking-tight">
                      <span className="dx-label mr-2 !text-[9px] text-dx-mute">{String(i + 1).padStart(2, "0")}</span>
                      {row.name}
                    </h3>
                    <span className="dx-label shrink-0 !text-[10px] text-dx-fg">
                      {row.legacy} → {row.redesign}
                    </span>
                  </div>
                  {/* the score bars — legacy gray, redesign accent */}
                  <div className="mt-3 flex flex-col gap-1.5" aria-hidden>
                    <div className="flex items-center gap-2">
                      <span className="dx-label w-11 !text-[8px] text-dx-mute">Legacy</span>
                      <span className="flex h-1.5 flex-1 gap-[3px]">
                        {[0, 1, 2, 3].map((n) => (
                          <span key={n} className={`h-full flex-1 rounded-full ${n < row.legacy ? "bg-dx-fg/30" : "bg-dx-fg/10"}`} />
                        ))}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="dx-label w-11 !text-[8px] text-dx-mute">Redesign</span>
                      <span className="flex h-1.5 flex-1 gap-[3px]">
                        {[0, 1, 2, 3].map((n) => (
                          <span key={n} className={`h-full flex-1 rounded-full ${n < row.redesign ? "bg-dx-accent" : "bg-dx-fg/10"}`} />
                        ))}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-[13px] leading-relaxed text-dx-mute md:col-span-7">
                  {row.justification}
                </p>
              </div>
            </div>
          </WindowReveal>
        ))}
      </div>
      {data.source && (
        <p className="mt-5 text-xs text-dx-mute">{data.source}</p>
      )}
    </section>
  );
}

/* ── WCAG audit cards ───────────────────────────────────────────── */

function WcagSection({ project }: { project: CaseStudyData }) {
  const data = project.wcag!;
  return (
    <section id="wcag" aria-label="Accessibility audit" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "wcag")} — Accessibility Audit</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {data.cards.map((card, i) => (
          <WindowReveal key={card.title} {...WIN_CARD} corner={i % 2 ? "right" : "left"} delay={i * 0.06} className="h-full">
            <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-6">
              <h3 className="text-base font-medium tracking-tight md:text-lg">{card.title}</h3>
              <div className="mt-4 flex flex-col gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-red-500" aria-hidden>✗</span>
                  <p className="text-[13px] leading-relaxed text-dx-mute">{card.legacyIssue}</p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-emerald-600" aria-hidden>✓</span>
                  <p className="text-[13px] leading-relaxed text-dx-dim">{card.redesignFix}</p>
                </div>
              </div>
              {card.snippet && (
                <div className="mt-auto pt-5">
                  <CodeBlock lang={card.snippet.lang} code={card.snippet.code} />
                </div>
              )}
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── UX psychology cards ────────────────────────────────────────── */

function PsychologySection({ project }: { project: CaseStudyData }) {
  const data = project.psychology!;
  return (
    <section id="psychology" aria-label="UX psychology principles" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "psychology")} — UX Psychology</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.cards.map((card, i) => (
          <WindowReveal key={card.name} {...WIN_CARD} corner={i % 2 ? "right" : "left"} delay={(i % 3) * 0.06} className="h-full">
            <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
              <h3 className="dx-display-tight text-xl font-normal">{card.name}</h3>
              <p className="mt-2 text-[13px] italic leading-relaxed text-dx-mute">{card.definition}</p>
              <p className="mt-4 border-t border-dx-line pt-4 text-[13px] leading-relaxed text-dx-dim">
                {card.application}
              </p>
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── End-to-end process phases ──────────────────────────────────── */

function ProcessSection({ project }: { project: CaseStudyData }) {
  const data = project.process!;
  return (
    <section id="process" aria-label="The end-to-end process" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "process")} — The Process</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.phases.map((phase, i) => (
          <WindowReveal key={phase.name} {...WIN_CARD} delay={(i % 4) * 0.06} className="h-full">
            <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="dx-display text-3xl font-normal text-dx-fg/25">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-1.5 w-1.5 rounded-full bg-dx-accent" aria-hidden />
              </div>
              <h3 className="text-base font-medium tracking-tight">{phase.name}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-dx-mute">{phase.summary}</p>
              {phase.deliverables.length > 0 && (
                <ul className="mt-4 flex flex-col gap-1.5 border-t border-dx-line pt-3.5">
                  {phase.deliverables.map((d) => (
                    <li key={d} className="flex items-baseline gap-2 text-xs leading-relaxed text-dx-dim">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-dx-fg/40" aria-hidden />
                      {d}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── Microinteraction / motion cards ───────────────────────────── */

function MotionSection({ project }: { project: CaseStudyData }) {
  const data = project.motion!;
  return (
    <section id="motion" aria-label="Microinteraction and animation system" className="scroll-mt-28">
      <p className="dx-label mb-6 text-dx-accent">{secNoSafe(project, "motion")} — Motion System</p>
      <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">{data.narrative}</p>
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        {data.items.map((item, i) => (
          <WindowReveal key={item.name} {...WIN_CARD} corner={i % 2 ? "right" : "left"} delay={(i % 2) * 0.06} className="h-full">
            <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-base font-medium tracking-tight md:text-lg">{item.name}</h3>
                <span className="dx-label rounded-full bg-dx-raised px-2.5 py-1 !text-[9px] text-dx-dim">
                  {item.timing}
                </span>
              </div>
              <p className="mt-2.5 text-[13px] leading-relaxed text-dx-mute">{item.detail}</p>
              {item.surfaces.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.surfaces.map((s) => (
                    <span key={s} className="rounded-full border border-dx-line px-2.5 py-0.5 text-[10px] text-dx-mute">
                      {s}
                    </span>
                  ))}
                </div>
              )}
              <div className="mt-auto pt-5">
                <CodeBlock lang="css" code={item.code} />
              </div>
            </div>
          </WindowReveal>
        ))}
      </div>
    </section>
  );
}

/* ── ROI table ──────────────────────────────────────────────────── */

function RoiTable({ project }: { project: CaseStudyData }) {
  const data = project.roi!;
  return (
    <div className="mt-12">
      <WindowReveal {...WIN_CARD}>
        <div className="dx-round overflow-hidden border border-dx-line bg-dx-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-dx-line bg-dx-fg/[0.02]">
                  <th className="dx-label px-5 py-3.5 !text-[9px] text-dx-mute">Metric</th>
                  <th className="dx-label px-5 py-3.5 !text-[9px] text-dx-mute">Current</th>
                  <th className="dx-label px-5 py-3.5 !text-[9px] text-dx-mute">Redesign</th>
                  <th className="dx-label px-5 py-3.5 !text-[9px] text-dx-mute">Delta</th>
                  <th className="dx-label px-5 py-3.5 !text-right !text-[9px] text-dx-mute">Annualised</th>
                </tr>
              </thead>
              <tbody>
                {data.rows.map((row) => (
                  <tr key={row.metric} className="border-b border-dx-line/60 last:border-0">
                    <td className="px-5 py-3.5 font-medium text-dx-fg">{row.metric}</td>
                    <td className="px-5 py-3.5 text-dx-mute">{row.current}</td>
                    <td className="px-5 py-3.5 text-dx-fg">{row.redesign}</td>
                    <td className="px-5 py-3.5 font-medium text-emerald-700">{row.delta}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-dx-fg">{row.annualised}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-dx-fg/30 bg-dx-fg/[0.03]">
                  <td className="px-5 py-4 font-medium text-dx-fg" colSpan={4}>
                    {data.total.label}
                  </td>
                  <td className="dx-display px-5 py-4 text-right text-xl">{data.total.value}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </WindowReveal>
      {data.note && <p className="mt-4 text-xs leading-relaxed text-dx-mute">{data.note}</p>}
    </div>
  );
}

/** Section number helper usable from the sub-section components. */
function secNoSafe(project: CaseStudyData, id: string) {
  const secs = buildSections(project);
  const idx = secs.findIndex((s) => s.id === id);
  return `0${idx + 1}`;
}

export function CaseStudyView({ project }: { project: CaseStudyData }) {
  const { navigate } = useRouter();
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const sections = useMemo(() => buildSections(project), [project]);
  const sectionIds = useMemo(() => sections.map((s) => s.id), [sections]);
  const active = useScrollSpy(sectionIds);
  const next = getNextProject(project.slug);

  /* Images render FIRST: the moment a case opens, every one of its
   * srcs is handed to the browser in parallel — covers, screens, legacy
   * captures, heat maps, iterations — so the media arrives while the
   * reader is still on the headline, and the skeletons (MediaFrame) are
   * a bridge rather than a wait. */
  useEffect(() => {
    const srcs = [
      project.cover,
      ...(project.screens?.map((s) => s.src) ?? []),
      ...(project.problem.legacy?.map((l) => l.src) ?? []),
      ...(project.testing?.heatmaps.map((h) => h.src) ?? []),
      ...(project.iterations?.versions.map((v) => v.src) ?? []),
      project.breakImage?.src ?? "",
    ].filter(Boolean);
    for (const src of srcs) {
      // window.Image — the DOM constructor, not the next/image import
      // this file shadows at module scope.
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    }
    // The next case's cover rides along — the footer teaser is one
    // scroll away and should never flash a skeleton.
    const nx = new window.Image();
    nx.decoding = "async";
    nx.src = next.cover;
  }, [project, next.cover]);

  /** "01"-style index for a section id, from the computed TOC. */
  const secNo = (id: string) =>
    `0${sections.findIndex((s) => s.id === id) + 1}`;
  const secLabel = (id: string) =>
    sections.find((s) => s.id === id)?.label ?? "";

  const jump = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -90, duration: 1.1 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <article className="pb-0">
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="dx-pad pt-32 md:pt-44">
        <AnimatedContent distance={24} duration={0.7} threshold={0.2}>
          <Link
            to="/work"
            className="dx-label inline-flex items-center gap-2 rounded-full border border-dx-line-strong bg-white px-4 py-2 !text-[10px] text-dx-fg shadow-[0_1px_2px_rgb(10_10_12/0.05)] transition-colors hover:border-dx-fg/50 hover:text-dx-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> All work
          </Link>
        </AnimatedContent>

        {/* The tag row — full width: the case tag on the left, the
            live-preview pill on the RIGHT end (under the menu button,
            the viewport's right edge) on the tag's own axis. This row
            reads at every breakpoint — the pill never wraps below. */}
        <div className="mt-8 flex items-center justify-between gap-x-8 gap-y-4">
          <AnimatedContent distance={24} duration={0.7} delay={0.08} threshold={0.2}>
            <span className="dx-label inline-block rounded-full border border-dx-line-strong bg-white px-3.5 py-1.5 !text-[10px] text-dx-fg shadow-[0_1px_2px_rgb(10_10_12/0.05)]">
              {project.category} — {project.client}
            </span>
          </AnimatedContent>
          {project.liveUrl ? (
            <AnimatedContent distance={24} duration={0.7} delay={0.16} threshold={0.2}>
              <a
                href={project.liveUrl.href}
                target="_blank"
                rel="noopener noreferrer"
                className="dx-label group inline-flex items-center gap-2 rounded-full border border-dx-line-strong bg-white px-3.5 py-1.5 !text-[10px] text-dx-fg shadow-[0_1px_2px_rgb(10_10_12/0.05)] transition-colors hover:border-dx-fg/50 hover:text-dx-accent"
                aria-label={`See the live preview of ${project.title} — opens in a new tab`}
              >
                See preview
                <ExternalLink
                  className="h-3 w-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </a>
            </AnimatedContent>
          ) : (
            <span aria-hidden className="hidden md:inline-block md:w-1" />
          )}
        </div>

        {/* The title block and the tagline ride different parallax
            planes into the page. */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-x-12 gap-y-8">
          <ParallaxLayer className="max-w-4xl" range={26}>
            <SplitWords
              as="h1"
              text={project.title}
              className="dx-display text-[13vw] font-normal leading-[0.9] tracking-[-0.02em] sm:text-7xl md:text-8xl"
            />
          </ParallaxLayer>
          <AnimatedContent distance={32} duration={0.85} delay={0.2} threshold={0.2}>
            <p className="max-w-sm pt-2 text-base leading-relaxed text-dx-dim md:text-lg">
              {project.tagline}
            </p>
          </AnimatedContent>
        </div>

        {/* Meta grid — each cell rises in turn (the stagger carries the
            grid's own rhythm; cells keep their hairline grid layout). */}
        <AnimatedContent
          distance={34}
          duration={0.8}
          delay={0.1}
          stagger={0.06}
          threshold={0.2}
          className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line sm:grid-cols-3 lg:grid-cols-5"
        >
          {(
            [
              ["Client", project.client],
              ["Year", project.year],
              ["Industry", titleCase(project.industry)],
              ["Duration", titleCase(project.duration)],
              [
                "Disciplines",
                <TagRow
                  key="tags"
                  items={project.disciplines.map(titleCase)}
                  casing="normal"
                />,
              ],
            ] as [string, React.ReactNode][]
          ).map(([k, v]) => (
            <div key={k} className="bg-dx-surface p-5">
              <dt className="dx-label mb-2 !text-[11px] text-dx-mute">{k}</dt>
              <dd className="text-base font-medium tracking-tight text-dx-fg">{v}</dd>
            </div>
          ))}
        </AnimatedContent>
      </header>

      {/* Cover — one window rising open from the bottom edge into the
          full frame. A video cover (the living preview) plays muted and
          looped; an image cover holds still with its parallax drift. */}
      <div className="dx-pad mt-12">
        <WindowReveal {...WIN_IMAGE}>
          {project.coverVideo ? (
            <div className="dx-round relative h-[52vh] w-full overflow-hidden border border-dx-line md:h-[68vh]">
              <video
                src={project.coverVideo.src}
                poster={project.coverVideo.poster}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={project.coverAlt}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <span className="dx-label absolute bottom-3 right-3 rounded-full bg-dx-ink/70 px-2.5 py-1 !text-[9px] text-white backdrop-blur-sm">
                Live preview
              </span>
            </div>
          ) : (
            <ParallaxImage
              src={project.cover}
              alt={project.coverAlt}
              priority
              className="dx-round h-[52vh] w-full border border-dx-line md:h-[68vh]"
              sizes="(min-width: 1024px) 90vw, 100vw"
            />
          )}
        </WindowReveal>
      </div>

      {/* ── Body ───────────────────────────────────────────
          The reading sheet — a full-width white panel rising over the
          dotted canvas (the reference capture's white document sheet):
          the sticky TOC and all eight sections live on it. */}
      <div className="case-sheet">
      <div className="dx-pad grid grid-cols-1 gap-14 py-20 md:py-28 lg:grid-cols-12">
        {/* Sticky TOC */}
        <nav className="hidden lg:col-span-3 lg:block" aria-label="Case study sections">
          <div className="sticky top-28">
            <p className="dx-label mb-5 !text-[10px] text-dx-mute">Contents</p>
            <ul className="flex flex-col">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <button
                    onClick={() => jump(s.id)}
                    className={`group flex w-full items-baseline gap-3 border-l py-2.5 pl-4 text-left text-sm transition-all duration-300 ${
                      active === s.id
                        ? "border-dx-accent text-dx-fg"
                        : "border-dx-line text-dx-mute hover:border-dx-line-strong hover:text-dx-fg"
                    }`}
                  >
                    <span className="dx-label !text-[9px] text-dx-mute/70">
                      0{i + 1}
                    </span>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Content */}
        <div className="flex min-w-0 flex-col gap-24 lg:col-span-9 lg:col-start-4 md:gap-32">
          {/* Overview */}
          <section id="overview" aria-label="Overview" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("overview")} — Overview</p>
              {project.overview.map((p, i) => (
                <p
                  key={i}
                  className={`max-w-3xl leading-relaxed ${
                    i === 0
                      ? "dx-display-tight mb-6 text-2xl font-normal text-dx-fg md:text-3xl"
                      : "text-base text-dx-mute md:text-lg"
                  }`}
                >
                  {p}
                </p>
              ))}
            {/* The UX surfaces — website / web app / mobile app, when the
                case carries a multi-surface use case. */}
            {project.surfaces && (
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
                {project.surfaces.map((s, i) => (
                  <WindowReveal
                    key={s.kind}
                    {...WIN_CARD}
                    corner={i % 2 ? "right" : "left"}
                    delay={i * 0.06}
                    className="h-full"
                  >
                    <div className="dx-round h-full border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
                      <p className="dx-label mb-3 !text-[9px] text-dx-accent">
                        {s.kind}
                      </p>
                      <h3 className="mb-2 text-base font-medium tracking-tight md:text-lg">
                        {s.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-dx-mute">{s.detail}</p>
                    </div>
                  </WindowReveal>
                ))}
              </div>
            )}
          </section>

          {/* Screens & UI — the production screen gallery (full-fidelity,
              no parallax: every pixel of the shipped UI readable), closed
              by the atmospheric break image. Portrait tiles, wide desktop
              captures and ultra-wide panoramas each get the slot that
              fits their aspect — on phone, tablet and desktop alike. */}
          {project.screens && (
            <section id="screens" aria-label="Screens and UI direction" className="scroll-mt-28">
                <p className="dx-label mb-6 text-dx-accent">
                  {secNo("screens")} — Screens &amp; UI
                </p>
                {project.screensNarrative && (
                  <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                    {project.screensNarrative}
                  </p>
                )}
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {project.screens.map((s, i) => {
                  const lay = screenLayout(s);
                  return (
                    <WindowReveal
                      key={s.src}
                      {...WIN_IMAGE}
                      delay={(i % 4) * 0.07}
                      className={lay.span || undefined}
                    >
                      <figure className="flex h-full flex-col">
                        <MediaFrame
                          src={s.src}
                          alt={s.alt}
                          width={s.width ?? 804}
                          height={s.height ?? 1748}
                          sizes={lay.sizes}
                        />
                        <figcaption className="mt-3 text-xs leading-relaxed text-dx-mute">
                          {s.caption}
                        </figcaption>
                      </figure>
                    </WindowReveal>
                  );
                })}
              </div>
              {project.breakImage && (
                <WindowReveal {...WIN_IMAGE} delay={0.1} className="mt-10">
                  <ParallaxImage
                    src={project.breakImage.src}
                    alt={project.breakImage.alt}
                    className="dx-round h-[46vh] w-full border border-dx-line md:h-[62vh]"
                    sizes="(min-width: 1024px) 66vw, 100vw"
                  />
                </WindowReveal>
              )}
            </section>
          )}

          {/* Showcases — the living screenshots: playable, scrubbable
              captures of the shipped experience. */}
          {project.videos && (
            <section id="videos" aria-label="Video showcases" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("videos")} — Showcases
              </p>
              {project.videos.narrative && (
                <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                  {project.videos.narrative}
                </p>
              )}
              <div className="mt-10 grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
                {project.videos.items.map((v, i) => (
                  <WindowReveal key={v.src} {...WIN_IMAGE} delay={(i % 2) * 0.08} className="h-full">
                    <ShowcasePlayer
                      src={v.src}
                      poster={v.poster}
                      title={v.title}
                      caption={v.caption}
                      notes={v.notes}
                      duration={v.duration}
                    />
                  </WindowReveal>
                ))}
              </div>
            </section>
          )}

          {/* Pillars — the product's own showcase pattern, rebuilt as a
              playable element in the case. */}
          {project.pillars && (
            <section id="pillars" aria-label="Product pillars" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("pillars")} — Pillars
              </p>
              {project.pillars.narrative && (
                <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                  {project.pillars.narrative}
                </p>
              )}
              <div className="mt-10">
                <WindowReveal {...WIN_CARD}>
                  <PillarTabs tabs={project.pillars.tabs} />
                </WindowReveal>
              </div>
            </section>
          )}

          {/* Responsive — the same screen at two viewports, side by
              side, switchable: the responsive proof, live. */}
          {project.responsive && (
            <section id="responsive" aria-label="Responsive views" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("responsive")} — Responsive
              </p>
              {project.responsive.narrative && (
                <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                  {project.responsive.narrative}
                </p>
              )}
              <div className="mt-10">
                <WindowReveal {...WIN_IMAGE}>
                  <ResponsiveDuo spec={project.responsive} />
                </WindowReveal>
              </div>
            </section>
          )}

          {/* Problem — the narrative and pain cards, then the legacy
              "before" gallery when the case carries it. */}
          <section id="problem" aria-label="The problem" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("problem")} — The Problem</p>
              <p className="dx-display-tight mb-10 max-w-3xl text-2xl font-normal leading-snug md:text-3xl">
                {project.problem.narrative}
              </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {project.problem.painPoints.map((pp, i) => (
                <WindowReveal
                  key={pp.title}
                  {...WIN_CARD}
                  corner={i % 2 ? "right" : "left"}
                  delay={i * 0.06}
                  className="h-full"
                >
                  <div className="dx-round h-full border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
                    <p className="dx-label mb-3 !text-[9px] text-dx-mute">P0{i + 1}</p>
                    <h3 className="mb-2 text-base font-medium tracking-tight md:text-lg">
                      {pp.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-dx-mute">{pp.detail}</p>
                  </div>
                </WindowReveal>
              ))}
            </div>
            {/* The legacy system — the "before" captures, each explained
                in its caption: what agents were living in, and why it had
                to go. */}
            {project.problem.legacy?.length ? (
              <div className="mt-12">
                  <p className="dx-label mb-6 !text-[9px] text-dx-mute">
                    The legacy system — the &ldquo;before&rdquo;
                  </p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                  {project.problem.legacy.map((l, i) => {
                    const lay = legacyLayout(l);
                    return (
                      <WindowReveal
                        key={l.src}
                        {...WIN_IMAGE}
                        delay={i * 0.08}
                        className={lay.span || undefined}
                      >
                        <figure className="flex h-full flex-col">
                          <MediaFrame
                            src={l.src}
                            alt={l.alt}
                            width={l.width ?? 804}
                            height={l.height ?? 1748}
                            sizes={lay.sizes}
                          />
                          <figcaption className="mt-3 text-xs leading-relaxed text-dx-mute">
                            {l.caption}
                          </figcaption>
                        </figure>
                      </WindowReveal>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>

          {/* The audited codebases — the three front doors, carded. */}
          {project.codebases?.items.length ? <CodebasesSection project={project} /> : null}

          {/* Research */}
          <section id="research" aria-label="Research" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("research")} — Research</p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.research.narrative}
              </p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {project.research.insights.map((ins, i) => (
                <WindowReveal
                  key={ins.label}
                  {...WIN_CARD}
                  corner={i % 2 ? "right" : "left"}
                  delay={i * 0.07}
                  className="h-full"
                >
                  <div className="dx-round h-full border border-dx-line bg-white p-6 shadow-[0_1px_2px_rgb(10_10_12/0.04)]">
                    <p className="dx-display text-4xl font-normal md:text-5xl">{ins.value}</p>
                    <p className="mt-3 text-sm leading-relaxed text-dx-mute">{ins.label}</p>
                  </div>
                </WindowReveal>
              ))}
            </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {project.research.methods.map((m) => (
                  <span
                    key={m}
                    className="rounded-full border border-dx-line px-3.5 py-1.5 dx-label !text-[9px] text-dx-dim"
                  >
                    {m}
                  </span>
                ))}
              </div>
          </section>

          {/* Before / after — the legacy failures against the redesign's
              fixes, paired and point for point. */}
          {project.beforeAfter?.pairs.length ? <BeforeAfterSection project={project} /> : null}

          {/* Heuristic evaluation — legacy vs redesign, scored. */}
          {project.heuristics?.rows.length ? <HeuristicsSection project={project} /> : null}

          {/* Accessibility audit — issue, fix, and the code that ships it. */}
          {project.wcag?.cards.length ? <WcagSection project={project} /> : null}

          {/* UX psychology — the principles behind the decisions. */}
          {project.psychology?.cards.length ? <PsychologySection project={project} /> : null}

          {/* Personas & user stories — the researched cast: who the
              design serves, what they carry into the product, and the
              story the flows were written against. */}
          {project.personas && (
            <section id="personas" aria-label="Personas and user stories" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("personas")} — Personas &amp; Stories
              </p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.personas.narrative}
              </p>
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                {project.personas.cast.map((c, i) => (
                  <WindowReveal
                    key={c.name}
                    {...WIN_CARD}
                    corner={i % 2 ? "right" : "left"}
                    delay={i * 0.07}
                    className="h-full"
                  >
                    <div className="dx-round flex h-full flex-col border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
                      <p className="dx-label mb-3 !text-[9px] text-dx-accent">
                        {c.archetype}
                      </p>
                      <h3 className="mb-1 text-lg font-medium tracking-tight">
                        {c.name}
                      </h3>
                      <p className="mb-5 text-sm leading-relaxed text-dx-mute">
                        {c.intro}
                      </p>
                      <div className="mb-4">
                        <p className="dx-label mb-2 !text-[9px] text-dx-mute">Goals</p>
                        <ul className="flex flex-col gap-1.5">
                          {c.goals.map((g) => (
                            <li
                              key={g}
                              className="flex items-baseline gap-2 text-sm leading-relaxed text-dx-dim"
                            >
                              <span
                                className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-dx-accent"
                                aria-hidden
                              />
                              {g}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mb-5">
                        <p className="dx-label mb-2 !text-[9px] text-dx-mute">
                          Frustrations
                        </p>
                        <ul className="flex flex-col gap-1.5">
                          {c.frustrations.map((f) => (
                            <li
                              key={f}
                              className="flex items-baseline gap-2 text-sm leading-relaxed text-dx-dim"
                            >
                              <span
                                className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-dx-fg/40"
                                aria-hidden
                              />
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="mb-5 rounded-lg border border-dx-line bg-white p-4">
                        <p className="dx-label mb-2 !text-[9px] text-dx-accent">
                          User story
                        </p>
                        <p className="text-sm leading-relaxed text-dx-fg">
                          {c.story}
                        </p>
                      </div>
                      <figure className="mt-auto border-l-2 border-dx-fg/40 pl-4">
                        <blockquote className="text-sm italic leading-relaxed text-dx-mute">
                          “{c.quote}”
                        </blockquote>
                      </figure>
                    </div>
                  </WindowReveal>
                ))}
              </div>
            </section>
          )}

          {/* Strategy */}
          <section id="strategy" aria-label="Strategy" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("strategy")} — Strategy</p>
              <p className="dx-display-tight mb-10 max-w-3xl text-2xl font-normal leading-snug md:text-3xl">
                {project.strategy.narrative}
              </p>
            <div className="flex flex-col">
              {project.strategy.moves.map((m, i) => (
                  <div key={m.title} className="grid grid-cols-1 gap-3 border-t border-dx-line py-7 last:border-b md:grid-cols-12 md:gap-8">
                    <h3 className="dx-display-tight text-xl font-normal md:col-span-4 md:text-2xl">
                      {m.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-dx-mute md:col-span-8 md:text-base">
                      {m.detail}
                    </p>
                  </div>
              ))}
            </div>
          </section>

          {/* The end-to-end UX process — phases and their deliverables. */}
          {project.process?.phases.length ? <ProcessSection project={project} /> : null}

          {/* Wireframes — the lo-fi kit dressed per device: mobile frames
              wear the phone chrome, tablet frames the tablet shell, desktop
              frames the browser bar. Each frame renders at its own natural
              width inside the pack, so a desktop frame spans wider and a
              mobile frame keeps its tall aspect — the variation reads. */}
          {project.wireframes && (
            <section id="wireframes" aria-label="Wireframes" className="scroll-mt-28">
                <p className="dx-label mb-6 text-dx-accent">
                  {secNo("wireframes")} — Wireframes
                </p>
                {project.wireframes.narrative && (
                  <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                    {project.wireframes.narrative}
                  </p>
                )}
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5 lg:grid-cols-6">
                {project.wireframes.frames.map((f, i) => {
                  const device: WireDevice = f.device ?? "mobile";
                  /* Desktop frames read wide — they span double; tablet
                   * frames sit between; mobile keeps the quarter slot. */
                  const span =
                    device === "desktop"
                      ? "col-span-2 md:col-span-4"
                      : device === "tablet"
                        ? "col-span-2 md:col-span-2"
                        : "";
                  return (
                    <WindowReveal
                      key={f.title}
                      {...WIN_CARD}
                      corner={i % 2 ? "right" : "left"}
                      delay={(i % 6) * 0.05}
                      className={`h-full ${span}`}
                    >
                      <figure className="flex h-full flex-col">
                        <div className="flex items-center justify-between border-b border-dx-line/70 px-3 py-2">
                          <span className="dx-label !text-[8px] text-dx-mute">
                            W0{i + 1}
                          </span>
                          <DeviceChip device={device} />
                        </div>
                        <div className="mt-3 flex-1">
                          <DeviceShell device={device}>
                            {f.blocks.map((b, bi) => (
                              <WireBlock key={bi} kind={b.kind} label={b.label} />
                            ))}
                          </DeviceShell>
                        </div>
                        <figcaption className="mt-3 text-xs leading-relaxed text-dx-mute">
                          <span className="dx-label !text-[9px] text-dx-fg">
                            {f.title}.{" "}
                          </span>
                          {f.caption}
                        </figcaption>
                      </figure>
                    </WindowReveal>
                  );
                })}
              </div>
            </section>
          )}

          {/* UX flows — wireframed journeys rendered as numbered steps. */}
          {project.flows && (
            <section id="flows" aria-label="UX flows" className="scroll-mt-28">
                <p className="dx-label mb-6 text-dx-accent">
                  {secNo("flows")} — UX Flows
                </p>
                {project.flowsNarrative && (
                  <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                    {project.flowsNarrative}
                  </p>
                )}
              <div className="mt-10 flex flex-col">
                {project.flows.map((f, fi) => (
                    <div key={f.title} className="grid grid-cols-1 gap-4 border-t border-dx-line py-7 last:border-b md:grid-cols-12 md:gap-8">
                      <div className="md:col-span-4">
                        <p className="dx-label mb-2 !text-[9px] text-dx-mute">
                          F0{fi + 1}
                        </p>
                        <h3 className="dx-display-tight text-xl font-normal md:text-2xl">
                          {f.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-dx-mute">
                          {f.detail}
                        </p>
                      </div>
                      <ol className="flex flex-col gap-3 md:col-span-8">
                        {f.steps.map((step, si) => (
                          <li
                            key={si}
                            className="flex items-baseline gap-4 border-b border-dx-line/60 pb-3 last:border-0 last:pb-0"
                          >
                            <span className="dx-label !text-[9px] text-dx-accent">
                              0{si + 1}
                            </span>
                            <span className="text-sm leading-relaxed text-dx-dim md:text-base">
                              {step}
                            </span>
                          </li>
                        ))}
                      </ol>
                    </div>
                ))}
              </div>
            </section>
          )}

          {/* Try it live — the shipped build's components, rebuilt
              playable inside the case, with the session recorder logging
              every interaction in real time. */}
          {project.liveDemo && (
            <section id="live" aria-label="Try it live" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("live")} — Try It Live</p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.liveDemo.narrative}
              </p>
              <div className="mt-10">
                <WindowReveal {...WIN_CARD}>
                  <CapitecLiveDemo />
                </WindowReveal>
              </div>
            </section>
          )}
          {/* Testing & heat maps — moderated sessions distilled into
              attention maps over the production screens, closed by the
              findings drawn as graphs. */}
          {project.testing && (
            <section id="testing" aria-label="Testing and analytics" className="scroll-mt-28">
                <p className="dx-label mb-6 text-dx-accent">
                  {secNo("testing")} — Testing &amp; Analytics
                </p>
                <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                  {project.testing.narrative}
                </p>
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {project.testing.findings.map((f, i) => (
                  <WindowReveal
                    key={f.label}
                    {...WIN_CARD}
                    corner={i % 2 ? "right" : "left"}
                    delay={i * 0.07}
                    className="h-full"
                  >
                    <div className="dx-round h-full border border-dx-line bg-white p-6 shadow-[0_1px_2px_rgb(10_10_12/0.04)]">
                      <p className="dx-display text-4xl font-normal md:text-5xl">{f.value}</p>
                      <p className="mt-3 text-sm leading-relaxed text-dx-mute">{f.label}</p>
                    </div>
                  </WindowReveal>
                ))}
              </div>
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  {project.testing.methods.map((m) => (
                    <span
                      key={m}
                      className="rounded-full border border-dx-line px-3.5 py-1.5 dx-label !text-[9px] text-dx-dim"
                    >
                      {m}
                    </span>
                  ))}
                  <span className="ml-1">
                    <HeatLegend />
                  </span>
                </div>
              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
                {project.testing.heatmaps.map((m, i) => (
                  <WindowReveal
                    key={m.src}
                    {...WIN_IMAGE}
                    corner={i % 2 ? "right" : "left"}
                    delay={(i % 4) * 0.06}
                  >
                    <figure className="flex h-full flex-col">
                      <MediaFrame
                        src={m.src}
                        alt={m.alt}
                        width={880}
                        height={1906}
                        sizes="(min-width: 768px) 22vw, 46vw"
                      >
                        {m.zones.map((z, zi) => (
                          <span
                            key={zi}
                            aria-hidden
                            className="pointer-events-none absolute rounded-full mix-blend-screen"
                            style={{
                              left: `${z.x}%`,
                              top: `${z.y}%`,
                              width: `${z.r * 2}%`,
                              aspectRatio: "1",
                              transform: "translate(-50%, -50%)",
                              filter: "blur(0.4em)",
                              background: `radial-gradient(circle, rgba(255,23,68,${(0.8 * z.heat).toFixed(2)}) 0%, rgba(255,109,0,${(0.55 * z.heat).toFixed(2)}) 40%, rgba(255,214,10,${(0.3 * z.heat).toFixed(2)}) 65%, rgba(56,229,255,${(0.12 * z.heat).toFixed(2)}) 85%, transparent 100%)`,
                            }}
                          />
                        ))}
                      </MediaFrame>
                      <figcaption className="mt-3 text-xs leading-relaxed text-dx-mute">
                        {m.caption}
                      </figcaption>
                    </figure>
                  </WindowReveal>
                ))}
              </div>
              {/* Findings as graphs — the analytics layer over the
                  moderated sessions. */}
              {project.testing.charts?.length ? (
                <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                  {project.testing.charts.map((spec, i) => (
                    <WindowReveal key={spec.title} {...WIN_CARD} delay={(i % 2) * 0.07} className="h-full">
                      <AnalyticsChart spec={spec} />
                    </WindowReveal>
                  ))}
                </div>
              ) : null}
            </section>
          )}

          {/* Analytics — the product's own numbers, drawn. */}
          {project.analytics?.charts.length ? (
            <section id="analytics" aria-label="Analytics" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("analytics")} — Analytics</p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.analytics.narrative}
              </p>
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
                {project.analytics.charts.map((spec, i) => (
                  <WindowReveal key={spec.title} {...WIN_CARD} delay={(i % 2) * 0.07} className="h-full">
                    <AnalyticsChart spec={spec} />
                  </WindowReveal>
                ))}
              </div>
            </section>
          ) : null}

          {/* Design iterations — one screen, mild passes, honest verdicts. */}
          {project.iterations && (
            <section id="iterations" aria-label="Design iterations" className="scroll-mt-28">
                <p className="dx-label mb-6 text-dx-accent">
                  {secNo("iterations")} — Design Iterations
                </p>
                {project.iterations.narrative && (
                  <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                    {project.iterations.narrative}
                  </p>
                )}
              <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
                {project.iterations.versions.map((v, i) => (
                  <WindowReveal
                    key={v.src}
                    {...WIN_IMAGE}
                    corner={i % 2 ? "right" : "left"}
                    delay={i * 0.06}
                  >
                    <figure className="flex h-full flex-col">
                      <MediaFrame
                        src={v.src}
                        alt={v.alt}
                        width={430}
                        height={1017}
                        sizes="(min-width: 768px) 30vw, 92vw"
                      >
                        <span className="dx-label absolute left-3 top-3 z-[3] rounded-full bg-dx-ink/85 px-2.5 py-1 !text-[9px] text-white backdrop-blur-sm">
                          {v.label}
                        </span>
                      </MediaFrame>
                      <figcaption className="mt-3 text-xs leading-relaxed text-dx-mute">
                        <span className="dx-label !text-[9px] text-dx-accent">
                          {v.verdict}.{" "}
                        </span>
                        {v.caption}
                      </figcaption>
                    </figure>
                  </WindowReveal>
                ))}
              </div>
            </section>
          )}

          {/* System & AI */}
          <section id="system" aria-label="System and AI decisions" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("system")} — {project.sectionLabels?.system ?? "System & AI"}
              </p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.system.narrative}
              </p>
            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
              {project.system.decisions.map((d, i) => (
                <WindowReveal
                  key={d.title}
                  {...WIN_CARD}
                  corner={i % 2 ? "right" : "left"}
                  delay={i * 0.06}
                  className="h-full"
                >
                  <div className="dx-round h-full border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-line-strong">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="dx-label !text-[9px] text-dx-mute">
                        D0{i + 1}
                      </p>
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-dx-fg/60"
                        aria-hidden
                      />
                    </div>
                    <h3 className="mb-2 text-base font-medium tracking-tight md:text-lg">
                      {d.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-dx-mute">{d.detail}</p>
                  </div>
                </WindowReveal>
              ))}
            </div>
              <div className="mt-8 flex flex-wrap gap-2">
                {project.system.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-dx-raised px-3.5 py-1.5 dx-label !text-[9px] text-dx-dim"
                  >
                    {s}
                  </span>
                ))}
              </div>
          </section>

          {/* Design language — the palette, the type, the components
              that make the product read as one voice. */}
          {project.designLanguage && (
            <section id="language" aria-label="Design language" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("language")} — Design Language
              </p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.designLanguage.narrative}
              </p>
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {project.designLanguage.palette.map((p, i) => (
                  <WindowReveal key={p.name} {...WIN_CARD} delay={(i % 6) * 0.04} className="h-full">
                    <div className="dx-round h-full overflow-hidden border border-dx-line bg-dx-surface">
                      <div className="h-20" style={{ backgroundColor: p.hex }} aria-hidden />
                      <div className="p-3">
                        <p className="dx-label !text-[9px] text-dx-fg">{p.name}</p>
                        <p className="dx-label !text-[9px] text-dx-mute">{p.hex}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-dx-mute">{p.use}</p>
                      </div>
                    </div>
                  </WindowReveal>
                ))}
              </div>
              <div className="mt-10 flex flex-col">
                {project.designLanguage.type.map((t) => (
                  <div key={t.name} className="grid grid-cols-1 gap-3 border-t border-dx-line py-6 md:grid-cols-12 md:gap-8">
                    <div className="md:col-span-4">
                      <h3 className="dx-display-tight text-xl font-normal md:text-2xl">{t.name}</h3>
                      <span className="dx-label mt-1 block !text-[9px] text-dx-accent">{t.role}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-dx-mute md:col-span-8 md:text-base">
                      {t.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.designLanguage.components.map((c, i) => (
                  <WindowReveal key={c.name} {...WIN_CARD} delay={(i % 2) * 0.05} className="h-full">
                    <div className="dx-round h-full border border-dx-line bg-dx-surface p-4">
                      <p className="dx-label !text-[9px] text-dx-fg">{c.name}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-dx-mute">{c.detail}</p>
                    </div>
                  </WindowReveal>
                ))}
              </div>
            </section>
          )}

          {/* Motion system — the microinteraction specs: timing, easing,
              what each cue communicates, and the CSS that ships it. */}
          {project.motion?.items.length ? <MotionSection project={project} /> : null}

          {/* Engineering */}
          <section id="engineering" aria-label="Engineering" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("engineering")} — Engineering</p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.engineering.narrative}
              </p>
            <div className="mt-10 flex flex-col gap-4">
              {project.engineering.highlights.map((h, i) => (
                  <div key={h.title} className="grid grid-cols-1 gap-2 border-l-2 border-dx-fg/50 py-1 pl-6 md:grid-cols-12 md:gap-6">
                    <h3 className="text-base font-medium tracking-tight md:col-span-4 md:text-lg">
                      {h.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-dx-mute md:col-span-8">
                      {h.detail}
                    </p>
                  </div>
              ))}
            </div>
            <WindowReveal {...WIN_CARD} delay={0.1} className="mt-10">
              <CodeBlock lang={project.engineering.snippet.lang} code={project.engineering.snippet.code} />
            </WindowReveal>
            {/* The phased rollout — the plan that never shows a customer a
                white screen. */}
            {project.rollout?.phases.length ? (
              <div className="mt-12">
                <p className="dx-label mb-6 !text-[9px] text-dx-mute">
                  The phased rollout
                </p>
                <div className="flex flex-col">
                  {project.rollout.phases.map((phase, i) => (
                    <WindowReveal key={phase.title} {...WIN_CARD} delay={i * 0.06}>
                      <div className="grid grid-cols-1 gap-2 border-l-2 border-dx-accent/60 py-5 pl-6 md:grid-cols-12 md:gap-6">
                        <div className="md:col-span-4">
                          <h3 className="text-base font-medium tracking-tight md:text-lg">{phase.title}</h3>
                          <p className="dx-label mt-1 !text-[9px] text-dx-mute">{phase.window}</p>
                        </div>
                        <p className="text-sm leading-relaxed text-dx-mute md:col-span-8">{phase.detail}</p>
                      </div>
                    </WindowReveal>
                  ))}
                </div>
              </div>
            ) : null}
          </section>

          {/* Teardown — how the interactions were actually built: the
              intent, the pattern, the code. */}
          {project.teardowns && (
            <section id="teardown" aria-label="Code teardown" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">
                {secNo("teardown")} — Teardown
              </p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.teardowns.narrative}
              </p>
              <div className="mt-10 flex flex-col gap-12">
                {project.teardowns.blocks.map((b) => (
                  <div key={b.title}>
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="dx-display-tight text-2xl font-normal md:text-3xl">
                        {b.title}
                      </h3>
                      <span className="flex flex-wrap gap-1.5">
                        {b.tech.map((t) => (
                          <span
                            key={t}
                            className="rounded-full bg-dx-raised px-3 py-1 dx-label !text-[9px] text-dx-dim"
                          >
                            {t}
                          </span>
                        ))}
                      </span>
                    </div>
                    <p className="mt-3 max-w-3xl text-sm leading-relaxed text-dx-mute md:text-base">
                      {b.intent}
                    </p>
                    <WindowReveal {...WIN_CARD} className="mt-6">
                      <CodeBlock lang={b.snippet.lang} code={b.snippet.code} />
                    </WindowReveal>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Outcomes */}
          <section id="outcomes" aria-label="Outcomes" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("outcomes")} — Outcomes</p>
              <p className="max-w-3xl text-base leading-relaxed text-dx-dim md:text-lg">
                {project.outcomes.narrative}
              </p>
            <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-dx-line bg-dx-line sm:grid-cols-2">
              {project.outcomes.metrics.map((m, i) => (
                <WindowReveal
                  key={m.label}
                  {...WIN_CARD}
                  corner={i % 2 ? "right" : "left"}
                  delay={i * 0.06}
                  className="h-full"
                >
                  <div className="flex h-full flex-col justify-between gap-4 bg-dx-surface p-7">
                    <p className="dx-display text-4xl font-normal text-dx-fg md:text-5xl">
                      {m.value}
                    </p>
                    <p className="text-sm leading-relaxed text-dx-mute">{m.label}</p>
                  </div>
                </WindowReveal>
              ))}
            </div>
            {/* The ROI model — every tracked metric, rand-denominated. */}
            {project.roi ? <RoiTable project={project} /> : null}
              <figure className="mt-12 border-l-2 border-dx-fg/50 pl-8">
                <blockquote className="dx-display-tight max-w-2xl text-xl font-normal leading-snug md:text-2xl">
                  “{project.quote.text}”
                </blockquote>
                <figcaption className="dx-label mt-5 !text-[10px] text-dx-mute">
                  {project.quote.name} — {project.quote.role}
                </figcaption>
              </figure>
          </section>

          {/* Trade-offs */}
          <section id="tradeoffs" aria-label="Trade-offs" className="scroll-mt-28">
              <p className="dx-label mb-6 text-dx-accent">{secNo("tradeoffs")} — Trade-offs</p>
              <p className="dx-display-tight mb-10 max-w-3xl text-2xl font-normal leading-snug md:text-3xl">
                Every design decision has a cost. Here&apos;s what I weighed.
              </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {project.tradeoffs.map((t, i) => (
                <WindowReveal
                  key={t.title}
                  {...WIN_CARD}
                  corner={i % 2 ? "right" : "left"}
                  delay={i * 0.07}
                  className="h-full"
                >
                  <div className="dx-round h-full border border-dx-line bg-white p-6 shadow-[0_1px_2px_rgb(10_10_12/0.04)] md:p-7">
                    <h3 className="dx-display-tight mb-3 text-xl font-normal">{t.title}</h3>
                    <p className="text-sm leading-relaxed text-dx-mute md:text-base">{t.detail}</p>
                  </div>
                </WindowReveal>
              ))}
            </div>
          </section>
        </div>
      </div>
      </div>

      {/* ── Next project ─────────────────────────────────── */}
      <div className="border-t border-dx-line mt-0 md:mt-0">
        <button
          onClick={() => navigate(`/work/${next.slug}`)}
          data-cursor="view"
          data-cursor-label="Next case"
          className="group relative block w-full overflow-hidden text-left"
          aria-label={`Next case study: ${next.title}`}
        >
          <ParallaxImage
            src={next.cover}
            alt={next.coverAlt}
            className="absolute inset-0 h-full w-full opacity-25 transition-opacity duration-700 group-hover:opacity-45"
            sizes="100vw"
          />
          <AnimatedContent
            distance={38}
            duration={0.9}
            stagger={0.1}
            threshold={0.25}
            className="dx-pad relative z-10 flex flex-wrap items-center justify-between gap-6 py-20 md:py-28"
          >
            <div>
              <p className="dx-label mb-4 text-dx-accent">Next case study</p>
              <p className="dx-display text-[13vw] font-normal leading-[0.9] tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-3 sm:text-7xl md:text-8xl">
                {next.title}
              </p>
              <p className="mt-4 max-w-md text-sm text-dx-mute md:text-base">{next.tagline}</p>
            </div>
            <span className="flex h-20 w-20 items-center justify-center rounded-full border border-dx-line-strong transition-all duration-500 group-hover:border-dx-accent group-hover:bg-dx-accent group-hover:text-dx-ink md:h-24 md:w-24">
              <ArrowRight className="h-8 w-8" aria-hidden />
            </span>
          </AnimatedContent>
        </button>
      </div>

      {/* CTA strip */}
      <div className="border-t border-dx-line bg-dx-surface">
        <AnimatedContent
          distance={32}
          duration={0.85}
          stagger={0.12}
          threshold={0.3}
          className="dx-pad flex flex-wrap items-center justify-between gap-6 py-12"
        >
          <p className="dx-display-tight max-w-md text-2xl font-normal md:text-3xl">
            Have a similar problem space?
          </p>
          <div className="flex flex-wrap gap-3">
            {project.liveUrl && (
              <a
                href={project.liveUrl.href}
                target="_blank"
                rel="noopener noreferrer"
                className="dx-label inline-flex items-center gap-2 rounded-full bg-dx-fg px-6 py-3 !text-[10px] text-white transition-colors hover:bg-dx-fg/85"
              >
                {project.liveUrl.label}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            )}
            <DXButton to="/contact">
              Start a project
            </DXButton>
            <DXButton to="/work" variant="outline">
              All work
            </DXButton>
          </div>
        </AnimatedContent>
      </div>
    </article>
  );
}
