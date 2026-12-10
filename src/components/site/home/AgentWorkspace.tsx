"use client";

/**
 * AgentWorkspace — the constellation stage, as a live workflow.
 *
 * Right after the hero's 3D crew falls out of the expanding box, they
 * "land" here on the page canvas: the codebase card at the center, five
 * agent terminals arranged around it, the human director underneath —
 * connected by measured bezier links drawn as TWO STUBS each (one leaving
 * the agent, one arriving at the codebase — the middle of every curve
 * stays empty so nothing crosses the constellation's center). The links
 * draw as a cascade from the top of the stage down, carry each agent's
 * own hue, and their packets flow in alternating directions while the
 * agent works. The section auto-plays one build loop on scroll into
 * view, FAST (the whole story lands in ~15s so a scrolling visitor sees
 * it happen): the director briefs → Atlas parses and asks for plan
 * approval → the director approves → Pixel, Forge, Probe and Echo each
 * wake, stream their terminal logs, light their tools and fill their
 * progress bars → Atlas asks for the ship call → the director approves
 * → everything settles with a "Shipped" pill on the codebase.
 *
 * Every card is a small machine: a terminal window streaming real-looking
 * commands and results, tool chips that light up, a progress bar tied to
 * the log stream, and a per-agent colored border beam that spins while
 * the agent works. The human card runs the director's orchestration feed
 * with the real avatar — briefs sent, plans reviewed, ships approved.
 *
 * The choreography is a plain timeout timeline (built once per play,
 * every step a functional setState so replays are clean). It plays when
 * the section is ≥45% in view, and replays from the top if the section
 * fully exits the viewport and comes back. prefers-reduced-motion skips
 * straight to the final composed state.
 *
 * The header and the seven cards LAND with the ScrollReveal piece
 * (RevealPiece): each brightens out of blur and rises into place the
 * moment it scrolls into view, plays once, and then stays put — so a
 * loop replay re-runs the conversation around cards already in place.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { useReducedMotion } from "framer-motion";
import {
  BellRing,
  Bluetooth,
  Check,
  ChevronDown,
  Droplets,
  FileCode2,
  Frame,
  GitBranch,
  HelpCircle,
  Lock,
  PackageCheck,
  Pause,
  Plane,
  Sun,
  Volume2,
  Wifi,
  Zap,
} from "lucide-react";
import {
  AGENTS,
  HUMAN,
  HUMAN_TERM,
  type AgentId,
  type AgentSpec,
  type HumanFeedId,
  type HumanTermLine,
} from "@/content/agents";
import { AgentAvatar } from "@/components/site/core/agent-avatar";
import { RevealPiece } from "../core/reveal-piece";
import { AnimatedContent } from "../core/animated-content";
import { ParallaxLayer } from "../core/parallax-layer";
import { WindowReveal } from "@/components/ui/window-reveal";
import "@/components/site/core/agent-kit.css";
import { Noise } from "@/components/ui/noise";
import "./agent-workspace.css";
/* ------------------------------------------------------------
   The design source — the blockchain wireframe the agents pull from.
   Each extracted component lands as a code row, grown on round two.
   ------------------------------------------------------------ */

interface FileRow {
  path: string;
  /** [initial, grown] added lines. */
  add: [number, number];
  /** [initial, grown] removed lines. */
  del?: [number, number];
}

const FILES: FileRow[] = [
  { path: "wallet/Balance.tsx", add: [64, 96] },
  { path: "wallet/TxList.tsx", add: [38, 52] },
  { path: "contracts/StakePanel.sol", add: [122, 148] },
  { path: "hooks/useStaking.ts", add: [54, 68] },
  { path: "tests/stake.spec.ts", add: [47, 61] },
];

/** Per-agent sway of the connection curve (gentle, alternating). */
const BOW: Record<AgentId, number> = {
  atlas: 1,
  pixel: -1,
  echo: 0.5,
  forge: -1,
  probe: 1,
};

/* ------------------------------------------------------------
   Timeline state
   ------------------------------------------------------------ */

type Flags = Record<AgentId, boolean>;

const FLAGS_OFF: Flags = {
  atlas: false,
  pixel: false,
  forge: false,
  probe: false,
  echo: false,
};

const LOGS_OFF: Record<AgentId, number> = {
  atlas: 0,
  pixel: 0,
  forge: 0,
  probe: 0,
  echo: 0,
};

interface AwState {
  /** Agent is working — beam on, tools lit, line flowing, avatar live. */
  working: Flags;
  /** How many terminal lines each agent has streamed. */
  logs: Record<AgentId, number>;
  /** Atlas has asked for plan approval. */
  askPlan: boolean;
  /** The director approved the plan. */
  planApproved: boolean;
  /** The director's orchestration feed, in order. */
  feed: HumanFeedId[];
  /** File rows visible in the codebase card. */
  rows: number;
  /** Rows whose diff numbers have ticked up (round two). */
  grown: Record<number, boolean>;
  /** The ship-call pill is on stage. */
  askApprove: boolean;
  /** Approved (click or auto) — everything settles. */
  approved: boolean;
  /** The closing one-liner is in. */
  closing: boolean;
}
const freshState = (): AwState => ({
  working: { ...FLAGS_OFF },
  logs: { ...LOGS_OFF },
  askPlan: false,
  planApproved: false,
  feed: [],
  rows: 0,
  grown: {},
  askApprove: false,
  approved: false,
  closing: false,
});

