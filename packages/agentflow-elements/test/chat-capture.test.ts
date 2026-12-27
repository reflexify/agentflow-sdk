import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import '../src/chat/index.js';
import type { Mark } from '../src/capture/index.js';
import * as pictures from '../src/capture/picture.js';
import { pageDetails } from '../src/chat/capture.js';
import { CHAT_STRINGS, type ChatKey } from '../src/chat/strings.js';
import type { ChatConfig } from '../src/chat/transport.js';
import {
  CHAT_CONFIG,
  FILES,
  PUBLIC_KEY,
  VERIFY_FIRST,
  answer,
  confirmByEmail,
  fakePictures,
  input,
  isUpload,
  mountFiles,
  never,
  pdf,
  photo,
  problem,
  row,
  sentParts,
  settle,
  sheetOf,
  shown,
  siteToken,
  statusOf,
  texts,
  traces,
  until,
  uploads,
  type Mounted,
  type Route,
} from './chat-support.js';

vi.mock('../src/capture/picture.js', async (original) => ({ ...(await original<object>()), captureTab: vi.fn(), flatten: vi.fn(), canCapture: vi.fn() }));

const CAPTURES = { ...CHAT_CONFIG, files: FILES, capture: true };
const READY = 'agentflow-chat:capture-ready';

/** The editor that is open; its root is closed, so it is taken as it is made. */
let editor: ShadowRoot | null;
/** Every canvas the browser gave for a capture, or that a waiting picture was read into, in order. */
let originals: HTMLCanvasElement[];
/** How the prompts that are open answer, in the order asked. */
let prompts: ((picture: HTMLCanvasElement | null) => void)[];

const decode = fakePictures();

beforeEach(() => {
  editor = null;
  originals = [];
  prompts = [];
  vi.mocked(pictures.canCapture).mockReset().mockReturnValue(true);
  vi.mocked(pictures.captureTab)
    .mockReset()
    .mockImplementation(() => new Promise((resolve) => prompts.push(resolve)));
  // Says how many marks were painted in, so a copy is told from another and from an original.
  vi.mocked(pictures.flatten)
    .mockReset()
    .mockImplementation(async (_, marks: Mark[]) => new Blob([`covered:${marks.length}`], { type: 'image/png' }));
  const attach = Element.prototype.attachShadow;
  vi.spyOn(Element.prototype, 'attachShadow').mockImplementation(function (this: Element, init) {
    const root = attach.call(this, init);
    if (init.mode === 'closed') editor = root;
    return root;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});

const mountCaptures = (override?: Route, config: object = CAPTURES, attributes?: Record<string, string>, open?: boolean) => mountFiles(override, config, attributes, open);

const screen = () => {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1000, height: 500 });
  originals.push(canvas);
  return canvas;
};
const editing = () => editor?.host.isConnected === true;
const inEditor = (key: ChatKey) => [...editor!.querySelectorAll('button')].find((node) => ['en', 'vi'].some((lang) => node.getAttribute('aria-label') === CHAT_STRINGS[lang as 'en'][key]));
const boxes = () => editor!.querySelectorAll('rect[fill="#000"]').length;
const items = ({ part }: Mounted) => [...part('menu')!.querySelectorAll<HTMLElement>('[role="menuitem"]')];
const released = (canvas: HTMLCanvasElement | undefined) => canvas?.width === 0;
const away = ({ part }: Mounted) => ['launcher', 'panel'].map((name) => part(name)!.hasAttribute('data-away'));

const chooseCapture = (mounted: Mounted) => {
  mounted.part('attach')!.click();
  items(mounted)[1]!.click();
};
/** The browser's prompt, allowed. */
async function allow() {
  const before = editor;
  prompts.shift()!(screen());
  await until(() => editing() && editor !== before, 'the editor');
}
async function add(mounted: Mounted, marks = 0) {
  for (let i = 0; i < marks; i++) inEditor('blackOut')!.click();
  inEditor('addToMessage')!.click();
  await until(() => !editing() && mounted.part('tray')!.getAttribute('data-state') === 'ready' && mounted.waiting() !== null, 'the picture waiting');
}
/** A capture with `marks` boxes, waiting. */
async function captured(mounted: Mounted, marks = 1) {
  chooseCapture(mounted);
  await allow();
  await add(mounted, marks);
}
async function pencil({ part }: Mounted) {
  const before = editor;
  part('file-edit')!.click();
  await until(() => editing() && editor !== before, 'the editor again');
}
const sent = async ({ chat }: Mounted, at = 0) => {
  await until(() => uploads(chat).length > at, 'the upload');
  return sentParts(uploads(chat)[at]!);
};
const pageOf = (parts: unknown[][]) => JSON.parse(parts.find(([name]) => name === 'capture')![1] as string) as { page: string; browser: string; site: unknown };

