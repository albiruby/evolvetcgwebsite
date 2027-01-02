import type { NextConfig } from 'next';
import { dataset, projectId } from './sanity/env';

// Bahasa Inggris tampil tanpa awalan (/events), bahasa Indonesia di bawah /id (/id/events).
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  images: { formats: ['image/avif', 'image/webp'], qualities: [60, 75], minimumCacheTTL: 2678400, remotePatterns: projectId ? [{ protocol: 'https', hostname: 'cdn.sanity.io', pathname: `/images/${projectId}/${dataset}/**` }] : [] },
  turbopack: { root: __dirname },
  redirects: async () => [{ source: '/en/:path*', destination: '/:path*', permanent: true }],
  rewrites: async () => [
    { source: '/', destination: '/en' },
    { source: '/:path((?!id$|id/|en$|en/|_next/|img/|studio$|studio/|robots|sitemap).*)', destination: '/en/:path' },
  ],
};

export default config;
