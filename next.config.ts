import type { NextConfig } from "next";
import { expoWebPlayerUrl } from "./lib/playground/expo-web-player";

const expoPlayer = expoWebPlayerUrl()
const expoPlayerSource = expoPlayer ? ` ${new URL(expoPlayer).origin}` : ''

const nextConfig: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  experimental: { cpus: 2 },
  output: 'standalone',

  images: {
    formats: ["image/webp", "image/avif"],
    remotePatterns: [
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
      { protocol: 'https', hostname: 'images.unsplash.com' }
    ],
    minimumCacheTTL: 31536000,
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
      {
        source: "/playground/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-src 'self' https://snack.expo.dev https://snack-runtime.eascdn.net${expoPlayerSource} https://dartpad.dev ${new URL(process.env.NEXT_PUBLIC_PLAYGROUND_PREVIEW_ORIGIN || 'http://localhost:4001').origin}; object-src 'none'; base-uri 'self';`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
