import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TascasCardModel, { TASCA_SPOTS, mapsHref } from '../TascasCardModel';

const counter = (): string => screen.getByTestId('tasca-counter').textContent ?? '';
const liveSummary = (): string => document.querySelector('[aria-live="polite"]')?.textContent ?? '';
const faces = (container: HTMLElement): { front: Element; back: Element } => {
  const front = container.querySelector('.tc-front');
  const back = container.querySelector('.tc-back');
  if (!front || !back) throw new Error('expected both card faces');
  return { front, back };
};

/** The spot name also appears on the map face, so read it from the card face only. */
const onFront = (container: HTMLElement): ReturnType<typeof within> =>
  within(faces(container).front as HTMLElement);

describe('TascasCardModel', () => {
  it('renders the first real spot on the card face', () => {
    const { container } = render(<TascasCardModel />);

    expect(counter()).toBe('01 / 04');
    expect(onFront(container).getByText('Adega Rio Douro (Casa Piedade)')).toBeTruthy();
    expect(screen.getByText('€5–11')).toBeTruthy();
    expect(screen.getByText('Sopa · Peixe do dia · Tinto da casa')).toBeTruthy();
    expect(screen.getByText(/Dona Piedade há 40\+ anos/)).toBeTruthy();

    const { front, back } = faces(container);
    expect(front.getAttribute('aria-hidden')).toBe('false');
    expect(back.getAttribute('aria-hidden')).toBe('true');
    expect(back.hasAttribute('inert')).toBe(true);
    // The Maps link lives on the hidden face, so it is out of the accessibility tree.
    expect(screen.queryByRole('link', { name: /Open in Google Maps/ })).toBeNull();
  });

  it('flips to the map and back, toggling aria-pressed and inert faces', () => {
    const { container } = render(<TascasCardModel />);
    const toggle = screen.getByRole('button', { name: 'See on map' });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toBe('Back to card');
    expect(container.querySelector('.tc-card')?.hasAttribute('data-flipped')).toBe(true);

    const { front, back } = faces(container);
    expect(front.hasAttribute('inert')).toBe(true);
    expect(back.hasAttribute('inert')).toBe(false);
    expect(screen.getByRole('img', { name: /Adega Rio Douro .* Porto/ })).toBeTruthy();
    expect(screen.getByText('Rua do Ouro 223, Porto')).toBeTruthy();
    expect(screen.getByText('41.1481° N, 8.6494° W')).toBeTruthy();

    const maps = screen.getByRole('link', { name: /Open in Google Maps/ });
    expect(maps.getAttribute('href')).toBe(
      'https://www.google.com/maps/search/?api=1&query=41.14812,-8.64935',
    );
    expect(maps.getAttribute('rel')).toBe('noopener noreferrer');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent).toBe('See on map');
    expect(front.hasAttribute('inert')).toBe(false);
  });

  it('cycles through all four real spots and wraps back to 01 / 04', () => {
    const { container } = render(<TascasCardModel />);
    const next = screen.getByRole('button', { name: /Next tasca/ });
    expect(next.className).toContain('btn');

    const seen: string[] = [];
    for (let i = 0; i < TASCA_SPOTS.length; i += 1) {
      const spot = TASCA_SPOTS[i];
      if (!spot) throw new Error('missing spot');
      expect(counter()).toBe(`0${i + 1} / 04`);
      expect(onFront(container).getByText(spot.name)).toBeTruthy();
      expect(liveSummary()).toBe(`Tasca ${i + 1} of 4: ${spot.name}, ${spot.city}.`);
      seen.push(spot.name);
      fireEvent.click(next);
    }

    expect(seen).toEqual([
      'Adega Rio Douro (Casa Piedade)',
      'Zé Manel dos Ossos',
      'Conga — Casa das Bifanas',
      'Café Cervejaria Borges',
    ]);
    expect(counter()).toBe('01 / 04');
    expect(onFront(container).getByText('Adega Rio Douro (Casa Piedade)')).toBeTruthy();
  });

  it('shows the cash-only badge only where it applies', () => {
    const { container } = render(<TascasCardModel />);
    expect(screen.queryByText('Cash only')).toBeNull();

    const next = screen.getByRole('button', { name: /Next tasca/ });
    fireEvent.click(next);
    fireEvent.click(next);
    fireEvent.click(next);
    expect(onFront(container).getByText('Café Cervejaria Borges')).toBeTruthy();
    expect(screen.getByText('Cash only')).toBeTruthy();
  });

  it('keeps the map in sync with the active spot', () => {
    render(<TascasCardModel />);
    fireEvent.click(screen.getByRole('button', { name: 'See on map' }));
    fireEvent.click(screen.getByRole('button', { name: /Next tasca/ }));

    expect(screen.getByRole('img', { name: /Zé Manel dos Ossos .* Coimbra/ })).toBeTruthy();
    expect(screen.getByRole('link', { name: /Open in Google Maps/ }).getAttribute('href')).toBe(
      mapsHref({ lat: 40.20785, lon: -8.43015 }),
    );
  });

  it('links to the full guide safely', () => {
    render(<TascasCardModel />);
    expect(screen.getByText(/4 of 222 verified spots/)).toBeTruthy();
    const link = screen.getByRole('link', { name: /Explore full map on tascasguide\.github\.io/ });
    expect(link.getAttribute('href')).toBe('https://tascasguide.github.io/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });
});
