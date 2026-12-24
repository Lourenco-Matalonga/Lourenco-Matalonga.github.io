import { ArrowRight, ArrowUpRight, Map as MapIcon, RotateCcw } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactElement } from 'react';
import { TASCAS_CONSTELLATION } from '../../data/tascas-coords';

/**
 * Working model · TascasGuide card.
 *
 * Six real, verified spots from tascasguide.github.io, spread across the North, on a lamp-lit
 * paper guide card that flips to a cobalt-night map of Northern Portugal ("de Coimbra para
 * cima") carrying all 224 verified spots as a constellation. Both faces fill the stage frame
 * edge to edge (no card inside the frame); controls sit on a flush hairline strip below. Pure
 * React + SVG + CSS; the flip and pin motion live in `global.css` (`.tc-*`) and collapse to an
 * instant switch under reduced motion.
 */

export type TascaCity =
  'Porto' | 'Bragança' | 'Viana do Castelo' | 'Guimarães' | 'Aveiro' | 'Coimbra';

export interface TascaSpot {
  id: string;
  name: string;
  city: TascaCity;
  price: string;
  dishes: string;
  note: string;
  /** Closing day, in English (UI chrome is English; venue content stays Portuguese). */
  closed: string;
  cashOnly: boolean;
  address: string;
  coords: string;
  lat: number;
  lon: number;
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
  },
  {
    id: 'o-abel',
    name: 'O Abel',
    city: 'Bragança',
    price: '€15–20',
    dishes: 'Posta à Abel · Alheira · Cordeiro',
    note: 'Casa de família aberta em 1984, à porta do Montesinho. Posta de vitela na brasa com ervas.',
    closed: 'Wednesday',
    cashOnly: false,
    address: 'Rua do Sabor 3A, Gimonde, Bragança',
    coords: '41.8013° N, 6.6976° W',
    lat: 41.80132,
    lon: -6.69756,
  },
  {
    id: 'casa-primavera',
    name: 'Casa Primavera – Taberna Soares',
    city: 'Viana do Castelo',
    price: '€10–16',
    dishes: 'Pratos do dia · Vinho em jarras pintadas à mão',
    note: 'Tasca minhota de almoço, movimento de gente da terra. Simples e barato.',
    closed: 'Tuesday',
    cashOnly: false,
    address: 'Rua Góis Pinto 57, Viana do Castelo',
    coords: '41.6905° N, 8.8334° W',
    lat: 41.69051,
    lon: -8.83343,
  },
  {
    id: 'taberna-trovador',
    name: 'Taberna Trovador',
    city: 'Guimarães',
    price: '€15–19',
    dishes: 'Bochechas de porco · Moelas · Espetada',
    note: 'Taberna pequena junto à Alameda, petiscos para partilhar. Convém chegar cedo.',
    closed: 'Tuesday',
    cashOnly: true,
    address: 'Largo do Trovador 10, Guimarães',
    coords: '41.4406° N, 8.2936° W',
    lat: 41.44064,
    lon: -8.29357,
  },
  {
    id: 'o-telheiro',
    name: 'O Telheiro',
    city: 'Aveiro',
    price: '€20–25',
    dishes: 'Bacalhau na côdea · Caldeirada de enguias',
    note: 'Adega típica com 40+ anos, três salas e balcão. Cozinha de ria a preços de bairro.',
    closed: 'Monday',
    cashOnly: false,
    address: 'Largo da Praça do Peixe 20, Aveiro',
    coords: '40.6425° N, 8.6557° W',
    lat: 40.64249,
    lon: -8.65568,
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
  },
];

/** Verified spots on tascasguide.github.io (December 2026 edition). */
export const TOTAL_VERIFIED_SPOTS = 224;

export function mapsHref(spot: Pick<TascaSpot, 'lat' | 'lon'>): string {
  return `https://www.google.com/maps/search/?api=1&query=${spot.lat},${spot.lon}`;
}

/* -----------------------------------------------------------------------------------------
   Map projection. A local equirectangular projection anchored on Porto, in the SVG's user
   units: 34 units per degree of latitude (≈111 km) and 34·cos(41.2°) ≈ 25.6 per degree of
   longitude, so distances read true in both axes across the North.
   ----------------------------------------------------------------------------------------- */
const ORIGIN = { lat: 41.14812, lon: -8.64935, x: 48.4, y: 54 };
const UNITS_PER_DEG_LAT = 34;
const UNITS_PER_DEG_LON = 25.6;
/** SVG units per 50 km (50 / 111.2 km per degree × 34 units per degree). */
const FIFTY_KM = Math.round((50 / 111.2) * UNITS_PER_DEG_LAT * 10) / 10;

