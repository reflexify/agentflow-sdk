import { UUID } from '../analytics/tiles.js';
import { getAppObjects } from '../app/objects.js';
import { AgentFlowError, ok, PlatformTooOldError } from '../errors.js';
/** A name that is no entity or relationship of the app, or one that is off, refused before the links are requested. */
export class RecordRelationshipsError extends Error {
    code;
    constructor(code, message) {
        super(message);
        this.code = code;
        this.name = 'RecordRelationshipsError';
    }
}
const NO_APP = new Set(['APP_CALLER_REQUIRED', 'APP_NOT_INSTALLED']);
const PREFIX = 'relationship:';
/** One record's links to other records, across relationships. The entity is given by its key or its id, and relationships by the package's own names, which the answer uses too. */
export async function recordRelationships(client, entity, recordId, options = {}) {
    const objects = getAppObjects(client);
    let hasNames = false;
    try {
        // An app registered without a package is answered with an empty list.
        hasNames = (await objects.load()).objects.length > 0;
    }
    catch (error) {
        // A caller that is no installed app has no names to translate, but an entity's key cannot be read without them.
        if (!UUID.test(entity) || !(error instanceof AgentFlowError) || !NO_APP.has(error.code))
            throw error;
    }
    const entityId = UUID.test(entity) ? entity : objects.id(`entity:${entity}`);
    if (entityId === null)
        throw new RecordRelationshipsError('ENTITY_NOT_FOUND', `recordRelationships: no entity "${entity}" in this app, or it is off`);
    const { relationships = [], direction, ended, limit, cursor } = options;
    const asked = typeof relationships === 'string' ? [relationships] : relationships;
    const names = hasNames ? namesByKey(objects) : new Map();
    const relationship = hasNames ? asked.map((name) => installedKey(objects, names, name)) : asked;
    try {
        const page = await ok(client.GET('/entities/{entity_id}/records/{record_id}/relationships', {
            params: { path: { entity_id: entityId, record_id: recordId }, query: { relationship, direction, ended, limit, cursor: cursor ?? undefined } },
        }));
        return { ...page, items: page.items.map((link) => ({ ...link, relationship: names.get(link.relationship) ?? link.relationship })) };
    }
    catch (error) {
        if (error instanceof AgentFlowError && error.status === 404 && error.code === 'ROUTE_NOT_FOUND') {
            throw new PlatformTooOldError('list_record_relationships', error.status, error.code, error.detail, error.requestId);
        }
        throw error;
    }
}
/** The package's own name of each of the app's relationships, by the key it is installed under. */
function namesByKey(objects) {
    const names = new Map();
    for (const o of objects.current?.objects ?? []) {
        if (o.kind === 'relationship' && o.key !== null)
            names.set(o.key, o.logical_key.slice(PREFIX.length));
    }
    return names;
}
function installedKey(objects, names, name) {
    const key = objects.find(PREFIX + name)?.key ?? (names.has(name) ? name : null);
    if (key === null)
        throw new RecordRelationshipsError('RELATIONSHIP_NOT_FOUND', `recordRelationships: no relationship "${name}" in this app, or it is off`);
    return key;
}
//# sourceMappingURL=relationships.js.map