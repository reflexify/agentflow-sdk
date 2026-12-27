import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mark } from '../src/capture/index.js';
import { flatten } from '../src/capture/picture.js';
import { openEditor, type Edited, type EditorOptions } from '../src/chat/editor.js';
import { CHAT_STRINGS, type ChatKey, type ChatLanguage } from '../src/chat/strings.js';

vi.mock('../src/capture/picture.js', async (original) => ({ ...(await original<object>()), flatten: vi.fn() }));

const SIZE = { width: 1000, height: 500 };
const COVERED = new Blob(['covered'], { type: 'image/png' });
const box = (id: number, x: number, y: number, w: number, h: number): Mark => ({ id, kind: 'box', x, y, w, h });
const canvas = () => Object.assign(document.createElement('canvas'), { width: 2000, height: 1000 });

let root: ShadowRoot;
let stop: AbortController;
/** The pointers the browser has captured: jsdom captures none. */
const captured = new Set<number>();

beforeEach(() => {
  stop = new AbortController();
  captured.clear();
  vi.mocked(flatten).mockReset().mockResolvedValue(COVERED);
  const attach = Element.prototype.attachShadow;
  vi.spyOn(Element.prototype, 'attachShadow').mockImplementation(function (this: Element, init) {
    root = attach.call(this, init);
    return root;
  });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, SIZE.width, SIZE.height));
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation((id) => void captured.add(id));
  vi.spyOn(Element.prototype, 'hasPointerCapture').mockImplementation((id) => captured.has(id));
});

afterEach(() => {
  stop.abort();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

function open(options: Partial<EditorOptions> = {}, lang: ChatLanguage = 'en') {
  const picture = canvas();
  const answer = openEditor({ picture, marks: [], t: (key) => CHAT_STRINGS[lang][key], signal: stop.signal, ...options });
  return { picture: options.picture ?? picture, answer };
}

const host = () => root.host as HTMLElement;
const dialog = () => root.querySelector('dialog')!;
const stage = () => root.querySelector<HTMLElement>('[role="application"]')!;
const button = (key: ChatKey, lang: ChatLanguage = 'en') => {
  const found = [...root.querySelectorAll('button')].find((node) => node.getAttribute('aria-label') === CHAT_STRINGS[lang][key]);
  if (!found) throw new Error(`No button ${key}`);
  return found;
};
/** A click with no `detail` is the keyboard's. */
const click = (key: ChatKey, detail = 1, lang: ChatLanguage = 'en') => button(key, lang).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail }));
const off = (key: ChatKey) => button(key).getAttribute('aria-disabled') === 'true';
const pointer = (type: string, x: number, y: number, init: PointerEventInit = {}, on: Element = stage()) =>
  on.dispatchEvent(new PointerEvent(type, { pointerId: 1, buttons: 1, pointerType: 'mouse', clientX: x, clientY: y, bubbles: true, composed: true, ...init }));
function drag(from: [number, number], ...to: [number, number][]) {
  pointer('pointerdown', ...from);
  for (const point of to) pointer('pointermove', ...point);
  pointer('pointerup', ...(to.at(-1) ?? from), { buttons: 0 });
}
const near = (mark: Mark) => Object.fromEntries(Object.entries(mark).map(([k, v]) => [k, typeof v === 'number' ? expect.closeTo(v) : v]));
const boxes = () => root.querySelectorAll('rect[fill="#000"]').length;
const settled = async () => void (await new Promise((resolve) => setTimeout(resolve)));

async function add(answer: Promise<Edited | null>): Promise<Edited> {
  click('addToMessage');
  const edited = await answer;
  if (!edited) throw new Error('No picture');
  return edited;
}

