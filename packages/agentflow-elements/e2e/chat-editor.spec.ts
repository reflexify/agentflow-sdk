import { expect, test, type Locator, type Page } from '@playwright/test';
import type { Edited, EditorOptions } from '../src/chat/editor.js';
import type { ChatLanguage } from '../src/chat/strings.js';

type Rect = { left: number; top: number; right: number; bottom: number };
type Point = { x: number; y: number };
interface Held {
  root: ShadowRoot;
  picture: HTMLCanvasElement;
  colours: Uint8ClampedArray;
  answer: Promise<Edited | null>;
  heard: string[];
  violations: string[];
  /** Ends the retake that is under way, with no new picture. */
  retaken: () => void;
}

/** In the picture's pixels. The browser places what it draws to 1/64 of a pixel on screen. */
const MEASURING_ERROR = 0.1;
/** A scroll stops on a whole pixel, so what has been scrolled can be up to one away. */
const SCROLLED = 1;

const HOSTILE = `
  * { box-sizing: content-box !important; font: 40px/3 fantasy !important; letter-spacing: 9px !important; color: red !important; transition: all 9s !important; }
  html { font-size: 31px; direction: rtl; --afc-bg: red; --afc-fg: red; }
  dialog, dialog[open] { width: 90px !important; padding: 77px !important; background: lime !important; opacity: 0.3 !important; }
  dialog::backdrop { background: red !important; }
  button, canvas, svg, p, h2 { display: none !important; margin: 50px !important; }
  body > * { display: none !important; visibility: hidden !important; opacity: 0 !important; transform: scale(0.2) !important; filter: blur(9px) !important; pointer-events: none !important; --afc-bg: red !important; }
  body > dialog { display: block !important; visibility: visible !important; opacity: 1 !important; transform: none !important; }
`;
/** Refuses inline styles and scripts, and every picture there is. */
const POLICY = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self' ws:; img-src 'none'; require-trusted-types-for 'script'";

async function visit(page: Page, { css = '', mode = 'open' }: { css?: string; mode?: ShadowRootMode } = {}) {
  await page.addInitScript((mode) => {
    const attach = Element.prototype.attachShadow;
    const kept = { heard: [], violations: [] } as unknown as Held;
    Object.assign(window, { held: kept });
    // Playwright looks into no closed root.
    Element.prototype.attachShadow = function (init) {
      return (kept.root = attach.call(this, { ...init, mode: mode === 'open' ? 'open' : init.mode }));
    };
    addEventListener('securitypolicyviolation', (event) => kept.violations.push(event.violatedDirective));
  }, mode);
  await page.route('**/site.css', (route) => route.fulfill({ contentType: 'text/css', body: css }));
  await page.route('**/site', (route) =>
    route.fulfill({
      contentType: 'text/html',
      headers: { 'content-security-policy': POLICY },
      body: `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hanoi Bicycle Rental</title>
        <link rel="stylesheet" href="/site.css"><h1>Order SO-2208</h1><p>Paid with a card</p><button id="opener">Hide</button><dialog id="theirs"><input id="field"></dialog>`,
    }),
  );
  await page.goto('/site');
}

/** Opens it over a picture of noise, the same on every run and black nowhere. */
async function open(page: Page, { width = 1000, height = 800, lang = 'en', capture = true, accent = '#8a3b12' }: { width?: number; height?: number; lang?: ChatLanguage; capture?: boolean; accent?: string } = {}) {
  await page.evaluate(
    async ([width, height, lang, capture, accent, editorPath, stringsPath]) => {
      const { openEditor } = (await import(editorPath)) as { openEditor: (options: EditorOptions) => Promise<Edited | null> };
      const { CHAT_STRINGS } = (await import(stringsPath)) as typeof import('../src/chat/strings.js');
      const kept = (window as unknown as { held: Held }).held;
      const picture = Object.assign(document.createElement('canvas'), { width, height });
      const context = picture.getContext('2d')!;
      const image = context.createImageData(width, height);
      let state = 20_261_224;
      for (let i = 0; i < image.data.length; i++) {
        state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
        image.data[i] = i % 4 === 3 ? 255 : 1 + ((state >>> 16) % 255);
      }
      context.putImageData(image, 0, 0);
      const answer = openEditor({
        picture,
        marks: [],
        t: (key) => CHAT_STRINGS[lang][key],
        lang,
        accent,
        signal: new AbortController().signal,
        ...(capture ? { retake: () => new Promise<null>((resolve) => (kept.retaken = () => resolve(null))) } : {}),
      });
      Object.assign(kept, { picture, colours: image.data, answer });
    },
    [width, height, lang, capture, accent, '/src/chat/editor.ts', '/src/chat/strings.ts'] as const,
  );
  const dialog = page.getByRole('dialog', { name: lang === 'en' ? 'Hide anything private' : 'Che thông tin riêng tư' });
  return {
    dialog,
    picture: dialog.locator('canvas'),
    stage: dialog.getByRole('application'),
    view: dialog.locator('.view'),
    boxes: dialog.locator('svg rect[fill="#000"]'),
    button: (name: string) => dialog.getByRole('button', { name, exact: true }),
  };
}

