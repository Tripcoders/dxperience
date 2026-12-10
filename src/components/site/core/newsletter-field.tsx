"use client";

import { useState, type FormEvent } from "react";

/**
 * The reference newsletter field — `#footer-newsletter-input` anatomy:
 * a relative well with a separate `.newsletter-field-bg` paint layer
 * (off-white, 1.125em radius, origin left — ready for a scale-in reveal),
 * the inline email input and the small filled-arrow submit that sits
 * 1.25em off the right edge. The placeholder stays hidden until the field
 * is focused (`:focus-within` stands in for the reference `--active`).
 * Used in the header menu card and the footer newsletter block.
 */
export function NewsletterField({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "loading") return;
    setState("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (res.ok && data.ok) {
        setState("done");
        setMessage("You're on the list — welcome aboard.");
        setEmail("");
      } else {
        setState("error");
        setMessage(data.error ?? "Something went wrong");
      }
    } catch {
      setState("error");
      setMessage("Network error — please try again");
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="newsletter-field">
        <span className="newsletter-field-bg" aria-hidden />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={compact ? "Your email" : "Your email"}
          aria-label="Email address"
          required
        />
        <button
          type="submit"
          className="newsletter-field-arrow"
          aria-label="Send newsletter form button"
          disabled={state === "loading"}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden>
            <path
              fill="currentColor"
              fillRule="evenodd"
              clipRule="evenodd"
              d="M1.9999 11.9998C1.9999 12.552 2.44762 12.9997 2.9999 12.9997H18.9757C18.8901 13.148 18.7838 13.2876 18.657 13.4144L12.2931 19.7784C11.9025 20.1689 11.9025 20.8021 12.2931 21.1926C12.6836 21.5831 13.3168 21.5831 13.7073 21.1926L22.1926 12.7073C22.5831 12.3168 22.5831 11.6836 22.1926 11.2931L22.1924 11.293L13.7071 2.80767C13.3166 2.41715 12.6834 2.41715 12.2929 2.80767C11.9024 3.1982 11.9024 3.83136 12.2929 4.22189L18.657 10.586C18.7836 10.7126 18.8896 10.8518 18.9752 10.9998H2.9999C2.44762 10.9997 1.9999 11.4475 1.9999 11.9998Z"
            />
          </svg>
        </button>
      </div>
      <p
        className={`newsletter-feedback ${state === "error" ? "--error" : ""}`}
        role="status"
        aria-live="polite"
      >
        {message}
      </p>
    </form>
  );
}
