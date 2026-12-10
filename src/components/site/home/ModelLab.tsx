"use client";

/**
 * MODEL LAB — the provider arena (the Brought to Life visual).
 *
 * A live model-comparison console: a spec streams in, four providers —
 * Claude Code, OpenAI (Codex), Grok, DeepSeek — race the same brief in
 * real time, each in its own big terminal block (the 2×2 board). Every
 * card is its own mini terminal: the provider's real logo in a clean
 * circle, the app it selected, the model it locked, the IDE it is
 * driving, its reasoning depth, THE TASK LANE IT WINS (its best-for
 * tag — the arena's whole point: the best model per task, never one
 * model for everything), and live run metrics — throughput, cost and
 * criteria met — streaming while it works. When it lands, its
 * benchmark bars — SWE-bench, HumanEval — fill to the pass mark.
 * Scores land, the best output is declared (with the reason it won)
 * and auto-served, and the human can override at any time by clicking
 * a card — the manual pick sticks ("your pick").
 *
 * THE BORDER BEAMS are the border-beam package's own — every card is
 * wrapped in <BorderBeam size="md" colorVariant="colorful">, added as
 * is: the package's traveling colorful glow circulates each card's
 * rounded perimeter while the terminal itself stays strictly
 * monochrome (the codex.md register: flat ink surfaces, hairlines,
 * quiet gray glyphs — color lives only in the beams' motion).
 *
 * The race is a cue timeline (setTimeout chain) — no per-frame DOM
 * writes — gated by an IntersectionObserver that only stops the show
 * after the console has been fully off-screen for 800ms, so scrolling
 * around the section can never glitch the race. Reduced motion renders
 * the settled board statically; the manual pick still works.
 *
 * Styles: ./model-lab.css (window chrome `ml-`, arena `ma-`).
 */

import { useEffect, useReducer, useRef, useState } from "react";
import { BorderBeam, type BorderBeamColorVariant } from "@/components/ui/border-beam";
import { Noise } from "@/components/ui/noise";
import "./model-lab.css";

/* ============================================================
   The providers
   ============================================================ */

type PId = "claude" | "openai" | "grok" | "deepseek";

interface Bench {
  /** Short benchmark label shown in the card. */
  label: string;
  /** The provider's score, 0–100. */
  pct: number;
  /** The pass mark — a tick lands when the bar clears it. */
  pass: number;
}

interface Provider {
  id: PId;
  name: string;
  /** The app being used from the provider (Claude Code, Codex, …). */
  app: string;
  model: string;
  /** The IDE / tooling the agent selected to drive. */
  ide: string;
  /** Reasoning depth, 0–5 dots — which one reasons more. */
  think: number;
  /** The reasoning mode's name. */
  reasoning: string;
  /** The task lane this model wins — the arena's whole point: the
   *  best model for the task, never one model for everything. Shown
   *  as the card's own tag. */
  bestFor: string;
  /** Live throughput band while working (tokens/sec) — the card's
   *  meter wobbles inside it as the model streams. */
  tps: [number, number];
  /** The run's cost (USD) — the economy lane, shown with the metrics. */
  cost: number;
  chatter: string[];
  /** The card's output tail — the provider's signature output lines,
   *  revealed as it works and complete when it lands. */
  outs: string[];
  /** The benchmarks the output is graded against. */
  bench: [Bench, Bench];
}

