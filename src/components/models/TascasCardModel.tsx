import { useState, type ReactElement } from 'react';

/**
 * Working model · TascasGuide card.
 *
 * Four real, verified spots from tascasguide.github.io on a guide card that flips to a hand-drawn
 * map of Northern Portugal ("de Coimbra para cima"). Pure React + SVG + CSS; the flip and pin
 * motion live in `global.css` (`.tc-*`) and collapse to an instant switch under reduced motion.
 */

export interface TascaSpot {
  id: string;
  name: string;
  city: 'Porto' | 'Coimbra';
  price: string;
  dishes: string;
  note: string;
  closed: string;
  cashOnly: boolean;
  address: string;
  coords: string;
  lat: number;
  lon: number;
  /** Position on the mini-map, in % of the projected Northern Portugal frame. */
  mapX: number;
  mapY: number;
}

export const TASCA_SPOTS: readonly TascaSpot[] = [
  {
    id: 'adega-rio-douro',
    name: 'Adega Rio Douro (Casa Piedade)',
    city: 'Porto',
    price: '€5–11',
    dishes: 'Sopa · Peixe do dia · Tinto da casa',
    note: 'Dona Piedade há 40+ anos ao balcão, vista para o Douro, fado vadio às terças.',
    closed: 'Sunday',
    cashOnly: false,
    address: 'Rua do Ouro 223, Porto',
    coords: '41.1481° N, 8.6494° W',
    lat: 41.14812,
    lon: -8.64935,
    mapX: 43,
    mapY: 54,
  },
  {
    id: 'ze-manel-dos-ossos',
    name: 'Zé Manel dos Ossos',
    city: 'Coimbra',
    price: '€15–22',
    dishes: 'Ossos · Feijão · Cabrito',
    note: 'Minúsculo, paredes cobertas de dedicatórias. Chegar cedo ou esperar na rua.',
    closed: 'Sunday',
    cashOnly: false,
    address: 'Beco do Forno 10-12, Coimbra',
    coords: '40.2079° N, 8.4302° W',
    lat: 40.20785,
    lon: -8.43015,
    mapX: 48,
    mapY: 86,
  },
  {
    id: 'conga',
    name: 'Conga — Casa das Bifanas',
    city: 'Porto',
    price: '€5–10',
    dishes: 'Bifana à moda do Porto (€2,30)',
    note: 'Meio século, ~800 bifanas por dia. Pede-se ao balcão e come-se de pé.',
    closed: 'Sun & Mon',
    cashOnly: false,
    address: 'Rua do Bonjardim 314, Porto',
    coords: '41.1490° N, 8.6094° W',
    lat: 41.14896,
    lon: -8.60937,
    mapX: 45,
    mapY: 53,
  },
  {
    id: 'cervejaria-borges',
    name: 'Café Cervejaria Borges',
    city: 'Coimbra',
    price: '€5–9',
    dishes: 'Bifana',
    note: 'A bifana lendária de Coimbra (antiga Leitaria do Castelo). Come-se ao balcão.',
    closed: 'Sunday',
    cashOnly: true,
    address: 'Av. Marnoco e Sousa 5, Coimbra',
    coords: '40.2033° N, 8.4192° W',
    lat: 40.20331,
    lon: -8.41917,
    mapX: 49,
    mapY: 87,
  },
];

export const TOTAL_VERIFIED_SPOTS = 222;

export function mapsHref(spot: Pick<TascaSpot, 'lat' | 'lon'>): string {
  return `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`;
}

const pad = (n: number): string => String(n).padStart(2, '0');

/* Azulejo palette — gold is decorative only (it fails contrast as text on white). */
const TINT = '#E9EDFB';
const GOLD = '#F5C518';

/* Map frame: x is stretched by 1.125 so the projection keeps its real proportions. */
const SX = 1.125;
const COAST =
  'M43 14L42.7 29.5L43.5 35.6L44.5 41L45.3 46.1L46.6 50.9L47.6 53.9L48.3 59L47.1 65.2L45.8 71.3L44.5 78.4L42.7 87.9L40.7 101';
const PORTUGAL = `M42.7 29.5L45.8 26.7L48.6 24L53.5 22.3L58.4 21.3L61.2 25.7L63 31.2L68.1 29.8L75.3 29.5L80.4 26.7L88.1 26.7L93.2 27.1L97.1 25.7L102.2 28.4L106.1 35.9L109.4 42L103.5 48.8L98.6 52.2L92.5 58L93.7 65.8L95.8 76L92 84.5L93.2 101L40.7 101L42.7 87.9L44.5 78.4L45.8 71.3L47.1 65.2L48.3 59L47.6 53.9L46.6 50.9L45.3 46.1L44.5 41L43.5 35.6Z`;
const BORDER =
  'M42.7 29.5L45.8 26.7L48.6 24L53.5 22.3L58.4 21.3L61.2 25.7L63 31.2L68.1 29.8L75.3 29.5L80.4 26.7L88.1 26.7L93.2 27.1L97.1 25.7L102.2 28.4L106.1 35.9L109.4 42L103.5 48.8L98.6 52.2L92.5 58L93.7 65.8L95.8 76L92 84.5L93.2 101';
