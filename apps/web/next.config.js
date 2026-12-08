const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

/** @returns {import('next').NextConfig} */
module.exports = (phase) => {
  const basePath = phase === PHASE_DEVELOPMENT_SERVER ? '' : '/zero-noise-frontend';

  return {
    output: 'export',
    transpilePackages: ['@zero-noise/api', '@zero-noise/auth', '@zero-noise/core', '@zero-noise/config', '@zero-noise/theme'],
    trailingSlash: true,

    images: {
      unoptimized: true,
    },

    basePath,
    assetPrefix: basePath,
    env: { NEXT_PUBLIC_SITE_BASE_PATH: basePath },
  };
};