const onScreen = (shown: Locator): Promise<Rect> =>
  shown.evaluate((element) => {
    const { left, top, right, bottom } = element.getBoundingClientRect();
    return { left, top, right, bottom };
  });

const middle = async (shown: Locator): Promise<Point> => {
  const { left, top, right, bottom } = await onScreen(shown);
  return { x: (left + right) / 2, y: (top + bottom) / 2 };
};
/** The marks that it answers with; null when the visitor left. */
const answered = (page: Page) => page.evaluate(async () => (await (window as unknown as { held: Held }).held.answer)?.marks ?? null);

async function expectAt(box: Locator, expected: Rect, away = 0.5) {
  await expect(async () => {
    const shown = await onScreen(box);
    for (const side of ['left', 'top', 'right', 'bottom'] as const) {
      expect(Math.abs(shown[side] - expected[side]), side).toBeLessThanOrEqual(away);
    }
  }).toPass({ timeout: 5_000 });
}

async function drag(page: Page, from: Point, to: Point, steps = 5) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps });
  await page.mouse.up();
}

/** What the boxes on screen cover, against the copy that is sent: every pixel they touch is black, every other as it was. */
async function wrongPixels(page: Page, press: () => Promise<void>) {
  const covered = await page.evaluate(() => {
    const { root, picture } = (window as unknown as { held: Held }).held;
    const shown = picture.getBoundingClientRect();
    const [across, down] = [picture.width / shown.width, picture.height / shown.height];
    return [...root.querySelectorAll('rect[fill="#000"]')].map((node) => {
      const { left, top, right, bottom } = node.getBoundingClientRect();
      return { left: (left - shown.left) * across, top: (top - shown.top) * down, right: (right - shown.left) * across, bottom: (bottom - shown.top) * down };
    });
  });
  await press();
  return page.evaluate(
    async ([covered, error]) => {
      const { answer, colours, picture } = (window as unknown as { held: Held }).held;
      const edited = await answer;
      if (!edited || edited.picture !== picture || edited.marks.length !== covered.length) throw new Error('Not what was shown');
      const sent = await createImageBitmap(edited.covered);
      const canvas = new OffscreenCanvas(sent.width, sent.height);
      const context = canvas.getContext('2d')!;
      context.drawImage(sent, 0, 0);
      const { data } = context.getImageData(0, 0, sent.width, sent.height);
      const touches = (x: number, y: number, margin: number) =>
        covered.some((box) => x + 1 > box.left + margin && x < box.right - margin && y + 1 > box.top + margin && y < box.bottom - margin);
      const wrong = { size: [sent.width, sent.height], notBlack: 0, changed: 0 };
      for (let i = 0; i < data.length; i += 4) {
        const [x, y] = [(i / 4) % sent.width, Math.floor(i / 4 / sent.width)];
        const black = data[i] === 0 && data[i + 1] === 0 && data[i + 2] === 0 && data[i + 3] === 255;
        if (black && touches(x, y, -error)) continue;
        if (touches(x, y, error)) wrong.notBlack++;
        else if ([0, 1, 2, 3].some((channel) => data[i + channel] !== colours[i + channel])) wrong.changed++;
      }
      return wrong;
    },
    [covered, MEASURING_ERROR] as const,
  );
}

