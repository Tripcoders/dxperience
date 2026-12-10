/**
 * The agent roster — the canon shared by the hero field, the workspace,
 * the IDE and the footer. Five fuzzy critters (built by ui/fuzzy-critters,
 * the reference cast from the code prompt), each with a role in the
 * agentic build loop. The tools are the studio's real stack (Penpot,
 * Claude Code, CodeRabbit, TestSprite), so the story the sections tell
 * matches how DXPERIENCE actually ships.
 *
 * The sixth resident — the green bean — rides along in the hero pile
 * and the footer playground without a named role; every crew needs a
 * friend.
 *
 * All copy is sentence case (site rule). Keep it that way.
 */

import type { Critter } from "@/components/ui/fuzzy-critters";

export type AgentId = "atlas" | "pixel" | "forge" | "probe" | "echo";

/** One streamed line in an agent card's live terminal. */
export interface AgentLogLine {
  /** cmd = a command runs · info = progress chatter · ok = green result ·
   *  add = lines landed · ask = the agent needs the human. */
  k: "cmd" | "info" | "ok" | "add" | "ask";
  t: string;
}

export interface AgentSpec extends Critter {
  id: AgentId;
  /** Display name — capitalized brand-ish name. */
  name: string;
  /** The role, sentence case, no period. */
  role: string;
  /** One line of what it actually does, sentence case. */
  line: string;
  /** Accent color — beams, links, glows on light surfaces. */
  hue: string;
  /** Glow color — the hue that reads on the dark hero canvas. */
  glow: string;
  /** Tool chips this agent runs (MCP servers + custom skills). */
  tools: string[];
  /** The card terminal's script — streamed line by line while it works. */
  logs: AgentLogLine[];
}

export const AGENTS: AgentSpec[] = [
  {
    id: "atlas",
    name: "Atlas",
    role: "The architect",
    line: "Turns the brief into a plan — tasks, screens, acceptance criteria.",
    shape: "cloud",
    colors: ["#f0bc14", "#ffdc64"],
    eyes: "dashes",
    size: 1.08,
    hue: "#f0bc14",
    glow: "#ffdc64",
    tools: ["Penpot MCP", "Skill: planner"],
    logs: [
      { k: "cmd", t: "parse brief.md" },
      { k: "info", t: "3 tasks · 9 screens" },
      { k: "ok", t: "acceptance criteria locked" },
      { k: "info", t: "penpot board synced" },
      { k: "ask", t: "plan v1 ready — approve to build" },
    ],
  },
  {
    id: "pixel",
    name: "Pixel",
    role: "The designer",
    line: "Shapes the flows in Penpot and iterates until they feel inevitable.",
    shape: "flower",
    colors: ["#e26a9d", "#ffbdd9"],
    eyes: "short",
    size: 0.86,
    hue: "#e26a9d",
    glow: "#ffbdd9",
    tools: ["Penpot MCP", "Skill: design-system"],
    logs: [
      { k: "cmd", t: "penpot.open(flow-v4)" },
      { k: "info", t: "grid tokens synced" },
      { k: "add", t: "3 screens · motion spec" },
      { k: "ok", t: "design review passed" },
      { k: "info", t: "handoff notes → forge" },
    ],
  },
  {
    id: "forge",
    name: "Forge",
    role: "The engineer",
    line: "Turns each screen into typed React and builds screen after screen.",
    shape: "cube",
    colors: ["#2e7ed6", "#b3e0ff"],
    eyes: "pills",
    size: 1.22,
    hue: "#2e7ed6",
    glow: "#b3e0ff",
    tools: ["Claude Code", "Skill: react-ts"],
    logs: [
      { k: "cmd", t: "claude code — checkout v2" },
      { k: "add", t: "Cart.tsx +142" },
      { k: "add", t: "pay-sheet.tsx +86" },
      { k: "info", t: "typecheck clean" },
      { k: "ok", t: "build green · 0 errors" },
    ],
  },
  {
    id: "probe",
    name: "Probe",
    role: "The tester",
    line: "Exercises every flow against real personas, at real scale.",
    shape: "triangle",
    colors: ["#fc3b2f", "#ffa89c"],
    eyes: "short",
    size: 1.05,
    hue: "#fc3b2f",
    glow: "#ffa89c",
    tools: ["TestSprite", "Skill: e2e"],
    logs: [
      { k: "cmd", t: "testsprite run e2e" },
      { k: "ok", t: "PASS cart math (12)" },
      { k: "ok", t: "PASS 3ds timeout (2)" },
      { k: "ok", t: "19/19 green · 1.9s" },
    ],
  },
  {
    id: "echo",
    name: "Echo",
    role: "The reviewer",
    line: "Walks every diff before a human reads it — logic, structure, a11y.",
    shape: "puff",
    colors: ["#a88cf0", "#e6dcff"],
    eyes: "pills",
    size: 0.95,
    hue: "#a88cf0",
    glow: "#e6dcff",
    tools: ["CodeRabbit", "Skill: a11y"],
    logs: [
      { k: "cmd", t: "coderabbit walk diff" },
      { k: "info", t: "focus order nit found" },
      { k: "ok", t: "patched in 41s" },
      { k: "ok", t: "a11y sweep clean" },
    ],
  },
];

