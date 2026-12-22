import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LineageAstrolabeModel, { LINEAGE_PATHS } from '../LineageAstrolabeModel';

describe('LineageAstrolabeModel', () => {
  it('renders the default Charlemagne verified path and switches tabs cleanly', () => {
    render(<LineageAstrolabeModel />);

    expect(screen.getByText('36.º avô (37 gerações)')).toBeTruthy();
    expect(screen.getByText(/37\/37 ligações verificadas/)).toBeTruthy();

    const convergenceTab = screen.getByRole('tab', { name: 'Convergência' });
    fireEvent.click(convergenceTab);
    expect(convergenceTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Primos em 18.º grau (2.ª remoção)')).toBeTruthy();
    expect(screen.getByText('D. João Afonso de Albuquerque')).toBeTruthy();

    fireEvent.keyDown(convergenceTab, { key: 'ArrowRight' });
    expect(screen.getByText('Tio-bisavô')).toBeTruthy();
    expect(screen.getByText('Marcelo Caetano')).toBeTruthy();
  });

  it('keeps three verified presets with non-empty hops', () => {
    expect(LINEAGE_PATHS).toHaveLength(3);
    for (const sample of LINEAGE_PATHS) {
      expect(sample.hops.length).toBeGreaterThanOrEqual(5);
    }
  });
});
