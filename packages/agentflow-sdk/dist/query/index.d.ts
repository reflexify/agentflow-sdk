/** A read that did not answer within the module client's deadline (`readDeadlineMs`). */
export declare class QueryTimeoutError extends Error {
    readonly timeoutMs: number;
    constructor(timeoutMs: number);
}
export interface ModuleQueryClientOptions {
    /** How long an answer is served without asking again, in milliseconds from when it arrived. Default 5_000. */
    staleTime?: number;
    /**
     * How long one attempt of a read may take before it fails with `QueryTimeoutError`, in milliseconds: a whole number
     * from 1 to 2_147_483_647 (the largest `setTimeout` takes), or `false` for no deadline. Default 15_000.
     */
    readDeadlineMs?: number | false;
    /** `false` turns retries off (a test, say). Default: the module rule, {@link retryRead}. */
    retry?: false;
}
/**
 * Whether a failed read is asked once more ({@link retryDelay} later): only once, and only when asking again can help. That is
 * a fetch that got no answer (a `TypeError` with one of the fetch's own network messages), or an answer of 500, 502 or
 * 504, or a 503 `SEARCH_INDEX_NOT_READY` (the search engine could not finish matching the words yet; AgentFlow's own
 * steps retry it). An error a module wraps around one of these is judged by what it wraps: an error with a numeric
 * `status` (and its `code`) by those, otherwise by its `cause`.
 *
 * Never anything else: not a 4xx (a refusal answers the same), not 429 or another 503 (a busy or unavailable server,
 * which a burst of retries makes worse; the SDK's fetch retries them with `Retry-After` only for a GET or a keyed write,
 * and record queries are neither), not `PlatformTooOldError`, a read past its deadline, an aborted read, or a bug.
 */
export declare function retryRead(failureCount: number, error: unknown): boolean;
/**
 * How long to wait before the retry: exponential backoff with full jitter, capped at 8 s, as AgentFlow's own web app
 * waits. Screens that fail together would otherwise retry at the same instant and send the burst again.
 */
export declare function retryDelay(attempt: number): number;
/** The settings the helper gives the client, which TanStack's `QueryClientConfig` accepts. */
export interface ModuleQueryClientConfig {
    defaultOptions: {
        queries: {
            staleTime: number;
            retry: false | ((failureCount: number, error: unknown) => boolean);
            retryDelay: (attempt: number) => number;
            refetchOnWindowFocus: false;
        };
        mutations: {
            retry: false;
        };
    };
}
/** The defaulted options the helper reads and sets. */
interface DefaultedQueryOptions {
    _type?: unknown;
    getNextPageParam?: unknown;
    persister?: unknown;
}
/** What the helper needs of TanStack's `QueryClient` class: its constructor and `defaultQueryOptions`. */
export type QueryClientClass = new (config: ModuleQueryClientConfig) => {
    defaultQueryOptions(options: never): DefaultedQueryOptions;
};
/**
 * A TanStack Query client with defaults that are safe for an AgentFlow module: an answer is served for 5 s from when it
 * arrived, a failed read is retried at most once and only when repeating can help ({@link retryRead}, after
 * {@link retryDelay}), a tab switch refetches nothing, a write is never retried, and each attempt of a read fails with
 * `QueryTimeoutError` after 15 s. `fetchQuery` retries by the same rule, where TanStack's own default for it is no retry.
 *
 * Pass the `QueryClient` class the module's screens use, imported from `@tanstack/react-query`: the client is made from
 * that class, so it shares one copy of query-core with `useQuery` (its cache, its focus and online managers), whatever
 * version a lockfile update leaves beside it. The SDK imports nothing of TanStack's.
 *
 * An infinite query (`useInfiniteQuery`, `fetchInfiniteQuery`) gets no deadline: query-core runs a persister around all
 * of its pages at once and reads its signal before any page does, so a deadline there would time the whole refetch and
 * abort every paged read when its screen unmounts. Nor does a query that sets its own `persister`.
 *
 * Create one client per module mount and call `client.clear()` in the unmount. Never share one across mounts: a remount
 * may be another person or another organization. Never change the data a query returns: TanStack shares the same
 * objects among every screen that reads the query.
 */
export declare function createModuleQueryClient<C extends QueryClientClass>(QueryClient: C, options?: ModuleQueryClientOptions): InstanceType<C>;
export {};
//# sourceMappingURL=index.d.ts.map