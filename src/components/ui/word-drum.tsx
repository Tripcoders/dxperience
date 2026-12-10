"use client";

import { useEffect, useRef, useState } from "react";

export type DrumItem = {
  src: string;
  alt: string;
  title: string;
  caption?: string;
  /** Small uppercase pills under the caption (skill tags). */
  tags?: string[];
};

type Props = {
  items: DrumItem[];
  /** How far apart the titles sit round the drum, in degrees. */
  spacing?: number;
  /**
   * Fires the moment the drum starts owning the wheel (it fills the
   * screen and turns with it) and when it hands the wheel back (a
   * boundary release, or the page scrolled away). Use it to freeze a
   * smooth-scroll library's in-flight glide — e.g. lenis.scrollTo(
   * lenis.scroll, { immediate: true }) — so the two never fight.
   */
  onWheelOwnership?: (owns: boolean) => void;
  className?: string;
};

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));
const mod = (v: number, m: number) => ((v % m) + m) % m;

/**
 * One screen where a drum of titles turns as you scroll. The titles sit
 * round a cylinder lying on its side: the one at the front is sharp and
 * bright between two hairlines, the rest tip away, dim and blur. Behind
 * it the backdrops follow the drum: the current one shrinks into the
 * middle of the screen, uncovering the next one underneath, so a long
 * scroll is a quick run of pictures falling away. Turn it with the
 * wheel, a drag or a swipe, and it settles on the nearest title when
 * you stop; the arrow keys and buttons step one title.
 *
 * Embedded in a page (unlike the standalone demo), the drum never traps
 * the scroll: while it doesn't fill the screen the wheel is left to the
 * page, and at the first/last title the wheel moving off the end is
 * released back to the page so the story continues past the section.
 */
