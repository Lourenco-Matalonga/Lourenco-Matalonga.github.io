import { AlertTriangle, ArrowUpRight, Check, X, type LucideIcon } from 'lucide-react';
import {
  useCallback,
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
 * named XRPL tokens), a 0–100 risk arc banded on Rhyzlo's real thresholds (0–30 low, 31–60
 * caution, 61–100 high) and the on-chain signals behind the score.
 * Pure React + SVG + CSS; the arc's motion lives in `global.css` (`.rz-*`), and the score numeral
 * counts in step with it via requestAnimationFrame. The panel's `--rz-tone` is a registered
 * `<color>` property, so switching profiles tints the instrument well smoothly.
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
    issuerHint: 'rVrf…7kQ2',
    checks: [
      { name: 'Domain TOML', status: 'pass', detail: 'Verified' },
      { name: 'Issuer key & age', status: 'pass', detail: 'Blackholed' },
      { name: 'Freeze & clawback', status: 'pass', detail: 'Disabled' },
      { name: 'Top-10 holders', status: 'pass', detail: '12%' },
    ],
  },
  {
    id: 'unverified',
    name: 'Unverified Token',
    score: 52,
    level: 'Caution',
    tone: 'warn',
    tokenLabel: 'Sample · Unverified',
    issuerHint: 'rUnv…3mP9',
    checks: [
      { name: 'Domain TOML', status: 'warn', detail: 'Missing' },
      { name: 'Issuer key & age', status: 'warn', detail: 'Active key' },
      { name: 'Freeze & clawback', status: 'pass', detail: 'Disabled' },
      { name: 'Top-10 holders', status: 'warn', detail: '48%' },
    ],
  },
  {
    id: 'redflag',
    name: 'Red-Flag Clone',
    score: 88,
    level: 'High risk',
    tone: 'danger',
    tokenLabel: 'Sample · High risk',
    issuerHint: 'rCln…9xZ4',
    checks: [
      { name: 'Domain TOML', status: 'fail', detail: 'Mismatch' },
      { name: 'Issuer key & age', status: 'fail', detail: 'New (<48h)' },
      { name: 'Freeze & clawback', status: 'fail', detail: 'Both set' },
      { name: 'Top-10 holders', status: 'fail', detail: '91%' },
    ],
  },
];

/** Rhyzlo's real score bands: 0–30 low / verified, 31–60 caution, 61–100 high risk. */
export const RISK_THRESHOLDS = [0, 30, 60, 100] as const;

/** Checks the full rhyzlo.com report runs on top of the four shown here (20+ in total). */
export const MORE_CHECKS = 16;

export function toneForScore(score: number): RiskTone {
  if (score <= RISK_THRESHOLDS[1]) return 'safe';
  if (score <= RISK_THRESHOLDS[2]) return 'warn';
  return 'danger';
}

/* Semantic status colours: each clears 4.5:1 on Rhyzlo's night (#081013 / #0C171B) and native
   (#07080A / #0D0F13) surfaces (danger #F87171 is 6.6:1), and is always paired with an icon and
   a text label, never used alone. */
