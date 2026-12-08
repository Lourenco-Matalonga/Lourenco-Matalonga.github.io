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
  title: 'Lourenço Matalonga — Working Models',
  description:
    'Independent builder shipping practical web products end to end—from XRP Ledger trust infrastructure to curated local guides.',
  url: 'https://lourenco-matalonga.github.io',
  locale: 'en',
  intro: {
    eyebrow: 'Independent builder · Portugal',
    headline: 'Practical web products, built end to end.',
    subline:
      'Two live products today: Rhyzlo scores any XRP Ledger token 0–100 in under two seconds. TascasGuide maps 222 hand-verified tascas across Northern Portugal.',
  },
  email: {
    label: 'Email',
    value: 'lourencosousalopes@gmail.com',
    href: 'mailto:lourencosousalopes@gmail.com',
    external: false,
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
