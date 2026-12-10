"use client";

/**
 * TEAM TERMINAL — the living teamwork visual for the reel card,
 * modeled on the Codex / Cursor / ChatGPT interface register: flat
 * black-and-gray terminal surfaces, hairline dividers, one slim icon
 * rail, an open thread and a full composer. No gradient washes, no
 * scanlines, no glow — the layered ink surfaces carry the whole look.
 *
 * THE ROOM — three people run a full sprint inside one clean agentic
 * chat: the Product Manager posts the brief, I translate it into a plan
 * and delegate through my agentic workflow (tool-use chips surface the
 * actions each message fired, a Cursor-style DIFF CARD shows the code
 * that landed), Rob provisions the infrastructure, and I run the checks
 * and ship — the PM reacts. It is the portfolio's proof of the
 * communication skill: one thread where product, design and engineering
 * stay in sync, moving fast.
 *
 * THE CHROME — every control an agentic chat needs:
 *   · the top bar — neutral traffic dots, the room title, the sprint
 *     chip and the LIVE tell
 *   · THE THREAD HEADER — the crew as a TIGHT avatar cluster
 *     (negative spacing: overlapping seats, no sidebar, no chrome
 *     columns). The speaker never moves — it LIGHTS UP: a dashed
 *     border beam in its own color circulates its rim, plus the
 *     room's subject line and the SHIP CHECKLIST ticking up as the
 *     sprint lands
 *   · an open thread — ChatGPT-style: avatar, name · role · time, then
 *     plain text (no bubble boxes) with TOOL CHIPS for the agent
 *     actions each message fired and the diff card for the codegen beat
 *   · a "thinking…" typing state — the sender's avatar with a
 *     shimmering thought line, exactly the modern assistant tell
 *   · THE COMPOSER — the pill input bar with attach, mic, the model
 *     picker chip and the round send; the hint row underneath tells
 *     the story (who is in the loop, what pressing it does)
 *
 * The thread plays as a timed state machine, gated by an
 * IntersectionObserver and paused when the tab hides; reduced motion
 * renders the settled conversation statically. On tablet and mobile
 * the card drops its fixed 16:9 crop and the room lays out at its
 * natural height — fully visible.
 */

import { useEffect, useRef, useState } from "react";
import { Noise } from "@/components/ui/noise";
import "./team-terminal.css";

export type Who = "pm" | "me" | "cloud";

export interface Member {
  key: Who;
  name: string;
  role: string;
  avatar: string;
  color: string;
  /** The beam's hue cycle — three stops of the member's own color
   *  (the ring rotates through them, so the border beam shifts hue
   *  as it circulates: different shades of the same identity). */
  beam: [string, string, string];
  /** The beam's circulation period (s) — desynced per member so the
   *  rail never pulses in lockstep. Slow on purpose: the beams linger
   *  and drift rather than spin — presence, not urgency. */
  beamDur: number;
}

/** The crew — the rotated lineup: me (design + engineering) leading on
 *  the left — the bridge between the brief and the ship, which is the
 *  whole story — Rob (cloud dev) at the center and Janice (product
 *  mngr) on the right. The avatars match the real cast: the black guy
 *  is me, the girl is Janice, the guy with the spectacles is Rob. */
export const CREW: Member[] = [
  {
    key: "me",
    name: "Me",
    role: "Design + engineering",
    avatar: "/media/avatars/team-cloud.png",
    color: "#1a2ffb",
    beam: ["#1a2ffb", "#38bdf8", "#7c5cff"],
    beamDur: 8.5,
  },
  {
    key: "cloud",
    name: "Rob",
    role: "Cloud dev",
    avatar: "/media/avatars/team-pm.png",
    color: "#f255a8",
    beam: ["#f255a8", "#ff7ab8", "#d946ef"],
    beamDur: 10,
  },
  {
    key: "pm",
    name: "Janice",
    role: "Product mngr",
    avatar: "/media/avatars/team-me.png",
    color: "#19c37d",
    beam: ["#19c37d", "#4ade80", "#14b8a6"],
    beamDur: 11.5,
  },
];

export const BY_KEY = Object.fromEntries(CREW.map((m) => [m.key, m])) as Record<
  Who,
  Member
>;

/** A Cursor-style diff card — the codegen beat made visible. */
interface Diff {
  file: string;
  add: number;
  del: number;
  lines: { k: "add" | "del" | "ctx"; t: string }[];
}

