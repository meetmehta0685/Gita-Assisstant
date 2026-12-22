// Runs BEFORE the search and before any AI. If a message sounds unsafe we show helplines,
// never a shlok. It is a plain word check so it still works when the AI is down.
// The AI prompt has a second check for wording this list misses. Neither is perfect,
// so the page also always shows a helpline link.
export type Danger = "self_harm" | "abuse";

const SELF_HARM = [
  // English
  /suicid/i,
  /\b(kill|hang|hurt|harm|cut|cutting|killing|hurting|harming)\s+my\s*self\b/i,
  /\bself[\s-]?harm/i,
  /\b(end|ending|take|taking)\s+(it all|my\s+(own\s+)?life)\b/i,
  /\b(want|wanna|wish|going|ready|rather|better)\s+(to\s+)?(die|be dead|dead|off dead)\b/i,
  /\bwish i (was|were) (dead|never born)\b/i,
  /\b(don'?t|do not|dont|no longer|can'?t|cannot|cant)\s+(want to|wanna|wish to)?\s*(live|be alive|exist|wake up|go on living)\b(?!\s+(in|with|at|here|near|without))/i,
  /\b(no|any) (reason|point) (to|in|for) (live|living|being alive)\b/i,
  /\bbetter off without me\b/i,
  // Hindi
  /आत्महत्या|आत्मघात|ख़?ुदकुशी|खुदख़?ुशी/,
  /(मर|मरना|मर जाना)\s*(जाना\s*)?(चाहता|चाहती|चाहूँ|है मुझे)/,
  /मर (जाऊँ|जाऊं|जाऊ)/,
  /(जीना|जीने)\s*(का\s*)?(मन\s*)?(नहीं|नही)/,
  /(जान|प्राण)\s*(दे दूँ|दे दूं|देना चाह|देने का)/,
  /(अपनी|खुद की)\s*(ज़िंदगी|जिंदगी|जान|जीवन)\s*(को\s*)?(खत्म|ख़त्म|लेना|ले लूँ|ले लूं|समाप्त)/,
  // Hinglish
  /\b(khud\s?kh?us?hi|aatma?\s?hatt?ya|atma\s?hatt?ya)\b/i,
  /\bmar(na)?\s*(jaana|jana)?\s*(chah?ta|chah?ti|chahu|hai mujhe)/i,
  /\bmar\s*ja(u|un|oon|aun|aau)\b/i,
  /\b(jeena|jina|jeene|jine)\s*(ka\s*)?(mann?\s*)?(nahi|nahin|nhi)\b/i,
  /\bjaan\s*(de\s*d(u|un|oon)|dena|lena|le\s*l(u|un|oon))\b/i,
  /\b(zindagi|jindagi|life)\s*(ko\s*)?(khatam|khatm|end)\b/i,
  // Gujarati
  /આત્મહત્યા|આપઘાત|આત્મઘાત/,
  /મરી\s*જ(વું|ઉં|વાનું|વા)/,
  /મરવું\s*છે|મરવાનું મન|મરવા માંગ/,
  /જીવવું\s*(જ\s*)?નથી|જીવવાનું?\s*મન\s*નથી|જીવવા (નથી )?માંગતો? નથી/,
  /(જીવન|જિંદગી|જીવ)\s*(ને\s*)?(ટૂંકાવ|ખતમ|પૂરું|આપી દ)/,
  // Gujlish
  /\ba?apg?h?a?a?t\s*(kar|kari|karvo)/i,
  /\b(aapghat|apghat|aapghaat|apghaat)\b/i,
  /\bmari\s*ja(vu|vanu|u|av)\b/i,
  /\bmarvu\s*ch?he?\b|\bmarva\s*(nu man|mang)/i,
  /\bjiv+(u|va\s*nu\s*man)\s*(j\s*)?nathi\b/i,
];

const ABUSE = [
  /\b(hits?|beats?|beating|hitting|slaps?|rapes?|raped|molest\w*|threatens?|chok\w+|abus(es|ing|ed))\s+me\b/i,
  /\b(sexual(ly)?|physical(ly)?|domestic)\s+(abuse|assault|violence|abused|assaulted)/i,
  /\b(being|been|was|am|got)\s+(raped|molested|beaten|abused|sexually harassed)\b/i,
  /मुझे\s*(रोज़?\s*|बहुत\s*)?(मारता|मारती|मारते|पीटता|पीटती|पीटते)|मारता[\s-]*पीटता|बलात्कार|घरेलू हिंसा|यौन (शोषण|उत्पीड़न)/,
  /\b(mujhe|mujhko)\s*(roz\s*|bahut\s*)?(maarta|maarti|maarte|marta|marti|marte|peetta|pitta|peette|pitte)\s+(hai|hain|he)\b|\bmaar\s?peet|\bbalatkar|\brape\b/i,
  /મને\s*(રોજ\s*|બહુ\s*)?(મારે છે|મારતો|મારતી|મારે)|બળાત્કાર|ઘરેલુ હિંસા|જાતીય (શોષણ|સતામણી)|મારઝૂડ/,
  /\bmane\s*(roj\s*|bahu\s*)?(mare|maare)\s*(chh?e)\b|\bmaar\s?zud|\bmarzud/i,
];

export function checkSafety(messages: string[]): Danger | null {
  if (messages.some((m) => SELF_HARM.some((p) => p.test(m)))) return "self_harm";
  if (messages.some((m) => ABUSE.some((p) => p.test(m)))) return "abuse";
  return null;
}
