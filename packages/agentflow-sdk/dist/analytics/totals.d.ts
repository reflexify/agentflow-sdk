import type { AgentFlowClient } from '../client.js';
import type { components } from '../generated/public.js';
type Schemas = components['schemas'];
export type TotalsRequest = Schemas['RecordTotalsRequest'];
export type TotalsResult = Schemas['TotalsResult'];
/** An entity key that names no entity of the app, or one that is off, refused before the totals are requested. */
export declare class TotalRecordsError extends Error {
    readonly code: 'ENTITY_NOT_FOUND';
    constructor(code: 'ENTITY_NOT_FOUND', message: string);
}
/** Grouped totals over an entity's records, the entity given by its key or its id; the request is otherwise the API's. */
export declare function totalRecords(client: AgentFlowClient, entity: string, request: TotalsRequest): Promise<TotalsResult>;
export {};
//# sourceMappingURL=totals.d.ts.map