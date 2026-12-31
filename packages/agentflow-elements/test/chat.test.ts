import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import '../src/chat/index.js';
import { chatApi, logoUrl, type FollowHandlers, type FollowState, type LoggedMessage } from '../src/chat/transport.js';
import {
  CHAT_CONFIG,
  CHAT_ORIGIN,
  PUBLIC_KEY,
  SITE,
  VERIFY_FIRST,
  WITH_FILES,
  answer,
  askCode,
  chatWith,
  confirmByEmail,
  enterCode,
  fakeChat,
  input,
  mountChat,
  never,
  pdf,
  problem,
  row,
  settle,
  sheetOf,
  shown,
  siteToken,
  statusOf,
  texts,
  until,
  type Chat,
  type ChatElement,
  type Route,
} from './chat-support.js';

function follower(chat: Chat) {
  const sleep = vi.fn(async (_ms: number, _signal?: AbortSignal) => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  const states: FollowState[] = [];
  const on: FollowHandlers = {
    message: vi.fn(),
    typing: vi.fn(),
    reply: vi.fn(),
    verify: vi.fn(),
    closed: vi.fn(),
    invalid: vi.fn(),
    unavailable: vi.fn(),
    unreachable: vi.fn(),
    state: (state) => states.push(state),
  };
  const api = chatApi(CHAT_ORIGIN, PUBLIC_KEY, chat.fetch, { sleep, random: () => 1 });
  const follow = api.follow('afv_1', 0, on);
  onTestFinished(() => follow.stop());
  return { sleep, states, on, follow };
}

const posts = (chat: Chat) => chat.calls.filter((c) => c.method === 'POST' && c.path === 'messages');
const sse = (body: ReadableStream<Uint8Array> | string) => new Response(body, { status: 200, headers: { 'content-type': 'text/event-stream' } });
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
  sessionStorage.clear();
});

const CASES: { name: string; run(): Promise<void> }[] = [
  {
    name: 'a reconnect sends Last-Event-ID with the last position',
    async run() {
      const chat = fakeChat();
      const { sleep } = follower(chat);
      await until(() => chat.streams.length === 1, 'the first connect');
      expect(chat.streams[0]!.headers.has('last-event-id'), 'nothing to resume from at position 0').toBe(false);
      chat.streams[0]!.push('message', row(3, 'agent', 'Hi'), 3);
      chat.streams[0]!.end();
      await until(() => chat.streams.length === 2, 'the reconnect');
      expect(chat.streams[1]!.headers.get('last-event-id')).toBe('3');
      expect(sleep).toHaveBeenCalledWith(1000, expect.anything());
    },
  },
  {
    name: 'a 429 is waited out by its Retry-After, at most 30 s, before connecting again',
    async run() {
      const waits = ['5', '3600'];
      const chat = fakeChat((call) => {
        const wait = call.path === 'stream' ? waits.shift() : undefined;
        return wait === undefined ? undefined : problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': wait });
      });
      const { sleep, states } = follower(chat);
      await until(() => chat.streams.length === 1, 'the connect after the waits');
      expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([5000, 30000]);
      expect(states).toEqual(['waiting', 'connecting', 'waiting', 'connecting', 'live']);
    },
  },
  {
    name: 'only an event stream is live, and the backoff resets after a parsed frame or 15 s connected, never on bytes alone',
    async run() {
      let clock = 0;
      vi.spyOn(Date, 'now').mockImplementation(() => clock);
      const encoder = new TextEncoder();
      const answers = [
        () => new Response('<html>maintenance</html>', { status: 200, headers: { 'content-type': 'text/html' } }),
        () => sse(': keep-alive\n\n'),
        () => sse(`id: 1\nevent: message\ndata: ${JSON.stringify(row(1, 'agent', 'Hi'))}\n\n`),
        () => sse(new ReadableStream<Uint8Array>({ pull: (c) => void ((clock += 15_000), c.enqueue(encoder.encode(': keep-alive\n\n')), c.close()) }, { highWaterMark: 0 })),
      ];
      const chat = fakeChat((call) => (call.path === 'stream' ? answers.shift()?.() : undefined));
      const { sleep, states, on } = follower(chat);
      await until(() => chat.streams.length === 1, 'the fifth connect');
      expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([1000, 2000, 1000, 1000]);
      expect(states[0], 'a page that is not an event stream is never live').toBe('waiting');
      expect(on.message).toHaveBeenCalledTimes(1);
    },
  },
  {
    name: 'a closed event stops the loop with no further connect and cancels the body',
    async run() {
      const chat = fakeChat();
      const { on, states } = follower(chat);
      await until(() => chat.streams.length === 1, 'the connect');
      chat.streams[0]!.push('closed', { reason: 'thread_closed' });
      await until(() => chat.streams[0]!.cancelled, 'the body cancelled');
      for (let i = 0; i < 20; i++) await new Promise((resolve) => setTimeout(resolve, 0));
      expect(on.closed).toHaveBeenCalledWith('thread_closed');
      expect(states.at(-1)).toBe('ended');
      expect(chat.calls.filter((c) => c.path === 'stream')).toHaveLength(1);
    },
  },
  ...[403, 404].map((status) => ({
    name: `a ${status} on the stream ends it with the unavailable notice and no reconnect`,
    async run() {
      const chat = fakeChat((call) => (call.path === 'stream' ? problem(status, status === 403 ? 'CHAT_ORIGIN_REFUSED' : 'NOT_FOUND') : undefined));
      const { root, send } = await mountChat(chat);
      await send('hello');
      await until(() => shown(root, 'notice') !== null, 'the notice');
      await settle();
      expect(shown(root, 'notice')).toBe('Chat is unavailable right now.');
      expect(input(root).disabled).toBe(true);
      expect(shown(root, 'end')).toBeNull();
      expect(chat.calls.filter((c) => c.path === 'stream')).toHaveLength(1);
    },
  })),
  {
    name: 'connects that get no answer report the stream unreachable once, at the third in a row',
    async run() {
      let failures = 4;
      const chat = fakeChat((call) => {
        if (call.path === 'stream' && failures-- > 0) throw new TypeError('Failed to fetch');
        return undefined;
      });
      const { on, sleep } = follower(chat);
      await until(() => chat.streams.length === 1, 'the connect that is answered');
      expect(sleep).toHaveBeenCalledTimes(4);
      expect(on.unreachable).toHaveBeenCalledTimes(1);
    },
  },
  ...[
    { how: 'answers 404', refuse: () => problem(404, 'NOT_FOUND') },
    { how: 'gets no answer, as a cross-origin refusal does,', refuse: () => Promise.reject(new TypeError('Failed to fetch')) },
  ].map(({ how, refuse }) => ({
    name: `writing after the key was rotated, when opening a session ${how} shows the unavailable notice, not a silent Not sent`,
    async run() {
      let rotated = false;
      const chat = fakeChat((call) => (rotated && (call.path === 'sessions' || call.path === 'config') ? refuse() : undefined));
      const { root, send } = await mountChat(chat);
      rotated = true;
      const bubble = await send('hello again');
      await until(() => bubble.getAttribute('data-state') === 'failed', 'the failed bubble');
      expect(shown(root, 'notice')).toBe('Chat is unavailable right now.');
      expect(input(root).disabled).toBe(true);
      expect(bubble.querySelector("[part='retry']")).toBeNull();
    },
  })),
  {
    name: 'a 503 on config is retried after its Retry-After, and the window then opens as usual',
    async run() {
      let refused = false;
      const chat = fakeChat((call) => {
        if (call.path !== 'config' || refused) return undefined;
        refused = true;
        return problem(503, 'SERVICE_UNAVAILABLE', { 'retry-after': '0' });
      });
      const { element, root } = await mountChat(chat);
      await until(() => !input(root).disabled, 'the input enabled');
      expect(chat.calls.filter((c) => c.path === 'config')).toHaveLength(2);
      expect(shown(root, 'greeting')).toBe('Hello there');
      expect(shown(root, 'notice')).toBeNull();
      expect(element.style.getPropertyValue('--afc-accent')).toBe('#0f766e');
    },
  },
  {
    name: 'a 429 on opening a session says too many chats were started, not too many messages',
    async run() {
      const chat = fakeChat((call) => (call.path === 'sessions' ? problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': '600' }) : undefined));
      const { root, send } = await mountChat(chat);
      const bubble = await send('hello');
      await until(() => bubble.getAttribute('data-state') === 'failed', 'the failed bubble');
      expect(shown(root, 'notice')).toBe('Too many chats were started from this network. Try again later.');
    },
  },
  {
    name: 'Escape while an input method is composing leaves the panel open; Escape after it closes the panel',
    async run() {
      const chat = fakeChat();
      const { root } = await mountChat(chat);
      const escape = (init: KeyboardEventInit, keyCode?: number) => {
        const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true, ...init });
        if (keyCode !== undefined) Object.defineProperty(event, 'keyCode', { get: () => keyCode });
        input(root).dispatchEvent(event);
      };
      const panelOpen = () => !root.querySelector<HTMLElement>("[part='panel']")!.hidden;
      escape({ isComposing: true });
      expect(panelOpen(), 'isComposing').toBe(true);
      escape({}, 229);
      expect(panelOpen(), 'keyCode 229').toBe(true);
      escape({});
      expect(panelOpen()).toBe(false);
    },
  },
  {
    name: 'a post the closing thread refuses goes to a new session on a clean log, with the same id',
    async run() {
      let release!: () => void;
      const held = new Promise<void>((resolve) => (release = resolve));
      const chat = fakeChat((call) => {
        if (call.path !== 'messages' || call.headers.get('authorization') !== 'Bearer afv_1' || posts(chat).length < 2) return undefined;
        return held.then(() => answer(409, { type: 'MESSAGE_THREAD_CLOSED', title: 'Conflict', status: 409 }));
      });
      const { root, send } = await mountChat(chat);
      const first = await send('first');
      await until(() => chat.streams.length === 1, 'the stream');
      chat.streams[0]!.push('message', row(1, 'visitor', 'first', first.getAttribute('data-client-id')), 1);
      chat.streams[0]!.push('message', row(2, 'agent', 'Hello'), 2);
      await until(() => root.querySelector("[data-position='2']") !== null, 'the reply');
      const second = await send('second');
      await until(() => posts(chat).length === 2, 'the refused post');
      chat.streams[0]!.push('closed', { reason: 'thread_closed' });
      await until(() => chat.streams[0]!.cancelled, 'the closed stream');
      release();
      await until(() => chat.streams.length === 2, 'the new stream');
      const clientId = second.getAttribute('data-client-id');
      expect(posts(chat).at(-1)!.body).toEqual({ text: 'second', client_message_id: clientId });
      expect(posts(chat).at(-1)!.headers.get('authorization')).toBe('Bearer afv_2');
      chat.streams[1]!.push('message', row(1, 'visitor', 'second', clientId), 1);
      await until(() => second.getAttribute('data-position') === '1', 'the new thread logs the message');
      expect(Array.from(root.querySelectorAll("[part='message'] [part='text']"), (n) => n.textContent)).toEqual(['second']);
    },
  },
  {
    name: "storage that throws still sends, and keeps the token for the page's life",
    async run() {
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('The operation is insecure.', 'SecurityError');
      });
      const chat = fakeChat();
      const { send } = await mountChat(chat);
      await send('first');
      await until(() => posts(chat).length === 1, 'the first post');
      await send('second');
      await until(() => posts(chat).length === 2, 'the second post');
      expect(chat.calls.filter((c) => c.path === 'sessions')).toHaveLength(1);
      expect(posts(chat).map((c) => c.headers.get('authorization'))).toEqual(['Bearer afv_1', 'Bearer afv_1']);
    },
  },
  {
    name: 'an optimistic bubble meeting its log row is the same node, now with its position and no status',
    async run() {
      const chat = fakeChat();
      const { send } = await mountChat(chat);
      const bubble = await send('Where is my order?');
      const status = () => bubble.querySelector("[part='status']")?.textContent;
      expect(status()).toBe('Sending…');
      await until(() => status() === 'Sent', 'Sent');
      await until(() => chat.streams.length === 1, 'the stream');
      const clientId = bubble.getAttribute('data-client-id')!;
      expect(clientId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', clientId), 1);
      await until(() => bubble.hasAttribute('data-position'), 'the log row');
      expect(bubble.isConnected).toBe(true);
      expect(bubble.getAttribute('data-position')).toBe('1');
      expect(bubble.querySelector("[part='status']")).toBeNull();
    },
  },
  {
    name: 'a message whose text is markup is drawn as that literal text',
    async run() {
      const chat = fakeChat();
      const { root, send } = await mountChat(chat);
      await send('hello');
      await until(() => chat.streams.length === 1, 'the stream');
      const markup = '<img src=x onerror=alert(1)>';
      chat.streams[0]!.push('message', { ...row(2, 'person', markup), author_display: markup }, 2);
      await until(() => root.querySelector("[data-position='2']") !== null, 'the reply');
      const reply = root.querySelector("[data-position='2']")!;
      expect(reply.querySelector("[part='text']")!.textContent).toBe(markup);
      expect(reply.querySelector("[part='author']")!.textContent).toBe(markup);
      expect(root.querySelector("[part='live']")!.textContent).toBe(`${markup}: ${markup}`);
      expect(root.querySelectorAll('img')).toHaveLength(0);
    },
  },
];

describe('website chat', () => {
  it.each(CASES)('$name', ({ run }) => run());
});

type Frame =
  | ['started' | 'activity', number, string | null]
  | ['delta', number, string]
  | ['done' | 'abandoned', number]
  | ['row' | 'park', number, string, number]
  | ['notice', number]
  | ['asked', number, string]
  | ['reconnect'];

const STREAM = 'run:reply:0';

function push(chat: Chat, frame: Frame): void {
  const stream = chat.streams.at(-1)!;
  switch (frame[0]) {
    case 'started':
    case 'activity':
      return stream.push(`reply.${frame[0]}`, { stream_id: STREAM, segment: frame[1], label: frame[2] });
    case 'delta':
      return stream.push('reply.delta', { stream_id: STREAM, segment: frame[1], text: frame[2] });
    case 'done':
    case 'abandoned':
      return stream.push(`reply.${frame[0]}`, { stream_id: STREAM, segment: frame[1] });
    case 'row':
    case 'park':
      return stream.push('message', { ...row(frame[1], 'agent', frame[2]), stream_id: STREAM, stream_segment: frame[3], ...(frame[0] === 'park' && { stream_parked: true }) }, frame[1]);
    case 'notice':
      return stream.push('message', unanswered(frame[1]), frame[1]);
    case 'asked':
      return stream.push('message', row(frame[1], 'visitor', frame[2]), frame[1]);
    case 'reconnect':
      return stream.end();
  }
}

function drawn(root: ShadowRoot): string[] {
  return Array.from(root.querySelectorAll<HTMLElement>("[part='log'] > [part='message'], [part='log'] > [part='note']"), (node) => {
    const part = (name: string) => Array.from(node.children).find((child) => child.getAttribute('part') === name)?.textContent;
    const label = part('label');
    if (node.getAttribute('part') === 'note') return ['note:', label && `[${label}]`, part('line'), part('email-offer') && '<offer>', part('text')].filter(Boolean).join(' ');
    const kind = node.hasAttribute('data-draft') ? 'draft' : node.getAttribute('data-state') === 'unsent' ? 'unsent' : node.getAttribute('data-author');
    return [`${kind}:`, part('text'), label && `[${label}]`, node.hasAttribute('data-resent') && `(${part('resent')})`].filter(Boolean).join(' ');
  });
}

const VISITOR = 'visitor: Where is my order?';
/** Stored in the connection's first language, which the window does not speak. */
const unanswered = (position: number) => ({ ...row(position, 'system', 'Không trả lời được tin nhắn của bạn. Vui lòng thử lại.'), notice: 'unanswered' });
const UNANSWERED = 'system: We couldn’t answer your message. Please try again.';
const ASKED: Frame[] = [
  ['started', 0, 'Writing'],
  ['delta', 0, 'Your order'],
  ['delta', 0, ' shipped.'],
];
const PARKED: Frame[] = [['started', 0, 'Writing'], ['delta', 0, 'Let me check.'], ['activity', 0, 'Looking up your order'], ['park', 2, 'Let me check.', 0]];
const COMING = 'note: [Looking up your order] The rest of this reply will appear here. <offer>';
const SHIPPED = 'agent: Your order shipped.';