/** The settled end state — also the reduced-motion render. */
const endState = (): AwState => ({
  working: { ...FLAGS_OFF },
  logs: {
    atlas: 5,
    pixel: 5,
    forge: 5,
    probe: 4,
    echo: 4,
  },
  askPlan: true,
  planApproved: true,
  feed: ["brief", "reviewing", "planOk", "install", "installOut", "backend", "backendOut", "shipCall"],
  rows: FILES.length,
  grown: { 0: true, 1: true, 2: true, 3: true, 4: true },
  askApprove: true,
  approved: true,
  closing: true,
});

/* Timeline beats (ms from play). IMMEDIATE and DENSE — the whole crew
   wakes within the first second of the section entering so a scrolling
   visitor sees every machine alive at once: all five agents stream
   concurrently, both approvals are quick beats, and the loop settles in
   ~8s. Once the loop has played the workspace stays ALIVE — the beams
   keep spinning, the avatars keep their rim light, and every terminal
   drops into a live "watching" line until the next brief replays. */
const LOG_STEP = 260;

const T = {
  humanBrief: 140,
  atlasWake: 260,
  atlasLog0: 400,
  atlasAsk: 1350,
  planReview: 1390,
  planApprove: 2000,
  install: 2300,
  installOut: 3500,
  pixelWake: 420,
  pixelLog0: 640,
  forgeWake: 560,
  forgeLog0: 780,
  probeWake: 700,
  probeLog0: 920,
  echoWake: 840,
  echoLog0: 1060,
  forgeGrow: 3000,
  probeGrow: 3900,
  echoGrow: 4700,
  backend: 4200,
  backendOut: 5200,
  askApprove: 6200,
  autoApprove: 8200,
  closingAfterApprove: 800,
} as const;

/** After the closing line settles, rest a beat — then replay the whole
 *  loop: the workspace is a LIVING demo, and whenever a visitor lands on
 *  it something is happening (the exit cancels the replay). */
const REPLAY_AFTER_MS = 1600;

/* ------------------------------------------------------------
   Connection-line geometry
   ------------------------------------------------------------ */

type CellKey = "code" | "human" | AgentId;

/** One agent→codebase link — the FULL measured bezier between the two
 *  cards' edges, drawn as an animated dashed connector: the dashes march
 *  along the curve (alternating direction across the roster, so the
 *  constellation's flows cross), the line brightens to the agent's own
 *  hue while the agent works, and the whole curve draws in through an
 *  SVG mask when the agent first streams. */
interface Geo {
  w: number;
  h: number;
  paths: Partial<Record<AgentId, string>>;
  /** Draw-cascade delay per agent (ms) — the constellation draws from the
   *  top of the stage downward. */
  delays: Partial<Record<AgentId, number>>;
}

/** The top→bottom draw cascade window (ms). */
const LINK_CASCADE_MS = 520;

/** Which way each agent's dashes march — toward the codebase ("fwd")
 *  or back out of it ("rev") — alternating so neighboring flows cross. */
const LINK_DIR: Record<AgentId, "fwd" | "rev"> = {
  atlas: "fwd",
  pixel: "rev",
  echo: "fwd",
  forge: "fwd",
  probe: "rev",
};

type Pt = readonly [number, number];

const lerpPt = (a: Pt, b: Pt, t: number): Pt => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

const toD = (poly: [Pt, Pt, Pt, Pt]): string =>
  `M ${round1(poly[0][0])} ${round1(poly[0][1])} C ${round1(poly[1][0])} ${round1(
    poly[1][1],
  )} ${round1(poly[2][0])} ${round1(poly[2][1])} ${round1(poly[3][0])} ${round1(poly[3][1])}`;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** A generous cubic bezier from the AGENT's center to the CODEBASE's
 *  center, bowed off-axis — the full curve as one path (the dashed
 *  connector). The links run BEHIND the cards (the SVG layer sits under
 *  the cells), so each connector reads as a long, living dashed line
 *  sliding out from under its agent, arcing across the whitespace and
 *  diving beneath the codebase — visible, not a stub in the gap. */
function linkPath(a: DOMRect, c: DOMRect, stage: DOMRect, bow: number): string {
  const sx = a.x + a.width / 2 - stage.x;
  const sy = a.y + a.height / 2 - stage.y;
  const ex = c.x + c.width / 2 - stage.x;
  const ey = c.y + c.height / 2 - stage.y;
  const dx = ex - sx;
  const dy = ey - sy;
  const len = Math.hypot(dx, dy) || 1;
  const px = -dy / len;
  const py = dx / len;
  const k = len * 0.22 * bow;
  const p0: Pt = [sx, sy];
  const p1: Pt = [sx + dx * 0.3 + px * k, sy + dy * 0.3 + py * k];
  const p2: Pt = [sx + dx * 0.7 + px * k, sy + dy * 0.7 + py * k];
  const p3: Pt = [ex, ey];
  return toD([p0, p1, p2, p3]);
}

/* ------------------------------------------------------------
   Cards
   ------------------------------------------------------------ */

/** The glyph prefix for each terminal line kind. */
const LINE_GLYPH: Record<string, string> = {
  cmd: "$",
  info: "»",
  ok: "✓",
  add: "+",
  ask: "!",
};

