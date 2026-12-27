import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import '../src/chat/index.js';
import {
  CHAT_CONFIG,
  PUBLIC_KEY,
  SITE,
  VERIFY_FIRST,
  answer,
  chatWith,
  confirmByEmail,
  input,
  mountChat,
  problem,
  row,
  settle,
  sheetOf,
  shown,
  siteToken,
  statusOf,
  until,
  type Chat,
  type ChatCall,
  type Route,
} from './chat-support.js';

const MB = 1024 * 1024;
const FILES = { types: ['.png', '.jpg', '.jpeg', '.webp', '.txt', '.csv', '.pdf', '.docx', '.xlsx'], max_bytes: 5 * MB };
const WITH_FILES = { ...CHAT_CONFIG, files: FILES };
const PDF_BYTES = '%PDF-1.7 invoice';
const pdf = (name = 'invoice.pdf', bytes: BlobPart = PDF_BYTES) => new File([bytes], name, { type: 'application/pdf' });
const photo = (name = 'corner.jpeg', type = 'image/jpeg') => new File(['photo with a location'], name, { type });

/** What a picture is redrawn as: its bytes say so, and its type is what the canvas was asked for. */
const REDRAWN = 'redrawn';
let decode: ReturnType<typeof vi.fn>;

beforeEach(() => {
  decode = vi.fn(async () => ({ width: 800, height: 600, close: () => undefined }));
  vi.stubGlobal('createImageBitmap', decode);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => ({ fillRect: vi.fn(), drawImage: vi.fn() }) as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type) => done(new Blob([REDRAWN], { type })));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
  sessionStorage.clear();
});

const isUpload = (call: ChatCall) => call.path.startsWith('messages/file?');
const uploads = (chat: Chat) => chat.calls.filter(isUpload);
const texts = (chat: Chat) => chat.calls.filter((c) => c.method === 'POST' && c.path === 'messages');
const idOf = (call: ChatCall) => new URLSearchParams(call.path.split('?')[1]).get('client_message_id');
const never = () => new Promise<Response>(() => undefined);

async function sentParts(call: ChatCall) {
  return Promise.all(call.form!.map(async ([name, value]) => (typeof value === 'string' ? [name, value] : [name, value.name, value.type, await value.text()])));
}