describe('the button beside the text box', () => {
  it.each<{ name: string; config: Partial<ChatConfig>; can: boolean; menu: boolean | null }>([
    { name: 'both switches on', config: { files: FILES, capture: true }, can: true, menu: true },
    { name: 'files alone', config: { files: FILES }, can: true, menu: false },
    { name: 'both on, where the browser cannot capture', config: { files: FILES, capture: true }, can: false, menu: false },
    { name: 'captures alone', config: { capture: true }, can: true, menu: null },
  ])('with $name', async ({ config, can, menu }) => {
    vi.mocked(pictures.canCapture).mockReturnValue(can);
    const picker = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => undefined);
    const mounted = await mountCaptures(undefined, { ...CHAT_CONFIG, ...config });
    const button = mounted.part('attach')!;
    expect(button.hidden).toBe(menu === null);
    expect([button.getAttribute('aria-haspopup'), button.getAttribute('aria-expanded')]).toEqual(menu ? ['menu', 'false'] : [null, null]);
    expect(mounted.element.canCapture).toBe(menu === true);
    if (menu === null) return;
    expect([button.title, button.getAttribute('aria-label')]).toEqual(Array(2).fill(menu ? 'More options' : 'Attach a file'));
    button.click();
    expect([picker.mock.calls.length, !mounted.part('menu')!.hidden]).toEqual([menu ? 0 : 1, menu]);
    if (!menu) return;
    items(mounted)[0]!.click();
    expect([picker.mock.calls.length, mounted.part('menu')!.hidden]).toEqual([1, true]);
  });

  it('a browser with no <dialog> is offered neither a capture nor the pencil', async () => {
    vi.stubGlobal('HTMLDialogElement', undefined);
    const mounted = await mountCaptures();
    await mounted.attach(photo('corner.jpeg'), 'corner.jpg');
    expect([mounted.element.canCapture, mounted.part('attach')!.title, mounted.part('file-edit')!.hidden]).toEqual([false, 'Attach a file', true]);
  });

  it('speaks Vietnamese', async () => {
    const mounted = await mountCaptures(undefined, CAPTURES, { lang: 'vi' });
    expect(mounted.part('attach')!.title).toBe('Tùy chọn khác');
    expect(items(mounted).map((item) => item.textContent)).toEqual(['Đính kèm tệp', 'Chụp màn hình']);
    await captured(mounted);
    expect(mounted.part('file-about')!.textContent).toBe('Ảnh chụp màn hìnhKèm thông tin trang');
    expect([input(mounted.root).placeholder, mounted.part('file-edit')!.title]).toEqual(['Bạn cần hỗ trợ gì?', 'Che thông tin riêng tư']);
  });

  it('its menu answers the keys a menu has', async () => {
    const mounted = await mountCaptures();
    const { root, part } = mounted;
    const press = (key: string, init: KeyboardEventInit = {}) => root.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init }));
    const open = () => {
      part('attach')!.focus();
      part('attach')!.click();
      expect([part('attach')!.getAttribute('aria-expanded'), root.activeElement!.textContent]).toEqual(['true', 'Attach a file']);
    };
    open();
    for (const [key, at] of [['ArrowDown', 1], ['ArrowDown', 0], ['ArrowUp', 1], ['Home', 0], ['End', 1], ['ArrowUp', 0]] as const) {
      press(key);
      expect(items(mounted).indexOf(root.activeElement as HTMLElement), key).toBe(at);
    }
    press('Escape');
    expect([part('menu')!.hidden, part('panel')!.hidden, root.activeElement]).toEqual([true, false, part('attach')]);
    open();
    press('Tab');
    expect([part('menu')!.hidden, root.activeElement]).toEqual([true, input(root)]);
    open();
    part('log')!.dispatchEvent(new Event('pointerdown', { bubbles: true, composed: true }));
    expect([part('menu')!.hidden, part('attach')!.getAttribute('aria-expanded')]).toEqual([true, 'false']);
    open();
    part('attach')!.click();
    expect(part('menu')!.hidden, 'a second click closes it').toBe(true);
  });

  it('an Enter held down neither sends nor opens the menu', async () => {
    const mounted = await mountCaptures();
    const { root, chat, part } = mounted;
    input(root).value = 'Half a thought';
    for (const on of [input(root), part('attach')!]) {
      const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, composed: true, cancelable: true });
      on.dispatchEvent(held);
      expect(held.defaultPrevented).toBe(true);
    }
    await settle();
    expect([texts(chat).length, input(root).value]).toEqual([0, 'Half a thought']);
  });
});

describe('capturing', () => {
  it.each([
    ['the menu', (mounted: Mounted) => chooseCapture(mounted)],
    ['captureScreen()', (mounted: Mounted) => void mounted.element.captureScreen()],
  ])('from %s the browser is asked inside the click, once, with the chat out of the picture and as it was', async (_, start) => {
    const mounted = await mountCaptures();
    const { element, root, part } = mounted;
    input(root).value = 'The total is wrong';
    start(mounted);
    expect(pictures.captureTab, 'nothing is awaited before it').toHaveBeenCalledTimes(1);
    expect([away(mounted), part('panel')!.hidden]).toEqual([[true, true], false]);
    start(mounted);
    await element.captureScreen();
    expect(pictures.captureTab).toHaveBeenCalledTimes(1);
    await allow();
    expect(away(mounted)).toEqual([false, false]);
    start(mounted);
    expect(pictures.captureTab, 'nor while the editor is open').toHaveBeenCalledTimes(1);
    inEditor('cancel')!.click();
    await until(() => !editing(), 'the editor closed');
    await settle();
    expect([mounted.waiting(), shown(root, 'file-note'), input(root).value, released(originals[0])]).toEqual([null, null, 'The total is wrong', true]);
  });

  it.each([
    ['en', 'The screen was not captured. You can attach a picture instead.'],
    ['vi', 'Chưa chụp được màn hình. Bạn có thể đính kèm một ảnh.'],
  ])('refused, it leaves one quiet line and the menu: %s', async (lang, words) => {
    const mounted = await mountCaptures(undefined, CAPTURES, { lang });
    const { root, part } = mounted;
    chooseCapture(mounted);
    prompts.shift()!(null);
    await until(() => shown(root, 'file-note') !== null, 'the line');
    expect([shown(root, 'file-note'), part('file-note')!.hasAttribute('data-soft'), part('live')!.textContent]).toEqual([words, true, words]);
    expect([away(mounted), editing(), root.activeElement]).toEqual([[false, false], false, part('attach')]);
    mounted.give('drop', [new File(['x'], 'movie.mp4')]);
    await until(() => shown(root, 'file-note') !== words, 'a refused file');
    expect(part('file-note')!.hasAttribute('data-soft'), 'which is a problem').toBe(false);
    chooseCapture(mounted);
    expect(prompts).toHaveLength(1);
  });

  it('an editor that cannot open ends the capture as not captured, and an attached picture stays', async () => {
    const mounted = await mountCaptures();
    vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(() => {
      throw new DOMException('no', 'InvalidStateError');
    });
    const done = mounted.element.captureScreen();
    prompts.shift()!(screen());
    await done;
    expect([shown(mounted.root, 'file-note'), editing(), released(originals[0])]).toEqual(['The screen was not captured. You can attach a picture instead.', false, true]);
    await mounted.attach(photo('corner.jpeg'), 'corner.jpg');
    mounted.part('file-edit')!.click();
    await until(() => shown(mounted.root, 'file-note') !== null, 'the line');
    expect([shown(mounted.root, 'file-note'), mounted.waiting()]).toEqual(['This file can’t be opened. It may be empty, damaged or of another type. Try another file.', 'corner.jpg']);
  });

  it('Add to message puts it above the text box, and it goes after the words with its page', async () => {
    const mounted = await mountCaptures();
    const { root, part, chat, submit, bubbles } = mounted;
    history.replaceState(null, '', '/orders/SO-2208?token=secret#paid');
    expect(input(root).placeholder).toBe('Write a message…');
    chooseCapture(mounted);
    history.replaceState(null, '', '/elsewhere');
    await allow();
    await add(mounted, 2);
    expect([part('file-about')!.textContent, part('file-preview')!.querySelector('canvas') !== null]).toEqual(['ScreenshotPage details included', true]);
    expect([input(root).placeholder, root.activeElement]).toEqual(['What do you need help with?', input(root)]);
    input(root).value = 'I paid twice';
    submit();
    const parts = await sent(mounted);
    expect(parts).toEqual([
      ['text', 'I paid twice'],
      ['capture', expect.any(String)],
      ['file', 'screenshot.png', 'image/png', 'covered:2'],
    ]);
    expect(pageOf(parts)).toEqual({ page: '/orders/SO-2208', browser: navigator.userAgent, window: `${innerWidth}x${innerHeight}`, language: navigator.language, site: null });
    await until(() => statusOf(bubbles()[0]!) === 'Sent', 'Sent');
    expect(bubbles()[0]!.querySelector("[part='picture']")!.getAttribute('aria-label')).toBe('Screenshot');
    expect(input(root).placeholder).toBe('Write a message…');
    expect(uploads(chat)).toHaveLength(1);
  });

  it('a covered copy over the size the chat takes is refused, and one made a JPEG to fit is named so', async () => {
    const mounted = await mountCaptures();
    const { root, waiting } = mounted;
    chooseCapture(mounted);
    await allow();
    vi.mocked(pictures.flatten).mockResolvedValueOnce(new Blob([new Uint8Array(FILES.max_bytes + 1)], { type: 'image/jpeg' }));
    inEditor('addToMessage')!.click();
    await until(() => shown(root, 'file-note') !== null, 'the refusal');
    expect([shown(root, 'file-note'), waiting(), released(originals[0])]).toEqual(['This file is too large. A file can be up to 5 MB.', null, true]);
    vi.mocked(pictures.flatten).mockResolvedValueOnce(new Blob(['small'], { type: 'image/jpeg' }));
    await captured(mounted);
    mounted.submit();
    expect((await sent(mounted)).at(-1)).toEqual(['file', 'screenshot.jpg', 'image/jpeg', 'small']);
  });
});

