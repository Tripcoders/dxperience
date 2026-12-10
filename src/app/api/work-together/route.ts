import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

/**
 * POST /api/work-together — the "Let's work together" finale modal.
 *
 * One compact inquiry: name, who they are, company, the message, and
 * whether they're requesting the resume. Every submission is persisted
 * (WorkInquiry) and relayed to the studio's Telegram and/or WhatsApp
 * through their bot APIs when the corresponding env vars are configured
 * — so it lands straight in the inbox:
 *
 *   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID   → https://api.telegram.org
 *   WHATSAPP_TOKEN + WHATSAPP_PHONE_ID      → graph.facebook.com
 */

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  role: z.string().trim().max(120).optional().default(""),
  company: z.string().trim().max(160).optional().default(""),
  message: z.string().trim().min(10, "Tell me a little more (10+ characters)").max(4000),
  wantsResume: z.boolean().optional().default(false),
});

// Lightweight in-memory rate limit: 5 submissions per IP per 10 minutes.
const RATE_LIMIT = 5;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_LIMIT) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 500) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

/** Fire-and-forget Telegram relay. */
async function relayTelegram(text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Fire-and-forget WhatsApp (Cloud API) relay. */
async function relayWhatsApp(text: string): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  const to = process.env.WHATSAPP_TO;
  if (!token || !phoneId || !to) return false;
  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: text },
      }),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
      req.headers.get("x-real-ip") ??
      "unknown";
    if (rateLimited(ip)) {
      return NextResponse.json(
        { ok: false, error: "Too many messages — please try again later" },
        { status: 429 },
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { ok: false, error: "Invalid request body" },
        { status: 400 },
      );
    }

    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid submission" },
        { status: 400 },
      );
    }

    const { name, role, company, message, wantsResume } = parsed.data;

    // Persist first — the inquiry must never be lost, even if a relay is
    // unreachable or the keys aren't configured yet.
    let saved = false;
    try {
      await db.workInquiry.create({
        data: { name, role, company, message, wantsResume },
      });
      saved = true;
    } catch (err) {
      console.warn("[work-together] persist failed:", err);
    }

    // Relay to the messaging channels (best effort, parallel) — the
    // resume request rides along in the same note.
    const relayText = [
      "✳ New work inquiry (dxperience.site)",
      `From: ${name}`,
      role && `Who they are: ${role}`,
      company && `Company: ${company}`,
      wantsResume && "📎 Resume requested — attach the latest PDF in the reply",
      "",
      message,
    ]
      .filter(Boolean)
      .join("\n");

    const [viaTelegram, viaWhatsApp] = await Promise.all([
      relayTelegram(relayText),
      relayWhatsApp(relayText),
    ]);

    return NextResponse.json({
      ok: true,
      saved,
      relayed: { telegram: viaTelegram, whatsapp: viaWhatsApp },
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Server error — please email directly instead" },
      { status: 500 },
    );
  }
}
