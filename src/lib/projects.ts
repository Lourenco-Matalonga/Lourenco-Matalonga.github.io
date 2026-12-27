import type { ProjectData, ProjectStatus, ProjectTheme } from './schema';

/** Minimal structural shape shared with Astro's `CollectionEntry<'projects'>`. */
export interface ProjectEntry {
  id: string;
  /** `screenshot` is left out: Astro resolves its path to image metadata, raw frontmatter does not. */
  data: Omit<ProjectData, 'screenshot'>;
}

export const STATUS_PRIORITY: Readonly<Record<ProjectStatus, number>> = {
  live: 0,
  beta: 1,
  'in-progress': 2,
  archive: 3,
};

export const STATUS_LABELS: Readonly<Record<ProjectStatus, string>> = {
  live: 'Live',
  beta: 'Beta',
  'in-progress': 'In progress',
  archive: 'Archive',
};

export interface PrimaryAction {
  /** Visible label, without decorative icons (the UI adds them itself). */
  label: string;
  href: string;
  external: boolean;
}

/** Path of a project's case study page. */
export function storyHref(project: ProjectEntry): string {
  return `/projects/${project.id}/`;
}

/**
 * Stable ordering: status (live first), then explicit `order`, then newest year, then title.
 * Never mutates the input.
 */
export function sortProjects<T extends ProjectEntry>(projects: readonly T[]): T[] {
  return [...projects].sort(
    (a, b) =>
      STATUS_PRIORITY[a.data.status] - STATUS_PRIORITY[b.data.status] ||
      a.data.order - b.data.order ||
      b.data.year - a.data.year ||
      a.data.title.localeCompare(b.data.title, 'en'),
  );
}

export interface PartitionedProjects<T extends ProjectEntry> {
  flagships: T[];
  standard: T[];
  catalogue: T[];
  /** Open-source projects created by someone else where the site owner contributed. */
  contributions: T[];
  allSorted: T[];
}

/** True when the entry is an upstream open-source contribution rather than the owner's own project. */
export function isContribution(project: ProjectEntry): boolean {
  return Boolean(project.data.creator);
}

export function partitionProjects<T extends ProjectEntry>(
  projects: readonly T[],
): PartitionedProjects<T> {
  const allSorted = sortProjects(projects);
  const owned = allSorted.filter((p) => !isContribution(p));
  return {
    flagships: owned.filter((p) => p.data.tier === 'flagship'),
    standard: owned.filter((p) => p.data.tier === 'standard'),
    catalogue: owned.filter((p) => p.data.tier === 'catalogue'),
    contributions: allSorted.filter((p) => isContribution(p)),
    allSorted,
  };
}

/**
 * The "Index of works" table only earns its place once there is authored work beyond the flagship
 * plates; with flagships alone it would repeat the plates directly above it.
 */
export function hasIndexOfWorks(
  partitioned: Pick<PartitionedProjects<ProjectEntry>, 'standard' | 'catalogue'>,
): boolean {
  return partitioned.standard.length > 0 || partitioned.catalogue.length > 0;
}

export function hasContributions(
  partitioned: Pick<PartitionedProjects<ProjectEntry>, 'contributions'>,
): boolean {
  return partitioned.contributions.length > 0;
}

/** Human-readable domain for a URL: `https://www.rhyzlo.com/` becomes `rhyzlo.com`. */
export function domainFromUrl(url: string): string {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  const path = pathname.replace(/\/+$/, '');
  return path ? `${host}${path}` : host;
}

/** Hostname, optionally with a path: `rhyzlo.com`, `tascasguide.github.io`, `example.com/app`. */
const DOMAIN_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i;

/** The longest domain that still reads well inside a button or a launch-rail row. */
export const MAX_SHORT_DOMAIN_LENGTH = 24;

/** The address to show for a project, or `null` when its `domainLabel` is a name, not a domain. */
export function getDomain({ data }: ProjectEntry): string | null {
  if (!data.url) return null;
  const label = data.domainLabel ?? domainFromUrl(data.url);
  return DOMAIN_PATTERN.test(label) ? label : null;
}

/** The project's domain, only when it is short enough for tight places such as buttons. */
export function getShortDomain(project: ProjectEntry): string | null {
  const domain = getDomain(project);
  return domain && domain.length <= MAX_SHORT_DOMAIN_LENGTH ? domain : null;
}

/** Button wording by status: `named` precedes a short domain, `generic` stands on its own. */
const URL_ACTIONS: Readonly<Record<ProjectStatus, { named: string; generic: string }>> = {
  live: { named: 'Visit', generic: 'Open the live app' },
  beta: { named: 'Try the beta at', generic: 'Try the beta' },
  'in-progress': { named: 'Preview', generic: 'Open the preview' },
  archive: { named: 'View', generic: 'View the archived app' },
};

/**
 * The single most useful action for a project. Always resolves to a real destination:
 * the live product when there is one, otherwise the source, otherwise the case study.
 * A short domain is named in the label; a long one, or a label that is not a domain, is not.
 */
export function getPrimaryAction(project: ProjectEntry): PrimaryAction {
  const { url, repoUrl, status, title } = project.data;

  if (url) {
    const { named, generic } = URL_ACTIONS[status];
    const domain = getShortDomain(project);
    return { label: domain ? `${named} ${domain}` : generic, href: url, external: true };
  }

  if (repoUrl) {
    return { label: 'View the source', href: repoUrl, external: true };
  }

  return { label: `Read the ${title} story`, href: storyHref(project), external: false };
}

/** Zero-based list index to museum-style catalogue number: `0` becomes `No. 001`. */
export function formatCatalogueNumber(index: number): string {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`Catalogue index must be a non-negative integer, received ${index}`);
  }
  return `No. ${String(index + 1).padStart(3, '0')}`;
}

/** Two-digit plate index: `0` becomes `01`. */
export function formatPlateNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/**
 * Project theme to scoped CSS custom properties.
 *
 * Emits both palettes: `--native-*` (the product's own colours) and `--n-*` (its night
 * palette). `.project-scope` in `global.css` resolves the `--p-*` tokens the `p-*` utilities
 * read from `--n-*` on the dark host and from `--native-*` on the light host, so one render
 * serves both themes with no JS.
 */
export function themeToCssVars(theme: ProjectTheme): Record<string, string> {
  const { night } = theme;
  return {
    '--aura': theme.aura,
    '--aura-2': theme.aura2 ?? theme.aura,
    '--native-bg': theme.bg,
    '--native-surface': theme.surface,
    '--native-fg': theme.fg,
    '--native-muted': theme.muted,
    '--native-accent': theme.accent,
    '--native-accent-fg': theme.accentFg,
    '--native-border': theme.border,
    '--n-bg': night.bg,
    '--n-surface': night.surface,
    '--n-fg': night.fg,
    '--n-muted': night.muted,
    '--n-accent': night.accent,
    '--n-accent-solid': night.accentSolid,
    '--n-accent-fg': night.accentFg,
    '--n-border': night.border,
  };
}
