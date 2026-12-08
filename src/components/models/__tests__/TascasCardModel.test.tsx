import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TASCAS_CONSTELLATION } from '../../../data/tascas-coords';
import TascasCardModel, {
  CONSTELLATION_PATH,
  TASCA_SPOTS,
  TOTAL_VERIFIED_SPOTS,
  mapsHref,
  projectToMap,
} from '../TascasCardModel';

const counter = (): string => screen.getByTestId('tasca-counter').textContent ?? '';
const announcement = (): string => screen.getByTestId('tasca-announcer').textContent ?? '';
const faces = (container: HTMLElement): { front: HTMLElement; back: HTMLElement } => {
  const front = container.querySelector<HTMLElement>('.tc-front');
  const back = container.querySelector<HTMLElement>('.tc-back');
  if (!front || !back) throw new Error('expected both card faces');
  return { front, back };
};

/** The spot name also appears on the map face, so read it from the card face only. */
const onFront = (container: HTMLElement): ReturnType<typeof within> =>
  within(faces(container).front);

const EXPECTED_SPOTS = [
  ['Adega Rio Douro (Casa Piedade)', 'Porto'],
  ['O Abel', 'Bragança'],
  ['Casa Primavera – Taberna Soares', 'Viana do Castelo'],
  ['Taberna Trovador', 'Guimarães'],
  ['O Telheiro', 'Aveiro'],
  ['Zé Manel dos Ossos', 'Coimbra'],
];

