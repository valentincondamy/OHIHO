import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  async rewrites() {
    return [
      { source: "/launcher", destination: "/launcher/index.html" },
      { source: "/plan", destination: "/plan/index.html" },
    ];
  },
};

export default nextConfig;
