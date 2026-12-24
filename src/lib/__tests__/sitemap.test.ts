// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { lastmodByPath } from '../sitemap';

describe('lastmodByPath', () => {
  it('dates each story page by its own project and the home page by the newest one', () => {
    const dates = lastmodByPath([
      { id: 'middle', updated: '2026-12-08' },
      { id: 'newest', updated: '2026-12-24' },
      { id: 'oldest', updated: '2025-01-31' },
    ]);
    expect(Object.fromEntries(dates)).toEqual({
      '/': '2026-12-24',
      '/projects/middle/': '2026-12-08',
      '/projects/newest/': '2026-12-24',
      '/projects/oldest/': '2025-01-31',
    });
  });

  it('claims nothing when there are no projects', () => {
    expect(lastmodByPath([]).size).toBe(0);
  });
});