const OCEAN = `${COAST}L24 101L24 14Z`;
const DOURO =
  'M47.6 53.9C50 55 52 55.6 57.3 56.3S60 55 62.5 55 68 53.4 70.4 53.6 74 52 76.6 52.6 80 55.2 81.7 55 85 54.2 87.9 54.6 91 57.6 92.5 58';
const MONDEGO =
  'M42.7 87.9C45 87.6 46 87.5 47.1 87.3S51 86.4 52.2 86.2 55.6 84.9 57.3 83.5 59.4 81.6 61.2 81.1 65.5 78.2 67.6 77.7 72 78.6 75.3 79.4';

interface MapPlace {
  label: string;
  x: number;
  y: number;
  anchor: 'start' | 'middle' | 'end';
  dx: number;
  dy: number;
}

const PLACES: readonly MapPlace[] = [
  { label: 'Viana', x: 43.7, y: 35.6, anchor: 'start', dx: 2.6, dy: 1.3 },
  { label: 'Porto', x: 48.4, y: 54, anchor: 'end', dx: -3.2, dy: 1.3 },
  { label: 'Coimbra', x: 54, y: 86.5, anchor: 'middle', dx: 0, dy: 6.4 },
];

function NorthMap({ spot, pinKey }: { spot: TascaSpot; pinKey: string }): ReactElement {
  const px = spot.mapX * SX;
  const py = spot.mapY;
  return (
    <svg
      viewBox="24 14 88 86"
      className="block h-auto w-full"
      role="img"
      aria-label={`Map of Northern Portugal with ${spot.name} marked in ${spot.city}`}
    >
      <rect x="24" y="14" width="88" height="87" fill="#EEEDE8" />
      <path d={PORTUGAL} fill="#FFFFFF" />
      <path d={OCEAN} fill={TINT} />
      {[24, 36, 48, 60, 72, 84].map((y) => (
        <path
          key={y}
          d={`M35.6 ${y}q1.2-1 2.4 0t2.4 0`}
          fill="none"
          stroke="var(--p-accent)"
          strokeWidth="0.35"
          opacity="0.35"
        />
      ))}
      <path
        d={BORDER}
        fill="none"
        stroke="var(--p-muted)"
        strokeWidth="0.45"
        strokeDasharray="1.4 1.1"
        opacity="0.7"
      />
      <path
        d={COAST}
        fill="none"
        stroke="var(--p-accent)"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      <path
        d={DOURO}
        fill="none"
        stroke="var(--p-accent)"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d={MONDEGO}
        fill="none"
        stroke="var(--p-accent)"
        strokeWidth="0.6"
        strokeLinecap="round"
        opacity="0.8"
      />

      <g className="font-data" fill="var(--p-muted)" fontSize="3.4">
        <text x="30" y="62" transform="rotate(-90 30 62)" textAnchor="middle" letterSpacing="0.6">
          ATLÂNTICO
        </text>
        <text x="96" y="20.5" textAnchor="middle" letterSpacing="0.6">
          ESPANHA
        </text>
        <text x="72" y="50.6" textAnchor="middle" fontStyle="italic" fill="var(--p-accent)">
          Douro
        </text>
        <text x="70" y="75.2" textAnchor="middle" fontStyle="italic" fill="var(--p-accent)">
          Mondego
        </text>
      </g>

      {PLACES.map((place) => (
        <g key={place.label}>
          <circle
            cx={place.x}
            cy={place.y}
            r="1.1"
            fill="#FFFFFF"
            stroke="var(--p-fg)"
            strokeWidth="0.5"
          />
          <text
            x={place.x + place.dx}
            y={place.y + place.dy}
            textAnchor={place.anchor}
            className="font-data"
            fill="var(--p-fg)"
            fontSize="3.8"
          >
            {place.label}
          </text>
        </g>
      ))}

      {TASCA_SPOTS.filter((s) => s.id !== spot.id).map((s) => (
        <circle
          key={s.id}
          cx={s.mapX * SX}
          cy={s.mapY}
          r="0.9"
          fill="var(--p-accent)"
          opacity="0.45"
        />
      ))}

      <g key={pinKey} transform={`translate(${px} ${py})`}>
        <circle className="tc-pin-pulse" r="2.4" fill="none" stroke={GOLD} strokeWidth="0.8" />
        <g className="tc-pin">
          <path
            d="M0 0C-1.3-2.6-3.6-4.4-3.6-7.2a3.6 3.6 0 1 1 7.2 0C3.6-4.4 1.3-2.6 0 0Z"
            fill="var(--p-accent)"
            stroke="#FFFFFF"
            strokeWidth="0.7"
          />
          <circle cy="-7.2" r="1.45" fill={GOLD} />
        </g>
      </g>
    </svg>
  );
}

