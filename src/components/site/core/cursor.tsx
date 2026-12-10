"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

type CursorMode = "default" | "link" | "view" | "drag" | "text";

interface CursorState {
  mode: CursorMode;
  label: string;
}

/** Mirrors the text mode onto <html> as a class — the global
 *  cursor: none yields to the native caret while it is set. */
function HtmlTextCursorFlag({ on }: { on: boolean }) {
  useEffect(() => {
    document.documentElement.classList.toggle("dx-cursor--text", on);
    return () => document.documentElement.classList.remove("dx-cursor--text");
  }, [on]);
  return null;
}

/**
 * Custom cursor modeled on lusion.co — dot + trailing ring, morphing into a
 * labeled disc over media ("View case"). The whole overlay runs through
 * mix-blend-difference with white ink, so the cursor inverts over any content
 * (light canvas or the dark hero zones). A click pulse pops the dot and
 * contracts the ring. Only mounts for fine pointers with motion allowed;
 * native cursor stays for touch/keyboard users.
 */
export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<CursorState>({ mode: "default", label: "" });
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 350, damping: 32, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 350, damping: 32, mass: 0.6 });
  // Click pulse — the dot pops to 2.6x on pointerdown and springs back.
  const dotScale = useSpring(1, { stiffness: 520, damping: 24, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    let raf = 0;
    const activate = () => {
      setEnabled(true);
      document.documentElement.classList.add("dx-cursor");
    };

    const onMove = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
    };
    const onDown = () => {
      setPressed(true);
      dotScale.set(2.6);
    };
    const onUp = () => {
      setPressed(false);
      dotScale.set(1);
    };
    const onOver = (e: Event) => {
      const target = e.target as HTMLElement;
      const tagged = target.closest<HTMLElement>("[data-cursor]");
      if (tagged) {
        setState({
          mode: (tagged.dataset.cursor as CursorMode) || "link",
          label: tagged.dataset.cursorLabel || "",
        });
        return;
      }
      const interactive = target.closest("a, button, [role='button'], select, label, summary");
      if (interactive) {
        const isText = target.closest("input, textarea");
        setState({ mode: isText ? "text" : "link", label: "" });
        return;
      }
      setState({ mode: "default", label: "" });
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    // Async activation keeps the effect body free of synchronous setState
    raf = requestAnimationFrame(activate);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("dx-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [x, y, dotScale]);

  if (!enabled) return null;

  const big = state.mode === "view" || state.mode === "drag";
  /* Text zones (the model arena, inputs) hand the pointer back to the
     NATIVE caret — the custom dot + ring hide and the document-level
     class lets cursor: text win over the global cursor: none (see the
     .dx-cursor--text rules in globals.css). */
  const textMode = state.mode === "text";

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[100] mix-blend-difference"
      data-text-mode={textMode || undefined}
    >
      {/* A mirror of the text-mode flag onto <html> — the CSS side uses it
          to restore the native I-beam while the custom cursor hides. */}
      <HtmlTextCursorFlag on={textMode} />
      {/* Dot — exact position, pulses on click */}
      <motion.div
        className="fixed left-0 top-0"
        style={{ x, y, opacity: visible && !big && !textMode ? 1 : 0 }}
      >
        <motion.div
          className="h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
          style={{ scale: dotScale }}
        />
      </motion.div>
      {/* Ring / disc — springy trail, contracts on press */}
      <motion.div className="fixed left-0 top-0" style={{ x: ringX, y: ringY }}>
        <motion.div
          className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border"
          animate={{
            width: big ? 88 : state.mode === "link" ? 44 : 30,
            height: big ? 88 : state.mode === "link" ? 44 : 30,
            opacity: visible && !textMode ? 1 : 0,
            scale: pressed ? 0.82 : 1,
            backgroundColor: big ? "rgba(255,255,255,1)" : "rgba(255,255,255,0)",
            borderColor: big ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.55)",
          }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
        >
          <AnimatePresence>
            {big && state.label ? (
              <motion.span
                key={state.label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                className="dx-label !text-[11px] font-semibold text-black"
              >
                {state.label}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </div>
  );
}
