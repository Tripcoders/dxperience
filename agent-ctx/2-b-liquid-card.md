# Task 2-b — LiquidCard (gooey SVG displacement + specular blob)

## Scope
- Created: `src/components/site/core/liquid-card.tsx` (new, ~380 lines)
- Modified (surgical wraps only + 1 import line each):
  - `src/components/site/views/WorkIndex.tsx` — project card image block wrapped
  - `src/components/site/home/SelectedWork.tsx` — `ParallaxImage` wrapped
- Untouched (per ownership rules): AgenticLoop, Site, preloader, globals.css,
  BroughtToLife, logo-3d. No CSS anywhere — all styles are Tailwind classes /
  inline styles inside liquid-card.tsx.

## API
`<LiquidCard className strength? radius? disabled?>` — defaults strength=30,
radius=0 (cards keep their own `dx-round` / `.project-card-image` rounding).
`radius>0` adds `borderRadius + overflow:hidden` on the wrapper's clip.
`disabled` or `prefers-reduced-motion` renders children untouched (plain
relative div, no svg, no blob, no listeners).

## How it works (no per-frame React renders)
- Inline `<svg width=0 height=0 aria-hidden>` (in-DOM, never display:none)
  holds `feTurbulence (0.012 0.02, 2 octaves, seed 7)` → `feDisplacementMap
  (SourceGraphic, R/G selectors, scale 0)`. Id from `useId()` sanitized to
  alphanumerics (`liquid-rN`), unique per instance.
- Wrapper gets `style.filter = url(#id)` ONLY on activation; cleared when the
  leave/pulse fully settles (so idle cards never pay filter rasterization).
- ONE rAF loop drives everything; all state lives in a single `useRef` object
  mutated inside the loop. Per frame it writes only:
  `dispRef.setAttribute("scale")`, `turbRef.setAttribute("baseFrequency")`
  (every OTHER frame while displaced, ±12% slow sine, x/y different phases),
  `blob.style.transform/opacity`. Values are write-gated (skip if unchanged).
  React renders only on mount / prop / reduced-motion changes.
- Springs (semi-implicit Euler, dt clamped to 64ms):
  - enter: k=56 c=10.8 (ω≈7.5, ζ≈0.72) → ~600ms to peak, ~4% overshoot
    (measured 30.37 at 650ms with strength 30)
  - leave: k=144 c=24 (ω≈12, ζ=1) → ~500-550ms, snaps at sub-pixel
    (|x|<0.5px, |v|<4px/s), then clears the filter style
  - touch pulse: k=324 c=36 chasing a half-sine envelope
    0 → strength*0.7 → 0 over 900ms
- Wrapper pop: inline `transition: transform 600ms` + `scale(1.02)` on enter,
  removed on leave (CSS transition, not JS).
- Specular blob: absolute div, `mix-blend-mode: soft-light`, borderRadius
  9999, radial white 0%→transparent 60%, sized to 45% of min(w,h) on first
  measure; follows pointer with 0.12/frame exponential damp (dt-normalized
  via `1-0.88^(dt*60)`), fades to 0.5 on hover, fades out and parks at last
  position on leave. Touch pulse flashes it at the touch point
  (opacity = 0.5 * envelope).
- Event gating: hover/follow are `pointerType === "mouse"` only (touch taps
  fire pointerenter with type "touch" — gated out, they get the pulse via
  `onTouchStart` instead). `onPointerCancel` treated as leave.
- Cleanup: `useEffect(..., [active])` return cancels the rAF, resets anim
  state, and scrubs inline styles — covers unmount, `disabled` toggling, and
  reduced-motion flipping on mid-hover. React removes the listeners.

## Wiring
- WorkIndex: `<LiquidCard className="w-full">` around the unchanged
  `div.dx-round.relative.aspect-[4/3]...` (data-cursor attrs intact — the
  custom cursor uses `closest('[data-cursor]')`, unaffected).
- SelectedWork: `<LiquidCard className="project-card-image-liquid w-full">`
  around `ParallaxImage` — filter on the OUTER wrapper, ParallaxImage's
  scroll transforms stay inside the filtered subtree (filter(parent) +
  transform(child) composes correctly). TiltCard stays outside.

## Deviations / additions (all deliberate)
1. `colorInterpolation="sRGB"` on the filter — without it the default
   linearRGB washes out the image colors under displacement.
2. Filter region `-15%..130%` — default 10% margin can clip displaced pixels
   on small cards.
3. Blob + spring share ONE rAF loop (spec said "separate rAF damp" — the
   damping is separate, the loop is shared; cheaper and no drift).
4. dt clamp is 64ms (not 32) + relaxed sub-pixel snap thresholds — verified
   the headless test browser runs at 15fps; at 32ms the settle took ~2x
   longer than designed. 64ms keeps springs tracking real time at low fps
   and stays inside the stability bound (ω·dt = 1.15 < 2).
5. Blob also flashes on touch (spec allowed either; picked showing it).
6. Hover semantics are mouse-only everywhere (spec scoped that to the
   follow; extending it to enter/leave prevents touch taps from firing
   hover + pulse simultaneously).

## Verification (agent-browser, headless ~15fps)
- Home: 5 `.project-card-image-liquid` wrappers, each with own filter id
  (e.g. `liquid-r9`), feTurbulence + feDisplacementMap + blob div.
- Hover: filter applied, `scale(1.02)` pop, scale attr 25-30 mid-flight,
  30.37 at 650ms (overshoot confirmed), baseFrequency oscillating
  (0.01169/0.01802 sampled), blob opacity 0.48-0.49, blob sized
  45% of min edge (247px/557px card; 287px/639px card).
- Leave: filter/transform cleared, scale 0, blob opacity 0.
- Touch (synthetic TouchEvent): mid-pulse scale 19 (≈21 target),
  blob 0.455 at touch point; fully cleared after pulse.
- Work view: inner card kept all classes + data-cursor; wrapper is
  `relative w-full`; hover verified end-to-end there too.
- No page errors, no hydration warnings, no console output from the card.

## Quality gates
- `bunx tsc --noEmit` — clean (only pre-existing examples/ noise).
- `bunx eslint` on my 3 files — clean. NOTE: full-project `bun run lint`
  currently fails with ONE error in `src/components/site/home/logo-3d.tsx`
  (react-hooks/immutability, line 220) — that file is owned by another
  agent and appeared after my earlier clean full run; do not attribute to
  this task.
- dev.log — no compile errors.

## Notes for later agents
- LiquidCard adds `relative` to whatever className you pass; don't pass
  absolute-positioned classNames.
- The filter can displace pixels up to strength/2 outside the card's own
  rounded clip — that's the intended lusion goo (make sure ancestors don't
  clip it away with overflow:hidden).
- Ancestors applying their own transforms (TiltCard) are fine — filter on
  this wrapper composes after descendant transforms.
