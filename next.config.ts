import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Fully static export → deployed to Netlify's CDN.
 * Server-side bits (private galleries, stats) live in /netlify/functions.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // Images are pre-optimised by scripts/optimize-images.mjs (<Picture/>).
  images: { unoptimized: true },
  // Not supported with output: "export" (see Next docs: Static Exports).
  cacheComponents: false,
  partialPrefetching: false,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
