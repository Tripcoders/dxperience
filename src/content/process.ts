export interface ProcessStep {
  index: string;
  title: string;
  detail: string;
}

/** The 5-step methodology from the source About page, elevated. */
export const processSteps: ProcessStep[] = [
  {
    index: "01",
    title: "Audit & AI strategy",
    detail:
      "A forensic pass over the technical estate: architecture, dependency health, data readiness and instrumented user flows. Every AI integration point is scored against feasibility and business value, technical debt is mapped to its blast radius, and the output is an ROI-ranked roadmap with de-risked increments — not a vision deck, a build order.",
  },
  {
    index: "02",
    title: "Agentic prototyping & UX logic",
    detail:
      "Wireframes become executable specifications: intent state machines, multi-agent orchestration graphs and human-in-the-loop approval gates defined before a single pixel is polished. Design tokens and interaction contracts are specified once, then synthesized into typed React components — the fidelity of a design system with the velocity of a codebase.",
  },
  {
    index: "03",
    title: "Cross-functional validation",
    detail:
      "Decisions close against evidence, not opinion: usability sessions, session-replay analytics and funnel telemetry run in parallel with engineering spikes. I operate as the bridge between engineering, data and stakeholders — every iteration lands with the trade-offs quantified, so the product converges on validated ground.",
  },
  {
    index: "04",
    title: "Performance & interaction optimization",
    detail:
      "Generative systems have inherent latency — the discipline is engineering around it: streaming responses, optimistic UI, skeleton states and motion that masks machine thinking time instead of hiding it. Every release is held to hard budgets (LCP, INP, CLS) and WCAG 2.2 AA, verified in CI before a human ever reads the diff.",
  },
  {
    index: "05",
    title: "Deployment & design-to-code handoff",
    detail:
      "Production-ready front-end architecture, not exported files: containerized environments, per-branch preview deploys, feature flags and an automated design-token pipeline that keeps code and Figma in lockstep. The handoff is a CI/CD contract — your team ships the day I step off.",
  },
];

export interface StackItem {
  name: string;
  note: string;
}

/** The 2027 arsenal — the forward toolchain: runtimes, containers, AI
 *  review and the platforms that keep velocity honest. */
export const stack: StackItem[] = [
  { name: "Next.js", note: "App Router, RSC and streaming — the edge-native web platform" },
  { name: "Figma", note: "Tokens, variables and design systems — the single source of truth" },
  { name: "Python", note: "Prototyping, data scripting and AI/ML orchestration" },
  { name: "TestSprite", note: "Autonomous test generation — coverage without the toil" },
  { name: "Node.js", note: "The runtime beneath every API, CLI and toolchain I ship" },
  { name: "Bun", note: "Install, run and test in one binary — sub-second everything" },
  { name: "Docker", note: "Reproducible dev-to-prod parity — the same machine, everywhere" },
  { name: "CodeRabbit", note: "Context-aware AI review on every pull request, always on" },
  { name: "Claude Code", note: "Agentic pair-programmer driving the terminal" },
  { name: "GitHub", note: "Pull requests, Actions CI and per-branch workflows — where the work lands" },
];

export interface CareerEntry {
  org: string;
  period: string;
}

/** The career ledger — the story's own arithmetic, earliest first: where
 *  the practice was built (Jam Studio), sharpened on real products (SB
 *  Insurance, Cloudbet), and now independent (Freelance). */
export const career: CareerEntry[] = [
  { org: "Jam Studio", period: "2016 — 2018" },
  { org: "SB Insurance", period: "2018 — 2020" },
  { org: "Cloudbet", period: "2020 — 2024" },
  { org: "Freelance", period: "2024 — Present" },
];

/** The 2027 agentic engineering workflow — how this studio actually builds. */
export const agenticWorkflow = {
  title: "The agentic stack",
  hook: "How bespoke UX software gets designed, built and audited in 2027.",
  narrative:
    "Every engagement runs on a localized, agentic pipeline — deliberately assembled from forward tooling (Bun, Docker, CodeRabbit, Claude Code) instead of over-hyped defaults. Context is indexed, components are synthesized from typed specifications, and reviewer agents hold the line on every diff. The result: the timeline between concept and code collapses by an order of magnitude — without quality, accessibility or performance paying for it.",
  pillars: [
    {
      title: "Context indexing",
      detail:
        "The entire codebase, design tokens and product history are indexed into agent-ready context — AST-level symbol maps, not raw file dumps. Every prompt-driven change lands with full knowledge of the system it's entering: no orphan code, no token drift, no re-explaining the architecture twice.",
    },
    {
      title: "Prompt-driven component synthesis",
      detail:
        "Design tokens and UX logic are specified once as typed contracts, then synthesized into production React components by agentic workflows. Humans direct and review; agents iterate against the contract. High-fidelity output at machine speed, with the type system as the enforcement layer.",
    },
    {
      title: "Automated diff & architecture audits",
      detail:
        "Every change is audited before a human reads it: CodeRabbit for line-level review, agent reviewers for type safety, accessibility conformance, performance cliffs and design-token compliance. Structured verification runs as a pipeline stage — an audit trail, not an afterthought.",
    },
    {
      title: "Human-in-the-loop direction",
      detail:
        "Strategy, taste and empathy stay human. Agents execute and scale; I provide intent, oversight and the judgment calls no model should make — scope trade-offs, brand calls, edge-case ethics. That division of labor is the entire practice.",
    },
  ],
};

/** The review & testing pipeline — engineering gates plus the UX evidence
 *  loop: instrument the product, watch real sessions, quantify friction,
 *  fix the exact frame where it happens. End-to-end UX, not guesswork. */
export const qualityGates = {
  title: "Review & testing pipeline",
  items: [
    { label: "Type safety", value: "tsc --strict, zero any, no exceptions" },
    { label: "Lint & format", value: "ESLint + Prettier as CI gates, not suggestions" },
    { label: "AI code review", value: "CodeRabbit line-by-line on every PR" },
    { label: "E2E golden paths", value: "Agent-browser + Playwright regression nets" },
    { label: "Product analytics", value: "PostHog funnels — every click and visit instrumented" },
    { label: "Session replay", value: "FullStory — watch real friction, fix the exact frame" },
    { label: "Perf budget", value: "LCP < 2.0s · INP < 200ms · CLS < 0.1, enforced in CI" },
    { label: "Accessibility", value: "Keyboard-first nav · WCAG 2.2 AA · SR passes" },
  ],
};
