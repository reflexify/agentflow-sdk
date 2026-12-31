import { readSse, type SseFrame } from '@reflexify/agentflow-sdk';
import type { Waiting } from './attachment.js';
import { CHAT_LANGUAGES, type ChatLanguage } from './strings.js';

/** The answer to a question: `message_id` names the question as its row does, which is not the row's own position. */
export interface Choice {
  message_id: string;
  key: string;
}

export interface Choices {
  message_id: string;
  options: { key: string; label: string }[];
}

export type Author = 'visitor' | 'agent' | 'person' | 'system';

export interface LoggedMessage {
  position: number;
  author: Author;
  author_display: string | null;
  text: string;
  client_message_id: string | null;
  stream_id?: string;
  stream_segment?: number;
  /** Absent when false, and from a server older than the marker, whose park rows then read as whole replies. */
  stream_parked?: true;
  /**
   * A system row the platform wrote on its own account, which the window draws in its own words. `unanswered`: the run
   * answering the visitor failed having stored nothing. Absent on every other row, and from an older server.
   */
  notice?: string;
  /** The message came with a file, which the window cannot show again. */
  file?: 'file' | 'screenshot';
  /** The answers this message offers. Read through `choicesOf`. */
  choices?: Choices;
  /** On the visitor's message that answered by a press, whose `text` is the label. */
  choice?: Choice;
  created_at: string;
}

const CHOICES_MAX = 5;
/** Shows nothing, as the server judges it: space, control and format characters, and the letters and signs drawn as empty room. */
const SHOWS_NOTHING = /^[\p{White_Space}\p{Cc}\p{Cf}\u2800\u3164\u115f\u1160\uffa0]*$/u;

/** The answers a row offers, or null for a list that does not read, which leaves the row its text alone. */
export function choicesOf(row: LoggedMessage): Choices | null {
  const { message_id: id, options } = row.choices ?? {};
  if (typeof id !== 'string' || !Array.isArray(options) || options.length === 0 || options.length > CHOICES_MAX) return null;
  const reads = options.every((o) => typeof o?.key === 'string' && typeof o.label === 'string' && !SHOWS_NOTHING.test(o.label));
  return reads ? { message_id: id, options } : null;
}

export interface ChatConfig {
  branding: {
    color: string | null;
    logo_url: string | null;
    languages: ChatLanguage[];
    greetings: Partial<Record<ChatLanguage, string>>;
  };
  verify_methods: string[];
  /** Absent from an older API, which never holds a first message. */
  verify_before_first_message?: boolean;
  /** Only while the chat takes files. */
  files?: { types: string[]; max_bytes: number };
  /** Only while the chat takes captures of the page. */
  capture?: true;
}

export interface OpenedSession {
  token: string;
  expires_at: string;
}

export class ChatRefusal extends Error {
  readonly status: number;
  readonly code: string;
  readonly retryAfterMs: number | null;
  constructor(status: number, code: string, retryAfterMs: number | null) {
    super(`chat refused: ${status} ${code}`);
    this.status = status;
    this.code = code;
    this.retryAfterMs = retryAfterMs;
  }

  get unavailable(): boolean {
    return this.status === 403 || this.status === 404;
  }
}

export type VerifyMethod = 'email_code' | 'agentflow';

const VERIFY_METHODS: readonly string[] = ['email_code', 'agentflow'] satisfies VerifyMethod[];

/** The methods the window can draw a form for; `site` is the site's own. */
export const drawableMethods = (methods: readonly string[]): VerifyMethod[] => methods.filter((m): m is VerifyMethod => VERIFY_METHODS.includes(m));

export type ReplyEvent =
  | { kind: 'started' | 'activity'; stream_id: string; segment: number; label: string | null }
  | { kind: 'delta'; stream_id: string; segment: number; text: string }
  | { kind: 'done' | 'abandoned'; stream_id: string; segment: number };

export type Sleep = (ms: number, signal?: AbortSignal) => Promise<void>;

