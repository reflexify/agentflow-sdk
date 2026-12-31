export interface EntitySource {
    key: string;
    fields: Record<string, unknown>[];
    [member: string]: unknown;
}
type Field = Record<string, unknown>;
type Json = Record<string, unknown>;
export declare const SYSTEM_FIELD_TYPES: ({
    key: string;
    type: string;
    target_entity_id?: undefined;
} | {
    key: string;
    type: string;
    target_entity_id: string;
})[];
export declare const SYSTEM_FIELDS: string[];
export interface ConnectionParameter {
    category?: string | undefined;
    multiple?: boolean;
}
export type Connections = ReadonlyMap<string, ConnectionParameter>;
export interface AccessEntry {
    access: "read" | "write";
    fields: ReadonlySet<string>;
}
export type PackageAccess = ReadonlyMap<string, ReadonlyMap<string, AccessEntry>>;
export declare function writeAccessOf(access: PackageAccess, packageId: string, entityKey: string): AccessEntry | undefined;
declare const USES: {
    readonly email_step: {
        readonly place: "an Email step";
        readonly verb: "send through";
        readonly categories: readonly ["email"];
    };
    readonly integration_step: {
        readonly place: "an Integration step";
        readonly verb: "call through";
        readonly categories: readonly ["crm", "erp"];
    };
    readonly message_step: {
        readonly place: "a Message step";
        readonly verb: "send through";
        readonly categories: readonly ["messaging"];
        readonly set: true;
    };
    readonly trigger: {
        readonly place: "a connected_app trigger";
        readonly verb: "listen through";
        readonly categories: readonly ["crm", "email", "erp", "messaging"];
        readonly set: true;
    };
    readonly source: {
        readonly place: "a source";
        readonly verb: "read through";
        readonly categories: readonly ["crm", "erp"];
    };
    readonly conversation_channel: {
        readonly place: "a conversation's channel";
        readonly verb: "be written from";
        readonly categories: readonly ["messaging"];
        readonly set: true;
    };
};
export declare function checkConnectionUse(connections: Connections, use: keyof typeof USES, key: string, where: string, pointer: string): void;
export declare const classifiedByUnit: (file: EntitySource) => boolean;
export declare function fieldKeysOf(file: EntitySource): Set<string>;
export declare function nameableKeysOf(file: EntitySource): Set<string>;
export declare function fieldOf(file: EntitySource, key: string): Field | undefined;
interface Declared {
    rules?: unknown;
    stage_model?: unknown;
    work?: unknown;
    document?: unknown;
    comments?: unknown;
    source?: unknown;
}
export declare function entityInvariants(file: EntitySource, params: Map<string, string>, entities: Map<string, EntitySource>, where: string, connections?: Connections, packages?: ReadonlySet<string>): Declared;
export declare const EXTENSIONS_PLATFORM = "2026.11";
export declare const QUERIED_BY_APP_PLATFORM = "2027.01";
export declare const usesQueriedByApp: (file: EntitySource) => boolean;
export declare function extensionBody(file: unknown, stem: string, where: string, access: PackageAccess): Json;
export interface EntitySourceContext {
    params: Map<string, string>;
    connections: Connections;
    entities: Map<string, EntitySource>;
    packages: ReadonlySet<string>;
}
export declare function entitySourceBody(file: unknown, stem: string, where: string, access: PackageAccess, ctx: EntitySourceContext): Json;
export interface EntitySourcesClaimed {
    targets: Set<string>;
    linesTaken: Set<string>;
}
export declare function entitySourcesTogether(sources: readonly {
    stem: string;
    file: unknown;
    where: string;
}[], access: PackageAccess, ctx: EntitySourceContext): void;
export declare function checkModulePage(file: EntitySource, hasUi: boolean, where: string): void;
export declare function grantRecordScope(file: EntitySource, entities: Map<string, EntitySource>, where: string, operation: string, scope: unknown, pointer: string): unknown;
export {};
//# sourceMappingURL=invariants.d.ts.map