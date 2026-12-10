# Task 5-B — AgentIDE (the self-playing "agentic IDE" section)

## Files created (only these two)
- `src/components/site/home/AgentIDE.tsx` — exports `export function AgentIDE()`
- `src/components/site/home/agent-ide.css` — all styles, every class namespaced `ai-`
  (imports the shared kit CSS indirectly via AgentAvatar; also imports agent-kit.css
  classes it reuses: `.agent-beam-ring`, `.agent-tool`).

Untouched per ownership rules: globals.css, Home.tsx, Hero.tsx, package.json,
ui/*, agent-field-3d.tsx, AgentWorkspace* (5-A), agent-footer* — the parent wires
`<AgentIDE />` into Home.tsx after `<AgentWorkspace />`.

## What it is
Section `#agent-ide`, aria-label "Agentic development, live", bg var(--color-canvas),
padding clamp(80px,10vh,140px) var(--base-padding-x), min-height 110svh. Header
(kicker "✳︎ In the loop" — ✳ with U+FE0E so it renders as text, never emoji;
Aeonik headline "Chat in. Code out." + dim second line) above a 1240px IDE frame:
title bar (three 9px outline circles, "dxperience / site", "main" branch chip,
pulsing green "agent session" indicator that flips to blue "shipped"), then a
3-pane grid — file tree 208px | editor 1fr | chat 360px, height clamp(520px,66vh,720px).
The frame carries `.agent-beam-ring` (--agent-beam-a:#1a2ffb, --agent-beam-b:#3bc4e8)
while working; `data-paused="true"` when idle-before-play and after ship.

## Timeline design (the sync rule)
ONE `CUES: {at, acts: Action[]}[]` array (absolute ms) drives all three panes
through a single `useReducer` — chat tool-row statuses, tree badges, tab switches,
typed code lines and terminal lines are all reducer actions, so chat and pane
beats cannot drift. The player effect schedules every cue with one `setTimeout`
chain when mode flips armed → playing, and clears them on reset. Beats (ms):
0 human brief · 900 Forge thinking dots · 2600 Forge reply · 3400/5000 tool
"Read" run/done (a scan bar sweeps the fall code) · 5400/5900/7600 tool "Edit"
run → diff lines land → done + "M" badge on agent-field-3d.tsx · 7700 tab →
Checkout.tsx · 8200–9535 the PaySheet diff types line-by-line (TYPED_MS
95–140ms/line, diff bg rgb(193 255 0/.14) + "+" gutter #3f9e46) · ~10000 "M"
badge + typecheck run → done 11800 · 12200 pay-sheet.tsx created ("U" badge +
new tab) · 13000 e2e tool + terminal slides up · 13600–18400 six terminal lines
($ command, 3× PASS green #9fdf46, "12/12 passed in 38s" white, echo line cyan)
+ e2e done on the last line · 19200 Probe msg · 20600 Echo msg · 21800
"Approve & ship" button · 26800 auto-ship (5s after the button; a click beats
the timer — reducer `ship` is idempotent) · +900ms final Forge line "Merged to
main. Next screen when you are." Total ≈ 27.7s.

Trigger: IntersectionObserver thresholds [0, 0.4] on the section — ≥40% plays
once; ratio exactly 0 resets to armed (state + timers) so re-entry replays from
the start. `useReducedMotion` renders a precomputed FINAL state (all messages,
full diff, open terminal full output, shipped chips, beam paused) with every
`ai-` animation disabled via a reduced-motion media block.

## Implementation notes / deviations (all deliberate)
1. **Beam inset override** — `.ai-frame .agent-beam-ring { inset: 0 }`: the spec
   puts overflow:hidden on the frame, which would clip the kit's default -1px
   ring to a hairline; inset 0 keeps the full 1.5px band inside the border.
2. **pay-sheet.tsx beat** — the PaySheet diff types in Checkout.tsx (per spec,
   Phase 2 switches to Checkout.tsx and types there); pay-sheet.tsx then appears
   as a new file (tree row "U" + third tab) right after typecheck passes — reads
   as Forge extracting the sheet component, and satisfies "appears when created".
3. **Caret-follow scroll** — `.ai-code` allows silent horizontal overflow
   (scrollbar hidden) and an effect keeps `scrollLeft` pinned to the caret, so
   long typed lines stay visible on narrow panes (mobile editor is ~310px wide).
   Rows are fixed 1.7em heights, terminal is an absolute overlay — zero layout
   shift while typing.
4. **Chat clipping** — `.ai-msgs` is flex column `justify-content: flex-end`
   with overflow hidden (no scrollbar): on short panes (mobile 45%) the newest
   beats stay visible and the oldest clip away top-side, like a real chat.
5. **Terminal body** is also bottom-anchored, so the final "echo — diff walked —
   clean" line is never the one clipped.
6. Phase-1 fall block is shown (not typed) with a translucent scan bar sweeping
   it while the "Read" tool runs, then two lines change content + get diff
   styling when the "Edit fall curve — gravity ease-in" tool fires — matches the
   spec's "Phase 1 shows" wording.
7. "U" badge green is #3f9e46 (diff-gutter green) rather than --color-green
   (#c1ff00) — the neon green is illegible as text on the light surface.

## Verification
- `bunx tsc --noEmit` → zero errors in my files (remaining errors are
  pre-existing in examples/ and skills/).
- `bun run lint` → zero findings for AgentIDE/agent-ide. (4 errors currently in
  AgentWorkspace.tsx belong to parallel task 5-A — not touched.)
- `curl http://localhost:3000/` → 200; dev.log clean (only 200s).
- Component renders the initial armed state on the server (deterministic INITIAL),
  so hydration is stable; FINAL is only used when prefers-reduced-motion.
