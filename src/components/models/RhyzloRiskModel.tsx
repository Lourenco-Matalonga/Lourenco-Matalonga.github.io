import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactElement,
} from 'react';

/**
 * Working model · Rhyzlo risk engine.
 *
 * A miniature of rhyzlo.com's token report: three *illustrative* token archetypes (never real,
 * named XRPL tokens), a 0–100 risk arc and the on-chain signals behind the score.
 * Pure React + SVG + CSS; the arc's motion lives in `global.css` (`.rz-*`).
 */

export type RiskTone = 'safe' | 'warn' | 'danger';
export type CheckStatus = 'pass' | 'warn' | 'fail';

export interface RiskCheck {
  name: string;
  status: CheckStatus;
  detail: string;
}

export interface RiskProfile {
  id: 'verified' | 'unverified' | 'redflag';
  name: string;
  score: number;
  level: string;
  tone: RiskTone;
  tokenLabel: string;
  issuerHint: string;
  checks: readonly RiskCheck[];
}

export const RISK_PROFILES: readonly RiskProfile[] = [
  {
    id: 'verified',
    name: 'Verified Issuer',
    score: 14,
    level: 'Low risk',
    tone: 'safe',
    tokenLabel: 'Sample · Verified',
    issuerHint: 'rVrf...7kQ2',
    checks: [
      { name: 'Domain TOML verified', status: 'pass', detail: 'rhyzlo-verified.org' },
      { name: 'Master key / blackhole', status: 'pass', detail: 'Disabled' },
      { name: 'Freeze & clawback flags', status: 'pass', detail: 'None set' },
      { name: 'Top-10 holder share', status: 'pass', detail: '12% spread' },
    ],
  },
  {
    id: 'unverified',
    name: 'Unverified Token',
    score: 52,
    level: 'Caution',
    tone: 'warn',
    tokenLabel: 'Sample · Unverified',
    issuerHint: 'rUnv...3mP9',
    checks: [
      { name: 'Domain TOML verified', status: 'warn', detail: 'Missing' },
      { name: 'Master key / blackhole', status: 'warn', detail: 'Active' },
      { name: 'Freeze & clawback flags', status: 'pass', detail: 'None set' },
      { name: 'Top-10 holder share', status: 'warn', detail: '48% held' },
    ],
  },
  {
    id: 'redflag',
    name: 'Red-Flag Clone',
    score: 88,
    level: 'High risk',
    tone: 'danger',
    tokenLabel: 'Sample · High risk',
    issuerHint: 'rCln...9xZ4',
    checks: [
      { name: 'Domain TOML verified', status: 'fail', detail: 'Mismatch' },
      { name: 'Master key / blackhole', status: 'fail', detail: 'Funded <48h' },
      { name: 'Freeze & clawback flags', status: 'fail', detail: 'Both enabled' },
      { name: 'Top-10 holder share', status: 'fail', detail: '91% concentrated' },
    ],
  },
];

/* Semantic status colours — each clears 4.5:1 on Rhyzlo's #0D0F13 / #07080A surfaces and is
   always paired with a glyph + text label, never used alone. */
const TONE: Record<RiskTone, { color: string; glyph: string }> = {
  safe: { color: '#22C38E', glyph: '✓' },
  warn: { color: '#F59E0B', glyph: '!' },
  danger: { color: '#EF4444', glyph: '✕' },
};

const STATUS: Record<CheckStatus, { tone: RiskTone; label: string }> = {
  pass: { tone: 'safe', label: 'Pass' },
  warn: { tone: 'warn', label: 'Warning' },
  fail: { tone: 'danger', label: 'Fail' },
};

/* Gauge geometry (SVG user units). The arc runs clockwise from 0 (left) to 100 (right). */
const CX = 130;
const CY = 122;
const R = 96;

function polar(radius: number, pct: number): [number, number] {
  const angle = Math.PI * (1 - pct / 100);
  return [
    Math.round((CX + radius * Math.cos(angle)) * 100) / 100,
    Math.round((CY - radius * Math.sin(angle)) * 100) / 100,
  ];
}

