"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLenis } from "../core/smooth-scroll";

interface ReelContextValue {
  /** Open the shared fullscreen showreel overlay. */
  openReel: () => void;
}

const ReelContext = createContext<ReelContextValue>({ openReel: () => {} });

/**
 * Shared reel trigger — every reel card on the page (the jacks card, the red
 * PLAY REEL panel) opens the ONE fullscreen overlay mounted at Home level.
 */
export function useReel() {
  return useContext(ReelContext);
}

/**
 * Fullscreen reel overlay — the reference #video-overlay: black stage,
 * contained video, round close button, bottom control strip with
 * play/mute toggles and a scaleX progress bar.
 * (Extracted verbatim from the retired PlayReel section.)
 */
function VideoOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const lenis = useLenis();

  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const v = videoRef.current;
    if (v) {
      v.currentTime = 0;
      v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open, onClose, lenis]);

  useEffect(() => {
    if (!open) return;
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => {
      if (barRef.current && v.duration) {
        barRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      }
    };
    const onEnd = () => setPlaying(false);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnd);
    };
  }, [open]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }, []);

  if (!open) return null;

  return (
    <div id="video-overlay" className="--open" role="dialog" aria-label="DXPERIENCE showreel" aria-modal="true">
      <video ref={videoRef} src="/media/reel.mp4" playsInline muted={muted} onClick={togglePlay} />
      <button className="video-close" onClick={onClose} aria-label="Close video">
        ✕
      </button>
      <div className="video-controls">
        <button type="button" onClick={togglePlay}>
          {playing ? "Pause" : "Play"}
        </button>
        <span className="video-progress">
          <i ref={barRef} />
        </span>
        <button type="button" onClick={toggleMute}>
          {muted ? "Unmute" : "Mute"}
        </button>
      </div>
    </div>
  );
}

/**
 * Provides the reel context and mounts the single overlay instance above the
 * whole home tree. No backend — pure client-side video state.
 */
export function ReelProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openReel = useCallback(() => setOpen(true), []);
  const closeReel = useCallback(() => setOpen(false), []);

  return (
    <ReelContext.Provider value={{ openReel }}>
      {children}
      <VideoOverlay open={open} onClose={closeReel} />
    </ReelContext.Provider>
  );
}
