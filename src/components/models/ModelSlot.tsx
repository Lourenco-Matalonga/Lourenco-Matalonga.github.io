import type { ReactElement } from 'react';
import type { ModelId } from '../../lib/schema';

export interface ModelSlotProps {
  projectModelId: ModelId;
  /** Project title, used for the accessible name of the figure. */
  title: string;
}

interface ModelMeta {
  kicker: string;
  caption: string;
  Schematic: () => ReactElement;
}

/**
 * Static schematic for the Rhyzlo risk model: a 0–100 dial with its scale ticks.
 * Deliberately shows no score — it is a drawing of the instrument, not fake data.
 */
function RiskDialSchematic(): ReactElement {
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const angle = Math.PI * (1 - i / 20);
    const inner = i % 5 === 0 ? 70 : 76;
    return {
      key: i,
      x1: 100 + inner * Math.cos(angle),
      y1: 100 - inner * Math.sin(angle),
      x2: 100 + 84 * Math.cos(angle),
      y2: 100 - 84 * Math.sin(angle),
      major: i % 5 === 0,
    };
  });

  return (
    <svg
      viewBox="0 0 200 120"
      className="w-full max-w-[22rem]"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M24 100a76 76 0 0 1 152 0"
        fill="none"
        style={{ stroke: 'var(--p-border)' }}
        strokeWidth="10"
      />
      {ticks.map((t) => (
        <line
          key={t.key}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          style={{ stroke: t.major ? 'var(--p-fg)' : 'var(--p-muted)' }}
          strokeWidth={t.major ? 1.5 : 0.75}
        />
      ))}
      <circle cx="100" cy="100" r="5" style={{ fill: 'var(--p-accent)' }} />
      <text
        x="24"
        y="116"
        textAnchor="middle"
        className="font-data"
        style={{ fill: 'var(--p-muted)' }}
        fontSize="8"
      >
        0
      </text>
      <text
        x="176"
        y="116"
        textAnchor="middle"
        className="font-data"
        style={{ fill: 'var(--p-muted)' }}
        fontSize="8"
      >
        100
      </text>
    </svg>
  );
}

/** Static schematic for the TascasGuide card model: a guide card on a dashed route. */
function RouteCardSchematic(): ReactElement {
  return (
    <svg
      viewBox="0 0 200 120"
      className="w-full max-w-[22rem]"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M8 104C40 96 44 64 76 60s52 24 84-4 28-40 32-44"
        fill="none"
        style={{ stroke: 'var(--p-accent)' }}
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <rect
        x="58"
        y="22"
        width="84"
        height="76"
        rx="3"
        style={{ fill: 'var(--p-surface)', stroke: 'var(--p-border)' }}
      />
      <rect
        x="66"
        y="30"
        width="68"
        height="10"
        style={{ fill: 'var(--p-accent)' }}
        opacity="0.12"
      />
      <rect x="66" y="48" width="52" height="4" style={{ fill: 'var(--p-fg)' }} opacity="0.7" />
      <rect x="66" y="58" width="60" height="3" style={{ fill: 'var(--p-muted)' }} opacity="0.5" />
      <rect x="66" y="65" width="44" height="3" style={{ fill: 'var(--p-muted)' }} opacity="0.5" />
      <rect x="66" y="80" width="68" height="10" rx="1.5" style={{ fill: 'var(--p-accent)' }} />
      <circle cx="8" cy="104" r="3" style={{ fill: 'var(--p-accent)' }} />
      <circle cx="192" cy="12" r="3" style={{ fill: 'var(--p-accent)' }} />
    </svg>
  );
}

const MODELS: Record<ModelId, ModelMeta> = {
  rhyzlo: {
    kicker: 'Working model · Risk engine',
    caption: '0–100 token risk score with every on-chain check broken out.',
    Schematic: RiskDialSchematic,
  },
  tascasguide: {
    kicker: 'Working model · Guide card',
    caption: 'A tasca card with price, closing day and one-tap directions.',
    Schematic: RouteCardSchematic,
  },
};

/**
 * Mount point for a project's interactive Working Model.
 *
 * Pass 1 renders a static, zero-JS schematic with a reserved footprint (no layout shift).
 * Pass 2 swaps the internals for the bespoke `RhyzloRiskModel` / `TascasCardModel`
 * islands while keeping this component's props and outer box stable.
 */
export default function ModelSlot({ projectModelId, title }: ModelSlotProps): ReactElement {
  const { kicker, caption, Schematic } = MODELS[projectModelId];

  return (
    <figure
      data-model-slot={projectModelId}
      aria-label={`${title} working model`}
      className="relative flex h-full min-h-[360px] flex-col justify-between gap-6 p-6 sm:p-8"
    >
      <p className="eyebrow" style={{ color: 'var(--p-muted)' }}>
        {kicker}
      </p>
      <div className="flex flex-1 items-center justify-center">
        <Schematic />
      </div>
      <figcaption className="max-w-[34ch] text-sm" style={{ color: 'var(--p-muted)' }}>
        {caption}
      </figcaption>
    </figure>
  );
}