for (const [zoom, presses] of [[100, 0], [150, 1], [200, 2], [400, 4]] as const) {
  test(`at ${zoom}% a box covers in the sent picture just what it covers on screen`, async ({ page }) => {
    await visit(page);
    const { picture, boxes, button, view, dialog } = await open(page);
    const fitted = await onScreen(picture);
    for (let i = 0; i < presses; i++) await button('Zoom in').click();
    await expect(dialog.locator('output')).toHaveText(`${zoom}%`);
    const shown = await onScreen(picture);
    const frame = await onScreen(view);
    expect(shown.right - shown.left).toBeCloseTo((zoom / 100) * (fitted.right - fitted.left), 0);
    const point = (x: number, y: number): Point => ({
      x: Math.round(frame.left + x * (frame.right - frame.left)),
      y: Math.round(frame.top + y * (frame.bottom - frame.top)),
    });
    const [start, end, corner] = [point(0.2, 0.25), point(0.5, 0.45), point(0.43, 0.61)];
    const box = boxes.first();
    // The four pixels next to its left side, where no handle reaches.
    const beside = () => page.screenshot({ clip: { x: start.x - 4, y: Math.round((start.y + end.y) / 2) - 5, width: 4, height: 10 } });
    await still(page);
    const uncovered = await beside();
    await drag(page, start, end);
    expect((await beside()).equals(uncovered), 'its outline hides nothing that is sent').toBe(true);
    await expectAt(box, { left: start.x, top: start.y, right: end.x, bottom: end.y });
    await drag(page, end, corner);
    await expectAt(box, { left: start.x, top: start.y, right: corner.x, bottom: corner.y });
    const [middle, by] = [point(0.31, 0.43), { x: 132, y: 74 }];
    await drag(page, middle, { x: middle.x + by.x, y: middle.y + by.y });
    await expectAt(box, { left: start.x + by.x, top: start.y + by.y, right: corner.x + by.x, bottom: corner.y + by.y });

    if (zoom > 100) {
      // The second box covers what only a scroll can show, and its drag goes on through another one.
      const far = { x: Math.round(frame.right - 40), y: Math.round(frame.bottom - 40) };
      const { width, height } = { width: shown.right - shown.left, height: shown.bottom - shown.top };
      await page.mouse.move(far.x, far.y);
      await page.mouse.wheel(4000, 4000);
      await expectAt(picture, { left: frame.right - width, top: frame.bottom - height, right: frame.right, bottom: frame.bottom }, SCROLLED);
      await page.mouse.down();
      await page.mouse.move(far.x - 90, far.y - 60, { steps: 5 });
      await page.mouse.wheel(0, -50);
      await expectAt(picture, { left: frame.right - width, top: frame.bottom - height + 50, right: frame.right, bottom: frame.bottom + 50 }, SCROLLED);
      await page.mouse.move(far.x - 100, far.y - 70);
      await page.mouse.up();
      await expect(boxes).toHaveCount(2);
      await expectAt(boxes.nth(1), { left: far.x - 100, top: far.y - 70, right: far.x, bottom: far.y + 50 }, SCROLLED);
      await page.keyboard.press('Shift+Tab');
      // Shown where it was put, or as much as fits of it.
      await expect(box).toBeInViewport({ ratio: zoom < 400 ? 1 : 0.1 });
    }
    expect(await wrongPixels(page, () => button('Add to message').click())).toEqual({ size: [1000, 800], notBlack: 0, changed: 0 });
  });
}

test('a zoom goes to the box that is selected, and to the middle where none is', async ({ page }) => {
  await visit(page);
  const { picture, boxes, button, view } = await open(page);
  const frame = await onScreen(view);
  const middleOf = ({ left, top, right, bottom }: Rect): Point => ({ x: (left + right) / 2, y: (top + bottom) / 2 });
  const expectMiddle = (shown: Locator) =>
    // Again after a resize, which draws the boxes anew: one that has just been replaced has no place.
    expect(async () => {
      const [is, wanted] = [middleOf(await onScreen(shown)), middleOf(frame)];
      // Each of the two steps stops on a whole pixel, and the second enlarges what the first is off by.
      expect(Math.max(Math.abs(is.x - wanted.x), Math.abs(is.y - wanted.y))).toBeLessThanOrEqual(2 * SCROLLED);
    }).toPass({ timeout: 5_000 });
  await button('Zoom in').click();
  await button('Zoom in').click();
  await expectMiddle(picture);
  await button('Zoom out').click();
  await button('Zoom out').click();
  const at = { x: Math.round(frame.left + 0.3 * (frame.right - frame.left)), y: Math.round(frame.top + 0.6 * (frame.bottom - frame.top)) };
  await drag(page, at, { x: at.x + 40, y: at.y + 30 });
  await button('Zoom in').click();
  await button('Zoom in').click();
  await expectMiddle(boxes.first());
});

/** Every element's place and what it is painted with. */
const look = (page: Page) =>
  page.evaluate(() => {
    const { root } = (window as unknown as { held: Held }).held;
    return [...root.querySelectorAll('*')].map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      const { color, backgroundColor, font, letterSpacing, direction, opacity, visibility, filter, transform, transition, display, pointerEvents } = getComputedStyle(node);
      return { node: node.nodeName, x, y, width, height, color, backgroundColor, font, letterSpacing, direction, opacity, visibility, filter, transform, transition, display, pointerEvents };
    });
  });
const still = (page: Page) => page.evaluate(() => Promise.all((window as unknown as { held: Held }).held.root.querySelector('dialog')!.getAnimations().map(({ finished }) => finished)).then(() => {}));

test('a site can neither look into it nor change its look, and it opens over the site’s own dialog under a strict policy', async ({ page, context }) => {
  await visit(page, { mode: 'closed' });
  await open(page);
  await still(page);
  const plain = await look(page);
  expect(plain.length).toBeGreaterThan(30);

  const site = await context.newPage();
  await visit(site, { css: HOSTILE, mode: 'closed' });
  await site.evaluate(() => {
    document.querySelector<HTMLDialogElement>('#theirs')!.showModal();
    document.querySelector<HTMLElement>('#field')!.focus();
    const { heard } = (window as unknown as { held: Held }).held;
    for (const type of ['keydown', 'keyup', 'click', 'pointerdown', 'focusin']) document.addEventListener(type, (event) => heard.push(event.type));
  });
  await open(site);
  await still(site);
  expect(await look(site)).toEqual(plain);
  const found = await site.evaluate(() => {
    const host = document.body.lastElementChild!;
    return { root: host.shadowRoot, onTop: document.elementFromPoint(innerWidth / 2, innerHeight / 2) === host, canvases: document.querySelectorAll('canvas').length };
  });
  expect(found).toEqual({ root: null, onTop: true, canvases: 0 });

  // The keyboard alone, from the first tool to a covered picture, with none of it heard by the site.
  await site.keyboard.press('Enter');
  await site.keyboard.press('ArrowRight');
  await site.keyboard.press('Shift+ArrowDown');
  for (let i = 0; i < 2; i++) await site.keyboard.press('Tab');
  expect(await site.evaluate(() => (window as unknown as { held: Held }).held.heard)).toEqual([]);
  expect(await wrongPixels(site, () => site.keyboard.press('Enter'))).toEqual({ size: [1000, 800], notBlack: 0, changed: 0 });
  const after = await site.evaluate(() => {
    const { violations } = (window as unknown as { held: Held }).held;
    return { violations, focus: document.activeElement!.id, theirs: document.querySelector<HTMLDialogElement>('#theirs')!.open };
  });
  expect(after).toEqual({ violations: [], focus: 'field', theirs: true });
});

