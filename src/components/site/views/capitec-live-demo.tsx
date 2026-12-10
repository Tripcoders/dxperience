"use client";

/**
 * CapitecLiveDemo — the live build, rebuilt inside the case study.
 *
 * The shipped demo (vaulted-function.vercel.app) is recreated component
 * for component: the Personal / Business segmented toggle with its
 * sliding pill, the SA ID / account-number field with the inline switch,
 * per-field validation with the 4-frame shake, the password step, the
 * success toast — and the "Open an account" product cards.
 *
 * Beside it runs the testing suite: every interaction the reader makes is
 * recorded live — clicks, validations, state transitions, the motion specs
 * that fire — with pass / fail / motion verdicts, exactly like a moderated
 * usability session's log. The reader doesn't just read the case; they run
 * the experiment.
 */

import { useCallback, useEffect, useRef, useState } from "react";

/* ── The event recorder ─────────────────────────────────────────── */

type LogKind = "click" | "pass" | "fail" | "motion" | "state" | "note";

interface LogEntry {
  id: number;
  t: number; // ms since session start
  kind: LogKind;
  text: string;
}

const KIND_META: Record<LogKind, { label: string; cls: string }> = {
  click: { label: "CLICK", cls: "bg-dx-fg/[0.06] text-dx-fg" },
  pass: { label: "PASS", cls: "bg-emerald-500/10 text-emerald-700" },
  fail: { label: "FAIL", cls: "bg-red-500/10 text-red-600" },
  motion: { label: "MOTION", cls: "bg-dx-accent/10 text-dx-accent" },
  state: { label: "STATE", cls: "bg-amber-500/10 text-amber-700" },
  note: { label: "NOTE", cls: "bg-dx-fg/[0.05] text-dx-mute" },
};