const TONE: Record<RiskTone, { color: string; Icon: LucideIcon }> = {
  safe: { color: '#22C38E', Icon: Check },
  warn: { color: '#F59E0B', Icon: AlertTriangle },
  danger: { color: '#F87171', Icon: X },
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
/* Crisp band hairlines on the real thresholds, with a hair gap at each boundary so no two
   colours ever overlap into a muddy blend. */
const BAND_GAP = 1.4;
const BANDS = [
  { d: arc(R - 13, 0, 30 - BAND_GAP), color: TONE.safe.color },
  { d: arc(R - 13, 30 + BAND_GAP, 60 - BAND_GAP), color: TONE.warn.color },
  { d: arc(R - 13, 60 + BAND_GAP, 100), color: TONE.danger.color },
];
const TICKS = Array.from({ length: 11 }, (_, i) => {
  const pct = i * 10;
  const major = (RISK_THRESHOLDS as readonly number[]).includes(pct);
  const [x1, y1] = polar(R + 9, pct);
  const [x2, y2] = polar(R + (major ? 17 : 13), pct);
  return { pct, major, x1, y1, x2, y2 };
});
const TICK_LABELS = RISK_THRESHOLDS.map((pct) => {
  const [x, y] = polar(R + 26, pct);
  return { pct, x, y: y + 3 };
});
const [INDEX_X, INDEX_Y] = polar(R, 0);

/* The numeral counts with the arc: same 550ms, an ease-out close to the arc's cubic-bezier. */
const COUNT_MS = 550;
const easeOut = (t: number): number => 1 - (1 - t) ** 4;

function motionAllowed(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    typeof window.requestAnimationFrame === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function Glyph({ tone }: { tone: RiskTone }): ReactElement {
  const { color, Icon } = TONE[tone];
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-5 shrink-0 items-center justify-center rounded-md"
      style={{
        color,
        background: `color-mix(in oklab, ${color} 14%, transparent)`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${color} 30%, transparent)`,
      }}
    >
      <Icon className="size-3" strokeWidth={2.5} />
    </span>
  );
}

export default function RhyzloRiskModel(): ReactElement {
  const [active, setActive] = useState(0);
  /** The numeral while it is counting; `null` means "show the real score". */
  const [counting, setCounting] = useState<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const gaugeRef = useRef<SVGSVGElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef<number>(RISK_PROFILES[0]?.score ?? 0);
  const targetRef = useRef<number>(RISK_PROFILES[0]?.score ?? 0);
  const rafRef = useRef(0);
  const baseId = useId();

  const profile = RISK_PROFILES[active] ?? RISK_PROFILES[0];
  if (!profile) throw new Error('RhyzloRiskModel requires at least one profile');
  const tone = TONE[profile.tone];
  const panelId = `${baseId}-panel`;
  const tabId = (i: number): string => `${baseId}-tab-${i}`;
  const shownScore = counting ?? profile.score;

  /** Count the numeral from whatever is on screen to `target`, in step with the arc. */
  const countTo = useCallback((target: number): void => {
    cancelAnimationFrame(rafRef.current);
    const from = shownRef.current;
    if (from === target || !motionAllowed()) {
      shownRef.current = target;
      setCounting(null);
      return;
    }
    const start = performance.now();
    const step = (now: number): void => {
      const t = Math.min(1, (now - start) / COUNT_MS);
      const value = Math.round(from + (target - from) * easeOut(t));
      shownRef.current = value;
      setCounting(t < 1 ? value : null);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };
    setCounting(from);
    rafRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    targetRef.current = profile.score;
  }, [profile.score]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  /* Wake the model once, the first time it scrolls into view: the arc sweeps, the numeral counts
     up and the signal rows stagger in. The SSR / no-JS / reduced-motion render is already the
     final frame; we only "rewind" it when it is still off-screen at hydration, so the reader
     never sees it jump backwards. */
  useEffect(() => {
    const gauge = gaugeRef.current;
    const panel = panelRef.current;
    if (!gauge || !panel || typeof IntersectionObserver === 'undefined') return;
    if (!motionAllowed()) return;
    const rect = gauge.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) return;

    panel.dataset.asleep = '';
    let frame = requestAnimationFrame(() => {
      shownRef.current = 0;
      setCounting(0);
    });
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        io.disconnect();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          delete panel.dataset.asleep;
          shownRef.current = 0;
          countTo(targetRef.current);
        });
      },
      { threshold: 0.6 },
    );
    io.observe(gauge);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      delete panel.dataset.asleep;
    };
  }, [countTo]);

  const select = (index: number, focus: boolean): void => {
    const next = RISK_PROFILES[index];
    if (!next) return;
    setActive(index);
    if (!panelRef.current?.hasAttribute('data-asleep')) countTo(next.score);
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
  } as CSSProperties;
  const ToneIcon = tone.Icon;

  return (
    <>
      <p className="eyebrow text-p-muted">Working model · Risk engine</p>

      <div
        role="tablist"
        aria-label="Sample token profiles"
        className="grid grid-cols-3 gap-1 rounded-xl border border-p-border bg-[color-mix(in_oklab,var(--p-fg)_4%,var(--p-bg))] p-1"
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
              className={`rz-tab flex min-h-[44px] items-center justify-center gap-2 rounded-[9px] px-2 py-2 text-center text-[0.8125rem] leading-tight font-medium transition-colors duration-150 ${
                selected ? 'text-p-fg' : 'text-p-muted hover:text-p-fg'
              }`}
              data-selected={selected || undefined}
            >
              <span
                aria-hidden="true"
                className="rz-dot size-1.5 shrink-0 rounded-full transition-opacity duration-150"
                style={{
                  background: TONE[item.tone].color,
                  color: TONE[item.tone].color,
                  opacity: selected ? 1 : 0.45,
                }}
              />
              {item.name}
            </button>
          );
        })}
      </div>

      <div
        ref={panelRef}
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(active)}
        tabIndex={0}
        className="rz-panel flex flex-1 flex-col gap-4 overflow-hidden rounded-2xl border border-p-border bg-p-surface p-4 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--p-fg)_7%,transparent)] sm:p-5"
        style={{ '--rz-tone': tone.color } as CSSProperties}
      >
        <div className="font-data flex items-center justify-between gap-3 text-[0.6875rem] text-p-muted">
          <span>{profile.tokenLabel}</span>
          <span className="whitespace-nowrap">
            <span className="sr-only">Issuer </span>
            <span aria-hidden="true">issuer </span>
            {profile.issuerHint}
          </span>
        </div>

        <div className="rz-well relative mx-auto w-full max-w-[19rem] rounded-xl">
          <svg
            ref={gaugeRef}
            viewBox="0 0 260 142"
            className="rz-gauge block h-auto w-full overflow-visible"
            style={gaugeStyle}
            aria-hidden="true"
            focusable="false"
          >
            <path
              d={TRACK}
              fill="none"
              stroke="color-mix(in oklab, var(--p-fg) 8%, var(--p-surface))"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {BANDS.map((band) => (
              <path
                key={band.color}
                d={band.d}
                fill="none"
                stroke={band.color}
                strokeWidth="2"
                strokeLinecap="round"
                opacity="0.85"
              />
            ))}
            <path
              className="rz-arc"
              d={TRACK}
              pathLength={100}
              fill="none"
              strokeWidth="12"
              strokeLinecap="round"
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
                strokeLinecap="round"
                opacity={t.major ? 0.85 : 0.5}
              />
            ))}
            <g className="rz-index">
              <circle
                cx={INDEX_X}
                cy={INDEX_Y}
                r="7.5"
                fill="var(--p-fg)"
                stroke="var(--p-surface)"
                strokeWidth="3"
              />
            </g>
            {TICK_LABELS.map((label) => (
              <text
                key={label.pct}
                x={label.x}
                y={label.y}
                textAnchor="middle"
                className="font-data"
                fill="var(--p-muted)"
                fontSize="9"
              >
                {label.pct}
              </text>
            ))}
          </svg>

          <div className="absolute inset-x-0 bottom-[2%] flex flex-col items-center gap-2">
            {/* The digits sit exactly on the gauge's vertical axis; `/100` hangs off their right
                edge without pulling them off-centre. */}
            <p className="relative leading-none" data-testid="risk-score">
              <span className="block text-[2.75rem] font-semibold tracking-[-0.04em] text-p-fg tabular-nums">
                {shownScore}
              </span>
              <span className="font-data absolute bottom-1 left-full ml-1 text-sm text-p-muted">
                /100
              </span>
            </p>
            <p
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                color: tone.color,
                background: `color-mix(in oklab, ${tone.color} 12%, transparent)`,
                boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${tone.color} 35%, transparent)`,
              }}
            >
              <ToneIcon aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
              {profile.level}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-p-border bg-p-bg">
          <ul aria-label="On-chain signals">
            {profile.checks.map((check, i) => {
              const status = STATUS[check.status];
              return (
                <li
                  key={check.name}
                  className="rz-signal flex min-h-10 items-center gap-3 border-b border-p-border bg-p-bg px-3 py-2 text-[0.8125rem]"
                  style={{ '--i': i } as CSSProperties}
                >
                  <Glyph tone={status.tone} />
                  <span className="sr-only">{status.label}: </span>
                  <span className="min-w-0 flex-1 text-p-fg">{check.name}</span>
                  <span className="font-data text-right text-xs whitespace-nowrap text-p-muted">
                    {check.detail}
                  </span>
                </li>
              );
            })}
          </ul>
          <a
            href="https://rhyzlo.com/report"
            target="_blank"
            rel="noopener noreferrer"
            className="rz-signal group flex min-h-[44px] items-center justify-between gap-3 bg-p-bg px-3 py-2 text-[0.8125rem] font-medium text-p-accent hover:bg-[color-mix(in_oklab,var(--p-accent)_8%,var(--p-bg))]"
            style={{ '--i': profile.checks.length } as CSSProperties}
          >
            <span>
              <span className="font-data">+{MORE_CHECKS}</span> more on-chain checks in the full
              report
            </span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px"
              strokeWidth={2}
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>

        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {`${profile.name} sample: risk score ${profile.score} out of 100, ${profile.level}.`}
        </p>
      </div>

      <figcaption className="text-[0.8125rem] leading-relaxed text-p-muted">
        Illustrative samples, not real tokens. Bands follow Rhyzlo’s real thresholds:{' '}
        <span className="font-data whitespace-nowrap">0–30</span> low,{' '}
        <span className="font-data whitespace-nowrap">31–60</span> caution,{' '}
        <span className="font-data whitespace-nowrap">61–100</span> high.
      </figcaption>
    </>
  );
}
