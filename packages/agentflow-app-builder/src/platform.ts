import { CliError } from "./errors.js";

export type Env = Readonly<Record<string, string | undefined>>;
export type Answer = { status: number; body: Record<string, unknown> };
export type ServerEvent = { event: string; data: string; id: string | undefined };

const API_ROOT = "/api/v1";
const TIMEOUT_MS = 120_000;
// AgentFlow gives a visitor's file three minutes to arrive, and answers after that.
const FORM_TIMEOUT_MS = 190_000;
const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
export type KeyVar = "AGENTFLOW_TOKEN" | "AGENTFLOW_SANDBOX_KEY";
const KEY_HINTS: Record<KeyVar, string> = {
  AGENTFLOW_TOKEN: "check AGENTFLOW_TOKEN: the key must be a current service principal key (deploy also needs integration.admin)",
  AGENTFLOW_SANDBOX_KEY: "check AGENTFLOW_SANDBOX_KEY: the key must be a current service principal key whose role holds sandbox.create",
};
const KEY_MISSING: Record<KeyVar, string> = {
  AGENTFLOW_TOKEN: "AGENTFLOW_TOKEN is not set: set it to a service principal's key (afk_…), which an admin makes under Admin → Service principals",
  AGENTFLOW_SANDBOX_KEY:
    "AGENTFLOW_SANDBOX_KEY is not set: set it to a key of your organization whose role holds sandbox.create (an admin grants it; no built-in role has it)",
};
const CODE = /^[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$/;

// What a command that needs a deployment adds to a DEPLOY_NOT_CONFIGURED about a missing address or key: the checks that
// need none, each where its file exists.
export const OFFLINE_CHECKS = `with no deployment to ask, agentflow-app build --check, types --check (with a committed src/generated/app.ts) and sandbox check (with a sandbox.json) still run offline (the release skill's "Without a deployment" says what stays unchecked)`;

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): string => (typeof value === "string" ? value : "");

export function problemLine(problem: unknown): string {
  const p = isRecord(problem) ? problem : {};
  const object = isRecord(p.object) ? p.object : {};
  const kind = text(object.kind) || "package";
  const named = text(object.name) ? `${kind} "${text(object.name)}"` : kind;
  const where = text(p.path) ? `  ${text(p.path)}` : "";
  const fix = text(p.fix) ? ` (fix: ${text(p.fix)})` : "";
  return `${text(p.code) || "problem"}  ${named}${where}: ${text(p.message)}${fix}`.replace(/[\r\n]+/g, " ");
}

function causeOf(error: unknown): string {
  const cause = (error as { cause?: { code?: unknown; message?: unknown } } | undefined)?.cause;
  return text(cause?.code) || text(cause?.message) || (error instanceof Error ? error.message : String(error));
}

// "CODE on key at pointer: message": one finding of a plan, as the platform gives it.
export function planFindingLine(finding: unknown): string {
  const f = isRecord(finding) ? finding : {};
  const at = text(f.pointer) ? ` at ${text(f.pointer)}` : "";
  const said = text(f.message) ? `: ${text(f.message)}` : "";
  return `${text(f.code) || "finding"} on ${text(f.logical_key) || "the package"}${at}${said}`.replace(/[\r\n]+/g, " ");
}

const DEPENDENT = "APP_DEPENDS_ON_FAILED";
const NAMED_DEPENDENTS = 5;