test('Escape leaves it, once, and gives the focus back', async ({ page }) => {
  await visit(page);
  await page.evaluate(() => {
    document.querySelector<HTMLDialogElement>('#theirs')!.showModal();
    document.querySelector<HTMLElement>('#field')!.focus();
  });
  const { dialog, button } = await open(page);
  await expect(button('Black out')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await page.evaluate(async () => (await (window as unknown as { held: Held }).held.answer) === null)).toBe(true);
  await expect(page.locator('#field')).toBeFocused();
});

for (const [lang, words] of [
  ['en', ['Hide anything private', 'Black out', 'Arrow', 'Undo', '100%', 'Retake', 'Drag over anything private to hide it, and drag a corner to resize the box. What is under it is never sent.', 'Also sent: this page’s address, your browser and details this website adds.', 'Cancel', 'Add to message']],
  ['vi', ['Che thông tin riêng tư', 'Che thông tin', 'Mũi tên', 'Hoàn tác', '100%', 'Chụp lại', 'Kéo để che thông tin riêng tư, kéo góc ô che để chỉnh kích thước. Phần đã che không được gửi đi.', 'Gửi kèm: địa chỉ trang này, trình duyệt của bạn và thông tin do trang web này bổ sung.', 'Hủy', 'Thêm vào tin nhắn']],
] as const) {
  test(`a small laptop shows all of it without a scroll, and a phone on its side a picture large enough to work on: ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await visit(page);
    const { dialog, picture } = await open(page, { width: 1280, height: 720, lang });
    expect((await dialog.innerText()).split('\n').map((line) => line.trim()).filter(Boolean)).toEqual(words);
    await expect(dialog).toHaveAttribute('lang', lang);
    expect(await dialog.locator('.card').evaluate((card) => card.scrollHeight - card.clientHeight)).toBe(0);
    await page.setViewportSize({ width: 844, height: 331 });
    await expect(async () => {
      const { top, bottom } = await onScreen(picture);
      expect(bottom - top).toBeGreaterThanOrEqual(238);
    }).toPass({ timeout: 5_000 });
  });

  test(`a phone shows Add to message without a scroll, and its Move tool leaves no mark: ${lang}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await visit(page);
    const { dialog, picture, boxes, button, view, stage } = await open(page, { width: 390, height: 1600, lang, capture: false });
    const [black, undo, add] = [words[1], words[3], words[9]];
    await expect(button(add)).toBeInViewport({ ratio: 1 });
    const card = dialog.locator('.card');
    expect(await card.evaluate((node) => [node.scrollTop, node.scrollWidth - node.clientWidth])).toEqual([0, 0]);
    for (const control of await dialog.getByRole('button').all()) {
      const { width, height } = (await control.boundingBox())!;
      expect(Math.min(width, height), await control.getAttribute('aria-label') ?? '').toBeGreaterThanOrEqual(44);
    }

    const zoomIn = button(lang === 'en' ? 'Zoom in' : 'Phóng to');
    const move = button(lang === 'en' ? 'Move' : 'Di chuyển');
    await zoomIn.click();
    await zoomIn.click();
    await move.click();
    await card.evaluate((node) => void (node.scrollTop = 0));
    const before = await onScreen(picture);
    const { left, top } = await onScreen(view);
    const [from, to] = [{ x: Math.round(left + 160), y: Math.round(top + 280) }, { x: Math.round(left + 110), y: Math.round(top + 180) }];
    // So slowly that each move is less than half a pixel.
    await drag(page, from, to, 250);
    await expectAt(picture, { left: before.left - 50, top: before.top - 100, right: before.right - 50, bottom: before.bottom - 100 }, SCROLLED);
    await expect(boxes).toHaveCount(0);

    await button(black).click();
    await view.evaluate((node) => void (node.scrollTop = node.scrollHeight));
    await drag(page, from, to);
    await expect(boxes).toHaveCount(1);
    // The box is far down the picture: a change to it from the top has to show itself.
    const toTop = () => view.evaluate((node) => void (node.scrollTop = 0));
    const scrollTop = () => view.evaluate((node) => node.scrollTop);
    await stage.evaluate((node: HTMLElement) => node.focus({ preventScroll: true }));
    await toTop();
    await page.keyboard.press('Delete');
    await expect(boxes).toHaveCount(0);
    expect(await scrollTop()).toBeGreaterThan(100);
    await toTop();
    await button(undo).click();
    await expect(boxes).toHaveCount(1);
    expect(await scrollTop()).toBeGreaterThan(100);
  });
}

