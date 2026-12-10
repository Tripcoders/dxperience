# Task 6-a — ScrollReveal (RevealPiece) applied to the two agent sections

## Files touched (only these)
- `src/components/site/home/AgentWorkspace.tsx`
- `src/components/site/home/agent-workspace.css`
- `src/components/site/home/AgentIDE.tsx`
- `src/components/site/home/agent-ide.css`

## What was wrapped (effect / delay / duration / blur — all tilt 0, opacity 0)

### AgentWorkspace.tsx
| Element | Wrap |
| --- | --- |
| Section header block (`<header class="aw-head">`, kicker + title + meta) | `RevealPiece effect="fade" duration={1} blur={7}` — wrapped in place, header keeps its own classes/margins inside the wrapper |
| Codebase card (`CodeCard`, cell `aw-pos-code`) | `RevealPiece className="aw-land" effect="rise" duration={0.9} blur={7}` — delay 0 |
| Five agent bubble cards (`AgentCard`, cells `aw-pos-{atlas,pixel,forge,probe,echo}`) | same, `delay={(i + 1) * 0.08}` → 0.08–0.40 cascade |
| Human approval card (`HumanCard`, cell `aw-pos-human`) | same, `delay={0.48}` (7th card in the cascade) |

Removed as replaced entrances: the framer-motion `Land` spring wrapper (+ `HIDDEN_POSE` /
`SHOWN_POSE` / `LAND_SPRING` / `SNAP`), the `AwState.started` flag (+ `T.dropIn` cue + the
`data-go` header binding) — nothing else consumed them. The wrapper reuses the existing
`.aw-land` slot class (width: 100%), so the cell layout is byte-identical; the `[data-aw-cell]`
geometry the bezier lines measure never animates, so `measure()` stays stable.

### AgentIDE.tsx
| Element | Wrap |
| --- | --- |
| Kicker (`<p class="ai-kicker">`) | `RevealPiece effect="rise" duration={0.9} blur={7}` — delay 0 |
| Section heading (`<h2 class="ai-head">` + second line) | same, `delay={0.08}` |
| IDE panel shell / stage (`ai-stage` slot → `.ai-frame`) | `RevealPiece className="ai-stage" effect="rise" delay={0.16} duration={1} blur={7}` — the class moved onto the wrapper (layout-slot takeover) |

## Deliberately left alone (loop choreography, not scroll entrances)
- AgentWorkspace: bezier line draw/flow, `aw-msg-in` message pops, thinking dots, file-row
  land + diff-number ticks, the "Shipped" pill, the approve-button reveal, and `aw-close`
  (all timeout-timeline beats, several are ongoing effects).
- AgentIDE: every in-frame beat — chat messages / tool rows (`ai-msg-in`), the terminal
  slide-up + its output lines, the read-scan sweep, tab/tree-row badges, the typed diff,
  the border-beam ring. These mount mid-loop on the CUES timeline (0–33s); a freshly
  mounted RevealPiece would flash visible for a frame before GSAP hides and re-reveals it,
  and would fight the loop's own `ai-msg-in` choreography. The wrapped frame carries them
  in as one piece instead.

## CSS notes (both minimal, both required by the replacement)
- `agent-workspace.css`: removed the old header entrance (`opacity: 0` + `translateY` base,
  the `[data-go="true"]` aw-rise animation, its keyframes, and its reduced-motion override)
  — RevealPiece is now THE entrance. Added a pointer comment.
- `agent-ide.css`: `.ai-stage` selector widened to `.ai-stage, .scroll-reveal.ai-stage` —
  the RevealPiece base `.scroll-reveal { margin: 0 }` can land after this file in the css
  chunk order (it did in one bundle order observed during this task), which would kill the
  stage's `margin: 56px auto 0`. The compound selector makes the margin order-proof.
- The `aw-land` wrappers and the aw-head / ai-kicker / ai-head wraps have no class
  collisions with `.scroll-reveal` (no className, or width-only), and inner margins
  collapse through the block-level wrapper exactly as before.

## Behavior notes for future agents
- RevealPiece plays once per mount; the AgentWorkspace loop replay (section fully exits and
  returns) now re-runs the conversation around cards that are already in place — this is
  the documented enter-mode behavior and reads fine (documented in the section doc comment).
- Reduced motion: cards/header/frame render visible with no reveal (GSAP matchMedia gate),
  same end state as before.
- The dev css chunk order can flip as import graphs change — never rely on
  `.scroll-reveal` vs a section class cascade order; use a compound selector (see above).

## Verification
- `bun run lint` → clean (zero findings project-wide).
- `bunx tsc --noEmit` → no errors mentioning AgentWorkspace / AgentIDE.
- `curl http://localhost:3000/` → 200 (sections render client-side behind the router, so
  the shell HTML is small — verified the served css chunk instead: aw-rise/data-go gone,
  `.ai-stage, .scroll-reveal.ai-stage` margin live, `.aw-land` intact).
- `dev.log` tail → only successful compiles + 200s after my edits (one transient
  "Fast Refresh full reload" line appeared mid-batch while parallel tasks were saving;
  nothing after, no errors naming my files).
