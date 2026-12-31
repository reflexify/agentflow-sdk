import type { AgentFlowClient } from '../client.js';
import type { components } from '../generated/public.js';
type Schemas = components['schemas'];
/** One link of the record. A link whose other record the person may not read is left out. Where only its name is missing or hidden, `other.label` is the entity's name. An outgoing link that names its other record by a value has it in `other.key`, and is `other.waiting`, with `other.record_id` null, until a record has that value. One that ended while it waited has `other.waiting` false and `other.record_id` null, and so has one that ended and whose record was deleted for good since, so a null id alone does not mean that a link waits. */
export type RecordRelationship = Omit<Schemas['RecordRelationship'], 'relationship'> & {
    /** The package's own name for the relationship; the key it is installed under where the app has no name for it. */
    relationship: string;
};
/** A page of a record's links, newest first. `next_cursor` reads the older ones; `prev_cursor` is always null. */
export type RecordRelationshipsPage = Omit<Schemas['RecordRelationshipPage'], 'items'> & {
    items: RecordRelationship[];
};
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
export declare class RecordRelationshipsError extends Error {
    readonly code: 'ENTITY_NOT_FOUND' | 'RELATIONSHIP_NOT_FOUND';
    constructor(code: 'ENTITY_NOT_FOUND' | 'RELATIONSHIP_NOT_FOUND', message: string);
}
/** One record's links to other records, across relationships. The entity is given by its key or its id, and relationships by the package's own names, which the answer uses too. */
export declare function recordRelationships(client: AgentFlowClient, entity: string, recordId: string, options?: RecordRelationshipsOptions): Promise<RecordRelationshipsPage>;
export {};
//# sourceMappingURL=relationships.d.ts.map