async function mountFiles(override: Route = () => undefined, config: object = WITH_FILES, attributes: Record<string, string> = {}) {
  const chat = chatWith(config, override);
  const mounted = await mountChat(chat, { attributes });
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

type Mounted = Awaited<ReturnType<typeof mountFiles>>;

/** Whether the page can find any trace of the file: in the window, its log lines' pictures, or the site's storage. */
function traces({ root }: Mounted, ...words: string[]): string[] {
  const held = [root.innerHTML, input(root).value, JSON.stringify({ ...localStorage }), JSON.stringify({ ...sessionStorage })].join('\n');
  return [...words.filter((word) => held.includes(word)), ...(root.querySelector('canvas') ? ['a picture'] : [])];
}

describe('attaching a file', () => {
  it.each([
    ['without files, from an older server or with them off', CHAT_CONFIG],
    ['with captures alone, which this window cannot take yet', { ...CHAT_CONFIG, capture: true }],
  ])('a chat %s has no control, and a pasted picture is the page’s own', async (_, config) => {
    const { part, give, waiting } = await mountFiles(undefined, config);
    expect(part('attach')!.hidden).toBe(true);
    for (const type of ['paste', 'drop'] as const) expect(give(type, [photo()]).defaultPrevented).toBe(false);
    await settle();
    expect(waiting()).toBeNull();
  });

  it('the paperclip opens the file dialog for the types offered, and the file goes with no words, after an empty text', async () => {
    const { chat, root, part, waiting, submit, bubbles } = await mountFiles();
    let picker!: HTMLInputElement;
    vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      picker = this;
    });
    expect([part('attach')!.getAttribute('aria-label'), part('attach')!.title]).toEqual(['Attach a file', 'Attach a file']);
    part('attach')!.click();
    expect(picker.accept).toBe(FILES.types.join(','));
    Object.defineProperty(picker, 'files', { value: [pdf()] });
    picker.dispatchEvent(new Event('change'));
    await until(() => waiting() === 'invoice.pdf', 'the file waiting');
    expect([part('file-remove')!.getAttribute('aria-label'), part('file-remove')!.title]).toEqual(['Remove', 'Remove']);
    submit();
    await until(() => uploads(chat).length === 1, 'the upload');
    const call = uploads(chat)[0]!;
    expect(await sentParts(call)).toEqual([
      ['text', ''],
      ['file', 'invoice.pdf', 'application/pdf', PDF_BYTES],
    ]);
    expect([call.headers.get('authorization'), idOf(call)]).toEqual(['Bearer afv_1', expect.stringMatching(/^[0-9a-f-]{36}$/)]);
    await until(() => statusOf(bubbles()[0]!) === 'Sent', 'Sent');
    expect(waiting()).toBeNull();
    expect(root.activeElement).toBe(input(root));
    expect(texts(chat)).toHaveLength(0);
  });

  it('a picture is redrawn and named after what it became', async () => {
    const { chat, attach, write } = await mountFiles();
    await attach(photo('corner.of.table.jpeg'), 'corner.of.table.jpg');
    write('It broke');
    await until(() => uploads(chat).length === 1, 'the upload');
    expect(await sentParts(uploads(chat)[0]!)).toEqual([
      ['text', 'It broke'],
      ['file', 'corner.of.table.jpg', 'image/jpeg', REDRAWN],
    ]);
  });

  it('a file pasted or dropped in the window is taken from the page too, and text copied with a picture of itself is pasted as text', async () => {
    const { root, give, waiting, part } = await mountFiles();
    const page = vi.fn();
    for (const type of ['paste', 'drop']) document.addEventListener(type, page);
    onTestFinished(() => ['paste', 'drop'].forEach((type) => document.removeEventListener(type, page)));
    const cells = give('paste', [photo('image.png', 'image/png')], ['text/plain', 'text/html', 'Files']);
    expect([cells.defaultPrevented, page.mock.calls.length]).toEqual([false, 1]);
    expect(give('drop', [pdf('dropped.pdf')]).defaultPrevented).toBe(true);
    await until(() => waiting() === 'dropped.pdf', 'the dropped file');
    expect(page, 'the site’s own drop handler does not get the visitor’s file').toHaveBeenCalledTimes(1);
    part('file-remove')!.focus();
    part('file-remove')!.click();
    expect([waiting(), root.activeElement]).toEqual([null, input(root)]);
  });

  it('another file replaces the one waiting only once it is added', async () => {
    const { attach, give, waiting, part } = await mountFiles();
    await attach(pdf('first.pdf'));
    give('drop', [new File(['x'], 'movie.mp4', { type: 'video/mp4' })]);
    await until(() => shown(part('panel')!.getRootNode() as ShadowRoot, 'file-note') !== null, 'the refusal');
    expect(waiting()).toBe('first.pdf');
    await attach(pdf('second.pdf'));
    expect(waiting()).toBe('second.pdf');
    expect(shown(part('panel')!.getRootNode() as ShadowRoot, 'file-note')).toBeNull();
  });

  it('Send pressed while a picture is still being read sends them together', async () => {
    let read!: () => void;
    const reading = new Promise<void>((resolve) => (read = resolve));
    decode.mockImplementationOnce(() => reading.then(() => ({ width: 8, height: 6, close: () => undefined })));
    const { chat, give, part, write } = await mountFiles();
    give('paste', [photo()]);
    expect(part('tray')!.textContent).toContain('Adding…');
    write('Look');
    await settle();
    expect([texts(chat).length, uploads(chat).length]).toEqual([0, 0]);
    read();
    await until(() => uploads(chat).length === 1, 'the upload');
    expect((await sentParts(uploads(chat)[0]!))[0]).toEqual(['text', 'Look']);
    expect(texts(chat)).toHaveLength(0);
  });

  it.each([
    ['too large', () => pdf('big.pdf', new Uint8Array(5 * MB + 1)), FILES.types, 'This file is too large. A file can be up to 5 MB.', 'Tệp này quá lớn. Mỗi tệp tối đa 5 MB.'],
    [
      'of a type not offered',
      () => new File(['x'], 'table.mp4'),
      FILES.types,
      'This file type can’t be sent here. Try a picture, PDF, Word, Excel, text or CSV file.',
      'Không gửi được loại tệp này. Hãy thử ảnh, PDF, Word, Excel, tệp văn bản hoặc CSV.',
    ],
    [
      'a PDF where the deployment reads none',
      () => pdf(),
      ['.png', '.txt', '.csv'],
      'This file type can’t be sent here. Try a picture, text or CSV file.',
      'Không gửi được loại tệp này. Hãy thử ảnh, tệp văn bản hoặc CSV.',
    ],
    [
      'a picture that cannot be read',
      () => (decode.mockRejectedValue(new DOMException('no', 'InvalidStateError')), photo()),
      FILES.types,
      'This file can’t be opened. It may be empty, damaged or of another type. Try another file.',
      'Không mở được tệp này. Tệp có thể trống, bị hỏng hoặc thuộc loại khác. Hãy thử tệp khác.',
    ],
    [
      'a document gone from the disk',
      () => Object.assign(pdf(), { arrayBuffer: () => Promise.reject(new DOMException('gone', 'NotFoundError')) }),
      FILES.types,
      'This file can’t be opened. It may be empty, damaged or of another type. Try another file.',
      'Không mở được tệp này. Tệp có thể trống, bị hỏng hoặc thuộc loại khác. Hãy thử tệp khác.',
    ],
    [
      'a document this browser has no way to read',
      () => Object.assign(pdf(), { arrayBuffer: undefined }),
      FILES.types,
      'This file can’t be opened. It may be empty, damaged or of another type. Try another file.',
      'Không mở được tệp này. Tệp có thể trống, bị hỏng hoặc thuộc loại khác. Hãy thử tệp khác.',
    ],
  ])('a file %s is refused before anything is sent, and the words stay', async (_, file, types, en, vi_) => {
    for (const [lang, words] of [['en', en], ['vi', vi_]] as const) {
      const { chat, root, give, waiting, part } = await mountFiles(undefined, { ...CHAT_CONFIG, files: { ...FILES, types } }, { lang });
      input(root).value = 'Here it is';
      give('paste', [file()]);
      await until(() => shown(root, 'file-note') !== null, 'the refusal');
      expect([shown(root, 'file-note'), waiting(), input(root).value]).toEqual([words, null, 'Here it is']);
      expect(part('live')!.textContent).toBe(words);
      expect(chat.calls.filter((c) => c.method === 'POST')).toHaveLength(0);
    }
  });
});

