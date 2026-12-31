import { afterEach, describe, expect, it, vi } from 'vitest';
import '../src/chat/index.js';
import { EMPTY_CONVERSATION, reduce } from '../src/chat/conversation.js';
import type { LoggedMessage } from '../src/chat/transport.js';
import {
  CHAT_CONFIG,
  PUBLIC_KEY,
  answer,
  chatWith,
  confirmByEmail,
  fakeChat,
  fakePictures,
  input,
  isUpload,
  mountChat,
  mountFiles,
  never,
  photo,
  problem,
  row,
  settle,
  sheetOf,
  shown,
  statusOf,
  texts,
  until,
  type Chat,
  type Route,
} from './chat-support.js';

const decode = fakePictures();

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

const QUESTION = 'q-1';
const ASKED: LoggedMessage = {
  ...row(2, 'agent', 'Where do you want to collect it?'),
  choices: { message_id: QUESTION, options: [{ key: 'hn', label: 'Hà Nội' }, { key: 'dn', label: 'Đà Nẵng' }] },
};
const chose = (position: number, key: string, label: string, clientId: string): LoggedMessage => ({ ...row(position, 'visitor', label, clientId), choice: { message_id: QUESTION, key } });

const group = (root: ShadowRoot) => root.querySelector<HTMLElement>("[part='choices']");
const buttons = (root: ShadowRoot) => [...root.querySelectorAll<HTMLButtonElement>("[part='choice']")];
const pick = (root: ShadowRoot, label: string) => buttons(root).find((button) => button.textContent === label)!;
const looks = (root: ShadowRoot) =>
  buttons(root).map((b) => [b.textContent, b.getAttribute('aria-disabled') === 'true' ? 'off' : 'on', ...(b.getAttribute('aria-pressed') === 'true' && b.querySelector('svg') ? ['chosen'] : [])].join(' '));
const OPEN = ['Hà Nội on', 'Đà Nẵng on'];
const CLOSED = ['Hà Nội off', 'Đà Nẵng off'];
const words = (root: ShadowRoot) => [...root.querySelectorAll("[part='message'] > [part='text']")].map((node) => node.textContent);
const live = (root: ShadowRoot) => root.querySelector("[part='live']")!.textContent!;
const bodies = (chat: Chat) => texts(chat).map((call) => call.body as { text?: string; choice?: object; client_message_id: string });
const said = (chat: Chat) => bodies(chat).map(({ text, choice }) => choice ?? text);
const bearers = (chat: Chat) => texts(chat).map((call) => call.headers.get('authorization'));
const DA_NANG = { message_id: QUESTION, key: 'dn' };
const ELSEWHERE = 'This question was answered in another window.';

/** A chat whose first message is in the log and has been answered with the question. */
async function asked(override: Route = () => undefined, config: object = CHAT_CONFIG) {
  const chat = chatWith(config, override);
  const mounted = await mountChat(chat);
  const { root } = mounted;
  const first = await mounted.send('A bike, please');
  await until(() => statusOf(first) === 'Sent' && chat.streams.length === 1, 'the first message');
  const push = (message: LoggedMessage) => chat.streams.at(-1)!.push('message', message, message.position);
  push(row(1, 'visitor', 'A bike, please', first.getAttribute('data-client-id')));
  push(ASKED);
  await until(() => buttons(root).length === 2, 'the choices');
  const bubble = () => [...root.querySelectorAll<HTMLElement>("[part='message']")].at(-1)!;
  return { ...mounted, chat, push, bubble };
}

/** A page that opens a chat with these rows in its log. */
async function reloaded(rows: LoggedMessage[]) {
  localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
  const chat = fakeChat((call) => (call.path.startsWith('messages?') ? answer(200, { messages: rows }) : undefined));
  const mounted = await mountChat(chat);
  await until(() => chat.streams.length === 1, 'the log and the stream');
  return { ...mounted, chat };
}

/** The first post goes; the one after it answers as given. */
const second = (outcome: () => Response | Promise<Response>): Route => {
  let posts = 0;
  return (call) => (call.method === 'POST' && call.path === 'messages' && ++posts === 2 ? outcome() : undefined);
};

