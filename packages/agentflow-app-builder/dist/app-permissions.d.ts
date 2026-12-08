import { type ObjectEntry } from "./core.js";
export declare const APP_PERMISSIONS_PLATFORM = "2028.02";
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
export declare function suggestedRolesOf(value: unknown, permissions: ReadonlySet<string>): unknown[];
export declare function checkPermissionReferences(objects: readonly ObjectEntry[]): void;
export declare const holdsAppPermissions: (objects: readonly ObjectEntry[], suggestedRoles: unknown) => boolean;
//# sourceMappingURL=app-permissions.d.ts.map