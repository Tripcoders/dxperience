"use client";

/**
 * AGENT TERMINAL — the self-playing section, rebuilt as ONE native
 * terminal (the Claude-Code / ORCA register). The Cursor-style IDE is
 * gone: no file tree, no tabs, no split panes. The whole agentic loop
 * now plays out in a single scrolling transcript — the human briefs at
 * the prompt (❯), forge streams its plan, every action lands as a
 * ⏺ tool line with its ⎿ result (unified diffs inline, typed line by
 * line), probe runs the suite as terminal output inside the session,
 * echo reviews, the human steers with one nit, and the ship is a
 * y/n call at the bottom prompt. ONE timeline array (CUES) still
 * drives everything — roles, tools, diffs, terminal output and the
 * prompt bar all interleave off the same cue list, so nothing drifts.
 *
 * The header lines and the frame itself LAND with the ScrollReveal
 * piece (RevealPiece); every beat inside the console stays on the cue
 * timeline, and the transcript rides its own scroll — newest line
 * always at the bottom, exactly like a real terminal.
 *
 * Styles: ./agent-ide.css (all classes namespaced `ai-`).
 */

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { GitBranch } from "lucide-react";
import { RevealPiece } from "../core/reveal-piece";
import { ParallaxLayer } from "../core/parallax-layer";
import { WindowReveal } from "@/components/ui/window-reveal";
import "./agent-ide.css";

/* ============================================================
   Content — the code under edit
   ============================================================ */

/** The hero's fall block, as shipped (phase 1 — Forge reads this). */
const FIELD_BASE = [
  "// the fall — agents drop out of the box",
  "const exitStart = 0.44 + s.exitOrder * 0.055;",
  "const fi = clamp((p - exitStart) / 0.32, 0, 1);",
  "const fe = fi * fi; // gravity takes hold",
  "const fallY = -fe * vh * 1.15;",
  "const fallRot = fe * s.tumble;",
];

/** After the "gravity ease-in" edit — lines 4 and 5 change. */
const FIELD_EDITED: string[] = FIELD_BASE.map((l, i) =>
  i === 3
    ? "const fe = fi * fi * fi; // gravity ease-in"
    : i === 4
      ? "const fallY = -fe * vh * 1.28;"
      : l,
);

/** pay-sheet.tsx — the diff Forge types, line by line. */
const CHECKOUT_TYPED = [
  "export function PaySheet(props: PaySheetProps) {",
  "  const { cart, onDone } = props;",
  '  const [phase, setPhase] = useState<Phase>("review");',
  "  // agents ship it — human steers it",
  "  return (",
  '    <Sheet aria-label="Pay">',
  "      <CartLines items={cart.lines} />",
  "      <TotalRow total={cart.total} />",
  '    <PayButton onClick={() => onDone("paid")} />',
  "  );",
  "}",
];

/** Probe's terminal run (PASS rows + a live progress bar). */
type TermKind = "cmd" | "run" | "pass" | "sum" | "echo";
const TERM_LINES: { k: TermKind; text: string }[] = [
  { k: "cmd", text: "testsprite run hero-exit checkout" },
  { k: "run", text: "running e2e — 19 personas" },
  { k: "pass", text: "PASS cart math (12)" },
  { k: "pass", text: "PASS refund edge (3)" },
  { k: "pass", text: "PASS 3DS timeout (2)" },
  { k: "pass", text: "PASS pay sheet motion (1)" },
  { k: "pass", text: "PASS a11y sweep (1)" },
  { k: "sum", text: "19/19 passed in 21s" },
  { k: "echo", text: "diff walked — clean" },
];

/* ============================================================
   Terminal identity — the roles and their hues
   ============================================================ */

/** The cast as the terminal sees it: lowercase handles, one hue each
 *  (the same hues their beams carry across the site). */
const ROLE = {
  you: { name: "you", hue: "#3f9e46" },
  forge: { name: "forge", hue: "#2e7ed6" },
  probe: { name: "probe", hue: "#fc3b2f" },
  echo: { name: "echo", hue: "#a88cf0" },
} as const;
type RoleId = keyof typeof ROLE;

