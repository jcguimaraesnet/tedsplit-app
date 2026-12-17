import type { NextConfig } from "next";

// Cache Components fica desligado enquanto os dados vêm de um armazenamento em
// memória (protótipo). Reavaliar quando o banco entrar.
const nextConfig: NextConfig = {
  output: "standalone",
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
