"use client";

import { useState } from "react";
import type { Result } from "@/lib/answer";
import { WORDS } from "./words";

type ShlokResult = Extract<Result, { type: "shlok" }>;

export function ShlokCard({ result }: { result: ShlokResult }) {
  const { verse, language, explanation, step } = result;
  // Readers of Hindi or Gujarati script start with the Hindi meaning, others with English.
  const [meaning, setMeaning] = useState<"english" | "hindi">(
    language === "hindi" || language === "gujarati" ? "hindi" : "english",
  );
  const words = WORDS[language];
  const translation = verse[meaning];

  return (
    <article className="rounded-lg border border-line bg-card p-5 sm:p-7">
      <h2 className="text-sm font-semibold text-marigold">Bhagavad Gita {verse.id}</h2>
      <p lang="sa" className="mt-3 whitespace-pre-line font-serif text-xl leading-loose sm:text-2xl sm:leading-loose">
        {verse.sanskrit}
      </p>
      <p lang="sa-Latn" className="mt-2 whitespace-pre-line font-serif text-soft italic">{verse.transliteration}</p>

      <div className="mt-5 border-t border-line pt-4">
        <p lang={meaning === "hindi" ? "hi" : "en"} className="font-serif text-lg">{translation.text}</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-soft">
          <span>
            Translation: {translation.author}
            {translation.covers && ` (covers ${translation.covers.join(" and ")})`}
          </span>
          <button
            type="button"
            className="py-1 text-peacock underline"
            onClick={() => setMeaning(meaning === "hindi" ? "english" : "hindi")}
          >
            {meaning === "hindi" ? "Read in English" : "हिन्दी में पढ़ें"}
          </button>
        </div>
        {verse.otherEditionId && (
          <p className="mt-1 text-sm text-soft">Many printed editions number this verse {verse.otherEditionId}.</p>
        )}
      </div>

      {explanation ? (
        <div className="mt-5 border-t border-line pt-4">
          <p className="whitespace-pre-line">{explanation}</p>
          <h3 className="mt-4 font-semibold">{words.step}</h3>
          <p>{step}</p>
          <p className="mt-4 text-sm text-soft">Explanation written by AI. The shlok and its translation are not.</p>
        </div>
      ) : (
        <p className="mt-5 border-t border-line pt-4 text-soft">{words.noAi}</p>
      )}
    </article>
  );
}
