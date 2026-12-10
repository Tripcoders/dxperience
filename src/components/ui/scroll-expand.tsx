"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";

import "./scroll-expand.css";

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Resting frame geometry as fractions of the stage (x/y = top-left corner). */
export interface RestRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** The clip-path for a given openness (0 = resting frame, 1 = full bleed). */
export function frameClip(
  rest: RestRect,
  o: number,
  startRadius: number,
  endRadius: number,
): string {
  const top = rest.y * (1 - o) * 100;
  const left = rest.x * (1 - o) * 100;
  const bottom = (1 - rest.y - rest.h) * (1 - o) * 100;
  const right = (1 - rest.x - rest.w) * (1 - o) * 100;
  const r = startRadius + (endRadius - startRadius) * o;
  return `inset(${top.toFixed(3)}% ${right.toFixed(3)}% ${bottom.toFixed(
    3,
  )}% ${left.toFixed(3)}% round ${r.toFixed(1)}px)`;
}

/** The clip-path interpolating between two arbitrary rects (the SHRINK
 *  mode: the resting frame flows into a smaller target rect as the page
 *  scrolls — the panel gets smaller and smaller instead of expanding). */
export function rectClip(
  from: RestRect,
  to: RestRect,
  t: number,
  startRadius: number,
  endRadius: number,
): string {
  const x = lerp(from.x, to.x, t);
  const y = lerp(from.y, to.y, t);
  const w = lerp(from.w, to.w, t);
  const h = lerp(from.h, to.h, t);
  const r = lerp(startRadius, endRadius, t);
  return `inset(${(y * 100).toFixed(3)}% ${((1 - x - w) * 100).toFixed(3)}% ${(
    (1 - y - h) * 100
  ).toFixed(3)}% ${(x * 100).toFixed(3)}% round ${r.toFixed(1)}px)`;
}

/** Everything the rAF painter needs, stable across renders. */
interface EngineProps {
  startWidth: number;
  startHeight: number;
  startTop?: number;
  startLeft?: number;
  startRadius: number;
  endRadius: number;
  mediaZoom: number;
  scrollDistance: number;
  holdDistance: number;
  smoothing: number;
  overlayScrim: number;
  veilStrength: number;
  useWindowScroll: boolean;
  enabled: boolean;
  mode: "expand" | "shrink";
  shrinkTo: RestRect;
  veilRange?: [number, number];
  /** Optional raw-progress remap — holds/weights the openness without
   *  touching the physical runway (see the `remap` prop). */
  remap?: (p: number) => number;
  /** Resolved resting rect — set by measure(). */
  rest: RestRect;
}

