import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [{
      source: "/launcher/launcher.txt",
      headers: [{ key: "Cache-Control", value: "no-store" }],
    }];
  },
  async redirects() {
    // Older launchers still open the former project download in a browser.
    return [
      { source: "/launcher/fracas.html", destination: "/launcher", permanent: false },
      { source: "/launcher/univer", destination: "/launcher", permanent: false },
      { source: "/launcher/raidup/RAIDUP-UE5.zip", destination: "/launcher", permanent: false },
    ];
  },
  async rewrites() {
    return [
      // Keep old download bookmarks working with a single executable on disk.
      ...["OHIHO.exe", "Oyo.exe", "OHIHO-2.1.2.exe", "OHIHO-2.2.0.exe", "OHIHO-2.2.1.exe"].map((file) => ({
        source: `/launcher/${file}`,
        destination: "/launcher/OHIHO-2.3.0.exe",
      })),
      { source: "/launcher", destination: "/launcher/index.html" },
      { source: "/plan", destination: "/plan/index.html" },
    ];
  },
};

export default nextConfig;
