import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { createProjectSchema } from './lib/schema';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) => createProjectSchema(image()),
});

export const collections = { projects };