type Step =
  | { t: "typing"; who: Who; ms: number }
  | {
      t: "msg";
      who: Who;
      text: string;
      ms: number;
      clock: string;
      /** The agent actions this message fired — rendered as ChatGPT-style
       *  tool chips under the text (the workflow made visible). */
      tools?: string[];
      /** The code that landed — rendered as a Cursor-style diff card. */
      diff?: Diff;
    }
  | { t: "sys"; text: string; ms: number }
  | { t: "hold"; ms: number };

/** The sprint — brief to ship. `~word~` marks brand-blue highlights in
 *  MY messages (the workflow's verbs: the tools, the checks). */
const SCRIPT: Step[] = [
  { t: "typing", who: "pm", ms: 1100 },
  {
    t: "msg",
    who: "pm",
    text: "Sprint brief: checkout still leaks at step 3. Fix + ship by Friday?",
    ms: 900,
    clock: "09:02",
  },
  { t: "typing", who: "me", ms: 1250 },
  {
    t: "msg",
    who: "me",
    text: "On it. Mapping the funnel now — ~agent specs~ go straight to infra, no handoff gap.",
    ms: 1000,
    clock: "09:07",
    tools: ["read spec · checkout-v2.md", "trace funnel · step-3"],
  },
  { t: "typing", who: "me", ms: 600 },
  {
    t: "msg",
    who: "me",
    text: "Claude scaffolded the fix. @Rob we need a webhook queue + edge cache.",
    ms: 900,
    clock: "09:31",
    tools: ["edit · pay-sheet.tsx +86", "agent · claude-code"],
  },
  { t: "typing", who: "cloud", ms: 1150 },
  {
    t: "msg",
    who: "cloud",
    text: "Queue provisioned, cache warm. Preview deploy is live — run your checks.",
    ms: 1000,
    clock: "09:58",
    tools: ["infra · queue + cache", "deploy · preview"],
  },
  { t: "typing", who: "me", ms: 950 },
  {
    t: "msg",
    who: "me",
    text: "~e2e 12/12~ green. A11y clean. ~Shipping to prod.~",
    ms: 1100,
    clock: "10:12",
    tools: ["run · e2e 12/12 ✓", "audit · a11y ✓", "ship · prod"],
    diff: {
      file: "pay-sheet.tsx",
      add: 86,
      del: 12,
      lines: [
        { k: "ctx", t: "export function PaySheet(props) {" },
        { k: "add", t: '+  const [phase, setPhase] = useState("review");' },
        { k: "add", t: "+  <PayButton onClick={() => onDone(\"paid\")} />" },
        { k: "del", t: "-  <LegacyPayForm onSubmit={legacyPay} />" },
      ],
    },
  },
  { t: "sys", text: "✓ shipped — sprint 24 · friday 10:14", ms: 1250 },
  { t: "typing", who: "pm", ms: 1000 },
  {
    t: "msg",
    who: "pm",
    text: "Brief to prod in a day. Retro's on me 🎉",
    ms: 900,
    clock: "10:19",
  },
  { t: "hold", ms: 3400 },
];

/** The sprint's ship checklist — the thread header's live meter. */
const CHECKLIST_TOTAL = 5;

interface Msg {
  id: number;
  who: Who;
  text: string;
  clock: string;
  tools?: string[];
  diff?: Diff;
}

/** Render `~word~` highlights inside my messages. */
function RichText({ text }: { text: string }) {
  const parts = text.split(/(~[^~]+~)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("~") && p.endsWith("~") ? (
          <b key={i}>{p.slice(1, -1)}</b>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/* ── The composer's control glyphs (lucide-grade inline paths) ── */
const PaperclipIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
    />
  </svg>
);
const MicIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      d="M12 19v3M8 22h8M12 1a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z"
    />
  </svg>
);
const ArrowUpIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.2"
      d="M12 19V5m0 0-6 6m6-6 6 6"
    />
  </svg>
);
const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden>
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="m6 9 6 6 6-6"
    />
  </svg>
);