// A refused plan's findings with the cause first: each finding that is not a skipped dependent, in the plan's order,
// then one line counting what was skipped because an object it needs failed, naming the first few. A plan lists one
// dependent per object that needed the failed one, so one bad option colour reads as a line among sixteen. With no
// other finding beside them, the object they need is one the plan's object table shows as Blocked.
export function causeFirst(findings: unknown[]): string[] {
  const dependent = (f: unknown) => isRecord(f) && f.code === DEPENDENT;
  const causes = findings.filter((f) => !dependent(f)).map(planFindingLine);
  const keys = findings.filter(dependent).map((f) => text((f as Record<string, unknown>).logical_key) || "an object");
  if (keys.length === 0) return causes;
  const one = keys.length === 1;
  const why = causes.length > 0 ? "failed" : "was blocked: see the plan's object table on the setup page";
  const named = keys.slice(0, NAMED_DEPENDENTS).join(", ");
  const more = keys.length > NAMED_DEPENDENTS ? `, and ${keys.length - NAMED_DEPENDENTS} more` : "";
  const line = `${DEPENDENT} on ${keys.length} ${one ? "object" : "objects"} skipped because an object ${one ? "it needs" : "they need"} ${why}: ${named}${more}`;
  return [...causes, line.replace(/[\r\n]+/g, " ")];
}

export class Refusal extends CliError {
  constructor(
    code: string,
    message: string,
    readonly status: number,
  ) {
    super(code, message);
  }
}

/** The request ended with no answer read: the address is wrong, the network failed, or the connection closed first. */
export class NoAnswer extends CliError {}

const findingLine = (finding: unknown): string => {
  const f = isRecord(finding) ? finding : {};
  const pair = isRecord(f.connection) ? ` (${text(f.connection.provider)} · ${text(f.connection.external_account_id)})` : "";
  return `${text(f.trigger) || "trigger"}: ${text(f.reason)}${pair}`.replace(/[\r\n]+/g, " ");
};

export class Platform {
  private constructor(
    readonly root: string,
    private readonly token: string | null,
    private readonly source: string,
    private readonly keyHint: string,
    private readonly tokens: readonly string[],
    private readonly headers: Readonly<Record<string, string>> = {},
  ) {}