export function projectToMap(lat: number, lon: number): { x: number; y: number } {
  return {
    x: Math.round((ORIGIN.x + (lon - ORIGIN.lon) * UNITS_PER_DEG_LON) * 100) / 100,
    y: Math.round((ORIGIN.y + (ORIGIN.lat - lat) * UNITS_PER_DEG_LAT) * 100) / 100,
  };
}

/**
 * All 224 verified spots as one path of zero-length round-capped segments: a single DOM node
 * (about 3 KB of markup) instead of 224 circles. Drawn twice: a cobalt halo and a bright core.
 */
export const CONSTELLATION_PATH = TASCAS_CONSTELLATION.map(([lat, lon]) => {
  const { x, y } = projectToMap(lat, lon);
  return `M${x} ${y}h0`;
}).join('');

const pad = (n: number): string => String(n).padStart(2, '0');

/* Gold is decorative only (it fails contrast as text on paper). */
const GOLD = '#F5C518';

/* The map face is always cobalt night: paper never touches obsidian, and night never sits on
   paper without a card edge between them. */
const NIGHT = {
  frame: '#0B1236',
  land: '#111B4C',
  ocean: '#070B24',
  line: '#8FAAFF',
  label: '#EEF1FF',
  muted: '#8794CC',
  halo: '#3B6BFF',
  core: '#C9D6FF',
  pinCenter: '#0A1030',
} as const;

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
  lat: number;
  lon: number;
  anchor: 'start' | 'middle' | 'end';
  dx: number;
  dy: number;
}

const PLACES: readonly MapPlace[] = [
  { label: 'Viana', lat: 41.6932, lon: -8.8329, anchor: 'start', dx: 2.4, dy: 1.4 },
  { label: 'Porto', lat: 41.1496, lon: -8.611, anchor: 'end', dx: -2.6, dy: 1.4 },
  { label: 'Bragança', lat: 41.8061, lon: -6.7567, anchor: 'end', dx: -2.6, dy: 1.4 },
  { label: 'Coimbra', lat: 40.2033, lon: -8.4103, anchor: 'start', dx: 2.4, dy: 1.4 },
];

/* Map frame (SVG user units). */
const VIEW = { x: 24, y: 14, w: 88, h: 87 };