const REPLY_CASES: { name: string; steps: [Frame[], string[]][]; sameNode?: true }[] = [
  { name: 'reply.started opens a draft with its label', steps: [[[['started', 0, 'Writing']], [VISITOR, 'draft: [Writing]']]] },
  {
    name: 'deltas grow the one draft, and a null activity label reads Working on it',
    steps: [
      [ASKED, [VISITOR, 'draft: Your order shipped. [Writing]']],
      [[['activity', 0, null]], [VISITOR, 'draft: Your order shipped. [Working on it…]']],
    ],
  },
  { name: 'reply.done keeps the words and takes the label down', steps: [[[...ASKED, ['done', 0]], [VISITOR, 'draft: Your order shipped.']]] },
  {
    name: 'the stored row swaps into the draft in place',
    steps: [
      [[...ASKED, ['done', 0]], [VISITOR, 'draft: Your order shipped.']],
      [[['row', 2, 'Your order shipped.', 0]], [VISITOR, SHIPPED]],
    ],
    sameNode: true,
  },
  { name: 'reply.abandoned before reply.done removes the draft', steps: [[[...ASKED, ['abandoned', 0]], [VISITOR]]] },
  {
    name: 'a label-only step ends at reply.done',
    steps: [
      [[['started', 0, 'Checking stock']], [VISITOR, 'draft: [Checking stock]']],
      [[['done', 0]], [VISITOR]],
    ],
  },
  {
    name: 'a stored row ends its reply at once, so a reply.done lost or late leaves no label and no line',
    steps: [
      [[...ASKED, ['row', 2, 'Your order shipped.', 0]], [VISITOR, SHIPPED]],
      [[['done', 0], ['abandoned', 0]], [VISITOR, SHIPPED]],
    ],
  },
  {
    name: 'a parked segment stays stored with its label and the line at once, and the resumed step opens a new bubble',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['started', 1, 'Writing'], ['delta', 1, 'It shipped on Friday.']], [VISITOR, 'agent: Let me check.', 'draft: It shipped on Friday. [Writing]']],
      [[['done', 1], ['row', 3, 'It shipped on Friday.', 1]], [VISITOR, 'agent: Let me check.', 'agent: It shipped on Friday.']],
    ],
  },
  {
    name: 'a resume that parks again keeps the line, and its failure leaves the notice',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['started', 1, 'Writing']], [VISITOR, 'agent: Let me check.', 'note: [Writing] The rest of this reply will appear here. <offer>']],
      [[['abandoned', 1]], [VISITOR, 'agent: Let me check.', 'note: The rest of this reply could not be sent. Please try again.']],
    ],
  },
  {
    name: 'a second reply.started for a segment restarts its words',
    steps: [
      [ASKED, [VISITOR, 'draft: Your order shipped. [Writing]']],
      [[['started', 0, 'Writing'], ['delta', 0, 'Your order']], [VISITOR, 'draft: Your order [Writing]']],
    ],
  },
  {
    name: 'a stored row before the last delta draws its words once',
    steps: [[[['started', 0, 'Writing'], ['delta', 0, 'Your order'], ['row', 2, 'Your order shipped.', 0], ['delta', 0, ' shipped.']], [VISITOR, SHIPPED]]],
  },
  {
    name: 'a reconnect drops a step still running, which the replay draws again',
    steps: [
      [[['started', 0, 'Checking stock']], [VISITOR, 'draft: [Checking stock]']],
      [[['reconnect']], [VISITOR]],
    ],
  },
  {
    name: 'a reconnect keeps a park, whose frames the stream may no longer hold',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['reconnect']], [VISITOR, 'agent: Let me check.', COMING]],
      [[['started', 0, 'Writing'], ['delta', 0, 'Let me check.'], ['activity', 0, 'Checking stock']], [VISITOR, 'agent: Let me check.', COMING.replace('Looking up your order', 'Checking stock')]],
    ],
  },
  {
    name: 'reply.done at or past a park lets it go, as when its resumed step had nothing to add',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['started', 1, 'Writing'], ['done', 1]], [VISITOR, 'agent: Let me check.']],
    ],
  },
  {
    name: 'reply.done at the segment of a park the stream told a reconnected window was sent whole',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['done', 0]], [VISITOR, 'agent: Let me check.']],
    ],
  },
  {
    name: 'a server older than the park marker: the park reads as a whole reply, and the resumed step opens a new bubble',
    steps: [
      [[...PARKED.slice(0, 3), ['row', 2, 'Let me check.', 0]], [VISITOR, 'agent: Let me check.']],
      [[['started', 1, 'Writing'], ['delta', 1, 'It shipped.']], [VISITOR, 'agent: Let me check.', 'draft: It shipped. [Writing]']],
    ],
  },
  {
    name: 'a reconnect keeps words already read, so an abandon after it still leaves the notice',
    steps: [
      [[...ASKED, ['done', 0], ['reconnect']], [VISITOR, 'draft: Your order shipped.']],
      [[['abandoned', 0]], [VISITOR, 'unsent: This reply could not be sent. Please try again.']],
    ],
  },
  {
    name: 'replayed frames of a stored segment draw nothing of it, not even its label',
    steps: [
      [[['row', 2, 'Your order shipped.', 0], ...ASKED], [VISITOR, SHIPPED]],
      [[['done', 0]], [VISITOR, SHIPPED]],
    ],
  },
  { name: 'reply.abandoned after reply.done replaces the words with a notice', steps: [[[...ASKED, ['done', 0], ['abandoned', 0]], [VISITOR, 'unsent: This reply could not be sent. Please try again.']]] },
  {
    name: 'a stored row after that notice replaces it in place',
    steps: [
      [[...ASKED, ['done', 0], ['abandoned', 0]], [VISITOR, 'unsent: This reply could not be sent. Please try again.']],
      [[['row', 2, 'Your order shipped.', 0]], [VISITOR, SHIPPED]],
    ],
    sameNode: true,
  },
  { name: 'the notice of a run that failed having stored nothing is drawn in the window’s words', steps: [[[['notice', 2]], [VISITOR, UNANSWERED]]] },
  {
    name: 'that notice takes the place of words that could not be sent, whichever comes first',
    steps: [
      [[...ASKED, ['done', 0], ['abandoned', 0]], [VISITOR, 'unsent: This reply could not be sent. Please try again.']],
      [[['notice', 2]], [VISITOR, UNANSWERED]],
      [[['started', 1, 'Writing'], ['delta', 1, 'Your order'], ['done', 1], ['notice', 3], ['abandoned', 1]], [VISITOR, UNANSWERED, UNANSWERED]],
    ],
  },
  {
    name: 'a notice about a later message leaves an earlier reply that could not be sent',
    steps: [[[...ASKED, ['done', 0], ['abandoned', 0], ['asked', 3, 'And my refund?'], ['notice', 4]], [VISITOR, 'unsent: This reply could not be sent. Please try again.', 'visitor: And my refund?', UNANSWERED]]],
  },
  {
    name: 'an earlier reply abandoned after a notice about a later message still says it could not be sent',
    steps: [
      [[...ASKED, ['done', 0], ['asked', 3, 'And my refund?'], ['notice', 4]], [VISITOR, 'draft: Your order shipped.', 'visitor: And my refund?', UNANSWERED]],
      [[['abandoned', 0]], [VISITOR, 'unsent: This reply could not be sent. Please try again.', 'visitor: And my refund?', UNANSWERED]],
    ],
  },
  {
    name: 'reply.abandoned while a parked line shows replaces the line with its notice',
    steps: [
      [PARKED, [VISITOR, 'agent: Let me check.', COMING]],
      [[['abandoned', 1]], [VISITOR, 'agent: Let me check.', 'note: The rest of this reply could not be sent. Please try again.']],
    ],
  },
];

describe('a streamed reply', () => {
  it.each(REPLY_CASES)('$name', async ({ steps, sameNode }) => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    const chat = fakeChat();
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => chat.streams.length === 1, 'the stream');
    chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', bubble.getAttribute('data-client-id')), 1);
    await until(() => bubble.hasAttribute('data-position'), 'the logged question');
    const nodes: HTMLElement[][] = [];
    for (const [frames, expected] of steps) {
      for (const frame of frames) {
        const connects = chat.streams.length;
        push(chat, frame);
        if (frame[0] === 'reconnect') await until(() => (vi.advanceTimersByTime(250), chat.streams.length > connects), 'the reconnect');
      }
      await until(() => JSON.stringify(drawn(root)) === JSON.stringify(expected), `${JSON.stringify(expected)}, drawn ${JSON.stringify(drawn(root))}`);
      nodes.push(Array.from(root.querySelectorAll<HTMLElement>("[part='log'] > [part='message']:not([data-author='visitor'])")));
    }
    if (sameNode) expect(nodes[1]![0], 'the stored row is drawn in the same node').toBe(nodes[0]![0]);
  });

  it('draws a message sent again after the visitor confirmed faded with its label, also after a reload', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}:marks`, JSON.stringify({ resentIds: ['again-1'], hasEmail: true }));
    const history = [row(1, 'visitor', 'Where is my order?', 'first-1'), row(2, 'system', 'Verified as a•••@example.org'), row(3, 'visitor', 'Where is my order?', 'again-1')];
    const chat = fakeChat((call) => (call.path.startsWith('messages?') ? answer(200, { messages: history }) : undefined));
    const { root } = await mountChat(chat);
    await until(() => drawn(root).length === 3, 'the restored log');
    expect(drawn(root)).toEqual([VISITOR, 'system: Verified as a•••@example.org', `${VISITOR} (Sent again after you confirmed)`]);
  });

  it('a reload during a park draws its row with the line from the marker alone', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    const history = [row(1, 'visitor', 'Where is my order?', 'first-1'), { ...row(2, 'agent', 'Let me check.'), stream_id: STREAM, stream_segment: 0, stream_parked: true as const }];
    const chat = fakeChat((call) => (call.path.startsWith('messages?') ? answer(200, { messages: history }) : undefined));
    const { root } = await mountChat(chat);
    await until(() => drawn(root).length === 3, 'the restored park');
    expect(drawn(root)).toEqual([VISITOR, 'agent: Let me check.', 'note: [Working on it…] The rest of this reply will appear here. <offer>']);
  });
});

async function askedToVerify(chat: Chat, methods: string[]) {
  const mounted = await mountChat(chat);
  const bubble = await mounted.send('Where is my order?');
  await until(() => chat.streams.length === 1, 'the stream');
  const clientId = bubble.getAttribute('data-client-id');
  chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', clientId), 1);
  chat.streams[0]!.push('message', row(2, 'agent', 'I need to confirm it’s you first.'), 2);
  chat.streams[0]!.push('verify.requested', { methods, requested_at: '2026-11-23T00:00:00Z' });
  const sheet = () => mounted.root.querySelector<HTMLElement>("[part='sheet']")!;
  await until(() => !sheet().hidden, 'the form');
  const field = (name: string) => mounted.root.querySelector<HTMLInputElement>(`#sheet-${name}`)!;
  const submit = (name: string) => field(name).form!.dispatchEvent(new Event('submit', { cancelable: true }));
  return { ...mounted, clientId, sheet, field, submit };
}

const verifyCalls = (chat: Chat) => chat.calls.filter((c) => c.path.startsWith('session/'));

describe('confirming who the visitor is', () => {
  it('by an email code: the address, the masked address and the code, then the last message is posted once more and drawn faded', async () => {
    let codes = 0;
    const chat = fakeChat((call) => {
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'session/verify/email/confirm') return codes++ === 0 ? problem(422, 'CHAT_VERIFY_CODE_INVALID') : new Response(null, { status: 204 });
      return undefined;
    });
    const { root, clientId, sheet, field, submit } = await askedToVerify(chat, ['email_code', 'site']);
    expect(root.querySelector<HTMLElement>("[part='sign-in']")!.hidden, 'only the methods the element can draw').toBe(true);
    field('email').value = ' Ada@Example.org ';
    submit('email');
    await until(() => !field('code').closest('form')!.hidden, 'the code form');
    expect(root.querySelector("[part='code-sent']")!.textContent).toBe('We sent a 6-digit code to a•••@example.org.');
    expect(root.activeElement).toBe(field('code'));
    field('code').value = '12 34 56';
    submit('code');
    await until(() => shown(root, 'sheet-error') !== null, 'the refusal');
    expect(shown(root, 'sheet-error')).toBe('That code is wrong or has expired. Check it, or ask for a new one.');
    expect(root.activeElement, 'focus stays in the code field').toBe(field('code'));
    submit('code');
    await until(() => sheet().hidden === true, 'the form closed');
    expect(root.activeElement, 'focus goes back to the composer').toBe(input(root));
    expect(verifyCalls(chat).map((c) => [c.path, c.body])).toEqual([
      ['session/verify/email', { email: 'ada@example.org' }],
      ['session/verify/email/confirm', { code: '123456' }],
      ['session/verify/email/confirm', { code: '123456' }],
    ]);
    expect(posts(chat), 'nothing is sent again before the system row').toHaveLength(1);
    chat.streams[0]!.push('message', row(3, 'system', 'Verified as a•••@example.org'), 3);
    await until(() => posts(chat).length === 2, 'the message sent again');
    const again = posts(chat)[1]!.body as { text: string; client_message_id: string };
    expect(again.text).toBe('Where is my order?');
    expect(again.client_message_id).not.toBe(clientId);
    chat.streams[0]!.push('message', row(4, 'system', 'A person joined the chat'), 4);
    chat.streams[0]!.push('message', row(5, 'visitor', 'Where is my order?', again.client_message_id), 5);
    await until(() => drawn(root).length === 5, 'the log');
    expect(posts(chat), 'posted once').toHaveLength(2);
    expect(drawn(root).at(-1)).toBe(`${VISITOR} (Sent again after you confirmed)`);
    expect(JSON.parse(localStorage.getItem(`agentflow-chat:${PUBLIC_KEY}:marks`)!)).toEqual({
      resentIds: [again.client_message_id],
      hasEmail: true,
      verified: true,
      siteSub: null,
      lostSiteSub: null,
      openedBlank: true,
      askedAt: expect.any(Number),
      unknownIdentity: false,
    });
  });

  it.each([
    { popup: true, how: 'opens the popup before the request and points it at the authorize URL after' },
    { popup: false, how: 'offers a link when the browser blocked the popup' },
  ])('by AgentFlow sign-in $how, and posts the code the popup shows with the thread’s token', async ({ popup }) => {
    const order: string[] = [];
    const window_ = { opener: {} as unknown, closed: false, location: { href: '' }, close: vi.fn() };
    vi.spyOn(window, 'open').mockImplementation(() => {
      order.push('open');
      return popup ? (window_ as unknown as Window) : null;
    });
    const chat = fakeChat((call) => {
      if (call.path === 'session/verify/agentflow') {
        order.push('request');
        return answer(200, { authorize_url: 'https://id.test/authorize?state=s' });
      }
      if (call.path === 'session/verify/agentflow/confirm') return new Response(null, { status: 204 });
      return undefined;
    });
    const { root, sheet, field, submit } = await askedToVerify(chat, ['agentflow']);
    root.querySelector<HTMLButtonElement>("[part='sign-in']")!.click();
    await until(() => !field('sign-in-code').closest('form')!.hidden, 'the code field');
    expect(order).toEqual(['open', 'request']);
    const link = root.querySelector<HTMLAnchorElement>("[part='sign-in-link']")!;
    if (popup) {
      expect(window_.location.href).toBe('https://id.test/authorize?state=s');
      expect(window_.opener).toBeNull();
      expect(link.hidden).toBe(true);
    } else {
      expect(link.hidden).toBe(false);
      expect(link.href).toBe('https://id.test/authorize?state=s');
    }
    field('sign-in-code').value = 'abcd efgh';
    submit('sign-in-code');
    await until(() => sheet().hidden === true, 'the form closed');
    const confirm = verifyCalls(chat).at(-1)!;
    expect([confirm.path, confirm.body, confirm.headers.get('authorization'), confirm.headers.get('accept-language')]).toEqual([
      'session/verify/agentflow/confirm',
      { code: 'abcdefgh' },
      'Bearer afv_1',
      'en',
    ]);
    chat.streams[0]!.push('message', row(3, 'system', 'Verified as a•••@example.org'), 3);
    await until(() => posts(chat).length === 2, 'the message sent again');
  });

  it('a code refused for too many asks says to try later, not in a moment', async () => {
    const chat = fakeChat((call) => (call.path === 'session/verify/email' ? problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': '3600' }) : undefined));
    const { root, field, submit } = await askedToVerify(chat, ['email_code']);
    field('email').value = 'ada@example.org';
    submit('email');
    await until(() => shown(root, 'sheet-error') !== null, 'the refusal');
    expect(shown(root, 'sheet-error')).toBe('Too many tries. Try again later.');
  });

  it('Get the reply by email posts session/email, and the parked line then promises email', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    const chat = fakeChat((call) => (call.path === 'session/email' ? new Response(null, { status: 204 }) : undefined));
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => chat.streams.length === 1, 'the stream');
    chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', bubble.getAttribute('data-client-id')), 1);
    for (const frame of PARKED) push(chat, frame);
    await until(() => drawn(root).at(-1) === COMING, 'the line');
    root.querySelector<HTMLButtonElement>("[part='email-offer']")!.click();
    const email = root.querySelector<HTMLInputElement>('#sheet-email')!;
    expect(root.activeElement).toBe(email);
    email.value = 'ada@example.org';
    email.form!.dispatchEvent(new Event('submit', { cancelable: true }));
    await until(() => drawn(root).at(-1) === 'note: [Looking up your order] The rest of this reply will appear here, or by email if you leave.', 'the promise');
    expect(verifyCalls(chat).map((c) => [c.method, c.path, c.body])).toEqual([['POST', 'session/email', { email: 'ada@example.org' }]]);
  });
});

describe('the message sent again after confirming', () => {
  const lost = () => Promise.reject(new TypeError('Failed to fetch'));
  const VERIFIED = row(3, 'system', 'Verified as a•••@example.org');

  async function codeEntered(confirm: () => Promise<Response>, override: (call: { path: string }) => Response | undefined = () => undefined) {
    let release!: () => void;
    let held = new Promise<void>((resolve) => (release = resolve));
    const chat = fakeChat((call) => {
      const overridden = override(call);
      if (overridden) return overridden;
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'session/verify/email/confirm') return held.then(confirm);
      return undefined;
    });
    const verifying = await askedToVerify(chat, ['email_code']);
    verifying.field('email').value = 'ada@example.org';
    verifying.submit('email');
    await until(() => !verifying.field('code').closest('form')!.hidden, 'the code form');
    verifying.field('code').value = '123456';
    verifying.submit('code');
    await until(() => verifyCalls(chat).length === 2, 'the confirm');
    const answerNow = () => {
      release();
      held = Promise.resolve();
    };
    return { chat, ...verifying, answerNow };
  }

  it.each([
    { name: 'a confirm whose answer was lost after its system row came sends it again once', confirm: lost, logged: VERIFIED, again: 2 },
    { name: 'a wrong code sends nothing again, though a system row came while it was checked', confirm: () => Promise.resolve(problem(422, 'CHAT_VERIFY_CODE_INVALID')), logged: row(3, 'system', 'A person joined the chat'), again: 1 },
    { name: 'a confirm whose answer was lost sends nothing again on a notice, which no identity writes', confirm: lost, logged: unanswered(3), again: 1 },
    { name: 'nor on a notice of a kind this window does not know', confirm: lost, logged: { ...row(3, 'system', 'Something new happened'), notice: 'later' }, again: 1 },
  ])('$name', async ({ confirm, logged, again }) => {
    const { chat, root, sheet, answerNow } = await codeEntered(confirm);
    chat.streams[0]!.push('message', logged, 3);
    await until(() => root.querySelector("[data-position='3']") !== null, 'the system row');
    answerNow();
    await until(() => (again === 2 ? posts(chat).length === 2 : shown(root, 'sheet-error') !== null), 'the answer');
    await settle();
    expect(posts(chat)).toHaveLength(again);
    expect(sheet().hidden).toBe(again === 2);
  });

  it.each([
    { name: 'the same code retried after a lost answer is refused as used, and the log shows it was taken', retry: 'code' },
    { name: 'a new code asked for after a lost answer is refused as already set, and the log shows it was taken', retry: 'email' },
  ])('$name', async ({ retry }) => {
    let reads = 0;
    const { chat, root, sheet, field, submit, answerNow } = await codeEntered(
      () => (reads === 0 ? lost() : Promise.resolve(problem(422, 'CHAT_VERIFY_CODE_INVALID'))),
      (call) => {
        if (call.path === 'session/verify/email' && reads > 0) return problem(409, 'CHAT_IDENTITY_ALREADY_SET');
        if (!call.path.startsWith('messages?after=2')) return undefined;
        reads++;
        return answer(200, { messages: reads === 1 ? [] : [VERIFIED] });
      },
    );
    answerNow();
    await until(() => shown(root, 'sheet-error') !== null, 'the lost answer');
    expect(posts(chat), 'nothing sent again on a lost answer with no system row').toHaveLength(1);
    if (retry === 'code') {
      submit('code');
    } else {
      root.querySelector<HTMLButtonElement>("[part='code-form'] .link")!.click();
      field('email').value = 'bo@example.org';
      submit('email');
    }
    await until(() => posts(chat).length === 2, 'the message sent again');
    chat.streams[0]!.push('message', VERIFIED, 3);
    await settle();
    expect(posts(chat), 'sent again once').toHaveLength(2);
    expect(sheet().hidden).toBe(true);
    expect(drawn(root).filter((line) => line.startsWith('system:'))).toEqual(['system: Verified as a•••@example.org']);
  });
});