it('a refusal still shown when the chat can no longer be reached names no size or type it does not know', async () => {
  let lose!: () => void;
  let down = false;
  const lost = () => Promise.reject(new TypeError('Failed to fetch'));
  const { root, give, write } = await mountFiles((call) => {
    if (call.path === 'messages') return new Promise<Response>((_, reject) => (lose = () => reject(new TypeError('Failed to fetch'))));
    return down && call.path === 'config' ? lost() : undefined;
  });
  write('Hello');
  await until(() => lose !== undefined, 'the post');
  give('drop', [new File(['x'], 'movie.mp4')]);
  await until(() => shown(root, 'file-note') !== null, 'the refusal');
  down = true;
  lose();
  await until(() => shown(root, 'notice') === 'Chat is unavailable right now.', 'the chat out of reach');
  expect(shown(root, 'file-note')).toBe('This file could not be sent. Try another file.');
});

describe('a file going up', () => {
  it.each([
    ['its answer', false],
    ['the log', true],
  ])('shows how much has gone, is said twice and not at every percent, and holds the text written after it, until %s says it arrived', async (_, logged) => {
    let arrive!: () => void;
    const { chat, part, write, upload } = await mountFiles((call) => (isUpload(call) ? new Promise<Response>((resolve) => (arrive = () => resolve(answer(200, { position: 1 })))) : undefined));
    const said: string[] = [];
    const heard = new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((n) => said.push(n.textContent!))));
    const bubble = await upload('Is this right?');
    heard.observe(part('live')!, { childList: true });
    const bar = () => bubble.querySelector<HTMLProgressElement>("[part='progress']");
    for (let percent = 1; percent <= 60; percent++) uploads(chat)[0]!.progress!(percent / 100);
    expect([statusOf(bubble), bar()?.value, bar()?.getAttribute('aria-label')]).toEqual(['Sending… 60%', 60, 'Upload progress']);
    const after = write('And one more thing');
    await settle();
    expect([statusOf(after), texts(chat).length]).toEqual(['Sending…', 0]);
    // The stream can bring the message before the upload has its answer.
    if (logged) chat.streams[0]!.push('message', { ...row(1, 'visitor', 'Is this right?', bubble.getAttribute('data-client-id')), file: 'file' }, 1);
    else arrive();
    await until(() => statusOf(after) === 'Sent', 'the text sent');
    expect([statusOf(bubble), bar()]).toEqual([logged ? undefined : 'Sent', null]);
    expect(said).toEqual(['Sending… 50%', 'Sent']);
  });

  it('Cancel stops the request, puts the words back and lets the next message go', async () => {
    const { chat, root, bubbles, write, upload } = await mountFiles((call) => (isUpload(call) ? never() : undefined));
    const bubble = await upload('Wrong one');
    write('Next');
    bubble.querySelector<HTMLButtonElement>("[part='file-cancel']")!.click();
    await until(() => texts(chat).length === 1, 'the next message');
    expect([uploads(chat)[0]!.signal!.aborted, input(root).value, bubbles().length]).toEqual([true, 'Wrong one', 1]);
  });

  it('has 190 seconds, and then Try again sends the same bytes under the same id', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
    onTestFinished(() => void vi.useRealTimers());
    const { chat, upload } = await mountFiles((call) => (isUpload(call) && uploads(chat).length === 1 ? never() : undefined));
    const bubble = await upload('Slow line');
    await vi.advanceTimersByTimeAsync(185_000);
    expect(bubble.getAttribute('data-state')).toBe('sending');
    await vi.advanceTimersByTimeAsync(6_000);
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => statusOf(bubble) === 'Sent', 'Sent');
    const [first, second] = uploads(chat);
    expect([idOf(second!), await sentParts(second!)]).toEqual([idOf(first!), await sentParts(first!)]);
  });
});

