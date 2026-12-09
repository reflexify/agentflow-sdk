export type ClaimedNames = {
    workflows: string[];
    agents: string[];
};
export declare function convertDraft(zip: Uint8Array, dir: string): Promise<{
    dir: string;
    files: number;
    names: ClaimedNames;
    warnings: string[];
}>;
//# sourceMappingURL=convert.d.ts.map