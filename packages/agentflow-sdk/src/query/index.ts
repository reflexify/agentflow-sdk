import { PlatformTooOldError } from '../errors.js';

/** A read that did not answer within the module client's deadline (`readDeadlineMs`). */
export class QueryTimeoutError extends Error {
  constructor(readonly timeoutMs: number) {
    super(`The read did not answer within ${timeoutMs / 1000} s`);
    this.name = 'QueryTimeoutError';
  }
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

const RETRIED_STATUSES = new Set([500, 502, 504]);
const MAX_TIMEOUT_MS = 2_147_483_647;

/**
 * The `TypeError` a browser's or Node's `fetch` rejects with when no answer came back: Chrome's "Failed to fetch",
 * Firefox's "NetworkError when attempting to fetch resource.", Safari's "Load failed" and its older wordings, and
 * undici's "fetch failed". A connection lost while the body is read: Chrome and Safari say the same as above from
 * `json()` and `text()`, Firefox says "Content-Length header of network response exceeds response Body." there and
 * "Error in input stream" from a `response.body` reader, Chrome's reader says "network error", and undici says
 * "terminated"; the last three are matched whole. Any other `TypeError` is a bug in the module, which asking again
 * does not fix.
 */
const NETWORK_FAILURE =
  /^(Failed to fetch|NetworkError when attempting to fetch resource|Content-Length header of network response exceeds response Body|Load failed|fetch failed|The network connection was lost|The Internet connection appears to be offline|network error$|Error in input stream$|terminated$)/;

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
export function retryRead(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) return false;
  let current = error;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth++) {
    if (current instanceof QueryTimeoutError || current instanceof PlatformTooOldError) return false;
    const { status, code, cause } = current as { status?: unknown; code?: unknown; cause?: unknown };
    if (typeof status === 'number') return RETRIED_STATUSES.has(status) || (status === 503 && code === 'SEARCH_INDEX_NOT_READY');
    if (current instanceof TypeError) return NETWORK_FAILURE.test(current.message);
    current = cause;
  }
  return false;
}

/**
 * How long to wait before the retry: exponential backoff with full jitter, capped at 8 s, as AgentFlow's own web app
 * waits. Screens that fail together would otherwise retry at the same instant and send the burst again.
 */
export function retryDelay(attempt: number): number {
  const base = Math.min(1000 * 2 ** attempt, 8000);
  return base / 2 + Math.random() * (base / 2);
}

/**
 * Wraps every attempt of a read in a deadline. TanStack shares a pending fetch with every caller until it settles, so a
 * request that never answers would hold every screen that asks the same on Loading. At the deadline the attempt fails
 * with `QueryTimeoutError` (the query goes to its error state, and the next fetch starts a new request), and the
 * `signal` the query function was given aborts, which frees the connection when the function passed it on.
 *
 * This rides on `persister`, the one hook query-core runs around each attempt of a query's function (there is no
 * default function to wrap, and a `behavior` is skipped for an infinite query). An infinite query gets none: for one,
 * query-core calls a persister around all its pages at once and reads the query's signal before any page asks for it.
 */
/** What the deadline reads of the context TanStack gives a query function. */
interface QueryFnContext {
  readonly signal: AbortSignal;
}

function deadline(ms: number) {
  return (queryFn: (context: QueryFnContext) => unknown, context: QueryFnContext): Promise<unknown> => {
    const expired = new AbortController();
    let signal: AbortSignal | undefined;
    // Copied by descriptor, and `signal` read only when the function reads it: query-core cancels a fetch on unmount
    // only when its function read the signal, and a spread would read it for every query.
    const { signal: _, ...descriptors } = Object.getOwnPropertyDescriptors(context);
    const wrapped = Object.defineProperties({}, descriptors) as QueryFnContext;
    Object.defineProperty(wrapped, 'signal', {
      enumerable: true,
      get: () => (signal ??= AbortSignal.any([context.signal, expired.signal])),
    });
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const error = new QueryTimeoutError(ms);
        reject(error);
        expired.abort(error);
      }, ms);
      Promise.resolve()
        .then(() => queryFn(wrapped))
        .then(resolve, reject)
        .finally(() => clearTimeout(timer));
    });
  };
}

/** The settings the helper gives the client, which TanStack's `QueryClientConfig` accepts. */
export interface ModuleQueryClientConfig {
  defaultOptions: {
    queries: {
      staleTime: number;
      retry: false | ((failureCount: number, error: unknown) => boolean);
      retryDelay: (attempt: number) => number;
      refetchOnWindowFocus: false;
    };
    mutations: { retry: false };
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
export function createModuleQueryClient<C extends QueryClientClass>(
  QueryClient: C,
  options: ModuleQueryClientOptions = {},
): InstanceType<C> {
  const ms = options.readDeadlineMs ?? 15_000;
  if (ms !== false && !(Number.isInteger(ms) && ms >= 1 && ms <= MAX_TIMEOUT_MS)) {
    throw new RangeError(`readDeadlineMs must be a whole number from 1 to ${MAX_TIMEOUT_MS}, or false`);
  }
  const withDeadline = ms === false ? undefined : deadline(ms);
  const Base = QueryClient as QueryClientClass;
  class ModuleQueryClient extends Base {
    override defaultQueryOptions(queryOptions: never): DefaultedQueryOptions {
      const defaulted = super.defaultQueryOptions(queryOptions);
      // An infinite query is told by `getNextPageParam`, which every one has: react-query defaults the options before
      // the infinite observer marks them with `_type`.
      const infinite = defaulted._type === 'infinite' || defaulted.getNextPageParam !== undefined;
      if (withDeadline && !infinite && defaulted.persister === undefined) defaulted.persister = withDeadline;
      return defaulted;
    }
  }
  return new ModuleQueryClient({
    defaultOptions: {
      queries: {
        staleTime: options.staleTime ?? 5_000,
        retry: options.retry ?? retryRead,
        retryDelay,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  }) as InstanceType<C>;
}
