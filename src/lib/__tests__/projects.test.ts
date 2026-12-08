// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';
import {
  STATUS_PRIORITY,
  domainFromUrl,
  formatCatalogueNumber,
  formatPlateNumber,
  getPrimaryAction,
  hasIndexOfWorks,
  partitionProjects,
  sortProjects,
  storyHref,
  themeToCssVars,
  type ProjectEntry,
} from '../projects';
import { projectSchema, type ProjectData } from '../schema';

const CONTENT_DIR = fileURLToPath(new URL('../../content/projects/', import.meta.url));

const baseData: ProjectData = {
  title: 'Example',
  oneLiner: 'An example project.',
  status: 'live',
  tier: 'standard',
  year: 2024,
  role: 'Builder',
  stack: ['TypeScript'],
  metrics: [],
  order: 10,
  theme: {
    scheme: 'light',
    bg: '#FFFFFF',
    surface: '#F5F5F5',
    fg: '#111111',
    muted: '#555555',
    accent: '#1D3BB3',
    accentFg: '#FFFFFF',
    border: '#DDDDDD',
    texture: 'none',
  },
};

function makeProject(id: string, overrides: Partial<ProjectData> = {}): ProjectEntry {
  return { id, data: { ...baseData, title: id, ...overrides } };
}

function readFrontmatter(file: string): unknown {
  const source = readFileSync(join(CONTENT_DIR, file), 'utf8');
  const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(source);
  if (!match?.[1]) throw new Error(`${file} has no frontmatter block`);
  return parseYaml(match[1]);
}

describe('STATUS_PRIORITY', () => {
  it('ranks live work first and archive last', () => {
    expect(STATUS_PRIORITY).toEqual({ live: 0, beta: 1, 'in-progress': 2, archive: 3 });
  });
});

describe('sortProjects', () => {
  it('orders by status, then order, then newest year, then title', () => {
    const projects = [
      makeProject('archived', { status: 'archive', order: 0 }),
      makeProject('beta', { status: 'beta', order: 0 }),
      makeProject('live-b', { order: 2 }),
      makeProject('live-a', { order: 1 }),
      makeProject('live-old', { order: 3, year: 2020 }),
      makeProject('live-new', { order: 3, year: 2025 }),
      makeProject('wip', { status: 'in-progress', order: 0 }),
    ];

    expect(sortProjects(projects).map((p) => p.id)).toEqual([
      'live-a',
      'live-b',
      'live-new',
      'live-old',
      'beta',
      'wip',
      'archived',
    ]);
  });

  it('falls back to title and never mutates its input', () => {
    const projects = [makeProject('Zeta'), makeProject('Alpha')];
    const snapshot = [...projects];

    expect(sortProjects(projects).map((p) => p.id)).toEqual(['Alpha', 'Zeta']);
    expect(projects).toEqual(snapshot);
  });
});

describe('partitionProjects', () => {
  it('splits by tier while keeping every bucket sorted', () => {
    const projects = [
      makeProject('cat', { tier: 'catalogue', order: 1 }),
      makeProject('flag-2', { tier: 'flagship', order: 2 }),
      makeProject('std', { tier: 'standard' }),
      makeProject('flag-1', { tier: 'flagship', order: 1 }),
    ];

    const { flagships, standard, catalogue, allSorted } = partitionProjects(projects);

    expect(flagships.map((p) => p.id)).toEqual(['flag-1', 'flag-2']);
    expect(standard.map((p) => p.id)).toEqual(['std']);
    expect(catalogue.map((p) => p.id)).toEqual(['cat']);
    expect(allSorted).toHaveLength(projects.length);
  });

  it('handles an empty collection', () => {
    expect(partitionProjects([])).toEqual({
      flagships: [],
      standard: [],
      catalogue: [],
      allSorted: [],
    });
  });
});

describe('hasIndexOfWorks', () => {
  it('hides the index while only flagships exist, so it never repeats the plates', () => {
    const flagshipsOnly = partitionProjects([
      makeProject('a', { tier: 'flagship' }),
      makeProject('b', { tier: 'flagship' }),
    ]);
    expect(hasIndexOfWorks(flagshipsOnly)).toBe(false);
  });

  it('shows the index as soon as there is standard or catalogue work', () => {
    expect(
      hasIndexOfWorks(
        partitionProjects([makeProject('a', { tier: 'flagship' }), makeProject('s')]),
      ),
    ).toBe(true);
    expect(hasIndexOfWorks(partitionProjects([makeProject('c', { tier: 'catalogue' })]))).toBe(
      true,
    );
  });
});

describe('getPrimaryAction', () => {
  it('links live products to their real domain in a new tab', () => {
    const project = makeProject('rhyzlo', { url: 'https://rhyzlo.com', domainLabel: 'rhyzlo.com' });
    expect(getPrimaryAction(project)).toEqual({
      label: 'Visit rhyzlo.com',
      href: 'https://rhyzlo.com',
      external: true,
    });
  });

  it('derives a clean domain when no label is given', () => {
    const project = makeProject('x', { url: 'https://www.example.com/' });
    expect(getPrimaryAction(project).label).toBe('Visit example.com');
  });

  it('phrases the action by status', () => {
    const url = 'https://example.com';
    expect(getPrimaryAction(makeProject('b', { status: 'beta', url })).label).toBe(
      'Try the beta at example.com',
    );
    expect(getPrimaryAction(makeProject('w', { status: 'in-progress', url })).label).toBe(
      'Preview example.com',
    );
    expect(getPrimaryAction(makeProject('a', { status: 'archive', url })).label).toBe(
      'View example.com',
    );
  });

  it('falls back to the source code when there is no product URL', () => {
    const project = makeProject('lib', { repoUrl: 'https://github.com/example/lib' });
    expect(getPrimaryAction(project)).toEqual({
      label: 'View the source',
      href: 'https://github.com/example/lib',
      external: true,
    });
  });

  it('falls back to the case study, never a dead link', () => {
    const project = makeProject('quiet');
    const action = getPrimaryAction(project);
    expect(action).toEqual({
      label: 'Read the quiet story',
      href: '/projects/quiet/',
      external: false,
    });
    expect(action.href).toBe(storyHref(project));
  });
});

