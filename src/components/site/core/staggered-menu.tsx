"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type Ref,
} from "react";
import { gsap } from "gsap";
import { site } from "@/content/site";
import { Link } from "./router";
import { NewsletterField } from "./newsletter-field";

/* ============================================================
   STAGGERED MENU — the React Bits StaggeredMenu opening effect
   baked into the site's own header.

   Only the ANIMATION system of the React Bits component is used:
   · two colored underlay layers slide in first (power4.out, 0.07s apart)
   · the white panel follows (0.65s power4.out)
   · item labels rise out of their clip boxes (yPercent 140 → 0) while
     rotating 10° → 0, staggered 0.1s apart (1s power4.out)
   · item numbers bloom in behind the labels (--sm-num-opacity, 0.08s apart)
   · footer blocks + socials rise and fade in last (0.08s apart)
   · close: the SAME choreography played back in reverse — footer and
     labels settle first, the panel slides off, the underlays peel away
     in reverse order and the veil fades last, so the layers go BACK.

   The header and its menu pill button are NOT part of this component —
   they stay exactly as they were (nav.tsx owns the open state).
   ============================================================ */

export interface StaggeredMenuItem {
  label: string;
  to: string;
  active?: boolean;
  ariaLabel?: string;
}

interface StaggeredMenuProps {
  open: boolean;
  items: StaggeredMenuItem[];
  onClose: () => void;
  onItemNavigate?: (item: StaggeredMenuItem) => void;
  /** Ref onto the fixed wrapper — lets nav.tsx run its click-away logic. */
  rootRef?: Ref<HTMLDivElement>;
}

/** Underlay colors — the purple flashes as the leading edge, the brand
    blue carries the mass, then the white panel settles over both. */
const PRELAYERS = ["#8832f7", "#1a2ffb"];

/** Isomorphic layout effect — runs before paint on the client, silently
    skipped during SSR (no React useLayoutEffect warning). */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Flip-label link text: base slides up, blue clone rises from below. */
