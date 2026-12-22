# Gita Assistant

Write a worry in English, Hindi, Hinglish, Gujarati or Gujlish. The app finds a fitting shlok from the Bhagavad Gita, explains it for your situation, and suggests one small step.

## Run it

```
npm install
cp .env.example .env.local   # then paste a free OpenRouter key into it
npm run dev
```

The first question downloads the embedding model (about 200 MB) once, into `models/`. Without a key the app still finds shloks, but without the explanation.

## How it works

1. **Safety** (`lib/safety.ts`): unsafe messages get helplines straight away. No search, no AI.
2. **Search** (`lib/search.ts`): the message becomes a list of numbers (an embedding) and is compared with all 701 verses. The model runs in our own code.
3. **AI** (`lib/ai.ts`): a free model gets the 8 best shloks, picks one by id and explains it. If none fits, it can ask for one more search or ask a follow-up question (at most 4).
4. **Check** (`lib/ai.ts`, `lib/answer.ts`): the id must be one we offered, and text that mentions another verse is rejected. The shlok on screen always comes from `data/verses.json`.

## Search results

A fitting shlok is in the top 5, without any AI help:

| Questions | Result |
|---|---|
| 50 main questions (used while building) | 49 |
| 25 held-out questions (seen while building) | 23 |
| 25 fresh questions (written after tuning, scored once) | 16 |

The last row is the honest one. English and Hindi got 10 of 10, Gujarati 4 of 5, Hinglish and Gujlish 1 of 5 each. That is why the AI may restate the worry in English and search again.

The questions, the list of fitting verses and the search notes were drafted by AI and still need a human review.

## Known limits

- Free models are often overloaded. The app tries three in turn, and Gujarati or Gujlish explanations are weaker when only the last one answers.
- When no AI is available, a shlok is shown only if the search is very sure (59 of 64 fitted on our 100 questions).
- The safety check cannot catch every message, so a helpline link is always on the page.

## Deploying

Live at https://gita-assistant.vercel.app. Every push to `main` deploys it. The build downloads the embedding model and ships it with the app, which needs Vercel's large functions (beta, on by default for new projects). Set `OPENROUTER_API_KEY` in the Vercel project settings.

## Commands

| Command | What it does |
|---|---|
| `npm run try -- "question"` | Asks real questions from the terminal (uses free requests) |
| `npm test` | Checks safety, language, and the rule against invented shloks |
| `npm run test:search` | Measures the search |
| `npm run build:data` | Rebuilds and checks `data/verses.json` from `data/raw` |
| `npm run build:index` | Rebuilds the embeddings after changing verses or notes |

## Data

Gita text: [gita/gita](https://github.com/gita/gita). Translations by Swami Sivananda (English) and Swami Tejomayananda (Hindi; 18.33 by Swami Ramsukhdas). Check the rights to the translations before a public launch.
