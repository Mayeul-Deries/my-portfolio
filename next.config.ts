import type { NextConfig } from "next";

// French lives at "/" (best URL for ranking on the name), English at "/en".
const nextConfig: NextConfig = {
  // Image uploads (4 MB max) go through Server Actions.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // CI runs typegen without Supabase env: no URL means no remote images instead of a crash.
  images: {
    remotePatterns: process.env.SUPABASE_URL ? [new URL(`${process.env.SUPABASE_URL}/storage/v1/object/public/**`)] : [],
  },
  // No strict CSP: the inline JSON-LD and ThemeScript would need nonces, i.e. dynamic rendering (see docs/decisions.md).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [{ source: "/fr", destination: "/", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/", destination: "/fr" }];
  },
};

export default nextConfig;
