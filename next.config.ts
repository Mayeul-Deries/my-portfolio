import type { NextConfig } from "next";

// French lives at "/" (best URL for ranking on the name), English at "/en".
const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: "/fr", destination: "/", permanent: true }];
  },
  async rewrites() {
    return [{ source: "/", destination: "/fr" }];
  },
};

export default nextConfig;