export const agentById = (id: AgentId): AgentSpec =>
  AGENTS.find((a) => a.id === id) as AgentSpec;

/** The human in the loop — presented with the real avatar photo. */
export const HUMAN = {
  name: "You",
  role: "The director",
  line: "Steer, approve, redirect — the loop keeps you in it.",
  avatar: "/media/avatar.png",
} as const;

/** The director's terminal is a REAL console — every beat is a command
 *  the human typed and the machine's reply. `cmd` lines are typed by the
 *  director, `out` lines are the machine replying, `ok` lines are green
 *  confirmations, `ask` lines are the machine asking for the human. */
export type HumanFeedId =
  | "brief"
  | "reviewing"
  | "planOk"
  | "install"
  | "installOut"
  | "backend"
  | "backendOut"
  | "shipCall"
  | "shipped";

export interface HumanTermLine {
  k: "cmd" | "out" | "ok" | "ask";
  t: string;
}

/** The director's terminal script, keyed by feed beat. */
export const HUMAN_TERM: Record<HumanFeedId, HumanTermLine[]> = {
  brief: [
    { k: "cmd", t: 'dx brief "ship checkout v2 tonight"' },
    { k: "out", t: "brief dispatched → atlas · pixel · forge · probe · echo" },
  ],
  /* the plan review — the pending half renders while atlas' plan is
     being walked, the approved half swaps in on the director's call */
  reviewing: [
    { k: "cmd", t: "atlas plan --diff" },
    { k: "ask", t: "plan v1 received — 3 files · 9 screens — reviewing…" },
  ],
  planOk: [
    { k: "cmd", t: "dx approve --plan" },
    { k: "ok", t: "plan approved — build unblocked" },
  ],
  /* the frontend commands — dependencies in, build out */
  install: [{ k: "cmd", t: "npm install && npm run build" }],
  installOut: [
    { k: "out", t: "added 312 packages in 1.2s" },
    { k: "ok", t: "build passing — 0 errors · 41 modules" },
  ],
  /* the backend processes — api restart + health probe */
  backend: [{ k: "cmd", t: "pm2 restart api --update-env && curl -s :4000/health" }],
  backendOut: [
    { k: "out", t: "api restarted — 2 processes online" },
    { k: "ok", t: "health 200 OK · p95 41ms · 0 errors" },
  ],
  shipCall: [{ k: "cmd", t: "dx approve --release v2.4.0" }],
  shipped: [
    { k: "ok", t: "approved — releasing v2.4.0 to main" },
    { k: "ok", t: "shipped — v2.4.0 live · 5 agents · 1 loop" },
  ],
};
