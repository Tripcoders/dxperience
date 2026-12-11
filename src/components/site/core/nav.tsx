"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useRouter } from "./router";
import { useLenis, usePaper } from "./smooth-scroll";
import { DxLogo } from "./logo";
import { pageGate } from "./page-gate";
import { StaggeredMenu, type StaggeredMenuItem } from "./staggered-menu";
import { Spring } from "./paper/spring";

const MENU_ITEMS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Work", to: "/work" },
  { label: "Contact", to: "/contact" },
];

/**
 * The site's ambient music — the director's own produced-and-mixed
 * track, streamed from the CDN and looped. AUTOPLAYS with the site:
 * the swell begins on load when the browser allows it, and the moment
 * any first gesture lands where it doesn't (the autoplay policy), the
 * music starts there — the visitor hears it first and can switch it off
 * themselves with the header toggle. The toggle fades it both ways:
 * ON is a nice swell in, OFF is a quiet settle out.
 */
const MUSIC_SRC =
  "https://3z7nnpg53n.ufs.sh/f/ER6RHxVgKvwzIKSEbvsekKGQ5ycJUutPdxVOL3a8iw7b9nzN";
const MUSIC_VOLUME = 0.72;
const FADE_IN_S = 1.6;
const FADE_OUT_S = 0.9;

function useAmbientSound() {
  const [muted, setMuted] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef(0);
  /** The direction of the fade in flight — guards a rapid double
   *  toggle (a new fade always starts from the live volume). */
  const fadeDirRef = useRef<"in" | "out" | null>(null);

  /** Volume ramp — walks the element's volume to `to` over `seconds`,
   *  ease-out so the swell arrives softly and the quiet settles early. */
  const fadeTo = (a: HTMLAudioElement, to: number, seconds: number, done?: () => void) => {
    cancelAnimationFrame(rafRef.current);
    const from = a.volume;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / (seconds * 1000));
      const e = 1 - Math.pow(1 - t, 2);
      a.volume = Math.min(1, Math.max(0, from + (to - from) * e));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        fadeDirRef.current = null;
        done?.();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    fadeDirRef.current = "out";
    /* fade out quietly, then hold the stream paused */
    fadeTo(a, 0, FADE_OUT_S, () => {
      if (fadeDirRef.current === "out") a.pause();
    });
  }, []);

  /** Starts the stream. Resolves true when the music is actually
   *  playing — false when the browser blocked it (autoplay policy) or
   *  the stream is unavailable, so callers can keep the UI honest. */
  const start = useCallback((): Promise<boolean> => {
    try {
      if (!audioRef.current) {
        if (typeof Audio === "undefined") return Promise.resolve(false);
        const a = new Audio(MUSIC_SRC);
        a.loop = true;
        a.preload = "auto";
        a.volume = 0;
        audioRef.current = a;
      }
      const a = audioRef.current;
      fadeDirRef.current = "in";
      /* If the gesture/permission allows, the ramp starts from wherever
         the last fade left the volume. */
      return a
        .play()
        .then(() => {
          if (fadeDirRef.current === "in") {
            fadeTo(a, MUSIC_VOLUME, FADE_IN_S);
          }
          return true;
        })
        .catch(() => {
          /* blocked or stream unavailable — the toggle still flips visually */
          fadeDirRef.current = null;
          return false;
        });
    } catch {
      /* audio unavailable — the toggle still flips visually */
      return Promise.resolve(false);
    }
  }, []);

  const toggle = useCallback(() => {
    setMuted((m) => {
      if (m) start();
      else stop();
      return !m;
    });
  }, [start, stop]);

  /* AUTOPLAY — the music starts with the site. The first attempt rides
     the load itself; where the browser's autoplay policy blocks sound
     before a gesture, the very first interaction anywhere on the page
     (tap, key, wheel) starts the swell instead. Either way the visitor
     hears the track first and switches it off themselves if they want.
     The sound toggle's own clicks are exempt — the toggle's handler
     starts/stops on its own path. */
  useEffect(() => {
    let cancelled = false;
    let attached = false;
    let starting = false;
    const detach = () => {
      if (!attached) return;
      attached = false;
      window.removeEventListener("pointerdown", onGesture, true);
      window.removeEventListener("keydown", onGesture, true);
      window.removeEventListener("wheel", onGesture, true);
      window.removeEventListener("touchstart", onGesture, true);
    };
    const onGesture = (e: Event) => {
      /* The toggle handles its own gesture — never fight it. */
      const t = e.target as Element | null;
      if (t && typeof t.closest === "function" && t.closest("#header-right-sound-btn")) {
        detach();
        return;
      }
      if (starting) return;
      starting = true;
      start().then((ok) => {
        starting = false;
        /* The listeners stay armed until the music is ACTUALLY playing —
           a gesture that carries no media activation (some synthetic or
           programmatic events) burns nothing and the next one retries. */
        if (cancelled) return;
        if (ok) {
          detach();
          setMuted(false);
        }
      });
    };
    start().then((ok) => {
      if (cancelled) return;
      if (ok) {
        setMuted(false);
        return;
      }
      attached = true;
      window.addEventListener("pointerdown", onGesture, true);
      window.addEventListener("keydown", onGesture, true);
      window.addEventListener("wheel", onGesture, { capture: true, passive: true });
      window.addEventListener("touchstart", onGesture, { capture: true, passive: true });
    });
    return () => {
      cancelled = true;
      detach();
    };
  }, [start]);

  /* unmount — stop the ramp and the stream outright */
  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      audioRef.current?.pause();
    },
    [],
  );

  return { muted, toggle };
}