describe('two tabs confirming one thread', () => {
  const VERIFIED = row(3, 'system', 'Verified as a•••@example.org');
  const ASKED_LOG = [VISITOR, 'agent: I need to confirm it’s you first.', 'system: Verified as a•••@example.org'];

  /** Two windows on one stored token, both asked to confirm, over a server that logs a client id once. */
  async function bothAsked(confirm: (tab: number) => Response) {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    const log = [row(1, 'visitor', 'Where is my order?', '3f0c2a1e-7b4d-4c8a-9e21-5d6f7a8b9c0d'), row(2, 'agent', 'I need to confirm it’s you first.')];
    const logged = (message: LoggedMessage) => {
      log.push(message);
      for (const stream of chat.streams) stream.push('message', message, message.position);
    };
    const answers: (() => void)[] = [];
    const chat = fakeChat((call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: log.filter((r) => r.position > Number(/after=(\d+)/.exec(call.path)![1])) });
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'messages') {
        const { text, client_message_id: id } = call.body as { text: string; client_message_id: string };
        if (!log.some((r) => r.client_message_id === id)) logged(row(log.length + 1, 'visitor', text, id));
        return answer(200, { position: log.find((r) => r.client_message_id === id)!.position });
      }
      if (call.path !== 'session/verify/email/confirm') return undefined;
      const tab = answers.length;
      return new Promise<Response>((resolve) =>
        answers.push(() => {
          const response = confirm(tab);
          if (response.status === 204) logged(VERIFIED);
          resolve(response);
        }),
      );
    });
    const tabs: Awaited<ReturnType<typeof mountChat>>[] = [];
    for (const n of [0, 1]) {
      const mounted = await mountChat(chat, { alongside: n === 1 });
      await until(() => chat.streams.length === n + 1, `tab ${n}'s stream`);
      tabs.push(mounted);
    }
    for (const stream of chat.streams) stream.push('verify.requested', { methods: ['email_code'], requested_at: '2026-11-23T00:00:00Z' });
    const sheet = (root: ShadowRoot) => root.querySelector<HTMLElement>("[part='sheet']")!;
    await until(() => tabs.every(({ root }) => !sheet(root).hidden), 'both forms');
    const enterCode = async (root: ShadowRoot) => {
      const field = (name: string) => root.querySelector<HTMLInputElement>(`#sheet-${name}`)!;
      field('email').value = 'ada@example.org';
      field('email').form!.dispatchEvent(new Event('submit', { cancelable: true }));
      await until(() => !field('code').closest('form')!.hidden, 'the code form');
      field('code').value = '123456';
      field('code').form!.dispatchEvent(new Event('submit', { cancelable: true }));
    };
    return { log, tabs, sheet, enterCode, answers };
  }

  it('the second tab closes its form when the first confirms', async () => {
    const { tabs, sheet, enterCode, answers } = await bothAsked(() => new Response(null, { status: 204 }));
    await enterCode(tabs[0]!.root);
    await until(() => answers.length === 1, 'the confirm');
    answers[0]!();
    await until(() => drawn(tabs[1]!.root).length === 4, 'the message sent again, in the second tab');
    const marksKey = `agentflow-chat:${PUBLIC_KEY}:marks`;
    window.dispatchEvent(new StorageEvent('storage', { key: marksKey, newValue: localStorage.getItem(marksKey), storageArea: localStorage }));
    expect(sheet(tabs[0]!.root).hidden).toBe(true);
    expect(sheet(tabs[1]!.root).hidden).toBe(true);
  });

  it.each([
    { when: 'at the same moment', meanwhile: 0 },
    { when: 'after the first tab’s message came back', meanwhile: 1 },
    { when: 'after the visitor wrote again in the first tab', meanwhile: 2 },
  ])('two tabs that confirm $when post the message once more between them', async ({ meanwhile }) => {
    const { log, tabs, enterCode, answers } = await bothAsked((tab) => (tab === 0 ? new Response(null, { status: 204 }) : problem(409, 'CHAT_IDENTITY_ALREADY_SET')));
    await Promise.all(tabs.map(({ root }) => enterCode(root)));
    await until(() => answers.length === 2, 'both confirms in flight');
    answers[0]!();
    if (meanwhile > 0) await until(() => drawn(tabs[1]!.root).length === 4, 'the message sent again, in the second tab');
    if (meanwhile > 1) {
      await tabs[0]!.send('And my refund?');
      await until(() => drawn(tabs[1]!.root).length === 5, 'the new message, in the second tab');
    }
    answers[1]!();
    const expected = JSON.stringify([...ASKED_LOG, `${VISITOR} (Sent again after you confirmed)`, ...(meanwhile > 1 ? ['visitor: And my refund?'] : [])]);
    for (const { root } of tabs) await until(() => JSON.stringify(drawn(root)) === expected, `${expected}, drawn ${JSON.stringify(drawn(root))}`);
    await settle();
    expect(log.filter((r) => r.author === 'visitor').map((r) => r.text)).toEqual(['Where is my order?', 'Where is my order?', ...(meanwhile > 1 ? ['And my refund?'] : [])]);
    expect(tabs.map(({ root }) => root.querySelectorAll("[part='status']").length), 'no bubble left sending').toEqual([0, 0]);
  });
});

describe('an API that stops answering', () => {
  async function gaveUp(config: object = CHAT_CONFIG) {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    let down = false;
    const chat = fakeChat((call) => {
      if (down && (call.path === 'config' || call.path === 'stream')) return Promise.reject(new TypeError('Failed to fetch'));
      return call.path === 'config' ? answer(200, config) : undefined;
    });
    const mounted = await mountChat(chat);
    const bubble = await mounted.send('hello');
    await until(() => chat.streams.length === 1, 'the stream');
    const configs = () => chat.calls.filter((c) => c.path === 'config').length;
    down = true;
    chat.streams[0]!.end();
    await vi.advanceTimersByTimeAsync(150_000);
    expect(configs(), 'the first check and eight tries after the stream went unanswered').toBe(9);
    expect(shown(mounted.root, 'notice')).toBe('Chat is unavailable right now.');
    expect(input(mounted.root).disabled).toBe(true);
    const up = (next = config) => {
      config = next;
      down = false;
    };
    return { ...mounted, bubble, chat, configs, up };
  }

  it.each([
    { wake: 'a slow re-check while the page is visible', run: () => vi.advanceTimersByTimeAsync(5 * 60_000) },
    { wake: 'the browser coming back online', run: () => window.dispatchEvent(new Event('online')) },
    { wake: 'the page becoming visible', run: () => document.dispatchEvent(new Event('visibilitychange')) },
    { wake: 'the window taking focus', run: () => window.dispatchEvent(new Event('focus')) },
    {
      wake: 'the visitor opening the window',
      run: (root: ShadowRoot) => {
        root.querySelector<HTMLButtonElement>("[part='close']")!.click();
        root.querySelector<HTMLButtonElement>("[part='launcher']")!.click();
      },
    },
  ])('recovers with no reload after giving up, on $wake', async ({ run }) => {
    const { root, chat, configs, up } = await gaveUp();
    up();
    await run(root);
    await until(() => !input(root).disabled, 'the input enabled');
    expect(configs()).toBe(10);
    expect(shown(root, 'notice')).toBeNull();
    await until(() => chat.streams.length === 2, 'the stream resumed');
  });

  it('a message held for verification is posted once the config read on recovery no longer holds it', async () => {
    const { bubble, chat, up } = await gaveUp(VERIFY_FIRST);
    expect(bubble.getAttribute('data-state')).toBe('held');
    up({ ...VERIFY_FIRST, verify_before_first_message: false });
    window.dispatchEvent(new Event('online'));
    await until(() => statusOf(bubble) === 'Sent', 'the held message sent');
    expect(posts(chat)).toHaveLength(1);
  });

  it('asks again at most once in 30 s however often the page wakes, and never while it is hidden', async () => {
    const { configs } = await gaveUp();
    const wake = async () => {
      window.dispatchEvent(new Event('online'));
      window.dispatchEvent(new Event('focus'));
      document.dispatchEvent(new Event('visibilitychange'));
      await settle();
    };
    await wake();
    await wake();
    expect(configs(), 'one check for many wakes').toBe(10);
    await vi.advanceTimersByTimeAsync(30_000);
    await wake();
    expect(configs()).toBe(11);
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    await wake();
    expect(configs(), 'nothing while hidden').toBe(11);
  });

  it('a window taken off the page while its tries run stops asking', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    const chat = fakeChat((call) => (call.path === 'config' ? Promise.reject(new TypeError('Failed to fetch')) : undefined));
    const { element } = await mountChat(chat);
    element.remove();
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(chat.calls.filter((c) => c.path === 'config'), 'the eight tries, then nothing').toHaveLength(8);
  });

  it('a key the server refuses is never asked for again', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    const chat = fakeChat((call) => (call.path === 'config' ? problem(404, 'NOT_FOUND') : undefined));
    const { root } = await mountChat(chat);
    expect(shown(root, 'notice')).toBe('Chat is unavailable right now.');
    await vi.advanceTimersByTimeAsync(10 * 60_000);
    window.dispatchEvent(new Event('online'));
    await settle();
    expect(chat.calls.filter((c) => c.path === 'config')).toHaveLength(1);
  });
});

describe('two tabs and an ended chat', () => {
  async function restored() {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    const history = [row(1, 'visitor', 'Where is my order?', 'first-1'), row(2, 'system', 'Verified as a•••@example.org'), row(3, 'visitor', 'Where is my order?', 'again-1')];
    const chat = fakeChat((call) => (call.path.startsWith('messages?') ? answer(200, { messages: history }) : undefined));
    const mounted = await mountChat(chat);
    await until(() => drawn(mounted.root).length === 3, 'the restored log');
    return mounted;
  }

  it('a message another tab sent again is drawn faded here too', async () => {
    const { root } = await restored();
    expect(drawn(root).at(-1)).toBe(VISITOR);
    const marks = JSON.stringify({ resentIds: ['again-1'], hasEmail: true });
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}:marks`, marks);
    window.dispatchEvent(new StorageEvent('storage', { key: `agentflow-chat:${PUBLIC_KEY}:marks`, newValue: marks, storageArea: localStorage }));
    expect(drawn(root).at(-1)).toBe(`${VISITOR} (Sent again after you confirmed)`);
  });

  it('End chat keeps the label on the ended log and empties the sheet', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}:marks`, JSON.stringify({ resentIds: ['again-1'], hasEmail: true }));
    const { root } = await restored();
    const address = root.querySelector<HTMLInputElement>('#sheet-email')!;
    address.value = 'ada@example.org';
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    expect(drawn(root).at(-1)).toBe(`${VISITOR} (Sent again after you confirmed)`);
    expect(address.value).toBe('');
  });
});

describe('around the streamed reply', () => {
  async function asked() {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'], shouldAdvanceTime: true, advanceTimeDelta: 1 });
    onTestFinished(() => void vi.useRealTimers());
    const chat = fakeChat();
    const mounted = await mountChat(chat);
    const bubble = await mounted.send('Where is my order?');
    await until(() => chat.streams.length === 1, 'the stream');
    chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', bubble.getAttribute('data-client-id')), 1);
    await until(() => bubble.hasAttribute('data-position'), 'the logged question');
    const live = () => Array.from(mounted.root.querySelector("[part='live']")!.children, (p) => p.textContent);
    return { chat, ...mounted, live };
  }

  it('two replies drawn after one row keep their order as either grows', async () => {
    const { chat, root } = await asked();
    const reply = (event: string, stream: string, data: object) => chat.streams[0]!.push(`reply.${event}`, { stream_id: stream, segment: 0, ...data });
    reply('started', 'run:a:0', { label: 'Checking stock' });
    reply('started', 'run:b:0', { label: 'Writing' });
    reply('delta', 'run:b:0', { text: 'One moment' });
    await until(() => drawn(root).length === 3, 'both drafts');
    reply('activity', 'run:a:0', { label: 'Checking the warehouse' });
    await until(() => drawn(root)[1] === 'draft: [Checking the warehouse]', 'the new label');
    expect(drawn(root)).toEqual([VISITOR, 'draft: [Checking the warehouse]', 'draft: One moment [Writing]']);
  });

  it('a resumed segment keeps the name its stored segment showed', async () => {
    const { chat, root } = await asked();
    for (const frame of PARKED.slice(0, 3)) push(chat, frame);
    chat.streams[0]!.push('message', { ...row(2, 'agent', 'Let me check.'), author_display: 'Mai', stream_id: STREAM, stream_segment: 0, stream_parked: true }, 2);
    push(chat, ['started', 1, 'Writing']);
    push(chat, ['delta', 1, 'It shipped.']);
    await until(() => drawn(root).at(-1) === 'draft: It shipped. [Writing]', 'the resumed draft');
    const names = Array.from(root.querySelectorAll("[part='log'] > [data-author='agent'] > [part='author']"), (n) => n.textContent);
    expect(names).toEqual(['Mai', 'Mai']);
  });

  it('a request to verify is announced with the row before it, and the notices and the park line are announced', async () => {
    const { chat, root, live } = await asked();
    chat.streams[0]!.push('message', row(2, 'agent', 'I need to confirm it’s you first.'), 2);
    chat.streams[0]!.push('verify.requested', { methods: ['email_code'], requested_at: '2026-11-23T00:00:00Z' });
    await until(() => live().includes('Confirm it’s you'), 'the request announced');
    expect(live()).toEqual(['Assistant: I need to confirm it’s you first.', 'Confirm it’s you']);
    root.querySelector<HTMLButtonElement>("[part='later']")!.click();
    vi.advanceTimersByTime(10);
    for (const frame of PARKED.slice(0, 3)) push(chat, frame);
    push(chat, ['park', 3, 'Let me check.', 0]);
    await until(() => live().at(-1) === 'The rest of this reply will appear here. Get the reply by email', 'the line announced');
    vi.advanceTimersByTime(10);
    push(chat, ['abandoned', 1]);
    await until(() => live().at(-1) === 'The rest of this reply could not be sent. Please try again.', 'the notice announced');
  });

  it('words that could not be sent are announced as the notice', async () => {
    const { chat, live } = await asked();
    for (const frame of [...ASKED, ['done', 0], ['abandoned', 0]] as Frame[]) push(chat, frame);
    await until(() => live().at(-1) === 'This reply could not be sent. Please try again.', 'the notice announced');
  });

  it('focus stays in the panel when the resumed reply takes the email offer away', async () => {
    const { chat, root } = await asked();
    for (const frame of PARKED) push(chat, frame);
    await until(() => root.querySelector("[part='email-offer']") !== null, 'the offer');
    root.querySelector<HTMLButtonElement>("[part='email-offer']")!.focus();
    push(chat, ['started', 1, 'Writing']);
    push(chat, ['delta', 1, 'It shipped.']);
    await until(() => root.querySelector("[part='email-offer']") === null, 'the offer gone');
    expect(root.activeElement).toBe(input(root));
  });
});

describe('the logo', () => {
  it.each([
    ['an uploaded logo, relative to the config', 'logo/9f2c', 'https://api.test/api/v1/chat/pub_test/config', 'https://api.test/api/v1/chat/pub_test/logo/9f2c'],
    ['under an api-base with a path', 'logo/9f2c', 'https://host.test/af/api/v1/chat/pub_test/config', 'https://host.test/af/api/v1/chat/pub_test/logo/9f2c'],
    ['on the API origin over http', 'logo/9f2c', 'http://localhost:8080/api/v1/chat/pub_test/config', 'http://localhost:8080/api/v1/chat/pub_test/logo/9f2c'],
    ['an https URL', 'https://cdn.test/l.png', 'http://localhost:8080/api/v1/chat/pub_test/config', 'https://cdn.test/l.png'],
    ['an http URL on another host', 'http://cdn.test/l.png', 'http://localhost:8080/api/v1/chat/pub_test/config', null],
    ['a script URL', 'javascript:alert(1)', 'https://api.test/api/v1/chat/pub_test/config', null],
    ['a data URL', 'data:image/png;base64,iVBORw0KGgo=', 'https://api.test/api/v1/chat/pub_test/config', null],
    ['none', null, 'https://api.test/api/v1/chat/pub_test/config', null],
  ])('%s', (_name, value, configUrl, want) => {
    expect(logoUrl(value, configUrl)).toBe(want);
  });

  it('draws the logo the config names relative to itself from the API', async () => {
    const chat = fakeChat((call) =>
      call.method === 'GET' && call.path === 'config' ? answer(200, { ...CHAT_CONFIG, branding: { ...CHAT_CONFIG.branding, logo_url: 'logo/9f2c' } }) : undefined
    );
    const { root } = await mountChat(chat);
    await until(() => root.querySelector("[part='logo']") !== null, 'the logo');
    expect(root.querySelector<HTMLImageElement>("[part='logo']")!.src).toBe(`${CHAT_ORIGIN}/api/v1/chat/${PUBLIC_KEY}/logo/9f2c`);
  });
});

const TOKEN_KEY = `agentflow-chat:${PUBLIC_KEY}`;
const MARKS_KEY = `${TOKEN_KEY}:marks`;
const SITE_FIRST = { ...VERIFY_FIRST, verify_methods: ['site', 'email_code'] };
const subOf = (identity: string | undefined) => (identity ? (JSON.parse(Buffer.from(identity.split('.')[1]!, 'base64url').toString()) as { sub: string }).sub : null);
const identityCalls = (chat: Chat) => chat.calls.filter((c) => c.path === 'session/identity');
const deletes = (chat: Chat) => chat.calls.filter((c) => c.method === 'DELETE' && c.path === 'session');
const storedMarks = () => JSON.parse(localStorage.getItem(MARKS_KEY) ?? 'null') as Record<string, unknown> | null;