describe('formatting helpers', () => {
  it('formats museum catalogue numbers from a zero-based index', () => {
    expect(formatCatalogueNumber(0)).toBe('No. 001');
    expect(formatCatalogueNumber(1)).toBe('No. 002');
    expect(formatCatalogueNumber(41)).toBe('No. 042');
    expect(formatCatalogueNumber(999)).toBe('No. 1000');
  });

  it('rejects invalid catalogue indices', () => {
    expect(() => formatCatalogueNumber(-1)).toThrow(RangeError);
    expect(() => formatCatalogueNumber(1.5)).toThrow(RangeError);
  });

  it('formats plate numbers and domains', () => {
    expect(formatPlateNumber(0)).toBe('01');
    expect(domainFromUrl('https://tascasguide.github.io/')).toBe('tascasguide.github.io');
    expect(domainFromUrl('https://example.com/app/')).toBe('example.com/app');
  });

  it('maps a theme onto scoped CSS variables', () => {
    expect(themeToCssVars(baseData.theme)).toEqual({
      '--p-bg': '#FFFFFF',
      '--p-surface': '#F5F5F5',
      '--p-fg': '#111111',
      '--p-muted': '#555555',
      '--p-accent': '#1D3BB3',
      '--p-accent-fg': '#FFFFFF',
      '--p-border': '#DDDDDD',
    });
  });
});

describe('projectSchema', () => {
  it('rejects malformed data', () => {
    const invalid = [
      { ...baseData, status: 'shipped' },
      { ...baseData, url: 'http://insecure.example.com' },
      { ...baseData, stack: [] },
      { ...baseData, stack: Array.from({ length: 9 }, (_, i) => `t${i}`) },
      { ...baseData, metrics: Array.from({ length: 4 }, () => ({ label: 'a', value: '1' })) },
      { ...baseData, tagline: 'x'.repeat(49) },
      { ...baseData, theme: { ...baseData.theme, accent: 'blue' } },
      { ...baseData, domainLabel: 'orphan.com' },
      { ...baseData, unknownField: true },
    ];
    for (const candidate of invalid) {
      expect(projectSchema.safeParse(candidate).success).toBe(false);
    }
  });

  it('defaults metrics to an empty list', () => {
    const { metrics: _metrics, ...withoutMetrics } = baseData;
    expect(projectSchema.parse(withoutMetrics).metrics).toEqual([]);
  });
});

describe('content: projects/*.mdx frontmatter', () => {
  const files = readdirSync(CONTENT_DIR).filter((file) => file.endsWith('.mdx'));

  it('contains the flagship projects', () => {
    expect(files.sort()).toEqual(expect.arrayContaining(['rhyzlo.mdx', 'tascasguide.mdx']));
  });

  it.each(files)('%s satisfies the project schema', (file) => {
    const result = projectSchema.safeParse(readFrontmatter(file));
    expect(result.error?.issues ?? []).toEqual([]);
    expect(result.success).toBe(true);
  });

  it('keeps Rhyzlo and TascasGuide wired to their live domains and models', () => {
    const rhyzlo = projectSchema.parse(readFrontmatter('rhyzlo.mdx'));
    const tascas = projectSchema.parse(readFrontmatter('tascasguide.mdx'));

    expect(getPrimaryAction({ id: 'rhyzlo', data: rhyzlo }).label).toBe('Visit rhyzlo.com');
    expect(getPrimaryAction({ id: 'tascasguide', data: tascas }).label).toBe(
      'Visit tascasguide.github.io',
    );
    expect([rhyzlo.modelId, tascas.modelId]).toEqual(['rhyzlo', 'tascasguide']);
    expect([rhyzlo.theme.texture, tascas.theme.texture]).toEqual(['grid', 'azulejo']);
  });

  it('backs both flagships with three real numeric metrics and a launch-rail tagline', () => {
    const rhyzlo = projectSchema.parse(readFrontmatter('rhyzlo.mdx'));
    const tascas = projectSchema.parse(readFrontmatter('tascasguide.mdx'));

    expect(rhyzlo.metrics).toEqual([
      { value: '< 2s', label: 'Token check' },
      { value: '20+', label: 'On-chain signals' },
      { value: '4', label: 'XRPL wallets' },
    ]);
    expect(tascas.metrics).toEqual([
      { value: '222', label: 'Verified tascas' },
      { value: '135', label: 'Towns & cities' },
      { value: '12', label: 'Road routes' },
    ]);
    for (const metric of [...rhyzlo.metrics, ...tascas.metrics]) {
      expect(metric.value).toMatch(/\d/);
    }
    expect([rhyzlo.tagline, tascas.tagline]).toEqual([
      'XRPL token risk engine',
      '222 Northern Portugal tascas',
    ]);
    expect(rhyzlo.oneLiner).toBe(
      'Check any XRP Ledger token for risk in under two seconds—free, non-custodial, no account needed.',
    );
  });

  it('keeps catalogue order values unique', () => {
    const orders = files.map((file) => projectSchema.parse(readFrontmatter(file)).order);
    expect(new Set(orders).size).toBe(orders.length);
  });
});
