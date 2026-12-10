# Task 6-c — Routed views on the ScrollReveal (RevealPiece) effect

## Scope
Applied the `RevealPiece` preset (`src/components/site/core/reveal-piece.tsx` — the
React Bits ScrollReveal in `enter` mode, one-piece element reveals) to the cards
and elements of the four routed views. Files touched (mine only):

- `src/components/site/views/WorkIndex.tsx`
- `src/components/site/views/About.tsx`
- `src/components/site/views/News.tsx`
- `src/components/site/views/Contact.tsx`

No other files edited. No globals.css change needed — the `.reveal-piece-inner`
`height:100%` rule already lives in `src/components/ui/scroll-reveal.css`.

## What was wrapped (element — effect / duration / blur / delay)

### WorkIndex.tsx
- Header kicker ("Selected case studies") — fade / 0.8 / 6 / 0
- Header standfirst paragraph — fade / 0.9 / 7 / 0.1
- Filter pill row (incl. `mt-14` moved onto the wrapper) — fade / 0.8 / 6 / 0.15
- Each project card — rise / 0.9 / 7 / `i * 0.08`. The card's old framer
  `initial/animate` entry was REMOVED; the inner `motion.div` keeps only its
  `layout` prop so filter reflows still glide (state part kept, entry part
  dropped per the rules). Grid container keeps `layout` + `aria-live`.
- `Reveal` import dropped (was unused even before); `SplitWords` h1 untouched.

### About.tsx
- Story portrait block — fade / 1.0 / 7 / 0, `lg:col-span-5` moved onto the
  wrapper (replaces the old framer `Reveal`).
- Career band cells (4) — rise / 0.8 / 6 / `i * 0.08`, per-cell. The old single
  `Reveal delay={0.24}` around the whole band was removed; the ruled band frame
  (border + `bg-dx-line` hairlines) stays static. Cell got `h-full` added so it
  fills the stretched `.reveal-piece-inner` (prevents the hairline color showing
  through short cells).
- Value-add pillar cards (4) — rise / 0.9 / 7 / `i * 0.08` (replaces `Reveal`).
- Agentic stack pillar cards (4) — rise / 0.9 / 7 / `i * 0.08` (replaces `Reveal`).
- Tool stack cells (5) — rise / 0.8 / 6 / `i * 0.08` (replaces `Reveal`). Band
  frame stays static, cells already had `h-full`.

### News.tsx
- Each article row — rise / 0.9 / 7 / `Math.min(i * 0.08, 0.32)` (kept the
  original's cap idea — deep rows stay snappy). The `border-t border-dx-line
  last:border-b` hairlines MOVED onto the RevealPiece wrapper (the wrapper is
  now the flex child; leaving them on the article would have killed the closing
  `last:border-b`). Hairlines = list scaffolding, stay crisp while content
  brightens in.
- Newsletter strip — fade / 1.0 / 7 / 0, `mt-20` on the wrapper; the card chrome
  (dx-round border/bg/padding) stays on the inner div so the whole card
  materializes.
- `Reveal` import dropped; SplitWords h1 untouched. The AnimatePresence reader
  expand and the plus/minus rotate are state animations — untouched.

### Contact.tsx
- Form panel — rise / 1.0 / 7 / 0, `lg:col-span-7` moved onto the wrapper
  (replaces `Reveal`).
- Contact info cards (email / call / studio) — rise / 0.9 / 7 / `0.1 + i * 0.08`
  (replaces `Reveal`).
- Social card — rise / 0.9 / 7 / 0.34 (replaces `Reveal delay={0.3}`).
- The header intro paragraph keeps its framer `Reveal` (text, not in scope).

## Deliberately left alone
- All `SplitWords` display headings — they ARE the text reveal device; nesting
  them inside a blurring piece would double-animate the same words.
- About story paragraphs, methodology rows, agentic left column, FAQ column,
  header availability pill, CTA band — text/list content, keep framer `Reveal`
  or no animation; the task's About list named cards/portrait/band cells only.
- News header block — not in the task list for News (only WorkIndex's header
  was listed); left as-is.
- All hover/state motion (card hover borders, image scale, LiquidCard goo,
  reader expand, accordion, select, form submit) — untouched.
- CaseStudy.tsx — not mine; it shares no card components defined in my files.

## Interpretation notes
- "Stats band cards" in About read as the two hairline bands: the career strip
  and the tool stack — wrapped per-cell. The qualityGates list is a text list,
  left on framer `Reveal`.
- WorkIndex filters and the News newsletter strip are judgment additions
  (elements/cards in those views) — noted here in case the lead wants them
  reverted.
- News cascade keeps a cap (`0.32`) mirroring the original `min(i*0.05, 0.2)`.

## Verification
- `bun run lint` — clean (whole project, zero errors/warnings at time of run).
- `curl /` — 200.
- dev.log — no compile/runtime errors mentioning my files (one transient
  "Fast Refresh full reload" mid-edit line from the parallel batch; all
  compiles after are clean).
- agent-browser (headless), hash routes `/#/work /#/about /#/news /#/contact`:
  - Zero page errors on all four views.
  - Work: 8 pieces (label + standfirst + filters + 5 cards); 2-col grid intact
    (first two cards side-by-side, 636px), images loaded.
  - About: portrait visible; 4 career cells equal height (68px — `h-full` fill
    works, no hairline bleed).
  - News: 5 article rows wrapped, closing `last:border-b` present (1px) on the
    wrapper; reader expand (AnimatePresence) still works through the wrapper.
  - Contact: form 733px, info column right of it (12-col grid intact), 4 form
    controls present.
  - Mechanism proof on a below-fold stack cell: t0 = `opacity 0 /
    translateY(0.8em) / blur(6px)`, settles to cleared inline styles with
    computed opacity 1 — plays once on scroll-in, then leaves the DOM alone.
- Console warnings observed are pre-existing (THREE.Clock deprecation, portrait
  LCP hint, Lenis container note) — unrelated to this task.

## Notes for later agents
- RevealPiece takes over the layout slot: move grid/flex placement classes
  (`lg:col-span-*`, `mt-*`, hairline borders for list rows) onto its className.
- Band cells behind `gap-px bg-dx-line` hairlines need `h-full` on the inner
  cell (the `.reveal-piece-inner` span is 100% high; without it the hairline
  color bleeds through short cells).
- Don't nest entry systems: anything wrapped in RevealPiece must not also carry
  framer `initial/animate`/`whileInView` entry.
