import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The API reads these files while running, so include them when deploying.
  outputFileTracingIncludes: { "/api/ask": ["./data/verses.json", "./data/notes.txt", "./data/index.bin"] },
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
