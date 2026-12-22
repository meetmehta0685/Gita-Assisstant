// Sends real questions through the whole app logic. Uses about 1 or 2 of the 50 daily free
// requests per question. Run with: npm run try -- "your question" "another question"
import { answer } from "../lib/answer.ts";

await Promise.all(
  process.argv.slice(2).map(async (question) => {
    const start = Date.now();
    const r = await answer([{ role: "user", text: question }]);
    const seconds = ((Date.now() - start) / 1000).toFixed(1);
    const details =
      r.type === "shlok" ? `${r.verse.id}\n  ${r.explanation ?? "(no AI explanation)"}\n  Step: ${r.step ?? "-"}`
      : r.type === "ask" ? r.question
      : r.type === "crisis" ? r.kind : "";
    console.log(`\n${question}  [${r.language}, ${seconds}s]\n  ${r.type} ${details}`);
  }),
);
