// Checks data/verses.json. Run with: node scripts/check-verses.ts
import { readFileSync } from "node:fs";
import type { Verse } from "./build-verses.ts";

const verses: Verse[] = JSON.parse(readFileSync(new URL("../data/verses.json", import.meta.url), "utf8"));
const CHAPTER_SIZES = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
const problems: string[] = [];
const check = (ok: boolean, message: string) => { if (!ok) problems.push(message); };

const expected = CHAPTER_SIZES.flatMap((n, c) => Array.from({ length: n }, (_, i) => `${c + 1}.${i + 1}`));
check(JSON.stringify(verses.map((v) => v.id)) === JSON.stringify(expected), "ids are missing, repeated or out of order");

for (const lang of ["english", "hindi"] as const) {
  const seen = new Map<string, string>();
  for (const v of verses) {
    const { text, covers } = v[lang];
    check(text.length >= 30, `${v.id} ${lang}: too short: ${text}`);
    check(!/no translation|no changes needed|nothing to fix|translation by/i.test(text), `${v.id} ${lang}: placeholder text`);
    const twin = seen.get(text.replace(/[^\p{L}\p{M}]+$/u, ""));
    check(!twin || !!covers?.includes(twin), `${v.id} ${lang}: same text as ${twin}`);
    seen.set(text.replace(/[^\p{L}\p{M}]+$/u, ""), v.id);
  }
}
for (const v of verses) {
  check(/[\u0900-\u097f]/.test(v.sanskrit) && !/[\d०-९]/.test(v.sanskrit), `${v.id}: odd Sanskrit: ${v.sanskrit}`);
  check(v.transliteration.length > 20, `${v.id}: transliteration too short`);
  check(!/[\d৷]|।।/.test(v.hindi.text), `${v.id}: leftover marks in Hindi: ${v.hindi.text}`);
}

if (problems.length) {
  console.error(`${problems.length} problem(s), first 20:\n` + problems.slice(0, 20).join("\n"));
  process.exit(1);
}
console.log(`All checks passed for ${verses.length} verses`);