describe('a file the server refuses', () => {
  it.each([
    [413, 'VISITOR_FILE_TOO_LARGE', 'This file is too large. A file can be up to 5 MB.', 'Tệp này quá lớn. Mỗi tệp tối đa 5 MB.'],
    [422, 'VISITOR_FILE_TYPE', 'This file type can’t be sent here. Try a picture, PDF, Word, Excel, text or CSV file.', 'Không gửi được loại tệp này. Hãy thử ảnh, PDF, Word, Excel, tệp văn bản hoặc CSV.'],
    [422, 'VISITOR_FILE_PROTECTED', 'This file opens only with a password. Remove the password and try again.', 'Tệp này cần mật khẩu để mở. Hãy bỏ mật khẩu rồi thử lại.'],
    [422, 'VISITOR_FILE_PAGES', 'This PDF has too many pages. The limit is 50.', 'Tệp PDF này có quá nhiều trang. Tối đa 50 trang.'],
    [
      422,
      'VISITOR_FILE_ENCODING',
      'The text in this file can’t be read. Save it as UTF-8 (in Excel, “CSV UTF-8”) and try again.',
      'Không đọc được chữ trong tệp này. Hãy lưu tệp dạng UTF-8 (trong Excel: “CSV UTF-8”) rồi thử lại.',
    ],
    [
      422,
      'VISITOR_FILE_UNREADABLE',
      'This file can’t be opened. It may be empty, damaged or of another type. Try another file.',
      'Không mở được tệp này. Tệp có thể trống, bị hỏng hoặc thuộc loại khác. Hãy thử tệp khác.',
    ],
    [422, 'VISITOR_FILE_TIMEOUT', 'The file took too long to send. Try a smaller file or a faster connection.', 'Gửi tệp mất quá nhiều thời gian. Hãy thử tệp nhỏ hơn hoặc mạng nhanh hơn.'],
    [429, 'VISITOR_FILE_LIMIT', 'Too many files were sent. Try again later. You can still send messages.', 'Đã gửi quá nhiều tệp. Vui lòng thử lại sau. Bạn vẫn gửi được tin nhắn chữ.'],
    [429, 'VISITOR_FILE_BUSY', 'Too many files are being sent right now. Try again in a moment.', 'Đang có quá nhiều tệp được gửi. Vui lòng thử lại sau giây lát.'],
    [409, 'VISITOR_FILE_ROOM', 'This chat can’t take more files right now. You can still send messages.', 'Hiện chưa nhận thêm tệp được. Bạn vẫn gửi được tin nhắn chữ.'],
    [409, 'VISITOR_FILES_OFF', 'This chat no longer takes files. You can still send messages.', 'Cuộc trò chuyện này không còn nhận tệp. Bạn vẫn gửi được tin nhắn chữ.'],
    [400, 'VALIDATION_ERROR', 'This file could not be sent. Try another file.', 'Không gửi được tệp này. Hãy thử tệp khác.'],
  ])('%i %s says why, puts the words back before what was typed since, and lets the next message go', async (status, code, en, vi_) => {
    for (const [lang, words] of [['en', en], ['vi', vi_]] as const) {
      let refuse!: () => void;
      // A Retry-After the transport would wait out for a text.
      const refusal = () => problem(status, code, { 'retry-after': '1' });
      const mounted = await mountFiles((call) => (isUpload(call) ? new Promise<Response>((resolve) => (refuse = () => resolve(refusal()))) : undefined), WITH_FILES, { lang });
      const { chat, root, part, bubbles, write, upload } = mounted;
      await upload('Is this right?');
      write('Next');
      input(root).value = 'Typed since';
      refuse();
      await until(() => texts(chat).length === 1, 'the next message');
      expect([shown(root, 'file-note'), input(root).value, bubbles().length, uploads(chat).length]).toEqual([words, 'Is this right?\nTyped since', 1, 1]);
      expect(part('live')!.textContent).toContain(words);
      expect(part('attach')!.hidden).toBe(code === 'VISITOR_FILES_OFF');
      expect([input(root).disabled, traces(mounted, 'invoice.pdf')]).toEqual([false, []]);
    }
  });

  it('files refused one after the other give their words back in the order written', async () => {
    let refuse!: () => void;
    const written = new Promise<void>((resolve) => (refuse = resolve));
    const { root, attach, write, bubbles } = await mountFiles((call) => (isUpload(call) ? written.then(() => problem(429, 'VISITOR_FILE_LIMIT')) : undefined));
    for (const text of ['one', 'two']) {
      await attach(pdf());
      write(text);
    }
    input(root).value = 'three';
    refuse();
    await until(() => bubbles().length === 0, 'both refused');
    expect(input(root).value).toBe('one\ntwo\nthree');
  });

  it('the limit on messages in a minute stops the queue as it does for a text, and the file waits for Try again', async () => {
    const { chat, root, upload, write } = await mountFiles((call) => (isUpload(call) && uploads(chat).length === 1 ? problem(429, 'CHAT_RATE_LIMITED', { 'retry-after': '1' }) : undefined));
    const bubble = await upload('Look');
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    expect(shown(root, 'notice')).toBe('Too many messages. Wait a moment, then try again.');
    write('Next');
    await settle();
    expect([uploads(chat).length, texts(chat).length]).toEqual([1, 0]);
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    await until(() => texts(chat).length === 1, 'both sent');
    expect(uploads(chat)).toHaveLength(2);
  });
});

