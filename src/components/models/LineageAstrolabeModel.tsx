import { ArrowUpRight, Check, GitBranch, ShieldCheck } from 'lucide-react';
import { useCallback, useId, useState, type KeyboardEvent, type ReactElement } from 'react';

/**
 * Working model · Matalonga Archive genomic lineage pathfinder.
 *
 * A compact interactive instrument mirroring the live astrolabe app: switch between three
 * verified kinship paths to inspect generation depth, year span, house colours, and the
 * hop-by-hop provenance breakdown. Pure React + SVG; static HTML is fully readable without JS.
 */

export interface LineagePathSample {
  id: 'charlemagne' | 'convergence' | 'caetano';
  tabLabel: string;
  kinship: string;
  endpoints: string;
  generations: string;
  span: string;
  accent: string;
  audit: string;
  hops: readonly { label: string; year: string; house: string; color: string; tier: string }[];
}

const DEFAULT_PATH: LineagePathSample = {
  id: 'charlemagne',
  tabLabel: 'Charlemagne',
  kinship: '35x great-grandfather',
  endpoints: 'Lourenco -> Carlos Magno',
  generations: '37 gens',
  span: '747 - 1993',
  accent: '#FFDF8C',
  audit: '37/37 links verified · 35 Geneall · 1 Primary · 1 Archival',
  hops: [
    { label: 'Carlos Magno', year: '747', house: 'Carolingian', color: '#FFDF8C', tier: 'Geneall' },
    { label: 'Hugo I Capeto', year: '941', house: 'Capetian', color: '#FFDF8C', tier: 'Geneall' },
    {
      label: 'D. Afonso Henriques',
      year: '1109',
      house: 'Burgundy',
      color: '#F0A03C',
      tier: 'Geneall',
    },
    {
      label: 'Col. Alvaro Silva Sanches',
      year: '1895',
      house: 'Silva Sanches',
      color: '#F0A03C',
      tier: 'Geneall',
    },
    {
      label: 'Lourenco Matalonga',
      year: '1993',
      house: 'Matalonga',
      color: '#27D7F5',
      tier: 'Primary',
    },
  ],
};

export const LINEAGE_PATHS: readonly LineagePathSample[] = [
  DEFAULT_PATH,
  {
    id: 'convergence',
    tabLabel: 'Royal Convergence',
    kinship: '21st cousins once removed',
    endpoints: 'Lourenco <-> Maria Rita',
    generations: '22 + 23 gens',
    span: '1210 - 2025',
    accent: '#FF5C9E',
    audit: 'Reunited in Benedita (2025) through King D. Afonso III',
    hops: [
      {
        label: 'D. Afonso III',
        year: '1210',
        house: 'Shared Monarch',
        color: '#FFDF8C',
        tier: 'Geneall',
      },
      {
        label: 'D. Dinis -> Silva Sanches',
        year: '1261',
        house: 'Paternal arm',
        color: '#F0A03C',
        tier: 'Geneall',
      },
      {
        label: 'Martim Chichorro -> Abreu',
        year: '1250',
        house: 'Maternal arm',
        color: '#FF5C9E',
        tier: 'Geneall',
      },
      {
        label: 'Lourenco & Maria Rita',
        year: '1993',
        house: 'Marriage helix',
        color: '#27D7F5',
        tier: 'Geneall',
      },
      {
        label: 'Benedita Matalonga',
        year: '2025',
        house: 'Five houses',
        color: '#48E08A',
        tier: 'Geneall',
      },
    ],
  },
  {
    id: 'caetano',
    tabLabel: 'Statesmen & Houses',
    kinship: 'Great-great-uncle',
    endpoints: 'Lourenco <-> Marcelo Caetano',
    generations: '5 hops',
    span: '1863 - 1993',
    accent: '#27D7F5',
    audit: '5/5 links verified · 3 Geneall · 1 Primary · 1 Archival',
    hops: [
      {
        label: 'Jose Maria Alves Caetano',
        year: '1863',
        house: 'Shared root',
        color: '#F0A03C',
        tier: 'Geneall',
      },
      {
        label: 'Marcelo Caetano',
        year: '1906',
        house: 'Prime Minister',
        color: '#F0A03C',
        tier: 'Geneall',
      },
      {
        label: 'Arminda Alves Caetano',
        year: '1891',
        house: 'Older sister',
        color: '#F0A03C',
        tier: 'Geneall',
      },
      {
        label: 'Fernanda Silva Sanches',
        year: '1920',
        house: 'Grandmother',
        color: '#F0A03C',
        tier: 'Geneall',
      },
      {
        label: 'Lourenco Matalonga',
        year: '1993',
        house: 'Matalonga',
        color: '#27D7F5',
        tier: 'Primary',
      },
    ],
  },
];

const RING_RADII = [30, 56, 82, 108] as const;

