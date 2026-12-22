// Step 2: save the embeddings of every verse in data/index.bin.
// Run again after changing verses.json or notes.txt: npm run build:index
import { writeFileSync } from "node:fs";
import { embed } from "../lib/embed.ts";
import { DIMENSIONS, loadNotes, loadVerses } from "../lib/search.ts";

const verses = loadVerses();
const notes = loadNotes();
const uniqueNotes = [...new Set(notes.values())];

const english = await embed(verses.map((v) => v.english.text), "passage");
const hindi = await embed(verses.map((v) => v.hindi.text), "passage");
const noteVectors = await embed(uniqueNotes, "passage");
const byNote = new Map(uniqueNotes.map((n, i) => [n, noteVectors[i]]));
const empty = new Array<number>(DIMENSIONS).fill(0);

const all = verses.flatMap((v, i) => [english[i], hindi[i], byNote.get(notes.get(v.id) ?? "") ?? empty]);
writeFileSync("data/index.bin", new Float32Array(all.flat()));
console.log(`Saved ${verses.length} verses (${notes.size} with notes) to data/index.bin`);
