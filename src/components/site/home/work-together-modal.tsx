"use client";

/**
 * WORK TOGETHER — the "Let's work together" modal.
 *
 * The home finale's pill opens this: a small, clean WHITE panel in the
 * site's own design system — same inputs (.dx-input), same button (the
 * .cta pill), same hairline language as every form on the site. One
 * compact inquiry: name, who they are, company, a message, and a
 * resume-request toggle.
 *
 * Sending posts to /api/work-together — the inquiry is persisted and
 * relayed to the studio's Telegram / WhatsApp channels, so it lands
 * straight in the inbox. A soft confirmation beat plays inside the
 * panel, then the modal folds itself away.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLenis } from "../core/smooth-scroll";
import { DXButton } from "../core/dx-button";

/* ---------------- the provider ---------------- */

interface WorkTogetherCtx {
  open: () => void;
  close: () => void;
}

const Ctx = createContext<WorkTogetherCtx>({ open: () => {}, close: () => {} });

export function useWorkTogether() {
  return useContext(Ctx);
}

export function WorkTogetherProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  return (
    <Ctx.Provider value={{ open, close }}>
      {children}
      <WorkTogetherModal open={isOpen} onClose={close} />
    </Ctx.Provider>
  );
}

/* ---------------- the modal ---------------- */

/** The field standard — the site's shared .dx-input settle. */
const inputCls =
  "dx-input h-12 rounded-xl border border-dx-line/50 bg-dx-raised px-4 text-[15px] text-dx-fg placeholder:text-dx-mute/60";

function WorkTogetherModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [wantsResume, setWantsResume] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const firstFieldRef = useRef<HTMLInputElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const autoCloseRef = useRef<number>(0);

  const reset = () => {
    setName("");
    setRole("");
    setCompany("");
    setMessage("");
    setWantsResume(false);
    setSending(false);
    setSent(false);
  };

  const close = useCallback(() => {
    window.clearTimeout(autoCloseRef.current);
    onClose();
  }, [onClose]);

  /* Scroll lock, Escape, focus in/out. */
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(
      () => firstFieldRef.current?.focus({ preventScroll: true }),
      460,
    );
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      lenis?.start();
      document.body.style.overflow = "";
      restoreFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, [open, close, lenis]);

  /* Reset a while after the panel folds away, so the exit never
     flashes the emptied form mid-animation. */
  useEffect(() => {
    if (open) return;
    const t = window.setTimeout(reset, 600);
    return () => window.clearTimeout(t);
  }, [open]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || sent) return;
    setSending(true);
    try {
      const res = await fetch("/api/work-together", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, role, company, message, wantsResume }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong");
      }
      setSent(true);
      toast({
        title: "Message received",
        description: wantsResume
          ? "It's in my inbox — resume attached request noted. Expect a reply within one business day."
          : "It's in my inbox — expect a reply within one business day.",
      });
      /* The confirmation holds a beat, then folds the panel away. */
      window.clearTimeout(autoCloseRef.current);
      autoCloseRef.current = window.setTimeout(close, 2600);
    } catch (err) {
      toast({
        title: "Couldn't send",
        description:
          err instanceof Error ? err.message : "Please try again or email directly.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="wt-overlay fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.15 : 0.3, ease: "easeOut" }}
        >
          {/* The panel's own frame language — the conic rim circulating
              behind the white card (the terminals' ring, on the light
              canvas), plus the keyframes it runs on. Reduced motion parks
              the rim still. */}
          <style>{`
            .wt-beam {
              position: absolute;
              inset: -2px;
              z-index: 0;
              border-radius: 26px;
              background: conic-gradient(
                from var(--wt-ang, 0deg),
                #1a2ffb,
                #8b2ff7,
                #38bdf8,
                #1a2ffb
              );
              animation: wt-beam-spin 5.2s linear infinite;
              filter: blur(0.5px);
              pointer-events: none;
            }
            @property --wt-ang {
              syntax: "<angle>";
              initial-value: 0deg;
              inherits: false;
            }
            @keyframes wt-beam-spin {
              to { --wt-ang: 360deg; }
            }
            @media (prefers-reduced-motion: reduce) {
              .wt-beam { animation: none; }
            }
          `}</style>

          {/* The dimmed wash behind the panel. */}
          <button
            type="button"
            aria-label="Close the inquiry panel"
            onClick={close}
            className="absolute inset-0 h-full w-full cursor-default bg-[rgb(10_10_18/0.34)] backdrop-blur-[6px]"
          />

          <div className="wt-stage relative w-full max-w-lg">
            <span className="wt-beam" aria-hidden />

            {/* The panel — one piece on the site's settle: a short rise
                with a soft overshoot, the white card with its hairline
                riding the circulating rim. */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="wt-title"
              initial={{ opacity: 0, y: 18, scale: 0.965 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.985, transition: { duration: 0.22, ease: "easeIn" } }}
              transition={
                reduced
                  ? { duration: 0.18, ease: "easeOut" }
                  : { type: "spring", response: 0.5, dampingRatio: 0.78 }
              }
              className="relative z-[1] overflow-hidden rounded-3xl border border-dx-line bg-white shadow-[0_32px_90px_rgb(10_10_18/0.22)]"
            >

            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-dx-line/60 bg-dx-raised text-dx-mute transition-colors hover:border-dx-fg/40 hover:text-dx-fg"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>

            <div className="max-h-[calc(100svh-3rem)] overflow-y-auto px-6 py-7 sm:px-8 sm:py-9">
              {!sent ? (
                <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
                  {/* The head — the site's label register. */}
                  <div className="pr-10">
                    <p className="dx-label mb-3 !text-[10px] text-dx-accent">
                      ✳ Let&apos;s work together
                    </p>
                    <h2
                      id="wt-title"
                      className="dx-display-tight text-2xl font-normal leading-snug text-dx-fg md:text-[1.7rem]"
                    >
                      Tell me about your project.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-dx-mute">
                      Name, who you are, where you&apos;re from — it lands straight in
                      my inbox.
                    </p>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="wt-name" className="dx-label !text-[10px] text-dx-mute">
                        Name *
                      </Label>
                      <Input
                        id="wt-name"
                        ref={firstFieldRef}
                        required
                        minLength={2}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className={inputCls}
                        autoComplete="name"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label htmlFor="wt-role" className="dx-label !text-[10px] text-dx-mute">
                        Who you are
                      </Label>
                      <Input
                        id="wt-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        placeholder="Founder, design lead…"
                        className={inputCls}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="wt-company" className="dx-label !text-[10px] text-dx-mute">
                      Company
                    </Label>
                    <Input
                      id="wt-company"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="The company or team you represent"
                      className={inputCls}
                      autoComplete="organization"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="wt-message" className="dx-label !text-[10px] text-dx-mute">
                      Message to me *
                    </Label>
                    <Textarea
                      id="wt-message"
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="The problem, the ambition, the timeline — anything helps."
                      className="dx-input min-h-28 rounded-xl border border-dx-line/50 bg-dx-raised px-4 py-3.5 text-[15px] text-dx-fg placeholder:text-dx-mute/60"
                    />
                  </div>

                  {/* The resume toggle — one switch, the site's accent. */}
                  <label
                    htmlFor="wt-resume"
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-dx-line/60 bg-dx-bg px-4 py-3.5 transition-colors hover:border-dx-accent/40"
                  >
                    <span>
                      <span className="block text-sm font-medium text-dx-fg">
                        Request my resume
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-dx-mute">
                        The latest PDF rides along with the reply.
                      </span>
                    </span>
                    <Switch
                      id="wt-resume"
                      checked={wantsResume}
                      onCheckedChange={setWantsResume}
                      className="data-[state=checked]:bg-dx-accent"
                    />
                  </label>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                    <p className="dx-label !text-[9px] text-dx-mute">
                      Avg. response — under 24h
                    </p>
                    <DXButton
                      type="submit"
                      disabled={sending}
                      magnetic={!sending}
                      ariaLabel="Send the message"
                      icon={
                        sending ? (
                          <Loader2 className="cta-spin mr-1.5 h-3.5 w-3.5" aria-hidden />
                        ) : undefined
                      }
                    >
                      {sending ? "Sending" : "Send message"}
                    </DXButton>
                  </div>
                </form>
              ) : (
                /* The confirmation — the quiet close. */
                <div className="flex min-h-64 flex-col items-center justify-center gap-4 py-8 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dx-accent/10 text-dx-accent">
                    <Check className="h-6 w-6" aria-hidden />
                  </span>
                  <div>
                    <p className="dx-display-tight text-2xl font-normal text-dx-fg">
                      Straight to my inbox.
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-dx-mute">
                      Thanks, {name.split(" ")[0] || "there"} — expect a reply within one
                      business day.
                      {wantsResume ? " The resume is riding along with it." : ""}
                    </p>
                  </div>
                  <button type="button" onClick={close} className="dx-link-line mt-2 text-sm text-dx-fg">
                    Close
                  </button>
                </div>
              )}
            </div>
          </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