/**
 * The reference header — fixed bar with mix-blend logo, sound toggle with
 * animated bars, "LET'S TALK" dark pill and "MENU" pill (rotating dots +
 * flip label). The header itself is untouched; the menu it opens is the
 * React Bits staggered panel (see staggered-menu.tsx): colored underlays
 * slide in, the panel follows, then labels/numbers/footer stagger in.
 */
export function Nav() {
  const { route } = useRouter();
  const lenis = useLenis();
  const paper = usePaper();
  const [open, setOpen] = useState(false);
  const { muted, toggle } = useAmbientSound();
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  // The boot entrance — the nav is part of the page's staggered reveal:
  // after the curtain lifts, the logo lands first, then the right-side
  // buttons cascade in behind it (CSS keyframes, gated on the pageGate
  // exactly like the hero's choreography). Latches once — route swaps
  // never replay it (the nav is persistent chrome).
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (pageGate.isOpen()) {
      const raf = requestAnimationFrame(() => setGo(true));
      return () => cancelAnimationFrame(raf);
    }
    const unsub = pageGate.subscribe(() => setGo(true));
    const failsafe = window.setTimeout(() => setGo(true), 9000);
    return () => {
      unsub();
      window.clearTimeout(failsafe);
    };
  }, []);

  // The stick spring — the codrops SiteNav mechanic: past 60px of scroll
  // the bar springs into its raised pill state; back under 20px it springs
  // out (hysteresis so it never chatters at the threshold). The spring
  // (response 0.5, underdamped) writes --nav-stick every frame it's
  // awake, and the header's width/padding/background/border all ride it.
  useEffect(() => {
    if (!paper || !headerRef.current) return;

    const ON = 60;
    const OFF = 20;

    /* The ELASTIC morph — underdamped (dampingRatio 0.58) so the bar→pill
       exchange overshoots and settles with a springy bounce, exactly the
       elastic feel of a physical card snapping into its holder. The
       spring's live velocity also drives a jelly squash-stretch
       (--nav-squash): the bar compresses slightly while it's morphing
       fastest and stretches back as it settles — the whole transition
       reads as one elastic body, never a linear tween. */
    const stick = new Spring(0, { response: 0.34, dampingRatio: 0.58 });
    let stuck = false;

    return paper.write((ratio: number) => {
      const y = paper.scrollY();

      if (!stuck && y > ON) {
        stuck = true;
        stick.setTarget(1);
      } else if (stuck && y < OFF) {
        stuck = false;
        stick.setTarget(0);
      }

      if (stick.sleeping) return;

      stick.step(Math.max(ratio, 0.25) / 60);

      // The jelly channel — velocity (value-units/s, peaks ~12 mid-morph)
      // mapped to a ≤5% squash, clamped so a violent flick can't distort.
      const squash = Math.min(Math.abs(stick.velocity) * 0.0042, 0.05);
      headerRef.current?.style.setProperty("--nav-stick", `${stick.value}`);
      headerRef.current?.style.setProperty("--nav-squash", `${squash}`);
    });
  }, [paper]);

  const activeView = route.view === "case" ? "work" : route.view;

  const menuItems: StaggeredMenuItem[] = MENU_ITEMS.map((item) => ({
    ...item,
    active:
      item.to === "/"
        ? activeView === "home"
        : activeView === item.to.slice(1),
  }));

  const handleItemNavigate = useCallback(
    (item: StaggeredMenuItem) => {
      setOpen(false);
      // Same-route home click should also return to top — the snappy
      // navigation scroll (duration 1, the codrops curve).
      if (activeView === "home" && item.to === "/") {
        if (paper) paper.scrollTo(0);
        else window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [activeView, paper],
  );

  // Lock page scroll behind the open menu — Lenis must be stopped
  // (wheel input is virtualized and ignores CSS overflow).
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open, lenis]);

  // Close on outside click / Escape; move focus in/out
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (
        !menuRef.current?.contains(t) &&
        !menuBtnRef.current?.contains(t) &&
        !headerRef.current?.contains(t)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    // Hand focus to the first panel link once the entrance has begun
    const t = window.setTimeout(
      () =>
        menuRef.current
          ?.querySelector<HTMLAnchorElement>(".sm-panel-item")
          ?.focus({ preventScroll: true }),
      500,
    );
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open]);

  return (
    <div id="site-header" data-go={go || undefined}>
      <header
        id="header"
        className={open ? "--menu-opened" : undefined}
        ref={headerRef}
      >
        <div id="header-container">
          {/* Logo — the preloader's pixel D as a full-black SVG + wordmark */}
          <Link to="/" id="header-logo" ariaLabel="DXPERIENCE — home">
            <DxLogo />
          </Link>

          <div id="header-right">
            {/* Sound toggle — the audio-wave button. ON: a traveling wave
                STROKE (a line making a wave). OFF: the five quiet bars
                lying low (the paused waveform). Hover: the SAME flow-fill
                flood as every .cta pill — a circle at the heart swells
                until the disc floods brand blue (see .sound-flood). */}
            <button
              id="header-right-sound-btn"
              className={muted ? "is-muted" : undefined}
              onClick={toggle}
              aria-label={muted ? "Unmute ambient sound" : "Mute ambient sound"}
              aria-pressed={!muted}
              title={muted ? "Play ambient sound" : "Mute ambient sound"}
            >
              <span className="sound-flood" aria-hidden />
              <span className="sound-wave" aria-hidden>
                <svg viewBox="0 0 64 24" preserveAspectRatio="none" aria-hidden="true">
                  <path
                    className="sound-wave-path"
                    d="M0 12 Q8 0 16 12 T32 12 T48 12 T64 12"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
              <span className="sound-bars" aria-hidden>
                <i />
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>

            {/* LET'S TALK — the standard .cta pill (flow-fill hover) */}
            <Link to="/contact" id="header-right-talk-btn" className="cta" ariaLabel="Let's talk — contact">
              <span className="cta-dot" aria-hidden />
              <span className="cta-text">Let&apos;s talk</span>
              <span className="cta-arrow" aria-hidden>
                {/* placeholder: arrow shape */}
                <div
                  style={{
                    width: 16,
                    height: 16,
                    border: `1.8px solid transparent`,
                    borderTopColor: "currentColor",
                    borderRightColor: "currentColor",
                    transform: "rotate(45deg)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                />
              </span>
            </Link>

            {/* MENU — label flips to CLOSE, dots rotate 270°. No color
                flood on hover: the button stays its quiet white self and
                lets the dots-rotate + label-flip do the talking (the menu
                animation it always had). */}
            <button
              id="header-right-menu-btn"
              ref={menuBtnRef}
              className={`pill-btn ${open ? "--opened" : ""}`}
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-haspopup="true"
              aria-label={open ? "Close menu" : "Menu"}
            >
              <span className="menu-label">
                <span className="menu-label-open">Menu</span>
                <span className="menu-label-close">Close</span>
              </span>
              <span className="menu-dots" aria-hidden>
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* The staggered menu — React Bits opening effect, site's own content.
          The header pill above stays the sole toggle for it. */}
      <StaggeredMenu
        open={open}
        items={menuItems}
        onClose={() => setOpen(false)}
        onItemNavigate={handleItemNavigate}
        rootRef={menuRef}
      />
    </div>
  );
}