describe('choices', () => {
  it('are buttons in a group the question labels, announced with it, and a press is posted once and marked by its row with the focus where it was', async () => {
    const { chat, root, push, bubble } = await asked();
    expect(looks(root)).toEqual(OPEN);
    expect(group(root)!.getAttribute('role')).toBe('group');
    expect(root.getElementById(group(root)!.getAttribute('aria-labelledby')!)!.textContent).toBe(ASKED.text);
    expect(live(root)).toBe('Assistant: Where do you want to collect it? Choices: Hà Nội, Đà Nẵng');
    input(root).value = 'a draft';
    const button = pick(root, 'Đà Nẵng');
    button.focus();
    button.click();
    expect(looks(root), 'while it is on its way').toEqual(CLOSED);
    button.click();
    pick(root, 'Hà Nội').click();
    await until(() => statusOf(bubble()) === 'Sent', 'the press');
    expect(looks(root), 'until its row comes').toEqual(CLOSED);
    expect(words(root).at(-1)).toBe('Đà Nẵng');
    const clientId = bubble().getAttribute('data-client-id')!;
    push(chose(3, 'dn', 'Đà Nẵng', clientId));
    await until(() => looks(root)[1] === 'Đà Nẵng off chosen', 'the mark');
    expect(looks(root)[0]).toBe('Hà Nội off');
    expect(bodies(chat).slice(1)).toEqual([{ client_message_id: clientId, choice: DA_NANG }]);
    expect(root.activeElement).toBe(button);
    expect(input(root).value).toBe('a draft');
    expect(live(root), 'its own press is no news').not.toContain(ELSEWHERE);
  });

  it.each([
    ['no list', { message_id: QUESTION }],
    ['no options', { message_id: QUESTION, options: [] }],
    ['six', { message_id: QUESTION, options: Array.from({ length: 6 }, (_, i) => ({ key: `${i}`, label: `${i}` })) }],
    ['a missing label', { message_id: QUESTION, options: [{ key: 'a', label: 'A' }, { key: 'b' }] }],
    ['a label of zero-width spaces', { message_id: QUESTION, options: [{ key: 'a', label: 'A' }, { key: 'b', label: '\u200b\u2060' }] }],
    ['a label of blank letters', { message_id: QUESTION, options: [{ key: 'a', label: '\u3164\u2800' }] }],
    ['no question', { options: [{ key: 'a', label: 'A' }] }],
    ['a null', null],
  ])('that do not read (%s) leave the text alone', async (_, choices) => {
    const { root } = await reloaded([{ ...ASKED, choices } as LoggedMessage]);
    expect(words(root)).toEqual([ASKED.text]);
    expect(group(root)).toBeNull();
  });

  it('a label is text, never markup', async () => {
    const label = '<img src=x> **bold**';
    const { root } = await reloaded([{ ...ASKED, choices: { message_id: QUESTION, options: [{ key: 'a', label }] } }]);
    expect(buttons(root).map((b) => b.textContent)).toEqual([label]);
    expect(group(root)!.querySelector('img')).toBeNull();
  });

  it('a typed message on its way disables them, and what is typed after a press goes after it', async () => {
    let release!: () => void;
    const held = new Promise<Response>((resolve) => (release = () => resolve(answer(200, { position: 3 }))));
    const typed = await asked(second(() => held));
    await typed.send('What is nearer?');
    expect(looks(typed.root)).toEqual(CLOSED);
    pick(typed.root, 'Hà Nội').click();
    release();
    await settle();
    expect(said(typed.chat)).toEqual(['A bike, please', 'What is nearer?']);

    localStorage.clear();
    const pressed = await asked();
    pick(pressed.root, 'Đà Nẵng').click();
    await pressed.send('And a helmet');
    await until(() => texts(pressed.chat).length === 3, 'both');
    expect(said(pressed.chat)).toEqual(['A bike, please', DA_NANG, 'And a helmet']);
  });

  it('with two questions open, a press answers its own and closes the other unmarked, which is no news', async () => {
    const { chat, root, push, bubble } = await asked();
    push({ ...row(3, 'agent', 'Which colour?'), choices: { message_id: 'q-2', options: [{ key: 'r', label: 'Red' }] } });
    await until(() => buttons(root).length === 3, 'both questions');
    expect(looks(root)).toEqual([...OPEN, 'Red on']);
    pick(root, 'Đà Nẵng').click();
    await until(() => statusOf(bubble()) === 'Sent', 'the press');
    expect(said(chat)).toEqual(['A bike, please', DA_NANG]);
    push(chose(4, 'dn', 'Đà Nẵng', bubble().getAttribute('data-client-id')!));
    await until(() => looks(root)[1] === 'Đà Nẵng off chosen', 'the mark');
    expect(looks(root)).toEqual(['Hà Nội off', 'Đà Nẵng off chosen', 'Red off']);
    expect(live(root)).not.toContain(ELSEWHERE);
  });

  it('a message that waits for its file to be read disables them', async () => {
    const { chat, root, send, give, submit } = await mountFiles();
    const first = await send('A bike, please');
    await until(() => statusOf(first) === 'Sent' && chat.streams.length === 1, 'the first message');
    chat.streams[0]!.push('message', row(1, 'visitor', 'A bike, please', first.getAttribute('data-client-id')), 1);
    chat.streams[0]!.push('message', ASKED, 2);
    await until(() => buttons(root).length === 2, 'the choices');
    decode.mockImplementation(() => new Promise(() => undefined));
    give('paste', [photo()]);
    expect(looks(root)).toEqual(OPEN);
    submit();
    expect(looks(root)).toEqual(CLOSED);
    pick(root, 'Hà Nội').click();
    await settle();
    expect(said(chat)).toEqual(['A bike, please']);
  });

  it('a press on a closed question is dropped with no error, what is typed after it goes, and the row that closed it is told once', async () => {
    let refuse!: () => void;
    const refused = new Promise<Response>((resolve) => (refuse = () => resolve(problem(409, 'CHAT_CHOICE_CLOSED'))));
    const { chat, root, push, send } = await asked(second(() => refused));
    pick(root, 'Đà Nẵng').click();
    const typed = await send('And a helmet');
    refuse();
    await until(() => statusOf(typed) === 'Sent', 'the message behind it');
    expect(said(chat)).toEqual(['A bike, please', DA_NANG, 'And a helmet']);
    expect(words(root)).toEqual(['A bike, please', ASKED.text, 'And a helmet']);
    expect([shown(root, 'notice'), root.querySelector("[part='retry']"), looks(root)]).toEqual([null, null, CLOSED]);
    push(chose(3, 'hn', 'Hà Nội', 'another-window'));
    await until(() => looks(root)[0] === 'Hà Nội off chosen', 'the winner');
    expect(live(root)).toBe(ELSEWHERE);
    push(row(4, 'visitor', 'And a helmet', typed.getAttribute('data-client-id')));
    push(row(5, 'visitor', 'Red, please', 'another-window-2'));
    await until(() => words(root).at(-1) === 'Red, please', 'the later rows');
    expect(live(root)).toBe(ELSEWHERE);
    expect(root.querySelectorAll("[part='live'] > p")).toHaveLength(1);
  });

  it('a refused press leaves its question closed with no row to say so', async () => {
    const { root } = await asked(second(() => problem(409, 'CHAT_CHOICE_CLOSED')));
    pick(root, 'Đà Nẵng').click();
    await until(() => words(root).length === 2, 'the press dropped');
    expect(looks(root)).toEqual(CLOSED);
  });

  it('a press whose answer was lost goes again by Try again, as the same press', async () => {
    const { chat, root, bubble } = await asked(second(() => Promise.reject(new TypeError('Failed to fetch'))));
    pick(root, 'Đà Nẵng').click();
    await until(() => statusOf(bubble()) === 'Not sent', 'the lost answer');
    await until(() => bubble().querySelector("[part='retry']") !== null, 'Try again');
    expect(looks(root)).toEqual(CLOSED);
    bubble().querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(bubble()) === 'Sent', 'the press');
    const [, lost, again] = bodies(chat);
    expect(again).toEqual(lost);
    expect(again!.choice).toEqual(DA_NANG);
  });

  it('a press the closed chat refuses goes into no other: the chat reads ended, its choices off', async () => {
    const { chat, root } = await asked(second(() => problem(409, 'MESSAGE_THREAD_CLOSED')));
    pick(root, 'Đà Nẵng').click();
    await until(() => shown(root, 'notice') !== null, 'the end');
    await settle();
    expect(shown(root, 'notice')).toBe('This chat has ended. Write again to start a new one.');
    expect([words(root), looks(root)]).toEqual([['A bike, please', ASKED.text], CLOSED]);
    expect(chat.calls.filter((call) => call.path === 'sessions')).toHaveLength(1);
  });

  it('what is typed after a press the closed chat refuses goes into the new chat without it', async () => {
    let refuse!: () => void;
    const refused = new Promise<Response>((resolve) => (refuse = () => resolve(problem(409, 'MESSAGE_THREAD_CLOSED'))));
    const { chat, root, send } = await asked(second(() => refused));
    pick(root, 'Đà Nẵng').click();
    const typed = await send('And a helmet');
    refuse();
    await until(() => statusOf(typed) === 'Sent', 'the message behind it');
    expect(said(chat)).toEqual(['A bike, please', DA_NANG, 'And a helmet']);
    expect(bearers(chat)).toEqual(['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_2']);
    expect(words(root)).toEqual(['And a helmet']);
  });

  it('what is typed after a press left Not sent goes alone into the new chat once the stream ends this one', async () => {
    const { chat, root, send, bubble } = await asked(second(() => Promise.reject(new TypeError('Failed to fetch'))));
    pick(root, 'Đà Nẵng').click();
    await until(() => statusOf(bubble()) === 'Not sent', 'the press Not sent');
    const typed = await send('And a helmet');
    await settle();
    expect(said(chat), 'it waits behind the press').toEqual(['A bike, please', DA_NANG]);
    chat.streams[0]!.push('closed', { reason: 'expired' });
    await until(() => statusOf(typed) === 'Sent', 'the message behind it');
    expect(said(chat)).toEqual(['A bike, please', DA_NANG, 'And a helmet']);
    expect(bearers(chat)).toEqual(['Bearer afv_1', 'Bearer afv_1', 'Bearer afv_2']);
  });

  it('End chat drops a press on its way, and the next message opens the new chat alone', async () => {
    const { chat, root } = await asked(second(() => new Promise(() => undefined)));
    pick(root, 'Đà Nẵng').click();
    await until(() => texts(chat).length === 2, 'the press on its way');
    root.querySelector<HTMLButtonElement>("[part='end']")!.click();
    await settle();
    expect([words(root), looks(root)]).toEqual([['A bike, please', ASKED.text], CLOSED]);
    pick(root, 'Hà Nội').click();
    input(root).value = 'Hello again';
    root.querySelector("[part='composer']")!.dispatchEvent(new Event('submit', { cancelable: true }));
    await until(() => texts(chat).length === 3, 'the next message');
    await settle();
    expect(said(chat)).toEqual(['A bike, please', DA_NANG, 'Hello again']);
  });

  it.each(['reset', 'clear'] as const)('no press outlives its chat: %s', (type) => {
    const written = (['press', 'typed'] as const).reduce(
      (c, clientId) => reduce(c, { type: 'write', clientId, text: clientId, ...(clientId === 'press' && { choice: DA_NANG }) }),
      EMPTY_CONVERSATION,
    );
    const left = reduce(written, type === 'reset' ? { type } : { type, keep: ['press', 'typed'] });
    expect(left.pending.map((p) => p.clientId)).toEqual(['typed']);
  });

  const byEmail: Route = (call) => {
    if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
    return call.path === 'session/verify/email/confirm' ? new Response(null, { status: 204 }) : undefined;
  };

  it('a press sent again after the email is confirmed keeps its choice', async () => {
    const { chat, root, push, bubble } = await asked(byEmail);
    pick(root, 'Đà Nẵng').click();
    await until(() => statusOf(bubble()) === 'Sent', 'the press');
    const clientId = bubble().getAttribute('data-client-id')!;
    push({ ...chose(3, 'dn', 'Đà Nẵng', clientId), choice: { ...DA_NANG, label: 'Đà Nẵng' } as LoggedMessage['choice'] });
    chat.streams[0]!.push('verify.requested', { methods: ['email_code'], requested_at: '2026-12-28T00:00:00Z' });
    await until(() => !sheetOf(root).hidden, 'the form');
    await confirmByEmail(root);
    push({ ...row(4, 'system', 'Let me look that up'), stream_id: 'a-run:m', stream_segment: 0, stream_parked: true });
    await until(() => words(root).includes('Let me look that up'), 'a streamed step of the system');
    await settle();
    expect(texts(chat), 'nothing is sent again before the row of the confirm').toHaveLength(2);
    push(row(5, 'system', 'Verified as a•••@example.org'));
    await until(() => texts(chat).length === 3, 'the press sent again');
    const again = bodies(chat)[2]!;
    expect(again).toEqual({ client_message_id: expect.any(String), choice: DA_NANG });
    expect(again.client_message_id).not.toBe(clientId);
    push(chose(6, 'dn', 'Đà Nẵng', again.client_message_id));
    await until(() => root.querySelector("[part='resent']") !== null && statusOf(bubble()) === undefined, 'its row');
    expect(looks(root)).toEqual(['Hà Nội off', 'Đà Nẵng off chosen']);
  });

  it('a press held until the visitor confirms goes then, as the same press', async () => {
    let verified = false;
    const { chat, root, push, bubble } = await asked(
      (call) => {
        if (call.path === 'messages' && (call.body as { choice?: object }).choice && !verified) return problem(409, 'CHAT_VERIFICATION_REQUIRED');
        return byEmail(call);
      },
      { ...CHAT_CONFIG, verify_methods: ['email_code'] },
    );
    pick(root, 'Đà Nẵng').click();
    await until(() => !sheetOf(root).hidden, 'the form');
    expect([statusOf(bubble()), looks(root)]).toEqual(['Waiting for you to confirm', CLOSED]);
    verified = true;
    await confirmByEmail(root);
    push(row(3, 'system', 'Verified as a•••@example.org'));
    await until(() => statusOf(bubble()) === 'Sent', 'the press');
    const [, held, sent] = bodies(chat);
    expect(sent).toEqual(held);
  });

  it.each([
    { by: 'a press', closing: chose(3, 'dn', 'Đà Nẵng', 'before'), look: ['Hà Nội off', 'Đà Nẵng off chosen'] },
    { by: 'words', closing: row(3, 'visitor', 'The nearest', 'before'), look: CLOSED },
  ])('a page loaded after $by shows the question closed and says nothing', async ({ closing, look }) => {
    const { root } = await reloaded([ASKED, closing]);
    expect(looks(root)).toEqual(look);
    expect(live(root)).toBe('');
  });

  it('old rows replayed because the log could not be read are no news, and a row written since is', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    const chat = fakeChat((call) => (call.path.startsWith('messages?') ? problem(500, 'INTERNAL') : undefined));
    const { root } = await mountChat(chat);
    await until(() => chat.streams.length === 1, 'the stream');
    const push = (message: LoggedMessage) => chat.streams[0]!.push('message', message, message.position);
    push(ASKED);
    push(chose(3, 'dn', 'Đà Nẵng', 'before'));
    await until(() => looks(root)[1] === 'Đà Nẵng off chosen', 'the replay');
    expect(live(root)).not.toContain(ELSEWHERE);
    const now = new Date(Date.now() + 1000).toISOString();
    push({ ...ASKED, position: 4, created_at: now });
    push({ ...chose(5, 'hn', 'Hà Nội', 'another-window'), created_at: now });
    await until(() => live(root).includes(ELSEWHERE), 'the news');
  });

  it.each([
    { how: 'given back when the page was left', cancel: false },
    { how: 'cancelled', cancel: true },
  ])('a file $how that the server had stored is their own, so its row is no news', async ({ cancel }) => {
    const { chat, root, send, upload } = await mountFiles((call) => (isUpload(call) ? (cancel ? never() : Promise.reject(new TypeError('Failed to fetch'))) : undefined));
    const first = await send('A bike, please');
    await until(() => statusOf(first) === 'Sent' && chat.streams.length === 1, 'the first message');
    const push = (message: LoggedMessage) => chat.streams[0]!.push('message', message, message.position);
    push(row(1, 'visitor', 'A bike, please', first.getAttribute('data-client-id')));
    push(ASKED);
    await until(() => buttons(root).length === 2, 'the choices');
    const lost = await upload('This one');
    const clientId = lost.getAttribute('data-client-id');
    if (cancel) lost.querySelector<HTMLButtonElement>("[part='file-cancel']")!.click();
    else {
      await until(() => statusOf(lost) === 'Not sent', 'the lost answer');
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    }
    expect(input(root).value).toBe('This one');
    push({ ...row(3, 'visitor', 'This one', clientId), file: 'file' });
    await until(() => words(root).at(-1) === 'This one' && looks(root)[0] === 'Hà Nội off', 'its row');
    expect(live(root)).not.toContain(ELSEWHERE);
  });
});