describe('a chat that is verified before its first message', () => {
  it.each([
    { name: 'the stream', log: false },
    { name: 'the log, when the stream has not brought it', log: true },
  ])('holds what the visitor writes until they confirm, then posts it once, in order, with the ids it was written with: the system row from $name', async ({ log }) => {
    const system = row(1, 'system', 'Verified as a•••@example.org');
    const chat = chatWith(VERIFY_FIRST, (call) => {
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'session/verify/email/confirm') return new Response(null, { status: 204 });
      if (log && call.path.startsWith('messages?')) return answer(200, { messages: [system] });
      return undefined;
    });
    const { root, send } = await mountChat(chat);
    const first = await send('Where is my order?');
    expect(statusOf(first), 'held, not sending').toBe('Waiting for you to confirm');
    await until(() => !sheetOf(root).hidden, 'the form');
    expect(shown(root, 'sheet-intro')).toBe('To send your message, confirm who you are.');
    const second = await send('And my refund?');
    expect(statusOf(second)).toBe('Waiting for you to confirm');
    const ids = [first, second].map((bubble) => bubble.getAttribute('data-client-id'));
    await confirmByEmail(root);
    if (!log) {
      expect(posts(chat), 'nothing is posted before the system row').toHaveLength(0);
      chat.streams[0]!.push('message', system, 1);
    }
    await until(() => posts(chat).length === 2, 'the held messages posted');
    expect(posts(chat).map((c) => c.body)).toEqual([
      { text: 'Where is my order?', client_message_id: ids[0] },
      { text: 'And my refund?', client_message_id: ids[1] },
    ]);
    chat.streams[0]!.push('message', row(2, 'visitor', 'Where is my order?', ids[0]), 2);
    chat.streams[0]!.push('message', row(3, 'visitor', 'And my refund?', ids[1]), 3);
    await until(() => drawn(root).length === 3, 'the log');
    await settle();
    expect(posts(chat), 'posted once, never sent again').toHaveLength(2);
    expect(drawn(root)).toEqual(['system: Verified as a•••@example.org', VISITOR, 'visitor: And my refund?']);
    expect(chat.calls.filter((c) => c.path === 'sessions')).toHaveLength(1);
  });

  it.each([
    { name: 'the setting turned on after the chat began', verifyFirst: false, stored: false, accepted: 1 },
    { name: 'stored marks that say the chat is verified when it is not', verifyFirst: true, stored: true, accepted: 0 },
  ])('a post refused as needing verification is held and asks, and what follows is held too: $name', async ({ verifyFirst, stored, accepted }) => {
    if (stored) {
      localStorage.setItem(TOKEN_KEY, 'afv_9');
      localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: true, verified: true }));
    }
    const chat: Chat = chatWith({ ...VERIFY_FIRST, verify_before_first_message: verifyFirst }, (call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: [] });
      return call.path === 'messages' && posts(chat).length > accepted ? problem(409, 'CHAT_VERIFICATION_REQUIRED') : undefined;
    });
    const { root, send } = await mountChat(chat);
    if (accepted > 0) {
      const sent = await send('hello');
      await until(() => statusOf(sent) === 'Sent', 'the first message sent');
    }
    const refused = await send('Where is my order?');
    await until(() => statusOf(refused) === 'Waiting for you to confirm', 'the refused message held');
    expect(sheetOf(root).hidden).toBe(false);
    expect(shown(root, 'sheet-intro')).toBe('To send your message, confirm who you are.');
    const next = await send('And my refund?');
    await settle();
    expect(statusOf(next)).toBe('Waiting for you to confirm');
    expect(posts(chat)).toHaveLength(accepted + 1);
    expect(storedMarks()).toMatchObject({ verified: false });
  });

  it.each([
    { name: 'before any confirm', code: 'none' },
    { name: 'after a confirm whose answer was lost', code: 'lost before' },
    { name: 'while a confirm waits for an answer that is then lost', code: 'lost after' },
  ])('Not now leaves a held message Not sent with Confirm to send, which asks again: $name', async ({ code }) => {
    let lose!: () => void;
    const chat = chatWith(VERIFY_FIRST, (call) => {
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'session/verify/email/confirm') return new Promise<Response>((_, reject) => (lose = () => reject(new TypeError('Failed to fetch'))));
      return undefined;
    });
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => !sheetOf(root).hidden, 'the form');
    if (code !== 'none') {
      await enterCode(root);
      await until(() => chat.calls.some((c) => c.path === 'session/verify/email/confirm'), 'the confirm on its way');
    }
    if (code === 'lost before') {
      lose();
      await until(() => shown(root, 'sheet-error') !== null, 'the confirm given up');
    }
    root.querySelector<HTMLButtonElement>("[part='later']")!.click();
    if (code === 'lost after') {
      expect([statusOf(bubble), bubble.querySelector('button')]).toEqual(['Waiting for you to confirm', null]);
      lose();
      await settle();
    }
    expect(sheetOf(root).hidden).toBe(true);
    expect(statusOf(bubble)).toBe('Not sent');
    const confirm = bubble.querySelector<HTMLButtonElement>("[part='confirm-send']")!;
    expect(confirm.textContent).toBe('Confirm to send');
    confirm.click();
    await until(() => !sheetOf(root).hidden, 'the form again');
    expect(statusOf(bubble)).toBe('Waiting for you to confirm');
    expect(bubble.querySelector("[part='confirm-send']")).toBeNull();
    expect(posts(chat)).toHaveLength(0);
  });

  it('a chat only the site’s signed-in users may use disables the composer until the page gives an identity token, then posts at once', async () => {
    const chat = chatWith({ ...VERIFY_FIRST, verify_methods: ['site'] });
    const { element, root, send } = await mountChat(chat);
    expect(shown(root, 'notice')).toBe('Sign in on this website to chat.');
    expect(input(root).disabled).toBe(true);
    element.setAttribute('identity-token', siteToken('u-1'));
    expect(shown(root, 'notice')).toBeNull();
    expect(input(root).disabled).toBe(false);
    const bubble = await send('Where is my order?');
    expect(statusOf(bubble)).toBe('Sending…');
    await until(() => posts(chat).length === 1, 'the post');
    expect(chat.calls.filter((c) => c.path === 'sessions').map((c) => c.body)).toEqual([{ identity_token: siteToken('u-1') }]);
    expect(storedMarks()).toMatchObject({ verified: true, siteSub: 'u-1' });
  });

  it.each([
    { name: 'accepted gives the chat the identity', reply: () => new Response(null, { status: 204 }), posted: true, chats: 1 },
    { name: 'refused as invalid leaves the message held and is not sent again', reply: () => problem(401, 'CHAT_IDENTITY_INVALID'), posted: false, chats: 1 },
    { name: 'answered as closed opens a new chat with it', reply: () => problem(409, 'MESSAGE_THREAD_CLOSED'), posted: true, chats: 2 },
    { name: 'answered as an unknown session opens a new chat with it', reply: () => problem(401, 'CHAT_SESSION_INVALID'), posted: true, chats: 2 },
  ])('an identity token the page gives while a message is held, $name', async ({ reply, posted, chats }) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const chat = chatWith(SITE_FIRST, (call) => (call.path === 'session/identity' ? reply() : undefined));
    const { element, root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    const clientId = bubble.getAttribute('data-client-id');
    await until(() => !sheetOf(root).hidden, 'the form');
    element.setAttribute('identity-token', siteToken('u-1'));
    await until(() => identityCalls(chat).length === 1, 'the identity call');
    expect([identityCalls(chat)[0]!.body, identityCalls(chat)[0]!.headers.get('authorization')]).toEqual([{ identity_token: siteToken('u-1') }, 'Bearer afv_1']);
    if (posted) await until(() => posts(chat).length === 1, 'the held message posted');
    await settle();
    expect(posts(chat).map((c) => (c.body as { client_message_id: string }).client_message_id)).toEqual(posted ? [clientId] : []);
    expect(posts(chat).map((c) => c.headers.get('authorization'))).toEqual(posted ? [`Bearer afv_${chats}`] : []);
    expect(sheetOf(root).hidden).toBe(posted);
    expect(storedMarks()).toMatchObject({ verified: posted, siteSub: posted ? 'u-1' : null });
    expect(warn).toHaveBeenCalledTimes(posted ? 0 : 1);
    await send('And my refund?');
    await settle();
    expect(identityCalls(chat), 'asked once').toHaveLength(1);
    expect(posts(chat)).toHaveLength(posted ? 2 : 0);
  });

  it.each([
    { name: 'a message sent with the page’s token goes to a new chat opened with it, and one already posted to the old chat leaves the window', held: false },
    { name: 'messages held before the page had a token are cleared with it', held: true },
  ])('a chat that has an identity this window never saw confirmed is ended, not used: $name', async ({ held }) => {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
    let answerOldPost!: () => void;
    const oldPostAnswered = new Promise<void>((resolve) => (answerOldPost = resolve));
    const chat = chatWith(held ? SITE_FIRST : SITE, (call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: [row(1, 'agent', 'Your address is 1 Main St.')] });
      if (call.path === 'messages' && call.headers.get('authorization') === 'Bearer afv_9') return oldPostAnswered.then(() => answer(200, { position: 2 }));
      return call.path === 'session/identity' ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : undefined;
    });
    const { element, root, send } = await mountChat(chat);
    await until(() => drawn(root).length === 1, 'the stored log');
    // Written before the page has a token: held with verify-first, else posted to the old chat, answered only after the next is written.
    await send(held ? 'Where is my order?' : 'my card ends 4242');
    if (!held) await until(() => posts(chat).length === 1, 'the post to the old chat');
    element.setAttribute('identity-token', siteToken('u-2'));
    const bubble = held ? null : await send('Where is my order?');
    if (!held) {
      await settle();
      expect(identityCalls(chat), 'nothing is asked while the one before it is on its way').toHaveLength(0);
      answerOldPost();
    }
    await until(() => deletes(chat).length === 1, 'the chat ended');
    expect([deletes(chat)[0]!.headers.get('authorization'), identityCalls(chat).map((c) => c.headers.get('authorization'))]).toEqual(['Bearer afv_9', ['Bearer afv_9']]);
    if (held) {
      await settle();
      expect(drawn(root)).toEqual([]);
      expect(posts(chat)).toHaveLength(0);
      expect(chat.calls.filter((c) => c.path === 'sessions')).toHaveLength(0);
      return;
    }
    await until(() => posts(chat).length === 2, 'the post in the new chat');
    expect([posts(chat)[1]!.headers.get('authorization'), posts(chat)[1]!.body]).toEqual([
      'Bearer afv_1',
      { text: 'Where is my order?', client_message_id: bubble!.getAttribute('data-client-id') },
    ]);
    expect(chat.calls.filter((c) => c.path === 'sessions').map((c) => c.body)).toEqual([{ identity_token: siteToken('u-2') }]);
    expect(drawn(root), 'the old chat’s message is not drawn as sent in the new one').toEqual([VISITOR]);
  });

  it.each([
    { name: 'the page names a user', reload: false },
    { name: 'a reload names a user', reload: true },
  ])('a form the server answers as already verified posts the held message the window’s marks had not known could go, in that chat until $name', async ({ reload }) => {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
    const chat = chatWith(SITE_FIRST, (call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: [] });
      return call.path === 'session/verify/email' ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : undefined;
    });
    const { element, root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    const clientId = bubble.getAttribute('data-client-id');
    await until(() => !sheetOf(root).hidden, 'the form');
    askCode(root);
    await until(() => posts(chat).length === 1, 'the held message posted');
    expect(posts(chat)[0]!.body).toEqual({ text: 'Where is my order?', client_message_id: clientId });
    expect(sheetOf(root).hidden).toBe(true);
    expect(storedMarks()).toMatchObject({ verified: true });
    // Whose identity the chat holds the window cannot say, so a user the page names gets a chat of their own.
    let next = send;
    if (reload) ({ send: next } = await mountChat(chat, { attributes: { 'identity-token': siteToken('u-1') } }));
    else element.setAttribute('identity-token', siteToken('u-1'));
    const mine = await next('Mine');
    await until(() => statusOf(mine) === 'Sent', 'the user’s message sent');
    expect([posts(chat).map((c) => c.headers.get('authorization')), deletes(chat).map((c) => c.headers.get('authorization'))]).toEqual([
      ['Bearer afv_9', 'Bearer afv_1'],
      ['Bearer afv_9'],
    ]);
  });

  it('a chat whose identity the window could not name, once ended, leaves what End chat kept for the user the page names next', async () => {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
    const chat: Chat = chatWith(SITE_FIRST, (call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: [] });
      if (call.path === 'messages' && posts(chat).length === 2) return new Promise<Response>(() => undefined);
      return call.path === 'session/verify/email' ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : undefined;
    });
    const { element, root, send } = await mountChat(chat);
    await send('Where is my order?');
    await until(() => !sheetOf(root).hidden, 'the form');
    askCode(root);
    const second = await send('And my refund?');
    await until(() => posts(chat).length === 2, 'the second on its way');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    element.setAttribute('identity-token', siteToken('u-1'));
    const mine = await send('Mine');
    await until(() => statusOf(mine) === 'Sent' && statusOf(second) === 'Sent', 'both sent in the user’s chat');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_9', 'Where is my order?'],
      ['Bearer afv_9', 'And my refund?'],
      ['Bearer afv_1', 'And my refund?'],
      ['Bearer afv_1', 'Mine'],
    ]);
  });

  type Giving = { route: Route; give(element: ChatElement, root: ShadowRoot, send: (text: string) => Promise<HTMLElement>): Promise<HTMLElement[]> };
  it.each<{ name: string; setup(): Giving }>([
    {
      name: 'the page’s identity, whose answer comes after',
      setup: () => {
        let land!: () => void;
        return {
          route: (call) => {
            if (call.path === 'session/identity') return new Promise<Response>((resolve) => (land = () => resolve(new Response(null, { status: 204 }))));
            return call.path === 'session/verify/email' ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : undefined;
          },
          give: async (element, root) => {
            element.setAttribute('identity-token', siteToken('u-1'));
            await until(() => land !== undefined, 'the identity on its way');
            askCode(root);
            await until(() => sheetOf(root).hidden === true, 'the form closed on the refusal');
            land();
            return [];
          },
        };
      },
    },
    {
      name: 'a code, whose row has not come',
      setup: () => {
        let [asked, read] = [0, 0];
        return {
          route: (call) => {
            if (call.path === 'session/verify/email/confirm') return new Response(null, { status: 204 });
            if (call.path.startsWith('messages?') && read++ === 0) return Promise.reject(new TypeError('Failed to fetch'));
            if (call.path.startsWith('messages?')) return answer(200, { messages: [row(1, 'system', 'Verified as ada@example.org.')] });
            if (call.path !== 'session/verify/email') return undefined;
            return asked++ === 0 ? answer(202, { expires_in_seconds: 600 }) : problem(409, 'CHAT_IDENTITY_ALREADY_SET');
          },
          give: async (element, root, send) => {
            await confirmByEmail(root);
            const two = await send('two');
            await until(() => !sheetOf(root).hidden, 'the form again, for the message written since');
            askCode(root);
            await until(() => storedMarks()?.verified === true, 'verified');
            element.setAttribute('identity-token', siteToken('u-1'));
            return [two];
          },
        };
      },
    },
  ])('a chat the server answers as already verified is the window’s own once it has given it $name', async ({ setup }) => {
    const { route, give } = setup();
    const chat = chatWith(SITE_FIRST, route);
    const { element, root, send } = await mountChat(chat);
    const one = await send('one');
    await until(() => !sheetOf(root).hidden, 'the form');
    const held = [one, ...(await give(element, root, send))];
    await until(() => held.every((bubble) => statusOf(bubble) === 'Sent'), 'the held messages sent');
    await settle();
    expect([posts(chat).map((c) => c.headers.get('authorization')), deletes(chat).length]).toEqual([held.map(() => 'Bearer afv_1'), 0]);
  });

  it.each([
    { name: 'another tab, which tells this one', shown: 'storage', token: 'afv_9', sent: true },
    { name: 'another page, before this one is shown again from the back/forward cache', shown: 'pageshow', token: 'afv_9', sent: true },
    { name: 'another page, before this one opens its panel', shown: 'open', token: 'afv_9', sent: true },
    { name: 'another tab for a chat of its own, which leaves this one’s alone', shown: 'storage', token: 'afv_7', sent: false },
  ])('marks written by $name', async ({ shown: how, token, sent }) => {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
    const chat = chatWith(VERIFY_FIRST, (call) => (call.path.startsWith('messages?') ? answer(200, { messages: [] }) : undefined));
    const { root, send } = await mountChat(chat, { open: how !== 'open' });
    const verified = JSON.stringify({ resentIds: [], hasEmail: true, verified: true });
    const write = () => {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(MARKS_KEY, verified);
    };
    if (how === 'open') {
      write();
      root.querySelector<HTMLButtonElement>("[part='launcher']")!.click();
    }
    const bubble = await send('Where is my order?');
    if (how !== 'open') {
      await until(() => !sheetOf(root).hidden, 'the form');
      write();
      window.dispatchEvent(how === 'storage' ? new StorageEvent('storage', { key: MARKS_KEY, newValue: verified, storageArea: localStorage }) : new PageTransitionEvent('pageshow', { persisted: true }));
    }
    const next = await send('And my refund?');
    await settle();
    expect([[bubble, next].map(statusOf), sheetOf(root).hidden, posts(chat).length]).toEqual(
      sent ? [['Sent', 'Sent'], true, 2] : [['Waiting for you to confirm', 'Waiting for you to confirm'], false, 0],
    );
  });

  it('a post refused as needing verification stays held, and is not posted again, when the window can no longer read its config', async () => {
    const chat = chatWith(VERIFY_FIRST, (call) => {
      if (call.path === 'stream') return problem(404, 'NOT_FOUND');
      return call.path === 'messages' ? problem(409, 'CHAT_VERIFICATION_REQUIRED') : undefined;
    });
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => shown(root, 'notice') === 'Chat is unavailable right now.', 'the config unreadable');
    const marks = JSON.stringify({ resentIds: [], hasEmail: true, verified: true, siteSub: null });
    localStorage.setItem(MARKS_KEY, marks);
    window.dispatchEvent(new StorageEvent('storage', { key: MARKS_KEY, newValue: marks, storageArea: localStorage }));
    await until(() => posts(chat).length === 1 && bubble.getAttribute('data-state') === 'held', 'the message held again');
    await settle();
    expect(posts(chat)).toHaveLength(1);
  });

  it('a message held when its chat ended is posted first, before the next one, once the page’s token opens a new chat', async () => {
    const chat = chatWith(SITE_FIRST);
    const { element, root, send } = await mountChat(chat);
    const first = await send('Where is my order?');
    await until(() => !sheetOf(root).hidden, 'the form');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    expect(statusOf(first)).toBe('Not sent');
    element.setAttribute('identity-token', siteToken('u-1'));
    const second = await send('And my refund?');
    await until(() => posts(chat).length === 2, 'both posted');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), c.body])).toEqual([
      ['Bearer afv_2', { text: 'Where is my order?', client_message_id: first.getAttribute('data-client-id') }],
      ['Bearer afv_2', { text: 'And my refund?', client_message_id: second.getAttribute('data-client-id') }],
    ]);
  });

  it('a held message refused as it is released holds the ones after it behind it, and retrying it posts them all in order, however the stream and the answers race', async () => {
    const answers: { ok(): void; lost(): void }[] = [];
    const chat: Chat = chatWith(SITE_FIRST, (call) => {
      if (call.path === 'session/identity') return new Response(null, { status: 204 });
      if (call.path !== 'messages') return undefined;
      if (posts(chat).length === 1) return problem(429, 'CHAT_RATE_LIMITED');
      return new Promise<Response>((resolve, reject) => answers.push({ ok: () => resolve(answer(200, { position: 9 })), lost: () => reject(new TypeError('Failed to fetch')) }));
    });
    const { element, root, send } = await mountChat(chat);
    const bubbles = [await send('one'), await send('two'), await send('three'), await send('four')];
    await until(() => !sheetOf(root).hidden, 'the form');
    element.setAttribute('identity-token', siteToken('u-1'));
    await until(() => bubbles[0]!.getAttribute('data-state') === 'failed', 'the first refused');
    await settle();
    expect(posts(chat)).toHaveLength(1);
    const buttons = (bubble: HTMLElement) => Array.from(bubble.querySelectorAll('button'), (b) => b.textContent);
    expect(bubbles.map((b) => [b.getAttribute('data-state'), statusOf(b), buttons(b)])).toEqual([
      ['failed', 'Not sent', ['Try again']],
      ['sending', 'Not sent', []],
      ['sending', 'Not sent', []],
      ['sending', 'Not sent', []],
    ]);
    bubbles[0]!.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    // The retried one and the next released one are logged by the stream before their posts answer; the third's answer is lost after.
    for (const [at, outcome] of (['ok', 'ok', 'lost'] as const).entries()) {
      await until(() => answers.length === at + 1, `post ${at + 2}`);
      const { text, client_message_id } = posts(chat)[at + 1]!.body as { text: string; client_message_id: string };
      chat.streams[0]!.push('message', row(at + 1, 'visitor', text, client_message_id), at + 1);
      await until(() => root.querySelector(`[part='message'][data-position='${at + 1}']`) !== null, `${text} logged`);
      answers[at]![outcome]();
    }
    await until(() => answers.length === 4, 'the last post');
    answers[3]!.ok();
    await until(() => statusOf(bubbles[3]!) === 'Sent', 'the last sent');
    expect(posts(chat).map((c) => (c.body as { text: string }).text)).toEqual(['one', 'one', 'two', 'three', 'four']);
  });

  it('a chat whose post was refused as needing verification holds later messages only while it lasts', async () => {
    const chat: Chat = chatWith(SITE, (call) => (call.path === 'messages' && call.headers.get('authorization') === 'Bearer afv_1' ? problem(409, 'CHAT_VERIFICATION_REQUIRED') : undefined));
    const { root, send } = await mountChat(chat);
    const first = await send('Where is my order?');
    await until(() => first.getAttribute('data-state') === 'held', 'held after the refusal');
    expect([shown(root, 'notice'), input(root).disabled], 'only the site’s users may chat in it').toEqual(['Sign in on this website to chat.', true]);
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    expect([shown(root, 'notice'), input(root).disabled]).toEqual(['This chat has ended. Write again to start a new one.', false]);
    expect([statusOf(first), first.querySelector('button')?.textContent], 'with the chat gone it can be sent again').toEqual(['Not sent', 'Try again']);
    const second = await send('And my refund?');
    await until(() => statusOf(second) === 'Sent' && statusOf(first) === 'Sent', 'both posted in the new chat');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_1', 'Where is my order?'],
      ['Bearer afv_2', 'Where is my order?'],
      ['Bearer afv_2', 'And my refund?'],
    ]);
  });

  it('a post refused as needing verification under a config that offered no way to confirm reads the config again, and offers the way it now gives', async () => {
    let config: object = SITE;
    const chat: Chat = fakeChat((call) => {
      if (call.path === 'config') return answer(200, config);
      if (call.path !== 'messages') return undefined;
      config = VERIFY_FIRST;
      return problem(409, 'CHAT_VERIFICATION_REQUIRED');
    });
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => bubble.querySelector("[part='confirm-send']") !== null, 'Confirm to send');
    expect([shown(root, 'notice'), input(root).disabled]).toEqual([null, false]);
  });

  it.each([
    { name: 'replaced', token: 'afv_9' },
    { name: 'removed', token: null },
  ])('a tab whose chat another tab has since $name in storage keeps its marks to itself, neither writing them there nor taking that chat’s', async ({ token }) => {
    const chat: Chat = chatWith(SITE, (call) => (call.path === 'messages' && posts(chat).length === 2 ? problem(409, 'CHAT_VERIFICATION_REQUIRED') : undefined));
    const { element, send } = await mountChat(chat);
    const one = await send('one');
    await until(() => statusOf(one) === 'Sent', 'the chat open');
    const theirs = token === null ? null : { resentIds: [], hasEmail: true, verified: true, siteSub: null, lostSiteSub: null, openedBlank: false, unknownIdentity: true };
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MARKS_KEY);
    if (token !== null) {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(MARKS_KEY, JSON.stringify(theirs));
    }
    await send('two');
    await until(() => posts(chat).length === 2, 'the refused post');
    // Taken as this chat's, the other's unnamed identity would end it once the page names a user.
    element.setAttribute('identity-token', siteToken('u-1'));
    await settle();
    expect([localStorage.getItem(TOKEN_KEY), storedMarks(), deletes(chat).length]).toEqual([token, theirs, 0]);
  });

  it('a confirm drawn for a held message the log takes meanwhile, posted before the setting turned on, sends nothing again', async () => {
    let config: object = { ...VERIFY_FIRST, verify_before_first_message: false };
    const chat: Chat = fakeChat((call) => {
      if (call.path === 'config') return answer(200, config);
      if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
      if (call.path === 'session/verify/email/confirm') return new Response(null, { status: 204 });
      if (call.path !== 'messages') return undefined;
      config = VERIFY_FIRST;
      return Promise.reject(new TypeError('Failed to fetch'));
    });
    const { root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    await until(() => chat.calls.filter((c) => c.path === 'config').length === 2, 'the setting read again');
    await settle();
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => !sheetOf(root).hidden, 'the form');
    chat.streams[0]!.push('message', row(1, 'visitor', 'Where is my order?', bubble.getAttribute('data-client-id')), 1);
    await until(() => root.querySelector("[part='message'][data-position='1']") !== null, 'the stored message logged');
    await confirmByEmail(root);
    chat.streams[0]!.push('message', row(2, 'system', 'Verified as a•••@example.org'), 2);
    await until(() => drawn(root).length === 2, 'the system row');
    await settle();
    expect([posts(chat).length, drawn(root)]).toEqual([1, [VISITOR, 'system: Verified as a•••@example.org']]);
  });

  it('an identity refused as too many, past the waits the transport takes, leaves the message Not sent with the notice, and Try again asks again', async () => {
    const chat: Chat = chatWith(SITE, (call) => {
      if (call.path !== 'session/identity') return undefined;
      return identityCalls(chat).length === 1 ? problem(429, 'CHAT_RATE_LIMITED') : new Response(null, { status: 204 });
    });
    const { element, root, send } = await mountChat(chat);
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    element.setAttribute('identity-token', siteToken('u-1'));
    const bubble = await send('one');
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    expect([shown(root, 'notice'), posts(chat).length]).toEqual(['Too many messages. Wait a moment, then try again.', 1]);
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(bubble) === 'Sent', 'sent after Try again');
    expect(identityCalls(chat)).toHaveLength(2);
  });

  it('a chat that ends while held messages are prepared for asks nothing on it, and leaves them Not sent', async () => {
    let answerIdentity!: () => void;
    const identityAnswered = new Promise<void>((resolve) => (answerIdentity = resolve));
    const chat = chatWith(SITE_FIRST, (call) => (call.path === 'session/identity' ? identityAnswered.then(() => new Response(null, { status: 204 })) : undefined));
    const { element, root, send } = await mountChat(chat);
    const bubble = await send('Where is my order?');
    await until(() => !sheetOf(root).hidden, 'the form');
    root.querySelector<HTMLButtonElement>("[part='later']")!.click();
    bubble.querySelector<HTMLButtonElement>("[part='confirm-send']")!.click();
    element.setAttribute('identity-token', siteToken('u-1'));
    await until(() => identityCalls(chat).length === 1, 'the identity call');
    expect(statusOf(bubble)).toBe('Waiting for you to confirm');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    answerIdentity();
    await settle();
    expect(sheetOf(root).hidden, 'no form on the ended chat').toBe(true);
    expect([statusOf(bubble), bubble.querySelector("[part='confirm-send']")?.textContent]).toEqual(['Not sent', 'Confirm to send']);
    expect(shown(root, 'notice')).toBe('This chat has ended. Write again to start a new one.');
    expect(posts(chat)).toHaveLength(0);
  });

  it('with the setting off, a chat the page gives an identity token later takes it before its next post', async () => {
    const chat = chatWith(SITE, (call) => (call.path === 'session/identity' ? new Response(null, { status: 204 }) : undefined));
    const { element, send } = await mountChat(chat);
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    element.setAttribute('identity-token', siteToken('u-1'));
    await settle();
    expect(identityCalls(chat), 'nothing is held, so nothing is asked yet').toHaveLength(0);
    await send('again');
    await until(() => posts(chat).length === 2, 'the second post');
    expect(chat.calls.filter((c) => c.method === 'POST').map((c) => c.path)).toEqual(['sessions', 'messages', 'session/identity', 'messages']);
    expect(storedMarks()).toMatchObject({ verified: true, siteSub: 'u-1' });
  });

  it('a page token goes nowhere on a connection that does not offer site', async () => {
    const chat = chatWith({ ...CHAT_CONFIG, verify_methods: ['email_code'] });
    const { send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('u-1') } });
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    await send('again');
    await until(() => posts(chat).length === 2, 'the second post');
    expect(chat.calls.filter((c) => c.path === 'sessions').map((c) => c.body)).toEqual([{}]);
    expect(identityCalls(chat)).toHaveLength(0);
  });

  it.each([
    { name: 'with the setting off the message is posted', config: SITE, outcome: 'Sent' },
    { name: 'with verify-first the message is held and the form asks', config: SITE_FIRST, outcome: 'Waiting for you to confirm' },
  ])('an identity token refused when the chat opens opens it without the token, warns once, and is not sent again: $name', async ({ config, outcome }) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const chat = chatWith(config, (call) =>
      call.path === 'sessions' && (call.body as { identity_token?: string }).identity_token ? problem(401, 'CHAT_IDENTITY_INVALID') : undefined,
    );
    const { root, send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('u-1') } });
    const bubble = await send('Where is my order?');
    await until(() => statusOf(bubble) === outcome, outcome);
    expect(chat.calls.filter((c) => c.path === 'sessions').map((c) => c.body)).toEqual([{ identity_token: siteToken('u-1') }, {}]);
    expect(sheetOf(root).hidden).toBe(outcome === 'Sent');
    await send('And my refund?');
    await settle();
    expect(identityCalls(chat)).toHaveLength(0);
    expect(chat.calls.filter((c) => c.path === 'sessions')).toHaveLength(2);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});

