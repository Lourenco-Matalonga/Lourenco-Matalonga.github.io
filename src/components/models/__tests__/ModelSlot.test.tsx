import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MODEL_IDS } from '../../../lib/schema';
import ModelSlot from '../ModelSlot';

describe('ModelSlot', () => {
  it.each(MODEL_IDS)('renders an accessible, reserved-height figure for %s', (modelId) => {
    const { container } = render(<ModelSlot projectModelId={modelId} title="Example" />);

    const figure = screen.getByRole('figure', { name: 'Example working model' });
    expect(figure).toHaveProperty('dataset.modelSlot', modelId);
    expect(figure.className).toContain('min-h-[360px]');
    expect(container.querySelector('figure > figcaption')?.textContent).toBeTruthy();
  });

  it('delegates rhyzlo to the interactive risk engine', () => {
    render(<ModelSlot projectModelId="rhyzlo" title="Rhyzlo" />);
    expect(screen.getByText('Working model · Risk engine')).toBeTruthy();
    expect(screen.getByRole('tablist', { name: 'Sample token profiles' })).toBeTruthy();
  });

  it('delegates tascasguide to the interactive guide card', () => {
    render(<ModelSlot projectModelId="tascasguide" title="TascasGuide" />);
    expect(screen.getByText('Working model · Guide card')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Next tasca/ })).toBeTruthy();
  });

  it('delegates lineage to the interactive lineage mesh', () => {
    render(<ModelSlot projectModelId="lineage" title="Matalonga Archive" />);
    expect(screen.getByText('Working model · Lineage mesh')).toBeTruthy();
    expect(screen.getByRole('tablist', { name: 'Verified lineage paths' })).toBeTruthy();
  });

  it('delegates atlantico to the interactive two-world arcade model', () => {
    render(<ModelSlot projectModelId="atlantico" title="ATLÂNTICO" />);
    expect(screen.getByText('Working model · Two 3D worlds')).toBeTruthy();
    expect(screen.getByRole('tablist', { name: 'Playable Portuguese worlds' })).toBeTruthy();
  });

  it.each(MODEL_IDS)('server-renders %s to meaningful static HTML (no-JS)', (modelId) => {
    const html = renderToString(<ModelSlot projectModelId={modelId} title="Example" />);
    expect(html).toContain(`data-model-slot="${modelId}"`);
    const marker =
      modelId === 'rhyzlo'
        ? '>14<'
        : modelId === 'tascasguide'
          ? 'Adega Rio Douro'
          : modelId === 'lineage'
            ? 'Carlos Magno'
            : 'Ponte Dom Luís I';
    expect(html).toContain(marker);
  });
});