export interface Upload {
  headers: Record<string, string>;
  body: FormData;
  signal?: AbortSignal;
  onProgress(fraction: number): void;
}

export type UploadImpl = (url: string, upload: Upload) => Promise<Response>;

export interface ChatApiOptions {
  upload?: UploadImpl;
  sleep?: Sleep;
  random?: () => number;
}

export type FollowState = 'connecting' | 'live' | 'waiting' | 'ended';

export interface FollowHandlers {
  message(row: LoggedMessage): void;
  typing(until: number | null): void;
  reply(event: ReplyEvent): void;
  verify(methods: VerifyMethod[]): void;
  closed(reason: string): void;
  invalid(): void;
  unavailable(): void;
  unreachable(): void;
  state(state: FollowState): void;
}

export interface Follow {
  stop(): void;
}

export type ChatApi = ReturnType<typeof chatApi>;

const PAGE = 100;
const RETRIES = 3;
const RETRY_WAIT_MAX_MS = 30_000;
const BACKOFF_MIN_MS = 1_000;
const BACKOFF_MAX_MS = 30_000;
const STABLE_MS = 15_000;
const CONFIG_ATTEMPTS = 8;
const UNANSWERED_CONNECTS = 3;

const defaultSleep: Sleep = (ms, signal) =>
  new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener('abort', done, { once: true });
  });

/** The logo `GET config` names, resolved against the URL that answered it, so
 *  an uploaded logo's relative address (`logo/{id}`) names the origin and path
 *  the window reaches the API at. Kept only when it is `https` or on that origin. */
export function logoUrl(value: string | null | undefined, configUrl: string): string | null {
  if (!value) return null;
  try {
    const base = new URL(configUrl, globalThis.location?.href);
    const url = new URL(value, base);
    return url.protocol === 'https:' || url.origin === base.origin ? url.href : null;
  } catch {
    return null;
  }
}

export function apiOrigin(attribute: string | null, scriptOrigin: string | null, pageOrigin: string): string {
  if (attribute?.trim()) return attribute.trim().replace(/\/+$/, '').replace(/\/api\/v1$/, '');
  return scriptOrigin ?? pageOrigin;
}

/** `fetch` tells nothing of how much of a body has gone. */
const xhrUpload: UploadImpl = (url, { headers, body, signal, onProgress }) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const request = new XMLHttpRequest();
    const stop = () => request.abort();
    request.open('POST', url);
    for (const [name, value] of Object.entries(headers)) request.setRequestHeader(name, value);
    request.upload.addEventListener('progress', (event) => event.lengthComputable && onProgress(event.loaded / event.total));
    request.addEventListener('load', () => resolve(new Response(request.responseText || null, { status: request.status })));
    request.addEventListener('error', () => reject(new TypeError('The upload got no answer')));
    request.addEventListener('abort', () => reject(signal?.reason));
    request.addEventListener('loadend', () => signal?.removeEventListener('abort', stop));
    signal?.addEventListener('abort', stop, { once: true });
    request.send(body);
  });

function backoffFrom(random: () => number) {
  let next = BACKOFF_MIN_MS;
  return {
    wait(): number {
      const wait = next / 2 + (random() * next) / 2;
      next = Math.min(next * 2, BACKOFF_MAX_MS);
      return Math.round(wait);
    },
    reset(): void {
      next = BACKOFF_MIN_MS;
    },
  };
}

const retryAfter = (refusal: ChatRefusal) => (refusal.retryAfterMs === null ? null : Math.min(refusal.retryAfterMs, BACKOFF_MAX_MS));

const isEventStream = (response: Response) => response.headers.get('content-type')?.toLowerCase().startsWith('text/event-stream') ?? false;

async function refusalOf(response: Response): Promise<ChatRefusal> {
  const problem = (await response.json().catch(() => null)) as { type?: unknown } | null;
  const code = typeof problem?.type === 'string' ? problem.type : `HTTP_${response.status}`;
  const retryAfter = response.headers.get('retry-after')?.trim();
  return new ChatRefusal(response.status, code, retryAfter && /^\d+$/.test(retryAfter) ? Number(retryAfter) * 1000 : null);
}