const QUEUE_EVENTS = [
  'write before verify',
  'write after verify',
  'session answered late',
  'session lost',
  'session never answers',
  'post ok',
  'post 429',
  'post lost',
  'post 409',
  'post restart',
  'post never answers',
  'deadline',
  'row before answer',
  'row after answer',
  'row never',
  'retry',
  'confirm',
  'verify',
  'user switched',
  'signed out',
  'identify ok',
  'identify lost',
  'identify never answers',
  'identify already set, same user',
  'identify already set, another user',
  'setting toggled',
  'config read',
  'leave',
  'end chat',
  'chat closed',
  'question',
  'press',
  'press closed',
  'confirm by email',
  'confirm lost',
] as const;
type QueueEvent = (typeof QUEUE_EVENTS)[number];
const ANSWER_DEADLINE_MS = 45_000;

/** The handlers of the deadlines the window sets on the requests it waits on, newest last; each still runs on its own. */
function spyDeadlines(): (() => void)[] {
  const deadlines: (() => void)[] = [];
  const set = globalThis.setTimeout;
  vi.spyOn(globalThis, 'setTimeout').mockImplementation(((handler: () => void, ms?: number) => {
    if (ms === ANSWER_DEADLINE_MS) deadlines.push(handler);
    return set(handler, ms);
  }) as typeof setTimeout);
  return deadlines;
}

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const isQuestion = (id: string | null) => id !== null && /^q\d$/.test(id);

interface ServerChat {
  identity: string | null;
  /** Confirmed by an email code, which the chat's later identities and codes are refused as already set by. */
  email: boolean;
  stored: string[];
  /** The log: each stored message's id, a question as `q` and its number, and null for the row an identity commits with. */
  rows: (string | null)[];
  logged: number;
  gone: boolean;
  closed: false | 'MESSAGE_THREAD_CLOSED' | 'CHAT_SESSION_INVALID';
}

/**
 * One visitor's run of writes, presses, answers, stream rows, retries, confirms, sign-ins, config changes, End chat and a leave,
 * chosen by the seed, against a server that stores a message once per chat. `deadlines` holds the deadlines the window has set
 * on the requests it waits on. Returns what went wrong, if anything.
 */
