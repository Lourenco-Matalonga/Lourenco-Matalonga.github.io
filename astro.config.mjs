// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://lourenco-matalonga.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [mdx(), react(), sitemap()],
  // No raster images are processed at build time; avoid the native `sharp` dependency.
  image: { service: passthroughImageService() },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
  },
});
