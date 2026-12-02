export declare const MANIFEST_MEMBERS: string[];
export declare const OPTIONAL_MEMBERS: Set<string>;
export declare function checkUiMember(ui: unknown): void;
export declare const RUN_FOLLOW_PLATFORM = "2028.01";
export declare function uiContractWarnings(source: Record<string, unknown>): string[];
export declare const CONNECTION_SET_PLATFORM = "2028.02";
export interface ManifestParameter {
    key: string;
    type: string;
    category?: string;
    multiple?: boolean;
}
export declare const usesConnectionSet: (parameters: readonly ManifestParameter[]) => boolean;
export declare function manifestSource(configDir: string): Record<string, unknown> & {
    parameters: ManifestParameter[];
};
//# sourceMappingURL=manifest.d.ts.map