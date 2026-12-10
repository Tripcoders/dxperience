# Task 5-C — Agent footer stage (`AgentFooterStage` physics playground)

## Files

| File | Action | Scope |
|---|---|---|
| `src/components/site/core/agent-footer-stage.tsx` | NEW (852 lines) | The playground component (self-contained, prop-free) |
| `src/components/site/core/agent-footer.css` | NEW | All styles, namespaced `af-` + the two integration hooks |
| `src/components/site/core/footer.tsx` | EDITED | Mounts the zone + the "Drop them again" control (nothing else touched) |

Nothing else was modified. `globals.css`, `Home.tsx`, `AgentWorkspace*`, `AgentIDE*`,
`agent-field-3d.tsx`, `ui/*`, `package.json` — untouched.

## footer.tsx integration

- `<div id="footer-agents-zone" aria-label="The agents at rest"><AgentFooterStage /></div>`
  inserted between `#footer-middle` and `.footer-bottom-reveal`. Everything else
  (contact block, socials, newsletter, bottom bar, ScrollNavBand, up button) is
  byte-identical.
- `#footer-bottom`: `<button id="footer-bottom-again">Drop them again</button>`
  added after the tagline, before the up button (sentence case, mono 12px,
  underline `var(--color-dx-line-strong)` → currentColor on hover, background
  none / border 0 / padding 0 / cursor pointer).
- **Drop-again wiring choice: scoped window CustomEvent `"af:drop"`** (documented
  in comments in both files). Chosen over `forwardRef`/`useImperativeHandle`
  because the button and the stage are distant siblings (bottom bar vs. the zone
  wrapper) — a DOM event needs no ref threading through the wrapper and keeps
  `AgentFooterStage`'s public surface prop-free. The stage registers
  `window.addEventListener("af:drop", () => drop())` in its main effect.

## Layout / zone geometry (agent-footer.css)

- `#footer-agents-zone`: `height: clamp(300px, 38vh, 430px)`, `margin-top: 6vh`
  (10vw ≤812px), `z-index: 2`, `position: relative`.
- **Negative bottom margin trick**: `margin-bottom: -7vh` (−12vw in the ≤812px
  media, mirroring globals.css) cancels `#footer-bottom`'s `margin-top: 7vh`
  (12vw) so the zone's bottom edge lands exactly on the bottom bar — the stage
  floor (`world.h − 18px`) sits ~18px above the bar. Verified via margin-collapse
  math for both collapse/no-collapse cases (result identical); zone `z-index: 2`
  keeps the stage's pointer surface above the transparent reveal wrapper that
  the negative margin pulls over it.
