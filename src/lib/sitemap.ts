export interface DatedProject {
  id: string;
  /** ISO date, `YYYY-MM-DD`. */
  updated: string;
}

/**
 * Sitemap `lastmod` per path, from each project's own `updated` date. The home page shows every
 * project, so it is as fresh as the newest one. Dates come from frontmatter rather than git or
 * the clock because CI clones are shallow and the Docker build has no history at all.
 */
export function lastmodByPath(projects: readonly DatedProject[]): Map<string, string> {
  const dates = new Map(projects.map(({ id, updated }) => [`/projects/${id}/`, updated]));
  const newest = projects
    .map(({ updated }) => updated)
    .sort()
    .at(-1);
  if (newest) dates.set('/', newest);
  return dates;
}
