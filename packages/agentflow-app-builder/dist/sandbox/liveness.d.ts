import { CliError } from "../errors.js";
import { type Platform } from "../platform.js";
import { type SandboxState } from "./state.js";
export declare const madeElsewhere: (state: SandboxState, root: string, verb: string) => CliError;
export declare function requireGone(platform: Platform, state: SandboxState): Promise<void>;
export declare const unseen: (error: unknown) => boolean;
export type Liveness = {
    live: true;
} | {
    live: false;
    word: string;
};
export declare function liveness(platform: Platform, state: SandboxState): Promise<Liveness>;
//# sourceMappingURL=liveness.d.ts.map