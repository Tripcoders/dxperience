# Task 2-c — Footer next-page scroll band (`#scroll-nav-section`)

## Scope
Single file modified: `src/components/site/core/footer.tsx`. No CSS edits, no new
packages, no other files touched. All band styling comes from the pre-existing
`#scroll-nav-section` block in `src/app/globals.css` (lines ~1561-1625).

## What was built

### 1. Footer (kept, subtle stagger)
Existing markup preserved (contact grid, socials, enquiries, business,
newsletter, bottom bar, back-to-top). `.footer-socials`, `.footer-enquiries`,
`.footer-business` and `.footer-bottom` now render through `RevealCss` keeping
their original classNames so the 12-col grid placement CSS still applies.
The newsletter heading became `<RevealCss as="div"><h3>…</h3></RevealCss>`
because `RevealCss`'s `as` union has no `"h3"` (the original `as="h3"` was a
pre-existing `tsc` error); `.footer-newsletter h3` is a descendant selector so
styling is unchanged.

### 2. `ScrollNavBand` (new, after `</footer>` in the same tree)
```
<section id="scroll-nav-section" aria-label="Continue to the next page">
  <p class="scroll-subtitle u-mono"> Keep scrolling <br/> to learn more
  <Link class="scroll-main group block" ariaLabel="Go to the {label} page">
    <motion.span class="scroll-text …"> title (+ optional md-only tail)
    <span class="scroll-next"> "Next page" · .scroll-next-bar > motion.i · arrow svg
  </Link>
  <div class="scroll-cross-line"> 5 × <span class="cross"/>
</section>
```
- Whole `.scroll-main` is the router `Link` (hash SPA router), so the entire
  band row is clickable.
- Hover (Tailwind, gated by `(hover: hover)` as usual in TW4): title shifts to
  `text-dx-green` (#c1ff00) with `transition-colors`, arrow nudges
  `group-hover:translate-x-[0.35em]`.
- The 4th `.cross` gets inline `left:auto; transform:none` — it inherits the
  absolute-grid marker offset (`left:50%` + `translateX(-50%)`) from the global
  `.cross:nth-child(4)` rule, which breaks the flex `space-between` row.
  Inline style is the only no-CSS-edit fix (equal specificity, later rule).
- News title is responsive: "NEWS" on small screens, `NEWS&nbsp;&INSIGHTS`
  from `md:` up (nowrap 3.5em title would overflow mobile otherwise).

### 3. Next-route cycle
`NEXT_PAGE: Record<RouteView, …>` — home→/about ("About us"), about→/work
("Work"), work→/news ("News [& insights]"), case→/news (case study counts as
the work stage of the journey), news→/contact ("Contact"), contact→/ ("Home").
Aria labels: "Go to the About Us page", "Go to the News & Insights page", etc.

### 4. Scroll-linked motion (framer-motion)
- `useScroll({ target: sectionRef, offset: ["start end", "end end"] })` — the
  band is the last section of the page, so this yields a full 0→1 sweep:
  0 when the band's top enters the viewport bottom, exactly 1 when the band
  docks at the end of the page. (`["start end","end start"]` can never reach 1
  for a trailing section — the page ends first.)
- Progress bar: `const barScale = useTransform(scrollYProgress, [0,1], [0,1])`
  (range-form useTransform clamps by default, guarding overshoot) rendered as
  `<motion.i style={{ scaleX: barScale }}/>` inside `.scroll-next-bar` — the
  inline transform overrides the CSS default `scaleX(.5)`; `transform-origin:
  left` comes from the existing CSS.
- Parallax: `textY = useTransform(progress, [0,1], [reduced ? 0 : -20,
  reduced ? 0 : 20])` on `.scroll-text` — counter-drift so the title lags the
  scroll slightly (pinned-ish feel). ±20px stays inside the 2em gaps so it
  never collides with the subtitle or cross line at rest.
- Reduced motion (`useReducedMotion`): drift collapses to 0; the bar stays
  scroll-linked (direct manipulation, allowed per spec).

## Verification
- `bun run lint` — clean (exit 0, no output).
- `bunx tsc --noEmit` — footer.tsx clean; only pre-existing errors remain in
  `examples/` + `skills/` (outside the site, eslint-ignored).
- Headless browser (agent-browser) on :3000:
  - Band renders: title "About us"/href "#/about"/aria "Go to the About Us
    page", 5 crosses evenly spaced (x = 64/349/633/918/1202 @1280w), bg
    #121416, subtitle 2 lines, arrow svg present.
  - Scroll: bar `scaleX(0)` above the band → `scaleX(0.126)` mid-entry
    (matches (bandH−250)/bandH exactly) → `transform:none` (identity = full)
    when docked at page bottom; titleY −20 → −14.97 → +20 across the same
    sweep.
  - Hover utilities exist in the served CSS (`@media (hover: hover)` guard —
    headless reports hover:none, so live hover must be checked on a pointer
    device; rule compiles to `color: rgb(193,255,0)`).
  - Click-through: clicking the band from home navigated to `#/about` and the
    band re-rendered to "WORK" → `#/work`. Cycle confirmed.

## Notes for later agents
- The band lives inside `Footer` (last element of the flex column in
  `Site.tsx`), so anything appended after `Footer` would sit below it and
  break the `["start end","end end"]` full-sweep assumption.
- RevealCss `as` union: div/section/h2/p/figure/li/span only (no h3/h4).
- Tailwind dx-color utilities (`text-dx-green`, etc.) are generated from the
  `@theme inline` block in globals.css.
