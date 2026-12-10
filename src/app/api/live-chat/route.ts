import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

/**
 * POST /api/live-chat — the "Let's work together" live-chat modal.
 *
 * Every visitor message is persisted (LiveChatMessage, keyed by a
 * client-held threadId) and relayed in real time to the studio's
 * Telegram and/or WhatsApp through their bot APIs when the
 * corresponding env vars are configured:
 *
 *   TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID   → https://api.telegram.org
 *   WHATSAPP_TOKEN + WHATSAPP_PHONE_ID      → graph.facebook.com
 *
 * The reply envelope always carries a friendly confirmation so the
 * modal can show "Message sent — he'll reply as soon as he can."
 */

interface LiveChatBody {
  threadId?: string;
  name?: string;
  contact?: string;
  message?: string;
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
  let body: LiveChatBody;
  try {
    body = (await req.json()) as LiveChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = (body.message ?? "").toString().slice(0, 4000).trim();
  const name = (body.name ?? "").toString().slice(0, 120).trim();
  const contact = (body.contact ?? "").toString().slice(0, 200).trim();
  const threadId = (body.threadId ?? "").toString().slice(0, 64).trim();

  if (!message) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  // Persist first — the message must never be lost, even if a relay is
  // unreachable or the keys aren't configured yet.
  let saved = false;
  try {
    await db.liveChatMessage.create({
      data: {
        threadId: threadId || `web-${Date.now().toString(36)}`,
        name,
        contact,
        message,
        source: "site",
      },
    });
    saved = true;
  } catch (err) {
    console.warn("[live-chat] persist failed:", err);
  }

  // Relay to the messaging channels (best effort, parallel).
  const relayText = [
    "💬 New live-chat message (dxperience.site)",
    name && `From: ${name}`,
    contact && `Contact: ${contact}`,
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
    reply:
      "Message sent — he'll reply as soon as he can. Leave your email or Telegram handle and the thread continues there.",
  });
}