const PROVIDERS: Provider[] = [
  {
    id: "claude",
    name: "Claude Code",
    app: "claude code",
    model: "sonnet 4.6",
    ide: "cursor·cli",
    think: 5,
    reasoning: "extended",
    /* The lane it wins — deepest refactor work. */
    bestFor: "deep refactors",
    tps: [46, 72],
    cost: 0.42,
    chatter: [
      "reading spec…",
      "planning 3 edits…",
      "pay-sheet.tsx drafted",
      "3DS edge handled ✓",
    ],
    outs: ["pay-sheet.tsx +86", "cart math ✓", "19/19 green"],
    bench: [
      { label: "swe", pct: 82, pass: 70 },
      { label: "hval", pct: 94, pass: 80 },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    app: "codex",
    model: "gpt-5.2-codex",
    ide: "codex cli",
    think: 4,
    reasoning: "high",
    bestFor: "a11y + polish",
    tps: [64, 94],
    cost: 0.31,
    chatter: [
      "routing → codex…",
      "sandbox scaffold…",
      "a11y sweep running…",
      "cart refactor ✓",
    ],
    outs: ["checkout.tsx +74", "a11y pass ✓", "18/19 · 1 flaky"],
    bench: [
      { label: "swe", pct: 76, pass: 70 },
      { label: "hval", pct: 96, pass: 80 },
    ],
  },
  {
    id: "grok",
    name: "Grok",
    app: "grok code",
    model: "code 4.1",
    ide: "cursor",
    think: 2,
    reasoning: "fast",
    bestFor: "speed passes",
    tps: [98, 142],
    cost: 0.12,
    chatter: [
      "tokenizing…",
      "red-team pass…",
      "copy sharpened…",
      "edge case ✓",
    ],
    outs: ["copy v2 +42", "red-team ✓", "16/19 · 3 nits"],
    bench: [
      { label: "swe", pct: 66, pass: 70 },
      { label: "hval", pct: 89, pass: 80 },
    ],
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    app: "api",
    model: "v3.2",
    ide: "vscode·cli",
    think: 3,
    reasoning: "r1 chain",
    bestFor: "cost runs",
    tps: [56, 82],
    cost: 0.06,
    /* DeepSeek's blue. */
    chatter: [
      "loading spec…",
      "reasoning chain…",
      "unit tests 12…",
      "types clean ✓",
    ],
    outs: ["cart.tsx +69", "types clean ✓", "19/19 green"],
    bench: [
      { label: "swe", pct: 64, pass: 70 },
      { label: "hval", pct: 92, pass: 80 },
    ],
  },
];

const byId = (id: PId) => PROVIDERS.find((p) => p.id === id) as Provider;

/* ============================================================
   The arena's visual identities — every provider container carries
   its own beam color family and its own circulation direction, so
   the 2×2 board never reads as four copies of one card: each model
   keeps its own character (Claude warm, OpenAI icy, Grok candy,
   DeepSeek oceanic) and the beams alternate clockwise and
   anti-clockwise across the board — every adjacent pair circulates
   against each other, the arena in motion without a single pixel
   of the terminals themselves moving.
   ============================================================ */

interface BeamSpec {
  /** The beam's color family (the border-beam package's variants). */
  colorVariant: BorderBeamColorVariant;
  /** The beam's rotation direction — true: clockwise (the package's
   *  default spin), false: anti-clockwise (the spin keyframe
   *  overridden to sweep negative). */
  clockwise: boolean;
  /** The beam's circulation period — staggered so the four rings
   *  never sync into one metronome. */
  duration: number;
}

const BEAMS: Record<PId, BeamSpec> = {
  /* Anthropic's warm register — the sunburst brand. */
  claude: { colorVariant: "sunset", clockwise: true, duration: 2.3 },
  /* OpenAI's cool, clinical polish. */
  openai: { colorVariant: "ice", clockwise: false, duration: 2.0 },
  /* xAI's hot pink edge. */
  grok: { colorVariant: "candy", clockwise: false, duration: 1.7 },
  /* DeepSeek's oceanic depth. */
  deepseek: { colorVariant: "ocean", clockwise: true, duration: 2.6 },
};

/* ============================================================
   The race card deck — three specs cycle, each with its own
   finish order (speed) and scores (quality). Fastest is rarely
   best; that is the whole point of the stretch test.
   ============================================================ */

interface RaceSpec {
  spec: string;
  criteria: number;
  /** Why the winner won — the verdict's reason, shown with the score. */
  why: string;
  /** score = output quality · s = seconds to finish. */
  results: Record<PId, { score: number; s: number }>;
}

const CYCLES: RaceSpec[] = [
  {
    spec: "checkout-v2.md",
    criteria: 14,
    why: "cleanest math + 3DS edge",
    results: {
      claude: { score: 96, s: 5.8 },
      openai: { score: 91, s: 5.1 },
      grok: { score: 84, s: 3.4 },
      deepseek: { score: 79, s: 2.9 },
    },
  },
  {
    spec: "hero-exit.spec.md",
    criteria: 9,
    why: "motion nuance + timing",
    results: {
      claude: { score: 93, s: 4.9 },
      deepseek: { score: 87, s: 3.1 },
      openai: { score: 85, s: 5.6 },
      grok: { score: 80, s: 2.7 },
    },
  },
  {
    spec: "search-rerank.md",
    criteria: 11,
    why: "relevance recall 0.94",
    results: {
      openai: { score: 94, s: 4.7 },
      claude: { score: 90, s: 5.2 },
      grok: { score: 88, s: 4.1 },
      deepseek: { score: 81, s: 2.8 },
    },
  },
];

const winnerOf = (race: RaceSpec): PId =>
  (Object.keys(race.results) as PId[]).reduce((best, id) =>
    race.results[id].score > race.results[best].score ? id : best,
  );

/* ============================================================
   Timeline
   ============================================================ */

const SPEC_AT = 1500; // cmd line → spec line
const RACE_AT = 2700; // spec line → race starts (beams on)
const VERDICT_AFTER = 2000; // last finish → verdict
const HOLD_AFTER = 6800; // verdict → next cycle
const CHATTER_MS = 2500; // chatter tick while working
/** Finish-time pacing — the recorded race seconds play out ~90%
 * slower on screen so every state (chatter, landing, scoring) breathes
 * and the race reads as deliberate work, never a sprint. */
const FINISH_PACE = 1.9;
/** Score count-up: four timed steps to the final number. */
const SCORE_STEPS = [0.42, 0.72, 0.91, 1];

/* ============================================================
   State machine
   ============================================================ */

interface MAState {
  cycle: number;
  cmdOn: boolean;
  specOn: boolean;
  racing: boolean;
  finished: PId[];
  shown: Record<PId, number>;
  verdictOn: boolean;
  winner: PId | null;
  serving: PId | null;
  /** The user's sticky manual pick — overrides auto-serve. */
  manual: PId | null;
  tick: number;
}

type Action =
  | { t: "reset"; cycle: number }
  | { t: "cmd" }
  | { t: "spec" }
  | { t: "race" }
  | { t: "finish"; id: PId }
  | { t: "step"; id: PId; val: number }
  | { t: "verdict" }
  | { t: "tick" }
  | { t: "pick"; id: PId };

const zeroShown = (): Record<PId, number> => ({
  claude: 0,
  openai: 0,
  grok: 0,
  deepseek: 0,
});

const INITIAL: MAState = {
  cycle: 0,
  cmdOn: false,
  specOn: false,
  racing: false,
  finished: [],
  shown: zeroShown(),
  verdictOn: false,
  winner: null,
  serving: null,
  manual: null,
  tick: 0,
};

function settled(state: MAState, cycle: number): MAState {
  const race = CYCLES[cycle];
  const winner = winnerOf(race);
  return {
    ...state,
    cycle,
    cmdOn: true,
    specOn: true,
    racing: false,
    finished: PROVIDERS.map((p) => p.id),
    shown: Object.fromEntries(
      PROVIDERS.map((p) => [p.id, race.results[p.id].score]),
    ) as Record<PId, number>,
    verdictOn: true,
    winner,
    serving: state.manual ?? winner,
  };
}

function reducer(s: MAState, a: Action): MAState {
  switch (a.t) {
    case "reset":
      return {
        ...INITIAL,
        cycle: a.cycle,
        manual: s.manual,
        // A manual pick keeps serving through the next race — the human's
        // choice survives the board clearing; only auto picks wait for a
        // fresh verdict.
        serving: s.manual ?? null,
      };
    case "cmd":
      return { ...s, cmdOn: true };
    case "spec":
      return { ...s, specOn: true };
    case "race":
      return { ...s, racing: true };
    case "finish":
      return s.finished.includes(a.id)
        ? s
        : { ...s, finished: [...s.finished, a.id] };
    case "step":
      return { ...s, shown: { ...s.shown, [a.id]: a.val } };
    case "verdict": {
      const winner = winnerOf(CYCLES[s.cycle]);
      return {
        ...s,
        verdictOn: true,
        winner,
        serving: s.manual ?? winner,
      };
    }
    case "tick":
      return { ...s, tick: s.tick + 1 };
    case "pick":
      return { ...s, manual: a.id, serving: a.id };
  }
}

/* ============================================================
   Provider logos — the real marks, transparent, currentColor, each in
   its provider's own brand color. No chip fills, no borders — the clean
   mark in a plain circle is the whole avatar.
   ============================================================ */

const LOGO: Record<PId, { vb: string; d: string }> = {
  /* Anthropic's sunburst mark. */
  claude: {
    vb: "0 0 24 24",
    d: "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z",
  },
  openai: {
    vb: "0 0 24 24",
    d: "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z",
  },
  grok: {
    vb: "0 0 256 246",
    d: "M63.83 56.843c27.469-27.48 67.635-34.865 101.712-21.87l2.314.917c7.645 2.844 14.309 6.89 19.507 10.651l-28.857 13.342c-26.869-11.286-57.649-3.609-76.435 15.2c-25.405 25.414-30.539 69.484-.764 97.96L0 245.764c4.296-5.923 9.457-11.573 14.75-17.178l5.815-6.13l2.608-2.774c15.53-16.655 28.81-33.77 20.496-56.709l-.766-1.98c-14.592-35.497-6.094-77.096 20.928-104.15m156.956-21.587L256 0l-10.128 14.069c-21.094 29.716-30.456 48.424-21.11 88.659l-.065-.065c7.23 30.728-.503 64.803-25.472 89.802c-31.478 31.538-81.852 38.558-123.336 10.17l28.923-13.407c26.476 10.41 55.442 5.839 76.26-15.003c20.818-20.844 25.493-51.2 15.03-76.462c-1.989-4.79-7.952-5.992-12.125-2.909L98.87 157.755L220.786 35.147z",
  },
  deepseek: {
    vb: "0 0 256 189",
    d: "M253.314 15.812c-2.711-1.329-3.88 1.203-5.465 2.49c-.542.414-1.001.954-1.46 1.452c-3.963 4.232-8.594 7.013-14.643 6.68c-8.845-.497-16.396 2.284-23.071 9.048c-1.419-8.341-6.133-13.322-13.309-16.517c-3.754-1.66-7.55-3.32-10.179-6.931c-1.836-2.572-2.336-5.436-3.254-8.258c-.584-1.702-1.168-3.445-3.13-3.736c-2.127-.331-2.961 1.452-3.796 2.947c-3.337 6.101-4.63 12.824-4.506 19.63c.292 15.315 6.759 27.515 19.608 36.19c1.46.995 1.836 1.99 1.377 3.444c-.876 2.988-1.92 5.893-2.837 8.88c-.584 1.91-1.46 2.325-3.504 1.494c-7.051-2.945-13.142-7.304-18.524-12.574c-9.136-8.84-17.397-18.592-27.701-26.228a121 121 0 0 0-7.343-5.022c-10.513-10.209 1.377-18.593 4.13-19.588c2.879-1.038 1.002-4.607-8.302-4.565s-17.814 3.154-28.66 7.304c-1.586.623-3.255 1.079-4.966 1.452c-9.845-1.867-20.066-2.283-30.747-1.079c-20.108 2.241-36.17 11.745-47.976 27.972C.872 59.802-2.466 81.963 1.623 105.079c4.297 24.36 16.729 44.53 35.837 60.301c19.816 16.35 42.637 24.36 68.67 22.825c15.81-.913 33.416-3.029 53.275-19.837c5.005 2.49 10.262 3.486 18.982 4.233c6.717.623 13.183-.332 18.19-1.369c7.842-1.66 7.3-8.923 4.464-10.25c-22.988-10.708-17.94-6.35-22.529-9.878c11.681-13.82 29.287-28.18 36.17-74.702c.543-3.693.084-6.018 0-9.006c-.041-1.825.376-2.53 2.462-2.739c5.757-.664 11.348-2.24 16.48-5.062c14.893-8.134 20.9-21.498 22.318-37.517c.21-2.449-.041-4.98-2.628-6.266M123.526 159.985c-22.278-17.513-33.083-23.282-37.547-23.033c-4.172.25-3.42 5.022-2.503 8.135c.96 3.07 2.211 5.187 3.963 7.884c1.21 1.785 2.045 4.44-1.21 6.433c-7.175 4.44-19.65-1.494-20.234-1.784c-14.518-8.55-26.658-19.839-35.21-35.276c-8.261-14.858-13.058-30.794-13.851-47.81c-.21-4.107 1-5.56 5.09-6.307c5.38-.996 10.93-1.204 16.311-.416C61.073 71.131 80.43 81.3 96.66 97.401c9.261 9.172 16.27 20.129 23.488 30.836c7.676 11.37 15.936 22.203 26.45 31.084c3.712 3.112 6.674 5.478 9.511 7.221c-8.552.955-22.82 1.163-32.582-6.557m10.68-68.684a3.27 3.27 0 0 1 3.296-3.278c.418 0 .793.082 1.127.206c.46.167.876.416 1.21.789c.584.581.918 1.41.918 2.283a3.267 3.267 0 0 1-3.296 3.278c-1.835 0-3.254-1.452-3.254-3.278m33.167 17.016c-2.128.872-4.255 1.618-6.3 1.701c-3.17.166-6.633-1.121-8.51-2.698c-2.92-2.449-5.006-3.817-5.882-8.092c-.376-1.826-.167-4.649.167-6.267c.75-3.486-.084-5.726-2.545-7.76c-2.003-1.661-4.548-2.117-7.343-2.117c-1.043 0-2.002-.457-2.712-.83c-1.168-.581-2.127-2.034-1.21-3.818c.293-.58 1.711-1.992 2.045-2.24c3.797-2.16 8.177-1.453 12.224.165c3.755 1.535 6.592 4.358 10.68 8.341c4.172 4.814 4.923 6.143 7.3 9.753c1.879 2.822 3.59 5.727 4.757 9.048c.71 2.075-.209 3.776-2.67 4.814z",
  },
};

function ProviderLogo({ id }: { id: PId }) {
  const logo = LOGO[id];
  return (
    <svg viewBox={logo.vb} fill="currentColor" aria-hidden>
      <path d={logo.d} />
    </svg>
  );
}

/* ============================================================
   The section
   ============================================================ */

export function ModelLab() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const [reduced, setReduced] = useState(false);
  /** manual pick survives view cycles — keep it in a ref mirror for
   *  the reduced-motion settled render */
  const manualRef = useRef<PId | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const upd = () => setReduced(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  /* The race — one cue chain per cycle. The chain is built fresh each
   * cycle from the spec's own finish times, so cards, meters, scores
   * and the verdict can never drift apart. */
  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    let timers: number[] = [];
    let chatter: number | undefined;
    let visible = false;
    let hideTimer = 0;
    let io: IntersectionObserver | null = null;
    let cycle = 0;

    const clearAll = () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
      if (chatter !== undefined) window.clearInterval(chatter);
      chatter = undefined;
    };

    const runCycle = () => {
      const race = CYCLES[cycle];
      dispatch({ t: "reset", cycle });

      const at = (ms: number, fn: () => void) =>
        timers.push(window.setTimeout(fn, ms));

      at(150, () => dispatch({ t: "cmd" }));
      at(SPEC_AT, () => dispatch({ t: "spec" }));
      at(RACE_AT, () => {
        dispatch({ t: "race" });
        chatter = window.setInterval(() => dispatch({ t: "tick" }), CHATTER_MS);
      });

      /* Each provider finishes at its own time; the score counts up
       * in four short steps right after. */
      let lastFinish = RACE_AT;
      for (const p of PROVIDERS) {
        const { score, s } = race.results[p.id];
        const finAt = RACE_AT + s * 1000 * FINISH_PACE;
        lastFinish = Math.max(lastFinish, finAt);
        at(finAt, () => dispatch({ t: "finish", id: p.id }));
        SCORE_STEPS.forEach((f, i) => {
          at(finAt + 240 + i * 260, () =>
            dispatch({ t: "step", id: p.id, val: Math.round(score * f) }),
          );
        });
      }

      at(lastFinish + VERDICT_AFTER, () => dispatch({ t: "verdict" }));
      at(lastFinish + VERDICT_AFTER + HOLD_AFTER, () => {
        cycle = (cycle + 1) % CYCLES.length;
        runCycle();
      });
    };

    const start = () => {
      clearAll();
      runCycle();
    };
    const stop = () => {
      clearAll();
    };

    /* Enter/leave — start on first sight, stop only after being fully
     * off-screen for 800ms (a quick scroll-by never glitches the
     * race; coming back restarts the current spec fresh). */
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            window.clearTimeout(hideTimer);
            if (!visible) {
              visible = true;
              start();
            }
          } else {
            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
              visible = false;
              stop();
            }, 800);
          }
        }
      },
      { threshold: 0.2 },
    );
    io.observe(root);

    return () => {
      io?.disconnect();
      window.clearTimeout(hideTimer);
      clearAll();
    };
  }, [reduced]);

  const race = CYCLES[state.cycle];
  const winner = state.winner ?? winnerOf(race);
  const serving = state.serving;
  const manual = state.manual;
  const settledState = reduced ? settled(state, 0) : null;
  const s = settledState ?? state;

  const pick = (id: PId) => {
    manualRef.current = id;
    dispatch({ t: "pick", id });
  };

  const statusLine = serving
    ? manual && serving === manual
      ? manual === winner && s.verdictOn
        ? `serving ${byId(serving).name} — your pick · best output ${race.results[winner].score} (${race.why})`
        : `serving ${byId(serving).name} — your pick${s.verdictOn ? ` · auto suggests ${byId(winner).name} ${race.results[winner].score}` : ""}`
      : `serving ${byId(serving).name} — best output ${race.results[winner].score} · ${race.why}`
    : "warming the arena…";

  const wb = byId(winner).bench;

  return (
    <div
      ref={rootRef}
      className="model-lab"
      role="group"
      aria-label="Live model comparison arena"
      /* The arena is a terminal surface — hovering it swaps the custom
         cursor for the native text caret (see Cursor / globals.css). */
      data-cursor="text"
    >
      <div className="ml-window">
        <div className="ml-head">
          <span className="ml-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="ml-title">
            director@dxperience
            <span className="ml-path">~/model-arena</span>
          </span>
          <span className="ml-badge">bedrock · live</span>
        </div>

        <div className="ma-body">
          {/* The spec strip — the brief streaming in, then the verdict. */}
          <div className="ma-lines" aria-hidden={undefined}>
            <div className="ma-line ma-cmd" data-on={s.cmdOn || undefined}>
              <span className="ma-prefix">$</span>
              dx arena --spec {race.spec}
            </div>
            <div className="ma-line ma-ok" data-on={s.specOn || undefined}>
              <span className="ma-prefix">✓</span>
              spec locked — {race.criteria} criteria · {PROVIDERS.length} providers racing
            </div>
            <div className="ma-line ma-verdict" data-on={s.verdictOn || undefined}>
              <span className="ma-prefix">»</span>
              best output → {byId(winner).name} · {race.results[winner].score} · {race.why} ·
              {wb[0].label} {wb[0].pct}% {wb[0].pct >= wb[0].pass ? "✓" : "✗"}{" "}
              {wb[1].label} {wb[1].pct}% {wb[1].pct >= wb[1].pass ? "✓" : "✗"} —
              auto-serving
              {manual && manual !== winner ? ` (${byId(manual).name} overridden)` : ""}
            </div>
          </div>

          {/* The arena — one card per provider, each wrapped in the
              border-beam package's traveling glow in ITS OWN color
              family (Claude sunset, OpenAI ice, Grok candy, DeepSeek
              ocean), and — the arena's motion signature — the beams
              CIRCULATE IN OPPOSITE DIRECTIONS: Claude and DeepSeek
              sweep clockwise, OpenAI and Grok sweep anti-clockwise, so
              every adjacent pair on the 2×2 board moves against each
              other. The terminal cards themselves stay strictly
              monochrome and still. */}
          <div className="ma-grid" role="group" aria-label="Providers racing">
            {PROVIDERS.map((p, idx) => {
              const result = race.results[p.id];
              const done = s.finished.includes(p.id);
              const working = s.racing && !done;
              const score = s.shown[p.id];
              const isWinner = s.verdictOn && winner === p.id;
              const isServing = serving === p.id;
              const beam = BEAMS[p.id];
              /* Live throughput — the card's own band, wobbled per tick
                 so the meter reads as a live stream. */
              const tpsNow = Math.round(
                p.tps[0] +
                  (p.tps[1] - p.tps[0]) *
                    (0.5 + 0.5 * Math.sin(s.tick * 1.7 + idx * 2.3)),
              );
              /* Criteria met — ticks up while it works, full at the
                 finish. */
              const critNow = working
                ? Math.max(1, Math.min(race.criteria - 1, 1 + (s.tick % race.criteria)))
                : done
                  ? race.criteria
                  : 0;
              return (
                <div key={p.id} className="ma-beam-slot">
                  {/* The border-beam package — its own color family per
                      provider, its own period, and for the
                      anti-clockwise pair the spin keyframe overridden
                      through the package's css hook: the same ring,
                      sweeping the other way. */}
                  <BorderBeam
                    size="md"
                    colorVariant={beam.colorVariant}
                    duration={beam.duration}
                    className="ma-beam-wrap"
                    css={
                      beam.clockwise
                        ? undefined
                        : `@keyframes beam-spin-{id} { to { --beam-angle-{id}: -360deg; } }`
                    }
                  >
                <button
                  type="button"
                  className="ma-card"
                  data-working={working || undefined}
                  data-done={done || undefined}
                  data-winner={isWinner || undefined}
                  data-serving={isServing || undefined}
                  aria-pressed={isServing}
                  aria-label={`${p.name}, ${p.model}, best for ${p.bestFor}${done ? `, score ${result.score}, finished in ${result.s} seconds` : ", still generating"}. ${isServing ? "Currently serving." : "Tap to serve this model."}`}
                  onClick={() => pick(p.id)}
                >
                  <span className="ma-card-top">
                    <span className="ma-ico">
                      <ProviderLogo id={p.id} />
                    </span>
                    <span className="ma-names">
                      <span className="ma-name">{p.name}</span>
                      <span className="ma-model">{p.model}</span>
                    </span>
                    {/* THE TASK LANE IT WINS — the arena's whole point. */}
                    <span className="ma-best" title={`Best for ${p.bestFor}`}>
                      <i className="ma-best-spark" aria-hidden />
                      {p.bestFor}
                    </span>
                  </span>

                  {/* The config block — the terminal's own selection readout:
                      the app it pulled from the provider, the IDE it is
                      driving, and its reasoning depth (which one reasons
                      more). */}
                  <span className="ma-config" aria-hidden>
                    <span className="ma-cfg-line">
                      <span className="ma-cfg-key">app</span>
                      <span className="ma-cfg-val">{p.app}</span>
                    </span>
                    <span className="ma-cfg-line">
                      <span className="ma-cfg-key">ide</span>
                      <span className="ma-cfg-val">{p.ide}</span>
                    </span>
                    <span className="ma-cfg-line">
                      <span className="ma-cfg-key">think</span>
                      <span className="ma-cfg-val ma-cfg-think">
                        <span className="ma-think-dots" aria-hidden>
                          {[0, 1, 2, 3, 4].map((i) => (
                            <i
                              key={i}
                              data-on={i < p.think || undefined}
                            />
                          ))}
                        </span>
                        <span className="ma-cfg-think-label">{p.reasoning}</span>
                      </span>
                    </span>
                  </span>

                  {/* The live run metrics — throughput, cost, criteria —
                      the “how it's working” readout. */}
                  <span className="ma-metrics" aria-hidden>
                    <span className="ma-metric" data-live={working || undefined}>
                      <b data-stream={working || undefined}>{working ? tpsNow : done ? p.tps[1] : "—"}</b>
                      tok/s
                    </span>
                    <span className="ma-metric">
                      <b>${p.cost.toFixed(2)}</b>
                      /run
                    </span>
                    <span className="ma-metric" data-live={working || undefined}>
                      <b>{critNow > 0 ? `${critNow}/${race.criteria}` : "—"}</b>
                      criteria
                    </span>
                  </span>

                  <span className="ma-status" data-live={working || undefined}>
                    {working
                      ? p.chatter[s.tick % p.chatter.length]
                      : done
                        ? `done ${result.s}s`
                        : "queued"}
                  </span>

                  {/* The output tail — the provider's signature lines
                      growing up from the bench like a log while it
                      works; complete when it lands. */}
                  <span className="ma-out" aria-hidden>
                    {p.outs
                      .slice(
                        0,
                        done
                          ? p.outs.length
                          : working
                            ? 1 + (s.tick % p.outs.length)
                            : 0,
                      )
                      .map((line, i) => (
                        <span key={i} className="ma-out-line">
                          {line}
                        </span>
                      ))}
                  </span>

                  {/* The benchmarks — SWE-bench and HumanEval bars filling
                      to the provider's grade when it lands; a tick when
                      the bar clears the pass mark. */}
                  <span className="ma-bench" aria-hidden>
                    {p.bench.map((b) => (
                      <span
                        key={b.label}
                        className="ma-bench-row"
                        data-pass={done && b.pct >= b.pass ? "true" : undefined}
                      >
                        <span className="ma-bench-label">{b.label}</span>
                        <span className="ma-bench-track">
                          <span
                            className="ma-bench-fill"
                            style={{
                              transform: `scaleX(${done ? b.pct / 100 : 0})`,
                            }}
                          />
                          <span
                            className="ma-bench-pass"
                            style={{ left: `${b.pass}%` }}
                          />
                        </span>
                        <span className="ma-bench-pct" data-set={done || undefined}>
                          {done ? `${b.pct}%` : "—"}
                        </span>
                      </span>
                    ))}
                  </span>

                  <span className="ma-foot">
                    <span className="ma-score" data-set={done || undefined}>
                      {done ? score : "—"}
                    </span>
                    <span className="ma-badges">
                      {isWinner && <span className="ma-chip ma-chip-best">best</span>}
                      {isServing && (
                        <span className="ma-chip ma-chip-serve">serving</span>
                      )}
                    </span>
                  </span>
                </button>
                  </BorderBeam>
                </div>
              );
            })}
          </div>

          {/* The status bar — who is serving and why, plus the task-fit
              map (the best model per lane). */}
          <div className="ma-statusbar">
            <span className="ma-sb-live" aria-hidden>
              <i />
            </span>
            <span className="ma-sb-main">{statusLine}</span>
            <span className="ma-sb-fit" aria-hidden>
              refactors·claude&nbsp;&nbsp;speed·grok&nbsp;&nbsp;cost·deepseek&nbsp;&nbsp;a11y·openai
            </span>
            <span className="ma-sb-right">spec {race.spec}</span>
          </div>
        </div>

        {/* Screen-reader live region — the race narrated. */}
        <p className="sr-only" aria-live="polite">
          {s.verdictOn
            ? `Race finished. Best output: ${byId(winner).name}, score ${race.results[winner].score}. ${statusLine}`
            : s.racing
              ? "Providers are generating outputs."
              : ""}
        </p>

        {/* A faint living grain over the arena window — the same film
            register as the team room, gentle on the flat ink. */}
        <Noise opacity={0.24} fps={14} size={1} blendMode="soft-light" />
      </div>
    </div>
  );
}