test('a very wide picture has room to be enlarged in', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await visit(page);
  const { picture, view, button } = await open(page, { width: 2000, height: 200, capture: false });
  const height = async (node: Locator) => node.evaluate((element) => element.getBoundingClientRect().height);
  const thin = await height(picture);
  for (let i = 0; i < 4; i++) await button('Zoom in').click();
  expect(await height(picture)).toBeCloseTo(4 * thin, 0);
  expect(await height(view)).toBeGreaterThanOrEqual(4 * thin - 1);
});

test('a very tall picture scrolls under the buttons, which stay', async ({ page }) => {
  await visit(page);
  const { dialog, picture, button } = await open(page, { width: 300, height: 2400 });
  const add = button('Add to message');
  await expect(add).toBeInViewport({ ratio: 1 });
  const { left, top } = await onScreen(picture);
  await page.mouse.move(left + 100, top + 100);
  await page.mouse.wheel(0, 4000);
  const [about, bottom] = [dialog.locator('.about'), async () => (await onScreen(picture)).bottom];
  await expect.poll(bottom).toBeLessThanOrEqual((await onScreen(about)).top);
  await expect(add).toBeInViewport({ ratio: 1 });
});

test('the page behind does not scroll with the wheel', async ({ page }) => {
  await visit(page, { css: 'body { height: 5000px }' });
  const { picture } = await open(page);
  await still(page);
  const { left, top } = await onScreen(picture);
  for (const at of [{ x: left + 50, y: top + 50 }, { x: 4, y: 4 }]) {
    await page.mouse.move(at.x, at.y);
    await page.mouse.wheel(0, 400);
  }
  // A wheel's scroll comes frames later, so one that should come is waited for after them.
  await page.keyboard.press('Escape');
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBeLessThanOrEqual(100);
});

for (const [motion, count] of [['no-preference', 1], ['reduce', 0]] as const) {
  test(`with prefers-reduced-motion: ${motion} it opens with ${count} animations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await visit(page);
    await page.evaluate(() => {
      const show = HTMLDialogElement.prototype.showModal;
      HTMLDialogElement.prototype.showModal = function () {
        show.call(this);
        (window as unknown as { held: Held }).held.heard.push(...this.getAnimations().map(() => 'animation'));
      };
    });
    await open(page);
    expect(await page.evaluate(() => (window as unknown as { held: Held }).held.heard.length)).toBe(count);
  });
}

/** What npm `focus-trap` does by default, active in the site's own dialog. */
const trapFocus = (page: Page) =>
  page.evaluate(() => {
    const theirs = document.querySelector<HTMLDialogElement>('#theirs')!;
    theirs.showModal();
    const refuse = (event: Event) => {
      if (theirs.contains(event.target as Node)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      (window as unknown as { held: Held }).held.heard.push(event.type);
      if (event.type === 'focusin') document.querySelector<HTMLElement>('#field')!.focus();
    };
    for (const type of ['focusin', 'mousedown', 'touchstart', 'click']) document.addEventListener(type, refuse, { capture: true, passive: false });
  });

test.describe('with a touch screen', () => {
  test.use({ hasTouch: true });

  test('under a site’s focus trap its buttons answer the mouse, a finger and the keyboard', async ({ page }) => {
    await visit(page);
    await trapFocus(page);
    const { dialog, boxes, button, stage } = await open(page);
    const zoom = dialog.locator('output');
    await button('Zoom in').click();
    await expect(zoom).toHaveText('150%');
    await button('Zoom out').tap();
    await expect(zoom).toHaveText('100%');
    // Pressed on one button and let go on another: neither.
    await drag(page, await middle(button('Zoom in')), await middle(button('Cancel')));
    await expect(zoom).toHaveText('100%');
    // A second mouse button goes down where the first one did not.
    const [add, zoomIn] = [await middle(button('Add to message')), await middle(button('Zoom in'))];
    await page.mouse.move(add.x, add.y);
    await page.mouse.down({ button: 'right' });
    await page.mouse.move(zoomIn.x, zoomIn.y);
    await page.mouse.down();
    await page.mouse.up();
    await page.mouse.up({ button: 'right' });
    await expect(dialog.locator('.card')).toHaveAttribute('aria-busy', 'false');
    await button('Black out').focus();
    await page.keyboard.press('Enter');
    await expect(boxes).toHaveCount(1);
    await expect(stage).toBeFocused();
    await button('Zoom in').click();
    await expect(zoom).toHaveText('150%');
    await button('Undo').focus();
    await page.keyboard.press('Space');
    await expect(boxes).toHaveCount(0);
    expect(await wrongPixels(page, () => button('Add to message').tap())).toEqual({ size: [1000, 800], notBlack: 0, changed: 0 });
    expect(await page.evaluate(() => (window as unknown as { held: Held }).held.heard)).toEqual([]);
    await open(page);
    await button('Cancel').click();
    await expect(dialog).toHaveCount(0);
  });

  test('a finger draws a box where the browser would else scroll', async ({ page, browserName, context }) => {
    test.skip(browserName !== 'chromium', 'Playwright can move a finger in Chromium alone');
    await page.setViewportSize({ width: 390, height: 500 });
    await visit(page);
    const { boxes, view } = await open(page, { width: 390, height: 1600 });
    const { left, top } = await onScreen(view);
    const [x, y] = [Math.round(left + 80), Math.round(top + 200)];
    const finger = await context.newCDPSession(page);
    const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: Point) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
    await touch('touchStart', { x, y });
    for (let i = 1; i <= 10; i++) await touch('touchMove', { x: x + 10 * i, y: y - 15 * i });
    await touch('touchEnd');
    await expectAt(boxes.first(), { left: x, top: y - 150, right: x + 100, bottom: y });
  });

  for (const lang of ['en', 'vi'] as const) {
    test(`a phone on its side has large buttons and Add to message in view: ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width: 844, height: 390 });
      await visit(page);
      const { dialog } = await open(page, { width: 844, height: 390, lang });
      const add = dialog.locator('.add');
      await expect(add).toBeInViewport({ ratio: 1 });
      expect(await dialog.locator('.card').evaluate((node) => [node.scrollTop, node.scrollWidth - node.clientWidth])).toEqual([0, 0]);
      const { bottom } = await onScreen(add);
      expect(await add.evaluate((node, y) => (node.getRootNode() as ShadowRoot).elementFromPoint(node.getBoundingClientRect().x + 20, y - 4)?.closest('button') === node, bottom)).toBe(true);
      for (const control of await dialog.getByRole('button').all()) {
        const { width, height } = (await control.boundingBox())!;
        expect(Math.min(width, height), (await control.getAttribute('aria-label')) ?? '').toBeGreaterThanOrEqual(44);
      }
    });
  }
});

