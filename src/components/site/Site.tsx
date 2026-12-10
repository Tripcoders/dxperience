"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, MotionConfig } from "framer-motion";
import {
  RouterProvider,
  useRouter,
  routeToKey,
  type Route,
} from "./core/router";
import { SmoothScroll, useLenis, scrollTopImmediate } from "./core/smooth-scroll";
import { Cursor } from "./core/cursor";
import { Preloader } from "./core/preloader";
import { DLoader } from "@/components/ui/d-loader";
import { DotFieldBackground } from "./core/dot-field-background";
import { Nav } from "./core/nav";
import { Footer } from "./core/footer";
import { pageGate } from "./core/page-gate";
import { GradualBlur } from "@/components/ui/gradual-blur";
import { SiteThread } from "./core/site-thread";
import { ViewErrorBoundary } from "./core/view-error-boundary";
import { Home } from "./home/Home";
import { WorkTogetherProvider } from "./home/work-together-modal";
import { WorkIndex } from "./views/WorkIndex";
import { CaseStudyView } from "./views/CaseStudy";
import { AboutView } from "./views/About";
import { NewsView } from "./views/News";
import { ContactView } from "./views/Contact";
import { getProject } from "@/content/projects";

const SWEEP = [0.76, 0, 0.24, 1] as const;

/** Five seamless 20% column panels make up the uncover act. */
const PANEL_COUNT = 5;
/** Hold on the covered sheet while the pixel-chase D flickers. */
const COVER_HOLD_MS = 320;

type Stage = "idle" | "cover" | "uncover";

const VIEW_LABELS: Record<Route["view"], string> = {
  home: "Home",
  work: "Work",
  case: "Case study",
  about: "About",
  news: "News & Updates",
  contact: "Contact",
};

/**
 * Two-act curtain — the lusion.co page-transition device.
 *
 * Act "cover": a near-black sheet sweeps up from the bottom; ~60% through the
 * sweep the flipping color squares (the load readout) fade in on it. Once
 * covered (and the squares have played) the handoff fires.
 *
 * Act "uncover": the sheet is replaced by five seamless vertical column
 * panels that slide up with a 45ms stagger, each starting slightly skewed
 * (skewY -4°) and settling to zero as it leaves — the tilted-panels reveal.
 * Each panel carries a 1px white/10 top-edge highlight (see .transition-panel
 * in globals.css). The last panel to leave reports completion.
 *
 * Reduced motion: a single sheet fades in/out, no sweep, no flip.
 */
function Curtain({
  stage,
  onCovered,
  onDone,
}: {
  stage: Stage;
  onCovered: () => void;
  onDone: () => void;
}) {
  const reduced = useReducedMotion();

  // Always hand off through the latest onCovered (route changes can land
  // while the hold timer is pending).
  const coveredRef = useRef(onCovered);
  useEffect(() => {
    coveredRef.current = onCovered;
  });

  // Pending post-cover hold timer — cleared if the curtain unmounts first.
  const holdRef = useRef<number>(0);
  useEffect(
    () => () => {
      if (holdRef.current) window.clearTimeout(holdRef.current);
    },
    [],
  );

  if (stage === "idle") return null;

  if (reduced) {
    return stage === "cover" ? (
      <motion.div
        key="curtain-cover-reduced"
        className="pointer-events-none fixed inset-0 z-[85] flex items-center justify-center bg-[#0b0b12]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        onAnimationComplete={() => coveredRef.current()}
        aria-hidden
      >
        <DLoader className="h-10 w-10 text-white" title={false} />
      </motion.div>
    ) : (
      <motion.div
        key="curtain-uncover-reduced"
        className="pointer-events-none fixed inset-0 z-[85] bg-[#0b0b12]"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        onAnimationComplete={onDone}
        aria-hidden
      />
    );
  }

  if (stage === "cover") {
    return (
      <motion.div
        key="curtain-cover"
        className="pointer-events-none fixed inset-0 z-[85]"
        initial={{ y: "100%" }}
        animate={{ y: "0%" }}
        transition={{ duration: 0.42, ease: SWEEP }}
        onAnimationComplete={() => {
          // Sheet is covering — hold a beat while loading finishes decoding,
          // then hand off (the swap itself waits for the target chunk).
          if (holdRef.current) window.clearTimeout(holdRef.current);
          holdRef.current = window.setTimeout(() => coveredRef.current(), COVER_HOLD_MS);
        }}
        aria-hidden
      >
        <div className="absolute inset-0 bg-[#0b0b12]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{
              duration: 0.55,
              delay: 0.16,
              times: [0, 0.3, 0.78, 1],
              ease: "easeOut",
            }}
          >
            {/* The load readout — the same pixel-chase D as the boot
                preloader: the logo's own mark flickering through its
                blocks while the next view loads. No “Loading” word. */}
            <DLoader className="h-10 w-10 text-white" title={false} />
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <div
      key="curtain-uncover"
      className="pointer-events-none fixed inset-0 z-[85]"
      aria-hidden
    >
      {Array.from({ length: PANEL_COUNT }, (_, i) => (
        <motion.div
          key={i}
          className="transition-panel"
          style={{
            left: `${i * 20}%`,
            // +1px overlap keeps the columns seamless (subpixel rounding)
            width: i === PANEL_COUNT - 1 ? "20%" : "calc(20% + 1px)",
          }}
          initial={{ y: "0%", skewY: -4 }}
          animate={{ y: "-102%", skewY: 0 }}
          transition={{ duration: 0.5, ease: SWEEP, delay: i * 0.04 }}
          onAnimationComplete={i === PANEL_COUNT - 1 ? onDone : undefined}
        />
      ))}
    </div>
  );
}

