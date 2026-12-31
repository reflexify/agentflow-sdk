import type { Draft, Json } from "./manifest.js";
export declare const entityPicker: (entities: readonly string[]) => (value: unknown, where: string, pointer: string) => string;
export declare function viewSources(draft: Draft, scope: string): Json[];
export declare function metricSources(draft: Draft, scope: string): Json[];
export declare function entitySource(draft: Draft, key: string, entities: readonly string[]): Json;
//# sourceMappingURL=entities.d.ts.map