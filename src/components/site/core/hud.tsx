"use client";

import { useEffect, useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";

/** The ambient site music — the director's own mix, streamed from the CDN. */
const MUSIC_SRC =
  "https://3z7nnpg53n.ufs.sh/f/ER6RHxVgKvwzIKSEbvsekKGQ5ycJUutPdxVOL3a8iw7b9nzN";

/** Fade shapes — the switch-on swells in nicely, the switch-off settles
 *  out quietly (a breath, not a cut). */
const FADE_IN_S = 1.6;
const FADE_OUT_S = 0.9;
const MUSIC_VOLUME = 0.72;

/**
 * The fixed bottom-right HUD from lusion.co — a mono scroll-progress counter
 * and a PLAY/MUTE toggle for the site's ambient music (the streamed MP3,
 * looped; starts only on the user's gesture and fades both ways).
 */
export function Hud() {
  const { scrollYProgress } = useScroll();
  const [count, setCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef(0);
  /** The volume the fade is currently traveling toward — guards a double
   *  toggle mid-fade (the new fade always starts from wherever the old
   *  one left the volume). */
  const fadingToRef = useRef<"in" | "out" | null>(null);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const n = Math.round(v * 100);
    setCount((prev) => (prev === n ? prev : n));
    // Fade out near the page end so it never collides with the footer marquee
    const end = v > 0.975;
    setNearEnd((prev) => (prev === end ? prev : end));
  });

  // One lazily-created element for the whole session; stop everything on
  // unmount.
  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const ensureAudio = (): HTMLAudioElement | null => {
    if (audioRef.current) return audioRef.current;
    if (typeof Audio === "undefined") return null;
    const a = new Audio(MUSIC_SRC);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    audioRef.current = a;
    return a;
  };

  /** Volume ramp — walks the element's volume to `to` over `seconds`,
   *  starting from wherever it currently sits. */
  const fadeTo = (a: HTMLAudioElement, to: number, seconds: number, done?: () => void) => {
    cancelAnimationFrame(rafRef.current);
    const from = a.volume;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / (seconds * 1000));
      // ease-out — the swell arrives softly, the quiet settles early
      const e = 1 - Math.pow(1 - t, 2);
      a.volume = Math.min(1, Math.max(0, from + (to - from) * e));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        fadingToRef.current = null;
        done?.();
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const toggle = () => {
    const a = ensureAudio();
    if (!a) return;

    if (fadingToRef.current === "in" || (playing && fadingToRef.current === null)) {
      // ON → OFF: fade out quietly, then hold the stream paused.
      fadingToRef.current = "out";
      setPlaying(false);
      fadeTo(a, 0, FADE_OUT_S, () => {
        if (fadingToRef.current === "out") a.pause();
      });
      return;
    }

    // OFF → ON: fade in nicely. The play() promise is the user gesture
    // the autoplay policy needs; the ramp starts from the live volume.
    fadingToRef.current = "in";
    setPlaying(true);
    a.play()
      .then(() => {
        if (fadingToRef.current === "in") {
          fadeTo(a, MUSIC_VOLUME, FADE_IN_S);
        }
      })
      .catch(() => {
        // Stream unavailable — fail silent, the toggle simply does nothing.
        fadingToRef.current = null;
        setPlaying(false);
      });
  };

  return (
    <div
      className={`pointer-events-none fixed bottom-5 right-5 z-40 hidden flex-col items-end gap-2.5 transition-opacity duration-500 lg:flex ${
        nearEnd ? "opacity-0" : "opacity-100"
      }`}
    >
      <button
        onClick={toggle}
        className="dx-label pointer-events-auto rounded-full border border-dx-fg/25 bg-dx-bg/60 px-4 py-2 !text-[9px] text-dx-fg backdrop-blur-sm transition-colors duration-300 hover:border-dx-blue hover:text-dx-blue"
        aria-pressed={playing}
        aria-label={playing ? "Mute ambient music" : "Play ambient music"}
      >
        {playing ? "Mute" : "Play"}
      </button>
      <div className="flex flex-col items-end gap-1.5" aria-hidden>
        <span className="dx-label !text-[10px] tabular-nums text-dx-mute">{count}</span>
        <span className="block h-px w-10 bg-dx-line-strong">
          <span
            className="block h-full bg-dx-accent transition-[width] duration-150 ease-out"
            style={{ width: `${count}%` }}
          />
        </span>
      </div>
    </div>
  );
}
