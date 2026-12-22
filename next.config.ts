import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    // Older launchers still open the former project download in a browser.
    return [
      { source: "/launcher/raidup/RAIDUP-UE5.zip", destination: "/launcher", permanent: false },
    ];
  },
  async rewrites() {
    return [
      { source: "/launcher", destination: "/launcher/index.html" },
      { source: "/plan", destination: "/plan/index.html" },
    ];
  },
};

export default nextConfig;
