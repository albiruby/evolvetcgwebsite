import type { NextConfig } from 'next';

// Bahasa Inggris tampil tanpa awalan (/events), bahasa Indonesia di bawah /id (/id/events).
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75], minimumCacheTTL: 2678400 },
  turbopack: { root: __dirname },
  redirects: async () => [{ source: '/en/:path*', destination: '/:path*', permanent: true }],
  rewrites: async () => [
    { source: '/', destination: '/en' },
    { source: '/:path((?!id$|id/|en$|en/|_next/|img/|robots|sitemap).*)', destination: '/en/:path' },
  ],
};

export default config;