async function interleave(seed: number, seen: Set<QueueEvent>, deadlines: Map<unknown, () => void>): Promise<string[]> {
  const random = seeded(seed);
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
  const violations: string[] = [];
  const trace: string[] = [];
  const chats = new Map<string, ServerChat>();
  const texts = new Map<string, string>();
  const writers = new Map<string, string | null>();
  const stored: string[] = [];
  const written: string[] = [];
  const left = new Set<string>();
  const droppable = new Set<string>();
  // Possibly stored in a chat the visitor ended before its answer came, so Try again may store it in the next one too.
  const repeatable = new Set<string>();
  const presses = new Map<string, { question: string; on: ServerChat }>();
  let questions = 0;
  type Kind = 'session' | 'identify' | 'post' | 'confirm';
  const waiting: { kind: Kind; id: string | null; deliver(): void }[] = [];
  const hung: string[] = [];
  const later = (kind: Kind, outcome: Response | Error, id: string | null = null) =>
    new Promise<Response>((resolve, reject) => waiting.push({ kind, id, deliver: () => (outcome instanceof Error ? reject(outcome) : resolve(outcome)) }));
  let verifyFirst = random() < 0.5;
  let user: string | null = null;
  if (random() < 0.3) {
    // A chat kept from an earlier visit that someone this window never saw has given their identity.
    chats.set('afv_0', { identity: 'u-9', email: false, stored: [], rows: [], logged: 0, gone: false, closed: false });
    localStorage.setItem(TOKEN_KEY, 'afv_0');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
  } else if (random() < 0.5) {
    // A chat this browser opened on an earlier visit, which waits for an answer.
    chats.set('afv_0', { identity: null, email: false, stored: [], rows: [`q${++questions}`], logged: 1, gone: false, closed: false });
    localStorage.setItem(TOKEN_KEY, 'afv_0');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ openedBlank: true }));
  }
  let draining = false;
  let mounted: ShadowRoot | null = null;
  const bubbles = () => Array.from(mounted?.querySelectorAll<HTMLElement>("[part='message'][data-state]") ?? []);
  const unposted = () => bubbles().filter((bubble) => ['held', 'sending', 'failed'].includes(bubble.getAttribute('data-state')!));
  const sending = (id: string) => bubbles().some((bubble) => bubble.getAttribute('data-client-id') === id && bubble.getAttribute('data-state') === 'sending');
  const logRow = (position: number, id: string | null): LoggedMessage => {
    if (id === null) return row(position, 'system', 'Verified');
    if (isQuestion(id)) return { ...row(position, 'agent', id), choices: { message_id: id, options: [{ key: 'a', label: `${id} a` }] } };
    const press = presses.get(id);
    return { ...row(position, 'visitor', texts.get(id)!, id), ...(press && { choice: { message_id: press.question, key: 'a' } }) };
  };

  const chat: Chat = fakeChat((call) => {
    const token = call.headers.get('authorization')?.replace('Bearer ', '') ?? '';
    const on = chats.get(token);
    switch (`${call.method} ${call.path.split('?')[0]}`) {
      case 'GET config':
        if (mounted) seen.add('config read');
        return answer(200, { ...SITE_FIRST, verify_before_first_message: verifyFirst });
      case 'POST sessions': {
        const opened = `afv_${chats.size + 1}`;
        chats.set(opened, { identity: subOf((call.body as { identity_token?: string }).identity_token), email: false, stored: [], rows: [], logged: 0, gone: false, closed: false });
        const response = answer(201, { token: opened, expires_at: '2026-11-23T00:00:00Z' });
        const outcome = draining ? 'now' : pick(['now', 'now', 'now', 'late', 'late', 'lost', 'never'] as const);
        if (outcome === 'now') return response;
        seen.add(({ late: 'session answered late', lost: 'session lost', never: 'session never answers' } as const)[outcome]);
        if (outcome === 'never') return new Promise<Response>(() => undefined);
        // Opened all the same, so a chat whose answer was lost is one the window never knows of.
        return later('session', outcome === 'lost' ? new TypeError('Failed to fetch') : response);
      }
      case 'DELETE session':
        if (on) on.gone = true;
        return undefined;
      case 'GET messages': {
        const after = Number(new URLSearchParams(call.path.split('?')[1]).get('after') ?? 0);
        return answer(200, { messages: (on?.rows ?? []).slice(after).map((id, at) => logRow(after + at + 1, id)) });
      }
      case 'POST session/verify/email':
        if (!on) return problem(401, 'CHAT_SESSION_INVALID');
        return on.identity !== null || on.email ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : answer(202, { expires_in_seconds: 600 });
      case 'POST session/verify/email/confirm': {
        if (!on) return problem(401, 'CHAT_SESSION_INVALID');
        if (on.identity !== null || on.email) return later('confirm', problem(409, 'CHAT_IDENTITY_ALREADY_SET'));
        const lost = !draining && random() < 0.4;
        if (lost) seen.add('confirm lost');
        // A confirm whose answer is lost may or may not have been taken; one taken commits its row with it.
        if (!lost || random() < 0.5) {
          on.email = true;
          on.rows.push(null);
        }
        return later('confirm', lost ? new TypeError('Failed to fetch') : new Response(null, { status: 204 }));
      }
      case 'POST session/identity': {
        const sub = subOf((call.body as { identity_token: string }).identity_token);
        if (!on || on.gone) violations.push('the identity was given to a chat the window left');
        if (!on) return problem(401, 'CHAT_SESSION_INVALID');
        if (on.identity !== null || on.email) {
          seen.add(on.identity === sub ? 'identify already set, same user' : 'identify already set, another user');
          // Another user's chat: the window ends it, keeping only what the page's user wrote.
          if (on.identity !== sub) for (const id of written) if (writers.get(id) !== sub) droppable.add(id);
          return later('identify', problem(409, 'CHAT_IDENTITY_ALREADY_SET'));
        }
        const outcome = draining ? 'ok' : pick(['ok', 'ok', 'ok', 'ok', 'lost', 'lost', 'never'] as const);
        seen.add(({ ok: 'identify ok', lost: 'identify lost', never: 'identify never answers' } as const)[outcome]);
        // An identity that never answers may or may not have been taken.
        if (outcome !== 'never' || random() < 0.5) {
          const strangers = on.stored.filter((id) => writers.get(id) !== null && writers.get(id) !== sub);
          if (strangers.length > 0) violations.push(`${strangers.map((id) => texts.get(id)).join(', ')} came under ${sub}'s identity`);
          on.identity = sub;
        }
        if (outcome === 'never') return new Promise<Response>(() => undefined);
        return later('identify', outcome === 'lost' ? new TypeError('Failed to fetch') : new Response(null, { status: 204 }));
      }
      case 'POST messages': {
        const { text: words, choice, client_message_id: id } = call.body as { text?: string; choice?: { message_id: string }; client_message_id: string };
        const press = presses.get(id);
        const text = words ?? texts.get(id)!;
        texts.set(id, text);
        if (press ? words !== undefined || choice?.message_id !== press.question : choice !== undefined) violations.push(`${text} was posted as something else`);
        if (press && press.on !== on) violations.push(`${text} was posted into a chat that did not ask it`);
        if (left.has(id)) violations.push(`${text} was posted after the visitor left`);
        if (!on || on.gone) violations.push(`${text} was posted into a chat the window left`);
        if ([...waiting.map((w) => w.id), ...hung].some((other) => other !== null && other !== id && sending(other))) {
          violations.push(`${text} was posted while another post of a message still being sent was unanswered`);
        }
        if (unposted()[0]?.getAttribute('data-client-id') !== id) violations.push(`${text} was posted while one written before it was not`);
        if (!on) return problem(401, 'CHAT_SESSION_INVALID');
        if (on.closed) return later('post', problem(on.closed === 'CHAT_SESSION_INVALID' ? 401 : 409, on.closed), id);
        if (verifyFirst && on.identity === null && !on.email) {
          seen.add('post 409');
          return later('post', problem(409, 'CHAT_VERIFICATION_REQUIRED'), id);
        }
        const again = on.stored.includes(id);
        const answered = press !== undefined && !again && on.rows.slice(on.rows.indexOf(press.question)).some((other) => other !== null && !isQuestion(other));
        const outcomes = ['ok', 'ok', 'ok', '429', 'lost', 'hang', 'restart', ...(press ? (['closed', 'lost', 'lost'] as const) : [])] as const;
        const outcome = answered ? 'closed' : again || draining ? 'ok' : pick(outcomes);
        if (outcome === 'closed') {
          seen.add('press closed');
          droppable.add(id);
          return later('post', problem(409, 'CHAT_CHOICE_CLOSED'), id);
        }
        seen.add(({ ok: 'post ok', '429': 'post 429', lost: 'post lost', hang: 'post never answers', restart: 'post restart' } as const)[outcome]);
        if (outcome === 'restart') {
          on.closed = pick(['MESSAGE_THREAD_CLOSED', 'CHAT_SESSION_INVALID'] as const);
          return later('post', problem(on.closed === 'CHAT_SESSION_INVALID' ? 401 : 409, on.closed), id);
        }
        if (outcome !== '429' && !again && (outcome !== 'hang' || random() < 0.5)) {
          const writer = writers.get(id) ?? null;
          if (on.identity !== null && writer !== null && writer !== on.identity) violations.push(`${text}, written by ${writer}, was stored in ${on.identity}'s chat`);
          on.stored.push(id);
          on.rows.push(id);
          stored.push(id);
        }
        if (outcome === 'hang') {
          hung.push(id);
          return new Promise<Response>(() => undefined);
        }
        const response = outcome === 'lost' ? new TypeError('Failed to fetch') : outcome === '429' ? problem(429, 'CHAT_RATE_LIMITED') : answer(200, { position: 0 });
        return later('post', response, id);
      }
      default:
        return undefined;
    }
  });

  const { element, root } = await mountChat(chat);
  mounted = root;
  const sheet = sheetOf(root);
  let changes = 0;
  new MutationObserver(() => changes++).observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
  const quiet = async () => {
    for (let still = 0, last = ''; still < 3; ) {
      await new Promise((resolve) => setImmediate(resolve));
      const now = `${chat.calls.length}|${waiting.length}|${deadlines.size}|${changes}`;
      still = now === last ? still + 1 : 0;
      last = now;
    }
  };
  const textOf = (bubble: HTMLElement) => bubble.querySelector("[part='text']")?.textContent;
  const button = (bubble: HTMLElement | undefined, part: string) => bubble?.querySelector<HTMLButtonElement>(`[part='${part}']`) ?? null;
  const confirm = async () => {
    if (!sheet.hidden) root.querySelector<HTMLButtonElement>("[part='later']")!.click();
    await quiet();
    button(unposted()[0], 'confirm-send')?.click();
  };
  const signIn = (next: string | null) => {
    // What a signed-in user wrote and no chat has yet may go once the page names someone else, and what was written
    // before anyone signed in goes once the page names a user in a chat with an identity the window could not name.
    if (user !== null || storedMarks()?.unknownIdentity === true) for (const id of written) if (next === null || writers.get(id) !== next) droppable.add(id);
    user = next;
    if (next === null) element.removeAttribute('identity-token');
    else element.setAttribute('identity-token', siteToken(next));
  };
  const deadline = () => {
    const [timer, fire] = [...deadlines][0]!;
    deadlines.delete(timer);
    fire();
  };
  const live = (token: string) =>
    [...chat.streams].reverse().find((stream) => stream.headers.get('authorization') === `Bearer ${token}` && !stream.cancelled);
  const owed = (system = false) => [...chats].some(([token, on]) => live(token) && on.rows.slice(on.logged).some((id) => !system || id === null));
  const logNext = () => {
    const [token, on] = [...chats].find(([token, on]) => on.logged < on.rows.length && live(token))!;
    const id = on.rows[on.logged++]!;
    if (id !== null && !isQuestion(id)) seen.add(waiting.some((w) => w.id === id) || hung.includes(id) ? 'row before answer' : 'row after answer');
    live(token)!.push('message', logRow(on.logged, id), on.logged);
  };
  const field = (name: string) => root.querySelector<HTMLInputElement>(`#sheet-${name}`)!;
  const formShown = (name: string) => !sheet.hidden && !field(name).closest('form')!.hidden;
  const byEmail = async () => {
    if (formShown('email')) {
      field('email').value = 'ada@example.org';
      field('email').form!.dispatchEvent(new Event('submit', { cancelable: true }));
      await quiet();
    }
    if (!formShown('code')) return;
    field('code').value = '123456';
    field('code').form!.dispatchEvent(new Event('submit', { cancelable: true }));
  };
  const stranded = (head: HTMLElement | undefined) => {
    // The queue waits on one request at a time, and looks again when its answer, or its deadline, comes; a confirm
    // waits on its answer and then on the row it commits with.
    if (!head || deadlines.size > 0 || waiting.some((w) => w.kind === 'confirm') || owed(true)) return;
    const state = head.getAttribute('data-state');
    const way = state === 'failed' ? button(head, 'retry') : (button(head, 'confirm-send') ?? button(head, 'retry') ?? (sheet.hidden ? null : head));
    if (state === 'sending' || !way) violations.push(`${textOf(head)} is left ${state} with no way to send it`);
  };

  // A message the server stored and whose answer the window has not had may go again into the next chat.
  const chatEnds = () => {
    for (const bubble of unposted()) {
      const id = bubble.getAttribute('data-client-id')!;
      if (stored.includes(id)) repeatable.add(id);
    }
  };

  await quiet();
  let queue: HTMLElement[] = [];
  for (let step = 0; step < 24 && violations.length === 0; step++) {
    const head = queue[0];
    const options: [string, () => unknown][] = [];
    const happen = (event: QueueEvent, act: () => unknown) => options.push([event, () => (seen.add(event), act())]);
    if (written.length < 5) {
      const write = () => {
        const text = `m${written.length + 1}`;
        input(root).value = text;
        root.querySelector("[part='composer']")!.dispatchEvent(new Event('submit', { cancelable: true }));
        const bubble = bubbles().at(-1);
        if (!bubble || textOf(bubble) !== text) return violations.push(`${text} was not written`);
        written.push(bubble.getAttribute('data-client-id')!);
        writers.set(written.at(-1)!, user);
      };
      happen(user === null ? 'write before verify' : 'write after verify', write);
    }
    if (waiting.length > 0) {
      const at = Math.floor(random() * waiting.length);
      const { kind, id } = waiting[at]!;
      const answering: [string, () => unknown] = [`answer ${kind}${id ? ` ${texts.get(id)}` : ''}`, () => waiting.splice(at, 1)[0]!.deliver()];
      // Twice, so answers come about as often as everything else together.
      options.push(answering, answering);
    }
    if (deadlines.size > 0 && random() < 0.5) happen('deadline', deadline);
    if (owed()) options.push(['row', logNext]);
    if (button(head, 'retry')) happen('retry', () => button(head, 'retry')!.click());
    if (button(head, 'confirm-send') || !sheet.hidden) happen('confirm', confirm);
    if (formShown('email') || formShown('code')) happen('confirm by email', byEmail);
    if (!root.querySelector<HTMLElement>("[part='end']")!.hidden && random() < 0.3) {
      happen('end chat', () => {
        chatEnds();
        root.querySelector<HTMLButtonElement>("[part='end']")!.click();
      });
    }
    const current = [...chats].find(([token, on]) => !on.gone && !on.closed && live(token));
    if (current && questions < 3 && random() < 0.4) happen('question', () => current[1].rows.push(`q${++questions}`));
    // More often behind one Not sent, whose followers must not be left waiting for it.
    const stuck = queue.length > 1 && button(head, 'retry') !== null;
    for (let n = stuck ? 3 : random() < 0.1 ? 1 : 0; current && n > 0; n--) {
      happen('chat closed', () => {
        chatEnds();
        current[1].closed = 'MESSAGE_THREAD_CLOSED';
        live(current[0])!.push('closed', { reason: 'expired' });
      });
    }
    const choice = root.querySelector<HTMLButtonElement>("[part='choice']:not([aria-disabled='true'])");
    if (choice && written.length < 5) {
      const press = () => {
        const label = choice.textContent!;
        choice.click();
        const bubble = bubbles().at(-1);
        const id = bubble?.getAttribute('data-client-id');
        if (!id || textOf(bubble!) !== label || written.includes(id)) return violations.push(`${label} was not pressed`);
        const question = label.split(' ')[0]!;
        presses.set(id, { question, on: [...chats.values()].find((on) => on.rows.includes(question))! });
        texts.set(id, label);
        written.push(id);
        writers.set(id, user);
      };
      // As often as everything else together, since a question seldom stays open for long.
      for (let n = options.length; n >= 0; n--) happen('press', press);
    }
    if (user === null && random() < 0.3) happen('verify', () => signIn('u-1'));
    if (user !== null && random() < 0.15) happen('user switched', () => signIn(user === 'u-1' ? 'u-2' : 'u-1'));
    if (user !== null && random() < 0.05) happen('signed out', () => signIn(null));
    if (random() < 0.1) happen('setting toggled', () => (verifyFirst = !verifyFirst));
    if (written.length > 0 && left.size === 0 && random() < 0.1) {
      happen('leave', () => {
        for (const id of written) {
          left.add(id);
          droppable.add(id);
        }
        element.endChat();
      });
    }
    if (options.length === 0) continue;
    const [label, act] = pick(options);
    await act();
    await quiet();
    queue = unposted();
    trace.push(`${label} → ${queue.map((b) => `${textOf(b)}:${b.getAttribute('data-state')}`).join(' ') || 'none'}`);
    stranded(queue[0]);
  }

  // Then the visitor sees each message through: every answer comes back, and they sign in, confirm and try again until nothing waits.
  draining = true;
  for (let round = 0; violations.length === 0 && (unposted().length > 0 || waiting.length > 0); round++) {
    if (round === 40) violations.push('the queue never drained');
    else if (waiting.length > 0) waiting.shift()!.deliver();
    else if (deadlines.size > 0) deadline();
    else if (owed()) logNext();
    else if (user === null) signIn('u-1');
    else if (button(unposted()[0], 'retry')) button(unposted()[0], 'retry')!.click();
    else await confirm();
    await quiet();
  }
  if ([...chats.values()].some((on) => on.rows.slice(on.logged).some((id) => id !== null && !isQuestion(id)))) seen.add('row never');
  const order = (ids: string[]) => ids.map((id) => texts.get(id) ?? id).join(', ');
  // A press goes with the chat that asked.
  const over = (id: string) => presses.has(id) && (presses.get(id)!.on.gone || presses.get(id)!.on.closed !== false);
  const missing = written.filter((id) => !droppable.has(id) && !over(id) && !stored.includes(id));
  const inOrder = written.filter((id) => stored.includes(id));
  const first = stored.filter((id, at) => stored.indexOf(id) === at);
  const twice = stored.filter((id, at) => stored.indexOf(id) !== at && !repeatable.has(id));
  if (violations.length === 0 && missing.length > 0) violations.push(`${order(missing)} never reached the server`);
  if (violations.length === 0 && twice.length > 0) violations.push(`${order(twice)} reached the server twice`);
  if (violations.length === 0 && order(first) !== order(inOrder)) violations.push(`the server stored ${order(first)} where ${order(inOrder)} were written in that order`);
  return violations.length === 0 ? [] : [...violations, `after: ${trace.join('; ')}`];
}

