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
  title: 'Lourenço Matalonga · Free tools, built in the open',
  description:
    'Free, open tools by Lourenço Matalonga: Rhyzlo checks any XRP Ledger token for risk in under two seconds, and TascasGuide maps 224 hand-checked tascas across Northern Portugal.',
  url: 'https://lourenco-matalonga.github.io',
  locale: 'en',
  /** The source of this site. */
  repoUrl: 'https://github.com/Lourenco-Matalonga/Lourenco-Matalonga.github.io',
  intro: {
    eyebrow: 'Open-source builder · Portugal',
    headline: ['Free tools,', 'built in the open.'],
    subline:
      "I'm Lourenço. I design, build, and ship useful software, then give it away for free. No paywalls, no accounts. Two tools are live today, with more on the way.",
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
