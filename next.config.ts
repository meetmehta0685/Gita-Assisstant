import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The API reads these files while running, so include them when deploying.
  outputFileTracingIncludes: { "/api/ask": ["./data/verses.json", "./data/notes.txt", "./data/index.bin",
    "./models/onnx-community/embeddinggemma-300m-ONNX/**/*",
    // The library that runs the embedding model on Vercel (Linux). Next.js does not find it by itself.
    "./node_modules/onnxruntime-node/package.json",
    "./node_modules/onnxruntime-node/dist/**/*.js",
    "./node_modules/onnxruntime-common/package.json",
    "./node_modules/onnxruntime-common/dist/cjs/**/*",
    "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/libonnxruntime.so.1",
    "./node_modules/onnxruntime-node/bin/napi-v6/linux/x64/onnxruntime_binding.node"] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