for (const display of ['flex', 'grid']) {
  test(`nothing on a page laid out as ${display} moves, and a retake sees the page alone`, async ({ page }) => {
    await visit(page, { css: `body { display: ${display}; gap: 40px; min-height: 90vh; justify-content: space-between; align-content: space-between; }` });
    const places = () =>
      page.evaluate(() =>
        [...document.body.children].slice(0, 3).map((node) => {
          const { x, y, width, height } = node.getBoundingClientRect();
          return [x, y, width, height];
        }),
      );
    const [before, alone] = [await places(), await page.screenshot()];
    const { button } = await open(page);
    expect(await places()).toEqual(before);
    await button('Retake').click();
    // Nor does Escape close it now.
    await page.keyboard.press('Escape');
    expect(await places()).toEqual(before);
    expect((await page.screenshot()).equals(alone)).toBe(true);
    await page.evaluate(() => (window as unknown as { held: Held }).held.retaken());
    await expect(button('Retake')).toBeFocused();
  });
}

test('the site hears nothing of the Escape that closes it, and hears the next', async ({ page }) => {
  await visit(page);
  await page.evaluate(() => {
    const theirs = document.querySelector<HTMLDialogElement>('#theirs')!;
    theirs.showModal();
    document.addEventListener('keyup', ({ key }) => key === 'Escape' && theirs.close());
  });
  const { dialog } = await open(page);
  const theirs = () => page.evaluate(() => document.querySelector<HTMLDialogElement>('#theirs')!.open);
  // The second `down` is the key held.
  for (let i = 0; i < 2; i++) await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await expect(dialog).toHaveCount(0);
  expect(await theirs()).toBe(true);
  await page.keyboard.press('Escape');
  expect(await theirs()).toBe(false);
});

test('the chosen tool is marked with any accent, in the dark and in forced colours', async ({ page }) => {
  for (const media of [{ colorScheme: 'dark' }, { colorScheme: 'light', forcedColors: 'active' }] as const) {
    await page.emulateMedia(media);
    await visit(page);
    const { dialog, button } = await open(page, { accent: '#000000' });
    await still(page);
    const arrow = button('Arrow');
    const clip = (await arrow.boundingBox())!;
    const plain = await page.screenshot({ clip });
    await arrow.click();
    await page.mouse.move(2, 2);
    await expect(arrow).toHaveAttribute('aria-pressed', 'true');
    expect((await page.screenshot({ clip })).equals(plain)).toBe(false);
    const colour = (node: Locator) => node.evaluate((element) => getComputedStyle(element).color);
    expect(await colour(arrow)).toBe(await colour(dialog.locator('.card')));
  }
});

test('the buttons leave room for the picture’s focus ring', async ({ page }) => {
  await visit(page);
  const { dialog } = await open(page);
  const [frame, foot] = [await onScreen(dialog.locator('.frame')), await onScreen(dialog.locator('.foot'))];
  // 2 px of ring, 2 px away.
  expect(foot.top - frame.bottom).toBeGreaterThanOrEqual(4);
});

