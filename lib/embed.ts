// Turns text into an "embedding": a list of 768 numbers that captures its meaning.
// The model runs inside our own code, so it is free and has no daily limit.
import type { FeatureExtractionPipeline } from "@huggingface/transformers";

// Downloaded once (about 200 MB), then reused. On Vercel only /tmp can be written to, and
// the model is too big to ship with the app, so each new server downloads it when it starts.
const cacheDir = process.env.VERCEL ? "/tmp/models" : ".cache/models";

let model: Promise<FeatureExtractionPipeline> | undefined;

// Loaded only when needed. If this library ever breaks, helplines must still work.
async function loadModel() {
  const { env, pipeline } = await import("@huggingface/transformers");
  env.cacheDir = cacheDir;
  const start = Date.now();
  const loaded = await pipeline("feature-extraction", "onnx-community/embeddinggemma-300m-ONNX", { dtype: "q4" });
  console.log(`Embedding model ready in ${Date.now() - start} ms`);
  return loaded;
}

function getModel() {
  model ??= loadModel();
  model.catch(() => { model = undefined; }); // allow a retry if the download fails
  return model;
}

// EmbeddingGemma was trained with these prefixes. It works worse without them.
const PREFIX = { question: "task: search result | query: ", passage: "title: none | text: " };

export async function embed(texts: string[], kind: keyof typeof PREFIX): Promise<number[][]> {
  const extract = await getModel();
  const vectors: number[][] = [];
  for (let i = 0; i < texts.length; i += 16) {
    const batch = texts.slice(i, i + 16).map((t) => PREFIX[kind] + t);
    vectors.push(...((await extract(batch, { pooling: "mean", normalize: true })).tolist() as number[][]));
  }
  return vectors;
}
