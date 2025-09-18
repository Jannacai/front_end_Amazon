/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cấu hình webpack nếu cần
  webpack: (config, { isServer }) => {
    // Cấu hình webpack nếu cần thiết
    return config;
  },

  // Cấu hình images
  images: {
    domains: ['localhost'],
    unoptimized: true
  },

  // Cấu hình TypeScript
  typescript: {
    // Bỏ qua lỗi TypeScript trong quá trình build
    ignoreBuildErrors: true,
  },

  // Cấu hình ESLint
  eslint: {
    // Bỏ qua lỗi ESLint trong quá trình build
    ignoreDuringBuilds: true,
  },

  // Cấu hình output
  output: 'standalone',

  // Cấu hình trailing slash
  trailingSlash: false,

  // Cấu hình powered by header
  poweredByHeader: false,
}

module.exports = nextConfig
