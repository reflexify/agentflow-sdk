import { type ObjectEntry } from "./core.js";
export declare const APP_PERMISSIONS_PLATFORM = "2028.02";
export declare const APP_AUDIENCE_PERMISSIONS_PLATFORM = "2028.02";
export declare const APP_ACTOR_TESTS_PLATFORM = "2028.02";
export declare const VIEW_AUDIENCE_PLATFORM = "2028.02";
export declare const RECOMMENDED_READERS_PLATFORM = "2028.02";
export declare const PERMISSION_GRANTS_PLATFORM = "2028.02";
export declare const appPermission: (key: string) => string;
export declare const holdsPermission: (key: string) => {
    in: (string | {
        var: string;
    })[];
};
export declare function permissionCandidate(key: string, fallback: unknown[]): {
    kind: "permission";
    id: string;
    fallback: unknown[];
};
export declare function appPermissionObject(configDir: string, key: string): ObjectEntry;
export declare function carriedPlatformPermissions(requires: unknown, grants: readonly {
    to: string;
    entity?: string;
    operations?: object;
    record_scopes?: object;
}[]): Set<string>;
export declare function suggestedRolesOf(value: unknown, permissions: ReadonlySet<string>, platform?: ReadonlySet<string>): unknown[];
export declare function audiencePermissionsOf(value: unknown, permissions: ReadonlyMap<string, boolean>): string[];
export declare function checkPermissionReferences(objects: readonly ObjectEntry[]): void;
export declare const holdsAppActorTest: (objects: readonly ObjectEntry[]) => boolean;
export declare const holdsViewAudience: (objects: readonly ObjectEntry[]) => boolean;
export declare const holdsRecommendedReaders: (objects: readonly ObjectEntry[]) => boolean;
export declare const holdsPermissionGrant: (grants: readonly {
    to: string;
    entity?: string;
}[]) => boolean;
export declare const holdsAppPermissions: (objects: readonly ObjectEntry[], suggestedRoles: unknown) => boolean;
//# sourceMappingURL=app-permissions.d.ts.map