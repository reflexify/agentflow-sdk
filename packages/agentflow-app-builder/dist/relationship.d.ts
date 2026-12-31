import { type ObjectEntry } from "./core.js";
import type { PackageAccess } from "./invariants.js";
export declare const RELATIONSHIP_FIND_PLATFORM = "2028.03";
export declare const RELATIONSHIP_LINKS_PLATFORM = "2028.03";
export declare function checkEndMatches(objects: readonly ObjectEntry[], access: PackageAccess): void;
export declare function relationshipObject(configDir: string, key: string): ObjectEntry;
export declare function holdsLinkIdentity(objects: readonly ObjectEntry[]): boolean;
export declare function checkRelationshipSteps(objects: ObjectEntry[]): void;
//# sourceMappingURL=relationship.d.ts.map