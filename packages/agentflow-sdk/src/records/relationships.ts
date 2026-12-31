import type { AgentFlowClient } from '../client.js';
import type { components } from '../generated/public.js';
import { UUID } from '../analytics/tiles.js';
import { type AppObjects, getAppObjects } from '../app/objects.js';
import { AgentFlowError, ok, PlatformTooOldError } from '../errors.js';

type Schemas = components['schemas'];

/** One link of the record. A link whose other record the person may not read is left out. Where only its name is missing or hidden, `other.label` is the entity's name. An outgoing link that names its other record by a value has it in `other.key`, and is `other.waiting`, with `other.record_id` null, until a record has that value. One that ended while it waited has `other.waiting` false and `other.record_id` null, and so has one that ended and whose record was deleted for good since, so a null id alone does not mean that a link waits. */
export type RecordRelationship = Omit<Schemas['RecordRelationship'], 'relationship'> & {
  /** The package's own name for the relationship; the key it is installed under where the app has no name for it. */
  relationship: string;
};

/** A page of a record's links, newest first. `next_cursor` reads the older ones; `prev_cursor` is always null. */
export type RecordRelationshipsPage = Omit<Schemas['RecordRelationshipPage'], 'items'> & { items: RecordRelationship[] };

export interface RecordRelationshipsOptions {
  /**
   * The app's own relationships, each by the package's name (`document_relation`) or its installed key. Left out or empty,
   * the list holds every relationship of the record the caller may read. Inside AgentFlow that includes the organization's
   * own and other packages', under their installed keys, so name the ones your screen shows.
   */
  relationships?: string | string[];
  /** `outgoing` for the links the record is the start of, `incoming` for those it is the end of; both when left out. */
  direction?: 'outgoing' | 'incoming';
  /** Whether links that have ended are listed; `exclude` when left out. */
  ended?: 'exclude' | 'include' | 'only';
  /** 1 to 200; 50 when left out. */
  limit?: number;
  /** The `next_cursor` of the previous page, taken with the same `relationships`, `direction` and `ended`; null reads the first page. */
  cursor?: string | null;
}

/** A name that is no entity or relationship of the app, or one that is off, refused before the links are requested. */
export class RecordRelationshipsError extends Error {
  constructor(
    readonly code: 'ENTITY_NOT_FOUND' | 'RELATIONSHIP_NOT_FOUND',
    message: string,
  ) {
    super(message);
    this.name = 'RecordRelationshipsError';
  }
}

const NO_APP = new Set(['APP_CALLER_REQUIRED', 'APP_NOT_INSTALLED']);
const PREFIX = 'relationship:';

/** One record's links to other records, across relationships. The entity is given by its key or its id, and relationships by the package's own names, which the answer uses too. */
export async function recordRelationships(
  client: AgentFlowClient,
  entity: string,
  recordId: string,
  options: RecordRelationshipsOptions = {},
): Promise<RecordRelationshipsPage> {
  const objects = getAppObjects(client);
  let hasNames = false;
  try {
    // An app registered without a package is answered with an empty list.
    hasNames = (await objects.load()).objects.length > 0;
  } catch (error) {
    // A caller that is no installed app has no names to translate, but an entity's key cannot be read without them.
    if (!UUID.test(entity) || !(error instanceof AgentFlowError) || !NO_APP.has(error.code)) throw error;
  }

  const entityId = UUID.test(entity) ? entity : objects.id(`entity:${entity}`);
  if (entityId === null) throw new RecordRelationshipsError('ENTITY_NOT_FOUND', `recordRelationships: no entity "${entity}" in this app, or it is off`);

  const { relationships = [], direction, ended, limit, cursor } = options;
  const asked = typeof relationships === 'string' ? [relationships] : relationships;
  const names = hasNames ? namesByKey(objects) : new Map<string, string>();
  const relationship = hasNames ? asked.map((name) => installedKey(objects, names, name)) : asked;

  try {
    const page = await ok<Schemas['RecordRelationshipPage']>(
      client.GET('/entities/{entity_id}/records/{record_id}/relationships', {
        params: { path: { entity_id: entityId, record_id: recordId }, query: { relationship, direction, ended, limit, cursor: cursor ?? undefined } },
      }),
    );
    return { ...page, items: page.items.map((link) => ({ ...link, relationship: names.get(link.relationship) ?? link.relationship })) };
  } catch (error) {
    if (error instanceof AgentFlowError && error.status === 404 && error.code === 'ROUTE_NOT_FOUND') {
      throw new PlatformTooOldError('list_record_relationships', error.status, error.code, error.detail, error.requestId);
    }
    throw error;
  }
}

/** The package's own name of each of the app's relationships, by the key it is installed under. */
function namesByKey(objects: AppObjects): Map<string, string> {
  const names = new Map<string, string>();
  for (const o of objects.current?.objects ?? []) {
    if (o.kind === 'relationship' && o.key !== null) names.set(o.key, o.logical_key.slice(PREFIX.length));
  }
  return names;
}

function installedKey(objects: AppObjects, names: Map<string, string>, name: string): string {
  const key = objects.find(PREFIX + name)?.key ?? (names.has(name) ? name : null);
  if (key === null) throw new RecordRelationshipsError('RELATIONSHIP_NOT_FOUND', `recordRelationships: no relationship "${name}" in this app, or it is off`);
  return key;
}
