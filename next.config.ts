import type { NextConfig } from "next";
import { assertLaunchPolicy } from "./src/config/launch-guard";

assertLaunchPolicy();

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    inlineCss: true,
  },
  turbopack: {
    resolveAlias: {
      "../build/polyfills/polyfill-module": "./src/lib/shims/empty-module.ts",
      "next/dist/build/polyfills/polyfill-module": "./src/lib/shims/empty-module.ts",
    },
  },
};

export default nextConfig;
