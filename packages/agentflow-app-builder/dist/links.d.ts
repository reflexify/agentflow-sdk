import { type ObjectEntry } from "./core.js";
import { type EntitySource } from "./invariants.js";
type Field = Record<string, unknown> & {
    key: string;
    type: string;
};
type Json = Record<string, unknown>;
export declare function keptAttribute(relationship: Json): string | undefined;
export declare function linkFields(relationship: Json): Field[];
export declare const relationshipSources: (configDir: string, keys: readonly string[]) => Map<string, Json>;
export declare function linkObjects(key: string, relationship: Json, sources: ReadonlyMap<string, EntitySource>): ObjectEntry[];
export declare function checkLinkUses(built: readonly ObjectEntry[], relationships: ReadonlyMap<string, Json>, sources: ReadonlyMap<string, EntitySource>): void;
export declare const holdsRelationshipLinks: (built: readonly ObjectEntry[]) => boolean;
export {};
//# sourceMappingURL=links.d.ts.map