function View({ route }: { route: Route }) {
  switch (route.view) {
    case "work":
      return <WorkIndex />;
    case "case": {
      const project = route.slug ? getProject(route.slug) : undefined;
      if (!project) return <WorkIndex />;
      return <CaseStudyView project={project} />;
    }
    case "about":
      return <AboutView />;
    case "news":
      return <NewsView />;
    case "contact":
      return <ContactView />;
    default:
      return <Home />;
  }
}

function Shell() {
  const { route } = useRouter();
  const lenis = useLenis();
  const [displayed, setDisplayed] = useState<Route>(route);
  const [stage, setStage] = useState<Stage>("idle");

  // Every view is statically imported — the whole site arrives with the
  // boot bundle, so a route swap is a synchronous DOM exchange under the
  // curtain. No lazy chunks exist to go stale (the old next/dynamic
  // loaders were the source of the ChunkLoadError after dev-server
  // restarts), and the first navigation to any page is as instant as
  // every later one — no on-demand compile pause mid-transition.
  const [hasBooted, setHasBooted] = useState(false);

  // Live route + covered guard. routeRef always holds the freshest
  // destination; coveredRef marks that the cover sheet has FULLY covered
  // (its sweep + hold finished) — only then may a route that lands
  // mid-cover run the swap, so the cover sweep always plays in full.
  const routeRef = useRef(route);
  useEffect(() => {
    routeRef.current = route;
  }, [route]);
  const coveredRef = useRef(false);

  /* THE STRICT TOP RULE — the user's scroll intent flag. The top-pin
     (below) holds the viewport at y=0 through the whole boot and every
     curtain swap, PLUS a linger window after each settles — because
     browsers (iOS Safari especially) can land their scroll restoration
     ASYNCHRONOUSLY, after the curtain has already lifted, which was the
     "page boots at the footer" flash. The linger keeps clamping to the
     top for a beat after the reveal, but surrenders the instant the
     visitor actually scrolls (wheel / touch / keys / click) so it can
     never fight a real interaction. */
  const interactedRef = useRef(false);
  useEffect(() => {
    const mark = () => {
      interactedRef.current = true;
    };
    window.addEventListener("wheel", mark, { passive: true });
    window.addEventListener("touchmove", mark, { passive: true });
    window.addEventListener("keydown", mark);
    window.addEventListener("pointerdown", mark);
    return () => {
      window.removeEventListener("wheel", mark);
      window.removeEventListener("touchmove", mark);
      window.removeEventListener("keydown", mark);
      window.removeEventListener("pointerdown", mark);
    };
  }, []);

  const handleBooted = useCallback(() => {
    // The preloader fires this once its count has finished — every view is
    // already resident (static imports), so latching here boots straight
    // onto a renderable page and the tree stays mounted for every later
    // route change.
    setHasBooted(true);
    // ALWAYS start at the top — a reload (or a restored history entry)
    // must never boot the page already scrolled (e.g. at the footer).
    scrollTopImmediate(lenis);
    // Boot onto whatever the URL holds now — a deep link (#/work) lands
    // here, so the first uncover reveals the real destination, never a
    // home flash.
    setDisplayed(routeRef.current);
    // The boot IS a curtain transition: the preloader melts its content,
    // unmounts, and this same commit mounts the app content UNDER the
    // curtain's uncover act — the five tilted panels lift off the fresh
    // page exactly like every route swap, so the first reveal matches
    // every later one and the home elements stagger in beneath them.
    setStage("uncover");
  }, [lenis]);

  // Scroll lock during boot: Lenis must be stopped (wheel input is virtual),
  // CSS overflow is only the fallback. Gated on the LATCH — the unlatched
  // boot flag would re-lock the scroll on every post-boot route change.
  useEffect(() => {
    if (!lenis) return;
    if (hasBooted) lenis.start();
    else lenis.stop();
  }, [hasBooted, lenis]);

  useEffect(() => {
    document.documentElement.style.overflow = hasBooted ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [hasBooted]);

  /**
   * THE TOP-LOCK — the guarantee behind "every page loads from the top,
   * going down". While the boot preloader holds the stage OR the curtain
   * is mid-act (cover / swap / uncover), the viewport is PINNED to the top
   * on EVERY frame. Whatever else tries to move it — history scroll
   * restoration, iOS momentum carrying over the route change, a
   * ScrollTrigger refresh from the freshly mounted view, late image
   * decode shifting layout, Lenis clamping to a stale document height —
   * it is clamped back to 0 before the next paint. The reveal therefore
   * can only ever begin at the top of the new page; the footer-first
   * flash is structurally impossible. The lock releases the moment the
   * curtain finishes (stage "idle"), handing the user a page that starts
   * at the top with its entrance choreography playing downward.
   */
  useEffect(() => {
    const locked = !hasBooted || stage !== "idle";
    if (!locked) return;
    let raf = 0;
    const clamp = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
      raf = requestAnimationFrame(clamp);
    };
    raf = requestAnimationFrame(clamp);
    return () => cancelAnimationFrame(raf);
  }, [hasBooted, stage, lenis]);

  /** THE STRICT TOP RULE — the linger. Once the boot (or a swap) has
   *  settled, keep pinning the top for a short grace window UNLESS the
   *  visitor has interacted. This catches the asynchronous scroll
   * restoration some browsers land after the transition — the last
   * possible source of the "reveals at the footer" flash. */
  useEffect(() => {
    if (!hasBooted || stage !== "idle") return;
    const HOLD_MS = 1500;
    const t0 = performance.now();
    let raf = 0;
    const hold = () => {
      if (interactedRef.current || performance.now() - t0 > HOLD_MS) return;
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
      raf = requestAnimationFrame(hold);
    };
    raf = requestAnimationFrame(hold);
    return () => cancelAnimationFrame(raf);
  }, [hasBooted, stage, lenis]);

  /**
   * The hand-off — runs once the curtain fully covers the page. Every
   * view is statically imported, so the swap is a synchronous commit:
   * jump to the top WHILE the sheet still covers the page, swap the
   * view, then uncover. The reveal ALWAYS animates the real page in,
   * starting from the top of it.
   */
  const swapNow = useCallback(() => {
    const target = routeRef.current;
    coveredRef.current = false;
    // CRITICAL: jump to the top WHILE the sheet still fully covers the
    // page — the swap then commits with the viewport already at the top,
    // so the new page can never inherit the outgoing page's scroll offset
    // (a deep home scroll clamped to the new page's max scroll would land
    // the reveal on the FOOTER). The curtain hides the jump completely.
    scrollTopImmediate(lenis);
    setDisplayed(target);
    // And again AFTER the new view has committed — setDisplayed only
    // schedules the render, so a reset in the same tick would measure
    // against the outgoing page. The double rAF lands after the commit +
    // layout; lenis.resize() re-clamps its virtual scroll to the new
    // document height. This second pass is the safety net for any
    // layout-driven drift during the commit (images, WebGL canvases).
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollTopImmediate(lenis);
        lenis?.resize();
      });
    });
    // Move focus to the new view for keyboard/screen-reader users
    document.getElementById("main")?.focus({ preventScroll: true });
    setStage("uncover");
  }, [lenis]);

  // Route change → curtain cover → (synchronous) swap → uncover.
  // A route that arrives while the sheet has ALREADY fully covered runs
  // the swap for the newer destination instead of being dropped; one
  // that arrives while the sweep is still playing waits for onCovered (the
  // hold timer always hands off through the latest callback).
  useEffect(() => {
    if (routeToKey(route) === routeToKey(displayed)) return;
    if (stage === "idle") {
      const raf = requestAnimationFrame(() => setStage("cover"));
      return () => cancelAnimationFrame(raf);
    }
    if (stage === "cover" && coveredRef.current) swapNow();
  }, [route, displayed, stage, swapNow]);

  const onCovered = useCallback(() => {
    coveredRef.current = true;
    swapNow();
  }, [swapNow]);

  const onDone = useCallback(() => {
    coveredRef.current = false;
    // The curtain has fully lifted — release the reveal gate so everything
    // beneath animates in now, staggered (see page-gate + the paper trigger).
    pageGate.open();
    // A route that arrived mid-uncover would otherwise be dropped:
    // re-check and restart the cycle instead of going idle.
    setStage((s) => {
      if (s === "uncover" && routeToKey(routeRef.current) !== routeToKey(displayed)) {
        return "cover";
      }
      return s === "idle" ? s : "idle";
    });
  }, [displayed]);

  // The transition hold — while the curtain is active the reveal gate stays
  // closed (boot: from the preloader hand-off until the first uncover ends;
  // swaps: from cover to the uncover's last panel). Failsafes: a stuck
  // uncover force-opens after 2.6s (the act is 0.8s), and a stuck boot
  // (preloader never finishing) after 9s.
  useEffect(() => {
    if (stage === "cover") pageGate.close();
  }, [stage]);

  useEffect(() => {
    if (stage !== "uncover") return;
    const t = window.setTimeout(() => pageGate.open(), 2600);
    return () => window.clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    const t = window.setTimeout(() => pageGate.open(), 9000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {/* The living background — the DotField lattice behind every
          section: brand blue→purple dots printed as ink on the full-white
          canvas, flipping to glowing dye through the dark zones via the
          dark-zone registry so the theme swaps melt as a dissolve. The
          pointer's lens gathers and bulges the dots anywhere on the page,
          presses look deeper, a slow wave drifts and a few dots twinkle.
          Persists across route swaps. */}
      <DotFieldBackground />
      <Preloader onDone={handleBooted} />
      <Cursor />
      {/* The fixed film-grain overlay is gone by design: images render
          clean, exactly as they are. The only noise on the site lives
          inside the terminal UIs and on the About portrait — the React
          Bits <Noise /> component, applied per-container. */}
      {hasBooted && (
        <WorkTogetherProvider>
        <>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[110] focus:rounded-full focus:bg-dx-accent focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-dx-ink"
          >
            Skip to content
          </a>
          <Nav />
          <Curtain stage={stage} onCovered={onCovered} onDone={onDone} />
          {/* The page-edge gradual blur (React Bits GradualBlur) — TOP ONLY:
              content melts into blur + canvas wash as it scrolls up out of
              the viewport under the header. The bottom edge stays crisp —
              the footer and every arriving element must land clear and
              fully visible (no melt at the page's end). The wash tint
              tracks the canvas (white ↔ dark zone) through --dx-blur-tint.
              Stacked above the sections but under the menu (55) and the
              header band (60). */}
          <GradualBlur
            position="top"
            target="page"
            height="7rem"
            strength={3}
            layers={8}
            curve="linear"
            exponential
            tint="var(--dx-blur-tint)"
            autoHide
            zIndex={45}
          />
          {/* Screen-reader route announcement */}
          <div className="sr-only" aria-live="polite">
            {VIEW_LABELS[displayed.view]}
            {displayed.view === "case" && displayed.slug ? ` — ${displayed.slug}` : ""}
          </div>
          <main
            id="main"
            tabIndex={-1}
            className="relative flex-1 outline-none"
            key={routeToKey(displayed)}
          >
            {/* The site thread — ONE continuous color-changing stroke path
                spanning the whole document, behind every element (z -1:
                above the dotted canvas, under all content) and scrubbed by
                scroll. Remounts with the view so it re-weaves per route. */}
            <SiteThread />
            {/* The safety net — if a view ever throws mid-render the shell
                (nav, footer, background) survives and the boundary retries
                the view once, so a page ALWAYS loads. */}
            <ViewErrorBoundary>
              <View route={displayed} />
            </ViewErrorBoundary>
          </main>
          <Footer view={displayed.view} />
        </>
        </WorkTogetherProvider>
      )}
    </div>
  );
}

export function Site() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <SmoothScroll>
          <Shell />
        </SmoothScroll>
      </RouterProvider>
    </MotionConfig>
  );
}
