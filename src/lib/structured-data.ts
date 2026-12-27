import type { ProjectEntry } from './projects';

/** The slice of `site.ts` that structured data describes. */
export interface SiteIdentity {
  name: string;
  /** Current role, e.g. `AI software engineer`. */
  jobTitle: string;
  /** City and country, e.g. `Berlin, Germany`. */
  location: string;
  about: string;
  title: string;
  description: string;
  url: string;
  locale: string;
  social: readonly { href: string }[];
}

type JsonLd = Record<string, unknown>;

const absolute = (path: string, site: SiteIdentity): string => new URL(path, site.url).href;
const personId = (site: SiteIdentity): string => absolute('/#person', site);
const websiteId = (site: SiteIdentity): string => absolute('/#website', site);

function person(site: SiteIdentity): JsonLd {
  return {
    '@type': 'Person',
    '@id': personId(site),
    name: site.name,
    jobTitle: site.jobTitle,
    description: site.about,
    homeLocation: { '@type': 'Place', name: site.location },
    url: absolute('/', site),
    sameAs: site.social.map((link) => link.href),
  };
}

/** Home page: who made this, and what the site is. */
export function homeStructuredData(site: SiteIdentity): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person(site),
      {
        '@type': 'WebSite',
        '@id': websiteId(site),
        name: site.name,
        alternateName: site.title,
        description: site.description,
        url: absolute('/', site),
        inLanguage: site.locale,
        author: { '@id': personId(site) },
      },
    ],
  };
}

export interface ProjectPage {
  /** Path of the story page, e.g. `/projects/rhyzlo/`. */
  path: string;
  /** Absolute or root-relative image URL. */
  image: string;
}

/**
 * Story page: the project and its breadcrumb. A project that is a running web app (it has a
 * `url` and an `appCategory`) is a `SoftwareApplication`; anything else is a `CreativeWork`.
 */
export function projectStructuredData(
  { data }: ProjectEntry,
  page: ProjectPage,
  site: SiteIdentity,
): JsonLd {
  const pageUrl = absolute(page.path, site);
  const common: JsonLd = {
    '@id': `${pageUrl}#project`,
    name: data.title,
    description: data.oneLiner,
    url: data.url ?? pageUrl,
    mainEntityOfPage: pageUrl,
    image: absolute(page.image, site),
    dateModified: data.updated,
    isAccessibleForFree: true,
    ...(data.creator
      ? {
          author: { '@type': 'Person', name: data.creator },
          contributor: { '@id': personId(site) },
        }
      : { author: { '@id': personId(site) } }),
  };
  const project: JsonLd =
    data.url && data.appCategory
      ? {
          '@type': 'SoftwareApplication',
          ...common,
          applicationCategory: data.appCategory,
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        }
      : { '@type': 'CreativeWork', ...common };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      project,
      person(site),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Projects', item: absolute('/', site) },
          { '@type': 'ListItem', position: 2, name: data.title, item: pageUrl },
        ],
      },
    ],
  };
}

/**
 * JSON for an inline `<script>`. Every `<` is escaped, so no string in the data can close the
 * script element or open a comment; the result still parses to the same value.
 */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