export function chatApi(origin: string, publicKey: string, fetchImpl: typeof fetch, options: ChatApiOptions = {}) {
  const root = `${origin}/api/v1/chat/${encodeURIComponent(publicKey)}`;
  const sleep = options.sleep ?? defaultSleep;
  const random = options.random ?? Math.random;
  const upload = options.upload ?? xhrUpload;

  async function call<T>(method: string, path: string, token?: string, body?: unknown, language?: ChatLanguage, signal?: AbortSignal): Promise<T> {
    const headers: Record<string, string> = {};
    if (token) headers.authorization = `Bearer ${token}`;
    if (language) headers['accept-language'] = language;
    if (body !== undefined) headers['content-type'] = 'application/json';
    for (let attempt = 0; ; attempt++) {
      const response = await fetchImpl(`${root}/${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), signal });
      if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T;
      const refusal = await refusalOf(response);
      const wait = refusal.retryAfterMs;
      if (response.status !== 429 || attempt >= RETRIES || wait === null || wait > RETRY_WAIT_MAX_MS) throw refusal;
      await sleep(wait, signal);
      // Cut short while it waits out the 429, the call's answer is that 429.
      if (signal?.aborted) throw refusal;
    }
  }

  async function config(failed?: () => void, attempts = CONFIG_ATTEMPTS): Promise<ChatConfig> {
    const backoff = backoffFrom(random);
    for (let attempt = 1; ; attempt++) {
      try {
        const answer = await call<ChatConfig>('GET', 'config');
        const languages = answer.branding.languages.filter((l) => CHAT_LANGUAGES.includes(l));
        const logo_url = logoUrl(answer.branding.logo_url, `${root}/config`);
        return { ...answer, verify_before_first_message: answer.verify_before_first_message === true, branding: { ...answer.branding, languages, logo_url } };
      } catch (error) {
        const refusal = error instanceof ChatRefusal ? error : null;
        if ((refusal && refusal.status < 500) || attempt >= attempts) throw error;
        failed?.();
        await sleep((refusal && retryAfter(refusal)) ?? backoff.wait());
      }
    }
  }

  async function history(token: string, after: number): Promise<LoggedMessage[]> {
    const rows: LoggedMessage[] = [];
    for (let cursor = after; ; ) {
      const { messages } = await call<{ messages: LoggedMessage[] }>('GET', `messages?after=${cursor}&limit=${PAGE}`, token);
      rows.push(...messages);
      if (messages.length < PAGE) return rows;
      cursor = messages[messages.length - 1]!.position;
    }
  }

  /** Sent once: a file is not sent again behind the visitor's back, so a `429` is the answer. */
  async function postFile(token: string, text: string, clientMessageId: string, file: Waiting, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<void> {
    const body = new FormData();
    body.append('text', text);
    if (file.details) body.append('capture', JSON.stringify(file.details));
    // Last: the server reads the parts in order, and the words before the file.
    body.append('file', file.blob, file.name);
    const response = await upload(`${root}/messages/file?client_message_id=${clientMessageId}`, {
      headers: { authorization: `Bearer ${token}` },
      body,
      signal,
      onProgress,
    });
    if (!response.ok) throw await refusalOf(response);
  }

  function follow(token: string, after: number, on: FollowHandlers): Follow {
    let cursor = after;
    let state: FollowState = 'connecting';
    const backoff = backoffFrom(random);
    let connection: AbortController | null = null;
    const halt = new AbortController();
    let unanswered = 0;

    const ended = () => state === 'ended';
    const move = (next: FollowState) => {
      if (ended() || state === next) return;
      state = next;
      on.state(next);
    };
    const end = () => {
      move('ended');
      connection?.abort();
      halt.abort();
    };
    const deliver = (frame: SseFrame) => {
      switch (frame.event) {
        case 'message': {
          const row = JSON.parse(frame.data) as LoggedMessage;
          cursor = Math.max(cursor, row.position);
          on.message(row);
          return;
        }
        case 'reply.started':
        case 'reply.activity':
        case 'reply.delta':
        case 'reply.done':
        case 'reply.abandoned':
          on.reply({ ...JSON.parse(frame.data), kind: frame.event.slice('reply.'.length) } as ReplyEvent);
          return;
        case 'typing': {
          const { until } = JSON.parse(frame.data) as { until: string | null };
          on.typing(until === null ? null : Date.parse(until));
          return;
        }
        case 'verify.requested': {
          const { methods } = JSON.parse(frame.data) as { methods: string[] };
          on.verify(drawableMethods(methods));
          return;
        }
        case 'closed': {
          const { reason } = JSON.parse(frame.data) as { reason: string };
          on.closed(reason);
          end();
          return;
        }
      }
    };

    const run = async () => {
      while (!ended()) {
        move('connecting');
        const controller = new AbortController();
        connection = controller;
        let answered = false;
        let liveSince: number | null = null;
        let refusedWait: number | null = null;
        try {
          const headers: Record<string, string> = { authorization: `Bearer ${token}`, accept: 'text/event-stream' };
          if (cursor > 0) headers['last-event-id'] = String(cursor);
          const response = await fetchImpl(`${root}/stream`, { headers, signal: controller.signal });
          if (ended()) return;
          answered = true;
          if (!response.ok) {
            const refusal = await refusalOf(response);
            if (ended()) return;
            if (refusal.status === 401 || refusal.unavailable) {
              if (refusal.status === 401) on.invalid();
              else on.unavailable();
              end();
              return;
            }
            if (refusal.status === 429) refusedWait = retryAfter(refusal);
          } else if (response.body && isEventStream(response)) {
            move('live');
            liveSince = Date.now();
            for await (const frame of readSse(response.body, controller.signal)) {
              deliver(frame);
              if (ended()) return;
              backoff.reset();
            }
          } else {
            void response.body?.cancel().catch(() => undefined);
          }
        } catch {}
        if (ended()) return;
        unanswered = answered ? 0 : unanswered + 1;
        if (unanswered === UNANSWERED_CONNECTS) on.unreachable();
        if (liveSince !== null && Date.now() - liveSince >= STABLE_MS) backoff.reset();
        move('waiting');
        await sleep(refusedWait ?? backoff.wait(), halt.signal);
      }
    };
    void run();
    return { stop: end };
  }

  return {
    config,
    openSession: (identityToken?: string, signal?: AbortSignal) =>
      call<OpenedSession>('POST', 'sessions', undefined, identityToken ? { identity_token: identityToken } : {}, undefined, signal),
    post: (token: string, content: { text: string } | { choice: Choice }, clientMessageId: string, signal?: AbortSignal) =>
      call<{ position: number }>('POST', 'messages', token, { ...content, client_message_id: clientMessageId }, undefined, signal),
    postFile,
    history,
    close: (token: string) => call<void>('DELETE', 'session', token),
    identify: (token: string, identityToken: string, signal?: AbortSignal) =>
      call<void>('POST', 'session/identity', token, { identity_token: identityToken }, undefined, signal),
    giveEmail: (token: string, email: string) => call<void>('POST', 'session/email', token, { email }),
    sendCode: (token: string, email: string) => call<unknown>('POST', 'session/verify/email', token, { email }),
    confirmCode: (token: string, code: string, language: ChatLanguage) => call<void>('POST', 'session/verify/email/confirm', token, { code }, language),
    startSignIn: (token: string) => call<{ authorize_url: string }>('POST', 'session/verify/agentflow', token),
    confirmSignIn: (token: string, code: string, language: ChatLanguage) =>
      call<void>('POST', 'session/verify/agentflow/confirm', token, { code }, language),
    follow,
  };
}