export interface ScrollExpandProps {
  /** Image or video URL shown inside the frame. */
  src?: string;
  /** Whether the source is an image or a looping muted video. */
  mediaType?: "image" | "video";
  /** Poster frame used while a video loads. */
  poster?: string;
  /** Alt text for the image. */
  alt?: string;
  /** Live media node (canvases, compositions) rendered inside the frame
   *  instead of an img/video. */
  media?: ReactNode;
  /** Element whose rect defines the resting frame (measured against the
   *  stage; overrides startWidth/startHeight). */
  anchorRef?: RefObject<HTMLElement | null>;
  /** Frame width before expanding, as a percentage of the stage. */
  startWidth?: number;
  /** Frame height before expanding, as a percentage of the stage. */
  startHeight?: number;
  /** Frame top offset before expanding, as a percentage of the stage
   *  (defaults to the vertically centered position). */
  startTop?: number;
  /** Frame left offset before expanding, as a percentage of the stage
   *  (defaults to the horizontally centered position). */
  startLeft?: number;
  /** Corner radius of the resting frame, in px. */
  startRadius?: number;
  /** Corner radius once fully expanded, in px. */
  endRadius?: number;
  /** How far the media is zoomed in at rest; eases back to 1 as it opens. */
  mediaZoom?: number;
  /** Scroll length of the expansion, in multiples of the stage height. */
  scrollDistance?: number;
  /** Extra scroll the frame stays pinned at full bleed before releasing. */
  holdDistance?: number;
  /** Follow time in seconds. 0 locks the frame exactly to the scrollbar. */
  smoothing?: number;
  /** Strength of the gradient scrim that fades in over the media. */
  overlayScrim?: number;
  /** A color veil that washes the frame as it reaches full bleed — the
   *  "blend into the next section" layer (e.g. the page canvas color). */
  veil?: string;
  /** How opaque the veil becomes at full bleed (0-1). */
  veilStrength?: number;
  /** Drive the expansion from the page scroll instead of the component's
   *  own scroller. */
  useWindowScroll?: boolean;
  /** Enable or disable the expansion (disabled = fully open). */
  enabled?: boolean;
  /** "expand" (default) opens the resting frame to full bleed; "shrink"
   *  flows the resting frame INTO `shrinkTo` — a smaller rect — so the
   *  panel gets smaller and smaller as the page scrolls (the hero exit:
   *  the crew pops out while the panel dissolves away). */
  mode?: "expand" | "shrink";
  /** The target rect (fractions of the stage) the frame shrinks into. */
  shrinkTo?: RestRect;
  /** The veil's fade window in openness units (default [0.74, 1] for the
   *  expand mode; the shrink mode passes an earlier window so the panel
   * melts into the canvas while it still has room to travel). */
  veilRange?: [number, number];
  /** Raw-progress remap — receives the runway's raw progress (0-1, exactly
   *  the scrollbar's fraction of the runway) and returns the openness
   *  driver. Use it to WEIGHT the choreography without changing the
   *  physical runway: e.g. the hero holds its panel open (returns 0)
   *  while the crew hops out, then closes it over the runway's tail.
   *  The stage also exposes the RAW progress as `--se-p` so CSS decor can
   *  choreograph on the un-remapped scroll. */
  remap?: (p: number) => number;
  /** Headline held over the frame that lifts away as the media takes over. */
  title?: ReactNode;
  /** Small cue shown under the resting frame that fades on scroll. */
  scrollHint?: string;
  /** Stage decor rendered above the frame (choreograph via the --se-o var). */
  backdrop?: ReactNode;
  /** Content that fades in over the media once it reaches full bleed. */
  children?: ReactNode;
  /** Additional class names for the container. */
  className?: string;
  /** Additional class names for the sticky stage. */
  stageClassName?: string;
  /** Additional class names for the clipped frame. */
  frameClassName?: string;
  /** Called with the eased openness (0 = resting, 1 = full bleed). */
  onProgress?: (openness: number) => void;
  /** Inline styles for the container. */
  style?: CSSProperties;
}

/**
 * ScrollExpand — the React Bits frame expansion, ported and extended for
 * this project: the resting frame (measured from an anchor element when
 * provided, so it can sit anywhere on the stage) opens to full bleed as
 * the page scrolls, the media eases out of its zoom, an optional veil
 * washes the frame into the next section, and a live media node can stand
 * in for the img/video. The stage carries a live `--se-o` custom property
 * (openness 0-1) so bespoke decor can choreograph itself in pure CSS, and
 * `--se-rest-*` lengths expose the measured resting rect.
 */
