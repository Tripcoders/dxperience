"use client";

/**
 * OptionWheel — the React Bits curved dial, ported to TypeScript for this
 * project (source: the pasted code prompt). Behavior is 1:1 with the stock
 * component — a wheel of labels laid out along a circle whose radius keeps
 * the arc length between neighbors equal to one row height, eased toward its
 * target with frame-rate independent exponential smoothing in a single rAF
 * loop — plus three extensions this site needs:
 *
 *  - `activeIndex` (controlled) — lets an external driver (the scroll
 *    position, in the DisciplineDial) move the wheel. The wheel eases to it
 *    exactly as if it had been dragged there.
 *  - `onUserSelect` — fires ONLY when the selection change originates from
 *    direct interaction (drag, click, arrow keys), never from the
 *    controlled prop. That's how the dial can drive the page without
 *    feeding back into itself.
 *  - `captureWheel` — when false, the wheel never intercepts wheel events,
 *    so the page's smooth scroller keeps owning them (the dial is then
 *    scroll-driven instead of hover-driven).
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import "./option-wheel.css";

const DEFAULT_ITEMS = [
  "Ambient",
  "House",
  "Techno",
  "Jazz",
  "Lo-Fi",
  "Synthwave",
  "Trance",
  "Funk",
  "Disco",
  "Hip-Hop",
  "Chillwave",
  "Drum & Bass",
];

export interface OptionWheelProps {
  /** Labels rendered as the wheel options. */
  items?: string[];
  /** Index of the option selected on mount (ignored when activeIndex is set). */
  defaultSelected?: number;
  /** Called whenever the wheel settles on a new option, from any source. */
  onChange?: (index: number, item: string) => void;
  /** Called only when the change comes from direct interaction (drag/click/keys). */
  onUserSelect?: (index: number, item: string) => void;
  /**
   * Controlled index — eases the wheel to this option whenever it changes.
   * Pass undefined to leave the wheel uncontrolled.
   */
  activeIndex?: number;
  /** Resting color of the option labels. */
  textColor?: string;
  /** Color an option blends toward as it reaches the middle of the wheel. */
  activeColor?: string;
  /** Edge of the container the wheel curves around. */
  side?: "left" | "right";
  /** Font size of the option labels in rem. */
  fontSize?: number;
  /** Vertical distance between options as a multiple of the font size. */
  spacing?: number;
  /** Depth of the circular curve; 0 flattens the wheel into a straight list. */
  curve?: number;
  /** Angle in degrees between neighboring options; higher curls tighter. */
  tilt?: number;
  /** Blur in pixels added per step away from the middle. */
  blur?: number;
  /** Opacity lost per step away from the middle. */
  fade?: number;
  /** Opacity floor for the furthest options. */
  minOpacity?: number;
  /** Easing time constant in milliseconds; higher feels heavier. */
  smoothing?: number;
  /** Padding in pixels between the anchored edge and the centered option. */
  inset?: number;
  /** Wrap around infinitely instead of stopping at the first and last option. */
  loop?: boolean;
  /** Allow dragging the wheel with a pointer, in addition to arrow keys. */
  draggable?: boolean;
  /** Let the wheel capture wheel events (disable when the page owns scrolling). */
  captureWheel?: boolean;
  /** URL of a short tick sound played when the selection changes; empty disables it. */
  soundUrl?: string;
  /** Playback volume of the tick sound. */
  soundVolume?: number;
  /** Additional CSS classes for the outer wrapper. */
  className?: string;
}

interface WheelCfg {
  count: number;
  items: string[];
  rowH: number;
  curve: number;
  tilt: number;
  blur: number;
  fade: number;
  minOpacity: number;
  side: "left" | "right";
  loop: boolean;
  smoothing: number;
  draggable: boolean;
  soundUrl: string;
  soundVolume: number;
}

interface DragState {
  y: number;
  start: number;
  id: number;
}

