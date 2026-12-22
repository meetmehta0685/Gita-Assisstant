import { isRomanised } from "./glossary.ts";

export type Language = "english" | "hindi" | "hinglish" | "gujarati" | "gujlish";

const GUJLISH = /\b(chhe|che|chu|chhu|chho|nathi|mane|maru|mara|mari|ane|hu|shu|kem|thay|karvu|karvi|javu|mate|pan|ghanu|nu|ni)\b/gi;
// These words exist only in Gujarati, so a single one is enough.
const ONLY_GUJLISH = /\b(chhe|che|chu|chhu|chho|nathi)\b/i;
const HINGLISH = /\b(hai|hain|hoon|hun|ho|nahi|nahin|mujhe|mujhko|mera|mere|meri|main|maine|kya|kaise|raha|rahi|rahe|aur|se|ka|ki|ke|ko|kar|karta|karti|bahut|lu|lun)\b/gi;

export function detectLanguage(text: string): Language {
  const count = (pattern: RegExp) => text.match(pattern)?.length ?? 0;
  const gujaratiLetters = count(/\p{Script=Gujarati}/gu);
  const hindiLetters = count(/\p{Script=Devanagari}/gu);
  if (gujaratiLetters || hindiLetters) return gujaratiLetters > hindiLetters ? "gujarati" : "hindi";
  if (!isRomanised(text)) return "english";
  if (ONLY_GUJLISH.test(text)) return "gujlish";
  const gujlish = count(GUJLISH);
  const hinglish = count(HINGLISH);
  if (gujlish + hinglish < 2 && text.split(/\s+/).length > 5) return "english"; // one stray word
  return gujlish > hinglish ? "gujlish" : "hinglish";
}
