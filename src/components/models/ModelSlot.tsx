import type { ComponentType, ReactElement } from 'react';
import type { ModelId } from '../../lib/schema';
import RhyzloRiskModel from './RhyzloRiskModel';
import TascasCardModel from './TascasCardModel';

export interface ModelSlotProps {
  projectModelId: ModelId;
  /** Project title, used for the accessible name of the figure. */
  title: string;
}

interface ModelEntry {
  Model: ComponentType;
  /** Extra classes for the figure (e.g. TascasGuide's white card sits on warm paper). */
  surface: string;
}

const MODELS: Record<ModelId, ModelEntry> = {
  rhyzlo: { Model: RhyzloRiskModel, surface: '' },
  tascasguide: { Model: TascasCardModel, surface: 'bg-p-bg' },
};

/**
 * Mount point for a project's interactive Working Model.
 *
 * Rendered to static HTML at build time (fully readable without JS), then hydrated with
 * `client:visible` so the island's JS only loads once the plate scrolls into view. The outer box
 * keeps a reserved minimum height so hydration never shifts layout.
 */
export default function ModelSlot({ projectModelId, title }: ModelSlotProps): ReactElement {
  const { Model, surface } = MODELS[projectModelId];

  return (
    <figure
      data-model-slot={projectModelId}
      aria-label={`${title} working model`}
      className={`relative flex h-full min-h-[360px] flex-col gap-5 p-6 sm:p-8 ${surface}`.trim()}
    >
      <Model />
    </figure>
  );
}
