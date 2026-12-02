import type { NextConfig } from "next";

// French lives at "/" (best URL for ranking on the name), English at "/en".
const nextConfig: NextConfig = {
  // Keystatic redirects localhost to 127.0.0.1 (GitHub OAuth callback); dev only, no effect in production.
  allowedDevOrigins: ["127.0.0.1"],
  // Image uploads (4 MB max) go through Server Actions.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  images: { remotePatterns: [new URL(`${process.env.SUPABASE_URL}/storage/v1/object/public/**`)] },
  async redirects() {
    return [{ source: "/fr", destination: "/", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/", destination: "/fr" }];
  },
};

export default nextConfig;
