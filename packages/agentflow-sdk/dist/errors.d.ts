export declare class AgentFlowError extends Error {
    readonly status: number;
    readonly code: string;
    readonly detail?: string | undefined;
    readonly requestId?: string | undefined;
    readonly fieldErrors?: unknown[] | undefined;
    constructor(status: number, code: string, detail?: string | undefined, requestId?: string | undefined, fieldErrors?: unknown[] | undefined);
}
/**
 * The platform serves no such operation: an AgentFlow older than it answers the path with `405`, or with `404` and
 * `ROUTE_NOT_FOUND`. A module can catch this and fall back to what that platform offers.
 */
export declare class PlatformTooOldError extends AgentFlowError {
    readonly operation: string;
    constructor(operation: string, status: number, code: string, detail?: string, requestId?: string);
}
export declare function ok<T>(result: Promise<{
    data?: T;
    error?: unknown;
    response: Response;
}>): Promise<T>;
//# sourceMappingURL=errors.d.ts.map