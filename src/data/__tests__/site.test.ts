// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { site } from '../site';

const publicFile = (path: string) =>
  readFileSync(fileURLToPath(new URL(`../../../public${path}`, import.meta.url)));

/** Pixel size from a PNG's IHDR chunk. */
function pngSize(path: string): string {
  const file = publicFile(path);
  expect(file.toString('latin1', 1, 4)).toBe('PNG');
  return `${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`;
}

describe('site copy', () => {
  it('fits a search snippet', () => {
    expect(site.description.length).toBeLessThanOrEqual(160);
  });

  it('never hard-codes how many projects there are', () => {
    const count =
      /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(\w+\s+)?(tools|projects|apps)\b/i;
    expect(`${site.description} ${site.intro.subline}`).not.toMatch(count);
  });
});

describe('site images', () => {
  it('declares the real size of the social card', () => {
    const { src, width, height } = site.socialImage;
    expect(pngSize(src)).toBe(`${width}x${height}`);
  });

  it('ships every icon the manifest and the head point at', () => {
    const manifest = JSON.parse(publicFile('/manifest.json').toString('utf8')) as {
      icons: { src: string; sizes: string }[];
    };
    expect(manifest.icons.map(({ sizes }) => sizes)).toEqual(['192x192', '512x512']);
    for (const icon of manifest.icons) expect(pngSize(icon.src)).toBe(icon.sizes);
    expect(pngSize('/apple-touch-icon.png')).toBe('180x180');
  });
});
