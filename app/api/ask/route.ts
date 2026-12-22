import { answer, MAX_FOLLOW_UPS } from "@/lib/answer";
import type { ChatMessage } from "@/lib/ai";
import { checkSafety } from "@/lib/safety";

const MAX_LENGTH = 600;

// Protects the 50 free requests a day: each visitor gets 10 messages per 10 minutes.
// Kept in memory, which is enough for a demo on one server.
const visits = new Map<string, number[]>();
function tooMany(ip: string) {
  const since = Date.now() - 10 * 60_000;
  const recent = (visits.get(ip) ?? []).filter((t) => t > since);
  if (recent.length >= 10) return true;
  if (visits.size > 5000) visits.clear();
  visits.set(ip, [...recent, Date.now()]);
  return false;
}

function readMessages(body: unknown): ChatMessage[] | null {
  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_FOLLOW_UPS * 2 + 1) return null;
  const valid = messages.every(
    (m, i) =>
      m?.role === (i % 2 === 0 ? "user" : "assistant") &&
      typeof m.text === "string" && m.text.trim() !== "" && m.text.length <= MAX_LENGTH,
  );
  if (!valid || messages.length % 2 === 0) return null;
  return messages.map((m) => ({ role: m.role, text: m.text.trim() }));
}

export async function POST(request: Request) {
  const messages = readMessages(await request.json().catch(() => null));
  if (!messages) return Response.json({ error: "invalid" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  // Never make someone in danger wait: unsafe messages skip the limit.
  const danger = checkSafety(messages.filter((m) => m.role === "user").map((m) => m.text));
  if (!danger && tooMany(ip)) return Response.json({ error: "slow_down" }, { status: 429 });

  try {
    return Response.json(await answer(messages));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
