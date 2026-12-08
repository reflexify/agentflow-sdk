import { getAppObjects } from '../app/objects.js';
import { AgentFlowError, ok, PlatformTooOldError } from '../errors.js';
import { UUID } from './tiles.js';
/** An entity key that names no entity of the app, or one that is off, refused before the totals are requested. */
export class TotalRecordsError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = 'TotalRecordsError';
    }
}
/** Grouped totals over an entity's records, the entity given by its key or its id; the request is otherwise the API's. */
export async function totalRecords(client, entity, request) {
    let entityId = entity;
    if (!UUID.test(entity)) {
        const objects = getAppObjects(client);
        await objects.load();
        const id = objects.id(`entity:${entity}`);
        if (id === null)
            throw new TotalRecordsError('ENTITY_NOT_FOUND', `totalRecords: no entity "${entity}" in this app, or it is off`);
        entityId = id;
    }
    try {
        return await ok(client.POST('/entities/{entity_id}/records/totals', { params: { path: { entity_id: entityId } }, body: request }));
    }
    catch (error) {
        if (error instanceof AgentFlowError && error.status === 405) {
            throw new PlatformTooOldError('total_records', error.status, error.code, error.detail, error.requestId);
        }
        throw error;
    }
}
//# sourceMappingURL=totals.js.map