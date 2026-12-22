import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LineageAstrolabeModel, { LINEAGE_PATHS } from '../LineageAstrolabeModel';

describe('LineageAstrolabeModel', () => {
  it('renders the default Charlemagne verified path and switches tabs cleanly', () => {
    render(<LineageAstrolabeModel />);

    expect(screen.getByText('35x great-grandfather')).toBeTruthy();
    expect(screen.getByText(/37\/37 links verified/)).toBeTruthy();

    const convergenceTab = screen.getByRole('tab', { name: 'Royal Convergence' });
    fireEvent.click(convergenceTab);
    expect(convergenceTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('21st cousins once removed')).toBeTruthy();
    expect(screen.getByText('D. Afonso III')).toBeTruthy();

    fireEvent.keyDown(convergenceTab, { key: 'ArrowRight' });
    expect(screen.getByText('Great-great-uncle')).toBeTruthy();
    expect(screen.getByText('Marcelo Caetano')).toBeTruthy();
  });

  it('keeps three verified presets with non-empty hops', () => {
    expect(LINEAGE_PATHS).toHaveLength(3);
    for (const sample of LINEAGE_PATHS) {
      expect(sample.hops.length).toBeGreaterThanOrEqual(5);
    }
  });
});