- `#footer-bottom-again` grid placement: desktop `grid-column: 10 / span 2;
  grid-row: 2; justify-self: end` (a footnote row under the tagline — clears the
  absolute circular up button at the bar's right edge); ≤812px `grid-column:
  1 / span 6; grid-row: auto; justify-self: start`.
- `.af-root` has NO overflow clip: the canvas bounds already hide tiles above
  the zone, and arcing glyphs may poke into the footer side padding (the
  reference clipped at its padded footer edge — same forgiving result, no cut
  glyph edges).

## What was ported (near-verbatim) from FuzzyCritterFooter

Pure physics, math identical: `Body/World/Hand` types, `unitFor`, `makeBody`,
`dropStart`, `restInRow`, `stepBodies` (gravity / bounce / walls / rolling /
upright spring / soft-disc collisions / held-spring), `bodyAt`, `arcFor`,
`bendFor`. Also ported: the drop-in stagger (`i*260 + rand*120`, exit hop
`i*70`, `leaving[]` re-drop bookkeeping), `watch()` trigger
(`bendFor <= 0.015 || bottom <= vh+2`, 260ms delay), grab/drag/throw (pointer
capture on window, velocity cap 2600, >6px = drag vs click), click-to-hop
(vy 950+rand), idle hops (first at t=4s then 3.5–6.5s), squash-and-stretch
spring (target `min(.14, |vy|/6000)`, `sqV += ((target-sq)*220 - sqV*11)*dt`,
scale `sy=1+sq`, `sx=1-sq*.55`), blob shadow (radial-gradient CanvasTexture,
opacity/size by lift), the `fit()` wordmark routine (temp 100px → scrollWidth →
scale to 96.5% of zone width; ResizeObserver + `document.fonts.ready`), the
arc effect (bend eased `*0.14` toward `bendFor(footer)`, per-glyph
translate+rotate via `arcFor`, cleanup resets transforms), the
IntersectionObserver-gated rAF loop, and full disposal on unmount (timers,
rAF, IO, RO, all listeners, geometries + materials + textures via
`scene.traverse`, `blob.dispose()`, `gl.dispose()` + `forceContextLoss()` +
canvas removal, `audio.close()`).

## What replaced the critters — agent tiles

- Each AGENTS entry pre-renders ONCE to an offscreen canvas (400×512 logical,
  dpr 2): `#0b0b12` rounded card (radius 22% of width) + 1px inner stroke
  `rgba(255,255,255,.10)`, the agent's PNG contained/centered in the upper ~70%,
  name in Plex Mono 500 26px `#fff` centered in the bottom band, 3px accent
  underline in the agent hue (falls back to `spec.glow` when the hue is too dark
  for the card — catches Pixel, whose hue is `#0a0a0c`). Plex family resolved at
  runtime from the computed `--font-plexmono` (next/font's generated name —
  canvas can't read CSS vars); `document.fonts.load("500 26px …")` awaited
  before drawing.
- Tile = `PlaneGeometry(tileW, tileH)` + `MeshBasicMaterial({ map: CanvasTexture
  (SRGB, anisotropy), transparent, toneMapped: false, depthWrite: false,
  side: DoubleSide })` in a group (position = body, rotation = body.a, squash
  on the mesh) + blob-shadow plane at z −900. **The quad is lifted
  `tileH/2 − r` inside the group so the tile's bottom edge rests exactly on the
  floor line** (the collision disc r = unit*0.42 is smaller than the card).
- Sizes per spec: `tileH = unit*1.05`, `tileW = unit*0.82` (aspect .78),
  `r = unit*0.42`. Wall = **tileW/2** (the task's intent "half the tile width so
  tiles stop at the edges"; its `unit*0.5` figure is slightly off — documented).
- Geometry rebuilt on unit change (>0.5px) inside the stage's ResizeObserver;
  bodies re-clamped (r/wall/x/floor), `restInRow` re-run under reduced motion.
- Bodies stay dead (`y −9999`, invisible) until all five sprites + the mono face
  have loaded — no blank/half-drawn flash. `watch()` is re-checked right after
  the build so a footer that settled during loading still drops.

## Haze + wordmark

- `.af-word`: Aeonik (var(--font-display)) 500, letter-spacing −.05em,
  line-height .82, `var(--color-dx-fg)`, absolute bottom of the zone, centered,
  `padding: 0 .05em .06em 0` (tail cancels letter-spacing; bottom guards the
  caps' feet). Per-glyph `.af-ch` spans (transform-origin 50% 0), wordmark
  `role="img"` + `aria-label`, glyphs `aria-hidden`.
- Fit capped at 260px (deviation — ultrawide keeps drop room; the reference had
  no cap) with the reference's `Math.max(40, …)` floor (a 64px floor would
  overflow 320–360px phones — width fit wins).
- Haze: two backdrop-blur bands (3px masked 0→55%, 10px masked 0→30%→70%) +
  `::after` fade to `var(--color-dx-raised, #fff)` (the white sheet) — agents
  passing near the top blur softly. Height set by `place()`
  (`max(36, word.offsetTop − 4)`); the stage's RO also observes the word so the
  haze re-measures when `fit()` changes the font size (the word is absolute —
  its resize never resizes the stage).

## Audio

Ported wake/blip synth. Volume 0.22, every reference gain × 0.7 (grab
0.35→0.245, hop 0.35/0.25→0.245/0.175, thud 0.5·h→0.35·h, pitch fixed 120→60
Hz triangle since all tiles are one size). Only after first gesture (wake on
grab), gated on `audio.state === "running"`.

## Deviations from the reference (all deliberate, commented in code)

1. Tiles, not fur — no fur/eyes/gaze/blink/strand shaders; no `RoundedBox`/
   `MeshSurfaceSampler` imports (core THREE only).
2. **Grab allowed under `prefers-reduced-motion`** (user-driven, per task);
   the frame loop wakes physics only while a tile is held or still settling
   (`awake` gate), then sleeps. Reference blocked grab entirely under reduced.
3. Floor = `world.h − 18` (fixed 18px above the zone bottom / bottom bar),
   NOT `floorFor(unit)` — the footer composition fixes the ground line. (Task
   said "zone bottom − 14px" in one place, "~18px above the bottom bar" in
   another; 18 chosen to match the architectural statement.)
4. No `onDrop`/`onCritterClick` props (no consumers); no breath idle scale
   (cards are rigid).
5. Wordmark fit capped at 260px; floor min 40px via `Math.max(40, …)` only.
6. `.af-root` doesn't clip (see above).

## Verification

- `bunx tsc --noEmit` — clean for all site files (only pre-existing errors in
  `examples/` + `skills/`, outside the site).
- `bun run lint` — clean (exit 0, zero problems; the earlier AgentWorkspace
  errors belonged to a parallel task and were resolved by its owner).
- `curl http://localhost:3000/` → 200; `tail dev.log` — only `GET / 200` +
  `✓ Compiled` lines, no errors or warnings from these files.
- Served CSS chunk contains all `af-*` + `#footer-agents-zone` +
  `#footer-bottom-again` rules (the page is a client-rendered SPA — the markup
  mounts on the client, so SSR HTML only carries the shell).
- Throwaway physics simulation (run in /tmp, not committed) of the exact ported
  math across desktop/mobile-320/mobile-390/ultrawide stage sizes: all five
  tiles drop, settle in ~1.7–1.8s, stay finite and inside walls/floor, spread
  sanely (mobile-320: 5×33px tiles fit in 240px with room), `restInRow` and
  `bodyAt` behave as expected.

## Notes for later agents

- The stage owns `#footer-agents-zone` styles from `agent-footer.css` (globals
  is off-limits) — if you change `#footer-bottom`'s `margin-top` in
  globals.css, mirror it in `#footer-agents-zone { margin-bottom }` (7vh
  desktop / 12vw ≤812px) or the floor drifts off the bar.
- The "af:drop" window event is the stage's whole external API.
- The five agent sprite PNGs are ~0.7–0.86 aspect (880px tall) at
  `/media/agents/*.png`.
