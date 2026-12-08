import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import RhyzloRiskModel, {
  MORE_CHECKS,
  RISK_PROFILES,
  RISK_THRESHOLDS,
  toneForScore,
} from '../RhyzloRiskModel';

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
    expect(rows.map((row) => row.textContent)).toEqual([
      'Pass: Domain TOMLVerified',
      'Pass: Issuer key & ageBlackholed',
      'Pass: Freeze & clawbackDisabled',
      'Pass: Top-10 holders12%',
    ]);
    // Status icons are crisp lucide SVGs, hidden from assistive tech (the text label speaks).
    for (const row of rows) {
      const icon = row.querySelector('svg');
      expect(icon?.closest('[aria-hidden="true"]')).toBeTruthy();
    }
  });

  it('wires the tabs to a labelled tabpanel', () => {
    render(<RhyzloRiskModel />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(3);
    const panel = screen.getByRole('tabpanel');
    expect(panel.getAttribute('aria-labelledby')).toBe(tabs[0]?.id);
    // The panel is a keyboard focus stop of its own (Tab from the active tab lands on it).
    expect(panel.tabIndex).toBe(0);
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
    expect(signalRows()[1]?.textContent).toContain('Active key');
    expect(signalRows()[3]?.textContent).toContain('48%');

    fireEvent.click(screen.getByRole('tab', { name: /Red-Flag Clone/ }));
    expect(score()).toBe('88/100');
    expect(screen.getByText('High risk')).toBeTruthy();
    expect(signalRows().every((row) => row.textContent?.includes('Fail:'))).toBe(true);
    expect(signalRows()[1]?.textContent).toContain('New (<48h)');
    expect(signalRows()[2]?.textContent).toContain('Both set');
    expect(signalRows()[3]?.textContent).toContain('91%');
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

  it('uses lucide icons for every status, never Unicode glyphs', () => {
    const { container } = render(<RhyzloRiskModel />);
    fireEvent.click(screen.getByRole('tab', { name: /Red-Flag Clone/ }));
    // No Unicode check, cross or arrow glyphs (U+2713, U+2715, U+2197, U+2192).
    expect(container.textContent).not.toMatch(/[\u2713\u2715\u2197\u2192]/u);
    expect(container.querySelectorAll('svg.lucide').length).toBeGreaterThanOrEqual(6);
    expect(container.querySelector('svg.lucide-x')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Unverified Token/ }));
    expect(
      container.querySelector('svg.lucide-triangle-alert, svg.lucide-alert-triangle'),
    ).toBeTruthy();
  });

  it('tints the instrument well with the active tone', () => {
    const { container } = render(<RhyzloRiskModel />);
    const panel = container.querySelector<HTMLElement>('.rz-panel');
    expect(panel?.style.getPropertyValue('--rz-tone')).toBe('#22C38E');
    fireEvent.click(screen.getByRole('tab', { name: /Red-Flag Clone/ }));
    expect(panel?.style.getPropertyValue('--rz-tone')).toBe('#F87171');
  });

  it('marks the active tab for the visible lifted state', () => {
    render(<RhyzloRiskModel />);
    const [verified, unverified] = screen.getAllByRole('tab');
    expect(verified?.hasAttribute('data-selected')).toBe(true);
    expect(unverified?.hasAttribute('data-selected')).toBe(false);

    if (unverified) fireEvent.click(unverified);
    expect(verified?.hasAttribute('data-selected')).toBe(false);
    expect(unverified?.hasAttribute('data-selected')).toBe(true);
  });

  it('renders the gauge and signals in their final frame for SSR / no-JS', () => {
    const { container } = render(<RhyzloRiskModel />);
    const gauge = container.querySelector<SVGSVGElement>('svg.rz-gauge');
    expect(gauge?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('[data-asleep]')).toBeNull();
    expect(gauge?.style.getPropertyValue('--rz-offset')).toBe('86');
    expect(container.querySelectorAll('.rz-signal')).toHaveLength(5);
  });

  it('bands and labels the gauge on Rhyzlo’s real 0 · 30 · 60 · 100 thresholds', () => {
    const { container } = render(<RhyzloRiskModel />);
    expect(RISK_THRESHOLDS).toEqual([0, 30, 60, 100]);
    const labels = [...container.querySelectorAll('svg.rz-gauge text')].map((t) => t.textContent);
    expect(labels).toEqual(['0', '30', '60', '100']);

    expect([0, 14, 30].map(toneForScore)).toEqual(['safe', 'safe', 'safe']);
    expect([31, 52, 60].map(toneForScore)).toEqual(['warn', 'warn', 'warn']);
    expect([61, 88, 100].map(toneForScore)).toEqual(['danger', 'danger', 'danger']);
    for (const profile of RISK_PROFILES) {
      expect(toneForScore(profile.score)).toBe(profile.tone);
    }
  });

  it('says "illustrative" exactly once and links to the full report safely', () => {
    const { container } = render(<RhyzloRiskModel />);

    expect(container.textContent?.match(/illustrative/gi)).toHaveLength(1);
    const link = screen.getByRole('link', { name: /\+16 more on-chain checks in the full report/ });
    expect(MORE_CHECKS).toBe(16);
    expect(link.getAttribute('href')).toBe('https://rhyzlo.com/report');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.textContent).toContain(' (opens in a new tab)');
  });

  it('keeps signal labels short and uses a real ellipsis in issuer hints', () => {
    for (const profile of RISK_PROFILES) {
      expect(profile.issuerHint).toContain('…');
      expect(profile.issuerHint).not.toContain('...');
      for (const check of profile.checks) {
        expect(check.name.length).toBeLessThanOrEqual(18);
        expect(check.detail.length).toBeLessThanOrEqual(10);
      }
    }
  });

  it('only uses sample archetypes, never real token names', () => {
    expect(RISK_PROFILES.map((p) => p.tokenLabel)).toEqual([
      'Sample · Verified',
      'Sample · Unverified',
      'Sample · High risk',
    ]);
    expect(RISK_PROFILES.map((p) => p.score)).toEqual([14, 52, 88]);
  });

  it('stays one flat surface: hairline zones, never a rounded card inside the frame', () => {
    const { container } = render(<RhyzloRiskModel />);
    expect(
      container.querySelector(
        '[class*="rounded-lg"], [class*="rounded-xl"], [class*="rounded-2xl"]',
      ),
    ).toBeNull();
    expect(container.querySelector('[class*="shadow-"]')).toBeNull();
  });
});