describe('the pencil', () => {
  it('opens a capture with its boxes still movable, and Cancel there, or a Retake refused, keeps the picture as it was', async () => {
    const mounted = await mountCaptures();
    await captured(mounted, 2);
    expect(mounted.part('file-edit')!.getAttribute('aria-label')).toBe('Hide private parts');
    await pencil(mounted);
    expect(boxes()).toBe(2);
    inEditor('blackOut')!.click();
    inEditor('retake')!.click();
    expect(away(mounted)).toEqual([true, true]);
    prompts.shift()!(null);
    await until(() => inEditor('retake')!.getAttribute('aria-disabled') === 'false', 'the refusal');
    expect([boxes(), away(mounted)]).toEqual([3, [false, false]]);
    inEditor('cancel')!.click();
    await until(() => !editing(), 'the editor closed');
    await settle();
    expect(mounted.root.activeElement).toBe(mounted.part('file-edit'));
    await pencil(mounted);
    expect(boxes(), 'as they were').toBe(2);
    await add(mounted, 1);
    mounted.submit();
    expect((await sent(mounted)).at(-1)!.at(-1)).toBe('covered:3');
  });

  it('a Retake brings the page it was taken on, and only when it is added', async () => {
    const mounted = await mountCaptures();
    const retake = async (page: string) => {
      await pencil(mounted);
      history.replaceState(null, '', page);
      inEditor('retake')!.click();
      prompts.shift()!(screen());
      await until(() => inEditor('retake')!.getAttribute('aria-disabled') === 'false', 'the new picture');
    };
    history.replaceState(null, '', '/first');
    await captured(mounted, 2);
    await retake('/second');
    expect(boxes()).toBe(0);
    inEditor('cancel')!.click();
    await settle();
    expect([released(originals[0]), released(originals[1])]).toEqual([false, true]);
    await retake('/third');
    await add(mounted);
    expect(released(originals[0]), 'the one it replaced').toBe(true);
    mounted.submit();
    const parts = await sent(mounted);
    expect([pageOf(parts).page, parts.at(-1)!.at(-1)]).toEqual(['/third', 'covered:0']);
  });

  it('is on an attached picture too, with captures off as well, which stays a file: no Retake and no page', async () => {
    const mounted = await mountCaptures(undefined, { ...CHAT_CONFIG, files: FILES });
    await mounted.attach(pdf());
    expect(mounted.part('file-edit')!.hidden, 'not on a document').toBe(true);
    await mounted.attach(photo('corner.of.table.jpeg'), 'corner.of.table.jpg');
    expect(input(mounted.root).placeholder).toBe('Write a message…');
    for (const [before, more] of [[0, 1], [1, 2]] as const) {
      await pencil(mounted);
      expect([boxes(), inEditor('retake'), editor!.textContent!.includes('Also sent')]).toEqual([before, undefined, false]);
      await add(mounted, more);
      expect(mounted.waiting()).toBe('corner.of.table.png');
    }
    mounted.submit();
    expect(await sent(mounted)).toEqual([
      ['text', ''],
      ['file', 'corner.of.table.png', 'image/png', 'covered:3'],
    ]);
  });

  it('a picture that can no longer be read says so and stays', async () => {
    const mounted = await mountCaptures();
    await mounted.attach(photo('corner.jpeg'), 'corner.jpg');
    decode.mockRejectedValue(new DOMException('no', 'InvalidStateError'));
    mounted.part('file-edit')!.click();
    await until(() => shown(mounted.root, 'file-note') !== null, 'the line');
    expect([editing(), mounted.waiting()]).toEqual([false, 'corner.jpg']);
  });
});

