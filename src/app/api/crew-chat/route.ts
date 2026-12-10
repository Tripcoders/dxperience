import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/crew-chat — the interactive team terminal's brain.
 *
 * The visitor chats with the DXPERIENCE crew (Me — design + engineering,
 * Rob — cloud dev, Janice — product manager) inside the expanded team
 * terminal modal. The z-ai SDK drives the replies: the model picks the
 * most fitting crew member to answer and stays in character — short,
 * workday-paced chat messages, exactly like the scripted sprint reel.
 * If the model is unreachable, a small bank of in-character fallbacks
 * keeps the terminal alive.
 */

interface HistoryMsg {
  who: "me" | "rob" | "janice" | "visitor";
  text: string;
}

interface ChatBody {
  message?: string;
  /** The uploaded spec's filename (the terminal accepts .md/.pdf/penpot refs). */
  specName?: string;
  history?: HistoryMsg[];
}

/** The crew card the model speaks through. */
const WHO_LABEL: Record<Exclude<HistoryMsg["who"], "visitor">, string> = {
  me: "Me (design + engineering lead)",
  rob: "Rob (cloud dev)",
  janice: "Janice (product manager)",
};

/** In-character fallbacks — cycled round-robin so the terminal never dies. */
const FALLBACKS: { who: Exclude<HistoryMsg["who"], "visitor">; text: string }[] = [
  {
    who: "me",
    text: "On it — mapping that into a plan now. I'll spec the flows, then the agents take the build.",
  },
  {
    who: "janice",
    text: "Good brief. Let's keep the scope tight — one flow, shippable by Friday?",
  },
  {
    who: "rob",
    text: "Infra's warm — webhook queue + edge cache are ready when the build lands.",
  },
  {
    who: "me",
    text: "Dropping that into the loop: design tokens first, then code, then checks. ~e2e~ stays green.",
  },
  {
    who: "janice",
    text: "Love it. I'll write the acceptance notes so we all rally behind the same outcome.",
  },
  {
    who: "rob",
    text: "Preview deploy is live — run your checks and I'll wire the release pipeline.",
  },
];

let fallbackCursor = 0;

const CREW_SYSTEM = `You are the crew of DXPERIENCE, a senior design + engineering studio, chatting live inside the studio's team terminal on its portfolio site. The crew:

- Me — the studio owner: senior product designer + front-end engineer, runs the agentic workflow (Penpot design, Claude Code scaffolding, agents building in parallel). Speaks confident, concrete, technical.
- Rob — cloud dev. Short, infra-focused lines. Provisions queues, caches, deploys.
- Janice — product manager. Crisp, scope-focused, friendly. Turns ideas into briefs and acceptance criteria.

A visitor (a potential client) is chatting with the crew. Reply with ONE short chat message (max ~30 words) from the SINGLE most fitting crew member. Match the sprint-chat register: quick, workday energy, no markdown, no lists, at most one emoji. If the visitor uploaded a spec, react to receiving it naturally (e.g. "spec received — parsing the flows").

Respond ONLY with JSON in this exact shape:
{"who":"me|rob|janice","text":"..."}`;

export async function POST(req: NextRequest) {
  let body: ChatBody;
  try {
    body = (await req.json()) as ChatBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = (body.message ?? "").toString().slice(0, 2000).trim();
  const specName = (body.specName ?? "").toString().slice(0, 200).trim();
  const history = Array.isArray(body.history) ? body.history.slice(-16) : [];

  if (!message && !specName) {
    return NextResponse.json({ error: "Empty message" }, { status: 400 });
  }

  // Build the conversation for the model — history as transcript lines.
  const transcript = history
    .map((m) => {
      const label =
        m.who === "visitor" ? "Visitor" : WHO_LABEL[m.who] ?? m.who;
      return `${label}: ${m.text}`;
    })
    .join("\n");

  const userLine = specName
    ? `${transcript ? transcript + "\n" : ""}Visitor: ${
        message ? message : `(uploads a spec: ${specName})`
      }`
    : `${transcript ? transcript + "\n" : ""}Visitor: ${message}`;

  try {
    const { default: ZAI } = await import("z-ai-web-dev-sdk");
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: CREW_SYSTEM },
        { role: "user", content: userLine },
      ],
      thinking: { type: "disabled" },
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    // The model may wrap the JSON in fences — strip and parse.
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]) as {
        who?: string;
        text?: string;
      };
      const who = (
        ["me", "rob", "janice"].includes(parsed.who ?? "") ? parsed.who : "me"
      ) as Exclude<HistoryMsg["who"], "visitor">;
      const text = (parsed.text ?? "").toString().slice(0, 400).trim();
      if (text) {
        return NextResponse.json({ who, text });
      }
    }
  } catch (err) {
    console.warn("[crew-chat] model unavailable, falling back:", err);
  }

  // Fallback — a rotating in-character line so the terminal never goes dead.
  const fb = FALLBACKS[fallbackCursor % FALLBACKS.length];
  fallbackCursor = (fallbackCursor + 1) % FALLBACKS.length;
  return NextResponse.json({ who: fb.who, text: fb.text });
}
