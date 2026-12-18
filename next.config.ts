import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.AWS_LEARNING_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
