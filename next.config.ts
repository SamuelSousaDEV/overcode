import type { NextConfig } from "next";

// STATIC_EXPORT=1 gera a pasta out/ (HTML estático). Na Vercel não precisa.
const nextConfig: NextConfig = {
  output: process.env.STATIC_EXPORT ? "export" : undefined,
  images: { unoptimized: true },
};

export default nextConfig;