const VERIFIED = (position: number) => row(position, 'system', 'Verified as a•••@example.org');
const confirms: Route = (call) =>
  call.path === 'session/verify/email' ? answer(202, { expires_in_seconds: 600 }) : call.path === 'session/verify/email/confirm' ? new Response(null, { status: 204 }) : undefined;

it('a file held until the visitor confirms is sent whole once they have', async () => {
  const { chat, root, attach, write } = await mountFiles(confirms, { ...VERIFY_FIRST, files: FILES });
  await attach(pdf());
  const bubble = write('Mine');
  await until(() => !sheetOf(root).hidden, 'the form');
  expect([statusOf(bubble), uploads(chat).length]).toEqual(['Waiting for you to confirm', 0]);
  await confirmByEmail(root);
  chat.streams[0]!.push('message', VERIFIED(1), 1);
  await until(() => uploads(chat).length === 1, 'the upload');
  expect(await sentParts(uploads(chat)[0]!)).toEqual([
    ['text', 'Mine'],
    ['file', 'invoice.pdf', 'application/pdf', PDF_BYTES],
  ]);
});

describe('a_tool_that_asks_who_they_are', () => {
  it.each([
    { name: 'the file is still held, so it goes again', kept: true },
    { name: 'a later message took its place, so nothing is posted and the visitor is asked', kept: false },
  ])('$name', async ({ kept }) => {
    const { chat, root, upload, write, bubbles } = await mountFiles((call) => (isUpload(call) && uploads(chat).length === 2 ? problem(409, 'MESSAGE_THREAD_CLOSED') : confirms(call)));
    const bubble = await upload('Cancel this order');
    const stream = () => chat.streams[0]!;
    await until(() => chat.streams.length === 1, 'the stream');
    stream().push('message', { ...row(1, 'visitor', 'Cancel this order', bubble.getAttribute('data-client-id')), file: 'file' }, 1);
    if (!kept) {
      write('Hello?');
      await until(() => texts(chat).length === 1, 'the later message posted, not yet in the log');
    }
    stream().push('verify.requested', { methods: ['email_code'] });
    await until(() => !sheetOf(root).hidden, 'the form');
    await confirmByEmail(root);
    stream().push('message', VERIFIED(3), 3);
    if (kept) {
      await until(() => uploads(chat).length === 2, 'the file again');
      expect(await sentParts(uploads(chat)[1]!)).toEqual(await sentParts(uploads(chat)[0]!));
      expect(idOf(uploads(chat)[1]!)).not.toBe(idOf(uploads(chat)[0]!));
      // That chat closed meanwhile, which a file sent again does not outlive either.
      await until(() => input(root).value === 'Cancel this order', 'the words back');
      expect(bubbles()).toHaveLength(0);
    } else {
      await until(() => shown(root, 'file-note') !== null, 'the line');
      await settle();
      expect(shown(root, 'file-note')).toBe('Send your last message and its file again.');
      expect([uploads(chat).length, texts(chat).length]).toEqual([1, 1]);
    }
  });
});

