import type { NextConfig } from "next";

const rawBasePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/+$/, "");
const basePath = rawBasePath && rawBasePath !== "/"
  ? rawBasePath.startsWith("/")
    ? rawBasePath
    : `/${rawBasePath}`
  : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath
    ? {
        basePath,
        assetPrefix: basePath,
      }
    : {}),
  transpilePackages: ["@divitech/numerology", "@divitech/data"],
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_JSDELIVR_BASE: process.env.NEXT_PUBLIC_JSDELIVR_BASE ?? "",
    NEXT_PUBLIC_GEMINI_PROXY_URL: process.env.NEXT_PUBLIC_GEMINI_PROXY_URL ?? "",
  },
};

export default nextConfig;