describe('messages not yet posted', () => {
  it.each([
    { name: 'the stream logs the refused one, which the server had stored', after: 'row', expected: ['one', 'two', 'three', 'four'] },
    { name: 'the visitor tries the refused one again', after: 'retry', expected: ['one', 'one', 'two', 'three', 'four'] },
  ])('ones written behind a message whose answer was lost wait for it, and go in order once it has: $name', async ({ after, expected }) => {
    let loseFirst!: () => void;
    const chat: Chat = fakeChat((call) =>
      call.path === 'messages' && posts(chat).length === 1 ? new Promise<Response>((_, reject) => (loseFirst = () => reject(new TypeError('Failed to fetch')))) : undefined,
    );
    const { send } = await mountChat(chat);
    const one = await send('one');
    await until(() => posts(chat).length === 1 && chat.streams.length === 1, 'the first post');
    const two = await send('two');
    loseFirst();
    await until(() => one.getAttribute('data-state') === 'failed', 'the first refused');
    const three = await send('three');
    await settle();
    expect(posts(chat), 'nothing is posted while one written before it has not gone').toHaveLength(1);
    expect([two, three].map((bubble) => [statusOf(bubble), bubble.querySelector('button')])).toEqual([
      ['Not sent', null],
      ['Not sent', null],
    ]);
    if (after === 'row') chat.streams[0]!.push('message', row(1, 'visitor', 'one', one.getAttribute('data-client-id')), 1);
    else one.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(three) === 'Sent', 'the third sent');
    await send('four');
    await until(() => posts(chat).length === expected.length, 'the fourth posted');
    expect(posts(chat).map((c) => (c.body as { text: string }).text)).toEqual(expected);
  });

  it.each([
    { name: 'for the same user the chat is the window’s own and goes on', user: 'u-1', chats: ['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_1'], ended: 0, identified: ['u-1', 'u-1'] },
    {
      name: 'for another user it ends before their token is given to it, and the message goes to a new chat with their token',
      user: 'u-2',
      chats: ['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_2'],
      ended: 1,
      identified: ['u-1'],
    },
  ])('a chat whose answer to the page’s identity was lost, answered later as already identified: $name', async ({ user, chats, ended, identified }) => {
    let asked = 0;
    const chat = chatWith(SITE, (call) =>
      call.path !== 'session/identity' ? undefined : ++asked === 1 ? Promise.reject(new TypeError('Failed to fetch')) : problem(409, 'CHAT_IDENTITY_ALREADY_SET'),
    );
    const { element, send } = await mountChat(chat);
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    element.setAttribute('identity-token', siteToken('u-1'));
    await send('again');
    await until(() => posts(chat).length === 2, 'the second post');
    element.setAttribute('identity-token', siteToken(user));
    await send('third');
    await until(() => posts(chat).length === 3, 'the third post');
    expect(posts(chat).map((c) => c.headers.get('authorization'))).toEqual(chats);
    expect(deletes(chat)).toHaveLength(ended);
    expect(identityCalls(chat).map((c) => subOf((c.body as { identity_token: string }).identity_token))).toEqual(identified);
    expect(storedMarks()).toMatchObject({ verified: true, siteSub: user });
  });

  it.each([
    { name: 'with nobody signed in it ends, and the message goes to a new chat', user: null, chats: ['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_2'], ended: 1 },
    { name: 'with the same user it is theirs once the server answers that it already knows them', user: 'u-1', chats: ['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_1'], ended: 0 },
  ])('a chat this window opened whose answer to the page’s identity was lost is still taken as that user’s after a reload: $name', async ({ user, chats, ended }) => {
    let asked = 0;
    const chat = chatWith(SITE, (call) => {
      if (call.path.startsWith('messages?')) return answer(200, { messages: [] });
      if (call.path !== 'session/identity') return undefined;
      return ++asked === 1 ? Promise.reject(new TypeError('Failed to fetch')) : problem(409, 'CHAT_IDENTITY_ALREADY_SET');
    });
    const first = await mountChat(chat);
    await first.send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    first.element.setAttribute('identity-token', siteToken('u-1'));
    await first.send('again');
    await until(() => posts(chat).length === 2, 'the second post');
    const { send } = await mountChat(chat, { attributes: user === null ? {} : { 'identity-token': siteToken(user) } });
    await settle();
    await send('third');
    await until(() => posts(chat).length === 3, 'the third post');
    expect([posts(chat).map((c) => c.headers.get('authorization')), deletes(chat).length]).toEqual([chats, ended]);
  });

  it.each([
    { name: 'the page’s user goes on in it', sub: 'u-1', chat: 'Bearer afv_1', ended: 0 },
    { name: 'another user ends it', sub: 'u-2', chat: 'Bearer afv_2', ended: 1 },
  ])('a chat another page or tab gave its user’s identity since this one read its marks: $name', async ({ sub, chat: into, ended }) => {
    const chat = chatWith(SITE, (call) => {
      if (call.path !== 'session/identity') return undefined;
      localStorage.setItem(MARKS_KEY, JSON.stringify({ ...storedMarks(), verified: true, siteSub: sub }));
      return problem(409, 'CHAT_IDENTITY_ALREADY_SET');
    });
    const { element, send } = await mountChat(chat);
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    element.setAttribute('identity-token', siteToken('u-1'));
    const again = await send('again');
    await until(() => statusOf(again) === 'Sent', 'the second sent');
    expect([posts(chat)[1]!.headers.get('authorization'), deletes(chat).length]).toEqual([into, ended]);
  });

  it.each([
    { answer: 'confirmed', identity: () => new Response(null, { status: 204 }), next: 'b' },
    { answer: 'lost', identity: () => Promise.reject(new TypeError('Failed to fetch')), next: 'b' },
    { answer: 'confirmed, to the next person after a sign-out', identity: () => new Response(null, { status: 204 }), next: null },
  ])('a user who signs in, or out, while the chat is given the previous one’s identity gets a chat of their own, and the previous one’s words go nowhere: the answer $answer', async ({ identity, next }) => {
    let answerIdentity!: () => void;
    const identityAnswered = new Promise<void>((resolve) => (answerIdentity = resolve));
    const chat = chatWith(SITE, (call) => (call.path === 'session/identity' ? identityAnswered.then(identity) : undefined));
    // Deaf to the leave's abort, so the call is still on its way when the next chat opens.
    const heard = chat.fetch;
    chat.fetch = ((input, init) => heard(input, String(input).endsWith('/session/identity') ? { ...init, signal: undefined } : init)) as typeof fetch;
    const { element, send } = await mountChat(chat);
    await send('hello');
    await until(() => posts(chat).length === 1, 'the first post');
    element.setAttribute('identity-token', siteToken('a'));
    await send('from A');
    await until(() => identityCalls(chat).length === 1, 'the identity on its way');
    if (next) element.setAttribute('identity-token', siteToken(next));
    else element.removeAttribute('identity-token');
    const fromB = await send('from B');
    await until(() => statusOf(fromB) === 'Sent', 'B’s message sent');
    answerIdentity();
    await settle();
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_1', 'hello'],
      ['Bearer afv_2', 'from B'],
    ]);
    expect([deletes(chat).map((c) => c.headers.get('authorization')), chat.calls.filter((c) => c.path === 'sessions').map((c) => c.body)]).toEqual([
      ['Bearer afv_1'],
      [{}, next ? { identity_token: siteToken(next) } : {}],
    ]);
  });

  it.each([
    { name: 'another user', next: siteToken('b'), draft: '' },
    { name: 'nobody', next: null, draft: '' },
    { name: 'the same user with a new token', next: siteToken('a').replace(/[^.]+$/, 'bmV3'), draft: 'A note' },
  ])('what the page’s user typed and has not sent is cleared when the page names $name', async ({ next, draft }) => {
    const { element, root } = await mountChat(chatWith(SITE), { attributes: { 'identity-token': siteToken('a') } });
    input(root).value = 'A note';
    if (next === null) element.removeAttribute('identity-token');
    else element.setAttribute('identity-token', next);
    expect(input(root).value).toBe(draft);
  });

  it('a user who replaces another while the config cannot be read takes nothing the other wrote', async () => {
    let down = false;
    const chat = chatWith(SITE, (call) => (down && ['config', 'sessions'].includes(call.path) ? Promise.reject(new TypeError('Failed to fetch')) : undefined));
    const { element, root, send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    down = true;
    const bubble = await send('from A');
    await until(() => statusOf(bubble) === 'Not sent' && shown(root, 'notice') === 'Chat is unavailable right now.', 'the config unreadable', 2000);
    element.setAttribute('identity-token', siteToken('b'));
    expect(root.querySelectorAll("[part='message']")).toHaveLength(0);
  });

  it('a user who replaces another before the chat has recorded anyone takes nothing written before them into their chat', async () => {
    let open!: () => void;
    const opened = new Promise<void>((resolve) => (open = resolve));
    const chat = chatWith(SITE, (call) => (call.path === 'sessions' ? opened.then(() => answer(201, { token: 'afv_1', expires_at: '2026-11-23T00:00:00Z' })) : undefined));
    const { element, root, send } = await mountChat(chat);
    await send('hello');
    await until(() => chat.calls.some((c) => c.path === 'sessions'), 'the chat opening');
    element.setAttribute('identity-token', siteToken('a'));
    await send('from A');
    element.setAttribute('identity-token', siteToken('b'));
    const fromB = await send('from B');
    open();
    await until(() => statusOf(fromB) === 'Sent', 'B’s message sent');
    await settle();
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([['Bearer afv_1', 'from B']]);
    expect(identityCalls(chat).map((c) => subOf((c.body as { identity_token: string }).identity_token))).toEqual(['b']);
    expect([...root.querySelectorAll("[part='message']")].map((bubble) => bubble.textContent?.includes('from B'))).toEqual([true]);
  });

  it.each([
    { name: 'the stream logs it', end: 'row', chats: ['Bearer afv_1', 'Bearer afv_1'] },
    { name: 'the visitor leaves', end: 'leave', chats: ['Bearer afv_1', 'Bearer afv_2'] },
    { name: 'its deadline passes, and Try again sends it with the same id', end: 'deadline', chats: ['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_1'] },
  ])('a post that never answers holds the next message only until its wait ends: $name', async ({ end, chats }) => {
    const deadlines = spyDeadlines();
    const chat: Chat = fakeChat((call) => (call.path === 'messages' && posts(chat).length === 1 ? new Promise<Response>(() => undefined) : undefined));
    const { element, send } = await mountChat(chat);
    const one = await send('one');
    await until(() => posts(chat).length === 1 && chat.streams.length === 1, 'the post that hangs');
    if (end === 'leave') element.endChat();
    const two = await send('two');
    await settle();
    if (end !== 'leave') expect(posts(chat), 'the next waits while the post may still be answered').toHaveLength(1);
    if (end === 'row') chat.streams[0]!.push('message', row(1, 'visitor', 'one', one.getAttribute('data-client-id')), 1);
    if (end === 'deadline') {
      deadlines.at(-1)!();
      await until(() => one.getAttribute('data-state') === 'failed', 'Not sent');
      expect([statusOf(two), two.querySelector('button')]).toEqual(['Not sent', null]);
      one.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    }
    await until(() => statusOf(two) === 'Sent', 'the next sent');
    expect(posts(chat).map((c) => c.headers.get('authorization'))).toEqual(chats);
    expect(posts(chat)[0]!.signal?.aborted, 'the request is aborted, not left open').toBe(true);
    if (end === 'deadline') expect(posts(chat).map((c) => (c.body as { client_message_id: string }).client_message_id).slice(0, 2)).toEqual([one.getAttribute('data-client-id'), one.getAttribute('data-client-id')]);
  });

  it.each([
    { name: 'a chat that opens', path: 'sessions', end: 'deadline', request: 'aborted', posts: [['Bearer afv_1', 'one']], deletes: [] },
    { name: 'a chat that opens', path: 'sessions', end: 'deadline', request: 'deaf to the abort', posts: [['Bearer afv_1', 'one']], deletes: ['Bearer afv_late'] },
    { name: 'a chat that opens', path: 'sessions', end: 'leave', request: 'aborted', posts: [['Bearer afv_1', 'two']], deletes: [] },
    {
      name: 'the page’s identity',
      path: 'session/identity',
      end: 'deadline',
      request: 'aborted',
      posts: [
        ['Bearer afv_1', 'hello'],
        ['Bearer afv_1', 'one'],
      ],
      deletes: [],
    },
    {
      name: 'the page’s identity',
      path: 'session/identity',
      end: 'deadline',
      request: 'deaf to the abort',
      posts: [
        ['Bearer afv_1', 'hello'],
        ['Bearer afv_1', 'one'],
      ],
      deletes: [],
    },
    {
      name: 'the page’s identity',
      path: 'session/identity',
      end: 'leave',
      request: 'aborted',
      posts: [
        ['Bearer afv_1', 'hello'],
        ['Bearer afv_2', 'two'],
      ],
      deletes: ['Bearer afv_1'],
    },
  ])('$name with no answer holds the message only until its wait ends: $end, the request $request', async ({ path, end, request, ...expected }) => {
    const deadlines = spyDeadlines();
    let land!: (response: Response) => void;
    const asked = () => chat.calls.filter((c) => c.path === path);
    const chat = chatWith(SITE, (call) => (call.path === path && asked().length === 1 ? new Promise<Response>((resolve) => (land = resolve)) : undefined));
    const heard = chat.fetch;
    if (request !== 'aborted') chat.fetch = ((input, init) => heard(input, String(input).endsWith(`/${path}`) ? { ...init, signal: undefined } : init)) as typeof fetch;
    const { element, send } = await mountChat(chat);
    if (path === 'session/identity') {
      await send('hello');
      await until(() => posts(chat).length === 1, 'the first post');
      element.setAttribute('identity-token', siteToken('a'));
    }
    const one = await send('one');
    await until(() => asked().length === 1, 'the request on its way');
    await settle();
    expect([one.getAttribute('data-state'), one.querySelector('button')], 'waiting for the answer').toEqual(['sending', null]);
    let last = one;
    if (end === 'leave') {
      element.endChat();
      last = await send('two');
    } else deadlines.at(-1)!();
    if (path === 'sessions' && end === 'deadline') {
      await until(() => one.getAttribute('data-state') === 'failed', 'Not sent');
      one.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    }
    await until(() => statusOf(last) === 'Sent', 'sent');
    if (request === 'aborted') expect(asked()[0]!.signal?.aborted, 'the request is aborted, not left open').toBe(true);
    else land(path === 'sessions' ? answer(201, { token: 'afv_late', expires_at: '2026-11-23T00:00:00Z' }) : new Response(null, { status: 204 }));
    await settle();
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual(expected.posts);
    expect(deletes(chat).map((c) => c.headers.get('authorization'))).toEqual(expected.deletes);
  });

  it.each([
    { request: 'a chat that opens', path: 'sessions', notice: 'Too many chats were started from this network. Try again later.' },
    { request: 'a post', path: 'messages', notice: 'Too many messages. Wait a moment, then try again.' },
  ])('$request whose deadline passes while it waits out a 429 reads as that 429, not as an answer lost', async ({ path, notice }) => {
    const deadlines = spyDeadlines();
    const chat = fakeChat((call) => (call.path === path ? problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': '10' }) : undefined));
    const { root, send } = await mountChat(chat);
    const bubble = await send('hello');
    await until(() => chat.calls.some((c) => c.path === path), 'the 429');
    await settle();
    deadlines.at(-1)!();
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    await settle();
    const count = (name: string) => chat.calls.filter((c) => c.path === name).length;
    expect([shown(root, 'notice'), count(path), count('config')], 'no second try, and no check that the API is up').toEqual([notice, 1, 1]);
  });

  it.each([
    { answer: 'lost on the way', first: () => Promise.reject(new TypeError('Failed to fetch')) },
    { answer: 'never given, by a request deaf to the abort', first: () => new Promise<Response>(() => undefined) },
  ])('an identity answer $answer on a chat this window did not open stops the queue until Try again, and nothing goes into it once another holds it', async ({ answer: lost, first }) => {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: false }));
    const deadlines = spyDeadlines();
    let asked = 0;
    const chat = chatWith(SITE, (call) => (call.path !== 'session/identity' ? undefined : ++asked === 1 ? first() : problem(409, 'CHAT_IDENTITY_ALREADY_SET')));
    const heard = chat.fetch;
    chat.fetch = ((input, init) => heard(input, String(input).endsWith('/session/identity') ? { ...init, signal: undefined } : init)) as typeof fetch;
    const { send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    const bubble = await send('hello');
    if (lost.startsWith('never')) {
      await until(() => asked === 1, 'the identity on its way');
      await settle();
      deadlines.at(-1)!();
    }
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    expect([posts(chat).length, bubble.querySelector('button')?.textContent]).toEqual([0, 'Try again']);
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(bubble) === 'Sent', 'sent to a chat of the user’s own');
    expect([posts(chat).map((c) => c.headers.get('authorization')), deletes(chat).map((c) => c.headers.get('authorization'))]).toEqual([['Bearer afv_1'], ['Bearer afv_9']]);
  });

  it.each([
    { name: 'only Unicode white space, some of which trim() keeps', typed: ' \u0085\u3000 ', posted: [] },
    { name: 'lone surrogates, which JSON cannot carry', typed: 'a\uD800b\uDC00', posted: ['a\uFFFDb\uFFFD'] },
    { name: 'a surrogate pair', typed: 'ok \uD83D\uDE00', posted: ['ok \uD83D\uDE00'] },
  ])('a text is sent as the server reads it: $name', async ({ typed, posted }) => {
    const chat = fakeChat(() => undefined);
    const { root } = await mountChat(chat);
    input(root).value = typed;
    root.querySelector("[part='composer']")!.dispatchEvent(new Event('submit', { cancelable: true }));
    await until(() => posts(chat).length === posted.length, 'the post');
    await settle();
    expect(posts(chat).map((c) => (c.body as { text: string }).text)).toEqual(posted);
  });

  it.each([400, 413, 422])('a post refused for its body (%i) is Not sent with nothing to try, and holds up none written after it', async (status) => {
    const chat: Chat = fakeChat((call) => {
      if (call.path !== 'messages') return undefined;
      return [problem(429, 'CHAT_RATE_LIMITED'), problem(status, 'VALIDATION_ERROR')][posts(chat).length - 1];
    });
    const { send } = await mountChat(chat);
    const one = await send('one');
    await until(() => one.getAttribute('data-state') === 'failed', 'Not sent');
    // Written behind it, so only the queue going on after the refusal posts it.
    const two = await send('two');
    one.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(two) === 'Sent', 'the one written behind it sent');
    const three = await send('three');
    await until(() => statusOf(three) === 'Sent', 'the one written after sent');
    expect([statusOf(one), one.querySelector('button'), one.getAttribute('data-state')]).toEqual(['Not sent', null, 'refused']);
    expect(posts(chat).map((c) => (c.body as { text: string }).text)).toEqual(['one', 'one', 'two', 'three']);
  });

  it('a post answered 429 with the longest wait the transport takes is posted after it, before its deadline ends the wait', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
    onTestFinished(() => void vi.useRealTimers());
    const chat: Chat = fakeChat((call) => (call.path === 'messages' && posts(chat).length === 1 ? problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': '30' }) : undefined));
    const { send } = await mountChat(chat);
    const bubble = await send('hello');
    await until(() => posts(chat).length === 1, 'the 429');
    await vi.advanceTimersByTimeAsync(30_000);
    await until(() => statusOf(bubble) === 'Sent', 'sent after the wait');
    expect(posts(chat)).toHaveLength(2);
  });

  it('Try again sends a message as its writer’s, so one written before a sign-in, whose post may be in the chat a leave ends, is not carried into the user’s new chat', async () => {
    const chat: Chat = chatWith(SITE, (call) => {
      if (call.path === 'messages' && posts(chat).length === 1) return Promise.reject(new TypeError('Failed to fetch'));
      return call.path === 'session/identity' ? problem(409, 'CHAT_IDENTITY_ALREADY_SET') : undefined;
    });
    const { element, send } = await mountChat(chat);
    const one = await send('one');
    await until(() => one.getAttribute('data-state') === 'failed', 'Not sent');
    element.setAttribute('identity-token', siteToken('u-1'));
    const two = await send('two');
    one.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(two) === 'Sent', 'the user’s message sent');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_1', 'one'],
      ['Bearer afv_2', 'two'],
    ]);
  });

  it.each([
    { name: 'asked for verification, and confirmed with the page’s identity', refusal: () => problem(409, 'CHAT_VERIFICATION_REQUIRED'), identity: 204, calls: [2, 1, 1] },
    { name: 'asked for verification, with the identity already set, so the chat is ended', refusal: () => problem(409, 'CHAT_VERIFICATION_REQUIRED'), identity: 409, calls: [2, 1, 2] },
    { name: 'the thread closed, so a new chat is started', refusal: () => problem(409, 'MESSAGE_THREAD_CLOSED'), identity: 204, calls: [2, 0, 2] },
    { name: 'the session unknown, so a new chat is started', refusal: () => problem(401, 'CHAT_SESSION_INVALID'), identity: 204, calls: [2, 0, 2] },
  ])('a post the server keeps refusing is answered once, then the message is Not sent until Try again: $name', async ({ refusal, identity, calls }) => {
    const chat = chatWith(SITE, (call) => {
      if (call.path === 'messages' && posts(chat).length <= 3) return refusal();
      if (call.path === 'session/identity') return identity === 204 ? new Response(null, { status: 204 }) : problem(409, 'CHAT_IDENTITY_ALREADY_SET');
      return undefined;
    });
    const sessions = () => chat.calls.filter((c) => c.path === 'sessions').length;
    const { send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    const bubble = await send('hello');
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    await settle();
    expect([posts(chat).length, identityCalls(chat).length, sessions()]).toEqual(calls);
    expect([statusOf(bubble), bubble.querySelector('button')?.textContent]).toEqual(['Not sent', 'Try again']);
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(bubble) === 'Sent', 'sent after Try again');
    expect(new Set(posts(chat).map((c) => (c.body as { client_message_id: string }).client_message_id)).size).toBe(1);
  });

  it('End chat stops the post on its way and leaves what waits Not sent, and Try again sends it all into a new chat at once', async () => {
    const chat: Chat = fakeChat((call) => (call.path === 'messages' && posts(chat).length === 2 ? new Promise<Response>(() => undefined) : undefined));
    const { root, send } = await mountChat(chat);
    const zero = await send('m0');
    await until(() => statusOf(zero) === 'Sent', 'the first sent');
    const queued = [await send('m1'), await send('m2'), await send('m3')];
    await until(() => posts(chat).length === 2, 'the second on its way');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    await settle();
    expect(queued.map((bubble) => [statusOf(bubble), bubble.querySelector('button')?.textContent])).toEqual(Array(3).fill(['Not sent', 'Try again']));
    expect([posts(chat).at(-1)!.signal?.aborted, posts(chat).length], 'nothing goes by itself').toEqual([true, 2]);
    queued[0]!.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => queued.every((bubble) => statusOf(bubble) === 'Sent'), 'all sent');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_1', 'm0'],
      ['Bearer afv_1', 'm1'],
      ['Bearer afv_2', 'm1'],
      ['Bearer afv_2', 'm2'],
      ['Bearer afv_2', 'm3'],
    ]);
  });

  it('a message carried into a new chat once is Not sent when that chat ends too', async () => {
    let answerFirst!: () => void;
    const firstAnswered = new Promise<void>((resolve) => (answerFirst = resolve));
    const chat = chatWith(SITE, (call) => {
      if (call.path === 'session/identity') return problem(409, 'CHAT_IDENTITY_ALREADY_SET');
      if (call.path !== 'messages') return undefined;
      const id = (call.body as { client_message_id: string }).client_message_id;
      const refused = () => problem(409, 'CHAT_VERIFICATION_REQUIRED');
      if (posts(chat).length === 1) return firstAnswered.then(refused);
      return posts(chat).filter((c) => (c.body as { client_message_id: string }).client_message_id === id).length === 1 ? refused() : undefined;
    });
    const { send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    const one = await send('one');
    await until(() => posts(chat).length === 1, 'the first post');
    const two = await send('two');
    answerFirst();
    await until(() => two.getAttribute('data-state') === 'failed', 'the second Not sent');
    await settle();
    expect([statusOf(one), statusOf(two), two.querySelector('button')?.textContent]).toEqual(['Sent', 'Not sent', 'Try again']);
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([
      ['Bearer afv_1', 'one'],
      ['Bearer afv_2', 'one'],
      ['Bearer afv_2', 'two'],
    ]);
  });

  it('a chat that fails to open after the visitor left fails nothing written since', async () => {
    let failOpen!: () => void;
    const chat = fakeChat((call) =>
      call.path === 'sessions' && chat.calls.filter((c) => c.path === 'sessions').length === 1
        ? new Promise<Response>((_, reject) => (failOpen = () => reject(new TypeError('Failed to fetch'))))
        : undefined,
    );
    const { element, send } = await mountChat(chat);
    await send('one');
    await until(() => chat.calls.some((c) => c.path === 'sessions'), 'the chat opening');
    element.endChat();
    const two = await send('two');
    await until(() => statusOf(two) === 'Sent', 'the message after the leave sent');
    failOpen();
    await settle();
    expect([statusOf(two), posts(chat).map((c) => (c.body as { text: string }).text)]).toEqual(['Sent', ['two']]);
  });

  it('posts each message once, one at a time, in the order written, however presses, answers, rows, retries, sign-ins, config reads and a leave interleave', async () => {
    const seen = new Set<QueueEvent>();
    const deadlines = new Map<unknown, () => void>();
    const [set, clear] = [globalThis.setTimeout, globalThis.clearTimeout];
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((handler: () => void, ms?: number) => {
      const timer = set(handler, ms);
      if (ms === ANSWER_DEADLINE_MS) deadlines.set(timer, handler);
      return timer;
    }) as typeof setTimeout);
    vi.spyOn(globalThis, 'clearTimeout').mockImplementation((timer) => {
      deadlines.delete(timer);
      clear(timer);
    });
    for (let seed = 1; seed <= 500; seed++) {
      expect(await interleave(seed, seen, deadlines), `seed ${seed}`).toEqual([]);
      deadlines.clear();
      localStorage.clear();
    }
    expect([...seen].sort(), 'every kind of event happened in some run').toEqual([...QUEUE_EVENTS].sort());
  }, 120_000);
});