/* ============================================================
   State machine — unchanged from the IDE era (the CUES timeline
   drives the same actions; only the rendering is native now)
   ============================================================ */

type MsgId =
  | "human1"
  | "forge1"
  | "probe"
  | "echo"
  | "human2"
  | "forge3"
  | "approve"
  | "forge2";
type ToolState = "hidden" | "run" | "done";
type ToolId = "read" | "edit" | "tsc" | "e2e";
type TabId = "field" | "checkout";

/** Tool lines in the transcript — one ⏺ row per action. */
const TOOL_LABEL: Record<ToolId, string> = {
  read: "Read critter-field-3d.tsx",
  edit: "Edit fall curve — gravity ease-in",
  tsc: "Run typecheck",
  e2e: "Run e2e — TestSprite",
};

interface IDEState {
  msgs: MsgId[];
  thinking: boolean;
  tools: Record<ToolId, ToolState>;
  fieldEdited: boolean;
  badgeField: boolean;
  badgeCheckout: boolean;
  paySheet: boolean;
  tab: TabId;
  typed: number;
  termOpen: boolean;
  termTyped: number;
  shipped: boolean;
}

type Action =
  | { t: "reset" }
  | { t: "msg"; id: MsgId }
  | { t: "think"; on: boolean }
  | { t: "tool"; id: ToolId; s: "run" | "done" }
  | { t: "fieldEdit" }
  | { t: "badge"; which: "field" | "checkout" }
  | { t: "newFile" }
  | { t: "tab"; tab: TabId }
  | { t: "type" }
  | { t: "termOpen" }
  | { t: "termType" }
  | { t: "ship" };

const INITIAL: IDEState = {
  msgs: [],
  thinking: false,
  tools: { read: "hidden", edit: "hidden", tsc: "hidden", e2e: "hidden" },
  fieldEdited: false,
  badgeField: false,
  badgeCheckout: false,
  paySheet: false,
  tab: "field",
  typed: 0,
  termOpen: false,
  termTyped: 0,
  shipped: false,
};

/** prefers-reduced-motion renders this instantly — everything settled. */
const FINAL: IDEState = {
  msgs: [
    "human1",
    "forge1",
    "probe",
    "echo",
    "human2",
    "forge3",
    "approve",
    "forge2",
  ],
  thinking: false,
  tools: { read: "done", edit: "done", tsc: "done", e2e: "done" },
  fieldEdited: true,
  badgeField: true,
  badgeCheckout: true,
  paySheet: true,
  tab: "checkout",
  typed: CHECKOUT_TYPED.length,
  termOpen: true,
  termTyped: TERM_LINES.length,
  shipped: true,
};

function reducer(s: IDEState, a: Action): IDEState {
  switch (a.t) {
    case "reset":
      return INITIAL;
    case "msg":
      return s.msgs.includes(a.id) ? s : { ...s, msgs: [...s.msgs, a.id] };
    case "think":
      return { ...s, thinking: a.on };
    case "tool":
      return { ...s, tools: { ...s.tools, [a.id]: a.s } };
    case "fieldEdit":
      return { ...s, fieldEdited: true };
    case "badge":
      return a.which === "field"
        ? { ...s, badgeField: true }
        : { ...s, badgeCheckout: true };
    case "newFile":
      return { ...s, paySheet: true };
    case "tab":
      return { ...s, tab: a.tab };
    case "type":
      return { ...s, typed: Math.min(s.typed + 1, CHECKOUT_TYPED.length) };
    case "termOpen":
      return { ...s, termOpen: true };
    case "termType":
      return { ...s, termTyped: Math.min(s.termTyped + 1, TERM_LINES.length) };
    case "ship":
      return s.shipped ? s : { ...s, shipped: true };
  }
}

/* ============================================================
   The timeline — ONE cue list drives the whole transcript
   ============================================================ */

interface Cue {
  at: number;
  acts: Action[];
}

/** Per-line delays for the typed diff (ms) — snappy, varied. */
const TYPED_MS = [75, 80, 62, 68, 84, 70, 64, 72, 60, 78, 66];
/** Gaps between terminal output lines (ms). */
const TERM_GAP = [350, 350, 350, 350, 360, 380, 400, 420];

