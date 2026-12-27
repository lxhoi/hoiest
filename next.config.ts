import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const forever = [{key: 'Cache-Control', value: 'public, max-age=31536000, immutable'}];

const nextConfig: NextConfig = {
  // These URLs carry a hash of the file, so a replaced file gets a new URL. See scripts/media.mjs.
  headers: async () => [
    {source: '/_media/:path*', headers: forever},
    {source: '/projects/:path*', has: [{type: 'query', key: 'v'}], headers: forever},
  ],
};

export default withNextIntl(nextConfig);