describe('TascasCardModel', () => {
  it('renders the first real spot on the card face', () => {
    const { container } = render(<TascasCardModel />);

    expect(counter()).toBe('01 / 06');
    expect(onFront(container).getByText('Adega Rio Douro (Casa Piedade)')).toBeTruthy();
    expect(screen.getByText('€5–11')).toBeTruthy();
    expect(screen.getByText('Sopa · Peixe do dia · Tinto da casa')).toBeTruthy();
    expect(screen.getByText(/Dona Piedade há 40\+ anos/).getAttribute('lang')).toBe('pt-PT');

    const { front, back } = faces(container);
    // Never `aria-hidden="false"`: the visible face simply has no aria-hidden at all.
    expect(front.hasAttribute('aria-hidden')).toBe(false);
    expect(back.getAttribute('aria-hidden')).toBe('true');
    expect(back.hasAttribute('inert')).toBe(true);
    // The Maps link lives on the hidden face, so it is out of the accessibility tree.
    expect(screen.queryByRole('link', { name: /Open in Google Maps/ })).toBeNull();
  });

  it('flips with a plain action button (no aria-pressed), announcing each flip', () => {
    const { container } = render(<TascasCardModel />);
    const toggle = screen.getByRole('button', { name: 'See on map' });
    expect(toggle.hasAttribute('aria-pressed')).toBe(false);
    const scene = container.querySelector('.tc-scene');
    expect(scene?.id).toBeTruthy();
    expect(toggle.getAttribute('aria-controls')).toBe(scene?.id);
    expect(announcement()).toBe('');

    fireEvent.click(toggle);
    expect(toggle.hasAttribute('aria-pressed')).toBe(false);
    expect(toggle.textContent).toBe('Back to card');
    expect(toggle.querySelector('svg.lucide')).toBeTruthy();
    expect(announcement()).toBe('Showing map for Adega Rio Douro (Casa Piedade).');
    expect(container.querySelector('.tc-card')?.hasAttribute('data-flipped')).toBe(true);

    const { front, back } = faces(container);
    expect(front.hasAttribute('inert')).toBe(true);
    expect(front.getAttribute('aria-hidden')).toBe('true');
    expect(back.hasAttribute('inert')).toBe(false);
    expect(back.hasAttribute('aria-hidden')).toBe(false);
    expect(screen.getByRole('img', { name: /Adega Rio Douro .* Porto/ })).toBeTruthy();
    expect(screen.getByText('Address')).toBeTruthy();
    const address = screen.getByText('Rua do Ouro 223, Porto');
    expect(address.tagName).toBe('P');
    expect(container.querySelector('address')).toBeNull();
    expect(screen.getByText('41.1481° N, 8.6494° W')).toBeTruthy();

    const maps = screen.getByRole('link', { name: /Open in Google Maps/ });
    expect(maps.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=41.14812,-8.64935',
    );
    expect(maps.getAttribute('rel')).toBe('noopener noreferrer');
    expect(maps.className).toContain('btn-ghost');
    expect(maps.querySelector('svg.lucide-arrow-up-right')).toBeTruthy();

    fireEvent.click(toggle);
    expect(toggle.textContent).toBe('See on map');
    expect(announcement()).toBe('Showing guide card for Adega Rio Douro (Casa Piedade).');
    expect(front.hasAttribute('inert')).toBe(false);
    expect(front.hasAttribute('aria-hidden')).toBe(false);
  });

  it('moves focus onto the face that turns up, so Tab reaches Google Maps next', () => {
    const { container } = render(<TascasCardModel />);
    const toggle = screen.getByRole('button', { name: 'See on map' });
    const { front, back } = faces(container);
    expect(front.tabIndex).toBe(-1);
    expect(back.tabIndex).toBe(-1);

    toggle.focus();
    fireEvent.click(toggle);
    expect(document.activeElement).toBe(back);
    // The first focusable control inside the map face is the Google Maps link.
    expect(back.querySelector('a, button')?.textContent).toContain('Open in Google Maps');

    fireEvent.click(toggle);
    expect(document.activeElement).toBe(front);
  });

  it('keeps the in-card controls secondary to the showcase’s primary CTA', () => {
    const { container } = render(<TascasCardModel />);
    for (const name of [/See on map/, /Next tasca/]) {
      const button = screen.getByRole('button', { name });
      expect(button.className).toContain('btn-ghost');
      expect(button.className).not.toContain('btn-primary');
      expect(button.className).not.toContain('btn-brand');
    }
    // No Unicode check, cross or arrow glyphs (U+2713, U+2715, U+2197, U+2192, U+2190).
    expect(container.textContent).not.toMatch(/[\u2713\u2715\u2197\u2192\u2190]/u);
  });

  it('never slants the quote or any label: upright Geist only', () => {
    const { container } = render(<TascasCardModel />);
    // No slant utility classes, no inline font-style and no <i>/<em> anywhere on the card.
    expect(
      container.querySelector('[class*="ital"], [font-style], [style*="font-style"]'),
    ).toBeNull();
    expect(container.querySelector('i, em')).toBeNull();
    expect(container.querySelector('blockquote')?.className).toContain('font-[450]');
  });

  it('cycles through six real spots across the North and wraps back to 01 / 06', () => {
    const { container } = render(<TascasCardModel />);
    const next = screen.getByRole('button', { name: /Next tasca/ });

    const seen: string[][] = [];
    for (let i = 0; i < TASCA_SPOTS.length; i += 1) {
      const spot = TASCA_SPOTS[i];
      if (!spot) throw new Error('missing spot');
      expect(counter()).toBe(`0${i + 1} / 06`);
      expect(onFront(container).getByText(spot.name)).toBeTruthy();
      seen.push([spot.name, spot.city]);
      fireEvent.click(next);
      const upcoming = TASCA_SPOTS[(i + 1) % TASCA_SPOTS.length];
      expect(announcement()).toBe(
        `Tasca ${((i + 1) % TASCA_SPOTS.length) + 1} of 6: ${upcoming?.name}, ${upcoming?.city}.`,
      );
    }

    expect(seen).toEqual(EXPECTED_SPOTS);
    expect(counter()).toBe('01 / 06');
  });

  it('shows the cash-only badge only where it applies', () => {
    const { container } = render(<TascasCardModel />);
    expect(screen.queryByText('Cash only')).toBeNull();

    const next = screen.getByRole('button', { name: /Next tasca/ });
    fireEvent.click(next);
    fireEvent.click(next);
    fireEvent.click(next);
    expect(onFront(container).getByText('Taberna Trovador')).toBeTruthy();
    expect(screen.getByText('Cash only')).toBeTruthy();
    expect(TASCA_SPOTS.filter((s) => s.cashOnly).map((s) => s.id)).toEqual(['taberna-trovador']);
  });

  it('keeps the map in sync with the active spot', () => {
    render(<TascasCardModel />);
    fireEvent.click(screen.getByRole('button', { name: 'See on map' }));
    fireEvent.click(screen.getByRole('button', { name: /Next tasca/ }));

    expect(screen.getByRole('img', { name: /O Abel .* Bragança/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open in Google Maps/ }).getAttribute('href')).toBe(
      mapsHref({ lat: 41.80132, lon: -6.69756 }),
    );
  });

  it('plots all 224 real coordinates as a glowing constellation, plus labels, N arrow and scale', () => {
    const { container } = render(<TascasCardModel />);
    expect(TOTAL_VERIFIED_SPOTS).toBe(224);
    expect(TASCAS_CONSTELLATION).toHaveLength(TOTAL_VERIFIED_SPOTS);

    const dots = container.querySelector('[data-testid="tasca-constellation"]');
    expect(dots?.getAttribute('data-count')).toBe('224');
    expect(dots?.getAttribute('stroke')).toBe('#C9D6FF');
    // A cobalt halo path sits under the bright core.
    expect(dots?.parentElement?.querySelectorAll('path')).toHaveLength(2);
    expect(dots?.parentElement?.classList.contains('tc-dots')).toBe(true);
    expect(CONSTELLATION_PATH.match(/M/g)).toHaveLength(224);

    const map = container.querySelector('svg[role="img"]');
    const labels = [...(map?.querySelectorAll('text') ?? [])].map((t) => t.textContent);
    expect(labels).toEqual(
      expect.arrayContaining(['Viana', 'Porto', 'Bragança', 'Coimbra', 'N', '50 km']),
    );
    expect(map?.getAttribute('aria-label')).toContain('all 224 verified tascas');
    // The gold pin drop with a night centre.
    const pin = map?.querySelector('.tc-pin path');
    expect(pin?.getAttribute('fill')).toBe('#F5C518');
  });

  it('projects every real coordinate inside the map frame, and every spot onto the constellation', () => {
    for (const [lat, lon] of TASCAS_CONSTELLATION) {
      const { x, y } = projectToMap(lat, lon);
      expect(x).toBeGreaterThanOrEqual(24);
      expect(x).toBeLessThanOrEqual(112);
      expect(y).toBeGreaterThanOrEqual(14);
      expect(y).toBeLessThanOrEqual(101);
    }
    for (const spot of TASCA_SPOTS) {
      const nearest = Math.min(
        ...TASCAS_CONSTELLATION.map(([lat, lon]) => Math.hypot(lat - spot.lat, lon - spot.lon)),
      );
      expect(nearest).toBeLessThan(0.002);
    }
    // Porto sits west of Bragança and north of Coimbra.
    const porto = projectToMap(41.14812, -8.64935);
    const braganca = projectToMap(41.80132, -6.69756);
    const coimbra = projectToMap(40.20785, -8.43015);
    expect(porto.x).toBeLessThan(braganca.x);
    expect(porto.y).toBeLessThan(coimbra.y);
  });

  it('links to the full guide safely', () => {
    render(<TascasCardModel />);
    expect(screen.getByText(/6 of 224 verified spots/)).toBeTruthy();
    const link = screen.getByRole('link', {
      name: /Explore the full map on tascasguide\.github\.io/,
    });
    expect(link.getAttribute('href')).toBe('https://tascasguide.github.io/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('stays one flat surface: hairline zones, never a rounded card inside the frame', () => {
    const { container } = render(<TascasCardModel />);
    expect(
      container.querySelector(
        '[class*="rounded-lg"], [class*="rounded-xl"], [class*="rounded-2xl"]',
      ),
    ).toBeNull();
    expect(container.querySelector('[class*="shadow-"]')).toBeNull();
  });
});
