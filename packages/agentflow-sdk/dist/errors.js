export class AgentFlowError extends Error {
    status;
    code;
    detail;
    requestId;
    fieldErrors;
    constructor(status, code, detail, requestId, fieldErrors) {
        super(detail ? `${code}: ${detail}` : code);
        this.status = status;
        this.code = code;
        this.detail = detail;
        this.requestId = requestId;
        this.fieldErrors = fieldErrors;
        this.name = 'AgentFlowError';
    }
}
/**
 * The platform serves no such operation: an AgentFlow older than it answers the path with `405`, or with `404` and
 * `ROUTE_NOT_FOUND`. A module can catch this and fall back to what that platform offers.
 */
export class PlatformTooOldError extends AgentFlowError {
    operation;
    constructor(operation, status, code, detail, requestId) {
        super(status, code, detail, requestId);
        this.operation = operation;
        this.message = `This AgentFlow is too old for ${operation}`;
        this.name = 'PlatformTooOldError';
    }
}
export async function ok(result) {
    const { data, error, response } = await result;
    if (response.ok && error === undefined)
        return data;
    const p = (error ?? {});
    throw new AgentFlowError(response.status, p.type ?? `HTTP_${response.status}`, p.detail, p.request_id, p.field_errors ?? undefined);
}
//# sourceMappingURL=errors.js.map