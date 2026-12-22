// The whole flow for one message: safety -> search -> AI -> checked result.
import { askAi, type AiReply, type ChatMessage } from "./ai.ts";
import { detectLanguage, type Language } from "./language.ts";
import { checkSafety, type Danger } from "./safety.ts";
import { GOOD_MATCH, search, type Match, type Verse } from "./search.ts";

export const MAX_FOLLOW_UPS = 4;

export type Result = { language: Language } & (
  | { type: "crisis"; kind: Danger }
  | { type: "shlok"; verse: Verse; explanation?: string; step?: string } // no explanation = AI unavailable
  | { type: "ask"; question: string }
  | { type: "none"; busy?: boolean } // busy = the AI is unavailable and the search is unsure
);

type Tools = {
  search: (question: string, count: number) => Promise<Match[]>;
  askAi: (...args: Parameters<typeof askAi>) => Promise<AiReply | null>;
};

// Logs how long each step takes (never what the person wrote).
async function timed<T>(step: string, work: Promise<T>): Promise<T> {
  const start = Date.now();
  try {
    return await work;
  } finally {
    if (process.env.VERCEL) console.log(`${step} took ${Date.now() - start} ms`);
  }
}

export async function answer(messages: ChatMessage[], tools: Tools = { search, askAi }): Promise<Result> {
  const said = messages.filter((m) => m.role === "user").map((m) => m.text);
  const language = detectLanguage(said.join(" "));

  const danger = checkSafety(said);
  if (danger) return { type: "crisis", kind: danger, language };

  const canAsk = messages.filter((m) => m.role === "assistant").length < MAX_FOLLOW_UPS;
  let matches = await timed("search", tools.search(said.join(". "), 8));
  let reply = await timed("AI", tools.askAi(messages, matches, { language, canAsk, canSearch: true }));

  // Nothing fitted: search once more with the AI's plain-English version of the worry.
  if (reply?.action === "search") {
    matches = await timed("second search", tools.search(reply.query, 8));
    reply = await timed("second AI", tools.askAi(messages, matches, { language, canAsk, canSearch: false }));
  }

  if (reply?.action === "crisis") return { type: "crisis", kind: reply.kind, language };
  if (reply?.action === "ask") return { type: "ask", question: reply.question, language };
  if (reply?.action === "none") return { type: "none", language };
  if (reply?.action === "answer") {
    const { shlok, explanation, step } = reply;
    const verse = matches.find((m) => m.verse.id === shlok)?.verse;
    if (verse) return { type: "shlok", verse, explanation, step, language };
  }

  // The AI is unavailable: still show the best shlok if the search is reasonably sure.
  const best = matches[0];
  return best && best.score >= GOOD_MATCH
    ? { type: "shlok", verse: best.verse, language }
    : { type: "none", busy: true, language };
}