function AgentCard({
  spec,
  working,
  lines,
  awaiting,
  approved,
  alive,
}: {
  spec: AgentSpec;
  working: boolean;
  /** Terminal lines streamed so far. */
  lines: number;
  /** This agent is waiting on the human right now. */
  awaiting: boolean;
  approved: boolean;
  /** The workspace loop has played — the machines never go still again. */
  alive: boolean;
}) {
  const total = spec.logs.length;
  const done = lines >= total;
  const progress = total ? Math.round((lines / total) * 100) : 0;
  /* "awaiting you" only while the ask is actually open — once the
     director approves, the header settles and the strip flips to ok. */
  const waiting = awaiting && !approved;
  /* After the first play the agent never reads "standby" again — it
     keeps monitoring between briefs (the dot pulses, the rim beam
     keeps spinning). */
  const idleState = done || alive ? "mon" : "idle";
  return (
    <div
      className="aw-card"
      data-await={awaiting ? "true" : undefined}
      style={
        {
          "--aw-hue": spec.hue,
          "--agent-beam-a": spec.hue,
          "--agent-beam-b": spec.glow,
        } as CSSProperties
      }
    >
      <span
        className="agent-beam-ring"
        data-paused={alive ? undefined : "true"}
        aria-hidden="true"
      />
      <div className="aw-card-head">
        <AgentAvatar id={spec.id} size={40} live={alive} done={done} />
        <div className="aw-card-id">
          <span className="aw-card-name">{spec.name}</span>
          <span className="aw-card-role">{spec.role}</span>
        </div>
        <span
          className="aw-status"
          data-s={
            waiting ? "wait" : working ? "work" : idleState === "mon" ? "mon" : "done"
          }
          aria-hidden="true"
        >
          <i />
          {waiting
            ? "awaiting you"
            : working
              ? "working"
              : idleState === "mon"
                ? "monitoring"
                : "done"}
        </span>
      </div>

      {/* the agent's live terminal */}
      <div className="aw-term" data-live={working ? "true" : undefined}>
        <div className="aw-term-head">
          <span className="aw-term-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="aw-term-title">
            {spec.id}@loop<span className="aw-term-path">~/staking-dapp</span>
          </span>
          <span className="aw-term-badge">
            {working ? "live" : done ? "exit 0" : "idle"}
          </span>
        </div>
        <div className="aw-term-body">
          {spec.logs.slice(0, lines).map((line, i) => (
            <span key={i} className="aw-tl" data-k={line.k}>
              <i aria-hidden="true">{LINE_GLYPH[line.k]}</i>
              {line.t}
            </span>
          ))}
          {working && !done && (
            <span className="aw-tl aw-tl-caret" aria-hidden="true">
              <i>›</i>
              <b className="aw-caret" />
            </span>
          )}
          {!working && lines === 0 && (
            <span className="aw-tl aw-tl-quiet">
              {alive ? "monitoring the codebase…" : "waiting for the brief…"}
            </span>
          )}
          {/* between briefs the terminal stays LIVE — a watching line
              with a blinking caret, so no card ever sits still */}
          {!working && done && (
            <span className="aw-tl aw-tl-watch" aria-hidden="true">
              <i>›</i>
              watching · next brief queued
              <b className="aw-caret" />
            </span>
          )}
        </div>
      </div>

      <div className="aw-tools">
        {spec.tools.map((tool, i) => (
          <span
            key={tool}
            className="agent-tool"
            data-on={working && i < lines ? "true" : undefined}
            data-run={
              working && !done && i === lines - 1 ? "true" : undefined
            }
          >
            <Zap size={10} strokeWidth={2} className="agent-tool-bolt" aria-hidden="true" />
            {tool}
          </span>
        ))}
        <span className="aw-prog-label">
          {lines}/{total}
        </span>
      </div>

      <div className="aw-prog" aria-hidden="true">
        <span
          className="aw-prog-fill"
          data-done={done && !working ? "true" : undefined}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* the ask strip — this agent needs the director */}
      <div
        className="aw-ask"
        data-show={awaiting ? "true" : undefined}
        data-ok={awaiting && approved ? "true" : undefined}
      >
        <span className="aw-ask-icon" aria-hidden="true">
          {awaiting && approved ? (
            <Check size={12} strokeWidth={2.2} />
          ) : (
            <BellRing size={12} strokeWidth={2} />
          )}
        </span>
        {awaiting && approved ? "approved — proceeding" : "asking you to approve"}
      </div>
    </div>
  );
}

/** The main container — the DESIGN SOURCE the whole constellation pulls
 *  from: the staking dApp AS DESIGNED IN PENPOT — the actual design, a
 *  game-console-inspired dark settings console over a card-payment
 *  entry row (the stake funding flow) — with its own border beam and
 *  an extraction sweep scanning it while the crew works, and the
 *  components landing as code rows underneath (design → code, the
 *  full process in one card).
 *
 *  The app body is taller than its window on purpose: a slow ping-pong
 *  auto-scroll carries the whole product past the viewport (settings
 *  console → quick tiles → sliders → the data ledger → the payment
 *  form), so every element of the design is seen inside the small
 *  container — the scrolling itself is part of the motion. It pauses
 *  at each end, reverses, and freezes politely for reduced-motion
 *  visitors. */
/* ---- The design's own illustration marks (simplified SVG takes on
   the reference's game-console artwork) — the boot mushroom and the
   character breaking the data row's edge. ---- */

function MushroomMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {/* the cap — red with white spots */}
      <path
        d="M12 2C6.6 2 2.6 5.7 2.6 10.1c0 1.2.9 2.1 2.1 2.1h14.6c1.2 0 2.1-.9 2.1-2.1C21.4 5.7 17.4 2 12 2Z"
        fill="#e23e2e"
      />
      <circle cx="7.1" cy="7.3" r="1.7" fill="#fff" />
      <circle cx="14.5" cy="5.3" r="1.3" fill="#fff" />
      <circle cx="17.9" cy="8.5" r="1.1" fill="#fff" />
      {/* the face — tan with two quiet eyes */}
      <path
        d="M6.9 12.2h10.2c.3 3.2-1 7-3.4 8.7a2.9 2.9 0 0 1-3.4 0c-2.4-1.7-3.7-5.5-3.4-8.7Z"
        fill="#f2d3b8"
      />
      <circle cx="9.9" cy="15.5" r=".9" fill="#2b1a12" />
      <circle cx="14.1" cy="15.5" r=".9" fill="#2b1a12" />
    </svg>
  );
}

function RabbidMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      {/* the ears */}
      <path d="M8.4 9.4 7.1 2.4l4.3 5.3Z" fill="#f4f4f6" />
      <path d="M15.6 9.4 16.9 2.4l-4.3 5.3Z" fill="#f4f4f6" />
      {/* the red cap with its white badge */}
      <path
        d="M4.6 8.7c0-2 1.9-3.4 3.8-2.9l3.6.9 3.6-.9c1.9-.5 3.8.9 3.8 2.9 0 .8-.6 1.4-1.4 1.4H6c-.8 0-1.4-.6-1.4-1.4Z"
        fill="#e23e2e"
      />
      <circle cx="12" cy="7.3" r="1.1" fill="#fff" />
      {/* the head — white with dark eyes and the flat mouth */}
      <ellipse cx="12" cy="14.7" rx="6.5" ry="5.5" fill="#f4f4f6" />
      <circle cx="9.7" cy="13.7" r="1" fill="#241f21" />
      <circle cx="14.3" cy="13.7" r="1" fill="#241f21" />
      <path
        d="M10.7 16.5h2.6"
        stroke="#c9c9cf"
        strokeWidth=".9"
        strokeLinecap="round"
      />
    </svg>
  );
}

function useAppAutoScroll(enabled: boolean) {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !enabled) return;
    const win = el.parentElement;
    if (!win) return;

    let raf = 0;
    let visible = false;
    let dir: 1 | -1 = 1;
    let offset = 0;
    let holdUntil = 0;
    let last = 0;

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !last) last = performance.now();
      },
      { threshold: 0.15 },
    );
    io.observe(win);

    const SPEED = 17; // px/s — a slow, readable drift
    const HOLD = 1600; // ms rest at each end

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!visible || now < holdUntil) return;
      const max = el.scrollHeight - win.clientHeight;
      if (max <= 6) return;
      offset += dir * SPEED * dt;
      if (offset >= max) {
        offset = max;
        dir = -1;
        holdUntil = now + HOLD;
      } else if (offset <= 0) {
        offset = 0;
        dir = 1;
        holdUntil = now + HOLD;
      }
      el.style.transform = `translate3d(0, ${(-offset).toFixed(2)}px, 0)`;
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [enabled]);

  return scrollRef;
}