export function ScrollExpand({
  src = "",
  mediaType = "image",
  poster = "",
  alt = "",
  media,
  anchorRef,
  startWidth = 42,
  startHeight = 58,
  startTop,
  startLeft,
  startRadius = 24,
  endRadius = 0,
  mediaZoom = 1.35,
  scrollDistance = 1.2,
  holdDistance = 0.35,
  smoothing = 0.1,
  overlayScrim = 0.45,
  veil = "",
  veilStrength = 1,
  useWindowScroll = false,
  enabled = true,
  mode = "expand",
  shrinkTo = { x: 0.3, y: 0.34, w: 0.4, h: 0.32 },
  veilRange,
  remap,
  title,
  scrollHint = "",
  backdrop,
  children,
  className = "",
  stageClassName = "",
  frameClassName = "",
  onProgress,
  style,
}: ScrollExpandProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);

  const onProgressRef = useRef(onProgress);

  const engineRef = useRef<EngineProps>({
    startWidth,
    startHeight,
    startTop,
    startLeft,
    startRadius,
    endRadius,
    mediaZoom,
    scrollDistance,
    holdDistance,
    smoothing,
    overlayScrim,
    veilStrength,
    useWindowScroll,
    enabled,
    mode,
    shrinkTo,
    veilRange,
    remap,
    rest: {
      x:
        startLeft !== undefined
          ? startLeft / 100
          : (100 - startWidth) / 200,
      y:
        startTop !== undefined
          ? startTop / 100
          : (100 - startHeight) / 200,
      w: startWidth / 100,
      h: startHeight / 100,
    },
  });

  // Sync the latest props + callback into the engine ref (declared before
  // the engine effect so it is always fresh when the engine wires up and
  // when the rAF painter reads it — props changes never re-run the engine).
  useLayoutEffect(() => {
    const e = engineRef.current;
    e.startWidth = startWidth;
    e.startHeight = startHeight;
    e.startTop = startTop;
    e.startLeft = startLeft;
    e.startRadius = startRadius;
    e.endRadius = endRadius;
    e.mediaZoom = mediaZoom;
    e.scrollDistance = scrollDistance;
    e.holdDistance = holdDistance;
    e.smoothing = smoothing;
    e.overlayScrim = overlayScrim;
    e.veilStrength = veilStrength;
    e.useWindowScroll = useWindowScroll;
    e.enabled = enabled;
    e.mode = mode;
    e.shrinkTo = shrinkTo;
    e.veilRange = veilRange;
    e.remap = remap;
    onProgressRef.current = onProgress;
  });

  const applyProgress = useCallback((p: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const c = engineRef.current;
    const stage = stageRef.current;

    // Openness — the eased expansion amount (0 = resting, 1 = full bleed
    // or, in the shrink mode, fully arrived at the small target rect). A
    // `remap` re-weights the raw runway progress first (holding the frame
    // or accelerating it) without touching the physical scroll span.
    const pr = c.remap ? Math.min(1, Math.max(0, c.remap(p))) : p;
    const o = smoothstep(0, 1, pr);
    const rest = c.rest;

    // The clip — expand opens the insets to full bleed; shrink flows the
    // rest rect into the small target (with the media zooming OUT a touch
    // so the interior reads as receding with the frame).
    if (c.mode === "shrink") {
      frame.style.clipPath = rectClip(
        rest,
        c.shrinkTo,
        o,
        c.startRadius,
        Math.max(10, c.startRadius * 0.6),
      );
    } else {
      frame.style.clipPath = frameClip(rest, o, c.startRadius, c.endRadius);
    }

    if (mediaRef.current) {
      const zoom =
        c.mode === "shrink"
          ? 1 - 0.18 * o
          : c.mediaZoom + (1 - c.mediaZoom) * o;
      mediaRef.current.style.transform = `scale(${zoom.toFixed(4)})`;
    }

    if (scrimRef.current)
      scrimRef.current.style.opacity = `${c.overlayScrim * o}`;

    if (veilRef.current) {
      const [vf, vt] = c.veilRange ?? (c.mode === "shrink" ? [0.42, 0.96] : [0.74, 1]);
      veilRef.current.style.opacity = `${(
        c.veilStrength * smoothstep(vf, vt, o)
      ).toFixed(3)}`;
    }

    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, o);
      titleRef.current.style.opacity = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${(
        -28 * out
      ).toFixed(1)}px, 0) scale(${(1 + 0.06 * out).toFixed(4)})`;
    }

    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, o);
      hintRef.current.style.opacity = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${(8 * gone).toFixed(
        1,
      )}px, 0)`;
    }

    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, o);
      overlayRef.current.style.opacity = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, ${(
        18 *
        (1 - inn)
      ).toFixed(1)}px, 0)`;
    }

    // Live openness for bespoke CSS choreography. --se-o is the (possibly
    // remapped) openness; --se-p is the RAW runway progress so decor can
    // fade on the scrollbar itself regardless of any remap weighting.
    if (stage) {
      stage.style.setProperty("--se-o", o.toFixed(4));
      stage.style.setProperty("--se-p", p.toFixed(4));
    }
    onProgressRef.current?.(o);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches;

    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    const measure = () => {
      const c = engineRef.current;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH *
        (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      const w = root.clientWidth || stageH;
      stage.style.setProperty("--se-title-size", `${clamp(w * 0.075, 20, 84)}px`);

      // Resting geometry — measured from the anchor when provided, else the
      // percentage props. Exposed as --se-rest-* lengths for decor anchoring.
      const anchor = anchorRef?.current;
      if (anchor && anchor.isConnected) {
        const s = stage.getBoundingClientRect();
        const a = anchor.getBoundingClientRect();
        c.rest = {
          x: (a.left - s.left) / (s.width || 1),
          y: (a.top - s.top) / (s.height || 1),
          w: a.width / (s.width || 1),
          h: a.height / (s.height || 1),
        };
        stage.style.setProperty("--se-rest-top", `${a.top - s.top}px`);
        stage.style.setProperty("--se-rest-left", `${a.left - s.left}px`);
        stage.style.setProperty("--se-rest-right", `${s.right - a.right}px`);
        stage.style.setProperty("--se-rest-bottom", `${s.bottom - a.bottom}px`);
        stage.style.setProperty("--se-rest-w", `${a.width}px`);
        stage.style.setProperty("--se-rest-h", `${a.height}px`);
      } else {
        c.rest = {
          x:
            c.startLeft !== undefined
              ? c.startLeft / 100
              : (100 - c.startWidth) / 200,
          y:
            c.startTop !== undefined
              ? c.startTop / 100
              : (100 - c.startHeight) / 200,
          w: c.startWidth / 100,
          h: c.startHeight / 100,
        };
      }
    };

    const readProgress = () => {
      const c = engineRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    const tick = () => {
      const c = engineRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (engineRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    };

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller: HTMLElement | Window = useWindowScroll ? window : root;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);
    if (anchorRef?.current) ro.observe(anchorRef.current);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll, anchorRef]);

  const mediaNode =
    media !== undefined ? (
      <div
        ref={mediaRef as React.Ref<HTMLDivElement>}
        className="scroll-expand__media scroll-expand__media-live"
      >
        {media}
      </div>
    ) : mediaType === "video" ? (
      <video
        ref={mediaRef as React.Ref<HTMLVideoElement>}
        className="scroll-expand__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : (
      <img
        ref={mediaRef as React.Ref<HTMLImageElement>}
        className="scroll-expand__media"
        src={src}
        alt={alt}
        draggable={false}
      />
    );

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${
        useWindowScroll ? "" : "scroll-expand--scroller"
      } ${className}`.trim()}
      style={style}
    >
      <div ref={trackRef} className="scroll-expand__track">
        <div
          ref={stageRef}
          className={`scroll-expand__stage ${stageClassName}`.trim()}
        >
          <div
            ref={frameRef}
            className={`scroll-expand__frame ${frameClassName}`.trim()}
          >
            {mediaNode}
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {veil ? (
              <div
                ref={veilRef}
                className="scroll-expand__veil"
                style={{ background: veil }}
              />
            ) : null}
            {children ? (
              <div ref={overlayRef} className="scroll-expand__overlay">
                {children}
              </div>
            ) : null}
          </div>
          {backdrop ? (
            <div className="scroll-expand__backdrop">{backdrop}</div>
          ) : null}
          {title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default ScrollExpand;