const CUES: Cue[] = (() => {
  const cues: Cue[] = [
    // the brief
    { at: 0, acts: [{ t: "msg", id: "human1" }] },
    // forge picks it up
    { at: 500, acts: [{ t: "think", on: true }] },
    { at: 1400, acts: [{ t: "think", on: false }, { t: "msg", id: "forge1" }] },
    // read the fall curve
    { at: 1900, acts: [{ t: "tool", id: "read", s: "run" }] },
    { at: 2800, acts: [{ t: "tool", id: "read", s: "done" }] },
    // gravity ease-in edit
    { at: 3000, acts: [{ t: "tool", id: "edit", s: "run" }] },
    { at: 3300, acts: [{ t: "fieldEdit" }] },
    { at: 4200, acts: [{ t: "tool", id: "edit", s: "done" }, { t: "badge", which: "field" }] },
    // checkout v2 — the write block takes the stage
    { at: 4250, acts: [{ t: "tab", tab: "checkout" }] },
  ];
  // type the checkout diff
  let at = 4600;
  TYPED_MS.forEach((_, i) => {
    if (i > 0) at += TYPED_MS[i - 1];
    cues.push({ at, acts: [{ t: "type" }] });
  });
  at += TYPED_MS[TYPED_MS.length - 1] + 330; // let the diff settle
  cues.push({
    at,
    acts: [{ t: "badge", which: "checkout" }, { t: "tool", id: "tsc", s: "run" }],
  });
  // typecheck passes, the new file lands
  cues.push({ at: 6600, acts: [{ t: "tool", id: "tsc", s: "done" }] });
  cues.push({ at: 7250, acts: [{ t: "newFile" }] });
  // probe takes the session — output streams inline
  cues.push({ at: 7800, acts: [{ t: "tool", id: "e2e", s: "run" }, { t: "termOpen" }] });
  let tat = 8150;
  TERM_LINES.forEach((l, i) => {
    const acts: Action[] = [{ t: "termType" }];
    // the suite is green the moment its summary prints
    if (l.k === "sum") acts.push({ t: "tool", id: "e2e", s: "done" });
    cues.push({ at: tat, acts });
    tat += TERM_GAP[i] ?? 0;
  });
  // report, steer, review, hand back to the human
  cues.push({ at: 10500, acts: [{ t: "msg", id: "probe" }] });
  cues.push({ at: 11500, acts: [{ t: "msg", id: "echo" }] });
  cues.push({ at: 12300, acts: [{ t: "msg", id: "human2" }] });
  cues.push({ at: 12900, acts: [{ t: "msg", id: "forge3" }] });
  cues.push({ at: 13500, acts: [{ t: "msg", id: "approve" }] });
  // auto-approve ~3.2s after the call lands (a click beats the timer)
  cues.push({ at: 16700, acts: [{ t: "ship" }] });
  return cues;
})();

const TOTAL_MS = 18500; // last cue 16.7s + the merged-to-main tail

/* ============================================================
   Transcript primitives — plain terminal lines, no chrome
   ============================================================ */

/** A role line: the handle in its hue, then the message. Wraps like a
 *  real terminal line (hanging indent under the handle). */
function TRole({
  who,
  children,
}: {
  who: RoleId;
  children: ReactNode;
}) {
  const r = ROLE[who];
  return (
    <div className="ai-block">
      <span className="ai-role" style={{ color: r.hue }}>
        {r.name}
      </span>
      <span className="ai-txt">{children}</span>
    </div>
  );
}

/** The human's lines — typed at the prompt, ❯ and all. */
function TPrompt({ children }: { children: ReactNode }) {
  return (
    <div className="ai-block ai-you">
      <span className="ai-pr" aria-hidden>
        ❯
      </span>
      <span className="ai-txt">{children}</span>
    </div>
  );
}