function MenuLinkText({ label }: { label: string }) {
  return (
    <span className="ml-flip">
      <span className="ml-text" aria-hidden>
        {label}
      </span>
      <span className="ml-clone" aria-hidden>
        {label}
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function StaggeredMenu({
  open,
  items,
  onClose,
  onItemNavigate,
  rootRef,
}: StaggeredMenuProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const preLayersRef = useRef<HTMLDivElement | null>(null);
  const preLayerElsRef = useRef<HTMLDivElement[]>([]);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const openTlRef = useRef<gsap.core.Timeline | null>(null);
  const closeTlRef = useRef<gsap.core.Timeline | null>(null);
  const firstRunRef = useRef(true);

  // Mount setup — park every layer and the panel fully offscreen right and
  // flip them visible (they are CSS-hidden until this runs, no FOUC).
  useIsoLayoutEffect(() => {
    const panel = panelRef.current;
    const preContainer = preLayersRef.current;
    if (!panel || !preContainer) return;
    const layers = Array.from(
      preContainer.querySelectorAll<HTMLDivElement>(".sm-prelayer"),
    );
    preLayerElsRef.current = layers;
    gsap.set([panel, ...layers], { xPercent: 100, opacity: 1 });
    gsap.set(preContainer, { opacity: 1 });
  }, []);

  /** The open timeline — the exact stagger choreography of the source. */
  const buildOpenTimeline = useCallback(() => {
    const panel = panelRef.current;
    const veil = veilRef.current;
    if (!panel) return null;

    openTlRef.current?.kill();
    if (closeTlRef.current) {
      closeTlRef.current.kill();
      closeTlRef.current = null;
    }

    const itemEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-itemLabel"),
    );
    const numberEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-item"),
    );
    const footBlocks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-foot-block"),
    );
    const socialTitle = panel.querySelector<HTMLElement>(".sm-socials-title");
    const socialLinks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-socials-link"),
    );

    // Pre-set the entrance states the timeline will play out of.
    if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
    if (numberEls.length) gsap.set(numberEls, { "--sm-num-opacity": 0 });
    if (footBlocks.length) gsap.set(footBlocks, { y: 25, opacity: 0 });
    if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
    if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });

    const tl = gsap.timeline({ paused: true });

    // The dark veil blooms behind the header first.
    if (veil) {
      tl.fromTo(
        veil,
        { opacity: 0 },
        { opacity: 1, duration: 0.5, ease: "power2.out" },
        0,
      );
    }

    // Colored underlays — each starts 0.07s after the previous one.
    const layers = preLayerElsRef.current;
    layers.forEach((el, i) => {
      tl.fromTo(
        el,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.5, ease: "power4.out" },
        i * 0.07,
      );
    });
    const lastTime = layers.length ? (layers.length - 1) * 0.07 : 0;
    const panelInsertTime = lastTime + (layers.length ? 0.08 : 0);
    const panelDuration = 0.65;
    tl.fromTo(
      panel,
      { xPercent: 100 },
      { xPercent: 0, duration: panelDuration, ease: "power4.out" },
      panelInsertTime,
    );

    // Labels rise out of their clip boxes while un-rotating; numbers bloom.
    if (itemEls.length) {
      const itemsStart = panelInsertTime + panelDuration * 0.15;
      tl.to(
        itemEls,
        {
          yPercent: 0,
          rotate: 0,
          duration: 1,
          ease: "power4.out",
          stagger: { each: 0.1, from: "start" },
        },
        itemsStart,
      );
      if (numberEls.length) {
        tl.to(
          numberEls,
          {
            duration: 0.6,
            ease: "power2.out",
            "--sm-num-opacity": 1,
            stagger: { each: 0.08, from: "start" },
          },
          itemsStart + 0.1,
        );
      }
    }

    // Footer blocks + socials arrive last.
    if (footBlocks.length || socialTitle || socialLinks.length) {
      const socialsStart = panelInsertTime + panelDuration * 0.4;
      if (footBlocks.length) {
        tl.to(
          footBlocks,
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            stagger: { each: 0.08, from: "start" },
          },
          socialsStart,
        );
      }
      if (socialTitle) {
        tl.to(
          socialTitle,
          { opacity: 1, duration: 0.5, ease: "power2.out" },
          socialsStart,
        );
      }
      if (socialLinks.length) {
        tl.to(
          socialLinks,
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            ease: "power3.out",
            stagger: { each: 0.08, from: "start" },
            onComplete: () => {
              gsap.set(socialLinks, { clearProps: "opacity" });
            },
          },
          socialsStart + 0.04,
        );
      }
    }

    openTlRef.current = tl;
    return tl;
  }, []);

  const playOpen = useCallback(() => {
    const tl = buildOpenTimeline();
    if (tl) tl.play(0);
  }, [buildOpenTimeline]);

  /** The close timeline — the REVERSE of the open choreography, played
   *  back: the footer + socials settle down first, the labels sink back
   *  into their clip boxes while the numbers dim, THEN the white panel
   *  slides off, the colored underlays peel away in reverse order (the
   *  one that landed last leaves first) and the veil fades last. The
   *  close feels like the layers going BACK — never a bare sidebar. */
  const playClose = useCallback(() => {
    openTlRef.current?.kill();
    openTlRef.current = null;

    const panel = panelRef.current;
    const veil = veilRef.current;
    if (!panel) return;
    const layers = preLayerElsRef.current;

    const itemEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-itemLabel"),
    );
    const numberEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-item"),
    );
    const footBlocks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-foot-block"),
    );
    const socialTitle = panel.querySelector<HTMLElement>(".sm-socials-title");
    const socialLinks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-socials-link"),
    );

    closeTlRef.current?.kill();
    const tl = gsap.timeline({
      onComplete: () => {
        // Reset the entrance states so the next open plays identically.
        if (itemEls.length) gsap.set(itemEls, { yPercent: 140, rotate: 10 });
        if (numberEls.length) gsap.set(numberEls, { "--sm-num-opacity": 0 });
        if (footBlocks.length) gsap.set(footBlocks, { y: 25, opacity: 0 });
        if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
        if (socialLinks.length) gsap.set(socialLinks, { y: 25, opacity: 0 });
      },
    });
    closeTlRef.current = tl;

    // 1) The content settles back down — footer blocks + socials sink and
    //    fade, staggered from the END so the reversal mirrors the entrance.
    if (footBlocks.length) {
      tl.to(
        footBlocks,
        {
          y: 25,
          opacity: 0,
          duration: 0.32,
          ease: "power2.in",
          stagger: { each: 0.05, from: "end" },
        },
        0,
      );
    }
    if (socialTitle) {
      tl.to(socialTitle, { opacity: 0, duration: 0.26, ease: "power2.in" }, 0);
    }
    if (socialLinks.length) {
      tl.to(
        socialLinks,
        {
          y: 25,
          opacity: 0,
          duration: 0.32,
          ease: "power2.in",
          stagger: { each: 0.05, from: "end" },
        },
        0.04,
      );
    }

    // 2) The labels sink back into their clip boxes and un-rotate while
    //    the numbers dim — the entrance's mirror.
    if (itemEls.length) {
      tl.to(
        itemEls,
        {
          yPercent: 140,
          rotate: 10,
          duration: 0.46,
          ease: "power3.in",
          stagger: { each: 0.055, from: "end" },
        },
        0.1,
      );
    }
    if (numberEls.length) {
      tl.to(
        numberEls,
        {
          duration: 0.28,
          ease: "power2.in",
          "--sm-num-opacity": 0,
          stagger: { each: 0.04, from: "end" },
        },
        0.1,
      );
    }

    // 3) The white panel slides off — it arrived after the underlays, so
    //    it leaves before them.
    tl.to(panel, { xPercent: 100, duration: 0.4, ease: "power3.in" }, 0.34);

    // 4) The colored underlays peel away in REVERSE order (the blue that
    //    landed last leaves first), staggered exactly like their entrance.
    const peelStart = 0.46;
    layers.forEach((el, i) => {
      tl.to(
        el,
        { xPercent: 100, duration: 0.36, ease: "power3.in" },
        peelStart + (layers.length - 1 - i) * 0.07,
      );
    });

    // 5) The veil fades out last — the page breathes back through.
    const veilAt = peelStart + Math.max(0, layers.length - 1) * 0.07 + 0.16;
    if (veil) {
      tl.to(veil, { opacity: 0, duration: 0.3, ease: "power2.in" }, veilAt);
    }
  }, []);

  /** Reduced motion — jump straight to the settled open/closed state. */
  const settleImmediate = useCallback((target: boolean) => {
    const panel = panelRef.current;
    const veil = veilRef.current;
    if (!panel) return;
    const layers = preLayerElsRef.current;
    openTlRef.current?.kill();
    closeTlRef.current?.kill();
    openTlRef.current = null;
    closeTlRef.current = null;
    gsap.set([panel, ...layers], {
      xPercent: target ? 0 : 100,
      opacity: 1,
    });
    if (veil) gsap.set(veil, { opacity: target ? 1 : 0 });
    const itemEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-itemLabel"),
    );
    gsap.set(itemEls, target ? { yPercent: 0, rotate: 0 } : { yPercent: 140, rotate: 10 });
    const numberEls = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-panel-item"),
    );
    gsap.set(numberEls, { "--sm-num-opacity": target ? 1 : 0 });
    const footBlocks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-foot-block"),
    );
    gsap.set(footBlocks, target ? { y: 0, opacity: 1 } : { y: 25, opacity: 0 });
    const socialTitle = panel.querySelector<HTMLElement>(".sm-socials-title");
    if (socialTitle) gsap.set(socialTitle, { opacity: target ? 1 : 0 });
    const socialLinks = Array.from(
      panel.querySelectorAll<HTMLElement>(".sm-socials-link"),
    );
    gsap.set(socialLinks, target ? { y: 0, opacity: 1 } : { y: 25, opacity: 0 });
  }, []);

  // Open state → play the matching choreography (skipped on the first
  // render when starting closed — everything is already parked offscreen).
  useEffect(() => {
    if (firstRunRef.current) {
      firstRunRef.current = false;
      if (!open) return;
    }
    if (prefersReducedMotion()) {
      settleImmediate(open);
      return;
    }
    if (open) playOpen();
    else playClose();
  }, [open, playOpen, playClose, settleImmediate]);

  // Unmount hygiene.
  useEffect(
    () => () => {
      openTlRef.current?.kill();
      closeTlRef.current?.kill();
    },
    [],
  );

  // Dev-only handle — lets test tooling force-advance the shared GSAP
  // clock in slow-frame environments (software-rendered headless runs).
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __dxMenuGsap?: typeof gsap }).__dxMenuGsap = gsap;
    }
  }, []);

  return (
    <div
      ref={rootRef}
      className="staggered-menu"
      aria-hidden={!open}
      data-open={open || undefined}
    >
      {/* Dark veil over the page, below the header band */}
      <div ref={veilRef} className="sm-veil" aria-hidden />

      {/* Staggered color underlays that lead the panel in */}
      <div ref={preLayersRef} className="sm-prelayers" aria-hidden>
        {PRELAYERS.map((color) => (
          <div key={color} className="sm-prelayer" style={{ background: color }} />
        ))}
      </div>

      <aside
        id="staggered-menu-panel"
        ref={panelRef}
        className="sm-panel"
        role="dialog"
        aria-label="Site menu"
        inert={!open}
      >
        <div className="sm-panel-inner">
          <nav aria-label="Primary">
            <ul className="sm-panel-list" role="list" data-numbering="true">
              {items.map((item) => (
                <li className="sm-panel-itemWrap" key={item.to}>
                  <Link
                    to={item.to}
                    className={`sm-panel-item ${item.active ? "is-active" : ""}`}
                    ariaLabel={item.ariaLabel ?? item.label}
                    ariaCurrent={item.active ? "page" : undefined}
                    onNavigate={() => onItemNavigate?.(item)}
                  >
                    <span className="sm-panel-itemLabel">
                      <MenuLinkText label={item.label} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="sm-foot">
            <div className="sm-foot-block sm-newsletter">
              <h3 className="sm-newsletter-title">
                <span>Stay in</span>
                <span>the loop</span>
              </h3>
              <NewsletterField compact />
            </div>

            <Link
              to="/news"
              className="sm-foot-block sm-labs"
              ariaLabel="DNX labs — field notes"
              onNavigate={() => onClose()}
            >
              <span className="sm-labs-avatar" aria-hidden>
                <img
                  src="/media/avatars/team-cloud.png"
                  alt=""
                  draggable={false}
                />
              </span>
              <span className="sm-labs-title">DNX labs</span>
              <svg className="sm-labs-arrow" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                  d="M2.343 8h11.314m0 0L8.673 3.016M13.657 8l-4.984 4.984"
                />
              </svg>
            </Link>

            <div className="sm-socials" aria-label="Social links">
              <h3 className="sm-socials-title">Socials</h3>
              <ul className="sm-socials-list" role="list">
                {site.socials.map((social) => (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sm-socials-link"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default StaggeredMenu;
