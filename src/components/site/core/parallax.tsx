"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  sizes?: string;
  range?: number;
  scaleTo?: number;
  children?: ReactNode;
}

/**
 * Scroll-linked parallax media — image drifts inside an overflow-hidden
 * frame while scrolling through the viewport (lusion's signature depth).
 */
export function ParallaxImage({
  src,
  alt,
  className = "",
  imgClassName = "",
  priority = false,
  sizes = "100vw",
  range = 9,
  scaleTo = 1.18,
  children,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  /* The skeleton pre-fill: the dot-grid pulse covers the frame until the
   * image decodes — the media renders first, the parallax just settles. */
  const [loaded, setLoaded] = useState(false);
  // Cached images complete before onLoad attaches — catch in the ref
  // callback (runs once the element is mounted).
  const attachImg = (el: HTMLImageElement | null) => {
    if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
  };
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [`-${range}%`, `${range}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden bg-background ${className}`}>
      <motion.div
        className="absolute inset-0"
        style={
          reduced
            ? undefined
            : { y, scale: scaleTo, willChange: "transform" }
        }
      >
        <Image
          ref={attachImg}
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          onLoad={() => setLoaded(true)}
          className={`object-cover ${imgClassName}`}
        />
      </motion.div>
      <span
        aria-hidden
        className={`media-skeleton pointer-events-none absolute inset-0 z-[2] transition-opacity duration-500 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
      {children}
    </div>
  );
}