/** A ⏺ tool row — one line, live state at its end. */
function TTool({
  label,
  state,
}: {
  label: string;
  state: ToolState;
}) {
  return (
    <div className="ai-tool" data-s={state}>
      <span className="ai-tool-b" aria-hidden>
        ⏺
      </span>
      <span className="ai-tool-label">{label}</span>
      <span className="ai-tool-st" aria-hidden>
        {state === "run" ? "…" : "✓"}
      </span>
    </div>
  );
}

/** A ⎿ result row — the tool's outcome, one indent in. */
function TSub({ children }: { children: ReactNode }) {
  return (
    <div className="ai-sub">
      <span className="ai-sub-b" aria-hidden>
        ⎿
      </span>
      <span className="ai-txt">{children}</span>
    </div>
  );
}

/** A typed diff line — `+`/`−` gutters on tinted rows, optional caret. */
function TDiffLine({
  kind,
  text,
  caret,
}: {
  kind: "add" | "del" | "ctx";
  text: string;
  caret?: boolean;
}) {
  return (
    <div className={"ai-dl is-" + kind}>
      <span className="ai-gut" aria-hidden>
        {kind === "ctx" ? " " : kind === "add" ? "+" : "−"}
      </span>
      <span className="ai-txt">
        {text}
        {caret && <span className="ai-caret" aria-hidden />}
      </span>
    </div>
  );
}

/* ============================================================
   The section
   ============================================================ */

type Mode = "armed" | "playing" | "done";

