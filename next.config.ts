import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  output: process.env.AWS_LEARNING_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