describe('only the covered copy exists after Send', () => {
  it.each<{ name: string; leave(mounted: Mounted): void | Promise<void> }>([
    { name: 'Send', leave: ({ submit }) => void submit() },
    { name: 'Remove', leave: ({ part }) => part('file-remove')!.click() },
    { name: 'a file in its place', leave: ({ attach }) => attach(pdf()) },
    { name: 'another capture in its place', leave: (mounted) => captured(mounted) },
  ])('$name releases the original at once', async ({ leave }) => {
    const mounted = await mountCaptures((call) => (isUpload(call) ? never() : undefined));
    await captured(mounted);
    expect(released(originals[0])).toBe(false);
    const left = leave(mounted);
    if (left) await left;
    expect(released(originals[0])).toBe(true);
  });

  it('Send while the pencil has it open closes the editor, whose picture is gone', async () => {
    const mounted = await mountCaptures((call) => (isUpload(call) ? never() : undefined));
    await captured(mounted);
    await pencil(mounted);
    mounted.submit();
    expect([editing(), released(originals[0]), mounted.waiting()]).toEqual([false, true, null]);
  });

  it.each([
    ['a refusal', false],
    ['Cancel', true],
  ])('%s gives it back covered: boxes can be added and none removed, and its page stays with it', async (_, cancelled) => {
    const mounted = await mountCaptures((call) => (isUpload(call) && uploads(mounted.chat).length === 1 ? (cancelled ? never() : problem(429, 'VISITOR_FILE_LIMIT')) : undefined));
    history.replaceState(null, '', '/first');
    await captured(mounted, 2);
    history.replaceState(null, '', '/later');
    const bubble = mounted.write('Look');
    const first = await sent(mounted);
    if (cancelled) bubble.querySelector<HTMLButtonElement>("[part='file-cancel']")!.click();
    await until(() => mounted.waiting() !== null, 'the picture back');
    expect([mounted.waiting(), input(mounted.root).value, mounted.bubbles().length]).toEqual(['Screenshot', 'Look', 0]);
    await pencil(mounted);
    expect([boxes(), inEditor('undo')!.getAttribute('aria-disabled')]).toEqual([0, 'true']);
    expect(await vi.mocked(decode).mock.lastCall![0].text(), 'read from the covered copy').toBe('covered:2');
    await add(mounted, 1);
    mounted.submit();
    const second = await sent(mounted, 1);
    expect([second[1], second[2]!.at(-1)]).toEqual([first[1], 'covered:1']);
  });

  it('a picture refused leaves alone the file that waits by then', async () => {
    let refuse!: () => void;
    const mounted = await mountCaptures((call) => (isUpload(call) ? new Promise((resolve) => (refuse = () => resolve(problem(429, 'VISITOR_FILE_LIMIT')))) : undefined));
    await captured(mounted);
    mounted.write('Look');
    await sent(mounted);
    await mounted.attach(pdf());
    refuse();
    await until(() => mounted.bubbles().length === 0, 'the refusal');
    expect(mounted.waiting()).toBe('invoice.pdf');
  });

  it('held until the visitor confirms, and tried again after a lost answer, it goes covered', async () => {
    const mounted = await mountCaptures(
      (call) => {
        if (call.path === 'session/verify/email') return answer(202, { expires_in_seconds: 600 });
        if (call.path === 'session/verify/email/confirm') return new Response(null, { status: 204 });
        return isUpload(call) && uploads(mounted.chat).length === 1 ? Promise.reject(new TypeError('Failed to fetch')) : undefined;
      },
      { ...VERIFY_FIRST, files: FILES, capture: true },
    );
    await captured(mounted);
    const bubble = mounted.write('Mine');
    await until(() => !sheetOf(mounted.root).hidden, 'the form');
    expect(released(originals[0])).toBe(true);
    await confirmByEmail(mounted.root);
    mounted.chat.streams[0]!.push('message', row(1, 'system', 'Verified as a•••@example.org'), 1);
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    bubble.querySelector<HTMLButtonElement>("[part='retry']")!.click();
    const [first, second] = [await sent(mounted), await sent(mounted, 1)];
    expect([first.at(-1)!.at(-1), second]).toEqual(['covered:1', first]);
  });

  it.each([
    { what: 'a capture', words: 'This chat no longer takes screen captures. You can still attach a picture.', left: { button: 'Attach a file', waiting: 'screenshot.png' } },
    { what: 'a file', words: 'This chat no longer takes files. You can still send messages.', left: { button: null, waiting: null } },
  ])('$what refused because its switch is off turns that off here', async ({ what, words, left }) => {
    const mounted = await mountCaptures((call) => (isUpload(call) && uploads(mounted.chat).length === 1 ? problem(409, 'VISITOR_FILES_OFF') : undefined));
    const { root, part, element } = mounted;
    if (what === 'a file') await mounted.attach(photo('corner.jpeg'), 'corner.jpg');
    else await captured(mounted);
    mounted.write('Look');
    await until(() => shown(root, 'file-note') !== null, 'the line');
    expect(shown(root, 'file-note')).toBe(words);
    expect([part('attach')!.hidden ? null : part('attach')!.title, mounted.waiting(), element.canCapture]).toEqual([left.button, left.waiting, false]);
    if (what === 'a file') return;
    // As a file, which is what the chat still takes.
    mounted.submit();
    expect(await sent(mounted, 1)).toEqual([
      ['text', 'Look'],
      ['file', 'screenshot.png', 'image/png', 'covered:1'],
    ]);
  });
});

