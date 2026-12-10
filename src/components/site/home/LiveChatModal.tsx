"use client";

/**
 * LIVE CHAT — the "Let's work together" modal.
 *
 * Clicking the finale headline (or the CTA pill) opens this: a white
 * panel on the site's canvas that strokes its own frame in (an SVG rect
 * drawing its path), pops on an elastic spring (scale 0.9 → 1 with
 * overshoot) and carries a circulating border beam in the brand
 * blue→purple — the same ring language as the terminals.
 *
 * Inside: a live chat room with the studio's owner — "Chat with me
 * now. Send a message — I get it immediately." Messages persist
 * through /api/live-chat (threaded) and relay to Telegram + WhatsApp
 * via their bot APIs, so the thread continues on the phone in real
 * time. A "Book a meeting" lane offers the mailto fast-path. After a
 * send, the room prints the system line: "Message sent — he'll reply
 * as soon as he can."
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { site } from "@/content/site";
import { useLenis } from "../core/smooth-scroll";
import "./live-chat.css";
import { Noise } from "@/components/ui/noise";

/* ---------------- the provider ---------------- */

interface LiveChatCtx {
  open: () => void;
  close: () => void;
}

const Ctx = createContext<LiveChatCtx>({ open: () => {}, close: () => {} });

export function useLiveChat() {
  return useContext(Ctx);
}

export function LiveChatProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <Ctx.Provider value={{ open, close }}>
      {children}
      <LiveChatModal open={isOpen} onClose={close} />
    </Ctx.Provider>
  );
}

/* ---------------- the modal ---------------- */

type Msg =
  | { id: number; kind: "me"; text: string }
  | { id: number; kind: "visitor"; text: string }
  | { id: number; kind: "system"; text: string };

const GREETING =
  "Hey — chat with me now. What are you building? I get the message immediately; we can sync straight to Telegram or WhatsApp.";

const MEETING_SUBJECT = encodeURIComponent("Meeting request — let's work together");
const MEETING_BODY = encodeURIComponent(
  "Hi! I'd like to book a quick call.\n\nWhat I'm building:\n\nPreferred times (with timezone):\n",
);

let seq = 0;
const nextId = () => ++seq;

function LiveChatModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [busy, setBusy] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const threadIdRef = useRef<string>("");
  const seededRef = useRef(false);

  /* Seed the greeting on first open. */
  useEffect(() => {
    if (open && !seededRef.current) {
      seededRef.current = true;
      setMsgs([{ id: nextId(), kind: "me", text: GREETING }]);
    }
  }, [open]);

  /* Scroll lock, Escape, focus. */
  useEffect(() => {
    if (!open) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(
      () => inputRef.current?.focus({ preventScroll: true }),
      480,
    );
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      lenis?.start();
      document.body.style.overflow = "";
    };
  }, [open, onClose, lenis]);

  /* Pin to newest. */
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  const send = useCallback(async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput("");
    if (!threadIdRef.current) {
      threadIdRef.current = `web-${Date.now().toString(36)}-${Math.random()
        .toString(36)
        .slice(2, 8)}`;
    }
    setMsgs((m) => [...m, { id: nextId(), kind: "visitor", text }]);
    setBusy(true);
    try {
      const res = await fetch("/api/live-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: threadIdRef.current,
          name: name.trim(),
          contact: contact.trim(),
          message: text,
        }),
      });
      const data = (await res.json()) as { reply?: string };
      setMsgs((m) => [
        ...m,
        { id: nextId(), kind: "system", text: data.reply ?? "Message sent — he'll reply as soon as he can." },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        {
          id: nextId(),
          kind: "system",
          text: "The line hiccuped — try once more, or email me directly.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  }, [input, busy, name, contact]);

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void send();
    }
  };

  /* The stroke-out frame — an SVG rect drawing its own path around the
     panel while the panel itself pops on the elastic spring. */
  const spring = reduced
    ? { duration: 0.25 }
    : { type: "spring" as const, stiffness: 240, damping: 19, mass: 0.95 };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="lc-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Chat with DXPERIENCE — live"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="lc-stage">
            {/* the rotating border beam — a conic ring behind the panel */}
            <motion.div
              className="lc-beam"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.5 }}
            />
            <motion.div
              className="lc"
              initial={reduced ? { opacity: 0 } : { scale: 0.9, y: 26, opacity: 0 }}
              animate={reduced ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { scale: 0.95, y: 12, opacity: 0 }}
              transition={spring}
            >
              {/* the stroke-out — the frame draws itself once on entry */}
              <svg className="lc-stroke" aria-hidden>
                <motion.rect
                  pathLength={1}
                  rx="26"
                  x="1" y="1"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  exit={{ pathLength: 0, opacity: 0 }}
                  transition={{
                    pathLength: { duration: 0.85, ease: [0.65, 0, 0.35, 1], delay: 0.1 },
                    opacity: { duration: 0.12, delay: 0.1 },
                  }}
                />
              </svg>

              <button
                type="button"
                className="lc-close"
                onClick={onClose}
                aria-label="Close chat"
              >
                ✕
              </button>

              {/* header — the studio owner, live */}
              <div className="lc-head">
                {/* header grain — the studio owner's bar, its own material */}
                <Noise opacity={0.2} fps={12} size={0.85} blendMode="soft-light" />
                <span className="lc-avatar" aria-hidden>
                  <img src="/media/avatars/team-cloud.png" alt="" />
                  <i className="lc-avatar-dot" />
                </span>
                <div className="lc-head-text">
                  <h3 className="lc-title">Chat with me now</h3>
                  <p className="lc-sub">
                    Messages land on my Telegram &amp; WhatsApp instantly —
                    replies in real time.
                  </p>
                </div>
              </div>

              {/* the two lanes — quick chat (live) + book a meeting */}
              <div className="lc-lanes">
                <span className="lc-lane is-active">
                  <i aria-hidden>●</i> Quick chat — live
                </span>
                <a
                  className="lc-lane lc-lane-link"
                  href={`mailto:${site.email}?subject=${MEETING_SUBJECT}&body=${MEETING_BODY}`}
                >
                  <i aria-hidden>◷</i> Book a meeting
                </a>
              </div>

              {/* the thread */}
              <div className="lc-thread" ref={threadRef}>
                {msgs.map((m) =>
                  m.kind === "system" ? (
                    <p key={m.id} className="lc-sys" role="status">
                      {m.text}
                    </p>
                  ) : (
                    <div
                      key={m.id}
                      className={`lc-msg ${m.kind === "visitor" ? "is-visitor" : "is-me"}`}
                    >
                      {m.kind === "me" && (
                        <span className="lc-msg-avatar" aria-hidden>
                          <img src="/media/avatars/team-cloud.png" alt="" />
                        </span>
                      )}
                      <p className="lc-msg-bubble">{m.text}</p>
                    </div>
                  ),
                )}
                {busy && (
                  <div className="lc-msg is-me">
                    <span className="lc-msg-avatar" aria-hidden>
                      <img src="/media/avatars/team-cloud.png" alt="" />
                    </span>
                    <p className="lc-msg-bubble lc-typing" aria-label="Sending">
                      <i /><i /><i />
                    </p>
                  </div>
                )}
              </div>

              {/* the identity fields — optional, keeps the thread alive */}
              <div className="lc-meta">
                <input
                  className="lc-meta-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  aria-label="Your name (optional)"
                  maxLength={120}
                />
                <input
                  className="lc-meta-input"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Email or @telegram — so I can reply"
                  aria-label="Email or Telegram handle (optional)"
                  maxLength={200}
                />
              </div>

              {/* the composer */}
              <div className="lc-composer">
                <textarea
                  ref={inputRef}
                  className="lc-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  placeholder="Send me a message…"
                  rows={1}
                  aria-label="Your message"
                  maxLength={4000}
                />
                <button
                  type="button"
                  className="lc-send"
                  onClick={() => void send()}
                  disabled={busy || !input.trim()}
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

              <p className="lc-foot" aria-hidden>
                live via Telegram · WhatsApp — I&apos;ll reply as soon as I can
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
