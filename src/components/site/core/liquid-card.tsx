"use client";

import {
  useEffect,
  useId,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type TouchEvent as ReactTouchEvent,
} from "react";
import { useReducedMotion } from "framer-motion";

interface LiquidCardProps {
  /** Card content — the whole block gets the gooey treatment. */
  children: ReactNode;
  /** Classes for the outer wrapper (the element that carries the filter). */
  className?: string;
  /** Max displacement scale in px. Default 30. */
  strength?: number;
  /** Border-radius in px applied to the wrapper's overflow clip. Default 0 —
   * the wrapped cards normally handle their own rounding. */
  radius?: number;
  /** Static render — no filter, no listeners, no blob. */
  disabled?: boolean;
}

/* ------------------------------------------------------------------ */
/* Tunables                                                            */
/* ------------------------------------------------------------------ */

/** Resting noise field ("x y"). While displaced the field breathes
 * ±FREQ_WOBBLE around these values so the liquid never freezes. */
const BASE_FREQ = { x: 0.012, y: 0.02 };
const FREQ_WOBBLE = 0.12;

/** Enter: ω≈7.5, ζ≈0.72 — reaches `strength` in ~600ms with a ~4% overshoot
 * (critically-damped feel with the faintest wobble past the peak). */
const SPRING_IN = { k: 56, c: 10.8 };
/** Leave: ω≈12, ζ=1 — critically damped, settled within ~500ms. */
const SPRING_OUT = { k: 144, c: 24 };
/** Touch pulse: stiff (ω≈18, ζ=1) so the 900ms envelope is tracked closely. */
const SPRING_PULSE = { k: 324, c: 36 };

/** Touch pulse: 0 → strength·0.7 → 0 over 900ms (half-sine envelope). */
const PULSE_MS = 900;
const PULSE_PEAK = 0.7;

/** Specular blob: exponential follow (0.12 per 60fps frame), peaks at 0.5. */
const BLOB_SMOOTH = 0.12;
const BLOB_OPACITY = 0.5;
const BLOB_SIZE_RATIO = 0.45;

/** Wrapper hover pop — subtle scale, plain CSS transition. */
const HOVER_SCALE = 1.02;
const HOVER_TRANSITION = "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)";

/** Settle thresholds for releasing the filter and idling the rAF loop.
 * Both are sub-pixel: snapping from here loses <0.2px of remaining glide. */
const SCALE_EPS = 0.5;
const VEL_EPS = 4;

/** Filter-definition SVG: in-DOM, zero-size, never display:none (hidden
 * filter defs can be dropped from the URL-fragment lookup in some engines). */
const FILTER_SVG_STYLE = {
  position: "absolute",
  top: 0,
  left: 0,
  width: 0,
  height: 0,
  pointerEvents: "none",
} as const;

/** Specular "wet" highlight — soft-light blended radial blob that trails the
 * pointer. Fully inert until the first measure() sizes it. */
const BLOB_STYLE = {
  position: "absolute",
  top: 0,
  left: 0,
  zIndex: 10,
  width: 0,
  height: 0,
  borderRadius: 9999,
  pointerEvents: "none",
  mixBlendMode: "soft-light",
  background:
    "radial-gradient(circle, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 60%)",
  opacity: 0,
  willChange: "transform, opacity",
} as const;

/**
 * LiquidCard — lusion-style gooey media hover, done without WebGL.
 *
 * An SVG `feTurbulence` + `feDisplacementMap` filter is attached to the
 * wrapper ONLY while the effect is live; a single rAF loop springs the
 * displacement scale 0 → strength on enter (slight overshoot) and back to 0
 * on leave, meanwhile breathing the noise `baseFrequency` ±12% (every other
 * frame) so the field keeps moving like liquid. A soft-light specular blob
 * trails the pointer with its own damped follow. Touch devices get a single
 * 900ms pulse instead of hover semantics.
 *
 * Everything animates by mutating SVG attributes and inline styles through
 * refs inside the loop — React renders only on mount/prop changes, never per
 * frame. `prefers-reduced-motion` (or `disabled`) renders children untouched.
 */