export function WordDrum({
  items,
  spacing = 20,
  onWheelOwnership,
  className = "",
}: Props) {
  const host = useRef<HTMLElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const layerEls = useRef<(HTMLImageElement | null)[]>([]);
  // The items, read by the effect without restarting it whenever a new list arrives.
  const list = useRef(items);
  useEffect(() => {
    list.current = items;
  });
  const settings = useRef({ spacing });
  useEffect(() => {
    settings.current = { spacing };
  });
  const ownership = useRef(onWheelOwnership);
  useEffect(() => {
    ownership.current = onWheelOwnership;
  });
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  // The buttons and the titles drive the same drum as the wheel and the hand.
  const nav = useRef<{ step: (d: number) => void; to: (i: number) => void }>({
    step: () => {},
    to: () => {},
  });
  const n = items.length;

  useEffect(() => {
    const el = host.current!;
    const box = drum.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The drum's position, in titles, counting turns without wrapping, and where it's heading. Every input moves
    // the target; the position follows it quickly, and when the input stops the target settles on a title.
    let pos = 0;
    let target = 0;
    let shown = 0;
    let moving = 0;
    let raf = 0;
    let fs = 16;
    let then = performance.now();
    let onScreen = false;
    let running = false;
    let held = false;
    // True while the drum owns the wheel (it fills the screen and is
    // turning with it). Flips false on a boundary release or when the
    // page scrolls the section away.
    let owns = false;
    const takeWheel = () => {
      if (owns) return;
      owns = true;
      ownership.current?.(true);
    };
    const giveWheel = () => {
      if (!owns) return;
      owns = false;
      ownership.current?.(false);
    };
    const wake = () => {
      if (running || !onScreen) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const measure = () => {
      fs = parseFloat(getComputedStyle(box).fontSize) || 16;
      draw();
    };
    // Settling: onto the next title in the direction it was going, once it's a little way past the last one,
    // so a single notch of a mouse wheel still moves it on.
    let idle = 0;
    const settle = () => {
      const base = Math.floor(target);
      const f = target - base;
      target =
        moving > 0
          ? f > 0.12
            ? base + 1
            : base
          : moving < 0
            ? f < 0.88
              ? base
              : base + 1
            : Math.round(target);
      wake();
    };
    const settleSoon = (ms = 180) => {
      clearTimeout(idle);
      idle = window.setTimeout(settle, ms);
    };
    const nudge = (by: number) => {
      if (n < 2 || !by) return;
      moving = Math.sign(by);
      target += by;
      if (reduced) target = Math.round(target + (by > 0 ? 0.49 : -0.49));
      wake();
    };
    nav.current = {
      step: (d) => {
        moving = d;
        target = Math.round(target) + d;
        wake();
      },
      // The short way round to an item.
      to: (i) => {
        let d = mod(i - mod(Math.round(target), n), n);
        if (d > n / 2) d -= n;
        moving = Math.sign(d);
        target = Math.round(target) + d;
        wake();
      },
    };

    const draw = () => {
      const step = settings.current.spacing;
      // The drum's radius, so neighbouring titles sit a line apart round its face.
      const radius = (fs * 1.18) / ((step * Math.PI) / 180);
      [...box.children].forEach((node, i) => {
        const t = node as HTMLElement;
        // The title's distance from the front, the short way round.
        let k = mod(i - pos, n);
        if (k > n / 2) k -= n;
        const a = k * step;
        const off = Math.abs(a);
        if (off > 95) {
          t.style.visibility = "hidden";
          return;
        }
        t.style.visibility = "";
        // Round the drum and back out by its radius, so the front title sits flat at its true size.
        t.style.transform = `translateY(-50%) translateZ(${(-radius).toFixed(1)}px) rotateX(${(-a).toFixed(2)}deg) translateZ(${radius.toFixed(1)}px)`;
        t.style.opacity = (
          Math.cos((Math.min(off, 90) * Math.PI) / 180) ** 1.6 *
          (off < step / 2 ? 1 : 0.6)
        ).toFixed(3);
        t.style.filter =
          off < 1 ? "" : `blur(${Math.min(6, off * 0.1).toFixed(2)}px)`;
      });
      // The backdrops change as the drum passes halfway between two titles.
      const at = Math.round(pos);
      while (crossed < at) photo(++crossed, 1);
      while (crossed > at) photo(--crossed, -1);
      const now = mod(crossed, n);
      if (now !== shown) {
        setDir(mod(now - shown, n) <= n / 2 ? 1 : -1);
        shown = now;
        setActive(now);
      }
    };

    // The backdrops are drawn on a pool of layers, not one element per picture, so any number of them can be
    // moving at once. Going on, everything covering the screen shrinks away into the middle over a fixed time
    // while the new picture settles in underneath; scroll fast and several are shrinking at once, the smaller,
    // older ones on top, like looking down a tunnel. Going back, the picture grows out of the middle on top, and
    // the full-screen picture underneath stays until every picture growing over it has arrived, so the background
    // never shows.
    const D = 800;
    const SHRINK = "cubic-bezier(0.5, 0, 0.3, 1)";
    const SHADOW = "0 22px 46px -22px rgba(10, 10, 18, 0.30)";
    // How many pictures may be moving at once. Past that, the oldest shrinking one (by then tiny) is dropped, and
    // the oldest growing one (by then nearly full) is finished, so a frantic scroll never piles up layers.
    const MAX_LEAVE = 6;
    const MAX_GROW = 4;
    type Layer = {
      img: HTMLImageElement;
      role: "free" | "base" | "leave" | "grow" | "full";
      item: number;
      anim: Animation | null;
      t: number;
    };
    const layers: Layer[] = layerEls.current
      .filter(Boolean)
      .map((img) => ({ img: img!, role: "free", item: -1, anim: null, t: 0 }));
    let seq = 0;
    let crossed = 0;
    if (layers[0]) Object.assign(layers[0], { role: "base", item: 0, t: 0 });
    // Every picture fetched and decoded up front, so a layer can switch to any of them without a stall.
    list.current.forEach((it) => {
      const im = new Image();
      im.src = it.src;
      im.decode().catch(() => {});
    });
    const release = (L: Layer) => {
      L.anim?.cancel();
      L.anim = null;
      L.role = "free";
      L.img.style.visibility = "hidden";
      L.img.style.boxShadow = "";
      L.img.style.transform = "";
    };
    const take = (item: number) => {
      // A free layer, or else the oldest one shrinking away (by then the smallest).
      let L = layers.find((l) => l.role === "free");
      if (!L)
        L =
          layers
            .filter((l) => l.role === "leave")
            .sort((x, y) => x.t - y.t)[0] ?? layers[0];
      L.anim?.cancel();
      L.anim = null;
      L.item = item;
      const src = list.current[item].src;
      if (L.img.dataset.src !== src) {
        L.img.src = src;
        L.img.dataset.src = src;
      }
      L.img.style.visibility = "";
      L.img.style.transform = "";
      L.t = ++seq;
      return L;
    };
    const scaleOf = (L: Layer) => {
      const m = getComputedStyle(L.img).transform;
      return m && m !== "none" ? new DOMMatrixReadOnly(m).a : 1;
    };
    // Shrinks a layer away from whatever size it is now. Each new leaver goes under the ones already leaving.
    const shrink = (L: Layer) => {
      const from = scaleOf(L);
      L.anim?.cancel();
      L.role = "leave";
      L.t = ++seq;
      L.img.style.zIndex = String(600 - (seq % 500));
      L.img.style.boxShadow = SHADOW;
      const a = L.img.animate(
        { transform: [`scale(${from.toFixed(4)})`, "scale(0)"] },
        { duration: D * Math.max(0.35, from), easing: SHRINK, fill: "both" },
      );
      L.anim = a;
      a.onfinish = () => {
        if (L.anim === a) release(L);
      };
      const leaving = layers
        .filter((l) => l.role === "leave")
        .sort((x, y) => x.t - y.t);
      for (let k = 0; k < leaving.length - MAX_LEAVE; k++) release(leaving[k]);
    };
    // Once nothing is growing any more, the newest picture that has arrived is the one on screen; the rest go.
    const settleBase = () => {
      if (layers.some((l) => l.role === "grow")) return;
      const done = layers
        .filter((l) => l.role === "full" || l.role === "base")
        .sort((x, y) => y.t - x.t);
      const top = done[0];
      if (!top) return;
      done.slice(1).forEach(release);
      top.role = "base";
      top.img.style.zIndex = "1";
      top.img.style.boxShadow = "";
    };
    const photo = (toAt: number, d: number) => {
      const to = mod(toAt, n);
      if (reduced) {
        layers.filter((l) => l.role !== "free").forEach(release);
        const B = take(to);
        B.role = "base";
        B.img.style.zIndex = "1";
        return;
      }
      if (d > 0) {
        // Everything covering the screen shrinks away, the newest growing (smallest) first so it stays on top,
        // the full-screen picture last; the new picture settles in underneath from a slight zoom.
        layers
          .filter(
            (l) => l.role === "grow" || l.role === "full" || l.role === "base",
          )
          .sort((x, y) =>
            y.role === "base" ? -1 : x.role === "base" ? 1 : y.t - x.t,
          )
          .forEach(shrink);
        const B = take(to);
        B.role = "base";
        B.img.style.zIndex = "1";
        B.img.style.boxShadow = "";
        const settle = B.img.animate(
          { transform: ["scale(1.1)", "scale(1)"] },
          {
            duration: D,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "both",
          },
        );
        B.anim = settle;
        // It ends at its natural size, so nothing needs holding afterwards.
        settle.onfinish = () => {
          if (B.anim !== settle) return;
          settle.cancel();
          B.anim = null;
        };
      } else {
        // Back: the picture grows out of the middle, over everything.
        const G = take(to);
        G.role = "grow";
        G.img.style.zIndex = String(900 + (seq % 90));
        G.img.style.boxShadow = SHADOW;
        const a = G.img.animate(
          { transform: ["scale(0)", "scale(1)"] },
          { duration: D, easing: SHRINK, fill: "both" },
        );
        G.anim = a;
        const arrive = () => {
          if (G.anim !== a) return;
          a.cancel();
          G.anim = null;
          G.role = "full";
          G.img.style.boxShadow = "";
          settleBase();
        };
        a.onfinish = arrive;
        // Too many growing: the oldest is nearly full, so it simply arrives, and what's under it can go.
        const growing = layers
          .filter((l) => l.role === "grow")
          .sort((x, y) => x.t - y.t);
        if (growing.length > MAX_GROW) {
          const oldest = growing[0];
          oldest.anim?.cancel();
          oldest.anim = null;
          oldest.role = "full";
          oldest.img.style.transform = "";
          oldest.img.style.boxShadow = "";
          layers
            .filter(
              (l) => (l.role === "base" || l.role === "full") && l.t < oldest.t,
            )
            .forEach(release);
        }
      }
    };

    function tick() {
      const now = performance.now();
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      pos +=
        (target - pos) * (reduced ? 1 : 1 - Math.exp(-dt * (held ? 24 : 10)));
      const done = Math.abs(target - pos) < 0.0005 && Number.isInteger(target);
      if (done) pos = target;
      draw();
      if (done || !onScreen) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    }

    // A drag or swipe, by finger or mouse, in any direction, turns the drum under the hand: up and left go on,
    // down and right go back. Let go and it carries on a little with the throw, then settles. (Vertical touch
    // pans stay with the page — the section is touch-pan-y — so a phone can always scroll past.)
    let hand: {
      x: number;
      y: number;
      from: number;
      id: number;
      last: number;
      t: number;
      v: number;
    } | null = null;
    const PX = 230;
    const along = (e: PointerEvent) => {
      const dx = e.clientX - hand!.x;
      const dy = e.clientY - hand!.y;
      return Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("button")) return;
      clearTimeout(idle);
      hand = {
        x: e.clientX,
        y: e.clientY,
        from: target,
        id: e.pointerId,
        last: 0,
        t: performance.now(),
        v: 0,
      };
    };
    const onMove = (e: PointerEvent) => {
      if (!hand || e.pointerId !== hand.id) return;
      const d = along(e);
      if (!held && Math.abs(d) < 6) return;
      if (!held) {
        held = true;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
      const now = performance.now();
      hand.v = (d - hand.last) / Math.max(1, now - hand.t);
      hand.last = d;
      hand.t = now;
      moving = Math.sign(hand.v) || moving;
      target = hand.from + d / PX;
      if (reduced) target = Math.round(target);
      wake();
    };
    const onUp = (e: PointerEvent) => {
      const h = hand;
      hand = null;
      if (!h || e.pointerId !== h.id) return;
      const wasHeld = held;
      held = false;
      if (!wasHeld) return;
      // The throw: how fast the hand was going, carried on for a moment, at most three titles.
      target += clamp((h.v * 200) / PX, -3, 3);
      settle();
    };

    // The wheel and trackpad turn it continuously; a pause settles it. While the drum isn't filling the screen
    // the wheel is left to the page — and at the first/last title the wheel moving off the end is released to
    // the page too, so the drum never traps the scroll.
    const onWheel = (e: WheelEvent) => {
      const delta =
        (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) *
        (e.deltaMode === 1 ? 16 : 1);
      const b = el.getBoundingClientRect();
      const fills = Math.abs(b.top) < 4 && b.bottom >= window.innerHeight - 4;
      if (!fills || !delta || n < 2) return;
      const idx = mod(Math.round(target), n);
      if ((delta > 0 && idx >= n - 1) || (delta < 0 && idx <= 0)) {
        // Boundary release — the event is left to the page (and to any
        // smooth-scroll library listening further up).
        giveWheel();
        return;
      }
      // Ours: stop the page scrolling, including a smooth-scroll library listening further up.
      takeWheel();
      e.preventDefault();
      e.stopPropagation();
      nudge(delta / 450);
      settleSoon(reduced ? 60 : 180);
    };
    const onKey = (e: KeyboardEvent) => {
      const d =
        e.key === "ArrowDown" || e.key === "ArrowRight"
          ? 1
          : e.key === "ArrowUp" || e.key === "ArrowLeft"
            ? -1
            : 0;
      if (!d) return;
      e.preventDefault();
      nav.current.step(d);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      wake();
    });
    io.observe(el);
    // Ownership release when the page scrolls the drum away without a
    // wheel (scrollbar, keyboard, nav links).
    const fillsIO = new IntersectionObserver(
      ([e]) => {
        if (owns && !(e.isIntersecting && e.intersectionRatio >= 0.98)) {
          giveWheel();
        }
      },
      { threshold: [0, 0.98] },
    );
    fillsIO.observe(el);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    measure();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      giveWheel();
      io.disconnect();
      fillsIO.disconnect();
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("keydown", onKey);
    };
  }, [n]);

  const item = items[active];
  return (
    <section
      ref={host}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Titles. Use the arrow keys to turn the drum."
      className={`relative h-svh cursor-grab touch-pan-y overflow-hidden bg-white text-[#0a0a0c] select-none active:cursor-grabbing group/slider focus-visible:outline-none ${className}`}
    >
      {/* The backdrops, on a pool of layers in a stacking context of their own, under the drum and the controls,
          however many are moving. The current picture is described to screen readers once, here. */}
      <div className="absolute inset-0 isolate z-0 overflow-hidden [contain:strict]">
        {Array.from({ length: 14 }, (_, i) => (
          <img
            key={i}
            ref={(el) => {
              layerEls.current[i] = el;
            }}
            src={i === 0 ? items[0]?.src : undefined}
            data-src={i === 0 ? items[0]?.src : undefined}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 size-full origin-center object-cover"
            style={{ visibility: i === 0 ? undefined : "hidden", zIndex: 1 }}
          />
        ))}
        <span role="img" aria-label={item.alt} className="sr-only" />
      </div>
      {/* The legibility wash — the reference's dark shades flipped to soft
          paper light, so the ink title and caption stay crisp over the marks. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[100] bg-[radial-gradient(55%_26%_at_100%_52%,rgba(255,255,255,0.78),rgba(255,255,255,0)_100%),linear-gradient(90deg,rgba(255,255,255,0.58),rgba(255,255,255,0.10)_70%),linear-gradient(0deg,rgba(255,255,255,0.52),rgba(255,255,255,0)_35%)]"
      />
      {/* The window the front title sits in. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-[5vw] top-1/2 z-[101] h-[1.3em] -translate-y-1/2 border-y border-[rgba(10,10,12,0.26)] text-[clamp(2.3rem,7.5vw,7rem)]"
      />
      <div className="absolute inset-0 z-[102] [perspective:1100px]">
        <div
          ref={drum}
          className="absolute top-1/2 left-[5vw] text-[clamp(2.3rem,7.5vw,7rem)] leading-none font-medium tracking-[-0.03em] [transform-style:preserve-3d]"
          style={{ fontFamily: "var(--font-display, 'Inter Tight', sans-serif)" }}
        >
          {items.map((it, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              onClick={() => nav.current.to(i)}
              aria-hidden="true"
              className="absolute top-0 left-0 origin-center cursor-pointer whitespace-nowrap text-[#0a0a0c] [backface-visibility:hidden] focus-visible:outline-none"
              style={{ transform: "translateY(-50%)" }}
            >
              {it.title}
            </button>
          ))}
        </div>
      </div>

      {/* How to move, top right. */}
      <p
        className="pointer-events-none absolute top-[max(4vh,1.25rem)] right-[5vw] z-[103] text-[12px] font-medium tracking-[0.06em] uppercase text-[#74778d]"
        style={{ fontFamily: "var(--font-tech, ui-monospace, monospace)" }}
      >
        <span className="[@media(pointer:coarse)]:hidden">Swipe or scroll</span>
        <span className="hidden [@media(pointer:coarse)]:inline">
          Swipe to turn
        </span>
      </p>

      {/* The front title's caption and skill tags, right-aligned between the two hairlines. On phones the drum
          fills the band and the titles above and below it, so it sits bottom left, over the controls. */}
      <div className="pointer-events-none absolute bottom-[calc(max(5vh,1.5rem)+4.75rem)] left-[5vw] z-[103] md:top-1/2 md:right-[5vw] md:bottom-auto md:left-auto md:-translate-y-1/2">
        <p
          aria-live="polite"
          className="max-w-[20rem] py-[0.1em] text-[15px] leading-[22px] text-[#3a3c4a] [clip-path:inset(0_-0.3em)] md:text-right md:text-[16px]"
          style={{ fontFamily: "var(--font-display, 'Inter Tight', sans-serif)" }}
        >
          <span className="sr-only">
            {active + 1} of {n}: {item.title}.{" "}
          </span>
          <span
            key={active}
            className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_0.08s_both]"
            style={{ ["--dir" as string]: dir }}
          >
            {item.caption}
          </span>
        </p>
        {item.tags?.length ? (
          <ul
            className="mt-3 flex max-w-[20rem] flex-wrap gap-1.5 md:justify-end"
            aria-label="Skill sets"
          >
            {item.tags.map((tag) => (
              <li key={tag} className="drum-tag">
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* The count, the bars and the arrows bottom right. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[103] flex justify-end px-[5vw] pb-[max(5vh,1.5rem)]">
        <div className="pointer-events-auto flex w-full shrink-0 items-center justify-between gap-6 md:w-auto md:justify-end">
          <div className="flex items-center gap-3 md:gap-4">
            <span
              aria-hidden="true"
              className="shrink-0 py-[0.1em] text-[13px] font-medium whitespace-nowrap tabular-nums text-[#0a0a0c] [clip-path:inset(0_-0.3em)]"
              style={{ fontFamily: "var(--font-tech, ui-monospace, monospace)" }}
            >
              <span
                key={active}
                className="inline-block animate-[drum-in_0.9s_cubic-bezier(0.22,1,0.36,1)_both]"
                style={{ ["--dir" as string]: dir }}
              >
                {String(active + 1).padStart(2, "0")}
              </span>
              <span className="opacity-55">
                {" "}
                / {String(n).padStart(2, "0")}
              </span>
            </span>
            <div className="flex items-center">
              {items.map((it, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show ${it.title}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={() => nav.current.to(i)}
                  className="group/bar grid h-10 cursor-pointer place-items-center px-[2px] focus-visible:outline-2 md:px-[3px] focus-visible:outline-offset-0 focus-visible:outline-[#0a0a0c]"
                >
                  <span
                    className={`block h-[2px] rounded-full transition-[width,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      i === active
                        ? "w-5 bg-[#1a2ffb] opacity-100 md:w-7"
                        : "w-2 bg-current opacity-30 group-hover/bar:opacity-60 md:w-3"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[-1, 1].map((d) => (
              <button
                key={d}
                type="button"
                aria-label={d < 0 ? "Previous title" : "Next title"}
                onClick={() => nav.current.step(d)}
                className="grid size-11 cursor-pointer place-items-center rounded-full border border-[rgba(10,10,12,0.3)] text-[#0a0a0c] transition-[background-color,border-color,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[rgba(10,10,12,0.6)] hover:bg-[rgba(10,10,12,0.06)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a0a0c] active:scale-95"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="16"
                  height="16"
                  aria-hidden="true"
                  className={d < 0 ? "-rotate-90" : "rotate-90"}
                >
                  <path
                    d="M3 8h10M9 4l4 4-4 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            ))}
          </div>
        </div>
      </div>
      <style>{`@keyframes drum-in { from { transform: translateY(calc(var(--dir, 1) * 135%)); } to { transform: none; } } .drum-tag { font-family: var(--font-tech, ui-monospace, monospace); font-size: 9.5px; letter-spacing: 0.07em; text-transform: uppercase; font-weight: 600; padding: 5px 10px; border: 1px solid rgba(10,10,12,0.2); border-radius: 999px; color: #3a3c4a; background: rgba(255,255,255,0.72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px); white-space: nowrap; } @media (prefers-reduced-motion: reduce) { [class*="animate-[drum"] { animation: none !important; } }`}</style>
      {/* The focus ring, drawn above the pictures and the shade, which would otherwise cover the section's own
          outline. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[4px] z-[1000] rounded-[2px] opacity-0 ring-2 ring-[#0a0a0c] group-focus-visible/slider:opacity-100"
      />
    </section>
  );
}

export default WordDrum;
