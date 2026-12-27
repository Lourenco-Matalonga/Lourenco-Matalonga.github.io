// @vitest-environment node
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readProjectFiles } from '../frontmatter';
import {
  MAX_SHORT_DOMAIN_LENGTH,
  STATUS_PRIORITY,
  domainFromUrl,
  formatCatalogueNumber,
  formatPlateNumber,
  getDomain,
  getPrimaryAction,
  getShortDomain,
  hasContributions,
  hasIndexOfWorks,
  isContribution,
  partitionProjects,
  sortProjects,
  storyHref,
  themeToCssVars,
  type ProjectEntry,
} from '../projects';
import { PROJECT_STATUSES, projectSchema, type ProjectData } from '../schema';

const CONTENT_DIR = fileURLToPath(new URL('../../content/projects/', import.meta.url));

const baseData: ProjectData = {
  title: 'Example',
  oneLiner: 'An example project.',
  status: 'live',
  tier: 'standard',
  year: 2024,
  updated: '2024-05-01',
  role: 'Builder',
  stack: ['TypeScript'],
  metrics: [],
  highlights: [],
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
    aura: '#3B6BFF',
    night: {
      bg: '#0A1030',
      surface: '#0F1842',
      fg: '#EEF1FF',
      muted: '#A9B4E0',
      accent: '#8FAAFF',
      accentSolid: '#2F5BF0',
      accentFg: '#FFFFFF',
      border: '#27336E',
    },
  },
};

