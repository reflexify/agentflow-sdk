import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { focusManager, InfiniteQueryObserver, QueryClient, QueryObserver } from '@tanstack/query-core';
import { AgentFlowError, PlatformTooOldError } from '../src/errors.js';
import { createModuleQueryClient, QueryTimeoutError, retryDelay } from '../src/query/index.js';

/** A module's own error around what failed, as the starter's `CasesError`. */
class ModuleError extends Error {
  constructor(readonly code: string, cause?: unknown) {
    super(code, { cause });
  }
}

describe('createModuleQueryClient', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    { failure: 'a fetch that got no answer', error: new TypeError('Failed to fetch'), calls: 2 },
    { failure: "undici's fetch that got no answer", error: new TypeError('fetch failed'), calls: 2 },
    { failure: "Firefox's fetch that got no answer", error: new TypeError('NetworkError when attempting to fetch resource.'), calls: 2 },
    { failure: "Firefox's body read that lost its connection", error: new TypeError('Content-Length header of network response exceeds response Body.'), calls: 2 },
    { failure: "Firefox's body reader that lost its connection", error: new TypeError('Error in input stream'), calls: 2 },
    { failure: "Chrome's body reader that lost its connection", error: new TypeError('network error'), calls: 2 },
    { failure: "undici's body read that lost its connection", error: new TypeError('terminated'), calls: 2 },
    { failure: 'a bug whose message starts like a lost connection', error: new TypeError('network error handler is not a function'), calls: 1 },
    { failure: 'a bug whose message starts like a body cut short', error: new TypeError('terminated is not defined'), calls: 1 },
    { failure: 'a 500', error: new AgentFlowError(500, 'INTERNAL'), calls: 2 },
    { failure: 'a 502', error: new AgentFlowError(502, 'HTTP_502'), calls: 2 },
    { failure: 'a 504', error: new AgentFlowError(504, 'HTTP_504'), calls: 2 },
    { failure: 'a 503 SEARCH_INDEX_NOT_READY', error: new AgentFlowError(503, 'SEARCH_INDEX_NOT_READY'), calls: 2 },
    { failure: 'a 503 SEARCH_BUSY', error: new AgentFlowError(503, 'SEARCH_BUSY'), calls: 1 },
    { failure: 'a 503', error: new AgentFlowError(503, 'HTTP_503'), calls: 1 },
    { failure: 'a 429', error: new AgentFlowError(429, 'RATE_LIMITED'), calls: 1 },
    { failure: 'a 404', error: new AgentFlowError(404, 'NOT_FOUND'), calls: 1 },
    { failure: 'a 403', error: new AgentFlowError(403, 'FORBIDDEN'), calls: 1 },
    { failure: "a module's error wrapping a 404", error: new ModuleError('NOT_FOUND', new AgentFlowError(404, 'NOT_FOUND')), calls: 1 },
    { failure: "a module's error wrapping a 502", error: new ModuleError('HTTP_502', new AgentFlowError(502, 'HTTP_502')), calls: 2 },
    { failure: "a module's error wrapping a fetch that got no answer", error: new ModuleError('NETWORK', new TypeError('Load failed')), calls: 2 },
    { failure: "a module's error with no cause", error: new ModuleError('NETWORK'), calls: 1 },
    { failure: 'a bug', error: new TypeError("Cannot read properties of undefined (reading 'items')"), calls: 1 },
    { failure: 'an answer that is not JSON', error: new SyntaxError('Unexpected token < in JSON'), calls: 1 },
    { failure: 'a platform too old', error: new PlatformTooOldError('totalRecords', 405, 'HTTP_405'), calls: 1 },
    { failure: 'a read past its deadline', error: new QueryTimeoutError(15_000), calls: 1 },
    { failure: 'a read past its own AbortSignal.timeout', error: new DOMException('timed out', 'TimeoutError'), calls: 1 },
  ])('$failure is asked $calls time(s) in all', async ({ error, calls }) => {
    const client = createModuleQueryClient(QueryClient);
    const queryFn = vi.fn(() => Promise.reject(error));
    const read = client.fetchQuery({ queryKey: ['case'], queryFn });
    const settled = read.catch((e: unknown) => e);
    await vi.runAllTimersAsync();
    expect(await settled).toBe(error);
    expect(queryFn).toHaveBeenCalledTimes(calls);
  });

  it('fails a read that never answers at the deadline, and asks afresh on the next fetch', async () => {
    const client = createModuleQueryClient(QueryClient);
    let signal: AbortSignal | undefined;
    const queryFn = vi.fn((context: { signal: AbortSignal }) => {
      signal ??= context.signal;
      return new Promise<never>(() => {});
    });
    const first = client.fetchQuery({ queryKey: ['case'], queryFn }).catch((e: unknown) => e);
    const shared = client.fetchQuery({ queryKey: ['case'], queryFn }).catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(14_999);
    expect(queryFn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await first).toBeInstanceOf(QueryTimeoutError);
    expect(await shared).toBeInstanceOf(QueryTimeoutError);
    expect(signal?.aborted).toBe(true);
    expect(client.getQueryState(['case'])).toMatchObject({ status: 'error', fetchStatus: 'idle' });

    void client.fetchQuery({ queryKey: ['case'], queryFn }).catch(() => {});
    await vi.advanceTimersByTimeAsync(0);
    expect(queryFn).toHaveBeenCalledTimes(2);
  });

  // query-core cancels a fetch when its last screen unmounts only if the function read its signal; the deadline's
  // wrapper must not read it for every query, or a read that ignores it would be thrown away on each unmount.
  it('lets a read that ignores its signal finish after its screen unmounts', async () => {
    const client = createModuleQueryClient(QueryClient);
    let answer: (rows: string[]) => void = () => {};
    const queryFn = () => new Promise<string[]>((resolve) => (answer = resolve));
    const unsubscribe = new QueryObserver(client, { queryKey: ['case'], queryFn }).subscribe(() => {});
    await vi.advanceTimersByTimeAsync(0);
    unsubscribe();
    answer(['row']);
    await vi.advanceTimersByTimeAsync(0);
    expect(client.getQueryData(['case'])).toEqual(['row']);
  });

  // query-core runs a persister around all of an infinite query's pages at once, and reads its signal before any page
  // does, so an unmounted screen would abort every paged read. An infinite query gets no deadline instead.
  it('gives an infinite query no deadline, and lets its read finish after its screen unmounts', async () => {
    const client = createModuleQueryClient(QueryClient);
    let answer: (page: string[]) => void = () => {};
    // In react-query's order: useInfiniteQuery defaults the options before the observer marks them as infinite.
    const defaulted = client.defaultQueryOptions({
      queryKey: ['case', 'pages'],
      queryFn: () => new Promise<string[]>((resolve) => (answer = resolve)),
      initialPageParam: null,
      getNextPageParam: () => null,
    } as Parameters<typeof client.defaultQueryOptions>[0]);
    const observer = new InfiniteQueryObserver(client, defaulted as unknown as ConstructorParameters<typeof InfiniteQueryObserver>[1]);
    const unsubscribe = observer.subscribe(() => {});
    await vi.advanceTimersByTimeAsync(20_000);
    expect(client.getQueryState(['case', 'pages'])).toMatchObject({ status: 'pending', fetchStatus: 'fetching' });
    unsubscribe();
    answer(['row']);
    await vi.advanceTimersByTimeAsync(0);
    expect(client.getQueryData(['case', 'pages'])).toEqual({ pages: [['row']], pageParams: [null] });
  });

  it('refetches nothing when the window regains focus', async () => {
    const client = createModuleQueryClient(QueryClient);
    const queryFn = vi.fn(async () => ['row']);
    const unsubscribe = new QueryObserver(client, { queryKey: ['case'], queryFn }).subscribe(() => {});
    client.mount();
    await vi.advanceTimersByTimeAsync(6_000);
    focusManager.setFocused(false);
    focusManager.setFocused(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(queryFn).toHaveBeenCalledTimes(1);
    unsubscribe();
    client.unmount();
    focusManager.setFocused(undefined);
  });

  it('waits between a half and the whole of an exponential step before retrying, capped at 8 s', async () => {
    const random = vi.spyOn(Math, 'random');
    for (const [attempt, base] of [[0, 1000], [1, 2000], [2, 4000], [3, 8000], [6, 8000]] as const) {
      random.mockReturnValue(0);
      expect(retryDelay(attempt)).toBe(base / 2);
      random.mockReturnValue(0.999_999);
      expect(retryDelay(attempt)).toBeLessThanOrEqual(base);
      expect(retryDelay(attempt)).toBeGreaterThan(base * 0.99);
    }
    random.mockReturnValue(0);
    const client = createModuleQueryClient(QueryClient);
    const queryFn = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    void client.fetchQuery({ queryKey: ['case'], queryFn }).catch(() => {});
    await vi.advanceTimersByTimeAsync(499);
    expect(queryFn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(queryFn).toHaveBeenCalledTimes(2);
    random.mockRestore();
  });

  it('refuses a deadline setTimeout cannot hold', () => {
    expect(() => createModuleQueryClient(QueryClient, { readDeadlineMs: Infinity })).toThrow(RangeError);
    expect(() => createModuleQueryClient(QueryClient, { readDeadlineMs: 2 ** 31 })).toThrow(RangeError);
    expect(() => createModuleQueryClient(QueryClient, { readDeadlineMs: false })).not.toThrow();
  });

  it('serves an answer for 5 s from when it arrived', async () => {
    const client = createModuleQueryClient(QueryClient);
    const queryFn = vi.fn(async () => ['row']);
    await client.fetchQuery({ queryKey: ['case'], queryFn });
    await vi.advanceTimersByTimeAsync(4_999);
    await client.fetchQuery({ queryKey: ['case'], queryFn });
    expect(queryFn).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1);
    await client.fetchQuery({ queryKey: ['case'], queryFn });
    expect(queryFn).toHaveBeenCalledTimes(2);
  });
});
