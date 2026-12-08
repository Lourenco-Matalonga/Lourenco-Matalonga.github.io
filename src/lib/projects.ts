import type { ProjectData, ProjectStatus, ProjectTheme } from './schema';

/** Minimal structural shape shared with Astro's `CollectionEntry<'projects'>`. */
export interface ProjectEntry {
  id: string;
  data: ProjectData;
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
  /** Visible label, without decorative glyphs (the UI adds ↗ / → itself). */
  label: string;
  href: string;
  external: boolean;
}

/** Path of a project's case study page. */
export function storyHref(project: ProjectEntry): string {
  return `/projects/${project.id}/`;
}

/**
 * Stable ordering: status (live first) → explicit `order` → newest year → title.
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
  allSorted: T[];
}

export function partitionProjects<T extends ProjectEntry>(
  projects: readonly T[],
): PartitionedProjects<T> {
  const allSorted = sortProjects(projects);
  return {
    flagships: allSorted.filter((p) => p.data.tier === 'flagship'),
    standard: allSorted.filter((p) => p.data.tier === 'standard'),
    catalogue: allSorted.filter((p) => p.data.tier === 'catalogue'),
    allSorted,
  };
}

/**
 * The "Index of works" table only earns its place once there is work beyond the flagship
 * plates; with flagships alone it would repeat the plates directly above it.
 */
export function hasIndexOfWorks(
  partitioned: Pick<PartitionedProjects<ProjectEntry>, 'standard' | 'catalogue'>,
): boolean {
  return partitioned.standard.length > 0 || partitioned.catalogue.length > 0;
}

/** Human-readable domain for a URL: `https://www.rhyzlo.com/` → `rhyzlo.com`. */
export function domainFromUrl(url: string): string {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  const path = pathname.replace(/\/+$/, '');
  return path ? `${host}${path}` : host;
}

const EXTERNAL_VERBS: Readonly<Record<ProjectStatus, string>> = {
  live: 'Visit',
  beta: 'Try the beta at',
  'in-progress': 'Preview',
  archive: 'View',
};

/**
 * The single most useful action for a project. Always resolves to a real destination:
 * the live product when there is one, otherwise the source, otherwise the case study.
 */
export function getPrimaryAction(project: ProjectEntry): PrimaryAction {
  const { url, domainLabel, repoUrl, status, title } = project.data;

  if (url) {
    return {
      label: `${EXTERNAL_VERBS[status]} ${domainLabel ?? domainFromUrl(url)}`,
      href: url,
      external: true,
    };
  }

  if (repoUrl) {
    return { label: 'View the source', href: repoUrl, external: true };
  }

  return { label: `Read the ${title} story`, href: storyHref(project), external: false };
}

/** Zero-based list index → museum-style catalogue number: `0` → `No. 001`. */
export function formatCatalogueNumber(index: number): string {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`Catalogue index must be a non-negative integer, received ${index}`);
  }
  return `No. ${String(index + 1).padStart(3, '0')}`;
}

/** Two-digit plate index: `0` → `01`. */
export function formatPlateNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

/** Project theme → scoped CSS custom properties consumed by `.plate` and `p-*` utilities. */
export function themeToCssVars(theme: ProjectTheme): Record<string, string> {
  return {
    '--p-bg': theme.bg,
    '--p-surface': theme.surface,
    '--p-fg': theme.fg,
    '--p-muted': theme.muted,
    '--p-accent': theme.accent,
    '--p-accent-fg': theme.accentFg,
    '--p-border': theme.border,
  };
}
