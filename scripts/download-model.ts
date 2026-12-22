// Runs before every build, so the embedding model is on disk and ships with the app.
import { embed } from "../lib/embed.ts";

const [vector] = await embed(["test"], "question");
console.log(`Embedding model is ready (${vector.length} numbers per text)`);
