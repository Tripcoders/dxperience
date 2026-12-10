import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  /* Images render FIRST: every media file in the case studies is
   * already an optimized webp/jpeg sized for its slot — serving them
   * directly (no on-demand optimizer) means zero processing latency:
   * the browser gets bytes on the first request, every time. */
  images: {
    unoptimized: true,
  },
  // Media must always be current — no stale copies after edits.
  async headers() {
    return [
      {
        source: "/media/:path*",
        headers: [
          { key: "Cache-Control", value: "no-cache, must-revalidate" },
        ],
      },
    ];
  },
  // Hide the floating dev-tools badge — it overlaps the fixed UI chrome
  devIndicators: false,
  // The sandbox preview reaches the dev server through the Caddy gateway on
  // port 81 (and direct loopback), so allow those dev origins explicitly.
  // The chat preview panes live on *.space-z.ai.
  allowedDevOrigins: [
    "127.0.0.1",
    "localhost",
    "*.z.ai",
    "*.zai.dev",
    "*.space-z.ai",
  ],
};

export default nextConfig;