function NorthMap({ spot, pinKey }: { spot: TascaSpot; pinKey: string }): ReactElement {
  const pin = projectToMap(spot.lat, spot.lon);
  const scaleX = 94;
  const scaleY = 95.5;
  return (
    <svg
      viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
      className="block h-auto w-full"
      role="img"
      aria-label={`Map of Northern Portugal showing all ${TOTAL_VERIFIED_SPOTS} verified tascas, with ${spot.name} marked in ${spot.city}`}
    >
      <rect x={VIEW.x} y={VIEW.y} width={VIEW.w} height={VIEW.h} fill={NIGHT.frame} />
      <path d={PORTUGAL} fill={NIGHT.land} />
      <path d={OCEAN} fill={NIGHT.ocean} />
      {[30, 42, 66, 78, 90].map((y) => (
        <path
          key={y}
          d={`M35.6 ${y}q1.2-1 2.4 0t2.4 0`}
          fill="none"
          stroke={NIGHT.line}
          strokeWidth="0.35"
          opacity="0.3"
        />
      ))}
      <path
        d={BORDER}
        fill="none"
        stroke={NIGHT.muted}
        strokeWidth="0.45"
        strokeDasharray="1.4 1.1"
        opacity="0.75"
      />
      <path
        d={COAST}
        fill="none"
        stroke={NIGHT.line}
        strokeWidth="0.6"
        strokeLinejoin="round"
        opacity="0.85"
      />
      <path
        d={DOURO}
        fill="none"
        stroke={NIGHT.line}
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.6"
      />
      <path
        d={MONDEGO}
        fill="none"
        stroke={NIGHT.line}
        strokeWidth="0.55"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* All 224 verified spots: a soft cobalt halo under a bright core. */}
      <g className="tc-dots">
        <path
          d={CONSTELLATION_PATH}
          fill="none"
          stroke={NIGHT.halo}
          strokeOpacity="0.38"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d={CONSTELLATION_PATH}
          fill="none"
          stroke={NIGHT.core}
          strokeOpacity="0.9"
          strokeWidth="1"
          strokeLinecap="round"
          data-testid="tasca-constellation"
          data-count={TASCAS_CONSTELLATION.length}
        />
      </g>

      <g className="font-data" fill={NIGHT.muted} fontSize="3.2">
        <text x="30" y="62" transform="rotate(-90 30 62)" textAnchor="middle" letterSpacing="0.6">
          ATLÂNTICO
        </text>
        <text x="100" y="20.5" textAnchor="middle" letterSpacing="0.6">
          ESPANHA
        </text>
      </g>
      <g fill={NIGHT.line} fontSize="3.4" fontWeight="500" opacity="0.85">
        <text x="74" y="51" textAnchor="middle">
          Douro
        </text>
        <text x="70" y="75.6" textAnchor="middle">
          Mondego
        </text>
      </g>

      {PLACES.map((place) => {
        const { x, y } = projectToMap(place.lat, place.lon);
        return (
          <g key={place.label}>
            <circle
              cx={x}
              cy={y}
              r="1.1"
              fill={NIGHT.label}
              stroke={NIGHT.land}
              strokeWidth="0.5"
            />
            <text
              x={x + place.dx}
              y={y + place.dy}
              textAnchor={place.anchor}
              fill={NIGHT.label}
              fontSize="4"
              fontWeight="600"
              stroke={NIGHT.land}
              strokeWidth="1"
              paintOrder="stroke"
            >
              {place.label}
            </text>
          </g>
        );
      })}

      {/* North arrow */}
      <g transform="translate(30.5 20)" aria-hidden="true">
        <path d="M0 -4.2L2.1 1.6L0 0.5L-2.1 1.6Z" fill={NIGHT.label} />
        <text y="6.6" textAnchor="middle" className="font-data" fill={NIGHT.label} fontSize="3.4">
          N
        </text>
      </g>

      {/* 50 km scale bar */}
      <g aria-hidden="true">
        <path
          d={`M${scaleX} ${scaleY - 1}v1h${FIFTY_KM}v-1`}
          fill="none"
          stroke={NIGHT.label}
          strokeWidth="0.5"
        />
        <text
          x={scaleX + FIFTY_KM / 2}
          y={scaleY - 2.2}
          textAnchor="middle"
          className="font-data"
          fill={NIGHT.label}
          fontSize="3"
        >
          50 km
        </text>
      </g>

      <g key={pinKey} transform={`translate(${pin.x} ${pin.y})`}>
        <circle className="tc-pin-pulse" r="2.4" fill="none" stroke={GOLD} strokeWidth="0.8" />
        <g className="tc-pin" style={{ filter: `drop-shadow(0 0 1.6px ${GOLD})` }}>
          <path
            d="M0 0C-1.3-2.6-3.6-4.4-3.6-7.2a3.6 3.6 0 1 1 7.2 0C3.6-4.4 1.3-2.6 0 0Z"
            fill={GOLD}
            stroke={NIGHT.pinCenter}
            strokeWidth="0.5"
          />
          <circle cy="-7.2" r="1.45" fill={NIGHT.pinCenter} />
        </g>
      </g>
    </svg>
  );
}

