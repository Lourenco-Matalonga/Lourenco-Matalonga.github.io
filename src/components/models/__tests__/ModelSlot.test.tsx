import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MODEL_IDS } from '../../../lib/schema';
import ModelSlot from '../ModelSlot';

describe('ModelSlot', () => {
  it.each(MODEL_IDS)('renders an accessible, reserved-height slot for %s', (modelId) => {
    const { container } = render(<ModelSlot projectModelId={modelId} title="Example" />);

    const figure = screen.getByRole('figure', { name: 'Example working model' });
    expect(figure).toHaveProperty('dataset.modelSlot', modelId);
    expect(figure.className).toContain('min-h-[360px]');
    expect(container.querySelector('figcaption')?.textContent).toBeTruthy();
  });
});