test('a script of the site can press nothing, remove no box and end no drag', async ({ page }) => {
  await visit(page);
  const { dialog, view, boxes, button, stage } = await open(page);
  const { left, top } = await onScreen(view);
  const [start, end] = [{ x: Math.round(left + 100), y: Math.round(top + 100) }, { x: Math.round(left + 260), y: Math.round(top + 200) }];
  const covered = { left: start.x, top: start.y, right: end.x, bottom: end.y };
  const names = ['Black out', 'Arrow', 'Undo', 'Zoom in', 'Retake', 'Cancel', 'Close', 'Add to message'];
  const places = await Promise.all(names.map((name) => middle(button(name))));
  const attack = () =>
    page.evaluate(
      ([places, start, end]) => {
        const host = document.body.lastElementChild as HTMLElement;
        const init = { bubbles: true, composed: true, cancelable: true, pointerId: 1, isPrimary: true, pointerType: 'mouse' };
        const at = (type: string, { x, y }: Point, more: PointerEventInit = {}) => {
          for (const on of [host, document.body]) on.dispatchEvent(new PointerEvent(type, { ...init, clientX: x, clientY: y, ...more }));
        };
        for (const type of ['keydown', 'keypress', 'keyup']) {
          for (const key of ['Tab', 'ArrowRight', 'Delete', 'Backspace', 'Enter', ' ', 'Escape']) {
            for (const on of [host, document.body, document.documentElement]) on.dispatchEvent(new KeyboardEvent(type, { ...init, key }));
          }
        }
        for (const place of [...places, start]) {
          for (const detail of [0, 1]) {
            at('pointerdown', place, { buttons: 1 });
            at('mousedown', place, { buttons: 1 });
            at('pointermove', end, { buttons: 1 });
            at('pointerup', end);
            at('click', place, { detail });
          }
        }
        at('pointermove', start, { buttons: 0 });
        host.click();
      },
      [places, start, end] as const,
    );

  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 20, start.y + 20);
  await attack();
  await page.mouse.move(end.x, end.y);
  await page.mouse.up();
  await expectAt(boxes.first(), covered);
  // With the box selected and the picture focused, then with the focus on Add, and with the visitor's own press on it.
  await expect(stage).toBeFocused();
  await attack();
  await expect(stage).toBeFocused();
  await button('Add to message').focus();
  await attack();
  await expect(button('Add to message')).toBeFocused();
  const add = await middle(button('Add to message'));
  await page.mouse.move(add.x, add.y);
  await page.mouse.down();
  await attack();
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await expect(dialog.locator('.card')).toHaveAttribute('aria-busy', 'false');
  await expect(dialog.locator('output')).toHaveText('100%');
  await expect(boxes).toHaveCount(1);
  await expect(dialog.locator('svg path[stroke="#e5484d"]')).toHaveCount(0);
  await expectAt(boxes.first(), covered);
  expect(await wrongPixels(page, () => button('Add to message').click())).toEqual({ size: [1000, 800], notBlack: 0, changed: 0 });
});

test('the keyboard places, chooses, moves, resizes and removes a mark, and Tab goes round every control', async ({ page }) => {
  await visit(page);
  const { stage, button, boxes } = await open(page);
  const names = ['Arrow', 'Undo', 'Zoom out', 'Zoom in', 'Retake', 'Picture', 'Cancel', 'Add to message', 'Close', 'Black out'];
  const focus = () => page.evaluate(() => (window as unknown as { held: Held }).held.root.activeElement?.getAttribute('aria-label'));
  const seen: unknown[] = [];
  for (const _ of names) {
    await page.keyboard.press('Tab');
    seen.push(await focus());
  }
  expect(seen).toEqual(names);
  await page.keyboard.press('Shift+Tab');
  await expect(button('Close')).toBeFocused();
  await page.keyboard.press('Tab');

  await page.keyboard.press('Enter');
  await expect(stage).toBeFocused();
  for (const key of ['ArrowRight', 'Shift+ArrowDown']) await page.keyboard.press(key);
  for (const _ of [1, 2]) {
    await button('Arrow').focus();
    await page.keyboard.press('Enter');
  }
  await page.keyboard.press('Delete');
  // The first mark, not the next control.
  await page.keyboard.press('Tab');
  await expect(stage).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  // With Move on, no key changes a mark.
  await button('Zoom in').click();
  await button('Move').click();
  await stage.evaluate((node: HTMLElement) => node.focus());
  for (const key of ['ArrowDown', 'Delete']) await page.keyboard.press(key);
  await expect(boxes).toHaveCount(1);
  await button('Add to message').click();
  const near = (numbers: object) => Object.fromEntries(Object.entries(numbers).map(([name, value]) => [name, expect.closeTo(value)]));
  expect(await answered(page)).toEqual([
    { kind: 'box', ...near({ id: 1, x: 0.4, y: 0.46, w: 0.2, h: 0.09 }) },
    { kind: 'arrow', ...near({ id: 2, x: 0.6, y: 0.6, x2: 0.5, y2: 0.5 }) },
  ]);
});