function CodeCard({
  rows,
  grown,
  beamOn,
  shipped,
}: {
  rows: number;
  grown: Record<number, boolean>;
  beamOn: boolean;
  shipped: boolean;
}) {
  const reduced = useReducedMotion() ?? false;
  const scrollRef = useAppAutoScroll(!reduced);

  return (
    <div className="aw-card aw-code">
      <span
        className="agent-beam-ring"
        data-paused={beamOn ? undefined : "true"}
        style={{ "--agent-beam-a": "#1a2ffb", "--agent-beam-b": "#6b7bff" } as CSSProperties}
        aria-hidden="true"
      />
      {shipped && (
        <span className="aw-ship">
          <PackageCheck size={12} strokeWidth={1.75} aria-hidden="true" />
          Shipped · v2.4.0
        </span>
      )}
      <div className="aw-code-head">
        <Frame size={15} strokeWidth={1.75} aria-hidden="true" />
        <span className="aw-code-path">penpot / staking-dapp</span>
        <span className="aw-code-branch">
          <GitBranch size={11} strokeWidth={1.75} aria-hidden="true" />
          v4
        </span>
      </div>

      {/* the wireframe design — beamed + scanned while the crew extracts
          code out of it */}
      <div
        className="aw-design"
        data-live={beamOn ? "true" : undefined}
        data-done={shipped ? "true" : undefined}
      >
        <span
          className="agent-beam-ring aw-design-beam"
          data-paused={beamOn ? undefined : "true"}
          style={{ "--agent-beam-a": "#8b2ff7", "--agent-beam-b": "#b07bff" } as CSSProperties}
          aria-hidden="true"
        />
        <div className="aw-design-bar">
          <span className="aw-design-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="aw-design-name">ledger · stake</span>
          <span className="aw-design-badge">wireframe</span>
        </div>
        {/* The app window — a fixed-height viewport over the WHOLE app:
            the inner .aw-design-scroll carries the full homepage and the
            slow ping-pong auto-scroll carries every element past it. */}
        <div className="aw-design-clip">
          <div className="aw-design-scroll" ref={scrollRef}>
          {/* THE ACTUAL DESIGN — the staking dApp as designed in Penpot:
              a game-console-inspired dark SETTINGS CONSOLE (the
              Switch-style quick-settings register: the mushroom boot
              mark, the quick tiles, the brightness/sound sliders, the
              data ledger) over a CARD-PAYMENT ENTRY ROW — the stake
              funding flow. Pure black canvas, charcoal panels, one
              green active tile, one orange CTA. The whole product as
              one quiet, layered design; the ping-pong scroll carries
              it past the window. */}
          <div className="aw-design-body aw-penpot">
            {/* ---- THE SETTINGS CONSOLE ---- */}
            <div className="aw-ps">
              <div className="aw-ps-head">
                <span className="aw-ps-id">
                  <i className="aw-ps-mushroom" aria-hidden>
                    <MushroomMark />
                  </i>
                  <em>9:26 / PM</em>
                </span>
                <h4 className="aw-ps-title">Settings</h4>
                <span className="aw-ps-ctl" aria-hidden>
                  <span className="aw-ps-ctl-btn">
                    <em>Back</em>
                    <i>B</i>
                  </span>
                  <span className="aw-ps-ctl-btn">
                    <em>Ok</em>
                    <i>A</i>
                  </span>
                </span>
              </div>

              <div className="aw-ps-grid">
                {/* the quick-toggle tiles — one green active state */}
                <div className="aw-ps-tiles" aria-hidden>
                  <span className="aw-ps-tile">
                    <Plane size={12} strokeWidth={1.8} />
                  </span>
                  <span className="aw-ps-tile">
                    <Lock size={12} strokeWidth={1.8} />
                  </span>
                  <span className="aw-ps-tile is-home">
                    <Wifi size={12} strokeWidth={2.1} />
                    <b>Home</b>
                  </span>
                  <span className="aw-ps-tile">
                    <BellRing size={12} strokeWidth={1.8} />
                    <i className="aw-ps-dot" />
                  </span>
                </div>

                <div className="aw-ps-slider">
                  <span className="aw-ps-label">Brightness</span>
                  <b className="aw-ps-value">Normal</b>
                  <span className="aw-ps-slider-row" aria-hidden>
                    <span className="aw-ps-pill">
                      <b>60</b>
                      <Pause size={8} strokeWidth={2.2} />
                    </span>
                    <Sun size={11} strokeWidth={1.8} />
                  </span>
                </div>

                <div className="aw-ps-slider">
                  <span className="aw-ps-label">Sound</span>
                  <b className="aw-ps-value">
                    Nick
                    <Bluetooth size={10} strokeWidth={2.2} className="aw-ps-bt" />
                  </b>
                  <span className="aw-ps-slider-row" aria-hidden>
                    <span className="aw-ps-pill">
                      <b>30</b>
                      <Pause size={8} strokeWidth={2.2} />
                    </span>
                    <Volume2 size={11} strokeWidth={1.8} />
                  </span>
                </div>
              </div>

              {/* the data ledger — the circular drop control at the left
                  margin, the console's list rows, the character breaking
                  the row's edge at the right */}
              <div className="aw-ps-data">
                <span className="aw-ps-drop" aria-hidden>
                  <Droplets size={12} strokeWidth={1.8} />
                </span>
                <div className="aw-ps-data-main">
                  <h5 className="aw-ps-data-title">Data</h5>
                  <div className="aw-ps-rows" aria-hidden>
                    <div className="aw-ps-row">
                      <span>System</span>
                      <span>Free</span>
                      <b>4.2 GB</b>
                      <span>12 Games</span>
                    </div>
                    <div className="aw-ps-row is-clip">
                      <span>Apps</span>
                      <span>Used</span>
                      <b>18.6 GB</b>
                      <span>9 Saves</span>
                    </div>
                  </div>
                </div>
                <span className="aw-ps-char" aria-hidden>
                  <RabbidMark />
                </span>
              </div>
            </div>

            {/* ---- THE PAYMENT ROW — the stake funding flow ---- */}
            <div className="aw-pay">
              <div className="aw-pay-tiles">
                <div className="aw-pay-tile is-wide">
                  <span className="aw-pay-label">Card number</span>
                  <b className="aw-pay-value">4508 5043 4042 0022</b>
                  <i className="aw-pay-mc" aria-hidden>
                    <b />
                    <em />
                  </i>
                </div>
                <div className="aw-pay-tile">
                  <span className="aw-pay-label">Expiry date</span>
                  <b className="aw-pay-value">12/25</b>
                </div>
                <div className="aw-pay-tile">
                  <span className="aw-pay-label">Security code</span>
                  <b className="aw-pay-value">604</b>
                  <i className="aw-pay-help" aria-hidden>
                    <HelpCircle size={10} strokeWidth={1.8} />
                  </i>
                </div>
              </div>
              <div className="aw-pay-actions" aria-hidden>
                <span className="aw-pay-save">
                  Save
                  <i className="aw-pay-save-btn">
                    <ChevronDown size={11} strokeWidth={2.2} />
                  </i>
                </span>
                <span className="aw-pay-next">Next</span>
              </div>
            </div>
          </div>
          </div>

          {/* A faint living grain over the staking dApp's viewport — the
              wireframe reads as film running through the scan, gentle on
              the charcoal panels. */}
          <Noise opacity={0.28} fps={14} size={1} blendMode="soft-light" />
        </div>
        {/* the extraction sweep — passes over the wireframe while the
            agents pull components out of the design */}
        <span className="aw-design-scan" aria-hidden="true" />
        <span className="aw-design-tag">
          {shipped
            ? "extracted ✓ 5 components"
            : beamOn
              ? "extracting → code"
              : "design source"}
        </span>
      </div>

      <div className="aw-extract-label">
        <FileCode2 size={11} strokeWidth={1.75} aria-hidden="true" />
        components extracted from the design
      </div>

      <div className="aw-code-rows">
        {FILES.map((f, i) =>
          i < rows ? (
            <div key={f.path} className="aw-row">
              <span className="aw-row-path">{f.path}</span>
              <span className="aw-row-nums">
                <span className="aw-num aw-add" key={`a${grown[i] ? 1 : 0}`}>
                  +{grown[i] ? f.add[1] : f.add[0]}
                </span>
                {f.del && (
                  <span className="aw-num aw-del" key={`d${grown[i] ? 1 : 0}`}>
                    −{grown[i] ? f.del[1] : f.del[0]}
                  </span>
                )}
              </span>
            </div>
          ) : (
            <div key={f.path} className="aw-row aw-row-empty" aria-hidden="true" />
          ),
        )}
      </div>
      <div className="aw-code-foot">5 agents · you steering · 1 loop</div>
    </div>
  );
}

