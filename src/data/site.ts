export interface ContactLink {
  label: string;
  /** Visible value, e.g. the address or handle. */
  value: string;
  href: string;
  external: boolean;
}

export const site = {
  name: 'Lourenço Matalonga',
  shortName: 'LM',
  jobTitle: 'AI software engineer',
  location: 'Berlin, Germany',
  /** From the owner's own GitHub profile bio. */
  about:
    "I'm an AI software engineer based in Berlin. I use AI to build free, open-source web tools, and I try to make each one useful to as many people as possible.",
  title: 'Lourenço Matalonga · Free tools, built in the open',
  /** Search snippet: the range of work, no counts, under 160 characters. */
  description:
    'Free tools by Lourenço Matalonga: an XRPL token-risk checker, a tasca road guide, a genealogy archive, 3D worlds in the browser and a remedy evidence library.',
  url: 'https://lourenco-matalonga.github.io',
  /** Default social card, rendered from `scripts/og-image.html`. */
  socialImage: {
    src: '/og-image.png',
    alt: 'Lourenço Matalonga. Free tools, built in the open: Rhyzlo, TascasGuide, Matalonga Archive, ATLÂNTICO and Remedy Atlas.',
    width: 1200,
    height: 630,
    type: 'image/png',
  },
  locale: 'en',
  /** The source of this site. */
  repoUrl: 'https://github.com/Lourenco-Matalonga/Lourenco-Matalonga.github.io',
  intro: {
    eyebrow: 'AI software engineer',
    headline: ['Free tools,', 'built in the open.'],
    subline:
      "I'm Lourenço. I design, build, and ship useful software, then give it away for free. No paywalls, no accounts. Open any of the projects here and use it today; more are on the way.",
  },
  email: {
    label: 'Email',
    value: 'lourencosousalopes@gmail.com',
    href: 'mailto:lourencosousalopes@gmail.com',
    external: false,
  } satisfies ContactLink,
  ideaHref: 'mailto:lourencosousalopes@gmail.com?subject=Tool%20idea',
  github: {
    label: 'GitHub',
    value: 'Lourenco-Matalonga',
    href: 'https://github.com/Lourenco-Matalonga',
    external: true,
  } satisfies ContactLink,
  social: [
    {
      label: 'GitHub',
      value: 'Lourenco-Matalonga',
      href: 'https://github.com/Lourenco-Matalonga',
      external: true,
    },
    {
      label: 'LinkedIn',
      value: 'lourenco-matalonga',
      href: 'https://www.linkedin.com/in/lourenco-matalonga',
      external: true,
    },
  ] satisfies ContactLink[],
} as const;
