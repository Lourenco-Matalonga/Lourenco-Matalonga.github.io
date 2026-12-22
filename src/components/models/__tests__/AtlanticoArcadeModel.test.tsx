import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import AtlanticoArcadeModel from '../AtlanticoArcadeModel';

describe('AtlanticoArcadeModel', () => {
  it('renders Porto Sandbox by default and switches to Surf Nazaré on click', () => {
    render(<AtlanticoArcadeModel />);

    expect(screen.getByText('Working model · Two 3D worlds')).toBeTruthy();
    expect(screen.getByText('Ponte Dom Luís I & All of Porto')).toBeTruthy();

    const nazareTab = screen.getByRole('tab', { name: 'Surf Nazaré' });
    fireEvent.click(nazareTab);

    expect(nazareTab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('A-Frame Lefts & Rights · 30m Swell')).toBeTruthy();
    expect(screen.getByRole('link', { name: /Surf Nazaré/ })).toBeTruthy();
  });

  it('supports keyboard navigation between worlds', () => {
    render(<AtlanticoArcadeModel />);
    const portoTab = screen.getByRole('tab', { name: 'Porto Sandbox' });
    fireEvent.keyDown(portoTab, { key: 'ArrowRight' });
    expect(screen.getByText('A-Frame Lefts & Rights · 30m Swell')).toBeTruthy();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Surf Nazaré' }), { key: 'ArrowLeft' });
    expect(screen.getByText('Ponte Dom Luís I & All of Porto')).toBeTruthy();
  });
});