export function LiquidCard({
  children,
  className = "",
  strength = 30,
  radius = 0,
  disabled = false,
}: LiquidCardProps) {
  const reduced = !!useReducedMotion();
  const active = !disabled && !reduced;

  // useId() yields ":r0:"-style ids — strip to alphanumerics for url(#…).
  const filterId = `liquid-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const wrapRef = useRef<HTMLDivElement>(null);
  const turbRef = useRef<SVGFETurbulenceElement>(null);
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  /**
   * Per-frame state — mutated only inside the rAF loop / pointer handlers.
   * Keeping this in a ref (not React state) is what makes the effect free of
   * per-frame renders.
   */
  const anim = useRef({
    hover: false, // mouse pointer is inside the card
    pulseAt: 0, // performance.now() of last touchstart (0 = idle)
    scale: 0, // spring position, in px of displacement
    vel: 0, // spring velocity
    writtenScale: -1, // last scale committed to the DOM
    px: 0, // pointer target, relative to the wrapper
    py: 0,
    bx: 0, // blob position (damped toward px/py)
    by: 0,
    bo: 0, // blob opacity
    blobHalf: 0, // half the blob edge, set on measure()
    writtenBX: Number.NaN, // last committed blob transform / opacity
    writtenBY: Number.NaN,
    writtenBO: -1,
    frame: 0, // frame parity gate for baseFrequency writes
    lastT: 0, // previous rAF timestamp (for dt)
  });

  /** One shared loop drives both the displacement spring and the blob —
   * each with its own damping, so the blob trails independently. */
  const tick = (now: number) => {
    const a = anim.current;

    if (!a.lastT) a.lastT = now;
    // Clamp absorbs tab-restore timestamp jumps; at sustained low fps the
    // springs still track real time (stiffest ω·dt = 18·0.064 ≈ 1.15 < 2,
    // inside the semi-implicit-Euler stability bound).
    const dt = Math.min((now - a.lastT) / 1000, 0.064);
    a.lastT = now;
    a.frame++;

    /* --- touch pulse envelope: half-sine over PULSE_MS ------------- */
    let pulsing = false;
    let envelope = 0;
    if (a.pulseAt) {
      const t = (now - a.pulseAt) / PULSE_MS;
      if (t >= 1) {
        a.pulseAt = 0;
      } else {
        pulsing = true;
        envelope = Math.sin(Math.PI * t);
      }
    }

    /* --- displacement spring ---------------------------------------- */
    let target = 0;
    let cfg = SPRING_OUT;
    if (pulsing) {
      target = strength * PULSE_PEAK * envelope;
      cfg = SPRING_PULSE;
    } else if (a.hover) {
      target = strength;
      cfg = SPRING_IN;
    }
    a.vel += (-(a.scale - target) * cfg.k - a.vel * cfg.c) * dt;
    a.scale += a.vel * dt;
    if (
      !a.hover &&
      !pulsing &&
      Math.abs(a.scale) < SCALE_EPS &&
      Math.abs(a.vel) < VEL_EPS
    ) {
      a.scale = 0;
      a.vel = 0;
    }
    const scaleOut = a.scale < 0.05 ? 0 : Math.round(a.scale * 100) / 100;
    if (scaleOut !== a.writtenScale) {
      a.writtenScale = scaleOut;
      dispRef.current?.setAttribute("scale", String(scaleOut));
    }

    /* --- living noise field (every other frame while displaced) ----- */
    if ((a.hover || pulsing || a.scale > 0.5) && a.frame % 2 === 0) {
      const fx = BASE_FREQ.x * (1 + FREQ_WOBBLE * Math.sin(now * 0.0011));
      const fy =
        BASE_FREQ.y * (1 + FREQ_WOBBLE * Math.sin(now * 0.0014 + 2.1));
      turbRef.current?.setAttribute(
        "baseFrequency",
        `${fx.toFixed(5)} ${fy.toFixed(5)}`,
      );
    }

    /* --- specular blob: damped follow + fade ------------------------ */
    // Exponential smoothing normalized to the 60fps reference frame.
    const smooth = 1 - Math.pow(1 - BLOB_SMOOTH, dt * 60);
    a.bx += (a.px - a.bx) * smooth;
    a.by += (a.py - a.by) * smooth;
    let oTarget = 0;
    if (pulsing) oTarget = BLOB_OPACITY * envelope;
    else if (a.hover) oTarget = BLOB_OPACITY;
    a.bo += (oTarget - a.bo) * Math.min(1, smooth * 1.35);
    const blob = blobRef.current;
    if (blob) {
      const bx = Math.round((a.bx - a.blobHalf) * 10) / 10;
      const by = Math.round((a.by - a.blobHalf) * 10) / 10;
      if (bx !== a.writtenBX || by !== a.writtenBY) {
        a.writtenBX = bx;
        a.writtenBY = by;
        blob.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
      }
      const bo = Math.round(a.bo * 1000) / 1000;
      if (bo !== a.writtenBO) {
        a.writtenBO = bo;
        blob.style.opacity = String(bo);
      }
    }

    /* --- fully settled and idle: release the filter, stop the loop --- */
    const blobHome =
      a.bo < 0.005 &&
      Math.abs(a.px - a.bx) < 0.5 &&
      Math.abs(a.py - a.by) < 0.5;
    if (!a.hover && !pulsing && a.scale === 0 && blobHome) {
      if (blob) blob.style.opacity = "0";
      a.writtenBO = 0;
      if (wrapRef.current) wrapRef.current.style.filter = "";
      turbRef.current?.setAttribute(
        "baseFrequency",
        `${BASE_FREQ.x} ${BASE_FREQ.y}`,
      );
      a.lastT = 0;
      rafRef.current = null;
      return; // no next frame
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (rafRef.current === null) {
      anim.current.lastT = 0;
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  /** Size the blob (~45% of the card's min edge) and seed the pointer
   * target from a viewport coordinate. */
  const measure = (cx: number, cy: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const size = Math.max(1, Math.min(r.width, r.height) * BLOB_SIZE_RATIO);
    anim.current.blobHalf = size / 2;
    const blob = blobRef.current;
    if (blob) {
      blob.style.width = `${size}px`;
      blob.style.height = `${size}px`;
    }
    anim.current.px = cx - r.left;
    anim.current.py = cy - r.top;
  };

  /** Attach the filter only while the effect is live — a permanently applied
   * url() filter would keep the element rasterized even at scale 0. */
  const startFilter = () => {
    const el = wrapRef.current;
    if (el) el.style.filter = `url(#${filterId})`;
  };

  const onEnter = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active || e.pointerType !== "mouse") return;
    anim.current.hover = true;
    measure(e.clientX, e.clientY);
    startFilter();
    if (wrapRef.current) {
      wrapRef.current.style.transform = `scale(${HOVER_SCALE})`;
    }
    ensureLoop();
  };

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!active || e.pointerType !== "mouse" || !anim.current.hover) return;
    const el = wrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    anim.current.px = e.clientX - r.left;
    anim.current.py = e.clientY - r.top;
  };

  const onLeave = () => {
    const a = anim.current;
    if (!a.hover) return; // touch pointers never started hover
    a.hover = false;
    if (wrapRef.current) wrapRef.current.style.transform = "";
    ensureLoop(); // loop is already alive while hovering — defensive
  };

  /** Touch: one short pulse, no hover semantics. The blob flashes at the
   * touch point and fades with the envelope. */
  const onTouchStart = (e: ReactTouchEvent<HTMLDivElement>) => {
    if (!active) return;
    const t = e.touches[0];
    if (!t) return;
    measure(t.clientX, t.clientY);
    anim.current.pulseAt = performance.now();
    startFilter();
    ensureLoop();
  };

  /** Cancel the loop and scrub inline styles whenever the effect
   * deactivates — unmount, `disabled`, or reduced-motion flipping on
   * mid-hover. React removes the pointer listeners with the element. */
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const a = anim.current;
      a.hover = false;
      a.pulseAt = 0;
      a.scale = 0;
      a.vel = 0;
      a.writtenScale = -1;
      a.bo = 0;
      a.lastT = 0;
      if (wrapRef.current) {
        wrapRef.current.style.filter = "";
        wrapRef.current.style.transform = "";
      }
      if (blobRef.current) blobRef.current.style.opacity = "0";
    };
  }, [active]);

  const clipStyle =
    radius > 0 ? { borderRadius: radius, overflow: "hidden" as const } : undefined;

  /* Reduced motion / disabled: children completely untouched. */
  if (!active) {
    return (
      <div className={`relative ${className}`} style={clipStyle}>
        {children}
      </div>
    );
  }

  return (
    <div
      ref={wrapRef}
      className={`relative ${className}`}
      style={{ ...clipStyle, transition: HOVER_TRANSITION }}
      onPointerEnter={onEnter}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onPointerCancel={onLeave}
      onTouchStart={onTouchStart}
    >
      {/* Filter definition — in-DOM (never display:none), zero footprint. */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        focusable="false"
        style={FILTER_SVG_STYLE}
      >
        <filter
          id={filterId}
          x="-15%"
          y="-15%"
          width="130%"
          height="130%"
          colorInterpolation="sRGB"
        >
          <feTurbulence
            ref={turbRef}
            type="fractalNoise"
            baseFrequency={`${BASE_FREQ.x} ${BASE_FREQ.y}`}
            numOctaves={2}
            seed={7}
            result="n"
          />
          <feDisplacementMap
            ref={dispRef}
            in="SourceGraphic"
            in2="n"
            scale={0}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </svg>
      {children}
      {/* Specular "wet" highlight. */}
      <div ref={blobRef} aria-hidden="true" style={BLOB_STYLE} />
    </div>
  );
}
