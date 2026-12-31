export class AgentFlowError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly detail?: string,
    readonly requestId?: string,
    readonly fieldErrors?: unknown[],
  ) {
    super(detail ? `${code}: ${detail}` : code);
    this.name = 'AgentFlowError';
  }
}

/**
 * The platform serves no such operation: an AgentFlow older than it answers the path with `405`, or with `404` and
 * `ROUTE_NOT_FOUND`. A module can catch this and fall back to what that platform offers.
 */
export class PlatformTooOldError extends AgentFlowError {
  constructor(
    readonly operation: string,
    status: number,
    code: string,
    detail?: string,
    requestId?: string,
  ) {
    super(status, code, detail, requestId);
    this.message = `This AgentFlow is too old for ${operation}`;
    this.name = 'PlatformTooOldError';
  }
}

export async function ok<T>(result: Promise<{ data?: T; error?: unknown; response: Response }>): Promise<T> {
  const { data, error, response } = await result;
  if (response.ok && error === undefined) return data as T;
  const p = (error ?? {}) as { type?: string; detail?: string; request_id?: string; field_errors?: unknown[] };
  throw new AgentFlowError(response.status, p.type ?? `HTTP_${response.status}`, p.detail, p.request_id, p.field_errors ?? undefined);
}