/** One streamed block of the director's terminal (the lines that land
 *  together on a single feed beat). */
function TermGroup({ lines }: { lines: HumanTermLine[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="aw-htl" data-k={line.k}>
          <i aria-hidden="true">{line.k === "cmd" ? "$" : line.k === "ok" ? "✓" : "»"}</i>
          {line.t}
        </span>
      ))}
    </>
  );
}

function HumanCard({
  feed,
  planApproved,
  askApprove,
  approved,
  alive,
  onApprove,
}: {
  feed: HumanFeedId[];
  planApproved: boolean;
  askApprove: boolean;
  approved: boolean;
  /** The loop has played — the director's beam keeps breathing. */
  alive: boolean;
  onApprove: () => void;
}) {
  const started = feed.length > 0;
  const has = (id: HumanFeedId) => feed.includes(id);
  return (
    <div className="aw-card aw-human" data-spoke={started ? "true" : undefined}>
      {/* the director's own beam — the container stroke runs while the
          human orchestrates the loop (and keeps breathing between briefs
          once the loop has played) */}
      <span
        className="agent-beam-ring"
        data-paused={alive ? undefined : "true"}
        style={{ "--agent-beam-a": "#0a0a0c", "--agent-beam-b": "#1a2ffb" } as CSSProperties}
        aria-hidden="true"
      />
      <div className="aw-card-head">
        <AgentAvatar id="human" size={40} live={alive && !approved} done={approved} />
        <div className="aw-card-id">
          <span className="aw-card-name">{HUMAN.name}</span>
          <span className="aw-card-role">{HUMAN.role}</span>
        </div>
        <span
          className="aw-status"
          data-s={approved ? "done" : started ? "work" : "idle"}
          aria-hidden="true"
        >
          <i />
          {approved ? "shipped" : started ? "orchestrating" : "standby"}
        </span>
      </div>

      {/* the director's terminal — the human runs this loop from a real
          console: briefs, plan reviews, npm install + build, the backend
          processes, and the release approval, all typed in the open */}
      <div
        className="aw-hterm"
        data-live={started && !approved ? "true" : undefined}
      >
        <div className="aw-hterm-head">
          <span className="aw-hterm-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="aw-hterm-title">
            director@dxperience
            <span className="aw-hterm-path">~/orchestration</span>
          </span>
          <span className="aw-hterm-badge">
            {approved ? "exit 0" : started ? "zsh · live" : "zsh"}
          </span>
        </div>
        <div className="aw-hterm-body">
          {!started && (
            <span className="aw-htl is-quiet">waiting for you to brief the crew…</span>
          )}

          {has("brief") && <TermGroup lines={HUMAN_TERM.brief} />}

          {/* the plan review — pending rows swap to the approval once the
              director signs off (planApproved) */}
          {has("reviewing") && !planApproved && (
            <TermGroup lines={HUMAN_TERM.reviewing} />
          )}
          {planApproved && <TermGroup lines={HUMAN_TERM.planOk} />}

          {/* the frontend commands — npm install + build */}
          {has("install") && <TermGroup lines={HUMAN_TERM.install} />}
          {has("installOut") && <TermGroup lines={HUMAN_TERM.installOut} />}

          {/* the backend processes — api restart + health probe */}
          {has("backend") && <TermGroup lines={HUMAN_TERM.backend} />}
          {has("backendOut") && <TermGroup lines={HUMAN_TERM.backendOut} />}

          {/* the ship call — the approval lives IN the terminal: the
              command waits with a blinking caret until the director
              runs it (click or the auto-payoff), then prints green */}
          {has("shipCall") && !approved && (
            <span className="aw-htl aw-htl-run" data-show={askApprove ? "true" : undefined}>
              <button
                type="button"
                className="aw-hterm-run"
                onClick={onApprove}
                disabled={approved}
                aria-label="Approve release v2.4.0 — run dx approve"
              >
                <i aria-hidden="true">$</i>
                <span>{HUMAN_TERM.shipCall[0].t}</span>
                <b className="aw-hterm-caret" aria-hidden="true" />
                <span className="aw-hterm-hint" aria-hidden="true">
                  run ⏎
                </span>
              </button>
            </span>
          )}

          {approved && <TermGroup lines={HUMAN_TERM.shipped} />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   The section
   ------------------------------------------------------------ */

export function AgentWorkspace() {
  const reduced = useReducedMotion() ?? false;
  const [live, setSt] = useState<AwState>(freshState);
  const [geo, setGeo] = useState<Geo | null>(null);
  /* Once the loop has played at all, the workspace stays ALIVE: beams on,
     avatars lit, terminals monitoring — the machines never sit still. */
  const [alive, setAlive] = useState(false);
  /* Reduced motion renders the settled end state directly — no timeline,
     no beams; CSS's reduce media query freezes the rest. */
  const settled = useMemo(() => endState(), []);
  const st = reduced ? settled : live;
  const everAlive = alive || reduced;

  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const playingRef = useRef(false);
  const approvedRef = useRef(false);
  /* The loop's self-reference — the replay beat re-runs whatever the
     latest `play` closure is (all its deps are stable). */
  const playRef = useRef<() => void>(() => {});

  const schedule = useCallback((at: number, fn: () => void) => {
    timersRef.current.push(window.setTimeout(fn, at));
  }, []);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }, []);

  /* The ship-call approval — human click or the auto-payoff. */
  const approve = useCallback(() => {
    if (approvedRef.current) return;
    approvedRef.current = true;
    setSt((s) =>
      s.approved
        ? s
        : {
            ...s,
            approved: true,
            working: { ...FLAGS_OFF },
          },
    );
    schedule(T.closingAfterApprove, () =>
      setSt((s) => ({ ...s, closing: true })),
    );
  }, [schedule]);

  /** Stream one agent's terminal: wake, then a line every LOG_STEP ms. */
  const stream = useCallback(
    (id: AgentId, wakeAt: number, log0At: number) => {
      const total = AGENTS.find((a) => a.id === id)!.logs.length;
      schedule(wakeAt, () =>
        setSt((s) => ({ ...s, working: { ...s.working, [id]: true } })),
      );
      for (let i = 0; i < total; i++) {
        schedule(log0At + i * LOG_STEP, () =>
          setSt((s) => ({ ...s, logs: { ...s.logs, [id]: i + 1 } })),
        );
      }
      /* the agent clocks out once its terminal settles */
      schedule(log0At + total * LOG_STEP + 240, () =>
        setSt((s) => ({
          ...s,
          working: { ...s.working, [id]: false },
          rows: s.rows + 1,
        })),
      );
    },
    [schedule],
  );

  /** Play the loop from the top (also the re-entry replay). */
  const play = useCallback(() => {
    playingRef.current = true;
    approvedRef.current = false;
    setAlive(true);
    clearTimers();
    setSt(freshState());

    /* the director briefs */
    schedule(T.humanBrief, () =>
      setSt((s) => ({ ...s, feed: [...s.feed, "brief"] })),
    );

    /* atlas parses, then asks for the plan */
    stream("atlas", T.atlasWake, T.atlasLog0);
    schedule(T.atlasAsk, () =>
      setSt((s) => ({ ...s, askPlan: true, feed: [...s.feed, "reviewing"] })),
    );

    /* the director approves the plan — atlas proceeds */
    schedule(T.planApprove, () => setSt((s) => ({ ...s, planApproved: true })));

    /* the director's own terminal — frontend deps + build, then the
       backend processes, streamed while the crew builds */
    schedule(T.install, () =>
      setSt((s) => ({ ...s, feed: [...s.feed, "install"] })),
    );
    schedule(T.installOut, () =>
      setSt((s) => ({ ...s, feed: [...s.feed, "installOut"] })),
    );
    schedule(T.backend, () =>
      setSt((s) => ({ ...s, feed: [...s.feed, "backend"] })),
    );
    schedule(T.backendOut, () =>
      setSt((s) => ({ ...s, feed: [...s.feed, "backendOut"] })),
    );

    /* the crew builds, one after another */
    stream("pixel", T.pixelWake, T.pixelLog0);
    stream("forge", T.forgeWake, T.forgeLog0);
    stream("probe", T.probeWake, T.probeLog0);
    stream("echo", T.echoWake, T.echoLog0);

    const grow = (row: number, at: number) =>
      schedule(at, () =>
        setSt((s) => ({ ...s, grown: { ...s.grown, [row]: true } })),
      );
    grow(1, T.forgeGrow);
    grow(3, T.probeGrow);
    grow(2, T.echoGrow);

    /* the ship call */
    schedule(T.askApprove, () =>
      setSt((s) => ({ ...s, askApprove: true, feed: [...s.feed, "shipCall"] })),
    );
    schedule(T.autoApprove, approve);

    /* the replay — rest, then the loop runs again so the stage never
       goes still for a visitor arriving late */
    schedule(
      T.autoApprove + T.closingAfterApprove + REPLAY_AFTER_MS,
      () => {
        if (playingRef.current) playRef.current();
      },
    );
  }, [schedule, clearTimers, approve, stream]);

  useEffect(() => {
    playRef.current = play;
  }, [play]);

  /** Reset to the pre-play state (section fully left the viewport). */
  const reset = useCallback(() => {
    playingRef.current = false;
    approvedRef.current = false;
    clearTimers();
    setSt(freshState());
  }, [clearTimers]);

  /* Measure the stage and draw the agent→codebase links (desktop only).
     Cells are tagged with data-aw-cell and queried from the stage — the
     positioned cells never animate, so the geometry is stable even
     mid-entrance, and resize re-measures via ResizeObserver. */
  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    const sr = stage.getBoundingClientRect();
    if (sr.width < 2 || sr.height < 2) return;
    const cells = new Map<string, DOMRect>();
    stage.querySelectorAll<HTMLElement>("[data-aw-cell]").forEach((el) => {
      const key = el.dataset.awCell;
      if (key) cells.set(key, el.getBoundingClientRect());
    });
    const cr = cells.get("code");
    if (!cr) return;
    const paths: Partial<Record<AgentId, string>> = {};
    const delays: Partial<Record<AgentId, number>> = {};
    for (const a of AGENTS) {
      const r = cells.get(a.id);
      if (!r) continue;
      paths[a.id] = linkPath(r, cr, sr, BOW[a.id]);
      /* the draw cascade: links at the top of the stage draw first */
      const mid = r.top + r.height / 2 - sr.top;
      delays[a.id] = Math.round(
        (Math.max(0, mid) / Math.max(1, sr.height)) * LINK_CASCADE_MS,
      );
    }
    setGeo({ w: Math.round(sr.width), h: Math.round(sr.height), paths, delays });
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let raf = 0;
    const run = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    run();
    const ro = new ResizeObserver(run);
    ro.observe(stage);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [measure]);

  /* The trigger: play the moment the section starts entering (≥5%
     visible — the crew must be alive by the time the visitor's eye
     lands on it, and the beams must already be moving as the critters
     touch down into their avatars), replay after a full exit. On tall
     stacks (small screens) the section can never reach 5% of itself, so
     a viewport-filling intersection also counts as "seen". */
  useEffect(() => {
    if (reduced) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        /* Act on the LAST entry only — a fast exit-and-return can queue
           the exit after the re-entry, and the newest snapshot is the
           section's true state (otherwise the late reset kills a fresh
           play and the loop never restarts). */
        const e = entries[entries.length - 1];
        if (!e) return;
        const vh = e.rootBounds?.height ?? 0;
        const fillsViewport = vh > 0 && e.intersectionRect.height >= vh * 0.8;
        if (e.intersectionRatio >= 0.05 || fillsViewport) {
          if (!playingRef.current) play();
        } else if (e.intersectionRatio <= 0.001 && playingRef.current) {
          reset();
        }
      },
      { threshold: [0, 0.02, 0.05, 0.1, 0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, play, reset]);

  /* Never leak timers. */
  useEffect(() => () => clearTimers(), [clearTimers]);

  const anyWorking = AGENTS.some((a) => st.working[a.id]);

  return (
    <section
      id="agent-workspace"
      aria-label="The agent workspace"
      className="aw isolate"
      ref={rootRef}
    >
      {/* The header lands as one ScrollReveal piece — a brighten out
          of blur in place (the cards below rise; this block reads best
          settling where it stands). The ParallaxLayer drifts the header
          on its own plane against the stage below — the same depth
          separation the work containers carry. */}
      <ParallaxLayer range={22}>
        <RevealPiece effect="fade" duration={1} blur={7}>
          <header className="aw-head">
            <div>
              <p className="aw-kicker">
                <span className="aw-star" aria-hidden="true">
                  ✳
                </span>
                My process, agent-managed
              </p>
              <h2 className="aw-title">
                <span className="aw-t1">What my workflow looks like.</span>
                <span className="aw-t2">The agentic workflow.</span>
              </h2>
            </div>
            <p className="aw-meta">
              <span className="aw-meta-dot" aria-hidden="true" />
              live · mcp ×2 · skills ×3
            </p>
          </header>
        </RevealPiece>
      </ParallaxLayer>

      <div className="aw-stage" ref={stageRef}>
        {geo && (
          <svg
            className="aw-lines"
            viewBox={`0 0 ${geo.w} ${geo.h}`}
            aria-hidden="true"
            focusable="false"
          >
            {AGENTS.map((a) => {
              const d = geo.paths[a.id];
              if (!d) return null;
              const drawn = st.logs[a.id] > 0;
              const delay = geo.delays[a.id] ?? 0;
              return (
                <g
                  key={a.id}
                  style={{ "--aw-hue": a.hue } as CSSProperties}
                >
                  {/* the draw-in — a white stroke inside an SVG mask wipes
                      the connector on (pathLength 1 → dashoffset 1→0),
                      cascading from the top of the stage downward */}
                  <mask id={`aw-draw-${a.id}`}>
                    <path
                      d={d}
                      pathLength={1}
                      className="aw-line-draw"
                      data-in={drawn ? "true" : undefined}
                      style={{ animationDelay: `${delay}ms` }}
                    />
                  </mask>
                  {/* the dashed connector — the dashes march along the curve
                      (alternating direction across the roster so the flows
                      cross), brightening to the agent's hue while it works */}
                  <path
                    d={d}
                    className="aw-line-dash"
                    data-on={st.working[a.id] ? "true" : undefined}
                    data-dir={LINK_DIR[a.id]}
                    mask={`url(#aw-draw-${a.id})`}
                  />
                </g>
              );
            })}
          </svg>
        )}

        {/* Each cell's card lands as one window (the WindowGrid
            treatment: a small window at the card's bottom corner opens
            up and across into the full frame, the card inside holding
            still) — each opens as it scrolls in, down or up; the loop
            then runs around cards that are already in place. */}
        <div className="aw-cell aw-pos-code" data-aw-cell="code">
          <WindowReveal className="aw-land" corner="right">
            <CodeCard
              rows={st.rows}
              grown={st.grown}
              beamOn={everAlive}
              shipped={st.approved}
            />
          </WindowReveal>
        </div>

        {AGENTS.map((spec, i) => (
          <div
            key={spec.id}
            className={`aw-cell aw-pos-${spec.id}`}
            data-aw-cell={spec.id}
          >
            <WindowReveal className="aw-land" corner={i % 2 === 0 ? "left" : "right"}>
              <AgentCard
                spec={spec}
                working={st.working[spec.id]}
                lines={st.logs[spec.id]}
                awaiting={spec.id === "atlas" && st.askPlan}
                approved={st.planApproved || st.approved}
                alive={everAlive}
              />
            </WindowReveal>
          </div>
        ))}

        <div className="aw-cell aw-pos-human" data-aw-cell="human">
          {/* the seventh window — anchors the constellation's bottom */}
          <WindowReveal className="aw-land" corner="left">
            <HumanCard
              feed={st.feed}
              planApproved={st.planApproved}
              askApprove={st.askApprove}
              approved={st.approved}
              alive={everAlive}
              onApprove={approve}
            />
          </WindowReveal>
        </div>
      </div>

      {/* The closing line — revealed by the AnimatedContent scroll-reveal
          (rises into place as it scrolls in; the loop's own data-show
          opacity still gates the copy underneath). */}
      <AnimatedContent
        distance={44}
        duration={0.9}
        ease="power3.out"
        blur={6}
        threshold={0.3}
        className="aw-close-slot"
      >
        <div
          className="aw-close"
          data-show={st.closing ? "true" : undefined}
          aria-hidden={st.closing ? undefined : "true"}
        >
          <p className="aw-close-main">
            One loop — brief to shipped. I steer, the agents build, everything in the open.
          </p>
          <p className="aw-close-dim">Scroll for the IDE view.</p>
        </div>
      </AnimatedContent>
    </section>
  );
}
