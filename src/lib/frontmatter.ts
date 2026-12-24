import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse as parseYaml } from 'yaml';

export interface ProjectFile {
  /** Collection id: the file name without its extension. */
  id: string;
  frontmatter: unknown;
}

/**
 * Raw frontmatter of every project, for code that runs outside Astro's content layer: the
 * sitemap config and the unit tests. Pages use `getCollection('projects')` instead.
 */
export function readProjectFiles(dir: string): ProjectFile[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith('.mdx'))
    .sort()
    .map((file) => {
      const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, file), 'utf8'));
      if (!match?.[1]) throw new Error(`${file} has no frontmatter block`);
      return { id: file.replace(/\.mdx$/, ''), frontmatter: parseYaml(match[1]) as unknown };
    });
}
