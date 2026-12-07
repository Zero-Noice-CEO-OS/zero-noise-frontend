const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

/** @returns {import('next').NextConfig} */
module.exports = (phase) => {
  const basePath = phase === PHASE_DEVELOPMENT_SERVER ? '' : '/zero-noise-frontend';

  return {
    output: 'export',
    trailingSlash: true,

    images: {
      unoptimized: true,
    },

    basePath,
    assetPrefix: basePath,
  };
};