test('while the picture is made no key changes it, and Escape still leaves', async ({ page }) => {
  await visit(page);
  await page.evaluate(() => void (HTMLCanvasElement.prototype.toBlob = () => {}));
  const { dialog, boxes, button, stage } = await open(page);
  await page.keyboard.press('Enter');
  await button('Add to message').click();
  await expect(dialog.locator('.card')).toHaveAttribute('aria-busy', 'true');
  await stage.evaluate((node: HTMLElement) => node.focus());
  await page.keyboard.press('Delete');
  await expect(boxes).toHaveCount(1);
  // With the focus nowhere.
  await page.evaluate(() => (window as unknown as { held: Held }).held.root.querySelector<HTMLElement>('.stage')!.blur());
  await page.keyboard.press('Escape');
  expect(await answered(page)).toBeNull();
});

test('the site hears no key of the visitor’s but those in its own dialog over the editor and after it', async ({ page }) => {
  await visit(page);
  await page.evaluate(() => {
    const { heard } = (window as unknown as { held: Held }).held;
    for (const type of ['keydown', 'keypress', 'keyup']) document.addEventListener(type, (event) => heard.push(`${event.type} ${(event as KeyboardEvent).key}`), true);
  });
  const heard = () => page.evaluate(() => (window as unknown as { held: Held }).held.heard.splice(0));
  const { dialog, button } = await open(page);
  await page.keyboard.press('k');
  await page.evaluate(() => (window as unknown as { held: Held }).held.root.querySelector<HTMLElement>('button:focus')!.blur());
  await page.keyboard.press('k');
  expect(await heard()).toEqual([]);
  await page.evaluate(() => document.querySelector<HTMLDialogElement>('#theirs')!.showModal());
  await page.locator('#field').focus();
  await page.keyboard.press('k');
  expect(await heard()).toEqual(['keydown k', 'keypress k', 'keyup k']);
  await page.evaluate(() => document.querySelector<HTMLDialogElement>('#theirs')!.close());
  await button('Cancel').focus();
  // The release of the Escape that closes it is lost, with the window: the next Escape is the site's.
  await page.evaluate(() => {
    const lose = (event: Event) => event.stopImmediatePropagation();
    window.addEventListener('keyup', lose, { capture: true, once: true });
  });
  await page.keyboard.down('Escape');
  await expect(dialog).toHaveCount(0);
  await page.keyboard.up('Escape');
  await page.keyboard.press('Escape');
  expect(await heard()).toEqual(['keydown Escape', 'keyup Escape']);
});

test('a press the site kept to itself still answers on the button over the picture', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await visit(page);
  // Before the editor's own, so that it hears of no press, as with a screen reader's click.
  await page.evaluate(() => {
    for (const type of ['pointerdown', 'pointerup']) window.addEventListener(type, (event) => event.stopImmediatePropagation(), true);
    window.addEventListener('mousedown', (event) => event.preventDefault(), true);
  });
  const { dialog, button, stage } = await open(page, { width: 390, height: 1600 });
  await stage.evaluate((node: HTMLElement) => node.focus());
  const add = await middle(button('Add to message'));
  const { left, top, right, bottom } = await onScreen(stage);
  expect(add.x > left && add.x < right && add.y > top && add.y < bottom, 'the picture runs under the button').toBe(true);
  await page.mouse.click(add.x, add.y);
  await expect(dialog).toHaveCount(0);
});

test.describe('with a finger', () => {
  test.use({ hasTouch: true });
  for (const [how, next] of [
    ['the pointer moves with no button', async (page: Page, { x, y }: Point) => page.mouse.move(x + 60, y + 40)],
    ['it does so off the picture', async (page: Page) => page.mouse.move(3, 3)],
    ['a key is pressed', async (page: Page) => page.keyboard.press('k')],
    // The press that ends the drag: until then the button is disabled, which `force` taps all the same.
    ['a finger taps Add to message', async (page: Page) => page.getByRole('button', { name: 'Add to message' }).tap({ force: true })],
  ] as const) {
    test(`a box whose release never came is covered as it was last drawn when ${how}`, async ({ page }) => {
      await visit(page);
      // Before the editor's own, so that it hears of no release.
      await page.evaluate(() => {
        for (const type of ['pointerup', 'lostpointercapture']) window.addEventListener(type, (event) => event.stopImmediatePropagation(), true);
      });
      const { view, boxes, button } = await open(page);
      const { left, top } = await onScreen(view);
      const [start, end] = [{ x: Math.round(left + 100), y: Math.round(top + 100) }, { x: Math.round(left + 260), y: Math.round(top + 200) }];
      await drag(page, start, end);
      const add = button('Add to message');
      await expect(add).toHaveAttribute('aria-disabled', 'true');
      await next(page, end);
      await expect(add).toHaveAttribute('aria-disabled', 'false');
      await expectAt(boxes.first(), { left: start.x, top: start.y, right: end.x, bottom: end.y });
    });
  }
});
