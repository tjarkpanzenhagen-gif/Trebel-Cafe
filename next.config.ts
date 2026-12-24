import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // After six hours without a visit a page is rendered anew instead of served old once more.
  expireTime: 21600,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/Fotogalerie", destination: "/galerie", permanent: true },
      { source: "/Unsere-Leistungen", destination: "/ueber-uns", permanent: true },
      { source: "/Das-TrebelCafe", destination: "/ueber-uns", permanent: true },
      { source: "/Home", destination: "/", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560, 3200],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "dastrebelcafetribsees.de",
      },
    ],
  },
};

export default nextConfig;