export default function TascasCardModel(): ReactElement {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<'card' | 'map'>('card');
  const [mapVisits, setMapVisits] = useState(0);

  const spot = TASCA_SPOTS[index] ?? TASCA_SPOTS[0];
  if (!spot) throw new Error('TascasCardModel requires at least one spot');
  const isMap = view === 'map';
  const count = TASCA_SPOTS.length;

  const toggleView = (): void => {
    if (!isMap) setMapVisits((n) => n + 1);
    setView(isMap ? 'card' : 'map');
  };

  const next = (): void => setIndex((i) => (i + 1) % count);

  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-p-muted">Working model · Guide card</p>
        <p className="font-data text-xs text-p-muted">
          <span className="sr-only">Spot </span>
          <span data-testid="tasca-counter">{`${pad(index + 1)} / ${pad(count)}`}</span>
        </p>
      </div>

      <div className="tc-scene @container flex-1">
        <div className="tc-card min-h-[19rem]" data-flipped={isMap || undefined}>
          {/* Front — the guide card */}
          <article
            className="tc-face tc-front flex flex-col gap-4 p-5 sm:p-6"
            inert={isMap}
            aria-hidden={isMap}
            aria-label={`${spot.name}, ${spot.city}`}
          >
            <div className="flex items-center justify-between gap-3">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-p-accent"
                style={{ background: TINT }}
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-p-accent" />
                {spot.city}
                <span className="sr-only">, Norte</span>
              </span>
              <span className="font-data border border-p-border px-2 py-0.5 text-xs text-p-fg">
                <span className="sr-only">Price per person </span>
                {spot.price}
              </span>
            </div>

            <p
              lang="pt"
              className="font-display text-[clamp(1.5rem,1.25rem+1vw,1.875rem)] leading-[1.08] font-medium tracking-[-0.01em] text-p-fg"
            >
              {spot.name}
            </p>

            <p className="text-sm text-p-fg">
              <span className="eyebrow mr-2 text-p-muted">Order</span>
              <span lang="pt">{spot.dishes}</span>
            </p>

            <blockquote
              lang="pt"
              className="border-l-2 pl-3 text-[0.9375rem] leading-relaxed text-p-fg/85 italic"
              style={{ borderColor: GOLD }}
            >
              {spot.note}
            </blockquote>

            <ul className="mt-auto flex flex-wrap items-center gap-2 border-t border-p-border pt-3 text-xs">
              <li className="font-data text-p-muted">
                Closed <span className="text-p-fg">{spot.closed}</span>
              </li>
              {spot.cashOnly && (
                <li className="font-data rounded-sm border border-p-fg px-1.5 py-0.5 font-medium text-p-fg">
                  Cash only
                </li>
              )}
            </ul>
          </article>

          {/* Back — the mini-map */}
          <div
            className="tc-face tc-back grid content-start gap-4 p-4 @xs:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @xs:items-center sm:p-5"
            inert={!isMap}
            aria-hidden={!isMap}
          >
            <div className="mx-auto w-full max-w-[12.5rem] overflow-hidden border border-p-border @xs:max-w-[15rem]">
              <NorthMap spot={spot} pinKey={`${spot.id}-${mapVisits}`} />
            </div>
            <div className="flex flex-col gap-3">
              <p className="eyebrow text-p-muted">Morada</p>
              <p lang="pt" className="font-display text-lg leading-snug font-medium text-p-fg">
                {spot.name}
              </p>
              <address className="text-sm text-p-fg not-italic">{spot.address}</address>
              <p className="font-data text-xs text-p-muted">{spot.coords}</p>
              <a
                href={mapsHref(spot)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary self-start text-sm"
              >
                Open in Google Maps
                <span aria-hidden="true" className="btn-glyph btn-glyph-up">
                  ↗
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={isMap}
          onClick={toggleView}
          className="btn btn-secondary w-full"
        >
          {isMap ? 'Back to card' : 'See on map'}
        </button>
        <button type="button" onClick={next} className="btn btn-primary w-full">
          Next tasca
          <span aria-hidden="true" className="btn-glyph btn-glyph-move">
            →
          </span>
        </button>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Tasca ${index + 1} of ${count}: ${spot.name}, ${spot.city}.`}
      </p>

      <figcaption className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[0.8125rem] text-p-muted">
        <span>
          {count} of {TOTAL_VERIFIED_SPOTS} verified spots —
        </span>
        <a
          href="https://tascasguide.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link inline-flex min-h-[44px] items-center font-medium text-p-accent"
        >
          Explore full map on tascasguide.github.io
          <span aria-hidden="true" className="font-data ml-1">
            ↗
          </span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </>
  );
}
