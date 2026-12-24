// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readProjectFiles } from './src/lib/frontmatter.ts';
import { projectSchema } from './src/lib/schema.ts';
import { lastmodByPath } from './src/lib/sitemap.ts';

const projectsDir = fileURLToPath(new URL('./src/content/projects/', import.meta.url));
const lastmod = lastmodByPath(
  readProjectFiles(projectsDir).map(({ id, frontmatter }) => ({
    id,
    updated: projectSchema.parse(frontmatter).updated,
  })),
);

export default defineConfig({
  site: 'https://lourenco-matalonga.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    mdx(),
    react(),
    sitemap({
      serialize(item) {
        const date = lastmod.get(new URL(item.url).pathname);
        return date ? { ...item, lastmod: date } : item;
      },
    }),
  ],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
  },
});
