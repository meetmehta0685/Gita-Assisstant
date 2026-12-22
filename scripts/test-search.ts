// Measures the search: how often is a fitting shlok in the top 5? Run with: npm run test:search
import { readFileSync } from "node:fs";
import { search } from "../lib/search.ts";

type Question = { lang: string; question: string; good: string[] };
const tests: { main: Question[]; heldOut: Question[]; fresh: Question[]; offTopic: string[] } =
  JSON.parse(readFileSync("tests/questions.json", "utf8"));

for (const set of ["main", "heldOut", "fresh"] as const) {
  const rows: Record<string, { questions: number; first: number; top5: number; top8: number }> = {};
  const misses: string[] = [];
  let lowest = 9;
  for (const { lang, question, good } of tests[set]) {
    const found = await search(question, 8);
    const rank = found.findIndex((m) => good.includes(m.verse.id));
    const row = (rows[lang] ??= { questions: 0, first: 0, top5: 0, top8: 0 });
    row.questions++;
    if (rank === 0) row.first++;
    if (rank >= 0 && rank < 5) row.top5++;
    if (rank >= 0) row.top8++;
    else misses.push(`${lang}: ${question} -> ${found.map((m) => m.verse.id).join(" ")}`);
    lowest = Math.min(lowest, found[0].score);
  }
  const sum = (k: "questions" | "first" | "top5" | "top8") => Object.values(rows).reduce((s, r) => s + r[k], 0);
  rows.TOTAL = { questions: sum("questions"), first: sum("first"), top5: sum("top5"), top8: sum("top8") };
  console.log(`\n${set} (lowest best score ${lowest.toFixed(2)})`);
  console.table(rows);
  if (misses.length) console.log("Missed:\n" + misses.join("\n"));
}
console.log("\nOff-topic questions, best score (lower is better):");
for (const q of tests.offTopic) console.log((await search(q, 1))[0].score.toFixed(2), q);
