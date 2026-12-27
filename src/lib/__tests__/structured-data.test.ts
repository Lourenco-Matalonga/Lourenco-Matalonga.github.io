// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { ProjectEntry } from '../projects';
import {
  homeStructuredData,
  projectStructuredData,
  serializeJsonLd,
  type SiteIdentity,
} from '../structured-data';

const site: SiteIdentity = {
  name: 'Ada Example',
  jobTitle: 'Engineer',
  location: 'London, UK',
  about: 'Ada builds tools.',
  title: 'Ada Example · Tools',
  description: 'Tools by Ada.',
  url: 'https://ada.example',
  locale: 'en',
  social: [{ href: 'https://github.com/ada' }],
};

const page = { path: '/projects/engine/', image: '/_astro/engine.jpg' };

function project(overrides: Partial<ProjectEntry['data']> = {}): ProjectEntry {
  const palette = {
    bg: '#000000',
    surface: '#000000',
    fg: '#FFFFFF',
    muted: '#FFFFFF',
    accent: '#FFFFFF',
    accentFg: '#000000',
    border: '#000000',
  };
  return {
    id: 'engine',
    data: {
      title: 'Engine',
      oneLiner: 'It computes.',
      status: 'live',
      tier: 'flagship',
      url: 'https://engine.example/',
      appCategory: 'UtilitiesApplication',
      year: 2026,
      updated: '2026-12-24',
      role: 'Builder',
      stack: ['TypeScript'],
      metrics: [],
      highlights: [],
      order: 1,
      theme: {
        ...palette,
        scheme: 'dark',
        texture: 'none',
        aura: '#FFFFFF',
        night: { ...palette, accentSolid: '#FFFFFF' },
      },
      ...overrides,
    },
  };
}

const graphOf = (data: Record<string, unknown>) => data['@graph'] as Record<string, unknown>[];

describe('homeStructuredData', () => {
  it('describes the person and the website, linked by id', () => {
    const [person, website] = graphOf(homeStructuredData(site));
    expect(person).toEqual({
      '@type': 'Person',
      '@id': 'https://ada.example/#person',
      name: 'Ada Example',
      jobTitle: 'Engineer',
      description: 'Ada builds tools.',
      homeLocation: { '@type': 'Place', name: 'London, UK' },
      url: 'https://ada.example/',
      sameAs: ['https://github.com/ada'],
    });
    expect(website).toMatchObject({
      '@type': 'WebSite',
      url: 'https://ada.example/',
      author: { '@id': 'https://ada.example/#person' },
    });
  });
});

describe('projectStructuredData', () => {
  it('describes a running web app as free software with an absolute image', () => {
    const [app] = graphOf(projectStructuredData(project(), page, site));
    expect(app).toMatchObject({
      '@type': 'SoftwareApplication',
      name: 'Engine',
      url: 'https://engine.example/',
      mainEntityOfPage: 'https://ada.example/projects/engine/',
      image: 'https://ada.example/_astro/engine.jpg',
      applicationCategory: 'UtilitiesApplication',
      dateModified: '2026-12-24',
      offers: { price: '0' },
    });
  });

  it('falls back to a creative work without a category or a URL', () => {
    const variants = [project({ appCategory: undefined }), project({ url: undefined })];
    for (const variant of variants) {
      const [work] = graphOf(projectStructuredData(variant, page, site));
      expect(work).toMatchObject({ '@type': 'CreativeWork' });
      expect(work).not.toHaveProperty('offers');
    }
    const [unlinked] = graphOf(projectStructuredData(project({ url: undefined }), page, site));
    expect(unlinked).toMatchObject({ url: 'https://ada.example/projects/engine/' });
  });

  it('credits an external creator as author and the site owner as contributor', () => {
    const [app] = graphOf(projectStructuredData(project({ creator: 'Grace Example' }), page, site));
    expect(app).toMatchObject({
      author: { '@type': 'Person', name: 'Grace Example' },
      contributor: { '@id': 'https://ada.example/#person' },
    });
  });

  it('adds a breadcrumb from the home page to this one', () => {
    const breadcrumb = graphOf(projectStructuredData(project(), page, site)).at(-1);
    expect(breadcrumb).toEqual({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Projects', item: 'https://ada.example/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Engine',
          item: 'https://ada.example/projects/engine/',
        },
      ],
    });
  });
});

describe('serializeJsonLd', () => {
  it('cannot close its script element or open a comment, and still round-trips', () => {
    const hostile = { name: '</script><script>alert(1)</script>', note: '<!-- & "quoted"  ' };
    const json = serializeJsonLd(hostile);
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(hostile);
  });
});
