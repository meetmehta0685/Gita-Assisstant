// Step 1: turn the raw Gita files into one clean file, data/verses.json.
// Run with: node scripts/build-verses.ts
// Raw files come from https://github.com/gita/gita (data/verse.json, data/translation.json).
import { readFileSync, writeFileSync } from "node:fs";

type RawVerse = {
  id: number;
  chapter_number: number;
  verse_number: number;
  text: string;
  transliteration: string;
};
type RawTranslation = { verse_id: number; authorName: string; description: string };
type Translation = { text: string; author: string; covers?: string[] };
export type Verse = {
  id: string; // "2.47". The AI may only return one of these ids.
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  english: Translation;
  hindi: Translation;
  // Chapter 13 only: the number in the common 700-verse editions (null = not in them).
  otherEditionId?: string | null;
};

const ENGLISH = "Swami Sivananda";
const HINDI = "Swami Tejomayananda";

// The Hindi text of 18.33 is cut short in the source, so use another author there.
const HINDI_AUTHOR_FIX: Record<string, string> = { "18.33": "Swami Ramsukhdas" };

// In these Hindi verses every "?" is a comma damaged by an old file conversion.
// Listed by hand because other verses contain real questions.
const HINDI_BROKEN_COMMAS = new Set([
  "2.42", "2.43", "2.45", "2.46", "2.47", "2.49", "2.50", "2.52", "2.55", "2.56",
  "2.57", "2.58", "2.59", "2.61", "2.62", "2.67", "2.68", "2.69", "2.70", "2.71",
  "17.7", "18.73",
]);

// Some translations cover two verses at once.
const COVERS = {
  english: { "1.21": ["1.21", "1.22"], "1.22": ["1.21", "1.22"] } as Record<string, string[]>,
  hindi: { "1.28": ["1.28", "1.29"], "1.29": ["1.28", "1.29"] } as Record<string, string[]>,
};

const read = <T>(name: string): T =>
  JSON.parse(readFileSync(new URL(`../data/raw/${name}`, import.meta.url), "utf8"));

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

function cleanSanskrit(s: string) {
  return s
    .replace(/।।\s*[\d०-९]+\s*\.\s*[\d०-९]+\s*।+/g, "।।") // drop "।।2.47।।" number
    .split("\n").map(oneLine).filter(Boolean).join("\n");
}

function cleanHindi(id: string, s: string) {
  let text = oneLine(s)
    .replace(/^।।[\d.\s-]+।।\s*/, "") // drop leading "।।2.47।।"
    .replace(/৷/g, "।"); // Bengali look-alike of the Hindi full stop
  if (HINDI_BROKEN_COMMAS.has(id)) text = text.replace(/\?/g, ",");
  return text
    .replace(/\.{3,}[.।\s]*$/, "…") // sentence carries on in the next verse
    .replace(/\?\s*।+$/, "?")
    .replace(/।[।\s]*$/, "।");
}

const rawVerses = read<RawVerse[]>("verse.json");
const byAuthor = new Map(
  read<RawTranslation[]>("translation.json").map((t) => [`${t.authorName}|${t.verse_id}`, t.description]),
);

function translation(author: string, verseId: number, id: string) {
  const text = byAuthor.get(`${author}|${verseId}`);
  if (!text) throw new Error(`No translation by ${author} for ${id}`);
  return text;
}

const verses: Verse[] = rawVerses
  .toSorted((a, b) => a.chapter_number - b.chapter_number || a.verse_number - b.verse_number)
  .map((v) => {
    const id = `${v.chapter_number}.${v.verse_number}`;
    const hindiAuthor = HINDI_AUTHOR_FIX[id] ?? HINDI;
    return {
      id,
      chapter: v.chapter_number,
      verse: v.verse_number,
      sanskrit: cleanSanskrit(v.text),
      transliteration: v.transliteration.split("\n").map(oneLine).filter(Boolean).join("\n"),
      english: { text: oneLine(translation(ENGLISH, v.id, id)), author: ENGLISH, covers: COVERS.english[id] },
      hindi: { text: cleanHindi(id, translation(hindiAuthor, v.id, id)), author: hindiAuthor, covers: COVERS.hindi[id] },
      ...(v.chapter_number === 13 && {
        otherEditionId: v.verse_number === 1 ? null : `13.${v.verse_number - 1}`,
      }),
    };
  });

if (import.meta.main) writeFileSync(new URL("../data/verses.json", import.meta.url), JSON.stringify(verses, null, 2) + "\n");
console.log(`Wrote ${verses.length} verses to data/verses.json`);