export function OptionWheel({
  items = DEFAULT_ITEMS,
  defaultSelected = 3,
  onChange,
  onUserSelect,
  activeIndex,
  textColor = "#a6a6a6",
  activeColor = "#ffffff",
  side = "left",
  fontSize = 3,
  spacing = 1.4,
  curve = 1,
  tilt = 6,
  blur = 2,
  fade = 0.25,
  minOpacity = 0.05,
  smoothing = 200,
  inset = 80,
  loop = false,
  draggable = true,
  captureWheel = true,
  soundUrl = "",
  soundVolume = 0.5,
  className = "",
}: OptionWheelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const initialIndex = activeIndex ?? defaultSelected;
  const posRef = useRef(initialIndex);
  const targetRef = useRef(initialIndex);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const cfgRef = useRef<WheelCfg>({} as WheelCfg);
  const onChangeRef = useRef(onChange);
  const onUserSelectRef = useRef(onUserSelect);
  const selectedRef = useRef(initialIndex);
  const wheelTimerRef = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef("");
  const lastTickRef = useRef(0);
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);

  const remPx =
    typeof window !== "undefined"
      ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      : 16;

  // Latest-ref sync runs after commit (never during render) — the same
  // compiler-safe pattern the site's other engines (flex-carousel) use.
  useEffect(() => {
    onChangeRef.current = onChange;
    onUserSelectRef.current = onUserSelect;
    cfgRef.current = {
      count: items.length,
      items,
      rowH: Math.max(fontSize * spacing * remPx, 1),
      curve,
      tilt,
      blur,
      fade,
      minOpacity,
      side,
      loop,
      smoothing,
      draggable,
      soundUrl,
      soundVolume,
    };
  });

  // Single rAF loop that eases the wheel position toward its target with
  // frame-rate independent exponential smoothing, then lays every option out
  // along the curve based on its distance from the current position. The loop
  // reschedules itself through runFrameRef (synced after commit) so the
  // callback never references itself before its own declaration.
  const runFrameRef = useRef<(now: number) => void>(() => {});
  const runFrame = useCallback((now: number) => {
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const cfg = cfgRef.current;
    const tau = Math.max(cfg.smoothing, 1) / 1000;
    const k = 1 - Math.exp(-dt / tau);

    const target = targetRef.current;
    const cur = posRef.current;
    let next = cur + (target - cur) * k;
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    posRef.current = next;

    const els = itemRefs.current;
    const n = cfg.count;
    const mirror = cfg.side === "right" ? -1 : 1;
    // Options sit on a circle whose radius keeps the arc length between two
    // neighbors equal to one row height, so tilt controls how tightly it curls.
    const tiltRad = (cfg.tilt * Math.PI) / 180;
    const R = tiltRad > 0.0005 ? cfg.rowH / tiltRad : 0;
    for (let i = 0; i < n; i++) {
      const el = els[i];
      if (!el) continue;
      let d = i - next;
      if (cfg.loop && n > 1) {
        d = ((d % n) + n) % n;
        if (d > n / 2) d -= n;
      }
      const dist = Math.abs(d);
      let x = 0;
      let y = d * cfg.rowH;
      let rot = 0;
      if (R > 0) {
        const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
        y = R * Math.sin(ang);
        x = -mirror * R * (1 - Math.cos(ang)) * cfg.curve;
        rot = (mirror * ang * 180) / Math.PI;
      }
      el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      el.style.opacity = String(Math.max(cfg.minOpacity, 1 - dist * cfg.fade));
      el.style.filter =
        cfg.blur > 0 ? `blur(${(dist * cfg.blur).toFixed(2)}px)` : "none";
      el.style.setProperty(
        "--ow-p",
        Math.max(0, 1 - Math.min(dist, 1)).toFixed(4),
      );
    }

    rafRef.current = settled ? null : requestAnimationFrame((t) => runFrameRef.current(t));
  }, []);

  useEffect(() => {
    runFrameRef.current = runFrame;
  });

  const startLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
    }
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(runFrame);
  }, [runFrame]);

  // Optional tick on selection change, throttled so fast scrolling can't spam
  // it, and with playback failures (e.g. autoplay policies) silently ignored.
  const playTick = useCallback(() => {
    const { soundUrl: url, soundVolume: volume } = cfgRef.current;
    if (!url) return;
    const now = performance.now();
    if (now - lastTickRef.current < 70) return;
    lastTickRef.current = now;
    if (!audioRef.current || audioUrlRef.current !== url) {
      audioRef.current = new Audio(url);
      audioRef.current.preload = "auto";
      audioUrlRef.current = url;
    }
    const audio = audioRef.current;
    audio.volume = Math.min(Math.max(volume, 0), 1);
    audio.currentTime = 0;
    audio.play()?.catch(() => {});
  }, []);

  const applyTarget = useCallback(
    (value: number, snap: boolean, user = false) => {
      const cfg = cfgRef.current;
      let v = value;
      if (!cfg.loop) v = Math.min(Math.max(v, 0), Math.max(cfg.count - 1, 0));
      if (snap) v = Math.round(v);
      targetRef.current = v;
      const idx = ((Math.round(v) % cfg.count) + cfg.count) % cfg.count;
      if (idx !== selectedRef.current) {
        selectedRef.current = idx;
        setSelectedIndex(idx);
        onChangeRef.current?.(idx, cfg.items[idx]);
        // Only direct interaction reports through onUserSelect — the
        // controlled prop (scroll) reports through onChange alone, so an
        // external driver never feeds back into itself.
        if (user) onUserSelectRef.current?.(idx, cfg.items[idx]);
        playTick();
      }
      startLoop();
    },
    [startLoop, playTick],
  );

  // Wheel / touchpad scrolling, registered manually so it can be non-passive.
  // Skipped entirely when captureWheel is false — the page's own scroller
  // keeps the events and the dial is driven from outside instead.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || !captureWheel) return undefined;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const cfg = cfgRef.current;
      const delta = e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY;
      // Cap each event at one step so notchy mouse wheels move exactly one
      // option per click, while touchpads still scroll continuously.
      const step = Math.max(-1, Math.min(1, delta / cfg.rowH));
      applyTarget(targetRef.current + step, false, true);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(
        () => applyTarget(targetRef.current, true, true),
        140,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
    };
  }, [applyTarget, captureWheel]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (!cfgRef.current.draggable) return;
    dragRef.current = { y: e.clientY, start: targetRef.current, id: e.pointerId };
    dragMovedRef.current = false;
    setIsDragging(true);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (!dragMovedRef.current && Math.abs(dy) > 4) {
        dragMovedRef.current = true;
        // Capture only once a real drag starts, so plain clicks still reach
        // the items and navigate to them.
        rootRef.current?.setPointerCapture(drag.id);
      }
      if (dragMovedRef.current)
        applyTarget(drag.start - dy / cfgRef.current.rowH, false, true);
    },
    [applyTarget],
  );

  const handlePointerEnd = useCallback(() => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    if (dragMovedRef.current) applyTarget(targetRef.current, true, true);
  }, [applyTarget]);

  const handleItemClick = useCallback(
    (index: number) => {
      if (dragMovedRef.current) return;
      const cfg = cfgRef.current;
      const cur = targetRef.current;
      let d = index - (((cur % cfg.count) + cfg.count) % cfg.count);
      if (cfg.loop && cfg.count > 1) {
        if (d > cfg.count / 2) d -= cfg.count;
        else if (d < -cfg.count / 2) d += cfg.count;
      }
      applyTarget(cur + d, true, true);
    },
    [applyTarget],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      let delta: number | null = null;
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") delta = -1;
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") delta = 1;
      if (delta == null) return;
      e.preventDefault();
      applyTarget(Math.round(targetRef.current) + delta, true, true);
    },
    [applyTarget],
  );

  // Controlled index: an external driver (scroll progress) eases the wheel
  // to the given option. Runs only when the prop actually changes value.
  const prevActiveRef = useRef<number>(initialIndex);
  useEffect(() => {
    if (activeIndex == null) return;
    if (activeIndex === prevActiveRef.current) return;
    prevActiveRef.current = activeIndex;
    applyTarget(activeIndex, true, false);
  }, [activeIndex, applyTarget]);

  useEffect(() => {
    applyTarget(targetRef.current, false);
  }, [
    items,
    fontSize,
    spacing,
    curve,
    tilt,
    blur,
    fade,
    minOpacity,
    side,
    loop,
    smoothing,
    applyTarget,
  ]);

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      audioRef.current?.pause();
    },
    [],
  );

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label="Option wheel"
      className={`option-wheel${side === "right" ? " option-wheel--right" : ""}${isDragging ? " option-wheel--dragging" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          "--ow-text-color": textColor,
          "--ow-active-color": activeColor,
          "--ow-font-size": `${fontSize}rem`,
          "--ow-inset": `${inset}px`,
        } as CSSProperties
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
    >
      {items.map((label, index) => (
        <div
          key={`${label}-${index}`}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          role="option"
          aria-selected={selectedIndex === index}
          className={`option-wheel__item${selectedIndex === index ? " option-wheel__item--selected" : ""}`}
          onClick={() => handleItemClick(index)}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

export default OptionWheel;