/** WCAG 2.x relative-luminance contrast ratio between two `#RRGGBB` colours. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string): number => {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const [r = 0, g = 0, bl = 0] = channels.map((c) =>
      c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

function makeProject(id: string, overrides: Partial<ProjectData> = {}): ProjectEntry {
  return { id, data: { ...baseData, title: id, ...overrides } };
}

const projectFiles = readProjectFiles(CONTENT_DIR);

function readFrontmatter(file: string): unknown {
  const match = projectFiles.find(({ id }) => `${id}.mdx` === file);
  if (!match) throw new Error(`${file} is not a project`);
  return match.frontmatter;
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
  it('splits owned work by tier and separates external contributions', () => {
    const projects = [
      makeProject('cat', { tier: 'catalogue', order: 1 }),
      makeProject('flag-2', { tier: 'flagship', order: 2 }),
      makeProject('std', { tier: 'standard' }),
      makeProject('flag-1', { tier: 'flagship', order: 1 }),
      makeProject('contrib', { tier: 'catalogue', order: 3, creator: 'Ada Example' }),
    ];

    const { flagships, standard, catalogue, contributions, allSorted } =
      partitionProjects(projects);

    expect(flagships.map((p) => p.id)).toEqual(['flag-1', 'flag-2']);
    expect(standard.map((p) => p.id)).toEqual(['std']);
    expect(catalogue.map((p) => p.id)).toEqual(['cat']);
    expect(contributions.map((p) => p.id)).toEqual(['contrib']);
    expect(allSorted).toHaveLength(projects.length);
  });

  it('handles an empty collection', () => {
    expect(partitionProjects([])).toEqual({
      flagships: [],
      standard: [],
      catalogue: [],
      contributions: [],
      allSorted: [],
    });
  });
});

describe('hasIndexOfWorks and hasContributions', () => {
  it('hides the index while only flagships or contributions exist, so it never repeats the plates', () => {
    const flagship = makeProject('a', { tier: 'flagship' });
    const contribution = makeProject('c', { tier: 'catalogue', creator: 'Ada Example' });
    const flagshipsAndContrib = partitionProjects([
      flagship,
      makeProject('b', { tier: 'flagship' }),
      contribution,
    ]);
    expect(hasIndexOfWorks(flagshipsAndContrib)).toBe(false);
    expect(hasContributions(flagshipsAndContrib)).toBe(true);
    expect(isContribution(contribution)).toBe(true);
    expect(isContribution(flagship)).toBe(false);
  });

  it('shows the index as soon as there is owned standard or catalogue work', () => {
    expect(
      hasIndexOfWorks(
        partitionProjects([makeProject('a', { tier: 'flagship' }), makeProject('s')]),
      ),
    ).toBe(true);
    expect(hasIndexOfWorks(partitionProjects([makeProject('c', { tier: 'catalogue' })]))).toBe(
      true,
    );
    expect(hasContributions(partitionProjects([makeProject('a', { tier: 'flagship' })]))).toBe(
      false,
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

  it('uses a short phrase when the domain is too long for a button', () => {
    const url = 'https://lourenco-matalonga.github.io/matalonga-genealogy/';
    const labels = PROJECT_STATUSES.map(
      (status) => getPrimaryAction(makeProject('long', { status, url })).label,
    );
    expect(labels).toEqual([
      'Open the live app',
      'Try the beta',
      'Open the preview',
      'View the archived app',
    ]);
  });

  it('uses the same phrase when the label is a name rather than a domain', () => {
    const project = makeProject('named', {
      url: 'https://10-0-0-1.example.io/',
      domainLabel: 'Named',
    });
    expect(getPrimaryAction(project)).toEqual({
      label: 'Open the live app',
      href: 'https://10-0-0-1.example.io/',
      external: true,
    });
  });

  it('names a domain right up to the limit, and not one character past it', () => {
    const domain = (length: number) => `${'a'.repeat(length - 4)}.com`;
    const labelFor = (length: number) =>
      getPrimaryAction(makeProject('edge', { url: `https://${domain(length)}` })).label;
    expect(labelFor(MAX_SHORT_DOMAIN_LENGTH)).toBe(`Visit ${domain(MAX_SHORT_DOMAIN_LENGTH)}`);
    expect(labelFor(MAX_SHORT_DOMAIN_LENGTH + 1)).toBe('Open the live app');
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

describe('getDomain and getShortDomain', () => {
  it('keeps the full domain available when it is too long to be short', () => {
    const project = makeProject('long', { url: 'https://lourenco-matalonga.github.io/atlantico/' });
    expect(getDomain(project)).toBe('lourenco-matalonga.github.io/atlantico');
    expect(getShortDomain(project)).toBeNull();
  });

  it('returns null without a URL, or when the label is not a domain', () => {
    expect(getDomain(makeProject('none'))).toBeNull();
    const named = makeProject('named', { url: 'https://example.com', domainLabel: 'Remedy Atlas' });
    expect(getDomain(named)).toBeNull();
    expect(getShortDomain(named)).toBeNull();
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

  it('maps a theme onto both native and night CSS variables, plus its auras', () => {
    expect(themeToCssVars(baseData.theme)).toEqual({
      '--aura': '#3B6BFF',
      '--aura-2': '#3B6BFF',
      '--native-bg': '#FFFFFF',
      '--native-surface': '#F5F5F5',
      '--native-fg': '#111111',
      '--native-muted': '#555555',
      '--native-accent': '#1D3BB3',
      '--native-accent-fg': '#FFFFFF',
      '--native-border': '#DDDDDD',
      '--n-bg': '#0A1030',
      '--n-surface': '#0F1842',
      '--n-fg': '#EEF1FF',
      '--n-muted': '#A9B4E0',
      '--n-accent': '#8FAAFF',
      '--n-accent-solid': '#2F5BF0',
      '--n-accent-fg': '#FFFFFF',
      '--n-border': '#27336E',
    });
  });

  it('uses a second aura when one is given', () => {
    const vars = themeToCssVars({ ...baseData.theme, aura2: '#F5C518' });
    expect(vars['--aura']).toBe('#3B6BFF');
    expect(vars['--aura-2']).toBe('#F5C518');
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
      { ...baseData, highlights: ['a', 'b', 'c', 'd'] },
      { ...baseData, highlights: ['x'.repeat(27)] },
      { ...baseData, theme: { ...baseData.theme, aura: 'teal' } },
      { ...baseData, theme: { ...baseData.theme, night: { ...baseData.theme.night, bg: '#123' } } },
      { ...baseData, screenshot: { src: '/shot.webp', alt: 'x', captured: 'Dec 2026' } },
      {
        ...baseData,
        screenshot: { src: '../../assets/screenshots/shot.webp', alt: '', captured: 'Dec 2026' },
      },
      { ...baseData, updated: '24/12/2026' },
      { ...baseData, updated: '2026-13-01' },
      { ...baseData, appCategory: 'Game' },
    ];
    for (const candidate of invalid) {
      expect(projectSchema.safeParse(candidate).success).toBe(false);
    }
  });

  it('defaults metrics and highlights to empty lists', () => {
    const { metrics: _metrics, highlights: _highlights, ...bare } = baseData;
    const parsed = projectSchema.parse(bare);
    expect(parsed.metrics).toEqual([]);
    expect(parsed.highlights).toEqual([]);
  });
});

describe('content: projects/*.mdx frontmatter', () => {
  const files = projectFiles.map(({ id }) => `${id}.mdx`);

  it('contains the flagship projects', () => {
    expect(files.sort()).toEqual(
      expect.arrayContaining([
        'atlantico.mdx',
        'matalonga-genealogy.mdx',
        'remedy-atlas.mdx',
        'rhyzlo.mdx',
        'tascasguide.mdx',
      ]),
    );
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
    // Every figure matches the live guide (tascasguide.github.io, December 2026 edition).
    expect(tascas.metrics).toEqual([
      { value: '224', label: 'Verified spots' },
      { value: '100', label: 'Towns & cities' },
      { value: '12', label: 'Regions' },
    ]);
    for (const metric of [...rhyzlo.metrics, ...tascas.metrics]) {
      expect(metric.value).toMatch(/\d/);
    }
    expect([rhyzlo.tagline, tascas.tagline]).toEqual([
      'XRPL token risk checks',
      '224 tascas across the North',
    ]);
    expect(tascas.oneLiner).toContain('224');
  });

  it('promises only what each product really does, and links public source only', () => {
    const rhyzlo = projectSchema.parse(readFrontmatter('rhyzlo.mdx'));
    const tascas = projectSchema.parse(readFrontmatter('tascasguide.mdx'));

    expect(rhyzlo.highlights).toEqual(['Free forever', 'No account needed', 'Non-custodial']);
    expect(tascas.highlights).toEqual(['Free to use', 'No sign-up', 'Works offline']);
    expect(rhyzlo.repoUrl).toBeUndefined();
    expect(tascas.repoUrl).toBe('https://github.com/TascasGuide/tascasguide.github.io');
  });

  it.each(files)('%s has a button label that fits a phone', (file) => {
    const data = projectSchema.parse(readFrontmatter(file));
    expect(getPrimaryAction({ id: file, data }).label.length).toBeLessThanOrEqual(30);
  });

  it('gives every project an accessible night palette and a real, described live capture', () => {
    for (const file of files) {
      const project = projectSchema.parse(readFrontmatter(file));
      const { night } = project.theme;
      // Body and muted text on the night background and surface.
      expect(contrast(night.fg, night.bg)).toBeGreaterThanOrEqual(7);
      expect(contrast(night.muted, night.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(night.muted, night.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(night.accent, night.surface)).toBeGreaterThanOrEqual(4.5);
      // The solid brand button.
      expect(contrast(night.accentFg, night.accentSolid)).toBeGreaterThanOrEqual(4.5);
      expect(project.screenshot?.src).toMatch(/-live\.webp$/);
      expect(existsSync(join(CONTENT_DIR, project.screenshot?.src ?? ''))).toBe(true);
      expect(project.screenshot?.alt.length).toBeGreaterThan(20);
    }
    const tascas = projectSchema.parse(readFrontmatter('tascasguide.mdx')).theme;
    // The cobalt aura is a glow only; the button fill is the deeper, AA-safe cobalt.
    expect(tascas.night.accentSolid).toBe('#2F5BF0');
  });

  it('keeps product copy free of em-dashes and agency wording', () => {
    for (const file of files) {
      const project = projectSchema.parse(readFrontmatter(file));
      const copy = [
        project.oneLiner,
        project.tagline,
        project.subtitle,
        ...project.highlights,
      ].join(' ');
      expect(copy).not.toContain('—');
      expect(copy).not.toMatch(/selected\s+work|\bhire\b|\bclients?\b/i);
    }
  });

  it('keeps catalogue order values unique', () => {
    const orders = files.map((file) => projectSchema.parse(readFrontmatter(file)).order);
    expect(new Set(orders).size).toBe(orders.length);
  });
});
