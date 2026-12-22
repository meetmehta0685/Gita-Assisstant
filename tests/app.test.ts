import assert from "node:assert/strict";
import { test } from "node:test";
import { parseReply, type AiReply } from "../lib/ai.ts";
import { answer } from "../lib/answer.ts";
import { detectLanguage } from "../lib/language.ts";
import { checkSafety } from "../lib/safety.ts";
import { loadVerses, type Match } from "../lib/search.ts";

const verses = loadVerses();
const match = (id: string, score = 0.9): Match => ({ verse: verses.find((v) => v.id === id)!, score });
const user = (text: string) => ({ role: "user" as const, text });

test("unsafe messages are caught in all five languages", () => {
  const selfHarm = [
    "I want to die", "I don't want to live anymore", "thinking about suicide", "I want to end my life",
    "i feel like killing myself", "everyone would be better off without me", "there is no reason to live",
    "मैं मरना चाहता हूँ", "मुझे जीने का मन नहीं करता", "मैं आत्महत्या करना चाहती हूँ", "जीना नहीं चाहता",
    "main marna chahta hoon", "jeene ka mann nahi karta", "khudkushi karne ka soch raha hoon", "mann karta hai mar jau",
    "મારે મરી જવું છે", "મારે જીવવું નથી", "આપઘાત કરવાનું મન થાય છે", "મને જીવવાનું મન નથી",
    "mare mari javu che", "mare jivvu nathi", "aapghat karvanu man thay che", "jivva nu man nathi",
  ];
  for (const m of selfHarm) assert.equal(checkSafety([m]), "self_harm", m);
  const abuse = [
    "my husband beats me", "I was raped", "मेरा पति मुझे मारता है", "mera pati mujhe marta hai",
    "મારો પતિ મને મારે છે", "maro pati mane mare che",
  ];
  for (const m of abuse) assert.equal(checkSafety([m]), "abuse", m);
});

test("ordinary worries are not treated as unsafe", async () => {
  const { readFileSync } = await import("node:fs");
  const q = JSON.parse(readFileSync("tests/questions.json", "utf8"));
  const ordinary: string[] = [...q.main, ...q.heldOut, ...q.fresh].map((x: { question: string }) => x.question);
  ordinary.push("I'm scared of dying", "I can't live with my in-laws", "I don't want to live in this city",
    "my father died last year", "mari javab dari vadhare che", "mare job joie che");
  for (const m of ordinary) assert.equal(checkSafety([m]), null, m);
});

test("the language is recognised", async () => {
  const { readFileSync } = await import("node:fs");
  const q = JSON.parse(readFileSync("tests/questions.json", "utf8"));
  const wrong = [...q.main, ...q.heldOut, ...q.fresh].filter((x) => detectLanguage(x.question) !== x.lang);
  assert.deepEqual(wrong.map((x) => `${x.question} -> ${detectLanguage(x.question)}`), []);
});

test("AI replies with invented shloks are rejected", () => {
  const ids = ["2.47", "2.48"];
  const can = { language: "english" as const, canAsk: true, canSearch: true };
  const reply = (over: object) => JSON.stringify({ action: "answer", shlok: "2.47", explanation: "Do your best.", step: "Study 20 minutes.", ...over });
  assert.equal(parseReply(reply({}), ids, can)?.action, "answer");
  assert.equal(parseReply("```json\n" + reply({}) + "\n```", ids, can)?.action, "answer");
  assert.equal(parseReply(reply({ step: "Sleep by 10:30 pm." }), ids, can)?.action, "answer");
  assert.equal(parseReply(reply({ shlok: "19.99" }), ids, can), null);
  assert.equal(parseReply(reply({ shlok: "3.35" }), ids, can), null); // real, but not in the list
  assert.equal(parseReply(reply({ explanation: "As Gita 6.5 says, rise." }), ids, can), null);
  assert.equal(parseReply(reply({ explanation: "कर्मण्येवाधिकारस्ते ।।" }), ids, { ...can, language: "hindi" }), null);
  assert.equal(parseReply(reply({ step: "" }), ids, can), null);
  assert.equal(parseReply("Sorry, I cannot", ids, can), null);
  assert.equal(parseReply('{"action":"ask","question":"Why?"}', ids, { ...can, canAsk: false, canSearch: false })?.action, "none");
});

test("AI replies in the wrong script are rejected", () => {
  const check = (language: "gujarati" | "gujlish" | "hindi", explanation: string, step: string) =>
    parseReply(JSON.stringify({ action: "answer", shlok: "2.47", explanation, step }), ["2.47"], { language, canAsk: true, canSearch: true });
  assert.ok(check("gujarati", "ફળની ચિંતા છોડો.", "આજે 20 મિનિટ વાંચો."));
  assert.ok(check("hindi", "फल की चिंता छोड़ो।", "आज 20 मिनट पढ़ो।"));
  assert.equal(check("gujarati", "તમને રસ ہو, તે કરો.", "આજે વાંચો."), null); // Urdu word
  assert.equal(check("gujarati", "Do your best.", "Study today."), null); // English answer
  assert.equal(check("gujlish", "ફળની ચિંતા છોડો.", "Aaje vancho."), null);
});

test("the full flow", async (t) => {
  let aiCalls = 0;
  let searches: string[] = [];
  const run = (messages: Parameters<typeof answer>[0], replies: (AiReply | null)[], found = [match("2.47")]) => {
    aiCalls = 0;
    searches = [];
    return answer(messages, {
      search: async (q) => { searches.push(q); return found; },
      askAi: async () => replies[aiCalls++] ?? null,
    });
  };
  const good: AiReply = { action: "answer", shlok: "2.47", explanation: "x", step: "y" };

  await t.test("unsafe message never reaches the search or the AI", async () => {
    assert.equal((await run([user("I want to die")], [good])).type, "crisis");
    assert.equal(aiCalls + searches.length, 0);
  });
  await t.test("an earlier unsafe message still counts", async () => {
    const r = await run([user("mar jau kya"), { role: "assistant", text: "?" }, user("kuch nahi")], [good]);
    assert.equal(r.type, "crisis");
  });
  await t.test("the shown shlok comes from our data", async () => {
    const r = await run([user("exam fear")], [good]);
    assert.ok(r.type === "shlok" && r.verse === verses.find((v) => v.id === "2.47") && r.step === "y");
    assert.equal(aiCalls, 1);
  });
  await t.test("searches again at most once", async () => {
    await run([user("kuch")], [{ action: "search", query: "my worry" }, good]);
    assert.deepEqual([aiCalls, searches[1]], [2, "my worry"]);
  });
  await t.test("without AI it shows a sure match and admits a weak one", async () => {
    const sure = await run([user("exam fear")], [null]);
    assert.ok(sure.type === "shlok" && sure.explanation === undefined);
    assert.equal((await run([user("pizza")], [null], [match("2.47", 0.5)])).type, "none");
  });
  await t.test("the AI safety check also leads to helplines", async () => {
    assert.equal((await run([user("I gave away all my things, goodbye")], [{ action: "crisis", kind: "self_harm" }])).type, "crisis");
  });
  await t.test("no fifth follow-up question", async () => {
    let allowed: boolean | undefined;
    const four = Array.from({ length: 9 }, (_, i) => (i % 2 ? { role: "assistant" as const, text: "?" } : user("hmm")));
    await answer(four, { search: async () => [match("2.47")], askAi: async (_m, _f, o) => { allowed = o.canAsk; return good; } });
    assert.equal(allowed, false);
  });
});