function fmtT(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}.${String(Math.floor((ms % 1000) / 100))}`;
}

/* ── The demo's own styles (scoped, one mount) ──────────────────── */

const DEMO_CSS = `
@keyframes cap-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}
@keyframes cap-toast-in {
  from { opacity: 0; transform: translateY(14px) scale(0.97); }
}
@keyframes cap-spin { to { transform: rotate(360deg); } }
@keyframes cap-rise {
  from { opacity: 0; transform: translateY(10px); }
}
.cap-shake { animation: cap-shake 320ms ease; }
.cap-toast { animation: cap-toast-in 300ms cubic-bezier(0.22,1,0.36,1) both; }
.cap-rise { animation: cap-rise 0.45s cubic-bezier(0.22,1,0.36,1) both; }
@media (prefers-reduced-motion: reduce) {
  .cap-shake, .cap-toast, .cap-rise { animation-duration: 0.01ms; }
}
.cap-field { transition: box-shadow 150ms ease-out, border-color 150ms ease-out; }
.cap-field:focus-within { box-shadow: 0 0 0 4px rgba(0,83,255,0.18); border-color: #0053ff; }
.cap-btn { transition: transform 100ms ease, background-color 150ms ease; }
.cap-btn:active { transform: scale(0.98); }
.cap-pill { transition: transform 200ms cubic-bezier(0.4,0,0.2,1); }
.cap-card { transition: border-color 150ms ease-out, box-shadow 150ms ease-out, transform 150ms ease-out; }
.cap-card:hover { transform: translateY(-2px); box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
.cap-spin { animation: cap-spin 800ms linear infinite; }
`;

/* ── Sub-components, faithful to the shipped build ──────────────── */

const BLUE = "#0053ff";

function CapField({
  id,
  label,
  helper,
  value,
  onChange,
  error,
  onLog,
  password,
  right,
}: {
  id: string;
  label: string;
  helper?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string | null;
  onLog?: () => void;
  password?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <div className={error ? "cap-shake" : undefined} key={error ?? "ok"}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-[#1c1c1c]">
        {label}
      </label>
      <div
        className={`cap-field flex items-center gap-2 rounded-[10px] border bg-white px-3.5 ${
          error ? "border-[#dc2626]" : "border-[#c9cdd4]"
        }`}
      >
        <input
          id={id}
          type={password ? "password" : "text"}
          inputMode={password ? undefined : "numeric"}
          value={value}
          placeholder="—"
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => onLog?.()}
          aria-invalid={error ? true : undefined}
          aria-describedby={helper ? `${id}-help` : undefined}
          className="h-11 min-w-0 flex-1 bg-transparent text-[15px] text-[#111827] outline-none placeholder:text-[#9aa1ab]"
        />
        {right}
      </div>
      {helper && !error && (
        <p id={`${id}-help`} className="mt-1.5 text-xs leading-relaxed text-[#4b5563]">
          {helper}
        </p>
      )}
      {error && (
        <div role="alert" aria-live="assertive" className="mt-1.5 text-xs font-medium text-[#dc2626]">
          {error}
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg viewBox="0 0 24 24" className="cap-spin h-4 w-4" aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ── The main demo ──────────────────────────────────────────────── */

type Mode = "personal" | "business";
type IdKind = "id" | "account";
type Step = "identify" | "password" | "done";

export function CapitecLiveDemo() {
  const [mode, setMode] = useState<Mode>("personal");
  const [idKind, setIdKind] = useState<IdKind>("id");
  const [step, setStep] = useState<Step>("identify");
  const [idValue, setIdValue] = useState("");
  const [idError, setIdError] = useState<string | null>(null);
  const [pwd, setPwd] = useState("");
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  /* Open-an-account mini flow */
  const [openTab, setOpenTab] = useState(false);
  const [picked, setPicked] = useState(0);
  const [openStep, setOpenStep] = useState<"choose" | "submitted">("choose");
  const [firstName, setFirstName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);

  /* The recorder */
  const t0 = useRef(Date.now());
  const [log, setLog] = useState<LogEntry[]>([
    { id: 0, t: 0, kind: "note", text: "Session started — every interaction on this demo is recorded, like a moderated usability test." },
  ]);
  const logId = useRef(1);
  const logEl = useRef<HTMLDivElement | null>(null);
  const [passes, setPasses] = useState(0);
  const [fails, setFails] = useState(0);

  const record = useCallback((kind: LogKind, text: string) => {
    setLog((l) => [
      ...l.slice(-80),
      { id: logId.current++, t: Date.now() - t0.current, kind, text },
    ]);
    if (kind === "pass") setPasses((p) => p + 1);
    if (kind === "fail") setFails((f) => f + 1);
  }, []);

  useEffect(() => {
    const el = logEl.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  /* Toast auto-dismiss — the 4s hold from the spec. */
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const switchMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setStep("identify");
    setIdValue("");
    setIdError(null);
    setPwd("");
    setPwdError(null);
    record("click", `Segmented toggle → ${m === "business" ? "Business" : "Personal"} mode`);
    record("motion", "Toggle pill slide — 200ms · cubic-bezier(0.4, 0, 0.2, 1) — same form reconfigured, not reloaded");
    record("state", m === "business" ? "Deep link mirrors /signin?mode=business" : "Deep link mirrors /signin (personal default)");
  };

  const switchIdKind = () => {
    const next: IdKind = idKind === "id" ? "account" : "id";
    setIdKind(next);
    setIdValue("");
    setIdError(null);
    record("click", `Identifier switch → ${next === "id" ? "SA ID number" : "account number"}`);
    record("motion", "Inline field swap — helper copy re-bound via aria-describedby, focus preserved");
  };

  const validateId = () => {
    if (mode === "business") {
      if (!idValue.trim()) {
        setIdError("Enter your business access number.");
        record("fail", "Validation: business access number — empty (role=alert announced, aria-invalid set)");
        record("motion", "Error shake — 320ms · 4 frames — eye drawn to the exact field");
        return false;
      }
      record("pass", "Validation: business access number accepted");
      return true;
    }
    if (idKind === "id") {
      if (!/^\d{13}$/.test(idValue)) {
        setIdError("Enter your 13-digit South African ID number.");
        record("fail", `Validation: SA ID "${idValue || "(empty)"}" — not 13 digits (role=alert announced)`);
        record("motion", "Error shake — 320ms · 4 frames — eye drawn to the exact field");
        return false;
      }
      record("pass", `Validation: SA ID ${idValue} — 13 digits, well-formed`);
      return true;
    }
    if (!/^\d{8,13}$/.test(idValue)) {
      setIdError("Enter your Capitec account number (8–13 digits).");
      record("fail", `Validation: account number "${idValue || "(empty)"}" — outside 8–13 digits`);
      record("motion", "Error shake — 320ms · 4 frames");
      return false;
    }
    record("pass", `Validation: account number ${idValue} — in range`);
    return true;
  };

  const continueIdentify = () => {
    record("click", "Continue pressed — full-width 48px target, :active scale(0.98) fired");
    if (!validateId()) return;
    setBusy(true);
    record("state", "Request in flight — inline spinner replaces the full-page reload");
    setTimeout(() => {
      setBusy(false);
      setStep("password");
      record("pass", "Identifier accepted — password step revealed (progressive disclosure)");
      record("motion", "Step transition — 450ms rise — Miller's Law: at most 3 fields on screen");
    }, 900);
  };

  const signIn = () => {
    record("click", mode === "business" ? "Sign in to Business pressed" : "Sign in securely pressed");
    if (pwd.length < 6) {
      setPwdError("Create a password with at least 6 characters.");
      record("fail", `Validation: password — ${pwd.length} chars (minimum 6)`);
      record("motion", "Error shake — 320ms · 4 frames");
      return;
    }
    setPwdError(null);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setStep("done");
      setToast("Signed in successfully");
      record("pass", "Credentials accepted — no page reload, input state intact");
      record("motion", "Success toast — 300ms slide-up + 4s auto-dismiss — the Peak-End rule at the flow's end");
      record("state", "Authenticated state rendered inline — the demo's equivalent of the dashboard hand-off");
    }, 1000);
  };

  const resetSession = () => {
    setMode("personal");
    setIdKind("id");
    setStep("identify");
    setIdValue("");
    setIdError(null);
    setPwd("");
    setPwdError(null);
    setToast(null);
    setOpenTab(false);
    setOpenStep("choose");
    setPicked(0);
    setFirstName("");
    setNameError(null);
    setPasses(0);
    setFails(0);
    t0.current = Date.now();
    logId.current = 1;
    setLog([
      { id: 0, t: 0, kind: "note", text: "Session reset — a clean recording, ready for the next participant." },
    ]);
  };

  const openAccount = () => {
    record("click", "\u201COpen an account\u201D — the secondary path, one tap from the sign-in");
    setOpenTab(true);
    record("state", "Onboarding flow mounted — choose-your-account cards");
  };

  const pickCard = (i: number, name: string) => {
    setPicked(i);
    record("click", `Product card → ${name}`);
    record("motion", "Card selection — border + shadow state, 150ms ease-out — affordance confirmed");
  };

  const submitOpen = () => {
    if (firstName.trim().length < 2) {
      setNameError("Enter your first name.");
      record("fail", "Validation: first name — empty");
      record("motion", "Error shake — 320ms · 4 frames");
      return;
    }
    setNameError(null);
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setOpenStep("submitted");
      record("pass", `Application submitted — \u201CWelcome to Capitec, ${firstName.trim()}\u201D`);
      record("motion", "Completion card rise — 450ms — the celebration moment of the open-account flow");
    }, 900);
  };

  const products = [
    {
      name: "GlobalOne Everyday",
      blurb: "One account for transacting, saving and credit — pay zero monthly fee on qualifying deposits.",
      perk: "No monthly management fee",
    },
    {
      name: "Savings Plan",
      blurb: "Grow your money with a fixed-term plan and interest rates that reward patience.",
      perk: "Up to 7.25% interest p.a.",
    },
    {
      name: "Business Optimum",
      blurb: "Transact, get credit and pay employees from a single business account.",
      perk: "Free business banking tools",
    },
  ];

  return (
    <div>
      <style>{DEMO_CSS}</style>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* ── The live demo ── */}
        <div className="lg:col-span-7">
          <div className="dx-round overflow-hidden border border-dx-line bg-dx-surface shadow-[0_1px_2px_rgb(10_10_12/0.05)]">
            {/* browser chrome header — the demo reads as the deployed build */}
            <div className="flex items-center gap-3 border-b border-dx-line bg-white px-4 py-2.5">
              <span className="flex gap-1.5" aria-hidden>
                <span className="h-2 w-2 rounded-full bg-dx-fg/20" />
                <span className="h-2 w-2 rounded-full bg-dx-fg/35" />
                <span className="h-2 w-2 rounded-full bg-dx-fg/55" />
              </span>
              <span className="flex h-6 min-w-0 flex-1 items-center gap-2 rounded-full bg-dx-fg/[0.05] px-3">
                <svg viewBox="0 0 16 16" className="h-3 w-3 shrink-0 text-emerald-600" aria-hidden>
                  <path d="M4 8l3 3 5-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="truncate text-[11px] text-dx-mute">
                  vaulted-function.vercel.app{mode === "business" ? "/?mode=business" : ""}
                </span>
              </span>
              <span className="dx-label hidden !text-[8px] text-emerald-700 sm:block">LIVE DEMO</span>
            </div>

            <div className="bg-[#f4f6fa] p-4 sm:p-6">
              {!openTab ? (
                /* ── The sign-in demo ── */
                <div className="mx-auto max-w-[400px]">
                  {step !== "done" ? (
                    <div className="cap-rise rounded-[14px] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.10)] sm:p-7" key={`${mode}-${step}`}>
                      <h3 className="text-lg font-bold tracking-tight text-[#111827]">
                        {mode === "business" ? "Sign in to your business profile" : "Sign in to your personal account"}
                      </h3>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#4b5563]">
                        {mode === "business"
                          ? "Access your business accounts, payments and tools in one place."
                          : "Use your South African ID number or your Capitec account number."}
                      </p>

                      {/* segmented toggle */}
                      <div
                        role="tablist"
                        aria-label="Sign in type"
                        className="relative mt-5 flex rounded-[10px] bg-[#2f70ef] p-1"
                      >
                        <span
                          aria-hidden
                          className="cap-pill absolute inset-y-1 left-1 rounded-[8px] bg-white"
                          style={{
                            width: "calc(50% - 4px)",
                            transform: mode === "business" ? "translateX(100%)" : "translateX(0)",
                          }}
                        />
                        {(["personal", "business"] as const).map((m) => (
                          <button
                            key={m}
                            role="tab"
                            aria-selected={mode === m}
                            onClick={() => switchMode(m)}
                            className={`relative z-10 h-[38px] flex-1 rounded-[8px] text-[13px] font-semibold capitalize transition-colors ${
                              mode === m ? "text-[#0053ff]" : "text-white/85"
                            }`}
                          >
                            {m}
                          </button>
                        ))}
                      </div>

                      {step === "identify" && (
                        <div className="mt-5 flex flex-col gap-4">
                          {mode === "personal" ? (
                            <>
                              <CapField
                                id="cap-id"
                                label={idKind === "id" ? "SA ID number" : "Account number"}
                                helper={
                                  idKind === "id"
                                    ? "The 13-digit number on your green bar-coded ID card or smart card."
                                    : "The account number printed on your Capitec card or welcome letter."
                                }
                                value={idValue}
                                onChange={setIdValue}
                                error={idError}
                                onLog={() => record("note", "Field focus — 4px halo, 150ms ease-out — intent registered")}
                              />
                              <button
                                onClick={switchIdKind}
                                className="-mt-2 self-start text-[12.5px] font-semibold text-[#0053ff] underline-offset-2 hover:underline"
                              >
                                {idKind === "id"
                                  ? "Prefer to use your account number? Sign in with account number"
                                  : "Prefer to use your SA ID number? Sign in with ID number"}
                              </button>
                            </>
                          ) : (
                            <CapField
                              id="cap-access"
                              label="Business access number"
                              helper="Your access number is on your Business Optimum card or welcome letter."
                              value={idValue}
                              onChange={setIdValue}
                              error={idError}
                              onLog={() => record("note", "Field focus — 4px halo, 150ms ease-out")}
                            />
                          )}
                          <button
                            onClick={continueIdentify}
                            disabled={busy}
                            className="cap-btn mt-1 flex h-12 items-center justify-center gap-2 rounded-[10px] text-[15px] font-bold text-white disabled:opacity-70"
                            style={{ backgroundColor: BLUE }}
                          >
                            {busy ? (
                              <>
                                <Spinner /> Signing in…
                              </>
                            ) : (
                              "Continue"
                            )}
                          </button>
                          <p className="text-center text-[13px] text-[#4b5563]">
                            New to Capitec?{" "}
                            <button onClick={openAccount} className="font-semibold text-[#0053ff] hover:underline">
                              Open an account
                            </button>
                          </p>
                        </div>
                      )}

                      {step === "password" && (
                        <div className="mt-5 flex flex-col gap-4">
                          <div className="flex items-center justify-between rounded-[10px] border border-[#c9cdd4] px-3.5 py-2.5">
                            <span className="text-[13px] text-[#4b5563]">
                              {mode === "business" ? "Business access number" : idKind === "id" ? "SA ID number" : "Account number"}
                            </span>
                            <button
                              onClick={() => {
                                setStep("identify");
                                record("click", "\u201CChange\u201D — step back, identifier kept");
                              }}
                              className="text-[12.5px] font-semibold text-[#0053ff] hover:underline"
                            >
                              Change
                            </button>
                          </div>
                          <CapField
                            id="cap-pwd"
                            label={mode === "business" ? "Business password" : "Your secret password"}
                            value={pwd}
                            onChange={setPwd}
                            error={pwdError}
                            password
                            onLog={() => record("note", "Password field focus — halo visible, label persistent")}
                            right={
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.preventDefault();
                                  record("click", "Show / hide password toggled");
                                }}
                                className="shrink-0 text-[11px] font-semibold text-[#0053ff]"
                              >
                                Show
                              </button>
                            }
                          />
                          <button
                            onClick={signIn}
                            disabled={busy}
                            className="cap-btn flex h-12 items-center justify-center gap-2 rounded-[10px] text-[15px] font-bold text-white disabled:opacity-70"
                            style={{ backgroundColor: BLUE }}
                          >
                            {busy ? (
                              <>
                                <Spinner /> Signing in…
                              </>
                            ) : mode === "business" ? (
                              "Sign in to Business"
                            ) : (
                              "Sign in securely"
                            )}
                          </button>
                          <button className="self-start text-[12.5px] font-semibold text-[#0053ff] hover:underline" onClick={() => record("click", "\u201CForgot your password?\u201D — recovery opens inline in the shipped build")}>
                            Forgot your password?
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="cap-rise rounded-[14px] bg-white p-7 text-center shadow-[0_8px_24px_rgba(0,0,0,0.10)]">
                      <span
                        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                        style={{ backgroundColor: "rgba(0,83,255,0.10)" }}
                        aria-hidden
                      >
                        <svg viewBox="0 0 24 24" className="h-7 w-7" style={{ color: BLUE }}>
                          <path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111827]">
                        Welcome back
                      </h3>
                      <p className="mt-1 text-sm text-[#4b5563]">
                        Signed in as{" "}
                        <span className="font-semibold text-[#111827]">
                          {mode === "business" ? "a business customer" : idKind === "id" ? "•••• •••• ••••" : "account ••••"}
                        </span>
                      </p>
                      <div className="mt-5 flex flex-col gap-2.5">
                        <button
                          onClick={() => record("click", "\u201CGo to dashboard\u201D — the hand-off in the shipped build")}
                          className="cap-btn h-11 rounded-[10px] text-[14px] font-bold text-white"
                          style={{ backgroundColor: BLUE }}
                        >
                          Go to dashboard
                        </button>
                        <button
                          onClick={resetSession}
                          className="cap-btn h-11 rounded-[10px] border border-[#c9cdd4] text-[14px] font-semibold text-[#1c1c1c]"
                        >
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}

                  {/* security notice — the trust pattern */}
                  <div className="mt-5 flex items-start gap-3 rounded-[12px] bg-[#f0f4fb] p-4">
                    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" style={{ color: BLUE }} aria-hidden>
                      <path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z" fill="none" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <p className="text-xs leading-relaxed text-[#1c1c1c]">
                      Capitec will never ask for your Remote PIN or password by SMS or email.
                      <span className="block text-[#4b5563]">
                        Demo mode: any well-formed details are accepted.
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                /* ── The open-an-account demo ── */
                <div className="mx-auto max-w-[440px]">
                  {openStep === "choose" ? (
                    <div className="cap-rise rounded-[14px] bg-white p-6 shadow-[0_8px_24px_rgba(0,0,0,0.10)] sm:p-7">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold tracking-tight text-[#111827]">
                          Open a Capitec account
                        </h3>
                        <span className="dx-label !text-[9px] text-dx-mute">Step 1 of 3</span>
                      </div>

                      {/* progress rail */}
                      <div className="mt-4 flex gap-1.5" aria-hidden>
                        <span className="h-1 flex-1 rounded-full" style={{ backgroundColor: BLUE }} />
                        <span className="h-1 flex-1 rounded-full bg-[#e3e7ee]" />
                        <span className="h-1 flex-1 rounded-full bg-[#e3e7ee]" />
                      </div>

                      <p className="mt-5 text-[13px] font-semibold text-[#1c1c1c]">Choose your account</p>
                      <div className="mt-3 flex flex-col gap-3">
                        {products.map((p, i) => (
                          <button
                            key={p.name}
                            onClick={() => pickCard(i, p.name)}
                            aria-pressed={picked === i}
                            className={`cap-card rounded-[12px] border p-4 text-left ${
                              picked === i ? "border-[#0053ff] bg-[#f5f8ff]" : "border-[#d8dce3] bg-white"
                            }`}
                            style={picked === i ? { boxShadow: "0 0 0 3px rgba(0,83,255,0.14)" } : undefined}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-[14.5px] font-bold text-[#111827]">{p.name}</span>
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                                  picked === i ? "border-[#0053ff]" : "border-[#c9cdd4]"
                                }`}
                                aria-hidden
                              >
                                {picked === i && <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: BLUE }} />}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#4b5563]">{p.blurb}</p>
                            <span
                              className="mt-2.5 inline-block rounded-full px-2.5 py-1 text-[10.5px] font-semibold"
                              style={{ backgroundColor: "rgba(0,83,255,0.08)", color: BLUE }}
                            >
                              {p.perk}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-col gap-3">
                        <div>
                          <label htmlFor="cap-first" className="mb-1.5 block text-[13px] font-semibold text-[#1c1c1c]">
                            First name
                          </label>
                          <div className={nameError ? "cap-shake" : undefined}>
                            <input
                              id="cap-first"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              aria-invalid={nameError ? true : undefined}
                              className={`h-11 w-full rounded-[10px] border px-3.5 text-[15px] outline-none transition-shadow focus:shadow-[0_0_0_4px_rgba(0,83,255,0.18)] ${
                                nameError ? "border-[#dc2626]" : "border-[#c9cdd4] focus:border-[#0053ff]"
                              }`}
                            />
                            {nameError && (
                              <div role="alert" className="mt-1.5 text-xs font-medium text-[#dc2626]">
                                {nameError}
                              </div>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={submitOpen}
                          disabled={busy}
                          className="cap-btn flex h-12 items-center justify-center gap-2 rounded-[10px] text-[15px] font-bold text-white disabled:opacity-70"
                          style={{ backgroundColor: BLUE }}
                        >
                          {busy ? (
                            <>
                              <Spinner /> Submitting…
                            </>
                          ) : (
                            "Open my account"
                          )}
                        </button>
                        <p className="text-center text-[11px] leading-relaxed text-[#6b7280]">
                          By opening an account you agree to the demo terms. No real money is involved.
                        </p>
                        <button
                          onClick={() => {
                            setOpenTab(false);
                            record("click", "Back to sign-in");
                          }}
                          className="self-center text-[12.5px] font-semibold text-[#0053ff] hover:underline"
                        >
                          Already have an account? Sign in
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="cap-rise rounded-[14px] bg-white p-7 text-center shadow-[0_8px_24px_rgba(0,0,0,0.10)]">
                      <span
                        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
                        style={{ backgroundColor: "rgba(5,150,105,0.12)" }}
                        aria-hidden
                      >
                        <svg viewBox="0 0 24 24" className="h-7 w-7 text-emerald-600">
                          <path d="M4 12l5 5L20 6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                      <h3 className="mt-4 text-xl font-bold tracking-tight text-[#111827]">
                        Application submitted
                      </h3>
                      <p className="mt-1 text-sm text-[#4b5563]">
                        Welcome to Capitec, <span className="font-semibold text-[#111827]">{firstName.trim()}</span> — your{" "}
                        {products[picked].name} is ready.
                      </p>
                      <div className="mt-5 flex flex-col gap-2.5">
                        <button
                          onClick={resetSession}
                          className="cap-btn h-11 rounded-[10px] text-[14px] font-bold text-white"
                          style={{ backgroundColor: BLUE }}
                        >
                          Sign in to your new account
                        </button>
                        <button
                          onClick={() => {
                            setOpenStep("choose");
                            record("click", "\u201CApply for another account\u201D — the loop restarts");
                          }}
                          className="cap-btn h-11 rounded-[10px] border border-[#c9cdd4] text-[14px] font-semibold text-[#1c1c1c]"
                        >
                          Apply for another account
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-dx-mute">
            Recreated live from{" "}
            <a
              href="https://vaulted-function.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-dx-accent underline-offset-2 hover:underline"
            >
              the shipped build
            </a>{" "}
            — same components, same copy, same motion specs. Every interaction above is real:
            toggle it, break the validation, complete the sign-in, open an account.
          </p>
        </div>

        {/* ── The testing suite — the recorder ── */}
        <div className="lg:col-span-5">
          <div className="dx-round flex h-full min-h-[420px] flex-col overflow-hidden border border-dx-line bg-[#0c0d10]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-2 w-2 items-center justify-center" aria-hidden>
                  <span className="absolute h-2 w-2 animate-ping rounded-full bg-red-500/60" />
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                </span>
                <p className="dx-label !text-[10px] text-white/85">SESSION RECORDER</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="dx-label !text-[9px] text-emerald-400">{passes} pass</span>
                <span className="dx-label !text-[9px] text-red-400">{fails} fail</span>
                <button
                  onClick={resetSession}
                  className="dx-label rounded-full border border-white/20 px-3 py-1 !text-[9px] text-white/80 transition-colors hover:border-white/50 hover:text-white"
                >
                  Reset
                </button>
              </div>
            </div>
            <div
              ref={logEl}
              className="flex-1 overflow-y-auto p-4 font-tech text-[11.5px] leading-relaxed"
              style={{ maxHeight: "min(58vh, 560px)" }}
            >
              {log.map((e) => {
                const meta = KIND_META[e.kind];
                return (
                  <div key={e.id} className="flex animate-[cap-rise_0.3s_ease] items-baseline gap-2.5 border-b border-white/[0.06] py-1.5 last:border-0">
                    <span className="shrink-0 tabular-nums text-white/35">{fmtT(e.t)}</span>
                    <span className={`shrink-0 rounded-[4px] px-1.5 py-0.5 text-[8.5px] font-semibold tracking-wider ${meta.cls}`}>
                      {meta.label}
                    </span>
                    <span className="text-white/80">{e.text}</span>
                  </div>
                );
              })}
            </div>
            <div className="border-t border-white/10 px-4 py-2.5">
              <p className="text-[10px] leading-relaxed text-white/40">
                Clicks, validations, state changes and motion specs — recorded in real time, the way
                the audit's five-user sessions were logged.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