  // `offline` is the sentence a command adds when the address or the key is not set: what to run instead, with no
  // deployment to ask. A malformed address gets none, since the person has one.
  static configure(env: Env, url: string | undefined, keyVar: KeyVar = "AGENTFLOW_TOKEN", offline?: string): Platform {
    const source = url !== undefined ? "--url" : "AGENTFLOW_URL";
    const raw = url ?? env.AGENTFLOW_URL;
    const instead = offline ? `; ${offline}` : "";
    if (!raw) {
      // Name the key too when it is missing, so a team sets both at once rather than meeting the second next run.
      const alsoKey = env[keyVar] ? "" : `; ${KEY_MISSING[keyVar]}`;
      throw new CliError(
        "DEPLOY_NOT_CONFIGURED",
        `AGENTFLOW_URL is not set: set it to the address you open AgentFlow at, such as https://agentflow.example.com, or pass --url${alsoKey}${instead}`,
      );
    }
    // The address is never echoed: it may carry a password.
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      throw new CliError("DEPLOY_NOT_CONFIGURED", `${source} is not a URL`);
    }
    if (parsed.username || parsed.password || parsed.search || parsed.hash) {
      throw new CliError("DEPLOY_NOT_CONFIGURED", `${source} must be the address alone, with no user, query or fragment`);
    }
    if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && LOOPBACK.has(parsed.hostname))) {
      throw new CliError(
        "DEPLOY_NOT_CONFIGURED",
        `${source} must start with https:// (http:// only for localhost), so the key never crosses the network in clear`,
      );
    }
    const token = env[keyVar];
    if (!token) throw new CliError("DEPLOY_NOT_CONFIGURED", `${KEY_MISSING[keyVar]}${instead}`);
    const root = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, "").replace(/\/api\/v1$/, "");
    return new Platform(root, token, source, KEY_HINTS[keyVar], [token]);
  }

  as(token: string | null, label: string, headers: Record<string, string> = {}): Platform {
    const hint = `${label} was refused: the sandbox may have expired or been deleted`;
    return new Platform(this.root, token, this.source, hint, token === null ? this.tokens : [...this.tokens, token], headers);
  }

  get(path: string, signal?: AbortSignal): Promise<Answer> {
    return this.send("GET", path, {}, signal);
  }

  delete(path: string, signal?: AbortSignal): Promise<Answer> {
    return this.send("DELETE", path, {}, signal);
  }

  postJson(path: string, body: unknown, headers: Record<string, string> = {}, signal?: AbortSignal): Promise<Answer> {
    return this.send("POST", path, { body: JSON.stringify(body), headers: { "content-type": "application/json", ...headers } }, signal);
  }

  patchJson(path: string, body: unknown, signal?: AbortSignal): Promise<Answer> {
    return this.send("PATCH", path, { body: JSON.stringify(body), headers: { "content-type": "application/json" } }, signal);
  }

  putJson(path: string, body: unknown): Promise<Answer> {
    return this.send("PUT", path, { body: JSON.stringify(body), headers: { "content-type": "application/json" } });
  }

  postPackage(path: string, bytes: Uint8Array, fileName: string, signal?: AbortSignal): Promise<Answer> {
    const form = new FormData();
    form.append("package", new Blob([new Uint8Array(bytes)], { type: "application/zip" }), fileName);
    return this.send("POST", path, { body: form, size: bytes.length }, signal);
  }

  postForm(path: string, body: FormData, size: number, timeoutMs = FORM_TIMEOUT_MS): Promise<Answer> {
    return this.send("POST", path, { body, size, timeoutMs });
  }

  unexpected(what: string): CliError {
    return new CliError("DEPLOY_UNREACHABLE", this.hide(`${this.root} answered, but not as AgentFlow does (${what}): check ${this.source}`));
  }

  private hide(message: string): string {
    return this.tokens.reduce((hidden, token) => hidden.split(token).join("[redacted]"), message);
  }

  private refusal(problem: Record<string, unknown>, status: number): Refusal {
    const code = text(problem.type);
    const said = text(problem.detail) || text(problem.title) || `refused with ${code}`;
    // AgentFlow's detail usually starts with its code, which every refusal the CLI prints already leads with.
    const detail = code && said.startsWith(`${code}: `) ? said.slice(code.length + 2) : said;
    const extensions = isRecord(problem.extensions) ? problem.extensions : {};
    const lines = [
      ...(Array.isArray(extensions.problems) ? extensions.problems.map(problemLine) : []),
      ...(Array.isArray(extensions.findings) ? extensions.findings.map(findingLine) : []),
      ...(Array.isArray(extensions.plan_findings) ? causeFirst(extensions.plan_findings).map((line) => `  ${line}`) : []),
    ];
    const hint = [
      ...(status === 401 || status === 403 ? [this.keyHint] : []),
    ];
    return new Refusal(code, this.hide([detail, ...lines, ...hint].join("\n")), status);
  }

  // Opens the server-sent events a GET answers, after `lastEventId` when given. Only the wait for the response's head is
  // timed, since a stream stays open for as long as the server keeps it. The events end when the response does, whether
  // the server ended it or the connection dropped.
  async events(path: string, lastEventId?: string): Promise<AsyncGenerator<ServerEvent>> {
    const head = new AbortController();
    const timer = setTimeout(() => head.abort(), TIMEOUT_MS);
    const headers = { accept: "text/event-stream", ...(lastEventId === undefined ? {} : { "last-event-id": lastEventId }) };
    let response: Response;
    try {
      response = await this.respond("GET", path, { headers }, head.signal);
    } finally {
      clearTimeout(timer);
    }
    if (!response.ok) throw this.failure(response.status, await this.bodyOf(response), undefined);
    if (!response.headers.get("content-type")?.startsWith("text/event-stream") || !response.body) {
      throw this.unexpected(`${response.status} without an event stream`);
    }
    return serverEvents(response.body);
  }

  private async respond(
    method: string,
    path: string,
    init: { body?: string | FormData; headers?: Record<string, string> },
    timeout: AbortSignal,
    signal?: AbortSignal,
    timeoutMs = TIMEOUT_MS,
  ): Promise<Response> {
    const key: Record<string, string> = this.token === null ? {} : { authorization: `Bearer ${this.token}` };
    let response: Response;
    try {
      response = await fetch(`${this.root}${API_ROOT}${path}`, {
        method,
        redirect: "manual",
        headers: { accept: "application/json, application/problem+json", ...this.headers, ...init.headers, ...key },
        body: init.body,
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      const reason = timeout.aborted ? `nothing within ${timeoutMs / 1000} s` : causeOf(error);
      throw new NoAnswer("DEPLOY_UNREACHABLE", this.hide(`no answer from ${this.root} (${reason}): check ${this.source} and your network`));
    }
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      throw new CliError(
        "DEPLOY_UNREACHABLE",
        this.hide(`${this.root} answered with a redirect${location ? ` to ${location}` : ""}: set ${this.source} to the address AgentFlow is served at`),
      );
    }
    return response;
  }

  private async bodyOf(response: Response, signal?: AbortSignal): Promise<unknown> {
    try {
      const raw = await response.text();
      return raw ? JSON.parse(raw) : undefined;
    } catch (error) {
      if (signal?.aborted) throw error;
      return undefined;
    }
  }

  private failure(status: number, body: unknown, size: number | undefined): CliError {
    return isRecord(body) && CODE.test(text(body.type)) ? this.refusal(body, status) : this.refusedInFront(status, size);
  }

  private async send(
    method: string,
    path: string,
    init: { body?: string | FormData; headers?: Record<string, string>; size?: number; timeoutMs?: number },
    signal?: AbortSignal,
  ): Promise<Answer> {
    const { timeoutMs = TIMEOUT_MS } = init;
    const response = await this.respond(method, path, init, AbortSignal.timeout(timeoutMs), signal, timeoutMs);
    const body = await this.bodyOf(response, signal);
    if (response.ok) {
      if (response.status === 204 && body === undefined) return { status: 204, body: {} };
      if (!isRecord(body)) throw this.unexpected(`${response.status} without a JSON object`);
      return { status: response.status, body };
    }
    throw this.failure(response.status, body, init.size ?? (typeof init.body === "string" ? Buffer.byteLength(init.body) : undefined));
  }

  private refusedInFront(status: number, size: number | undefined): CliError {
    if (status === 413) {
      const sent = size === undefined ? "" : ` (${size} bytes sent)`;
      return new CliError(
        "DEPLOY_UNREACHABLE",
        this.hide(`${this.root} answered 413${sent}: something in front of AgentFlow refused it as too large, so AgentFlow never saw it; raise that limit or send a smaller file`),
      );
    }
    if (status >= 500) return this.unexpected(`${status}: the answer did not come from AgentFlow`);
    return this.unexpected(`${status}`);
  }
}

// The events of a `text/event-stream` body, read as an EventSource reads them: a blank line ends an event, `data` lines
// join with a newline, a line starting `:` is a comment, an event with no data is none, and the last `id` seen stays the
// stream's last event id.
async function* serverEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ServerEvent> {
  let buffer = "";
  let event = "";
  let data: string[] = [];
  let id: string | undefined;
  const decoder = new TextDecoder();
  try {
    for await (const bytes of body) {
      buffer += decoder.decode(bytes, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop()!;
      for (const line of lines) {
        if (line === "") {
          if (data.length) yield { event: event || "message", data: data.join("\n"), id };
          event = "";
          data = [];
          continue;
        }
        const colon = line.indexOf(":");
        if (colon === 0) continue;
        const field = colon === -1 ? line : line.slice(0, colon);
        const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
        if (field === "event") event = value;
        else if (field === "data") data.push(value);
        else if (field === "id" && !value.includes("\0")) id = value === "" ? undefined : value;
      }
    }
  } catch {
    return;
  }
}
