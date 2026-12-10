"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Mail, MapPin, Phone } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { site } from "@/content/site";
import { Reveal, SplitWords } from "../core/reveal";
import { RevealPiece } from "../core/reveal-piece";
import { AnimatedContent } from "../core/animated-content";
import { ParallaxLayer } from "../core/parallax-layer";

const SERVICES = [
  "Product design",
  "Front-End Engineering",
  "Data science",
  "AI Engineering",
  "Full product build",
  "Something else",
];

export function ContactView() {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [serviceError, setServiceError] = useState(false);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    if (!service) {
      setServiceError(true);
      toast({
        title: "Service needed",
        description: "Please select which service you're after.",
        variant: "destructive",
      });
      return;
    }
    setServiceError(false);
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, service, message }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong");
      }
      toast({
        title: "Message received",
        description: "Thanks for reaching out — expect a reply within one business day.",
      });
      setName("");
      setEmail("");
      setService("");
      setMessage("");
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

  /* The field standard — no black stroke; on touch the hairline
     animates to brand blue while a soft ring blooms (see .dx-input in
     globals.css — the site's settle curve carries the whole gesture). */
  const inputCls =
    "dx-input h-13 rounded-xl border border-dx-line/50 bg-dx-raised px-5 text-base text-dx-fg placeholder:text-dx-mute/60";

  return (
    <div className="dx-pad pb-28 pt-36 md:pt-48">
      {/* Header */}
      <AnimatedContent distance={24} duration={0.7} threshold={0.2}>
        <p className="dx-label mb-6 text-dx-accent">Contact — {site.availability}</p>
      </AnimatedContent>
      <SplitWords
        as="h1"
        text="Let's work together."
        className="dx-display text-[12vw] font-normal leading-[0.92] tracking-[-0.02em] sm:text-6xl md:text-7xl lg:text-8xl"
      />
      <ParallaxLayer range={30}>
      <Reveal delay={0.15}>
        <p className="mt-8 max-w-xl text-base leading-relaxed text-dx-mute md:text-lg">
          Let&apos;s build something impactful together — whether it&apos;s your brand,
          your product, or your next big idea. Tell me about the problem and the
          ambition behind it.
        </p>
      </Reveal>
      </ParallaxLayer>

      <div className="mt-16 grid gap-14 lg:grid-cols-12">
        {/* Form — the panel reveals as one piece out of blur, leading the
            info-column cascade. */}
        <RevealPiece className="lg:col-span-7" effect="rise" duration={1.0} blur={7}>
          <form
            onSubmit={onSubmit}
            className="dx-round flex flex-col gap-6 border border-dx-line bg-dx-surface p-7 md:p-10"
          >
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2.5">
                <Label htmlFor="name" className="dx-label !text-[10px] text-dx-mute">
                  Name *
                </Label>
                <Input
                  id="name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputCls}
                  autoComplete="name"
                />
              </div>
              <div className="flex flex-col gap-2.5">
                <Label htmlFor="email" className="dx-label !text-[10px] text-dx-mute">
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className={inputCls}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <Label className="dx-label !text-[10px] text-dx-mute">Service needed? *</Label>
              <Select
                value={service}
                onValueChange={(v) => {
                  setService(v);
                  setServiceError(false);
                }}
              >
                <SelectTrigger
                  aria-invalid={serviceError}
                  aria-describedby={serviceError ? "service-error" : undefined}
                  className={`dx-input h-13 rounded-xl border bg-dx-raised px-5 text-base transition-[border-color,box-shadow] ${
                    serviceError ? "border-dx-red" : "border-dx-line/50"
                  } ${service ? "text-dx-fg" : "text-dx-mute/60"}`}
                  aria-label="Service needed"
                >
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent className="border-dx-line bg-dx-raised text-dx-fg">
                  {SERVICES.map((s) => (
                    <SelectItem
                      key={s}
                      value={s}
                      className="focus:bg-dx-raised focus:text-dx-accent"
                    >
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {serviceError ? (
                <p id="service-error" role="alert" className="text-xs text-dx-red">
                  Please pick the service closest to your needs.
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2.5">
              <Label htmlFor="message" className="dx-label !text-[10px] text-dx-mute">
                What can I help you with? *
              </Label>
              <Textarea
                id="message"
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="The problem, the ambition, the timeline — anything helps."
                className="dx-input min-h-36 rounded-xl border border-dx-line/50 bg-dx-raised px-5 py-4 text-base text-dx-fg placeholder:text-dx-mute/60"
              />
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
              <p className="dx-label !text-[9px] text-dx-mute">
                Avg. response — under 24h
              </p>
              <button
                type="submit"
                disabled={sending}
                className="cta"
              >
                <span className="cta-dot" aria-hidden />
                <span className="cta-text">{sending ? "Sending…" : "Submit"}</span>
                <span className="cta-arrow" aria-hidden>
                  {sending ? (
                    <Loader2 className="cta-spin" />
                  ) : (
                    <svg viewBox="0 0 16 16" fill="none">
                      <path
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                        d="M2.343 8h11.314m0 0L8.673 3.016M13.657 8l-4.984 4.984"
                      />
                    </svg>
                  )}
                </span>
              </button>
            </div>
          </form>
        </RevealPiece>

        {/* Details */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {[
            {
              icon: Mail,
              label: "Email",
              value: site.email,
              href: `mailto:${site.email}`,
            },
            {
              icon: Phone,
              label: "Call today",
              value: `${site.phone} · ${site.phoneAlt}`,
              href: `tel:${site.phone.replace(/\s/g, "")}`,
            },
            {
              icon: MapPin,
              label: "Studio",
              value: site.location,
            },
          ].map((c, i) => (
            <RevealPiece key={c.label} delay={0.1 + i * 0.08} duration={0.9} blur={7}>
              <div className="dx-round flex items-center gap-5 border border-dx-line bg-dx-surface p-6 transition-colors hover:border-dx-accent/40">
                {/* The icon chip — the .cta flow-fill hover: the blue
                    circle floods the disc and the glyph flips white. */}
                <span className="flow-icon flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-dx-line bg-dx-raised text-dx-accent">
                  <c.icon className="h-5 w-5" aria-hidden />
                </span>
                <div>
                  <p className="dx-label mb-1 !text-[9px] text-dx-mute">{c.label}</p>
                  {c.href ? (
                    <a
                      href={c.href}
                      className="dx-link-line text-sm font-medium text-dx-fg break-all md:text-base"
                    >
                      {c.value}
                    </a>
                  ) : (
                    <p className="text-sm font-medium text-dx-fg md:text-base">{c.value}</p>
                  )}
                </div>
              </div>
            </RevealPiece>
          ))}

          <RevealPiece delay={0.34} duration={0.9} blur={7}>
            <div className="dx-round border border-dx-line bg-dx-surface p-6 md:p-7">
              <p className="dx-label mb-4 !text-[9px] text-dx-mute">Social</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2">
                {site.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="dx-link-line text-sm text-dx-fg"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
              <p className="mt-6 text-xs leading-relaxed text-dx-mute">
                Remote-first across time zones — engagements run async-first with
                weekly syncs, full visibility at every step.
              </p>
            </div>
          </RevealPiece>
        </div>
      </div>
    </div>
  );
}
