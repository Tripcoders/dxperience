"use client";

/**
 * PaperMarquee — the SiteMarquee mechanic: a constant-speed infinite
 * track. The offset decreases by unit * SPEED * dt each frame (SPEED
 * 0.055 units/sec — the codrops value), wrapped by modulo over the
 * spacing of one repeat unit, and only runs while visible
 * (IntersectionObserver, 100px margin).
 */

import {
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { usePaper } from "./engine";

const SPEED = 0.055;

interface PaperMarqueeProps {
  children: ReactNode;
  className?: string;
  /** Track element class (the flex w-max row). */
  trackClassName?: string;
  /** Seconds per repeat unit — pass 0 to use the codrops constant. */
  speed?: number;
  /** Flip to run right-to-left (default) or left-to-right. */
  direction?: 1 | -1;
}

export function PaperMarquee({
  children,
  className,
  trackClassName,
  speed = SPEED,
  direction = 1,
}: PaperMarqueeProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const paper = usePaper();

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let unit = 0;
    let offset = 0;
    let visible = false;

    const measure = () => {
      const kids = track.children;
      // unit = spacing between the first child of repeat N and repeat N-1
      // (with two rendered copies, kids[0] and the copy count position).
      const half = Math.ceil(kids.length / 2);
      if (kids.length >= 3 && half < kids.length) {
        unit =
          (kids[half] as HTMLElement).offsetLeft -
          (kids[0] as HTMLElement).offsetLeft;
      }
      if (unit > 0) offset %= unit;
    };

    const write = (ratio: number) => {
      if (!visible || unit <= 0) return;

      const dt = Math.max(ratio, 0.25) / 60;

      offset -= unit * speed * dt * direction;
      offset %= unit;

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
    };

    measure();

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    ro?.observe(track);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { rootMargin: "100px" },
    );
    io.observe(viewport);

    const stop = paper?.write(write);

    return () => {
      ro?.disconnect();
      io.disconnect();
      stop?.();
    };
  }, [paper, speed, direction]);

  return (
    <div ref={viewportRef} className={`overflow-hidden ${className ?? ""}`}>
      <div
        ref={trackRef}
        className={`flex w-max items-center will-change-transform ${trackClassName ?? ""}`}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
