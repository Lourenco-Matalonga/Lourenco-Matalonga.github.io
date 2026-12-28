import { ArrowUpRight, Compass, Waves } from 'lucide-react';
import { useCallback, useId, useState, type KeyboardEvent, type ReactElement } from 'react';

/**
 * Working model · ATLÂNTICO dual-world 3D arcade switcher.
 *
 * Interactive showcase mirroring the live homepage: switch between Porto Vice and Giants Nazaré
 * to inspect each world's real-time simulation specs, landmarks/swell tiers, and launch straight
 * into either game. Pure React + SVG; static HTML is fully readable without JS.
 */

export interface AtlanticoWorldSample {
  id: 'porto' | 'nazare';
  tabLabel: string;
  region: string;
  headline: string;
  accent: string;
  playUrl: string;
  playLabel: string;
  engineNote: string;
  specs: readonly { label: string; value: string; color: string }[];
}

const DEFAULT_WORLD: AtlanticoWorldSample = {
  id: 'porto',
  tabLabel: 'Porto Vice',
  region: 'Porto · Real 3D City',
  headline: 'Ponte Dom Luís I & All of Porto',
  accent: '#F5BD60',
  playUrl: 'https://lourenco-matalonga.github.io/atlantico/#/porto',
  playLabel: 'Play Porto Vice',
  engineNote: 'Pure Three.js PBR real-OSM streets · ~9,000 streets · 6 vehicles · Heists · Races',
  specs: [
    { label: 'City engine', value: 'Three.js + Real OSM', color: '#63B3FF' },
    { label: 'Vehicles', value: '6 PBR + traffic', color: '#F5BD60' },
    { label: 'Sandbox', value: 'Find Street · Heists · 5★', color: '#DF6A3D' },
    { label: 'Cameras', value: 'Chase · FPV · Drone', color: '#22C4A8' },
  ],
};

export const ATLANTICO_WORLDS: readonly AtlanticoWorldSample[] = [
  DEFAULT_WORLD,
  {
    id: 'nazare',
    tabLabel: 'Giants Nazaré',
    region: 'Nazaré · Praia do Norte',
    headline: 'A-Frame Lefts & Rights · 30m Swell',
    accent: '#22C4A8',
    playUrl: 'https://lourenco-matalonga.github.io/atlantico/#/nazare',
    playLabel: 'Ride Giants Nazaré',
    engineNote: 'CPU-synced GLSL A-frame peak · Lefts & Rights · Auto-tuck barrels',
    specs: [
      { label: 'Wave break', value: 'Lefts & Rights A-frame', color: '#22C4A8' },
      { label: 'Swell presets', value: '15m · 22m · 30m', color: '#63B3FF' },
      { label: 'Ocean shader', value: 'Custom GLSL + SSS', color: '#F5BD60' },
      { label: 'Cameras', value: 'Chase · Barrel · Heli', color: '#DF6A3D' },
    ],
  },
];

