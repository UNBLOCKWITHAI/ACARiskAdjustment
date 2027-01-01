import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap(entries =>
    (entries ?? []).map(({ address, family }) =>
      family === "IPv6" ? `[${address}]` : address
    )
  ),
  async rewrites() {
    return [{ source: "/favicon.ico", destination: "/icon.svg" }];
  },
  agentRules: false,
  experimental: { agentUpgrade: false },
  devIndicators: false,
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
