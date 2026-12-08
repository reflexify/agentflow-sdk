import type { AgentFlowClient } from '../client.js';
import type { components } from '../generated/public.js';
import { getAppObjects } from '../app/objects.js';
import { AgentFlowError, ok, PlatformTooOldError } from '../errors.js';
import { UUID } from './tiles.js';

type Schemas = components['schemas'];

export type TotalsRequest = Schemas['RecordTotalsRequest'];
export type TotalsResult = Schemas['TotalsResult'];

/** An entity key that names no entity of the app, or one that is off, refused before the totals are requested. */
export class TotalRecordsError extends Error {
  constructor(
    readonly code: 'ENTITY_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'TotalRecordsError';
  }
}

/** Grouped totals over an entity's records, the entity given by its key or its id; the request is otherwise the API's. */
export async function totalRecords(client: AgentFlowClient, entity: string, request: TotalsRequest): Promise<TotalsResult> {
  let entityId = entity;
  if (!UUID.test(entity)) {
    const objects = getAppObjects(client);
    await objects.load();
    const id = objects.id(`entity:${entity}`);
    if (id === null) throw new TotalRecordsError('ENTITY_NOT_FOUND', `totalRecords: no entity "${entity}" in this app, or it is off`);
    entityId = id;
  }
  try {
    return await ok<TotalsResult>(client.POST('/entities/{entity_id}/records/totals', { params: { path: { entity_id: entityId } }, body: request }));
  } catch (error) {
    if (error instanceof AgentFlowError && error.status === 405) {
      throw new PlatformTooOldError('total_records', error.status, error.code, error.detail, error.requestId);
    }
    throw error;
  }
}