export default function AtlanticoArcadeModel(): ReactElement {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const idPrefix = useId();
  const active = ATLANTICO_WORLDS[selectedIndex] ?? DEFAULT_WORLD;

  const onTabKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
    const count = ATLANTICO_WORLDS.length;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % count);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + count) % count);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSelectedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSelectedIndex(count - 1);
    }
  }, []);

  return (
    <>
      <figcaption className="flex items-center justify-between border-b border-[var(--p-border)] bg-[var(--p-bg)] px-4 py-3 text-[var(--p-fg)]">
        <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--p-muted)]">
          Working model · Two 3D worlds
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--p-accent)]">
          {active.id === 'porto' ? (
            <Compass className="size-3.5" aria-hidden="true" strokeWidth={2} />
          ) : (
            <Waves className="size-3.5" aria-hidden="true" strokeWidth={2} />
          )}
          Desktop &amp; Mobile 3D
        </span>
      </figcaption>
      <div className="flex flex-1 flex-col justify-between bg-[var(--p-bg)] text-[var(--p-fg)]">
        <div
          role="tablist"
          aria-label="Playable Portuguese worlds"
          className="grid grid-cols-2 border-b border-[var(--p-border)]"
        >
          {ATLANTICO_WORLDS.map((world, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={world.id}
                id={`${idPrefix}-tab-${world.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${idPrefix}-panel`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setSelectedIndex(index)}
                onKeyDown={onTabKeyDown}
                className={`border-r border-[var(--p-border)] px-3 py-2.5 text-center font-mono text-[11px] transition-colors last:border-r-0 ${
                  isSelected
                    ? 'bg-[var(--p-surface)] text-[var(--p-fg)]'
                    : 'text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                }`}
                style={isSelected ? { boxShadow: `inset 0 -2px 0 ${world.accent}` } : undefined}
              >
                {world.tabLabel}
              </button>
            );
          })}
        </div>

        <div
          id={`${idPrefix}-panel`}
          role="tabpanel"
          aria-labelledby={`${idPrefix}-tab-${active.id}`}
          className="grid flex-1 grid-cols-1 divide-y divide-[var(--p-border)] sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:divide-x sm:divide-y-0"
        >
          <div className="flex flex-col items-center justify-center p-4">
            {active.id === 'porto' ? (
              <svg
                viewBox="0 0 260 170"
                className="h-auto w-full max-w-[244px] rounded-lg border border-[var(--p-border)]"
                role="img"
                aria-label="Stylised silhouette of Ponte Dom Luís I and Ribeira over the Douro sunset"
              >
                <defs>
                  <linearGradient id={`${idPrefix}-porto-sky`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0E223B" />
                    <stop offset="68%" stopColor="#6D3F54" />
                    <stop offset="100%" stopColor="#F5BD60" />
                  </linearGradient>
                </defs>
                <rect width="260" height="170" fill={`url(#${idPrefix}-porto-sky)`} />
                <circle cx="152" cy="94" r="20" fill="#FFF1C2" opacity="0.92" />
                <rect x="0" y="116" width="260" height="54" fill="#102944" />
                <ellipse cx="152" cy="134" rx="34" ry="4" fill="#F5BD60" opacity="0.45" />
                <rect x="10" y="68" width="20" height="48" fill="#DF6A3D" />
                <rect x="30" y="56" width="18" height="60" fill="#F5BD60" />
                <rect x="48" y="64" width="22" height="52" fill="#2A6FC2" />
                <rect x="70" y="72" width="18" height="44" fill="#E8D8C3" />
                <line x1="78" y1="54" x2="256" y2="54" stroke="#182233" strokeWidth="3.5" />
                <line x1="82" y1="108" x2="256" y2="108" stroke="#182233" strokeWidth="3" />
                <path d="M90 112 Q168 24 246 112" fill="none" stroke="#182233" strokeWidth="4.2" />
                <path
                  d="M112 108 L112 54 M140 80 L140 54 M168 68 L168 54 M196 80 L196 54 M224 108 L224 54"
                  stroke="#182233"
                  strokeWidth="1.6"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 260 170"
                className="h-auto w-full max-w-[244px] rounded-lg border border-[var(--p-border)]"
                role="img"
                aria-label="Stylised silhouette of a 30-meter Nazaré canyon wave beneath the red-striped lighthouse"
              >
                <defs>
                  <linearGradient id={`${idPrefix}-nazare-sky`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0A1D2E" />
                    <stop offset="100%" stopColor="#1B495C" />
                  </linearGradient>
                  <linearGradient id={`${idPrefix}-wave`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#35E0C0" />
                    <stop offset="55%" stopColor="#167B7B" />
                    <stop offset="100%" stopColor="#08283A" />
                  </linearGradient>
                </defs>
                <rect width="260" height="170" fill={`url(#${idPrefix}-nazare-sky)`} />
                <polygon points="184,170 200,82 260,82 260,170" fill="#141F2B" />
                <rect x="212" y="64" width="32" height="18" fill="#B89F7A" />
                <rect x="223" y="40" width="10" height="24" fill="#F7F4EC" />
                <rect x="223" y="45" width="10" height="5" fill="#D44333" />
                <rect x="223" y="54" width="10" height="5" fill="#D44333" />
                <polygon points="223,44 74,12 74,48 223,48" fill="#FFF3C4" opacity="0.16" />
                <path
                  d="M0 170 L0 128 C36 92 70 30 132 32 C104 54 102 108 158 136 L204 170 Z"
                  fill={`url(#${idPrefix}-wave)`}
                />
                <path
                  d="M18 130 C54 88 86 38 132 32 C112 52 94 74 88 94"
                  fill="none"
                  stroke="#E9FFFB"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.85"
                />
                <circle cx="48" cy="134" r="14" fill="#F4FAFC" opacity="0.9" />
                <circle cx="68" cy="144" r="16" fill="#E3F5F8" opacity="0.88" />
                <circle cx="28" cy="146" r="15" fill="#F4FAFC" opacity="0.92" />
              </svg>
            )}
            <p className="mt-2.5 text-center font-serif text-base leading-tight text-[var(--p-fg)]">
              {active.headline}
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--p-muted)]">
              {active.region}
            </p>
          </div>

          <div className="flex flex-col justify-between p-4">
            <ul className="divide-y divide-[var(--p-border)] border-y border-[var(--p-border)]">
              {active.specs.map((spec) => (
                <li
                  key={spec.label}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2 text-[var(--p-muted)]">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: spec.color }}
                      aria-hidden="true"
                    />
                    <span>{spec.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[11px] font-medium text-[var(--p-fg)]">
                    {spec.value}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-[var(--p-muted)]">
              {active.engineNote}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[var(--p-border)] px-4 py-2.5 font-mono text-[11px] text-[var(--p-muted)]">
          <span>Three.js PBR · Real OSM · GLSL · 714 tests</span>
          <a
            href={active.playUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-[var(--p-accent)] hover:underline"
          >
            {active.playLabel}
            <ArrowUpRight className="size-3" aria-hidden="true" strokeWidth={2} />
          </a>
        </div>
      </div>
    </>
  );
}