export default function TascasCardModel(): ReactElement {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<'card' | 'map'>('card');
  const [mapVisits, setMapVisits] = useState(0);
  const [announcement, setAnnouncement] = useState('');
  const frontRef = useRef<HTMLElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const flipFocus = useRef(false);
  const sceneId = `${useId()}-scene`;

  const spot = TASCA_SPOTS[index] ?? TASCA_SPOTS[0];
  if (!spot) throw new Error('TascasCardModel requires at least one spot');
  const isMap = view === 'map';
  const count = TASCA_SPOTS.length;

  /* After a flip, move focus onto the face that just turned up (each face is a programmatic
     focus stop, `tabIndex={-1}`), so the next Tab lands on that face's own controls (e.g.
     straight onto "Open in Google Maps") instead of skipping past them. */
  useEffect(() => {
    if (!flipFocus.current) return;
    flipFocus.current = false;
    (isMap ? backRef.current : frontRef.current)?.focus({ preventScroll: true });
  }, [isMap]);

  const toggleView = (): void => {
    flipFocus.current = true;
    if (isMap) {
      setView('card');
      setAnnouncement(`Showing guide card for ${spot.name}.`);
    } else {
      setMapVisits((n) => n + 1);
      setView('map');
      setAnnouncement(`Showing map for ${spot.name}.`);
    }
  };

  const next = (): void => {
    const nextIndex = (index + 1) % count;
    const nextSpot = TASCA_SPOTS[nextIndex];
    setIndex(nextIndex);
    if (nextSpot) {
      setAnnouncement(`Tasca ${nextIndex + 1} of ${count}: ${nextSpot.name}, ${nextSpot.city}.`);
    }
  };

  return (
    <>
      <p className="sr-only">Working model · Guide card</p>

      <div id={sceneId} className="tc-scene @container flex-1">
        <div className="tc-card min-h-[21rem]" data-flipped={isMap || undefined}>
          {/* Front: the guide card, lamp-lit paper filling the frame edge to edge */}
          <article
            ref={frontRef}
            tabIndex={-1}
            className="tc-face tc-front flex flex-col gap-4 px-5 pt-6 pb-5 sm:px-7 sm:pt-7"
            inert={isMap}
            aria-hidden={isMap || undefined}
            aria-label={`${spot.name}, ${spot.city}`}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="eyebrow inline-flex items-center gap-2 text-p-accent">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-p-accent" />
                {spot.city}
                <span className="sr-only">, Northern Portugal</span>
              </span>
              <span className="font-data text-sm text-p-fg">
                <span className="sr-only">Price per person </span>
                {spot.price}
              </span>
            </div>

            <p
              lang="pt-PT"
              className="text-[clamp(1.5rem,1.25rem+1vw,1.875rem)] leading-[1.06] font-[650] tracking-[-0.03em] text-p-fg"
            >
              {spot.name}
            </p>

            <p className="text-sm text-p-fg">
              <span className="eyebrow mr-2 text-p-muted">Order</span>
              <span lang="pt-PT">{spot.dishes}</span>
            </p>

            <blockquote
              lang="pt-PT"
              className="my-auto max-w-[44ch] border-l-2 py-0.5 pl-4 text-[1.0625rem] leading-snug font-[450] text-[#2a2e35] sm:text-[1.125rem]"
              style={{ borderColor: GOLD }}
            >
              {spot.note}
            </blockquote>

            <ul className="font-data flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-p-border pt-3 text-xs text-p-muted">
              <li>
                Closed <span className="text-p-fg">{spot.closed}</span>
              </li>
              {spot.cashOnly && (
                <li className="font-medium text-p-fg before:mr-3 before:font-normal before:text-p-muted before:content-['·']">
                  Cash only
                </li>
              )}
            </ul>
          </article>

          {/* Back: the cobalt-night map, filling the frame edge to edge */}
          <div
            ref={backRef}
            tabIndex={-1}
            role="group"
            aria-label={`Map for ${spot.name}`}
            className="tc-face tc-back grid content-start @sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] @sm:content-stretch @sm:items-end"
            inert={!isMap}
            aria-hidden={!isMap || undefined}
          >
            <div className="mx-auto w-full max-w-[17rem] @sm:max-w-none">
              <NorthMap spot={spot} pinKey={`${spot.id}-${mapVisits}`} />
            </div>
            <div className="flex flex-col gap-2 px-5 pt-3 pb-5 @sm:pt-5">
              <p className="eyebrow hidden text-p-muted @sm:block">Address</p>
              <p
                lang="pt-PT"
                className="text-base leading-snug font-semibold tracking-[-0.015em] text-p-fg"
              >
                {spot.name}
              </p>
              <p lang="pt-PT" className="text-sm text-p-fg">
                {spot.address}
              </p>
              <p className="font-data hidden text-xs text-p-muted @sm:block">{spot.coords}</p>
              <a
                href={mapsHref(spot)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost mt-1 min-h-10 w-full gap-1.5 px-3 text-[0.8125rem]"
              >
                Open in Google Maps
                <ArrowUpRight aria-hidden="true" className="icon-up size-3.5" strokeWidth={2} />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-p-border px-3 py-2.5 max-[400px]:px-2 sm:px-4">
        <button
          type="button"
          aria-controls={sceneId}
          onClick={toggleView}
          className="btn btn-ghost min-h-10 px-3.5 text-[0.875rem] max-[400px]:px-2.5 max-[400px]:[&>svg]:hidden"
        >
          {isMap ? (
            <RotateCcw aria-hidden="true" className="size-4" strokeWidth={2} />
          ) : (
            <MapIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
          )}
          {isMap ? 'Back to card' : 'See on map'}
        </button>
        <button
          type="button"
          onClick={next}
          className="btn btn-ghost min-h-10 px-3.5 text-[0.875rem] max-[400px]:px-2.5 max-[400px]:[&>svg]:hidden"
        >
          Next tasca
          <ArrowRight aria-hidden="true" className="icon-move size-4" strokeWidth={2} />
        </button>
        <p className="font-data ml-auto pl-2 text-xs whitespace-nowrap text-p-muted">
          <span className="sr-only">Spot </span>
          <span data-testid="tasca-counter">{`${pad(index + 1)} / ${pad(count)}`}</span>
        </p>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true" data-testid="tasca-announcer">
        {announcement}
      </p>

      <figcaption className="border-t border-p-border px-4 py-3 text-xs leading-relaxed text-p-muted">
        {count} of {TOTAL_VERIFIED_SPOTS} verified spots.{' '}
        <a
          href="https://tascasguide.github.io/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-link font-medium text-p-accent"
        >
          Explore the full map on tascasguide.github.io
          <ArrowUpRight
            aria-hidden="true"
            className="ml-1 inline-block size-3.5 align-[-2px]"
            strokeWidth={2}
          />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </>
  );
}
