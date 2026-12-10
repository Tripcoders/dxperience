"use client";

/**
 * CREW TERMINAL MODAL — the team terminal's bigger view.
 *
 * Clicking the reel card (cursor: "View") expands the sprint terminal
 * into a large interactive console: the same crew rail (Me, Rob,
 * Janice — avatars with their circulating border beams), a live thread
 * seeded with the sprint intro, and a real composer — type a message or
 * upload a spec (.md / .txt / .json / .pdf / .penpot) and the crew
 * answers in character through /api/crew-chat (the z-ai model picking
 * the fitting member, with scripted fallbacks if it's unreachable).
 *
 * Entrance: dark backdrop + blur, the terminal pops up on an elastic
 * spring (scale 0.88 → 1 with overshoot) — the same family as the
 * site's card-deal motion language. Escape / ✕ / backdrop click close.
 */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CREW, BY_KEY, type Who } from "./TeamTerminal";
import { useLenis } from "../core/smooth-scroll";
import "./crew-terminal-modal.css";
import { Noise } from "@/components/ui/noise";

/** One line in the live thread. */
interface Line {
  id: number;
  who: Who | "visitor";
  text: string;
  clock: string;
}

/** The seeded intro — the sprint's opening beat, so the thread never
 *  opens empty; the visitor joins the room as it happens. */
const SEED: Omit<Line, "id">[] = [
  {
    who: "pm",
    text: "Sprint brief: checkout still leaks at step 3. Fix + ship by Friday?",
    clock: "09:02",
  },
  {
    who: "me",
    text: "On it. Mapping the funnel now — agent specs go straight to infra, no handoff gap.",
    clock: "09:07",
  },
  {
    who: "me",
    text: "You're in the room — drop a message or upload a spec and the crew picks it up.",
    clock: "09:08",
  },
];

const now = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });

/** Text-like specs get a short excerpt shipped to the model. */
const TEXTY = /\.(md|txt|json|csv|ts|tsx|js|jsx|penpot)$/i;

