"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatMessage } from "@/lib/ai";
import type { Result } from "@/lib/answer";
import { Helplines } from "./helplines";
import { ShlokCard } from "./shlok-card";
import { WORDS } from "./words";

const EXAMPLES = [
  "I studied hard but I'm scared I'll fail",
  "मुझे छोटी बातों पर गुस्सा आ जाता है",
  "Mera mann padhai mein nahi lagta",
  "મને ભવિષ્યની ચિંતા થાય છે",
  "Hu mari jaat ne bija sathe compare karu chu",
];

const ERRORS: Record<string, string> = {
  slow_down: "That's a lot of messages in a short time. Please wait a few minutes and try again.",
  default: "Something went wrong on our side. Your message is still in the box, so you can send it again.",
};

type Turn = { said: string; result: Result };

export default function Home() {
  const [turns, setTurns] = useState<Turn[]>([]); // lives only in this browser tab
  const [text, setText] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const started = turns.length > 0 || pending !== null;

  useEffect(() => {
    if (started) end.current?.scrollIntoView({ block: "nearest" });
  }, [turns, pending, started]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const said = text.trim();
    if (!said || pending) return;
    setPending(said);
    setText("");
    setError("");

    // Send only the open conversation: the follow-up questions since the last answer.
    const lastAnswer = turns.findLastIndex((t) => t.result.type !== "ask");
    const messages: ChatMessage[] = turns.slice(lastAnswer + 1).flatMap(({ said, result }) => [
      { role: "user" as const, text: said },
      { role: "assistant" as const, text: result.type === "ask" ? result.question : "" },
    ]);
    messages.push({ role: "user", text: said });

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setTurns((old) => [...old, { said, result: data }]);
    } catch (e) {
      setText(said);
      setError(ERRORS[(e as Error).message] ?? ERRORS.default);
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4">
      <header className="flex items-center justify-between py-4">
        <p className="font-serif text-lg font-semibold">Gita Assistant</p>
        <a className="text-sm text-peacock underline" href="tel:14416">Need help now? Call 14416</a>
      </header>

      <main className="flex flex-1 flex-col">
        {!started && (
          <div className="pt-10 pb-6 sm:pt-20">
            <h1 className="font-serif text-3xl font-semibold text-balance sm:text-4xl">What is troubling you?</h1>
            <p className="mt-3 text-soft">
              Write it in your own words. You&apos;ll get a shlok from the Bhagavad Gita, what it means for you, and one
              small step. English, हिन्दी, Hinglish, ગુજરાતી or Gujlish.
            </p>
          </div>
        )}

        <div aria-live="polite" className="flex flex-col gap-5">
          {turns.map((turn, i) => (
            <section key={i} className="flex flex-col gap-4">
              <Said text={turn.said} />
              <Reply result={turn.result} />
            </section>
          ))}
          {pending && (
            <section className="flex flex-col gap-4">
              <Said text={pending} />
              <p className="text-soft motion-safe:animate-pulse">Looking for a fitting shlok…</p>
            </section>
          )}
        </div>
        <div ref={end} className="h-6 shrink-0" />

        <form onSubmit={send} className={`bg-paper pb-4 ${started ? "sticky bottom-0 mt-auto pt-2" : ""}`}>
          {error && <p role="alert" className="mb-2 text-marigold">{error}</p>}
          <div className="flex items-end gap-2 rounded-lg border border-line bg-card p-2 focus-within:border-peacock">
            <label htmlFor="worry" className="sr-only">What is troubling you?</label>
            <textarea
              id="worry"
              rows={started ? 1 : 3}
              maxLength={600}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  e.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Write here"
              className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2 outline-none placeholder:text-soft"
            />
            <button
              disabled={!text.trim() || pending !== null}
              className="h-11 rounded-md bg-peacock px-5 font-semibold text-on-peacock disabled:opacity-50"
            >
              Ask
            </button>
          </div>
          <p className="mt-2 text-xs text-soft">
            Not medical advice. Messages go to a free AI service that may store them, so leave out names and private
            details.
          </p>
        </form>

        {!started && (
          <ul className="flex flex-wrap gap-2 pb-10" aria-label="Examples">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => {
                    setText(example);
                    document.getElementById("worry")?.focus();
                  }}
                  className="rounded-md border border-line px-3 py-2 text-left text-sm hover:border-peacock hover:text-peacock"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}

function Said({ text }: { text: string }) {
  return (
    <p className="ml-auto max-w-[85%] rounded-lg bg-peacock px-4 py-2 break-words whitespace-pre-wrap text-on-peacock">
      {text}
    </p>
  );
}

function Reply({ result }: { result: Result }) {
  const words = WORDS[result.language];
  if (result.type === "shlok") return <ShlokCard result={result} />;
  if (result.type === "crisis") {
    return (
      <div className="rounded-lg border-2 border-peacock bg-card p-5 sm:p-7">
        <p className="text-lg">{result.kind === "abuse" ? words.abuse : words.crisis}</p>
        <Helplines kind={result.kind} />
      </div>
    );
  }
  return <p className="max-w-[85%]">{result.type === "ask" ? result.question : result.busy ? words.busy : words.none}</p>;
}
