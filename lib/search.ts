// Finds the shloks whose meaning is closest to the question.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Verse } from "../scripts/build-verses.ts";
import { embed } from "./embed.ts";
import { addEnglishHints } from "./glossary.ts";

export type { Verse };
export type Match = { verse: Verse; note?: string; score: number };

export const DIMENSIONS = 768;
// Without the AI to judge a match, only shloks scoring at least this are shown.
// On our 100 test questions it shows 64 shloks, and 59 of them fit.
export const GOOD_MATCH = 0.84;

const dataFile = (name: string) => path.join(process.cwd(), "data", name);

export function loadVerses(): Verse[] {
  return JSON.parse(readFileSync(dataFile("verses.json"), "utf8"));
}

export function loadNotes(): Map<string, string> {
  const notes = new Map<string, string>();
  for (const line of readFileSync(dataFile("notes.txt"), "utf8").split("\n")) {
    if (!line.trim() || line.startsWith("#")) continue;
    const [ids, note] = line.split("|");
    for (const id of ids.trim().split(/\s+/)) notes.set(id, note.trim());
  }
  return notes;
}

type Index = { verses: Verse[]; notes: Map<string, string>; vectors: Float32Array };
let index: Index | undefined;

function getIndex() {
  if (!index) {
    const file = readFileSync(dataFile("index.bin"));
    const vectors = new Float32Array(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
    index = { verses: loadVerses(), notes: loadNotes(), vectors };
    if (vectors.length !== index.verses.length * 3 * DIMENSIONS) {
      throw new Error("data/index.bin does not match verses.json. Run: npm run build:index");
    }
  }
  return index;
}

export async function search(question: string, count = 5): Promise<Match[]> {
  const { verses, notes, vectors } = getIndex();
  const [q] = await embed([addEnglishHints(question)], "question");

  // Similarity of two normalised vectors: multiply the numbers pairwise and add them up.
  const similarity = (slot: number) => {
    let sum = 0;
    for (let i = 0; i < DIMENSIONS; i++) sum += q[i] * vectors[slot * DIMENSIONS + i];
    return sum;
  };

  return verses
    .map((verse, i) => {
      // Each verse has 3 vectors: English, Hindi and note.
      const meaning = Math.max(similarity(i * 3), similarity(i * 3 + 1));
      const note = notes.get(verse.id);
      // The note counts most. Verses without a note are story verses, so they rank lower.
      const score = note ? similarity(i * 3 + 2) + 0.3 * meaning : 1.3 * meaning - 0.1;
      return { verse, note, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
}