export default function LineageAstrolabeModel(): ReactElement {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const idPrefix = useId();
  const active = LINEAGE_PATHS[selectedIndex] ?? DEFAULT_PATH;

  const onTabKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const delta = event.key === 'ArrowRight' ? 1 : -1;
    setSelectedIndex((current) => (current + delta + LINEAGE_PATHS.length) % LINEAGE_PATHS.length);
  }, []);

  return (
    <>
      <figcaption className="flex items-center justify-between border-b border-[var(--p-border)] bg-[var(--p-bg)] px-4 py-3 text-[var(--p-fg)]">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--p-muted)]">
          Working model · Lineage mesh
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--p-accent)]">
          <ShieldCheck className="size-3.5" aria-hidden="true" strokeWidth={2} />
          86/86 Geneall audited
        </span>
      </figcaption>
      <div className="flex flex-1 flex-col justify-between bg-[var(--p-bg)] text-[var(--p-fg)]">
        <div
          role="tablist"
          aria-label="Verified lineage paths"
          className="grid grid-cols-3 border-b border-[var(--p-border)]"
        >
          {LINEAGE_PATHS.map((sample, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={sample.id}
                id={`${idPrefix}-tab-${sample.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${idPrefix}-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedIndex(index)}
                onKeyDown={onTabKeyDown}
                className={`border-r border-[var(--p-border)] px-2.5 py-2.5 text-center font-mono text-[11px] transition-colors last:border-r-0 ${
                  isSelected
                    ? 'bg-[var(--p-surface)] text-[var(--p-fg)]'
                    : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                }`}
                style={isSelected ? { boxShadow: `inset 0 -2px 0 ${sample.accent}` } : undefined}
              >
                {sample.tabLabel}
              </button>
            );
          })}
        </div>

        <div
          id={`${idPrefix}-panel`}
          role="tabpanel"
          aria-labelledby={`${idPrefix}-tab-${active.id}`}
          className="grid flex-1 grid-cols-1 divide-y divide-[var(--p-border)] sm:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] sm:divide-x sm:divide-y-0"
        >
          <div className="flex flex-col items-center justify-center p-4">
            <svg
              viewBox="0 0 260 220"
              className="h-auto w-full max-w-[240px]"
              role="img"
              aria-label={`Astrolabe constellation highlighting ${active.endpoints}`}
            >
              {RING_RADII.map((r) => (
                <circle
                  key={r}
                  cx="130"
                  cy="110"
                  r={r}
                  fill="none"
                  stroke="#ECE8DF"
                  strokeOpacity="0.11"
                  strokeWidth="1"
                />
              ))}
              <path
                d="M42 46 Q92 64 130 110 T216 174"
                fill="none"
                stroke="#27D7F5"
                strokeOpacity="0.22"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <path
                d={
                  active.id === 'convergence'
                    ? 'M130 18 C74 52 72 128 118 156 M130 18 C186 52 188 128 142 156 M118 156 Q130 184 142 156'
                    : active.id === 'caetano'
                      ? 'M78 44 Q112 72 130 110 Q158 134 190 92'
                      : 'M36 32 C68 42 84 82 130 110 C154 128 178 152 198 176'
                }
                fill="none"
                stroke={active.accent}
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {active.hops.map((hop, i) => {
                const angle = -2.35 + i * 0.92;
                const radius = active.id === 'convergence' && i === 0 ? 92 : 94 - i * 19;
                const cx =
                  active.id === 'convergence' && i === 0
                    ? 130
                    : Math.round(130 + Math.cos(angle) * radius);
                const cy =
                  active.id === 'convergence' && i === 0
                    ? 18
                    : Math.round(110 + Math.sin(angle) * radius * 0.8);
                return (
                  <g key={hop.label}>
                    <circle cx={cx} cy={cy} r="9" fill={hop.color} fillOpacity="0.16" />
                    <circle
                      cx={cx}
                      cy={cy}
                      r="4.2"
                      fill="#050810"
                      stroke={hop.color}
                      strokeWidth="1.8"
                    />
                  </g>
                );
              })}
              <circle cx="130" cy="110" r="6" fill="#050810" stroke="#27D7F5" strokeWidth="2" />
              <circle cx="130" cy="110" r="2.2" fill="#FFDF8C" />
            </svg>
            <p className="mt-1 text-center font-serif text-lg leading-tight text-[var(--p-fg)]">
              {active.kinship}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--p-muted)]">
              {active.generations} · {active.span}
            </p>
          </div>

          <div className="flex flex-col justify-between p-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--p-muted)]">
                  <GitBranch className="size-3.5" aria-hidden="true" strokeWidth={1.8} />
                  {active.endpoints}
                </span>
              </div>
              <ol className="divide-y divide-[var(--p-border)] border-y border-[var(--p-border)]">
                {active.hops.map((hop) => (
                  <li
                    key={hop.label}
                    className="flex items-center justify-between gap-2 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: hop.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-[var(--p-fg)]">{hop.label}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[var(--p-muted)]">
                      {hop.year} · {hop.tier}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-[var(--p-muted)]">
              <Check
                className="size-3.5 shrink-0 text-[#48E08A]"
                aria-hidden="true"
                strokeWidth={2.4}
              />
              <span>{active.audit}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--p-border)] px-4 py-2.5 font-mono text-[11px] text-[var(--p-muted)]">
          <span>131 people · 177 links · 5 houses</span>
          <a
            href="https://lourenco-matalonga.github.io/matalonga-genealogy/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--p-accent)] hover:underline"
          >
            Open astrolabe
            <ArrowUpRight className="size-3" aria-hidden="true" strokeWidth={2} />
          </a>
        </div>
      </div>
    </>
  );
}
