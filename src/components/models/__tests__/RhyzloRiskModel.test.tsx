import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RhyzloRiskModel, { RISK_PROFILES } from '../RhyzloRiskModel';

const score = (): string => screen.getByTestId('risk-score').textContent ?? '';
const signalRows = (): HTMLElement[] =>
  within(screen.getByRole('list', { name: 'On-chain signals' })).getAllByRole('listitem');
const liveSummary = (): string => document.querySelector('[aria-live="polite"]')?.textContent ?? '';

describe('RhyzloRiskModel', () => {
  it('renders the verified issuer profile by default', () => {
    render(<RhyzloRiskModel />);

    const tab = screen.getByRole('tab', { name: /Verified Issuer/ });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(tab.tabIndex).toBe(0);
    expect(score()).toBe('14/100');
    expect(screen.getByText('Low risk')).toBeTruthy();
    expect(screen.getByText('Sample · Verified')).toBeTruthy();
    expect(liveSummary()).toBe('Verified Issuer sample: risk score 14 out of 100, Low risk.');

    const rows = signalRows();
    expect(rows).toHaveLength(4);
    expect(rows[0]?.textContent).toContain('Domain TOML verified');
    expect(rows[0]?.textContent).toContain('Pass:');
    expect(rows[0]?.textContent).toContain('rhyzlo-verified.org');
  });

  it('wires the tabs to a labelled tabpanel', () => {
    render(<RhyzloRiskModel />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    const panel = screen.getByRole('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0]?.id);
    for (const tab of tabs) {
      expect(tab.getAttribute('aria-controls')).toBe(panel.id);
      expect(tab.className).toContain('min-h-[44px]');
    }
  });

  it('switches profiles on click and updates score, verdict and signals', () => {
    render(<RhyzloRiskModel />);

    fireEvent.click(screen.getByRole('tab', { name: /Unverified Token/ }));
    expect(score()).toBe('52/100');
    expect(screen.getByText('Caution')).toBeTruthy();
    expect(signalRows()[0]?.textContent).toContain('Warning:');
    expect(signalRows()[0]?.textContent).toContain('Missing');
    expect(signalRows()[3]?.textContent).toContain('48% held');

    fireEvent.click(screen.getByRole('tab', { name: /Red-Flag Clone/ }));
    expect(score()).toBe('88/100');
    expect(screen.getByText('High risk')).toBeTruthy();
    expect(signalRows().every((row) => row.textContent?.includes('Fail:'))).toBe(true);
    expect(signalRows()[3]?.textContent).toContain('91% concentrated');
    expect(liveSummary()).toBe('Red-Flag Clone sample: risk score 88 out of 100, High risk.');
  });

  it('supports ArrowRight / ArrowLeft / Home / End with roving focus', () => {
    render(<RhyzloRiskModel />);
    const [verified, unverified, redflag] = screen.getAllByRole('tab');
    if (!verified || !unverified || !redflag) throw new Error('expected three tabs');

    verified.focus();
    fireEvent.keyDown(verified, { key: 'ArrowRight' });
    expect(score()).toBe('52/100');
    expect(document.activeElement).toBe(unverified);
    expect(unverified.tabIndex).toBe(0);
    expect(verified.tabIndex).toBe(-1);

    fireEvent.keyDown(unverified, { key: 'ArrowRight' });
    expect(score()).toBe('88/100');
    expect(document.activeElement).toBe(redflag);

    fireEvent.keyDown(redflag, { key: 'ArrowRight' });
    expect(score()).toBe('14/100');
    expect(document.activeElement).toBe(verified);

    fireEvent.keyDown(verified, { key: 'ArrowLeft' });
    expect(score()).toBe('88/100');
    expect(document.activeElement).toBe(redflag);

    fireEvent.keyDown(redflag, { key: 'Home' });
    expect(score()).toBe('14/100');
    fireEvent.keyDown(verified, { key: 'End' });
    expect(score()).toBe('88/100');

    fireEvent.keyDown(redflag, { key: 'a' });
    expect(score()).toBe('88/100');
  });

  it('renders the gauge in its final frame for SSR / no-JS', () => {
    const { container } = render(<RhyzloRiskModel />);
    const gauge = container.querySelector<SVGSVGElement>('svg.rz-gauge');
    expect(gauge?.getAttribute('aria-hidden')).toBe('true');
    expect(gauge?.hasAttribute('data-asleep')).toBe(false);
    expect(gauge?.style.getPropertyValue('--rz-offset')).toBe('86');
  });

  it('labels the scenarios as illustrative and links to the live report safely', () => {
    render(<RhyzloRiskModel />);

    expect(screen.getByText('Illustrative')).toBeTruthy();
    expect(screen.getByText(/Illustrative scenarios/)).toBeTruthy();
    const link = screen.getByRole('link', { name: /Run live check on rhyzlo\.com\/report/ });
    expect(link.getAttribute('href')).toBe('https://rhyzlo.com/report');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('only uses sample archetypes, never real token names', () => {
    expect(RISK_PROFILES.map((p) => p.tokenLabel)).toEqual([
      'Sample · Verified',
      'Sample · Unverified',
      'Sample · High risk',
    ]);
    expect(RISK_PROFILES.map((p) => p.score)).toEqual([14, 52, 88]);
  });
});