describe('the editor', () => {
  it('answers with its picture, the marks and the copy they are painted into', async () => {
    const { answer, picture } = open();
    click('arrow', 0);
    expect(root.activeElement).toBe(stage());
    const edited = await add(answer);
    expect(edited.marks).toEqual([expect.objectContaining({ id: 1, kind: 'arrow' })]);
    expect(edited.picture).toBe(picture);
    expect(edited.covered).toBe(COVERED);
    expect(vi.mocked(flatten).mock.calls).toEqual([[picture, edited.marks]]);
  });

  it('undo takes back one change at a time, down to the marks it opened with', async () => {
    const first = box(4, 0.1, 0.2, 0.2, 0.2);
    const { answer } = open({ marks: [first] });
    expect(off('undo')).toBe(true);
    // By its bottom right corner, past the top left one and back: one step.
    pointer('pointerdown', 200, 150);
    pointer('pointerup', 200, 150, { buttons: 0 });
    drag([300, 200], [50, 50], [400, 250]);
    drag([600, 300], [800, 400]);
    expect(boxes()).toBe(2);
    click('undo');
    expect(boxes()).toBe(1);
    click('undo');
    expect(off('undo')).toBe(true);
    expect((await add(answer)).marks).toEqual([first]);
  });

  it.each<[string, () => void]>([
    ['a phone’s Back', () => dialog().dispatchEvent(new Event('cancel', { cancelable: true }))],
    ['Cancel', () => click('cancel')],
    ['Close', () => click('closePanel')],
    ['the signal', () => stop.abort()],
    ['a site that takes it out of the page', () => host().remove()],
    ['a site that swaps the whole page', () => document.body.replaceWith(document.createElement('body'))],
  ])('%s answers null, lets the picture go and gives the focus back, even while the picture is being made', async (_, leave) => {
    for (const making of [false, true]) {
      stop = new AbortController();
      vi.mocked(flatten).mockReturnValue(new Promise(() => {}));
      const opener = document.body.appendChild(document.createElement('button'));
      opener.focus();
      const { answer, picture } = open();
      expect(host().parentNode).toBe(document.body);
      if (making) click('addToMessage');
      leave();
      expect(await answer).toBeNull();
      expect(picture.parentNode).toBeNull();
      expect(host().isConnected).toBe(false);
      if (opener.isConnected) expect(document.activeElement).toBe(opener);
    }
  });

  it.each<[string, () => void]>([
    ['the browser has no <dialog>', () => vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(() => { throw new TypeError('not a function'); })],
    ['the site will not have it in its page', () => vi.spyOn(document.body, 'append').mockImplementation(() => { throw new Error('refused'); })],
    ['the browser cannot watch its size', () => vi.stubGlobal('ResizeObserver', undefined)],
  ])('leaves nothing behind when %s', async (_, breaks) => {
    const [added, removed] = [vi.spyOn(window, 'addEventListener'), vi.spyOn(window, 'removeEventListener')];
    breaks();
    const { answer, picture } = open();
    await expect(answer).rejects.toThrow();
    vi.unstubAllGlobals();
    expect([document.body.childElementCount, picture.parentNode]).toEqual([0, null]);
    const ofIts = (calls: unknown[][]) => calls.map(([type, listener]) => [type, listener]);
    expect(ofIts(removed.mock.calls)).toEqual(expect.arrayContaining(ofIts(added.mock.calls)));
  });

  it('does not open once the signal has aborted', async () => {
    stop.abort();
    expect(await open().answer).toBeNull();
    expect(document.body.childElementCount).toBe(0);
  });

  it('nothing changes while the picture is made', async () => {
    let done = (_: Blob) => {};
    vi.mocked(flatten).mockReturnValue(new Promise((resolve) => (done = resolve)));
    const retake = vi.fn(async () => canvas());
    const { answer } = open({ retake });
    drag([100, 100], [300, 200]);
    click('addToMessage');
    drag([500, 250], [700, 350]);
    for (const name of ['blackOut', 'arrow', 'undo', 'zoomIn', 'retake', 'addToMessage'] as const) click(name, 0);
    expect(boxes()).toBe(1);
    expect(retake).not.toHaveBeenCalled();
    expect(flatten).toHaveBeenCalledTimes(1);
    done(COVERED);
    expect((await answer)?.marks).toEqual([near(box(1, 0.1, 0.2, 0.2, 0.2))]);
  });

  it.each<[ChatLanguage, string]>([
    ['en', 'The picture was not added. It is still here with your changes, so you can try again.'],
    ['vi', 'Chưa thêm được ảnh. Ảnh và các chỉnh sửa vẫn còn, bạn có thể thử lại.'],
  ])('a picture that cannot be made keeps the editor open and says so: %s', async (lang, words) => {
    vi.mocked(flatten).mockRejectedValueOnce(new Error('No 2D canvas'));
    const { answer } = open({}, lang);
    const alert = () => root.querySelector('[role="alert"]')!;
    drag([100, 100], [300, 200]);
    click('addToMessage', 1, lang);
    await settled();
    expect(alert().textContent).toBe(words);
    expect(boxes()).toBe(1);
    click('addToMessage', 1, lang);
    expect(alert().textContent).toBe('');
    expect((await answer)?.marks).toHaveLength(1);
  });

  it('a capture says what else is sent and can be taken again; any other picture does neither', () => {
    const also = () => root.textContent!.includes(CHAT_STRINGS.en.alsoSent);
    open({ retake: async () => null });
    expect(also()).toBe(true);
    expect(button('retake')).toBeTruthy();
    open();
    expect(also()).toBe(false);
    expect(() => button('retake')).toThrow();
  });

  it('a retake asks in the click itself, out of the picture’s way, and starts afresh', async () => {
    let taken = (_: HTMLCanvasElement | null) => {};
    const retake = vi.fn(() => {
      expect(dialog().hidden, 'the editor is not in the capture').toBe(true);
      return new Promise<HTMLCanvasElement | null>((resolve) => (taken = resolve));
    });
    const { answer, picture } = open({ retake });
    drag([100, 100], [300, 200]);
    click('zoomIn');
    click('retake');
    expect(retake).toHaveBeenCalledTimes(1);
    const next = canvas();
    taken(next);
    await settled();
    expect(dialog().hidden).toBe(false);
    expect(picture.parentNode).toBeNull();
    expect(boxes()).toBe(0);
    expect(off('undo')).toBe(true);
    expect(root.querySelector('output')!.textContent).toBe('100%');
    expect(await add(answer)).toEqual({ picture: next, marks: [], covered: COVERED });
  });

  it.each<[string, () => Promise<null>]>([
    ['refused', async () => null],
    ['at once broken', () => {
      throw new Error('no capture');
    }],
    ['broken', () => Promise.reject(new Error('no capture'))],
  ])('a %s retake keeps the picture and every mark, one under the pointer too', async (_, retake) => {
    const { answer, picture } = open({ retake });
    drag([100, 100], [300, 200]);
    pointer('pointerdown', 500, 250);
    pointer('pointermove', 700, 350);
    click('retake');
    await settled();
    expect(dialog().hidden).toBe(false);
    expect(root.activeElement).toBe(button('retake'));
    const edited = await add(answer);
    expect(edited.picture).toBe(picture);
    expect(edited.marks).toEqual([near(box(1, 0.1, 0.2, 0.2, 0.2)), near(box(2, 0.5, 0.5, 0.2, 0.2))]);
  });

  it('a capture that ends after the editor was closed is shown nowhere', async () => {
    let taken = (_: HTMLCanvasElement | null) => {};
    const { answer } = open({ retake: () => new Promise((resolve) => (taken = resolve)) });
    click('retake');
    stop.abort();
    expect(await answer).toBeNull();
    const late = canvas();
    taken(late);
    await settled();
    expect(late.parentNode).toBeNull();
  });

  it('no picture is made while a box is being drawn, whatever another finger or a key does', () => {
    open();
    pointer('pointerdown', 100, 100);
    pointer('pointermove', 300, 200);
    click('blackOut', 0);
    pointer('pointerdown', 900, 400, { pointerId: 2 }, button('addToMessage'));
    click('addToMessage');
    expect(off('addToMessage')).toBe(true);
    expect(flatten).not.toHaveBeenCalled();
    pointer('pointerup', 300, 200, { buttons: 0 });
    expect(off('addToMessage')).toBe(false);
  });

  it.each<[string, () => void]>([
    ['the capture is lost', () => pointer('lostpointercapture', 400, 300)],
    ['the browser takes the drag over', () => pointer('pointercancel', 0, 0)],
  ])('a box whose release never came is covered as it was last drawn when %s', async (_, next) => {
    const { answer } = open();
    pointer('pointerdown', 100, 100);
    pointer('pointermove', 300, 200);
    next();
    expect((await add(answer)).marks).toEqual([near(box(1, 0.1, 0.2, 0.2, 0.2))]);
  });

  it.each<[string, () => void]>([
    ['a click', () => drag([100, 100])],
    ['a press with Ctrl, which opens the menu on a Mac', () => {
      pointer('pointerdown', 100, 100, { ctrlKey: true });
      pointer('pointermove', 300, 200);
    }],
    ['the second button', () => {
      pointer('pointerdown', 100, 100, { button: 2, buttons: 2 });
      pointer('pointermove', 300, 200, { buttons: 2 });
    }],
  ])('%s adds nothing', (_, act) => {
    open();
    act();
    expect(boxes()).toBe(0);
    expect(off('undo')).toBe(true);
  });

  it('with Move on, the pointer changes no mark, and 100% puts it away', () => {
    const { picture } = open({ marks: [box(1, 0.1, 0.2, 0.2, 0.2)] });
    expect(button('move').hidden).toBe(true);
    expect(off('zoomOut')).toBe(true);
    drag([200, 150]);
    click('zoomIn');
    click('move');
    drag([500, 250], [700, 350]);
    expect(boxes()).toBe(1);
    expect(picture.isConnected).toBe(true);
    click('zoomOut');
    expect(button('move').hidden).toBe(true);
    drag([500, 250], [700, 350]);
    expect(boxes()).toBe(2);
    for (let i = 0; i < 4; i++) click('zoomIn');
    expect(off('zoomIn')).toBe(true);
    expect(root.querySelector('output')!.textContent).toBe('400%');
  });

  it('a finger has larger handles than a mouse', () => {
    for (const [pointerType, count] of [['touch', 1], ['mouse', 2]] as const) {
      open({ marks: [box(1, 0.1, 0.2, 0.2, 0.2)] });
      drag([200, 150]);
      pointer('pointerdown', 312, 212, { pointerType });
      pointer('pointermove', 400, 300, { pointerType });
      pointer('pointerup', 400, 300, { pointerType, buttons: 0 });
      expect(boxes(), pointerType).toBe(count);
      stop.abort();
      stop = new AbortController();
    }
  });

  it('the wheel does not reach the page behind, but with Ctrl, or a pinch, it enlarges the page', () => {
    open();
    const wheel = (ctrlKey: boolean) => stage().dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey, bubbles: true, composed: true, cancelable: true }));
    expect(wheel(false)).toBe(false);
    expect(wheel(true)).toBe(true);
  });

  it('arrows lie over boxes, as in the picture that is sent', () => {
    open();
    click('arrow', 0);
    click('blackOut', 0);
    const arrow = root.querySelector('path[stroke="#e5484d"]')!;
    expect(root.querySelector('rect[fill="#000"]')!.compareDocumentPosition(arrow)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('a site that listens for a press outside its own dialog hears none', () => {
    const heard: string[] = [];
    const listen = (event: Event) => void heard.push(event.type);
    const types = ['pointerdown', 'mousedown', 'touchstart', 'click', 'focusin', 'focusout'];
    for (const type of types) window.addEventListener(type, listen);
    open();
    for (const type of types) stage().dispatchEvent(new MouseEvent(type, { bubbles: true, composed: true }));
    expect(heard).toEqual([]);
    for (const type of types) window.removeEventListener(type, listen);
  });
});
