import { beforeEach, expect, vi, type Mock } from 'vitest';
import type { AgentFlowChat } from '../src/chat/element.js';
import type { ChatConfig, LoggedMessage, UploadImpl } from '../src/chat/transport.js';

export const CHAT_ORIGIN = 'https://api.test';
export const PUBLIC_KEY = 'pub_test';

export const CHAT_CONFIG: ChatConfig = {
  branding: { color: '#0f766e', logo_url: null, languages: ['en', 'vi'], greetings: { en: 'Hello there' } },
  verify_methods: [],
};

export interface ChatCall {
  method: string;
  path: string;
  headers: Headers;
  body: unknown;
  signal?: AbortSignal;
  /** An upload's fields, in the order sent, and what tells the window how much of it has gone. */
  form?: [string, FormDataEntryValue][];
  progress?(fraction: number): void;
}

export interface FakeStream {
  headers: Headers;
  cancelled: boolean;
  push(event: string, data: unknown, id?: number): void;
  end(): void;
}

export type Route = (call: ChatCall) => Response | Promise<Response> | undefined;

const encoder = new TextEncoder();

export const answer = (status: number, body?: unknown, headers: Record<string, string> = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

export const row = (position: number, author: LoggedMessage['author'], text: string, clientId: string | null = null): LoggedMessage => ({
  position,
  author,
  author_display: null,
  text,
  client_message_id: clientId,
  created_at: '2026-11-22T00:00:00Z',
});

export function fakeChat(override: Route = () => undefined) {
  const calls: ChatCall[] = [];
  const streams: FakeStream[] = [];
  let sessions = 0;
  let position = 0;
  const fetchImpl = async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = new URL(String(input));
    const call: ChatCall = {
      method: init.method ?? 'GET',
      path: url.pathname.replace(`/api/v1/chat/${PUBLIC_KEY}/`, '') + url.search,
      headers: new Headers(init.headers),
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
      signal: init.signal ?? undefined,
    };
    return respond(call);
  };
  const upload: UploadImpl = async (url, { headers, body, signal, onProgress }) => {
    const { pathname, search } = new URL(url);
    const path = pathname.replace(`/api/v1/chat/${PUBLIC_KEY}/`, '') + search;
    return respond({ method: 'POST', path, headers: new Headers(headers), body: undefined, form: [...body.entries()], signal, progress: onProgress });
  };
  const respond = async (call: ChatCall): Promise<Response> => {
    calls.push(call);
    // As fetch does, an abort rejects with the signal's reason a request not yet answered.
    const { signal } = call;
    if (signal?.aborted) throw signal.reason;
    const answered = Promise.resolve(override(call) ?? route(call));
    if (!signal) return answered;
    return new Promise<Response>((resolve, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      answered.then(resolve, reject);
    });
  };
  const route = (call: ChatCall): Response => {
    switch (`${call.method} ${call.path.split('?')[0]}`) {
      case 'GET config':
        return answer(200, CHAT_CONFIG);
      case 'POST sessions':
        sessions++;
        return answer(201, { token: `afv_${sessions}`, expires_at: '2026-11-23T00:00:00Z' });
      case 'POST messages':
      case 'POST messages/file':
        return answer(200, { position: ++position });
      case 'DELETE session':
        return new Response(null, { status: 204 });
      case 'GET stream': {
        let controller!: ReadableStreamDefaultController<Uint8Array>;
        const stream: FakeStream = {
          headers: call.headers,
          cancelled: false,
          push: (event, data, id) => controller.enqueue(encoder.encode(`${id === undefined ? '' : `id: ${id}\n`}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)),
          end: () => controller.close(),
        };
        const body = new ReadableStream<Uint8Array>({
          start: (c) => void (controller = c),
          cancel: () => void (stream.cancelled = true),
        });
        streams.push(stream);
        return new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
      }
      default:
        return answer(404, { type: 'NOT_FOUND', title: 'Not Found', status: 404 });
    }
  };
  return { fetch: fetchImpl as typeof fetch, upload, calls, streams };
}

export async function until(ready: () => boolean, what: string, limit = 200): Promise<void> {
  for (let i = 0; i < limit; i++) {
    if (ready()) return;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  throw new Error(`timed out waiting for ${what}`);
}

export type Chat = ReturnType<typeof fakeChat>;
export type ChatElement = HTMLElement & { fetchImpl?: typeof fetch; uploadImpl?: UploadImpl } & Pick<
  AgentFlowChat,
  'endChat' | 'captureScreen' | 'canCapture' | 'setPageContext'
>;

interface Mount {
  alongside?: boolean;
  attributes?: Record<string, string>;
  open?: boolean;
}

export async function mountChat(
  chat: Chat,
  { alongside = false, attributes = {}, open = true }: Mount = {},
): Promise<{ element: ChatElement; root: ShadowRoot; send(text: string): Promise<HTMLElement> }> {
  if (!alongside) document.body.innerHTML = '';
  const element = document.createElement('agentflow-chat') as ChatElement;
  element.setAttribute('connection', PUBLIC_KEY);
  element.setAttribute('api-base', `${CHAT_ORIGIN}/api/v1/`);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  element.fetchImpl = chat.fetch;
  element.uploadImpl = chat.upload;
  document.body.append(element);
  const root = element.shadowRoot!;
  const part = (name: string) => root.querySelector<HTMLElement>(`[part='${name}']`)!;
  await until(() => !part('launcher').hidden, 'the launcher');
  if (open) part('launcher').click();
  const send = async (text: string) => {
    const before = root.querySelectorAll("[part='message']").length;
    (part('input') as HTMLTextAreaElement).value = text;
    part('composer').dispatchEvent(new Event('submit', { cancelable: true }));
    const bubbles = root.querySelectorAll<HTMLElement>("[part='message']");
    expect(bubbles.length, 'the bubble shows at once').toBe(before + 1);
    return bubbles[bubbles.length - 1]!;
  };
  return { element, root, send };
}

export const problem = (status: number, type: string, headers: Record<string, string> = {}) => answer(status, { type, title: type, status }, headers);

export const shown = (root: ShadowRoot, name: string) => {
  const node = root.querySelector<HTMLElement>(`[part='${name}']`)!;
  return node.hidden ? null : node.textContent;
};
export const input = (root: ShadowRoot) => root.querySelector<HTMLTextAreaElement>("[part='input']")!;
export const settle = async () => {
  for (let i = 0; i < 20; i++) await new Promise((resolve) => setTimeout(resolve, 0));
};

export const VERIFY_FIRST = { ...CHAT_CONFIG, verify_methods: ['email_code'], verify_before_first_message: true };
export const SITE = { ...CHAT_CONFIG, verify_methods: ['site'] };

const encoded = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
export const siteToken = (sub: string) => `${encoded({ alg: 'HS256', typ: 'JWT' })}.${encoded({ sub, exp: 4_102_444_800 })}.c2lnbmF0dXJl`;

export const statusOf = (bubble: HTMLElement) => bubble.querySelector("[part='status']")?.textContent;
export const sheetOf = (root: ShadowRoot) => root.querySelector<HTMLElement>("[part='sheet']")!;

export function chatWith(config: object, override: Route = () => undefined): Chat {
  return fakeChat((call) => override(call) ?? (call.path === 'config' ? answer(200, config) : undefined));
}

export function askCode(root: ShadowRoot) {
  const email = root.querySelector<HTMLInputElement>('#sheet-email')!;
  email.value = 'ada@example.org';
  email.form!.dispatchEvent(new Event('submit', { cancelable: true }));
}

export async function enterCode(root: ShadowRoot) {
  const field = (name: string) => root.querySelector<HTMLInputElement>(`#sheet-${name}`)!;
  askCode(root);
  await until(() => !field('code').closest('form')!.hidden, 'the code form');
  field('code').value = '123456';
  field('code').form!.dispatchEvent(new Event('submit', { cancelable: true }));
}

export async function confirmByEmail(root: ShadowRoot) {
  await enterCode(root);
  await until(() => sheetOf(root).hidden === true, 'the form closed');
}

export const MB = 1024 * 1024;
export const FILES = { types: ['.png', '.jpg', '.jpeg', '.webp', '.txt', '.csv', '.pdf', '.docx', '.xlsx'], max_bytes: 5 * MB };
export const WITH_FILES = { ...CHAT_CONFIG, files: FILES };
export const PDF_BYTES = '%PDF-1.7 invoice';
export const pdf = (name = 'invoice.pdf', bytes: BlobPart = PDF_BYTES) => new File([bytes], name, { type: 'application/pdf' });
export const photo = (name = 'corner.jpeg', type = 'image/jpeg') => new File(['photo with a location'], name, { type });

/** What a picture is redrawn as: its bytes say so, and its type is what the canvas was asked for. */
export const REDRAWN = 'redrawn';

/** jsdom draws nothing: stands in for what decodes a picture, which it answers, and what draws and encodes one. */
export function fakePictures() {
  const decode: Mock<(blob: Blob) => Promise<object>> = vi.fn();
  beforeEach(() => {
    decode.mockReset().mockImplementation(async () => ({ width: 800, height: 600, close: () => undefined }));
    vi.stubGlobal('createImageBitmap', decode);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({ fillRect: vi.fn(), drawImage: vi.fn() }) as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type) => done(new Blob([REDRAWN], { type })));
  });
  return decode;
}

export const isUpload = (call: ChatCall) => call.path.startsWith('messages/file?');
export const uploads = (chat: Chat) => chat.calls.filter(isUpload);
export const texts = (chat: Chat) => chat.calls.filter((c) => c.method === 'POST' && c.path === 'messages');
export const idOf = (call: ChatCall) => new URLSearchParams(call.path.split('?')[1]).get('client_message_id');
export const never = () => new Promise<Response>(() => undefined);

export async function sentParts(call: ChatCall) {
  return Promise.all(call.form!.map(async ([name, value]) => (typeof value === 'string' ? [name, value] : [name, value.name, value.type, await value.text()])));
}

export async function mountFiles(override: Route = () => undefined, config: object = WITH_FILES, attributes: Record<string, string> = {}, open = true) {
  const chat = chatWith(config, override);
  const mounted = await mountChat(chat, { attributes, open });
  const { root } = mounted;
  const part = (name: string) => root.querySelector<HTMLElement>(`[part='${name}']`);
  const bubbles = () => [...root.querySelectorAll<HTMLElement>("[part='message']")];
  /** As a browser hands over a file copied in Finder, with its name as text, or one dropped. */
  const give = (type: 'paste' | 'drop', files: File[], types = type === 'paste' ? ['text/plain', 'Files'] : ['Files']) => {
    const event = new Event(type, { bubbles: true, cancelable: true, composed: true });
    Object.defineProperty(event, type === 'paste' ? 'clipboardData' : 'dataTransfer', { value: { files, types } });
    input(root).dispatchEvent(event);
    return event;
  };
  const waiting = () => (part('tray') && !part('tray')!.hidden ? part('file-name')!.textContent : null);
  const attach = async (file: File, name = file.name) => {
    give('paste', [file]);
    await until(() => waiting() === name && part('tray')!.getAttribute('data-state') === 'ready', `${name} waiting`);
  };
  const submit = () => part('composer')!.dispatchEvent(new Event('submit', { cancelable: true }));
  const write = (text: string) => {
    input(root).value = text;
    submit();
    return bubbles().at(-1)!;
  };
  /** Sends the file with its words, and waits until it is going up. */
  const upload = async (text: string, file = pdf()) => {
    const before = uploads(chat).length;
    await attach(file);
    const bubble = write(text);
    await until(() => uploads(chat).length === before + 1, 'the upload');
    return bubble;
  };
  return { ...mounted, chat, part, bubbles, give, waiting, attach, submit, write, upload };
}

export type Mounted = Awaited<ReturnType<typeof mountFiles>>;

/** Whether the page can find any trace of the file: in the window, its log lines' pictures, or the site's storage. */
export function traces({ root }: Mounted, ...words: string[]): string[] {
  const held = [root.innerHTML, input(root).value, JSON.stringify({ ...localStorage }), JSON.stringify({ ...sessionStorage })].join('\n');
  return [...words.filter((word) => held.includes(word)), ...(root.querySelector('canvas') ? ['a picture'] : [])];
}