export function TeamTerminal() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const upd = () => setReduced(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /** The live conversation state. */
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [sys, setSys] = useState<string | null>(null);
  const [typing, setTyping] = useState<Who | null>(null);
  const [active, setActive] = useState<Who | null>(null);

  /** The state machine — walks the SCRIPT with timeouts, then wipes and
   *  replays. Runs only while visible + not reduced; every scheduled
   *  step lands in one timer set so cleanup cancels the whole chain. */
  useEffect(() => {
    if (!visible || reduced) return;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (fn: () => void, ms: number) => {
      timers.push(setTimeout(() => !cancelled && fn(), ms));
    };
    let id = 0;

    /* A clean slate on every (re)start — the effect re-runs each time
       the card re-enters the viewport, and any messages left from the
       previous run would collide with the fresh ids (duplicate React
       keys). Wipe first, then play. */
    setMsgs([]);
    setSys(null);
    setTyping(null);
    setActive(null);

    const play = () => {
      let t = 400;
      for (const step of SCRIPT) {
        switch (step.t) {
          case "typing":
            at(() => {
              setTyping(step.who);
              setActive(step.who);
            }, t);
            t += step.ms;
            break;
          case "msg":
            at(() => {
              setTyping(null);
              setActive(step.who);
              setMsgs((m) => [
                ...m,
                {
                  id: id++,
                  who: step.who,
                  text: step.text,
                  clock: step.clock,
                  tools: step.tools,
                  diff: step.diff,
                },
              ]);
            }, t);
            t += step.ms;
            break;
          case "sys":
            at(() => {
              setTyping(null);
              setSys(step.text);
            }, t);
            t += step.ms;
            break;
          case "hold":
            t += step.ms;
            break;
        }
      }
      /* The wipe — clear and replay the sprint. */
      at(() => {
        setMsgs([]);
        setSys(null);
        setTyping(null);
        setActive(null);
        play();
      }, t + 600);
    };
    play();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [visible, reduced]);

  /** Reduced motion — the settled conversation, all at once. */
  const settledMsgs: Msg[] = reduced
    ? SCRIPT.flatMap((s, i) =>
        s.t === "msg"
          ? [
              {
                id: i,
                who: s.who,
                text: s.text,
                clock: s.clock,
                tools: s.tools,
                diff: s.diff,
              },
            ]
          : [],
      )
    : [];
  const settledSys = reduced
    ? (SCRIPT.find((s) => s.t === "sys") as { text: string } | undefined)?.text
    : null;

  const shown = reduced ? settledMsgs : msgs;
  const shownSys = reduced ? settledSys : sys;
  const shownTyping = reduced ? null : typing;

  /* The ship checklist — the sprint's own progress, ticking up with
     the conversation (5 milestones: brief · plan · infra · checks ·
     ship) and capping at the shipped line. */
  const checklist = reduced
    ? CHECKLIST_TOTAL
    : Math.min(CHECKLIST_TOTAL, shown.length + (shownSys ? 1 : 0));
  const checklistDone = checklist >= CHECKLIST_TOTAL;

  return (
    <div
      className="tt"
      ref={rootRef}
      aria-label="A sprint conversation between product, design and cloud engineering"
    >
      {/* window chrome — the clean agentic-app bar */}
      <div className="tt-head" aria-hidden>
        {/* the header's own grain — a touch tighter than the room's, so
            the chrome bar reads as its own material */}
        <Noise opacity={0.2} fps={12} size={0.85} blendMode="soft-light" />
        <span className="tt-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="tt-title">
          dxperience — <b>#ship-room</b>
        </span>
        <span className="tt-head-chip">sprint 24</span>
        <span className="tt-live">
          <i />
          LIVE
        </span>
      </div>

      {/* the room — the thread column, full width (no rail: the room is
          the conversation, everything else is chrome) */}
      <div className="tt-body">
        {/* the main column — the thread header, the thread, the composer */}
        <div className="tt-main">
          {/* THE THREAD HEADER — the crew as a TIGHT avatar cluster
              (negative spacing: each avatar overlaps the one before,
              stacked left-to-right like seated colleagues). The speaker
              does not move — it LIGHTS UP: a dashed border beam in its
              own color circulates its rim while it talks. */}
          <div className="tt-thead" aria-hidden={reduced ? undefined : true}>
            <span className="tt-thead-stack">
              {CREW.map((m) => (
                <span
                  key={m.key}
                  className="tt-thead-avatar"
                  data-active={active === m.key ? "true" : "false"}
                  style={
                    {
                      "--tc": m.color,
                      "--tt-beam-dur": `${m.beamDur}s`,
                    } as React.CSSProperties
                  }
                >
                  <svg className="tt-thead-beam" viewBox="0 0 40 40" aria-hidden>
                    <circle className="tt-thead-beam-track" cx="20" cy="20" r="18.4" />
                    <circle className="tt-thead-beam-arc" cx="20" cy="20" r="18.4" />
                  </svg>
                  <img src={m.avatar} alt="" />
                </span>
              ))}
            </span>
            <span className="tt-thead-info">
              <b>ship-room</b>
              <em>checkout v2 · sprint 24</em>
            </span>
            <span className="tt-thead-check">
              <span className="tt-thead-check-label">
                ship checklist{" "}
                <b data-done={checklistDone || undefined}>
                  {checklist}/{CHECKLIST_TOTAL}
                </b>
              </span>
              <span className="tt-thead-check-bar" aria-hidden>
                <i
                  style={{
                    width: `${(checklist / CHECKLIST_TOTAL) * 100}%`,
                  }}
                  data-done={checklistDone || undefined}
                />
              </span>
            </span>
          </div>

          {/* the thread — ChatGPT-style: open text, tool chips, the
              codegen diff card, no bubbles */}
          <div className="tt-thread">
            {shown.map((m) => {
              const c = BY_KEY[m.who];
              return (
                <div
                  key={m.id}
                  className="tt-msg"
                  style={
                    {
                      "--tc": c.color,
                      "--tt-hue-1": c.beam[0],
                      "--tt-hue-2": c.beam[1],
                      "--tt-hue-3": c.beam[2],
                      "--tt-beam-dur": `${c.beamDur + 0.4}s`,
                    } as React.CSSProperties
                  }
                >
                  <span className="tt-msg-avatar">
                    <img src={c.avatar} alt="" />
                  </span>
                  <span className="tt-msg-body">
                    <span className="tt-msg-head">
                      <span className="tt-msg-name">{c.name}</span>
                      <span className="tt-msg-role">{c.role}</span>
                      <span className="tt-msg-time">{m.clock}</span>
                    </span>
                    <span className="tt-msg-text">
                      <RichText text={m.text} />
                    </span>
                    {m.diff && (
                      <span className="tt-diff">
                        <span className="tt-diff-head">
                          <span className="tt-diff-file">{m.diff.file}</span>
                          <span className="tt-diff-stats">
                            <i data-add>+{m.diff.add}</i>{" "}
                            <i data-del>−{m.diff.del}</i>
                          </span>
                        </span>
                        <span className="tt-diff-lines">
                          {m.diff.lines.map((l, li) => (
                            <code key={li} data-k={l.k}>
                              {l.t}
                            </code>
                          ))}
                        </span>
                      </span>
                    )}
                    {m.tools?.length ? (
                      <span className="tt-tools">
                        {m.tools.map((tool) => (
                          <span key={tool} className="tt-tool">
                            {tool}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </div>
              );
            })}

            {shownSys && (
              <div className="tt-sys" role="status">
                {shownSys}
              </div>
            )}

            {shownTyping && (
              <div
                className="tt-typing"
                style={
                  {
                    "--tc": BY_KEY[shownTyping].color,
                    "--tt-hue-1": BY_KEY[shownTyping].beam[0],
                    "--tt-hue-2": BY_KEY[shownTyping].beam[1],
                    "--tt-hue-3": BY_KEY[shownTyping].beam[2],
                    "--tt-beam-dur": `${BY_KEY[shownTyping].beamDur + 0.4}s`,
                  } as React.CSSProperties
                }
              >
                <span className="tt-typing-avatar">
                  <img src={BY_KEY[shownTyping].avatar} alt="" />
                </span>
                <span className="tt-thinking">
                  <span className="tt-thinking-text">thinking</span>
                  <span className="tt-dots-bounce" aria-label={`${BY_KEY[shownTyping].name} is thinking`}>
                    <i />
                    <i />
                    <i />
                  </span>
                </span>
              </div>
            )}
          </div>

          {/* THE COMPOSER — every control an agentic chat needs: attach,
              mic, the model picker and the round send — the hint row
              tells the rest of the story. Clicking anywhere on the card
              opens the interactive room (the composer is the
              affordance). */}
          <div className="tt-composer" aria-hidden>
            <span className="tt-c-bar">
              <span className="tt-c-btn">
                <PaperclipIcon />
              </span>
              <span className="tt-c-input">
                <span className="tt-c-placeholder">Message the ship-room…</span>
                <span className="tt-c-caret" />
              </span>
              <span className="tt-c-btn">
                <MicIcon />
              </span>
              <span className="tt-c-btn tt-c-model">
                auto
                <ChevronIcon />
              </span>
              <span className="tt-c-send">
                <ArrowUpIcon />
              </span>
            </span>
            <span className="tt-c-hint">
              <span className="tt-c-hint-left">
                3 in the loop · 4 models behind auto
              </span>
              <span className="tt-c-hint-right">⌘K tools · ⌘↵ send</span>
            </span>
          </div>
        </div>
      </div>

      {/* A faint living grain over the whole room — the film-register
          finish, gentle on the flat ink surfaces (soft-light, low fps,
          rests under reduced motion). */}
      <Noise opacity={0.26} fps={14} size={1} blendMode="soft-light" />
    </div>
  );
}
