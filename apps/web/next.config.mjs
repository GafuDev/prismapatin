/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false
  },
  transpilePackages: ["@repo/auth", "@repo/db", "@repo/logger", "@repo/types"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384]
  },
  experimental: {
    // Optimizacion de fuentes inline en produccion (reduce LCP)
    optimizeCss: true
  }
};

export default nextConfig;
