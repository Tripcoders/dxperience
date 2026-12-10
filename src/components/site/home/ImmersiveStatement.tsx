"use client";

import { useEffect, useRef, useState } from "react";
import {
  Accessibility,
  BadgeCheck,
  BookOpen,
  Boxes,
  Brain,
  Braces,
  Brush,
  Container,
  Database,
  Figma,
  FileCode2,
  FilePen,
  FlaskConical,
  GitPullRequest,
  Github,
  KeyRound,
  ListChecks,
  MessageSquare,
  Send,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";

import GlassFolder, {
  type ArtPreset,
  type FolderFile,
} from "@/components/ui/glass-folder-cards";
import { PaperText } from "../core/paper/paper-text";
import { RevealPiece } from "../core/reveal-piece";
import { ParallaxLayer } from "../core/parallax-layer";
import "./workflow-folders.css";

/**
 * The creative ideas showcase — "Where creative ideas become immersive
 * experiences": the statement revealing on entry with the codrops line
 * rise (measured lines, expo, masks) and right-rail paragraphs fading in
 * behind it, followed by the workflow folders — five glass folders of real
 * work, research to shipping, that assemble themselves as they scroll in
 * and each open once on a guided tour so the files fan out from behind the
 * frosted panel. Hover to lean the glass, click to open, pick a file.
 */

type WorkflowCaption = {
  index: string;
  title: string;
  line: string;
  logos: LucideIcon[];
};

type WorkflowSpec = {
  label: string;
  meta: string;
  art: ArtPreset;
  seed: number;
  files: FolderFile[];
  caption: WorkflowCaption;
};

const FOLDERS: WorkflowSpec[] = [
  {
    label: "00 · research",
    meta: "ux · strategy",
    art: "glacier",
    seed: 7,
    files: [
      {
        name: "personas.md",
        meta: "12 personas",
        icon: BookOpen,
        code: ["# personas", "maya — power buyer", "tom — first-timer"],
      },
      { name: "journey.penpot", meta: "board · 3 flows", icon: Figma },
      {
        name: "interviews.md",
        meta: "9 sessions",
        icon: MessageSquare,
        code: ['p1 — "the cart feels slow"', "p4 — wants apple pay"],
      },
      { name: "heuristics.md", meta: "10 checks", icon: ListChecks },
    ],
    caption: {
      index: "00",
      title: "understand",
      line: "UX research, personas and journeys before a pixel moves.",
      logos: [Brain, BookOpen, ListChecks],
    },
  },
  {
    label: "01 · frontend",
    meta: "design + code",
    art: "aurora",
    seed: 3,
    files: [
      { name: "design-system.penpot", meta: "tokens · masters", icon: Figma },
      {
        name: "tokens.json",
        meta: "grid · type · color",
        icon: Braces,
        code: ['{ "radius": "18px" }', '"ease": "expo"'],
      },
      {
        name: "Hero.tsx",
        meta: "+142",
        icon: FileCode2,
        code: ["<AgentField />", "motion={spring}", "export default Hero"],
      },
      { name: "pay-sheet.tsx", meta: "+86", icon: FilePen },
      { name: "motion-spec.ts", meta: "exit curve", icon: Sparkles },
    ],
    caption: {
      index: "01",
      title: "frontend",
      line: "Figma to React — the design system, tokens and every screen.",
      logos: [Figma, FileCode2, Brush],
    },
  },
  {
    label: "02 · backend",
    meta: "auth + api",
    art: "ember",
    seed: 11,
    files: [
      {
        name: "auth.ts",
        meta: "sessions · oauth",
        icon: KeyRound,
        code: ["export const auth", "providers: [oauth]"],
      },
      { name: "api/checkout/route.ts", meta: "+31", icon: FileCode2 },
      { name: "schema.prisma", meta: "6 models", icon: Database },
      { name: "Dockerfile", meta: "multi-stage", icon: Container },
      { name: "docker-compose.yml", meta: "3 services", icon: Boxes },
    ],
    caption: {
      index: "02",
      title: "backend",
      line: "Auth, data and the API surface — containerized from day one.",
      logos: [KeyRound, Database, Container],
    },
  },
  {
    label: "03 · quality",
    meta: "tests + reviews",
    art: "verdant",
    seed: 5,
    files: [
      {
        name: "cart.spec.ts",
        meta: "e2e · 12 green",
        icon: FlaskConical,
        code: ["test('cart math')", "expect(total).toBe(42)"],
      },
      { name: "a11y.spec.ts", meta: "axe · clean", icon: Accessibility },
      { name: "review.md", meta: "code-rabbit", icon: GitPullRequest },
      { name: "coverage.json", meta: "94% · +2.1", icon: BadgeCheck },
    ],
    caption: {
      index: "03",
      title: "quality",
      line: "e2e suites, a11y sweeps and AI review on every single diff.",
      logos: [FlaskConical, BadgeCheck, GitPullRequest],
    },
  },
  {
    label: "04 · ship",
    meta: "github + docker",
    art: "dusk",
    seed: 9,
    files: [
      { name: "ci.yml", meta: "on: pull_request", icon: Github },
      { name: "deploy.yml", meta: "docker → fly", icon: Send },
      { name: "Dockerfile.prod", meta: "verified build", icon: Container },
      { name: "fly.toml", meta: "edge deploy", icon: Zap },
    ],
    caption: {
      index: "04",
      title: "ship",
      line: "GitHub Actions talks to Docker — merges land in production.",
      logos: [Github, Container, Zap],
    },
  },
];

/**
 * Folder width follows the viewport — 300px keeps the fixed-size folder
 * whole on a 320px screen. SSR-safe: renders at the 340 default first.
 */
function useFolderWidth(): number {
  const [vw, setVw] = useState(340);

  useEffect(() => {
    const read = () => setVw(window.innerWidth);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  return vw < 480 ? 300 : 340;
}

/**
 * One folder unit on the tour. The first time it scrolls into view it
 * opens itself — after its stagger, held long enough to read the files —
 * then closes and hands the folder back to the visitor, who is free to
 * click it open again.
 */
function WorkflowFolder({
  spec,
  index,
  width,
}: {
  spec: WorkflowSpec;
  index: number;
  width: number;
}) {
  const [open, setOpen] = useState(false);
  const unitRef = useRef<HTMLDivElement>(null);
  const touredRef = useRef(false);

  useEffect(() => {
    const el = unitRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let openTimer = 0;
    let closeTimer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        if (touredRef.current) return;
        touredRef.current = true;
        openTimer = window.setTimeout(() => {
          setOpen(true);
          closeTimer = window.setTimeout(() => setOpen(false), 3400);
        }, 300 + index * 140);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(openTimer);
      window.clearTimeout(closeTimer);
    };
  }, [index]);

  const { caption } = spec;

  return (
    <div className="wf-unit" ref={unitRef}>
      <GlassFolder
        label={spec.label}
        meta={spec.meta}
        tone="light"
        art={spec.art}
        seed={spec.seed}
        files={spec.files}
        action="none"
        labelPlacement="bottom-left"
        appear
        appearDelay={index * 140}
        width={width}
        open={open}
        onOpenChange={setOpen}
      />
      <RevealPiece
        className="wf-caption"
        effect="fade"
        delay={index * 0.1}
        duration={0.8}
      >
        <p className="wf-cap-index">{caption.index}</p>
        <h3 className="wf-cap-title">{caption.title}</h3>
        <p className="wf-cap-line">{caption.line}</p>
        <div className="wf-cap-logos" aria-hidden="true">
          {caption.logos.map((Logo, li) => (
            <Logo key={li} size={13} strokeWidth={1.75} />
          ))}
        </div>
      </RevealPiece>
    </div>
  );
}

export function ImmersiveStatement() {
  const folderWidth = useFolderWidth();

  /* The phone register — the full statement is a mouthful at mobile
     widths (one word per line, five lines tall), so small screens carry
     a short, catchy cut of it instead. Measured after mount (SSR keeps
     the long line on both sides of hydration); the key forces a clean
     re-measure of the line reveal when the swap lands. */
  const [short, setShort] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 812px)");
    const upd = () => setShort(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  return (
    <section className="goal section" aria-label="My goal">
      {/* The goal statement drifts on its own plane above the desk. */}
      <ParallaxLayer className="goal-context" range={32}>
        <PaperText
          as="h2"
          className="goal-title"
          duration={1.4}
          key={short ? "goal-short" : "goal-full"}
        >
          {short
            ? "Creative ideas, made immersive"
            : "Where creative ideas become immersive experiences"}
        </PaperText>
        <div className="goal-texts">
          <div className="goal-paras">
            <PaperText as="p" duration={1.4} delay={0.2}>
              I do not chase trends or ship work that looks like everyone
              else&apos;s. I build AI-native product experiences that reflect
              your brand, respect your users, and make people remember what
              they used.
            </PaperText>
            <PaperText as="p" duration={1.4} delay={0.3}>
              My process blends product strategy, design craft, and
              production engineering to build tailored digital journeys that
              feel original, polished, and built to convert.
            </PaperText>
          </div>
        </div>
      </ParallaxLayer>

      {/* The agentic workflow as five folders of real work — research,
          frontend, backend, quality, shipping — on a dotted desk. Each
          folder assembles itself as it scrolls in (staggered by its
          position), opens once on the tour so the files rise and fan out
          from behind the glass, then settles closed for the visitor to
          explore: hover to lean, click to open, pick a file. */}
      <div className="wf-wrap">
        <div className="wf-desk" aria-hidden="true" />
        <div className="wf-grid">
          {FOLDERS.map((spec, i) => (
            <WorkflowFolder
              key={spec.label}
              spec={spec}
              index={i}
              width={folderWidth}
            />
          ))}
        </div>
        <RevealPiece
          className="wf-hint"
          effect="fade"
          delay={0.5}
          duration={0.8}
        >
          hover to lean · click to open · pick a file
        </RevealPiece>
      </div>
    </section>
  );
}