describe('a stored chat that is another person’s by now', () => {
  const KEY = `agentflow-chat:${PUBLIC_KEY}`;
  const NEXT = { token: 'afv_next', marks: JSON.stringify({ resentIds: [], hasEmail: true, verified: true }) };
  const nextPerson = () => {
    localStorage.setItem(KEY, NEXT.token);
    localStorage.setItem(`${KEY}:marks`, NEXT.marks);
  };
  const stored = () => ({ token: localStorage.getItem(KEY), marks: localStorage.getItem(`${KEY}:marks`) });
  const opened = (chat: Chat) => chat.calls.filter((c) => c.path === 'sessions').length;
  const waiting = (path: string, late: () => Response) => {
    let release!: () => void;
    const held = new Promise<Response>((resolve) => (release = () => resolve(late())));
    let asked = false;
    const chat = chatWith({ ...SITE, files: WITH_FILES.files }, (call) => {
      if (asked || call.path.split('?')[0] !== path) return undefined;
      asked = true;
      return held;
    });
    return { chat, release, asked: () => asked };
  };
  const closed = () => problem(409, 'MESSAGE_THREAD_CLOSED');

  it.each<{ name: string; path?: string; late?: () => Response; removed?: boolean; next?: boolean; ends?: boolean; file?: boolean; lost?: string[] }>([
    { name: 'the window removed and no chat stored yet', removed: true, next: false },
    { name: 'the window still in the page, the post refused' },
    { name: 'the window still in the page, told the chat is closed before the post is taken', ends: true, late: () => answer(200, { position: 1 }), lost: ['two'] },
    { name: 'the window still in the page, told so before the post is refused as unverified', ends: true, late: () => problem(409, 'CHAT_VERIFICATION_REQUIRED') },
    { name: 'the page’s identity refused for the closed chat', path: 'session/identity' },
    { name: 'a file refused, with a text behind it', path: 'messages/file', file: true, lost: ['two'] },
    { name: 'a file still going up when the chat closes, with a text behind it', path: 'messages/file', file: true, ends: true, lost: ['two'] },
  ])('texts that waited for the ended chat open no new one, and go when the visitor sends again: $name', async ({ path = 'messages', late = closed, removed = false, next = true, ends = false, file = false, lost = ['one', 'two'] }) => {
    const { chat, release, asked } = waiting(path, late);
    const { element, root, send } = await mountChat(chat);
    if (path === 'session/identity') {
      const first = await send('zero');
      await until(() => statusOf(first) === 'Sent', 'a chat open with no identity');
      element.setAttribute('identity-token', siteToken('a'));
    }
    if (file) {
      const paste = Object.assign(new Event('paste', { bubbles: true, cancelable: true }), { clipboardData: { files: [pdf()], types: ['Files'] } });
      input(root).dispatchEvent(paste);
      await until(() => root.querySelector("[part='tray']")?.getAttribute('data-state') === 'ready', 'the file waiting');
    }
    await send('one');
    await until(asked, 'the request on its way');
    await send('two');
    if (removed) element.remove();
    localStorage.clear();
    if (next) nextPerson();
    if (ends) {
      chat.streams.at(-1)!.push('closed', { reason: 'thread_closed' });
      await until(() => shown(root, 'notice') !== null, 'the chat ended');
    }
    release();
    const unsent = () => [...root.querySelectorAll<HTMLElement>("[part='message']")].filter((bubble) => statusOf(bubble) === 'Not sent');
    await until(() => unsent().length === lost.length, 'the texts Not sent');
    await settle();
    expect(unsent().map((bubble) => bubble.querySelector("[part='text']")!.textContent)).toEqual(lost);
    expect([opened(chat), stored()]).toEqual([1, next ? NEXT : { token: null, marks: null }]);

    if (removed) document.body.append(element);
    unsent()[0]!.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    const inNewChat = () => texts(chat).filter((c) => c.headers.get('authorization') === 'Bearer afv_2');
    await until(() => unsent().length === 0 && inNewChat().length === lost.length, 'sent again');
    expect(inNewChat().map((c) => (c.body as { text: string }).text)).toEqual(lost);
  });

  it('a chat another tab ended, with none stored since, gives its texts to a new one by itself', async () => {
    const { chat, release, asked } = waiting('messages', closed);
    const { send } = await mountChat(chat);
    const bubbles = [await send('one'), await send('two')];
    await until(asked, 'the post on its way');
    localStorage.clear();
    release();
    await until(() => bubbles.every((bubble) => statusOf(bubble) === 'Sent'), 'both sent');
    expect([opened(chat), stored().token]).toEqual([2, 'afv_2']);
  });

  it.each([
    { name: 'takes the place of the stored one', removed: false, kept: 'afv_2' },
    { name: 'is not stored over another once the window is gone', removed: true, kept: NEXT.token },
  ])('a text typed after the chat ended goes by itself, and its chat $name', async ({ removed, kept }) => {
    const { chat, release, asked } = waiting('messages', () => answer(200, { position: 1 }));
    const { element, root, send } = await mountChat(chat);
    await send('one');
    await until(asked, 'the post on its way');
    nextPerson();
    chat.streams.at(-1)!.push('closed', { reason: 'thread_closed' });
    await until(() => shown(root, 'notice') !== null, 'the chat ended');
    const typed = await send('two');
    if (removed) element.remove();
    release();
    await until(() => statusOf(typed) === 'Sent', 'the new text sent');
    expect(stored().token).toBe(kept);
  });

  it.each([
    { name: 'the window gone, the next person’s stored meanwhile', removed: true, next: true, kept: NEXT.token },
    { name: 'the window gone, none stored', removed: true, next: false, kept: 'afv_late' },
    { name: 'the window in the page, its first chat, the next person’s stored meanwhile', removed: false, next: true, kept: NEXT.token },
    { name: 'the window in the page, a chat after one that ended, the next person’s stored meanwhile', removed: false, next: true, ended: true, kept: NEXT.token },
  ])('a chat takes its text, and is stored only if no other was while it opened: $name', async ({ removed, next, ended = false, kept }) => {
    let open!: () => void;
    const late = new Promise<Response>((resolve) => (open = () => resolve(answer(201, { token: 'afv_late', expires_at: '2026-12-30T00:00:00Z' }))));
    const chat: Chat = chatWith(SITE, (call) => {
      if (call.path === 'sessions' && opened(chat) === (ended ? 2 : 1)) return late;
      return ended && call.path === 'messages' && texts(chat).length === 1 ? closed() : undefined;
    });
    const { element, send } = await mountChat(chat);
    const bubble = await send('one');
    await until(() => opened(chat) === (ended ? 2 : 1), 'the chat opening');
    if (removed) element.remove();
    if (next) nextPerson();
    open();
    await until(() => statusOf(bubble) === 'Sent', 'the text sent');
    expect(texts(chat).at(-1)!.headers.get('authorization')).toBe('Bearer afv_late');
    expect(stored().token).toBe(kept);
    expect(stored().marks === NEXT.marks).toBe(next);
  });

  describe.each<{ name: string; still?: boolean; again?: 'retry' | 'confirm-send'; more?: boolean; kept: string }>([
    { name: 'a view change, the first window gone', kept: 'afv_second' },
    { name: 'a chat after one that ended, in a window still in the page', still: true, kept: 'afv_second' },
    { name: 'a text tried again last in the first window', still: true, again: 'retry', kept: 'afv_first' },
    { name: 'a text confirmed last in the first window', still: true, again: 'confirm-send', kept: 'afv_first' },
    { name: 'a second text written last in the first window', still: true, more: true, kept: 'afv_first' },
  ])('two chats opened at once: $name', ({ still = false, again, more = false, kept }) => {
    it.each([{ order: ['first', 'second'] }, { order: ['second', 'first'] }])('the one written to last is stored, answered $order', async ({ order }) => {
      let now = Date.now();
      vi.spyOn(Date, 'now').mockImplementation(() => now);
      const windows = ['first', 'second'].map((name) => {
        let open!: () => void;
        const late = new Promise<Response>((resolve) => (open = () => resolve(answer(201, { token: `afv_${name}`, expires_at: '2026-12-30T00:00:00Z' }))));
        const ended = name === 'first' && still;
        const chat: Chat = chatWith(ended && again === 'confirm-send' ? VERIFY_FIRST : CHAT_CONFIG, (call) => {
          if (call.path === 'sessions' && opened(chat) === (ended ? 2 : 1)) return late;
          if (!ended || call.path !== 'messages' || texts(chat).length > 1) return undefined;
          return again ? never() : closed();
        });
        return { name, chat, open, opening: () => opened(chat) === (ended ? 2 : 1) };
      });
      const [first, second] = [windows[0]!, windows[1]!];
      const old = await mountChat(first.chat);
      const one = await old.send('one');
      const asks = () => sheetOf(old.root).hidden === false;
      await until(() => (again === 'confirm-send' ? asks() : again ? texts(first.chat).length === 1 : first.opening()), 'the first text on its way');
      if (again) old.root.querySelector<HTMLButtonElement>("[part='end']")!.click();
      if (!still) old.element.remove();
      const next = await mountChat(second.chat, { alongside: true });
      now += 1_000;
      const two = await next.send('two');
      now += 1_000;
      if (again) one.querySelector<HTMLButtonElement>(`[part='${again}']`)!.click();
      if (more) await old.send('more');
      await until(() => first.opening() && second.opening(), 'both opening');
      for (const name of order) {
        windows.find((w) => w.name === name)!.open();
        const taken = name === 'first' && again === 'confirm-send' ? asks : () => statusOf(name === 'first' ? one : two) === 'Sent';
        await until(taken, `the ${name} chat open`);
      }
      expect(stored().token).toBe(kept);
    });
  });

  it('a stored chat the server no longer knows gives its text to no new one once another is stored', async () => {
    localStorage.setItem(KEY, 'afv_gone');
    let release!: () => void;
    const answered = new Promise<void>((resolve) => (release = resolve));
    const chat = fakeChat((call) => (call.headers.get('authorization') === 'Bearer afv_gone' ? answered.then(() => problem(401, 'CHAT_SESSION_INVALID')) : undefined));
    const { root, send } = await mountChat(chat);
    const bubble = await send('one');
    await until(() => texts(chat).length === 1, 'the log asked for and the post on its way');
    nextPerson();
    release();
    await until(() => statusOf(bubble) === 'Not sent', 'the text Not sent');
    await settle();
    expect([opened(chat), stored(), shown(root, 'notice')]).toEqual([0, NEXT, 'This chat has ended. Write again to start a new one.']);
  });

  it('an ended window does not take the next person’s chat for its own when it is opened', async () => {
    const chat = chatWith(SITE);
    const { root, send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    const bubble = await send('one');
    await until(() => statusOf(bubble) === 'Sent', 'the chat open');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    root.querySelector<HTMLElement>("[part='close']")!.click();
    nextPerson();
    const marks = JSON.stringify({ ...JSON.parse(NEXT.marks), siteSub: 'b' });
    localStorage.setItem(`${KEY}:marks`, marks);
    window.dispatchEvent(new StorageEvent('storage', { key: `${KEY}:marks`, newValue: marks, storageArea: localStorage }));
    root.querySelector<HTMLElement>("[part='launcher']")!.click();
    expect(stored()).toEqual({ token: NEXT.token, marks });
  });

  it.each<{ name: string; leave(element: ChatElement, root: ShadowRoot, chat: Chat): void; kept: typeof NEXT | { token: null; marks: null } }>([
    { name: 'endChat()', leave: (element) => element.endChat(), kept: { token: null, marks: null } },
    { name: 'another user on the page', leave: (element) => element.setAttribute('identity-token', siteToken('b')), kept: { token: null, marks: null } },
    { name: 'End chat', leave: (_, root) => root.querySelector<HTMLButtonElement>("[part='end']")!.click(), kept: NEXT },
    { name: 'the stream', leave: (_element, _root, chat) => chat.streams.at(-1)!.push('closed', { reason: 'thread_closed' }), kept: NEXT },
  ])('ending the window’s chat leaves the stored one unless the person is leaving: $name', async ({ leave, kept }) => {
    const chat = chatWith(SITE);
    const { element, root, send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('a') } });
    const bubble = await send('one');
    await until(() => statusOf(bubble) === 'Sent' && chat.streams.length > 0, 'the chat open');
    nextPerson();
    leave(element, root, chat);
    await until(() => root.querySelector<HTMLElement>("[part='end']")!.hidden === true, 'the chat ended');
    expect(stored()).toEqual(kept);
  });
});

type SignInStep = (element: ChatElement, open: () => void, root: ShadowRoot) => Promise<void>;

describe('the site’s signed-in user', () => {
  const history = [row(1, 'visitor', 'Where is my order?', 'first-1'), row(2, 'agent', 'It shipped.')];

  async function signedIn() {
    localStorage.setItem(TOKEN_KEY, 'afv_9');
    localStorage.setItem(MARKS_KEY, JSON.stringify({ resentIds: [], hasEmail: false, verified: true, siteSub: 'u-1' }));
    const chat = fakeChat((call) => (call.path.startsWith('messages?') ? answer(200, { messages: history }) : undefined));
    const mounted = await mountChat(chat, { open: false });
    await settle();
    const open = () => mounted.root.querySelector<HTMLButtonElement>("[part='launcher']")!.click();
    return { chat, ...mounted, open };
  }

  it.each<{ name: string; ended: boolean; run: SignInStep }>([
    {
      name: 'set after load to the same user keeps the chat',
      ended: false,
      async run(element, open) {
        element.setAttribute('identity-token', siteToken('u-1'));
        open();
      },
    },
    {
      name: 'changed to another user ends the chat',
      ended: true,
      async run(element, open) {
        element.setAttribute('identity-token', siteToken('u-2'));
        open();
      },
    },
    {
      name: 'removed ends the chat',
      ended: true,
      async run(element, open, root) {
        element.setAttribute('identity-token', siteToken('u-1'));
        open();
        await until(() => drawn(root).length === 2, 'the restored log');
        element.removeAttribute('identity-token');
      },
    },
    { name: 'still absent when the panel opens ends the chat', ended: true, run: async (_element, open) => open() },
  ])('the identity token $name', async ({ ended, run }) => {
    const { chat, element, root, open, send } = await signedIn();
    expect(deletes(chat), 'absent while the page loads ends nothing').toHaveLength(0);
    input(root).value = 'my card ends 4242';
    await run(element, open, root);
    await settle();
    if (!ended) {
      expect(drawn(root)).toEqual([VISITOR, 'agent: It shipped.']);
      expect(deletes(chat)).toHaveLength(0);
      expect(input(root).value).toBe('my card ends 4242');
      return;
    }
    expect(deletes(chat).map((c) => c.headers.get('authorization'))).toEqual(['Bearer afv_9']);
    expect([localStorage.getItem(TOKEN_KEY), localStorage.getItem(MARKS_KEY)]).toEqual([null, null]);
    expect(drawn(root)).toEqual([]);
    expect(input(root).value, 'the draft goes with the chat').toBe('');
    await send('hello');
    await until(() => posts(chat).length === 1, 'the post in a new chat');
    expect(posts(chat)[0]!.headers.get('authorization')).toBe('Bearer afv_1');
  });

  it.each([
    { name: 'an open chat and its log', setup: 'log' },
    { name: 'a held message, which the next signed-in user can no longer send', setup: 'held' },
    { name: 'a stored chat the panel never opened', setup: 'stored' },
  ])('endChat() ends and clears $name', async ({ setup }) => {
    if (setup !== 'held') localStorage.setItem(TOKEN_KEY, 'afv_9');
    const log = [row(1, 'visitor', 'my address is 1 Main St', 'c-1'), row(2, 'agent', 'Thanks')];
    const chat = chatWith(setup === 'held' ? SITE_FIRST : CHAT_CONFIG, (call) => (call.path.startsWith('messages?') ? answer(200, { messages: log }) : undefined));
    const { element, root, send } = await mountChat(chat, { open: setup !== 'stored' });
    if (setup === 'log') await until(() => drawn(root).length === 2, 'the restored log');
    if (setup === 'held') {
      await send('my private note');
      await until(() => !sheetOf(root).hidden, 'the form');
      root.querySelector<HTMLButtonElement>("[part='later']")!.click();
    }
    input(root).value = 'my card ends 4242';
    element.endChat();
    await until(() => deletes(chat).length === 1, 'the chat ended');
    expect(deletes(chat)[0]!.headers.get('authorization')).toBe(setup === 'held' ? 'Bearer afv_1' : 'Bearer afv_9');
    expect([localStorage.getItem(TOKEN_KEY), localStorage.getItem(MARKS_KEY)]).toEqual([null, null]);
    expect(drawn(root)).toEqual([]);
    expect(input(root).value, 'the draft').toBe('');
    expect(shown(root, 'notice')).toBeNull();
    if (setup !== 'held') return;
    element.setAttribute('identity-token', siteToken('next-user'));
    await settle();
    expect(posts(chat)).toHaveLength(0);
  });

  it.each([
    { name: 'and posts nothing into it', after: null },
    { name: 'and what the next person writes meanwhile goes into a chat of their own', after: 'then the next person' },
  ])('a sign-out while the chat opens with the user’s token ends the chat it opened, $name', async ({ after }) => {
    let open!: () => void;
    const opened = new Promise<void>((resolve) => (open = resolve));
    const session = (token: string) => answer(201, { token, expires_at: '2026-11-23T00:00:00Z' });
    const chat: Chat = chatWith(SITE, (call) => {
      if (call.path !== 'sessions') return undefined;
      return chat.calls.filter((c) => c.path === 'sessions').length === 1 ? opened.then(() => session('afv_A')) : session('afv_B');
    });
    // Deaf to the sign-out's abort, as a request already on its way may be, so the chat it opens lands after it.
    const heard = chat.fetch;
    chat.fetch = ((input, init) => heard(input, String(input).endsWith('/sessions') ? { ...init, signal: undefined } : init)) as typeof fetch;
    const { element, root, send } = await mountChat(chat, { attributes: { 'identity-token': siteToken('A') } });
    await send('first, as A');
    element.removeAttribute('identity-token');
    const next = after === null ? null : await send(after);
    open();
    await until(() => deletes(chat).length === 1 && (next === null || statusOf(next) === 'Sent'), 'the chat ended');
    await settle();
    expect(deletes(chat)[0]!.headers.get('authorization')).toBe('Bearer afv_A');
    expect(posts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual(after === null ? [] : [['Bearer afv_B', after]]);
    expect(drawn(root)).toEqual(after === null ? [] : [`visitor: ${after}`]);
    expect(localStorage.getItem(TOKEN_KEY)).toBe(after === null ? null : 'afv_B');
  });

  it('storage="session" takes no marks another tab writes under the same key in localStorage', async () => {
    const chat = chatWith(SITE_FIRST);
    const { root, send } = await mountChat(chat, { attributes: { storage: 'session', 'identity-token': siteToken('u-1') } });
    await send('hello');
    await until(() => posts(chat).length === 1, 'the chat open and verified');
    chat.streams[0]!.push('verify.requested', { methods: ['email_code'], requested_at: '2026-11-23T00:00:00Z' });
    await until(() => !sheetOf(root).hidden, 'the form a tool asked for');
    // Read as this chat's, a marks write would close the form, since its own marks say verified.
    window.dispatchEvent(new StorageEvent('storage', { key: MARKS_KEY, newValue: sessionStorage.getItem(MARKS_KEY), storageArea: localStorage }));
    await settle();
    expect(sheetOf(root).hidden).toBe(false);
  });

  it('storage="session" keeps the token and its marks in sessionStorage', async () => {
    const chat = fakeChat();
    const { send } = await mountChat(chat, { attributes: { storage: 'session' } });
    await send('hello');
    await until(() => posts(chat).length === 1, 'the post');
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('afv_1');
    expect(sessionStorage.getItem(MARKS_KEY)).not.toBeNull();
    expect(localStorage.length).toBe(0);
  });
});