describe('gone_when_the_person_changes', () => {
  const BY_A = { 'identity-token': siteToken('a') };
  const ENDS: Record<string, (mounted: Mounted) => void> = {
    'the site’s user signs out': ({ element }) => element.removeAttribute('identity-token'),
    'another user signs in': ({ element }) => element.setAttribute('identity-token', siteToken('b')),
    'endChat()': ({ element }) => element.endChat(),
    'the element taken out': ({ element }) => element.remove(),
    'the chat ended in a tab beside it': ({ chat }) => {
      // That tab clears the chat they share and closes it.
      for (const key of [`agentflow-chat:${PUBLIC_KEY}`, `agentflow-chat:${PUBLIC_KEY}:marks`]) {
        const oldValue = localStorage.getItem(key);
        localStorage.removeItem(key);
        window.dispatchEvent(new StorageEvent('storage', { key, oldValue, newValue: null, storageArea: localStorage }));
      }
      chat.streams.at(-1)?.push('closed', { reason: 'closed_by_visitor' });
    },
    'the page left and kept by the browser': () => void window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })),
  };
  const STATES: Record<string, (mounted: Mounted) => Promise<void>> = {
    'the prompt open': async (mounted) => chooseCapture(mounted),
    'the editor open': async (mounted) => {
      chooseCapture(mounted);
      await allow();
      inEditor('blackOut')!.click();
    },
    'a Retake’s prompt open': async (mounted) => {
      chooseCapture(mounted);
      await allow();
      inEditor('retake')!.click();
    },
    'one waiting': (mounted) => captured(mounted),
    'one open in the pencil’s editor': async (mounted) => {
      await captured(mounted);
      await pencil(mounted);
    },
    'one held for verification': async (mounted) => {
      await captured(mounted);
      mounted.write('Held words');
      await until(() => !sheetOf(mounted.root).hidden, 'the form');
    },
    'one going up': async (mounted) => {
      await captured(mounted);
      mounted.write('Sent words');
      await until(() => uploads(mounted.chat).length === 1, 'the upload');
    },
  };
  const cases = Object.keys(ENDS).flatMap((end) => Object.keys(STATES).map((state) => ({ end, state })));

  it.each(cases)('$end, with $state', async ({ end, state }) => {
    const held = state === 'one held for verification';
    // One held has no user yet: a chat with the site's token is verified, and holds nothing.
    const attributes: Record<string, string> = held && !end.includes('sign') ? {} : BY_A;
    const refusesIdentity: Route = (call) => (held && call.path === 'sessions' && (call.body as { identity_token?: string }).identity_token ? problem(401, 'CHAT_IDENTITY_INVALID') : undefined);
    const config = { ...CAPTURES, verify_methods: ['site', 'email_code'], verify_before_first_message: held };
    const mounted = await mountCaptures((call) => (isUpload(call) ? never() : refusesIdentity(call)), config, attributes);
    onTestFinished(() => mounted.element.remove());
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    if (end.includes('tab beside') && !held && state !== 'one going up') {
      // The chat they share is open here too.
      mounted.write('Hello');
      await until(() => mounted.chat.streams.length === 1, 'the stream');
    }
    await STATES[state]!(mounted);
    const signals = vi.mocked(pictures.captureTab).mock.calls.map(([signal]) => signal!);
    ENDS[end]!(mounted);
    await settle();
    expect([editing(), mounted.waiting(), traces(mounted)]).toEqual([false, null, []]);
    expect(originals.map(released), 'every uncovered picture').toEqual(originals.map(() => true));
    expect(away(mounted)).toEqual([false, false]);
    if (prompts.length > 0) {
      expect(signals.at(-1)!.aborted, 'the prompt’s answer is not waited for').toBe(true);
      prompts.shift()!(screen());
      await settle();
      expect([editing(), mounted.waiting(), released(originals.at(-1))]).toEqual([false, null, true]);
    }
    const goesOn = end === 'the element taken out' || end.startsWith('the page left');
    for (const call of uploads(mounted.chat)) expect(call.signal!.aborted, 'the upload').toBe(!goesOn);
    // Nothing of it is left to send, nor held in the way of the next person's own.
    if (!mounted.element.isConnected) document.body.append(mounted.element);
    if (mounted.part('panel')!.hidden) mounted.part('launcher')!.click();
    const before = uploads(mounted.chat).length;
    chooseCapture(mounted);
    await allow();
    expect(boxes()).toBe(0);
    expect(uploads(mounted.chat)).toHaveLength(before);
  });

  describe.each(['the element taken out', 'the page left and kept by the browser'])('%s', (exit) => {
    const leave = (mounted: Mounted) => ENDS[exit]!(mounted);
    const back = ({ element }: Mounted) => element.isConnected || document.body.append(element);
    /** Uploads wait for `answers`, one each, in order. */
    async function uploading(config: object = CAPTURES) {
      const answers: { ok(): void; refuse(status: number, code: string): void; lose(): void }[] = [];
      const mounted: Mounted = await mountCaptures((call) => {
        if (!isUpload(call)) return undefined;
        return new Promise<Response>((resolve, reject) =>
          answers.push({
            ok: () => resolve(answer(200, { position: 1 })),
            refuse: (status, code) => resolve(problem(status, code)),
            lose: () => reject(new TypeError('Failed to fetch')),
          }),
        );
      }, config);
      onTestFinished(() => mounted.element.remove());
      return { mounted, answers };
    }

    it('a message on its way arrives, once, and the text behind it after it, with its picture no longer drawn', async () => {
      const { mounted, answers } = await uploading();
      await captured(mounted);
      const bubble = mounted.write('Sent words');
      await until(() => answers.length === 1, 'the upload');
      mounted.write('And this');
      leave(mounted);
      await settle();
      expect([traces(mounted), input(mounted.root).value, shown(mounted.root, 'file-note')]).toEqual([[], '', null]);
      const line = () => bubble.querySelector("[part='file']")!.textContent;
      expect([statusOf(bubble), line()]).toEqual(['Sending…', 'Screenshot']);
      answers[0]!.ok();
      await until(() => texts(mounted.chat).length === 1, 'the text behind it');
      back(mounted);
      expect([uploads(mounted.chat).length, statusOf(bubble), line(), traces(mounted)]).toEqual([1, 'Sent', 'Screenshot sent', []]);
    });

    it.each<[string, (a: { refuse(status: number, code: string): void; lose(): void }) => void, string, number]>([
      ['its answer is lost', (a) => a.lose(), 'Send your last message and its file again.', 1],
      ['the server fails', (a) => a.refuse(500, 'INTERNAL'), 'Send your last message and its file again.', 1],
      ['it must be confirmed first', (a) => a.refuse(403, 'CHAT_VERIFICATION_REQUIRED'), 'Send your last message and its file again.', 0],
      ['the file is refused', (a) => a.refuse(429, 'VISITOR_FILE_LIMIT'), 'Too many files were sent. Try again later. You can still send messages.', 1],
    ])('when %s, its words come back without its picture, and the text behind it goes on or waits for the same', async (_, fail, line, posted) => {
      const { mounted, answers } = await uploading();
      await captured(mounted);
      mounted.write('Sent words');
      await until(() => answers.length === 1, 'the upload');
      mounted.write('And this');
      leave(mounted);
      fail(answers[0]!);
      await until(() => shown(mounted.root, 'file-note') !== null, 'the line');
      back(mounted);
      await settle();
      expect([input(mounted.root).value, mounted.waiting(), shown(mounted.root, 'file-note'), traces(mounted)]).toEqual(['Sent words', null, line, []]);
      expect([uploads(mounted.chat).length, texts(mounted.chat).length]).toEqual([1, posted]);
    });

    it('Cancel after it gives back the words alone', async () => {
      const { mounted, answers } = await uploading();
      await captured(mounted);
      const bubble = mounted.write('Sent words');
      await until(() => answers.length === 1, 'the upload');
      leave(mounted);
      await settle();
      back(mounted);
      bubble.querySelector<HTMLButtonElement>("[part='file-cancel']")!.click();
      expect([input(mounted.root).value, mounted.waiting()]).toEqual(['Sent words', null]);
    });

    it('words given back for a lost answer are taken out again when the log shows the message', async () => {
      const { mounted, answers } = await uploading();
      const { root, chat } = mounted;
      mounted.write('First');
      await until(() => chat.streams.length === 1, 'the stream');
      await captured(mounted);
      const id = mounted.write('Sent words').getAttribute('data-client-id');
      await until(() => answers.length === 1, 'the upload');
      leave(mounted);
      answers[0]!.lose();
      await until(() => input(root).value === 'Sent words', 'the words back');
      back(mounted);
      input(root).value += '\nand more';
      const streams = exit.startsWith('the element') ? 2 : 1;
      await until(() => chat.streams.length === streams, 'the stream again');
      chat.streams.at(-1)!.push('message', { ...row(2, 'visitor', 'Sent words', id), file: 'screenshot' }, 2);
      await until(() => input(root).value !== 'Sent words\nand more', 'the words taken out');
      expect([input(root).value, shown(root, 'file-note')]).toEqual(['and more', null]);
    });
  });

  it('the page left and kept while the chat opens gives back the words, for no request holds the picture yet', async () => {
    let open: (() => void) | undefined;
    const mounted: Mounted = await mountCaptures((call) => (call.path === 'sessions' ? new Promise((resolve) => (open = () => resolve(answer(200, { token: 'afv_1', expires_at: '2027-11-22T00:00:00Z' })))) : undefined));
    await captured(mounted);
    mounted.write('Sent words');
    await until(() => open !== undefined, 'the chat opening');
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    open!();
    await until(() => mounted.chat.streams.length === 1, 'the chat open');
    await settle();
    expect([input(mounted.root).value, shown(mounted.root, 'file-note'), uploads(mounted.chat).length, traces(mounted)]).toEqual([
      'Sent words',
      'Send your last message and its file again.',
      0,
      [],
    ]);
  });

  it.each([
    { name: 'are taken out again', typed: 'Sent words', left: '' },
    { name: 'stay when made into others since', typed: 'Sent words, twice', left: 'Sent words, twice' },
    { name: 'go alone when others were given back with them', behind: 'And this', typed: 'Sent words\nAnd this', left: 'And this' },
    { name: 'stay when changed, beside a picture given back with no words', behind: '', typed: 'Sent words, twice', left: 'Sent words, twice' },
    { name: 'are taken out after the page was left again', typed: 'Sent words', left: '', again: true },
    { name: 'stay when typed again after the visitor sent what was given back', typed: 'Sent words', left: 'Sent words', sentSince: true },
  ])('the words of a message Not sent when the page was left, which the log then shows, $name', async ({ behind, typed, left, again, sentSince }) => {
    const mounted = await mountCaptures((call) => (isUpload(call) ? problem(500, 'INTERNAL') : undefined));
    const { root, chat } = mounted;
    mounted.write('First');
    await until(() => chat.streams.length === 1, 'the stream');
    await captured(mounted);
    const bubble = mounted.write('Sent words');
    const id = bubble.getAttribute('data-client-id');
    await until(() => bubble.getAttribute('data-state') === 'failed', 'Not sent');
    if (behind !== undefined) {
      await captured(mounted);
      mounted.write(behind);
    }
    for (let i = 0; i < (again ? 2 : 1); i++) window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    expect([input(root).value, shown(root, 'file-note')]).toEqual([['Sent words', behind].filter(Boolean).join('\n'), 'Send your last message and its file again.']);
    if (sentSince) {
      mounted.write('Sent something else');
      await until(() => texts(chat).length === 2, 'the words sent');
    }
    input(root).value = typed;
    chat.streams.at(-1)!.push('message', { ...row(2, 'visitor', 'Sent words', id), file: 'screenshot' }, 2);
    await until(() => [...root.querySelectorAll("[data-position='2']")].length === 1, 'the row');
    expect(input(root).value).toBe(left);
    expect(shown(root, 'file-note'), 'the line goes unless another message still needs it').toBe(behind === undefined ? null : 'Send your last message and its file again.');
  });

  it.each([
    ['one waiting', 'en', 'Your file was not kept when you left the page. Add it again.'],
    ['the editor open', 'vi', 'Tệp của bạn không được giữ lại khi bạn rời trang. Hãy thêm lại.'],
  ])('the page left and kept, with words in the box and %s, says that the file was not kept: %s', async (state, lang, words) => {
    const mounted = await mountCaptures(undefined, CAPTURES, { lang });
    input(mounted.root).value = 'I paid twice';
    await STATES[state]!(mounted);
    for (let i = 0; i < 2; i++) window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    expect([input(mounted.root).value, mounted.waiting(), shown(mounted.root, 'file-note')]).toEqual(['I paid twice', null, words]);
  });

  it.each([
    ['not sent when the page is left', false],
    ['that fails after the page is left, behind another', true],
  ])('a picture %s holds up no text written after it', async (_, later) => {
    const mounted: Mounted = await mountCaptures((call) => {
      if (!isUpload(call)) return undefined;
      const failing = uploads(mounted.chat).length === (later ? 2 : 1);
      return new Promise((resolve) => arrive.push(() => resolve(failing ? problem(500, 'INTERNAL') : answer(200, { position: 1 }))));
    });
    const arrive: (() => void)[] = [];
    onTestFinished(() => mounted.element.remove());
    for (const text of later ? ['First', 'Second'] : ['Second']) {
      await captured(mounted);
      mounted.write(text);
    }
    mounted.write('And this');
    await until(() => arrive.length === 1, 'the upload');
    if (!later) {
      arrive[0]!();
      await until(() => mounted.bubbles()[0]!.getAttribute('data-state') === 'failed', 'Not sent');
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
    } else {
      mounted.element.remove();
      await settle();
      arrive[0]!();
      await until(() => arrive.length === 2, 'the second');
      arrive[1]!();
    }
    await until(() => texts(mounted.chat).length === 1, 'the text');
    expect(input(mounted.root).value).toBe('Second');
  });

  it('the element taken out while its chat opens, which fails, gives back the words and sends the text behind them', async () => {
    let fail: (() => void) | undefined;
    const mounted: Mounted = await mountCaptures((call) =>
      call.path === 'sessions' && !fail ? new Promise((resolve) => (fail = () => resolve(problem(500, 'INTERNAL')))) : undefined,
    );
    onTestFinished(() => mounted.element.remove());
    await captured(mounted);
    mounted.write('Sent words');
    mounted.write('And this');
    await until(() => fail !== undefined, 'the chat opening');
    mounted.element.remove();
    await settle();
    fail!();
    await until(() => texts(mounted.chat).length === 1, 'the text');
    expect([input(mounted.root).value, uploads(mounted.chat).length]).toEqual(['Sent words', 0]);
  });

  it.each([
    ['the element taken out', 2, ''],
    ['the page left and kept by the browser', 1, 'Second'],
  ])('%s with a picture queued behind the one on its way', async (exit, sentInAll, words) => {
    const arrive: (() => void)[] = [];
    const mounted = await mountCaptures((call) => (isUpload(call) ? new Promise((resolve) => arrive.push(() => resolve(answer(200, { position: 1 })))) : undefined));
    onTestFinished(() => mounted.element.remove());
    for (const text of ['First', 'Second']) {
      await captured(mounted);
      mounted.write(text);
    }
    await until(() => arrive.length === 1, 'the upload');
    ENDS[exit]!(mounted);
    await settle();
    expect([traces(mounted), input(mounted.root).value]).toEqual([[], words]);
    arrive[0]!();
    await settle();
    await until(() => uploads(mounted.chat).length === sentInAll, 'the uploads');
    expect(shown(mounted.root, 'file-note')).toBe(words ? 'Send your last message and its file again.' : null);
  });

  it('a chat ended in a tab beside it is gone here before this window has opened it', async () => {
    const mounted = await mountCaptures();
    await captured(mounted);
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    ENDS['the chat ended in a tab beside it']!(mounted);
    await settle();
    expect([mounted.waiting(), originals.map(released)]).toEqual([null, [true]]);
  });

  it('a chat ended in a tab beside it while the editor is open over a closed window opens it, and says so', async () => {
    const mounted = await mountCaptures();
    const { part, root, element } = mounted;
    mounted.write('Hello');
    await until(() => mounted.chat.streams.length === 1, 'the stream');
    part('close')!.click();
    void element.captureScreen();
    await allow();
    ENDS['the chat ended in a tab beside it']!(mounted);
    await until(() => shown(root, 'notice') !== null, 'the end told by the stream too');
    expect([editing(), part('panel')!.hidden, shown(root, 'file-note')]).toEqual([false, false, 'The chat ended, so your file was not sent. Attach it again.']);
  });

  it('an element moved in the page keeps what waits', async () => {
    const mounted = await mountCaptures();
    await captured(mounted);
    document.body.append(mounted.element);
    await settle();
    expect([mounted.waiting(), released(originals[0])]).toEqual(['Screenshot', false]);
  });

  it('captureScreen() resolves when the chat is left with the prompt still open, and the next keeps the chat out of its picture', async () => {
    const mounted = await mountCaptures();
    const { element } = mounted;
    const done = vi.fn();
    void element.captureScreen().then(done);
    element.endChat();
    void element.captureScreen();
    await settle();
    expect([done.mock.calls.length, prompts.length, away(mounted)]).toEqual([1, 2, [true, true]]);
  });

  it('a chat closed in another tab that is not the one open here takes nothing', async () => {
    const mounted = await mountCaptures();
    mounted.write('Hello');
    await until(() => mounted.chat.streams.length === 1, 'the stream');
    await captured(mounted);
    window.dispatchEvent(new StorageEvent('storage', { key: `agentflow-chat:${PUBLIC_KEY}`, oldValue: 'afv_old', newValue: null, storageArea: localStorage }));
    await settle();
    expect(mounted.waiting()).toBe('Screenshot');
  });

  it('a picture the pencil is still reading is not kept once the chat is left', async () => {
    const mounted = await mountCaptures();
    await mounted.attach(photo('corner.jpeg'), 'corner.jpg');
    let read!: () => void;
    decode.mockImplementation(() => new Promise((resolve) => (read = () => resolve({ width: 777, height: 600, close: () => undefined }))));
    const made = vi.spyOn(document, 'createElement');
    mounted.part('file-edit')!.click();
    mounted.element.endChat();
    read();
    await settle();
    const canvases = made.mock.results.map(({ value }) => value as HTMLElement).filter((node) => node instanceof HTMLCanvasElement);
    expect([canvases.length > 0, canvases.every(released), editing()]).toEqual([true, true, false]);
  });

  it('a chat found to be another user’s ends the capture under way, and keeps what was waiting', async () => {
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}`, 'afv_9');
    let refuse: (() => void) | undefined;
    const mounted = await mountCaptures(
      (call) => (call.path === 'session/identity' ? new Promise<Response>((resolve) => (refuse = () => resolve(problem(409, 'CHAT_IDENTITY_ALREADY_SET')))) : undefined),
      { ...CAPTURES, verify_methods: ['site', 'email_code'] },
      { 'identity-token': siteToken('b') },
    );
    mounted.write('words one');
    await until(() => refuse !== undefined, 'the identity given');
    await mounted.attach(pdf());
    void mounted.element.captureScreen();
    await allow();
    localStorage.setItem(`agentflow-chat:${PUBLIC_KEY}:marks`, JSON.stringify({ resentIds: [], hasEmail: true, verified: true, siteSub: 'a' }));
    refuse!();
    await until(() => texts(mounted.chat).length === 1, 'the message in a new chat');
    expect([editing(), originals.map(released), mounted.waiting()]).toEqual([false, [true], 'invoice.pdf']);
  });

  it('files turned off while a capture is under way end it', async () => {
    let config: object = CAPTURES;
    let lose: (() => void) | undefined;
    const mounted = await mountCaptures((call) => {
      if (call.path === 'config') return config === CAPTURES ? undefined : answer(200, config);
      return call.path === 'messages' && !lose ? new Promise<Response>((_, reject) => (lose = () => reject(new TypeError('Failed to fetch')))) : undefined;
    });
    mounted.write('Hello');
    await until(() => lose !== undefined, 'the post');
    void mounted.element.captureScreen();
    await allow();
    config = CHAT_CONFIG;
    lose!();
    await until(() => !editing(), 'the editor closed');
    expect([originals.map(released), mounted.waiting()]).toEqual([[true], null]);
  });
});

describe('what a site can call', () => {
  it('captureScreen() resolves once the visitor has added, cancelled or refused', async () => {
    const mounted = await mountCaptures();
    for (const leave of [() => add(mounted), async () => inEditor('cancel')!.click(), null]) {
      const done = vi.fn();
      void mounted.element.captureScreen().then(done);
      await settle();
      expect(done).not.toHaveBeenCalled();
      if (leave) {
        await allow();
        expect(done).not.toHaveBeenCalled();
        await leave();
      } else prompts.shift()!(null);
      await until(() => done.mock.calls.length === 1, 'the end');
    }
  });

  it('with the chat closed it opens at Add to message with the picture in it, and stays closed on Cancel', async () => {
    const mounted = await mountCaptures(undefined, CAPTURES, {}, false);
    const { element, root, part } = mounted;
    void element.captureScreen();
    await allow();
    inEditor('cancel')!.click();
    await settle();
    expect(part('panel')!.hidden).toBe(true);
    void element.captureScreen();
    await allow();
    expect(part('panel')!.hidden).toBe(true);
    await add(mounted);
    expect([part('panel')!.hidden, mounted.waiting(), root.activeElement]).toEqual([false, 'Screenshot', input(root)]);
  });

  it('with the chat closed a refusal opens it, or the site’s button would seem to do nothing', async () => {
    const mounted = await mountCaptures(undefined, CAPTURES, {}, false);
    void mounted.element.captureScreen();
    prompts.shift()!(null);
    await until(() => !mounted.part('panel')!.hidden, 'the chat open');
    expect(shown(mounted.root, 'file-note')).toBe('The screen was not captured. You can attach a picture instead.');
  });

  it('a file already waiting is replaced only at Add to message', async () => {
    const mounted = await mountCaptures();
    await mounted.attach(pdf());
    void mounted.element.captureScreen();
    await allow();
    expect(mounted.waiting()).toBe('invoice.pdf');
    await add(mounted);
    expect(mounted.waiting()).toBe('Screenshot');
  });

  it('with captures off it warns once and does nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { element, part } = await mountCaptures(undefined, { ...CHAT_CONFIG, files: FILES }, {}, false);
    for (let i = 0; i < 2; i++) await element.captureScreen();
    expect(warn.mock.calls).toEqual([[expect.stringMatching(/^agentflow-chat: .*captur/)]]);
    expect([part('panel')!.hidden, vi.mocked(pictures.captureTab).mock.calls.length]).toEqual([true, 0]);
  });

  it.each([
    ['on a phone', false],
    ['before the settings load', true],
  ])('%s it opens the chat, ready to attach, and says that it can capture once it can', async (_, early) => {
    vi.mocked(pictures.canCapture).mockReturnValue(early);
    let load!: () => void;
    const loading = new Promise<void>((resolve) => (load = resolve));
    const ready = vi.fn();
    document.addEventListener(READY, ready);
    onTestFinished(() => document.removeEventListener(READY, ready));
    let asked: Promise<void> | undefined;
    const define = vi.spyOn(document.body, 'append').mockImplementationOnce(function (this: HTMLElement, ...nodes) {
      HTMLElement.prototype.append.call(this, ...nodes);
      const element = nodes[0] as Mounted['element'];
      expect(element.canCapture).toBe(false);
      asked = element.captureScreen();
      load();
    });
    if (!early) define.mockRestore();
    const { element, part, root } = await mountCaptures((call) => (call.path === 'config' && early ? loading.then(() => answer(200, CAPTURES)) : undefined), CAPTURES, {}, false);
    await (asked ?? element.captureScreen());
    await until(() => !part('panel')!.hidden, 'the chat open');
    expect([part('attach')!.hidden, root.activeElement, vi.mocked(pictures.captureTab).mock.calls.length]).toEqual([false, input(root), 0]);
    expect([element.canCapture, ready.mock.calls.length]).toEqual([early, early ? 1 : 0]);
    if (early) expect(ready.mock.calls[0]![0]).toMatchObject({ target: element, bubbles: true, composed: true });
  });
});

describe('the page a capture names', () => {
  const details = async (mounted: Mounted) => {
    await captured(mounted);
    mounted.submit();
    const parts = await sent(mounted, uploads(mounted.chat).length);
    const json = parts.find(([name]) => name === 'capture')![1] as string;
    return { json, ...pageOf(parts) };
  };
  const bytes = (text: string) => new TextEncoder().encode(text).length;

  it.each([
    ['//evil.example/x', '/evil.example/x'],
    ['/\\evil.example', '/evil.example'],
    ['srcdoc', '/'],
    [`/${'a'.repeat(509)}%E1%BB%87`, `/${'a'.repeat(509)}`],
    [`/${'a'.repeat(600)}`, `/${'a'.repeat(511)}`],
    ['/100%', '/100%'],
  ])('the path %s is told as %s', (pathname, page) => {
    expect(pageDetails(null, { pathname }).page).toBe(page);
  });

  it('what the site adds goes with it, the last call whole, and the fullest still fits what the server takes', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(`"${'\\'.repeat(900)}`);
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('x'.repeat(80));
    history.replaceState(null, '', `/${'a'.repeat(900)}`);
    const mounted = await mountCaptures();
    mounted.element.setPageContext({ release: '1.0', old: 'gone' });
    mounted.element.setPageContext({ release: 'shop 5.2', plan: undefined, cart: 'C-1', lone: '\ud800', note: 'ệ'.repeat(995) });
    const first = await details(mounted);
    expect(first.site).toEqual({ release: 'shop 5.2', values: { cart: 'C-1', lone: '\ufffd', note: 'ệ'.repeat(995) } });
    expect(bytes(JSON.stringify(first.site))).toBeGreaterThan(3000);
    expect(bytes(first.json)).toBeLessThanOrEqual(4096);
    mounted.element.setPageContext({ cart: 'C-2' });
    expect((await details(mounted)).site).toEqual({ release: null, values: { cart: 'C-2' } });
  });

  it.each<[string, unknown]>([
    ['more than 20 values', Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`v${i}`, 'x']))],
    ['more than 3 KB', { note: 'ệ'.repeat(1024) }],
    ['a value that is not text', { total: 12 }],
    ['a NUL', { note: 'a\0b' }],
    ['a NUL in a name', { 'a\0b': 'note' }],
    ['no object', null],
    [
      'a getter that throws',
      {
        get total() {
          throw new Error('not ready');
        },
      },
    ],
  ])('%s: one warning, and nothing kept, what was there before included', async (_, context) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const mounted = await mountCaptures();
    mounted.element.setPageContext({ release: 'shop 5.2' });
    mounted.element.setPageContext(context as Record<string, string>);
    expect(warn).toHaveBeenCalledTimes(1);
    expect((await details(mounted)).site).toBeNull();
  });

  it('20 values beside the release are kept', async () => {
    const mounted = await mountCaptures();
    mounted.element.setPageContext({ release: 'r', ...Object.fromEntries(Array.from({ length: 20 }, (_, i) => [`v${i}`, 'x'])) });
    expect(Object.keys(((await details(mounted)).site as { values: object }).values)).toHaveLength(20);
  });
});
