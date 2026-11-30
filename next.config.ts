import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.NUO_DREAM_STANDALONE === "1" ? { output: "standalone" } : {})
};

export default nextConfig;
