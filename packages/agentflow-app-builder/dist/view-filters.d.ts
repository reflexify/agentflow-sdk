import { type EntitySource } from "./invariants.js";
export interface FilterSurface {
    entityKey: string;
    file: EntitySource;
    sources: ReadonlyMap<string, EntitySource>;
    where: string;
    preset: boolean;
}
type Field = Record<string, unknown>;
export declare function windowIsValid(slug: string): boolean;
export declare function targetOf(reference: Field, sources: ReadonlyMap<string, EntitySource>): {
    file: EntitySource;
    entityKey: string;
} | undefined;
export declare function checkFilterRule(rule: unknown, surface: FilterSurface, pointer: string): void;
export {};
//# sourceMappingURL=view-filters.d.ts.map