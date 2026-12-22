import type { ComponentType, ReactElement } from 'react';
import type { ModelId } from '../../lib/schema';
import AtlanticoArcadeModel from './AtlanticoArcadeModel';
import LineageAstrolabeModel from './LineageAstrolabeModel';
import RhyzloRiskModel from './RhyzloRiskModel';
import TascasCardModel from './TascasCardModel';

export interface ModelSlotProps {
  projectModelId: ModelId;
  /** Project title, used for the accessible name of the figure. */
  title: string;
}

const MODELS: Record<ModelId, ComponentType> = {
  rhyzlo: RhyzloRiskModel,
  tascasguide: TascasCardModel,
  lineage: LineageAstrolabeModel,
  atlantico: AtlanticoArcadeModel,
};

/**
 * Mount point for a project's interactive Working Model.
 *
 * Rendered to static HTML at build time (fully readable without JS), then hydrated with
 * `client:visible` so the island's JS only loads once the stage scrolls into view. The model
 * fills its stage frame edge to edge, structured by hairlines only; the figure keeps a reserved
 * minimum height so hydration never shifts layout.
 */
export default function ModelSlot({ projectModelId, title }: ModelSlotProps): ReactElement {
  const Model = MODELS[projectModelId];

  return (
    <figure
      data-model-slot={projectModelId}
      aria-label={`${title} working model`}
      className="relative flex h-full min-h-[360px] flex-col"
    >
      <Model />
    </figure>
  );
}