export function AgentIDE() {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const consoleRef = useRef<HTMLDivElement>(null);

  /* The transcript rides its own scroll — the newest line always
   * sits at the bottom, exactly like a live terminal. */
  useEffect(() => {
    const el = consoleRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [state]);

  const [mode, setMode] = useState<Mode>("armed");
  const modeRef = useRef<Mode>("armed");
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = !!useReducedMotion();

  const s = reduced ? FINAL : state;
  const started = mode !== "armed" || reduced;
  const beamPaused = !started || s.shipped;
  const has = (id: MsgId) => s.msgs.includes(id);

  /* Trigger: start the session as soon as the terminal scrolls into
     view (>=20% — the visitor should see it working immediately),
     replay after a full exit + re-entry. */
  useEffect(() => {
    if (reduced) return;
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.2) {
            if (modeRef.current === "armed") {
              modeRef.current = "playing";
              setMode("playing");
            }
          } else if (e.intersectionRatio === 0) {
            if (modeRef.current !== "armed") {
              modeRef.current = "armed";
              setMode("armed");
              dispatch({ t: "reset" });
            }
          }
        }
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  /* The player — one timer chain over the cue list. */
  useEffect(() => {
    if (reduced || mode !== "playing") return;
    const timers = CUES.map((c) =>
      window.setTimeout(() => {
        c.acts.forEach((a) => dispatch(a));
      }, c.at),
    );
    const end = window.setTimeout(() => {
      modeRef.current = "done";
      setMode("done");
    }, TOTAL_MS);
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearTimeout(end);
    };
  }, [mode, reduced]);

  /* The last assistant line lands just after the ship flips. */
  useEffect(() => {
    if (reduced || !state.shipped) return;
    const id = window.setTimeout(() => dispatch({ t: "msg", id: "forge2" }), 900);
    return () => window.clearTimeout(id);
  }, [state.shipped, reduced]);

  return (
    <section
      id="agent-ide"
      aria-label="Agentic development, live"
      className="ai isolate"
      ref={sectionRef}
    >
      {/* The header — on its own parallax plane above the terminal
          frame (the title drifts slightly while the stage holds
          still — the layer separation that makes the scroll feel
          dimensional). */}
      <ParallaxLayer range={20}>
        <header className="ai-headwrap">
          <RevealPiece effect="rise" duration={0.9} blur={7}>
            <p className="ai-kicker">{"\u2733\uFE0E In the loop"}</p>
          </RevealPiece>
          <RevealPiece effect="rise" delay={0.08} duration={0.9} blur={7}>
            <h2 className="ai-head">
              Spec-driven workflows
              <span className="ai-head-l2">
                The same loop I ship with — you steer it.
              </span>
            </h2>
          </RevealPiece>
        </header>
      </ParallaxLayer>

      <p className="sr-only">
        A live demo of the agentic loop, played out in a native terminal:
        you brief Forge at the prompt, the engineer agent reads and edits
        the code as inline diffs, Probe runs the tests as terminal output,
        Echo reviews the diff, you steer with one nit, and the ship is a
        y/n call at the prompt.
      </p>

      {/* The terminal frame — one window reveal taking over the stage
          slot, then holding still while the cue timeline plays out
          inside it. One flat ink slab, no IDE chrome: a titlebar, the
          scrolling transcript, and the living prompt at the foot. */}
      <WindowReveal className="ai-stage" corner="right">
        <div className="ai-frame">
          <span
            className="agent-beam-ring"
            aria-hidden
            data-paused={beamPaused ? "true" : undefined}
            style={
              {
                "--agent-beam-a": "#1a2ffb",
                "--agent-beam-b": "#6b7bff",
              } as CSSProperties
            }
          />

          {/* title bar — the window's own chrome, nothing more */}
          <div className="ai-titlebar">
            <div className="ai-tl-dots" aria-hidden>
              <span className="ai-tl-dot" />
              <span className="ai-tl-dot" />
              <span className="ai-tl-dot" />
            </div>
            <span className="ai-path">dxperience / site</span>
            <span className="ai-branch">
              <GitBranch strokeWidth={1.75} aria-hidden />
              main
            </span>
            <div className="ai-live" data-shipped={s.shipped ? "true" : undefined}>
              <span className="ai-live-dot" aria-hidden />
              <span className="ai-live-txt">
                {s.shipped ? "shipped" : "agent session"}
              </span>
            </div>
          </div>

          {/* the transcript — one native terminal, roles and results */}
          <div className="ai-body">
            <div
              className="ai-console"
              ref={consoleRef}
              aria-live="polite"
              aria-label="Agent session transcript"
            >
              {/* the brief — the human at the prompt */}
              {has("human1") && (
                <TPrompt>
                  Tighten the hero exit — agents should tumble, not slide.
                  Then ship checkout v2.
                </TPrompt>
              )}

              {/* forge picks it up — a spinner line, terminal-style */}
              {s.thinking && (
                <div className="ai-spin" role="status" aria-label="Forge is thinking">
                  <span className="ai-spin-glyph" aria-hidden>
                    ✻
                  </span>
                  forge is thinking
                  <span className="ai-ellip" aria-hidden>
                    …
                  </span>
                </div>
              )}

              {/* forge's plan */}
              {has("forge1") && (
                <TRole who="forge">
                  Reading the fall curve in critter-field-3d.tsx — plan:
                  3 edits, then tests.
                </TRole>
              )}

              {/* the read — tool row, then its result */}
              {s.tools.read !== "hidden" && (
                <>
                  <TTool label={TOOL_LABEL.read} state={s.tools.read} />
                  {s.tools.read === "done" && (
                    <TSub>214 lines · fall block at 96–118</TSub>
                  )}
                </>
              )}

              {/* the edit — tool row, then the unified diff */}
              {s.tools.edit !== "hidden" && (
                <>
                  <TTool label={TOOL_LABEL.edit} state={s.tools.edit} />
                  {s.fieldEdited && (
                    <div className="ai-diff">
                      <TSub>critter-field-3d.tsx · +2 −2</TSub>
                      <TDiffLine kind="del" text={FIELD_BASE[3]} />
                      <TDiffLine kind="del" text={FIELD_BASE[4]} />
                      <TDiffLine kind="add" text={FIELD_EDITED[3]} />
                      <TDiffLine kind="add" text={FIELD_EDITED[4]} />
                    </div>
                  )}
                </>
              )}

              {/* checkout v2 — the write block, typed line by line */}
              {s.tab === "checkout" && (
                <>
                  <TTool
                    label="Write pay-sheet.tsx — checkout v2"
                    state={s.paySheet ? "done" : "run"}
                  />
                  <div className="ai-diff">
                    <TSub>
                      pay-sheet.tsx +11{s.paySheet ? " · new file" : ""}
                    </TSub>
                    {CHECKOUT_TYPED.slice(0, s.typed).map((t, i) => (
                      <TDiffLine
                        key={i}
                        kind="add"
                        text={t}
                        caret={!s.shipped && i === s.typed - 1}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* typecheck */}
              {s.tools.tsc !== "hidden" && (
                <>
                  <TTool label={TOOL_LABEL.tsc} state={s.tools.tsc} />
                  {s.tools.tsc === "done" && <TSub>0 errors · 0.9s</TSub>}
                </>
              )}

              {/* probe's run — streamed inline, one indent in */}
              {s.tools.e2e !== "hidden" && (
                <>
                  <TTool label={TOOL_LABEL.e2e} state={s.tools.e2e} />
                  <div className="ai-term-out">
                    {TERM_LINES.slice(0, s.termTyped).map((l, i) => (
                      <div key={i} className={"ai-tl is-" + l.k}>
                        {l.k === "cmd" ? (
                          <>
                            <span className="ai-tl-p">$</span>
                            {l.text}
                          </>
                        ) : l.k === "run" ? (
                          <>
                            <span className="ai-tl-bar" aria-hidden>
                              <i />
                            </span>
                            <span>{l.text}</span>
                          </>
                        ) : l.k === "echo" ? (
                          <>
                            <span className="ai-tl-who">echo</span>
                            {l.text}
                          </>
                        ) : (
                          l.text
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* probe reports */}
              {has("probe") && (
                <TRole who="probe">
                  19/19 green. Median checkout 1.9s — down from 3.4.
                </TRole>
              )}

              {/* echo reviews — one more tool line, then the verdict */}
              {has("echo") && (
                <>
                  <TTool label="CodeRabbit review — diff walked" state="done" />
                  <TRole who="echo">
                    Focus order intact, a11y clean. Ready for your call.
                  </TRole>
                </>
              )}

              {/* the human steers — one nit */}
              {has("human2") && (
                <TPrompt>One nit — trim the pay sheet transition by 80ms.</TPrompt>
              )}

              {has("forge3") && (
                <TRole who="forge">
                  Done — spring tightened, still on-curve.
                </TRole>
              )}

              {/* the ship call — y/n at the prompt, a click beats the timer */}
              {has("approve") &&
                (s.shipped ? (
                  <div className="ai-ship">
                    <span className="ai-ship-mark" aria-hidden>
                      ✓
                    </span>
                    shipped — v2.4.0 · merged to main
                  </div>
                ) : (
                  <div className="ai-confirm">
                    <span className="ai-confirm-q">ship v2.4.0?</span>
                    <button
                      type="button"
                      className="ai-key is-y"
                      onClick={() => dispatch({ t: "ship" })}
                    >
                      y · ship it
                    </button>
                    <span className="ai-key is-n" aria-hidden>
                      n · request changes
                    </span>
                  </div>
                ))}

              {has("forge2") && (
                <TRole who="forge">
                  Merged to main. Next screen when you are.
                </TRole>
              )}
            </div>
          </div>

          {/* the living prompt — the session's bottom line. The state
              reads off the cues: thinking, awaiting the call, or idle
              on main; the checks tick green as their tools land. */}
          <div className="ai-prompt" data-shipped={s.shipped ? "true" : undefined}>
            <span className="ai-pr-glyph" aria-hidden>
              ❯
            </span>
            <span className="ai-pr-txt">
              {s.thinking
                ? "forge is thinking"
                : has("approve") && !s.shipped
                  ? "awaiting your call — y / n"
                  : s.shipped
                    ? "session idle — v2.4.0 on main"
                    : "spec-driven · you steer"}
            </span>
            <span className="ai-pr-caret" aria-hidden />
            <span className="ai-pr-status">
              <span className="ai-pr-item">
                {s.fieldEdited && !s.shipped ? "main*" : "main"}
              </span>
              <span
                className={
                  "ai-pr-item" + (s.tools.tsc === "done" ? " is-ok" : "")
                }
              >
                typecheck
              </span>
              <span
                className={
                  "ai-pr-item" + (s.tools.e2e === "done" ? " is-ok" : "")
                }
              >
                e2e 19/19
              </span>
            </span>
          </div>
        </div>
      </WindowReveal>
    </section>
  );
}