describe('gone_when_the_person_changes', () => {
  const ENDS = {
    'another identity-token': ({ element }: Mounted) => element.setAttribute('identity-token', siteToken('b')),
    'no identity-token': ({ element }: Mounted) => element.removeAttribute('identity-token'),
    'endChat()': ({ element }: Mounted) => element.endChat(),
    'End chat': ({ part }: Mounted) => part('end')!.click(),
    'an ended session': ({ chat }: Mounted) => chat.streams.at(-1)!.push('closed', { reason: 'expired' }),
  };
  const SITE_FILES = { ...SITE, files: FILES };
  const cases = Object.entries(ENDS).map(([name, end]) => ({ name, end, samePerson: name === 'End chat' || name === 'an ended session' }));

  it.each(cases)('$name clears one waiting, one still being read, one on its way and one in the queue', async ({ end, samePerson }) => {
    const mounted = await mountFiles((call) => (isUpload(call) ? never() : undefined), SITE_FILES, { 'identity-token': siteToken('a') });
    const { chat, root, attach, give, write, upload, waiting } = mounted;
    await upload('words one', photo('secret-one.jpg'));
    await until(() => chat.streams.length === 1, 'the stream');
    await attach(pdf('secret-two.pdf'));
    write('words two');
    await attach(photo('secret-three.jpg'));
    let read!: () => void;
    decode.mockImplementationOnce(() => new Promise((resolve) => (read = () => resolve({ width: 8, height: 6, close: () => undefined }))));
    give('paste', [photo('secret-four.jpg')]);
    input(root).value = 'typed';
    end(mounted);
    await until(() => uploads(chat)[0]!.signal!.aborted && waiting() === null, 'the upload stopped');
    read();
    await settle();
    expect([waiting(), traces(mounted, 'secret')]).toEqual([null, []]);
    expect(input(root).value).toBe(samePerson ? 'words one\nwords two\ntyped' : '');
    expect(shown(root, 'file-note')).toBe(samePerson ? 'The chat ended, so your file was not sent. Attach it again.' : null);
    const calls = uploads(chat).length;
    write('A new chat');
    await until(() => texts(chat).length === 1, 'the next message');
    expect([uploads(chat).length, texts(chat)[0]!.headers.get('authorization')]).toEqual([calls, 'Bearer afv_2']);
  });

  it('a document still being read is not attached for the next person', async () => {
    const mounted = await mountFiles(undefined, SITE_FILES, { 'identity-token': siteToken('a') });
    let read: (() => void) | undefined;
    const file = pdf('secret.pdf');
    const bytes = await file.arrayBuffer();
    mounted.give('paste', [Object.assign(file, { arrayBuffer: () => new Promise((resolve) => (read = () => resolve(bytes))) })]);
    await until(() => read !== undefined, 'the read');
    mounted.element.setAttribute('identity-token', siteToken('b'));
    read!();
    await settle();
    expect([mounted.waiting(), traces(mounted, 'secret')]).toEqual([null, []]);
  });

  it.each(cases)('$name takes the picture out of the log and the copy kept to send again', async ({ end }) => {
    const mounted = await mountFiles(undefined, SITE_FILES, { 'identity-token': siteToken('a') });
    const { chat, bubbles, upload, write } = mounted;
    const bubble = await upload('Look', photo('secret.jpg'));
    await until(() => statusOf(bubble) === 'Sent' && chat.streams.length === 1, 'Sent');
    chat.streams[0]!.push('message', { ...row(1, 'visitor', 'Look', bubble.getAttribute('data-client-id')), file: 'file' }, 1);
    await until(() => bubble.hasAttribute('data-position'), 'the row');
    expect(bubble.querySelector('canvas'), 'the picture stays while the chat does').not.toBeNull();
    const unlogged = await upload('Again', photo('secret-too.jpg'));
    await until(() => statusOf(unlogged) === 'Sent', 'the second Sent');
    end(mounted);
    await settle();
    expect(traces(mounted, 'secret')).toEqual([]);
    for (const left of bubbles()) expect(left.textContent).toContain('File sent');
    // Were the copy still held, a tool asking in the next chat would send it there.
    write('Hello');
    await until(() => texts(chat).length === 1, 'the next message');
    expect(uploads(chat)).toHaveLength(2);
  });

  /** Another tab of this browser gives the chat to the site's user `a`. */
  const givenToA = () => {
    const marks = { resentIds: [], hasEmail: true, verified: true, siteSub: 'a' };
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}:marks`, JSON.stringify(marks));
  };
  const posted = (chat: Chat) => texts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text]);

  it('Send that finds the chat is another user’s keeps the words of a file not sent beside the new ones, and the next Send takes them to a new chat', async () => {
    const { chat, root, submit, write, upload } = await mountFiles((call) => (isUpload(call) ? never() : undefined), SITE_FILES, { 'identity-token': siteToken('b') });
    await upload('words one');
    givenToA();
    window.dispatchEvent(new StorageEvent('storage', { key: `agentflow-chat:${PUBLIC_KEY}:marks`, newValue: '{}', storageArea: localStorage }));
    write('words two');
    await settle();
    expect([posted(chat), input(root).value]).toEqual([[], 'words one\nwords two']);
    expect(shown(root, 'file-note')).toBe('The chat ended, so your file was not sent. Attach it again.');
    submit();
    await until(() => texts(chat).length === 1, 'the words');
    expect([posted(chat), uploads(chat).length, input(root).value]).toEqual([[['Bearer afv_2', 'words one\nwords two']], 1, '']);
  });

  it('a message whose post finds the chat is another user’s goes to a new chat, and what was typed since stays in the box', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    let refuse: (() => void) | undefined;
    const { chat, root, write } = await mountFiles(
      (call) => (call.path === 'session/identity' ? new Promise<Response>((resolve) => (refuse = () => resolve(problem(409, 'CHAT_IDENTITY_ALREADY_SET')))) : undefined),
      SITE_FILES,
      { 'identity-token': siteToken('b') },
    );
    write('words one');
    await until(() => refuse !== undefined, 'the identity given');
    input(root).value = 'typed since';
    givenToA();
    refuse!();
    await until(() => texts(chat).length === 1, 'the message');
    expect([posted(chat), input(root).value]).toEqual([[['Bearer afv_1', 'words one']], 'typed since']);
  });

  it.each([
    [409, 'MESSAGE_THREAD_CLOSED'],
    [401, 'CHAT_SESSION_INVALID'],
  ])('after %i %s the words go back, the file is dropped, and only the text after it goes into the new chat', async (status, code) => {
    let refuse!: () => void;
    const mounted = await mountFiles((call) => (isUpload(call) ? new Promise<Response>((resolve) => (refuse = () => resolve(problem(status, code)))) : undefined));
    const { chat, root, write, upload } = mounted;
    await upload('With a file');
    write('Next');
    refuse();
    await until(() => texts(chat).length === 1, 'the text in the new chat');
    await settle();
    expect(texts(chat).map((c) => [c.headers.get('authorization'), (c.body as { text: string }).text])).toEqual([['Bearer afv_2', 'Next']]);
    expect([uploads(chat).length, input(root).value, traces(mounted, 'invoice.pdf')]).toEqual([1, 'With a file', []]);
    expect(shown(root, 'file-note')).toBe('The chat ended, so your file was not sent. Attach it again.');
  });
});

it('after a reload a row says that a file was sent, and none is empty', async () => {
  localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
  const messages = [
    { ...row(1, 'visitor', 'Is this right?', 'a'), file: 'file' as const },
    { ...row(2, 'visitor', '', 'b'), file: 'file' as const },
    { ...row(3, 'visitor', '', 'c'), file: 'screenshot' as const },
  ];
  const { bubbles } = await mountFiles((call) => (call.path.startsWith('messages?') ? answer(200, { messages }) : undefined));
  await until(() => bubbles().length === 3, 'the log');
  expect(bubbles().map((bubble) => bubble.textContent)).toEqual(['File sentIs this right?', 'File sent', 'Screenshot sent']);
  const [document, , screenshot] = bubbles().map((bubble) => bubble.querySelector("[part='file-gone'] path")!.getAttribute('d'));
  expect(document, 'a document’s icon is not a picture’s').not.toBe(screenshot);
});