export function CrewTerminalModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lenis = useLenis();
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState<Who | null>(null);
  const [busy, setBusy] = useState(false);
  const [spec, setSpec] = useState<{ name: string; text: string } | null>(null);
  const idRef = useRef(0);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  /* Seed the intro on first open. */
  useEffect(() => {
    if (open && lines.length === 0) {
      setLines(SEED.map((s) => ({ ...s, id: idRef.current++ })));
    }
  }, [open, lines.length]);

  /* Scroll lock + Escape + focus. */
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 420);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open, onClose, lenis]);

  /* Keep the thread pinned to the newest message. */
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, typing]);

  const push = (who: Line["who"], text: string) =>
    setLines((ls) => [...ls, { id: idRef.current++, who, text, clock: now() }]);

  /** Ask the crew — POST the thread, play the typing beat, land the reply. */
  const ask = useCallback(
    async (message: string, specName?: string, specExcerpt?: string) => {
      if (busy) return;
      setBusy(true);
      const history = lines.slice(-12).map((l) => ({ who: l.who, text: l.text }));
      if (message) push("visitor", specName ? `${message} (spec: ${specName})` : message);
      else if (specName) push("visitor", `uploaded a spec — ${specName}`);
      setTyping("me");
      try {
        const res = await fetch("/api/crew-chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: specExcerpt
              ? `${message}\n\n[spec ${specName} excerpt]\n${specExcerpt}`
              : message,
            specName,
            history,
          }),
        });
        const data = (await res.json()) as { who?: Who; text?: string };
        const who = data.who && data.who in BY_KEY ? data.who : "me";
        setTyping(who);
        // a small beat so the typing indicator reads — the room feels alive
        await new Promise((r) => setTimeout(r, 550));
        push(who, data.text ?? "…");
      } catch {
        push("me", "Connection hiccup — say that again and I'm on it.");
      } finally {
        setTyping(null);
        setBusy(false);
      }
    },
    [busy, lines],
  );

  const send = useCallback(() => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    void ask(text, spec?.name, spec?.text ?? undefined).then(() => setSpec(null));
  }, [input, busy, ask, spec]);

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      send();
    }
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.files = null;
    if (!f) return;
    let excerpt = "";
    if (TEXTY.test(f.name) && f.size < 64_000) {
      try {
        excerpt = (await f.text()).slice(0, 1200);
      } catch {
        excerpt = "";
      }
    }
    setSpec({ name: f.name, text: excerpt });
    if (!input.trim()) {
      // No message typed — send the spec on its own.
      void ask("", f.name, excerpt);
      setSpec(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ctm-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="The DXPERIENCE team terminal — chat with the crew"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="ctm"
            initial={{ scale: 0.88, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 14, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 22,
              mass: 0.9,
            }}
          >
            {/* window chrome */}
            <div className="ctm-head" aria-hidden>
              {/* header grain — the chrome bar as its own material */}
              <Noise opacity={0.2} fps={12} size={0.85} blendMode="soft-light" />
              <span className="tt-dots">
                <i />
                <i />
                <i />
              </span>
              <span className="ctm-title">
                dxperience — #ship-room · <b>live</b>
              </span>
              <span className="ctm-head-right">
                <span className="tt-live">
                  <i />
                  LIVE
                </span>
                <button
                  type="button"
                  className="ctm-close"
                  onClick={onClose}
                  aria-label="Close the team terminal"
                >
                  ✕
                </button>
              </span>
            </div>

            {/* the crew rail — the same lineup + beams as the card */}
            <div className="tt-crew ctm-crew" aria-hidden>
              {CREW.map((m, i) => (
                <span key={m.key} style={{ display: "contents" }}>
                  {i > 0 && (
                    <span className="tt-link" aria-hidden>
                      <i className="tt-link-dash" />
                      <i className="tt-link-node">+</i>
                      <i className="tt-link-dash" />
                    </span>
                  )}
                  <span
                    className="tt-member"
                    data-active={typing === m.key ? "true" : "false"}
                    style={
                      {
                        "--tc": m.color,
                        "--tt-hue-1": m.beam[0],
                        "--tt-hue-2": m.beam[1],
                        "--tt-hue-3": m.beam[2],
                        "--tt-beam-dur": `${m.beamDur}s`,
                      } as React.CSSProperties
                    }
                  >
                    <span className="tt-member-avatar">
                      <img src={m.avatar} alt="" />
                    </span>
                    <span className="tt-member-meta">
                      <span className="tt-member-name">{m.name}</span>
                      <span className="tt-member-role">{m.role}</span>
                    </span>
                  </span>
                </span>
              ))}
            </div>

            {/* the live thread */}
            <div className="ctm-thread" ref={threadRef}>
              {lines.map((l) => {
                const isVisitor = l.who === "visitor";
                const c = isVisitor ? null : BY_KEY[l.who as Who];
                return (
                  <div
                    key={l.id}
                    className={`tt-msg ${isVisitor ? "ctm-msg-visitor" : ""}`}
                    style={
                      c
                        ? ({
                            "--tc": c.color,
                            "--tt-hue-1": c.beam[0],
                            "--tt-hue-2": c.beam[1],
                            "--tt-hue-3": c.beam[2],
                            "--tt-beam-dur": `${c.beamDur + 0.4}s`,
                          } as React.CSSProperties)
                        : undefined
                    }
                  >
                    {c ? (
                      <span className="tt-msg-avatar">
                        <img src={c.avatar} alt="" />
                      </span>
                    ) : (
                      <span className="ctm-visitor-avatar" aria-hidden>
                        you
                      </span>
                    )}
                    <span className="tt-msg-body">
                      <span className="tt-msg-head">
                        <span className="tt-msg-name">{isVisitor ? "You" : c!.name}</span>
                        <span className="tt-msg-time">{l.clock}</span>
                      </span>
                      <span className="tt-msg-text">{l.text}</span>
                    </span>
                  </div>
                );
              })}

              {typing && (
                <div
                  className="tt-typing"
                  style={
                    {
                      "--tc": BY_KEY[typing].color,
                      "--tt-hue-1": BY_KEY[typing].beam[0],
                      "--tt-hue-2": BY_KEY[typing].beam[1],
                      "--tt-hue-3": BY_KEY[typing].beam[2],
                      "--tt-beam-dur": `${BY_KEY[typing].beamDur + 0.4}s`,
                    } as React.CSSProperties
                  }
                >
                  <span className="tt-typing-avatar">
                    <img src={BY_KEY[typing].avatar} alt="" />
                  </span>
                  <span
                    className="tt-dots-bounce"
                    aria-label={`${BY_KEY[typing].name} is typing`}
                  >
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              )}
            </div>

            {/* the composer — message + spec upload */}
            <div className="ctm-composer">
              <input
                ref={fileRef}
                type="file"
                accept=".md,.txt,.json,.csv,.pdf,.penpot,.ts,.tsx,.js,.jsx"
                className="ctm-file"
                onChange={onFile}
                tabIndex={-1}
                aria-hidden
              />
              <button
                type="button"
                className="ctm-attach"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                aria-label="Upload a spec"
                title="Upload a spec"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M21.44 11.05 12.25 20.24a6 6 0 0 1-8.49-8.49l8.57-8.57a4 4 0 1 1 5.66 5.66l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>spec</span>
              </button>
              <input
                ref={inputRef}
                className="ctm-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onInputKey}
                placeholder={
                  spec ? `spec attached — ${spec.name}` : "Message the crew…"
                }
                disabled={busy}
                aria-label="Message the crew"
              />
              <button
                type="button"
                className="ctm-send"
                onClick={send}
                disabled={busy || (!input.trim() && !spec)}
                aria-label="Send message"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="m3.5 11.4 17-7.2-7.2 17-2.1-7.7-7.7-2.1Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            {/* status bar */}
            <div className="tt-status ctm-status" aria-hidden>
              <span>
                <b>3</b> members
              </span>
              <span>
                <b>you</b> in the room
              </span>
              <span>
                spec → <b>ship</b>
              </span>
              <span className="tt-caret" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
