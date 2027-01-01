import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";
import { redirects, rewrites } from "./src/lib/routes";

// French lives at "/" (best URL for ranking on the name), English at "/en".
const nextConfig: NextConfig = {
  // Self-contained server for the Docker image.
  output: "standalone",
  // Dev only: lets a phone open the dev server through this machine's own addresses (Wi-Fi, Tailscale).
  allowedDevOrigins: Object.values(networkInterfaces()).flatMap((list) => list?.map(({ address }) => address) ?? []),
  // Image uploads (4 MB max) go through Server Actions.
  // globalNotFound: with two root layouts, only app/global-not-found.tsx can render a branded 404 for unknown URLs.
  experimental: { serverActions: { bodySizeLimit: "5mb" }, globalNotFound: true },
  // CI runs typegen without Supabase env: no URL means no remote images instead of a crash.
  images: {
    remotePatterns: process.env.SUPABASE_URL ? [new URL(`${process.env.SUPABASE_URL}/storage/v1/object/public/**`)] : [],
    // Only with a local database (preview, tests): Next refuses to fetch images from private addresses otherwise.
    dangerouslyAllowLocalIP: process.env.SUPABASE_URL?.startsWith("http://127.0.0.1:") ?? false,
  },
  // No strict CSP: the inline JSON-LD and ThemeScript would need nonces, i.e. dynamic rendering (see docs/decisions.md).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Vercel used to send it; the container does not. Browsers ignore it over plain http.
          { key: "Strict-Transport-Security", value: "max-age=63072000" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  redirects: async () => redirects(),
  rewrites: async () => rewrites(),
};

export default nextConfig;
