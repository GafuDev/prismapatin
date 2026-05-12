/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
  transpilePackages: ["@repo/auth", "@repo/db", "@repo/logger", "@repo/types"]
};

export default nextConfig;