function arc(radius: number, from: number, to: number): string {
  const [x1, y1] = polar(radius, from);
  const [x2, y2] = polar(radius, to);
  return `M${x1} ${y1}A${radius} ${radius} 0 0 1 ${x2} ${y2}`;
}

const TRACK = arc(R, 0, 100);
const BANDS = [
  { d: arc(R - 13, 0, 33), color: TONE.safe.color },
  { d: arc(R - 13, 34, 66), color: TONE.warn.color },
  { d: arc(R - 13, 67, 100), color: TONE.danger.color },
];
const TICKS = Array.from({ length: 21 }, (_, i) => {
  const pct = i * 5;
  const major = pct % 25 === 0;
  const [x1, y1] = polar(R + 9, pct);
  const [x2, y2] = polar(R + (major ? 17 : 13), pct);
  return { pct, major, x1, y1, x2, y2 };
});
const [INDEX_X, INDEX_Y] = polar(R, 0);

function Glyph({ tone, size = 'sm' }: { tone: RiskTone; size?: 'sm' | 'md' }): ReactElement {
  const { color, glyph } = TONE[tone];
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-data leading-none font-semibold ${
        size === 'md' ? 'size-5 text-[0.6875rem]' : 'size-[1.125rem] text-[0.625rem]'
      }`}
      style={{ color, borderColor: `color-mix(in oklab, ${color} 55%, transparent)` }}
    >
      {glyph}
    </span>
  );
}

export default function RhyzloRiskModel(): ReactElement {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const gaugeRef = useRef<SVGSVGElement>(null);
  const baseId = useId();

  const profile = RISK_PROFILES[active] ?? RISK_PROFILES[0];
  if (!profile) throw new Error('RhyzloRiskModel requires at least one profile');
  const tone = TONE[profile.tone];
  const panelId = `${baseId}-panel`;
  const tabId = (i: number): string => `${baseId}-tab-${i}`;

  /* Wake the arc once, the first time it scrolls into view. The SSR / no-JS / reduced-motion
     render is already the final frame; we only "rewind" it when it is still off-screen at
     hydration, so the reader never sees it jump backwards. */
  useEffect(() => {
    const el = gaugeRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    el.dataset.asleep = '';
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        requestAnimationFrame(() => {
          delete el.dataset.asleep;
        });
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.asleep;
    };
  }, []);

  const select = (index: number, focus: boolean): void => {
    setActive(index);
    if (focus) tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const last = RISK_PROFILES.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  };

  const gaugeStyle = {
    '--rz-offset': 100 - profile.score,
    '--rz-turn': `${profile.score * 1.8}deg`,
    '--rz-tone': tone.color,
  } as CSSProperties;

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-p-muted">Working model · Risk engine</p>
        <span className="font-data rounded-full border border-p-border px-2.5 py-0.5 text-[0.6875rem] tracking-wide text-p-muted">
          Illustrative
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Sample token profiles"
        className="grid grid-cols-3 gap-px border border-p-border bg-p-border"
      >
        {RISK_PROFILES.map((item, i) => {
          const selected = i === active;
          return (
            <button
              key={item.id}
              ref={(node) => {
                tabRefs.current[i] = node;
              }}
              id={tabId(i)}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(i, false)}
              onKeyDown={(event) => onTabKeyDown(event, i)}
              className={`rz-tab flex min-h-[44px] items-center justify-center gap-1.5 px-2 py-2 text-center text-[0.8125rem] leading-tight font-medium transition-colors duration-150 ${
                selected ? 'bg-p-surface text-p-fg' : 'bg-p-bg text-p-muted hover:text-p-fg'
              }`}
              data-selected={selected || undefined}
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full transition-opacity duration-150"
                style={{ background: TONE[item.tone].color, opacity: selected ? 1 : 0.45 }}
              />
              {item.name}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(active)}
        className="flex flex-1 flex-col gap-4 border border-p-border bg-p-bg/70 p-4 sm:p-5"
      >
        <div className="font-data flex items-center justify-between gap-3 text-[0.6875rem] text-p-muted">
          <span>{profile.tokenLabel}</span>
          <span>
            <span className="sr-only">Issuer </span>
            <span aria-hidden="true">issuer </span>
            {profile.issuerHint}
          </span>
        </div>

        <div className="relative mx-auto w-full max-w-[19rem]">
          <svg
            ref={gaugeRef}
            viewBox="0 0 260 142"
            className="rz-gauge block h-auto w-full"
            style={gaugeStyle}
            aria-hidden="true"
            focusable="false"
          >
            <path
              d={TRACK}
              fill="none"
              stroke="var(--p-border)"
              strokeWidth="12"
              strokeLinecap="butt"
            />
            {BANDS.map((band) => (
              <path
                key={band.color}
                d={band.d}
                fill="none"
                stroke={band.color}
                strokeWidth="1.5"
                opacity="0.45"
              />
            ))}
            <path
              className="rz-arc"
              d={TRACK}
              pathLength={100}
              fill="none"
              strokeWidth="12"
              strokeDasharray="100 100"
            />
            {TICKS.map((t) => (
              <line
                key={t.pct}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.major ? 'var(--p-fg)' : 'var(--p-muted)'}
                strokeWidth={t.major ? 1.5 : 0.75}
                opacity={t.major ? 0.9 : 0.6}
              />
            ))}
            <g className="rz-index">
              <circle
                cx={INDEX_X}
                cy={INDEX_Y}
                r="7.5"
                fill="var(--p-fg)"
                stroke="var(--p-bg)"
                strokeWidth="3"
              />
            </g>
            <text
              x="34"
              y="139"
              textAnchor="middle"
              className="font-data"
              fill="var(--p-muted)"
              fontSize="9"
            >
              0
            </text>
            <text
              x="226"
              y="139"
              textAnchor="middle"
              className="font-data"
              fill="var(--p-muted)"
              fontSize="9"
            >
              100
            </text>
          </svg>

          <div className="absolute inset-x-0 bottom-[2%] flex flex-col items-center gap-1.5">
            <p className="font-data flex items-baseline leading-none" data-testid="risk-score">
              <span className="text-[2.75rem] font-medium tracking-tight text-p-fg">
                {profile.score}
              </span>
              <span className="ml-0.5 text-sm text-p-muted">/100</span>
            </p>
            <p
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
              style={{
                color: tone.color,
                borderColor: `color-mix(in oklab, ${tone.color} 45%, transparent)`,
                background: `color-mix(in oklab, ${tone.color} 10%, transparent)`,
              }}
            >
              <span aria-hidden="true" className="font-data">
                {tone.glyph}
              </span>
              {profile.level}
            </p>
          </div>
        </div>

        <ul aria-label="On-chain signals" className="border-t border-p-border">
          {profile.checks.map((check) => {
            const status = STATUS[check.status];
            return (
              <li
                key={check.name}
                className="flex min-h-9 items-center gap-3 border-b border-p-border py-2 text-[0.8125rem]"
              >
                <Glyph tone={status.tone} />
                <span className="sr-only">{status.label}: </span>
                <span className="min-w-0 flex-1 text-p-fg">{check.name}</span>
                <span className="font-data text-right text-xs text-p-muted">{check.detail}</span>
              </li>
            );
          })}
        </ul>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {`${profile.name} sample: risk score ${profile.score} out of 100, ${profile.level}.`}
        </p>
      </div>

      <figcaption className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[0.8125rem] text-p-muted">
        <span>Illustrative scenarios —</span>
        <a
          href="https://rhyzlo.com/report"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link inline-flex min-h-[44px] items-center font-medium text-p-accent"
        >
          Run live check on rhyzlo.com/report
          <span aria-hidden="true" className="font-data ml-1">
            ↗
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </>
  );
}
