import { once } from 'node:events';
import { writeFile } from 'node:fs/promises';
import { createServer, type AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';
import { editorOf, keyOf } from './chat-page.js';
import { CHAT_SERVER_CHOICES, CHAT_SERVER_CODE, startChatServer, type ChatServer } from './chat-server.js';

let server: ChatServer;

test.beforeAll(async ({}, info) => {
  server = await startChatServer(new URL(info.project.use.baseURL!).origin);
});
test.afterAll(() => server.close());

async function visit(page: Page, key: string, lang?: string, file = 'chat.html') {
  const query = new URLSearchParams({ api: server.url, key, ...(lang ? { lang } : {}) });
  await page.goto(`/gallery/${file}?${query}`);
  const part = (name: string) => page.locator(`agentflow-chat [part="${name}"]`);
  await expect(part('launcher')).toBeVisible();
  return part;
}

/** The contrast of a node's text against what it is drawn over, each element up to the log composited as its own opacity group. */
function contrastOn(locator: ReturnType<Page['locator']>): Promise<number> {
  return locator.evaluate((node) => {
    type Rgba = { c: number[]; a: number };
    const parse = (color: string): Rgba => {
      const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number);
      return { c: [r!, g!, b!], a };
    };
    const over = (top: Rgba, bottom: Rgba): Rgba => {
      const a = top.a + bottom.a * (1 - top.a);
      return a === 0 ? { c: [0, 0, 0], a: 0 } : { c: top.c.map((v, i) => (v * top.a + bottom.c[i]! * bottom.a * (1 - top.a)) / a), a };
    };
    const pixel = (start: Rgba) => {
      let layer = start;
      for (let at: Element | null = node; at && at.getAttribute('part') !== 'log'; at = at.parentElement) {
        const style = getComputedStyle(at);
        layer = over(layer, parse(style.backgroundColor));
        layer = { ...layer, a: layer.a * Number(style.opacity) };
      }
      return over(layer, parse(getComputedStyle(node.closest("[part='panel']")!).backgroundColor)).c;
    };
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const [light, dark] = [luminance(pixel(parse(getComputedStyle(node).color))), luminance(pixel({ c: [0, 0, 0], a: 0 }))].sort((x, y) => y - x);
    return (light! + 0.05) / (dark! + 0.05);
  });
}

async function write(part: (name: string) => ReturnType<Page['locator']>, text: string) {
  await part('input').fill(text);
  await part('input').press('Enter');
}

test('opens in the connection colour, sends, shows typing and the reply, and restores the log after a reload', async ({ page }, info) => {
  const part = await visit(page, keyOf(info.title));
  await expect(part('launcher')).toHaveCSS('background-color', 'rgb(15, 118, 110)');
  await part('launcher').click();
  await expect(part('panel')).toBeVisible();
  await expect(part('greeting')).toHaveText('Hi, this is Hanoi Bicycle Rental.');
  await write(part, 'Do you rent tandem bikes?');
  const bubble = part('message').first();
  await expect(bubble.locator('[part="status"]')).toHaveText('Sent');
  await expect(bubble).toHaveAttribute('data-position', '1');
  await expect(bubble.locator('[part="status"]')).toHaveCount(0);
  await expect(part('typing')).toBeVisible();
  const reply = page.locator('agentflow-chat [part="message"][data-author="agent"]');
  await expect(reply.locator('[part="text"]')).toHaveText('Thanks! You wrote: Do you rent tandem bikes?');
  await expect(reply.locator('[part="author"]')).toHaveText('Mai');
  await expect(part('typing')).toBeHidden();
  await expect(part('live')).toHaveText('Mai: Thanks! You wrote: Do you rent tandem bikes?');

  await page.reload();
  await part('launcher').click();
  await expect(part('message')).toHaveCount(2);
  await expect(part('message').first().locator('[part="text"]')).toHaveText('Do you rent tandem bikes?');
  expect(server.sessions(keyOf(info.title))).toBe(1);
});

test("draws and chats under a site's strict style-src and Trusted Types", async ({ page }, info) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  const part = await visit(page, keyOf(info.title), undefined, 'chat-strict.html');
  await expect(part('launcher')).toHaveCSS('position', 'fixed');
  await expect(part('launcher')).toHaveCSS('background-color', 'rgb(15, 118, 110)');
  await part('launcher').click();
  await expect(part('panel')).toHaveCSS('position', 'fixed');
  await write(part, 'Hello from a strict page');
  await expect(page.locator('agentflow-chat [part="message"][data-author="agent"] [part="text"]')).toHaveText('Thanks! You wrote: Hello from a strict page');
  expect(pageErrors).toEqual([]);
});

test('speaks Vietnamese when the page asks for it', async ({ page }, info) => {
  const part = await visit(page, keyOf(info.title), 'vi');
  await expect(part('launcher')).toHaveAccessibleName('Trò chuyện với chúng tôi');
  await part('launcher').click();
  await expect(part('greeting')).toHaveText('Xin chào, đây là Hanoi Bicycle Rental.');
  await expect(part('input')).toHaveAttribute('placeholder', 'Nhập tin nhắn…');
  await expect(part('send')).toHaveAccessibleName('Gửi');
  await expect(part('close')).toHaveAccessibleName('Đóng');
});

test('fills a phone screen with no sideways scroll', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const part = await visit(page, keyOf(info.title));
  await part('launcher').click();
  expect(await part('panel').boundingBox()).toEqual({ x: 0, y: 0, width: 375, height: 667 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(part('close')).toBeInViewport();
  await expect(part('send')).toBeInViewport();
});

test('works from the keyboard alone, and Escape returns focus to the launcher', async ({ page }, info) => {
  const part = await visit(page, keyOf(info.title));
  // WebKit on macOS, as Safari, tabs only to text fields unless Option is held; on Linux, where CI runs, Tab reaches buttons.
  await page.keyboard.press(info.project.name === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab');
  await expect(part('launcher')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(part('input')).toBeFocused();
  await page.keyboard.type('Are you open on Sunday?');
  await page.keyboard.press('Enter');
  await expect(part('message').first().locator('[part="text"]')).toHaveText('Are you open on Sunday?');
  await expect(part('input')).toBeFocused();
  await expect(part('end'), 'End chat appears once the session opens').toBeVisible();
  const order: (string | null | undefined)[] = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    order.push(await page.evaluate(() => document.querySelector('agentflow-chat')!.shadowRoot!.activeElement?.getAttribute('part')));
  }
  expect(order, 'Tab cycles through the panel and stays in it').toEqual(['send', 'end', 'close', 'log', 'input', 'send']);
  await page.keyboard.press('Shift+Tab');
  await expect(part('input')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(part('panel')).toBeHidden();
  await expect(part('launcher')).toBeFocused();
});

test('ends the chat, and the next message opens a second session on a clean log', async ({ page }, info) => {
  const key = keyOf(info.title);
  const part = await visit(page, key);
  await part('launcher').click();
  await write(part, 'First question');
  await expect(page.locator('agentflow-chat [part="message"][data-author="agent"]')).toHaveCount(1);
  await part('end').click();
  await expect(part('notice')).toHaveText('This chat has ended. Write again to start a new one.');
  await expect(part('end')).toBeHidden();
  await expect(part('message')).toHaveCount(2);

  await write(part, 'Second question');
  await expect(page.locator('agentflow-chat [part="message"][data-author="agent"] [part="text"]')).toHaveText('Thanks! You wrote: Second question');
  await expect(part('message')).toHaveCount(2);
  await expect(part('notice')).toBeHidden();
  expect(server.sessions(key)).toBe(2);
});

test('a text still waiting when its window left the page never lands in the next person’s chat', async ({ page }, info) => {
  const key = keyOf(info.title);
  const part = await visit(page, key);
  let letGo!: () => void;
  const slow = new Promise<void>((resolve) => (letGo = resolve));
  await page.route('**/messages', async (route) => {
    if (route.request().postDataJSON()?.text === 'Is my deposit back?') await slow;
    await route.continue();
  });
  await part('launcher').click();
  await write(part, 'Hello');
  await expect(part('message').first()).toHaveAttribute('data-position', '1');
  await write(part, 'Is my deposit back?');
  await write(part, 'My room is 412');

  const left = await page.evaluateHandle(() => {
    const old = document.querySelector('agentflow-chat')!;
    old.replaceWith(old.cloneNode());
    return old;
  });
  await part('launcher').click();
  await expect(part('message').first()).toContainText('Hello');
  await part('end').click();
  await write(part, 'Do you rent helmets?');
  await expect(part('message').first()).toHaveAttribute('data-position', '1');

  letGo();
  const states = () => left.evaluate((old) => [...old.shadowRoot!.querySelectorAll('[part="status"]')].map((status) => status.textContent));
  await expect.poll(states).toEqual(['Not sent', 'Not sent']);
  await page.reload();
  await part('launcher').click();
  await expect(part('message').first()).toContainText('Do you rent helmets?');
  await expect(part('log')).not.toContainText('412');
  expect([server.sessions(key), server.posts(key)]).toEqual([2, 2]);
});

test('streams the reply into one bubble, which becomes the stored message in place', async ({ page }, info) => {
  const part = await visit(page, keyOf(info.title));
  await part('launcher').click();
  // Watched from inside the page: the draft is on screen for a third of a second, less than a busy machine takes to ask for it twice.
  await part('log').evaluate((log) => {
    const seen = ((window as unknown as { seen: string[][] }).seen = [] as string[][]);
    new MutationObserver(() => {
      const draft = log.querySelector("[part='message'][data-draft]");
      if (!draft) return;
      // The first alone, so a node drawn anew for a later word is told apart.
      if (seen.length === 0) draft.setAttribute('data-seen-as-draft', '');
      seen.push(['label', 'text'].map((name) => draft.querySelector(`[part='${name}']`)?.textContent ?? ''));
    }).observe(log, { childList: true, subtree: true, characterData: true });
  });
  await write(part, 'Do you rent tandem bikes?');
  const reply = page.locator('agentflow-chat [part="message"][data-author="agent"]');
  await expect(reply).toHaveAttribute('data-position', '2');
  await expect(reply).toHaveCount(1);
  await expect(reply).toHaveAttribute('data-seen-as-draft', '');
  await expect(reply.locator('[part="text"]')).toHaveText('Thanks! You wrote: Do you rent tandem bikes?');
  await expect(reply.locator('[part="author"]')).toHaveText('Mai');
  await expect(reply.locator('[part="label"]')).toHaveCount(0);
  const seen = await page.evaluate(() => (window as unknown as { seen: string[][] }).seen);
  expect(seen[0]![0]).toBe('Writing');
  const partial = seen.map(([, text]) => text!).find((text) => text !== '');
  expect(partial, 'the words grow from the start').toBe('Thanks!');
});

test('choices: five long ones fit a 320 px phone, one is chosen by the keyboard with the focus kept, and a reload marks it', async ({ page }, info) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const part = await visit(page, keyOf(info.title));
  await part('launcher').click();
  await write(part, 'Let me choose where to collect it');
  const group = page.getByRole('group', { name: 'Where do you want to collect it?' });
  await expect(group.getByRole('button')).toHaveText(CHAT_SERVER_CHOICES.map((o) => o.label));
  await expect(part('live')).toContainText('Choices: Hà Nội, Đà Nẵng');
  expect(await part('log').evaluate((log) => log.scrollWidth <= log.clientWidth)).toBe(true);
  for (const box of await group.getByRole('button').evaluateAll((all: HTMLElement[]) => all.map((b) => ({ height: b.offsetHeight, fits: b.scrollWidth <= b.clientWidth })))) {
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.fits).toBe(true);
  }
  await page.screenshot({ path: info.outputPath('open.png') });

  await expect(part('input')).toBeFocused();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Shift+Tab');
  const chosen = group.getByRole('button', { name: 'Đà Nẵng, 24' });
  await expect(chosen).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(chosen).toHaveAttribute('aria-disabled', 'true');
  await expect(chosen).toHaveAttribute('aria-pressed', 'true');
  await expect(chosen, 'the row that marks it leaves the focus on it').toBeFocused();
  await expect(chosen.locator('svg')).toBeVisible();
  for (const label of [chosen, group.getByRole('button', { name: 'Hà Nội' })]) expect(await contrastOn(label.locator('span'))).toBeGreaterThanOrEqual(4.5);
  await chosen.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('chosen.png') });
  await page.keyboard.press('Tab');
  await expect(part('input'), 'the answered choices are passed over').toBeFocused();

  await page.reload();
  await part('launcher').click();
  await expect(chosen).toHaveAttribute('aria-pressed', 'true');
  await expect(group.locator('[aria-disabled="true"]')).toHaveCount(5);
});

test('asks for an email code when a tool needs it, then sends the last message again and streams the answer', async ({ page }, info) => {
  const key = keyOf(info.title);
  const part = await visit(page, key);
  await part('launcher').click();
  await write(part, 'Where is my order 4411?');
  await expect(part('sheet')).toBeVisible();
  await expect(part('sheet-title')).toHaveText('Confirm it’s you');
  await page.getByLabel('Email address').fill('ada@example.org');
  await page.getByRole('button', { name: 'Email me a code' }).click();
  await expect(part('code-sent')).toHaveText('We sent a 6-digit code to a•••@example.org.');
  await expect(page.getByLabel('6-digit code')).toBeFocused();
  await page.keyboard.type('000000');
  await page.keyboard.press('Enter');
  await expect(part('sheet-error')).toHaveText('That code is wrong or has expired. Check it, or ask for a new one.');
  await expect(page.getByLabel('6-digit code'), 'a refusal leaves focus in the field').toBeFocused();
  await page.getByLabel('6-digit code').fill(CHAT_SERVER_CODE);
  await page.keyboard.press('Enter');
  await expect(part('sheet')).toBeHidden();
  await expect(part('input'), 'focus goes back to the composer').toBeFocused();
  await expect(page.locator('agentflow-chat [part="message"][data-author="system"] [part="text"]')).toHaveText('Verified as a•••@example.org');
  const resent = page.locator('agentflow-chat [part="message"][data-resent]');
  await expect(resent.locator('[part="resent"]')).toHaveText('Sent again after you confirmed');
  await expect(resent.locator('[part="text"]')).toHaveText('Where is my order 4411?');
  for (const name of ['text', 'resent']) {
    expect(await contrastOn(resent.locator(`[part="${name}"]`)), `the faded ${name} keeps AA contrast`).toBeGreaterThanOrEqual(4.5);
  }
  await expect(page.locator('agentflow-chat [part="message"][data-author="agent"]').last().locator('[part="text"]')).toHaveText('Thanks! You wrote: Where is my order 4411?');
  expect(server.posts(key)).toBe(2);
});

/** A PNG of one colour, as the page's browser writes it. */
async function picture(page: Page, name: string, width: number, height: number) {
  const base64 = await page.evaluate(
    ([width, height]) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d')!;
      context.fillStyle = 'rgb(200, 30, 40)';
      context.fillRect(0, 0, width, height);
      return canvas.toDataURL('image/png').split(',')[1]!;
    },
    [width, height] as const,
  );
  return { name, mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') };
}

const middlePixel = (canvas: ReturnType<Page['locator']>) =>
  canvas.evaluate((node: HTMLCanvasElement) => [...node.getContext('2d')!.getImageData(node.width >> 1, node.height >> 1, 1, 1).data]);

test("files: a picture is drawn and sent on a page whose policy is default-src 'self', and reads File sent after a reload", async ({ page }, info) => {
  const key = keyOf(info.title);
  const violations: string[] = [];
  await page.exposeFunction('violated', (what: string) => violations.push(what));
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) =>
      void (window as unknown as { violated(what: string): void }).violated(`${event.violatedDirective} ${event.blockedURI}`),
    ),
  );
  const chooser = page.waitForEvent('filechooser');
  const part = await visit(page, key, undefined, 'chat-self.html');
  await part('launcher').click();
  await part('attach').focus();
  await page.keyboard.press('Enter');
  await (await chooser).setFiles(await picture(page, 'corner.png', 1200, 900));
  await expect(part('file-name')).toHaveText('corner.png');
  expect(await middlePixel(page.locator('agentflow-chat [part="file-preview"] canvas'))).toEqual([200, 30, 40, 255]);
  await write(part, 'The corner came off');
  const sent = page.locator('agentflow-chat [part="message"] [part="picture"]');
  await expect(sent).toHaveAccessibleName('corner.png');
  await expect(part('tray')).toBeHidden();
  await expect(part('message').first()).toHaveAttribute('data-position', '1');
  expect(await middlePixel(sent), 'the picture stays once the message is in the log').toEqual([200, 30, 40, 255]);
  expect(server.files(key)).toEqual([{ parts: ['text', 'file'], text: 'The corner came off', name: 'corner.png', type: 'image/png', bytes: expect.any(Buffer) }]);
  await page.reload();
  await part('launcher').click();
  await expect(part('message').first()).toHaveText('File sentThe corner came off');
  expect(violations).toEqual([]);
});

test('files: a document saved again after it was attached goes as it was', async ({ page }, info) => {
  const key = keyOf(info.title);
  const path = info.outputPath('orders.csv');
  await writeFile(path, 'order,total\n4411,120\n');
  const part = await visit(page, key);
  await part('launcher').click();
  await page.locator('agentflow-chat input[type="file"]').setInputFiles(path);
  await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  await writeFile(path, 'order,total\n4411,95\n4412,30\n');
  await write(part, 'My orders');
  await expect(part('message').first()).toHaveAttribute('data-position', '1');
  expect(server.files(key).map((file) => file.bytes.toString())).toEqual(['order,total\n4411,120\n']);
});

test('files: dropped on a phone’s width, a refusal gives the words back, and Remove returns focus', async ({ page }, info) => {
  await page.setViewportSize({ width: 375, height: 667 });
  const part = await visit(page, keyOf(info.title), 'vi');
  await part('launcher').click();
  const drop = (name: string) =>
    part('log').evaluate((log, name) => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(['%PDF-1.7'], name, { type: 'application/pdf' }));
      const over = new DragEvent('dragover', { dataTransfer, bubbles: true, cancelable: true, composed: true });
      log.dispatchEvent(over);
      log.dispatchEvent(new DragEvent('drop', { dataTransfer, bubbles: true, cancelable: true, composed: true }));
      return over.defaultPrevented;
    }, name);
  expect(await drop(`locked-${'hoa-don-'.repeat(20)}.pdf`), 'the page shows that a file can be dropped').toBe(true);
  await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  expect(await part('panel').evaluate((panel) => panel.scrollWidth <= panel.clientWidth)).toBe(true);
  for (const name of ['attach', 'file-remove', 'send']) {
    const box = (await part(name).boundingBox())!;
    expect([box.width, box.height, box.x + box.width <= 375], name).toEqual([44, 44, true]);
  }
  await write(part, 'Hóa đơn đây');
  await expect(part('file-note')).toHaveText('Tệp này cần mật khẩu để mở. Hãy bỏ mật khẩu rồi thử lại.');
  await expect(part('input')).toHaveValue('Hóa đơn đây');
  await expect(part('message')).toHaveCount(0);
  await drop('hoa-don.pdf');
  await expect(part('attach')).toHaveAttribute('title', 'Đính kèm tệp');
  await expect(part('file-remove')).toHaveAttribute('title', 'Bỏ');
  await part('file-remove').click();
  await expect(part('tray')).toBeHidden();
  await expect(part('input')).toBeFocused();
});

test('files: a phone’s screenshot and a small picture keep their shape and are never enlarged, and a refusal under a full log leaves it at its end', async ({ page }, info) => {
  const part = await visit(page, keyOf(info.title));
  await part('launcher').click();
  const pick = page.locator('agentflow-chat input[type="file"]');
  const sent = page.locator('agentflow-chat [part="message"] [part="picture"]');
  for (const [i, [name, width, height, drawn]] of ([['screen.png', 1170, 2532, [120, 260]], ['icon.png', 40, 30, [40, 30]], ['wide.png', 1200, 900, [260, 195]]] as const).entries()) {
    await pick.setInputFiles(await picture(page, name, width, height));
    await expect(part('file-name')).toHaveText(name);
    await write(part, 'Look');
    await expect(sent).toHaveCount(i + 1);
    const box = (await sent.last().boundingBox())!;
    expect([Math.round(box.width), Math.round(box.height)], name).toEqual(drawn);
    const bubble = (await part('message').last().boundingBox())!;
    if (name !== 'icon.png') expect(bubble.width - box.width, `${name}: the bubble is no wider than its picture and its padding`).toBe(24);
  }
  const below = () => part('log').evaluate((log) => Math.round(log.scrollHeight - log.scrollTop - log.clientHeight));
  expect(await part('log').evaluate((log) => log.scrollHeight > log.clientHeight), 'the log is full').toBe(true);
  expect(await below()).toBe(0);
  await pick.setInputFiles({ name: 'movie.mp4', mimeType: 'video/mp4', buffer: Buffer.from('x') });
  await expect(part('file-note')).toBeVisible();
  expect(await below(), 'after the refusal').toBe(0);
  await pick.setInputFiles({ name: 'orders.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b') });
  await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  expect(await below(), 'after a file waits').toBe(0);
});

test('files: Cancel midway sends nothing, gives the words back, and the chat goes on', async ({ page }, info) => {
  const key = keyOf(info.title);
  server.stallUpload(key);
  const part = await visit(page, key);
  await part('launcher').click();
  await page.locator('agentflow-chat input[type="file"]').setInputFiles({ name: 'big.csv', mimeType: 'text/csv', buffer: Buffer.alloc(4.9 * 1024 * 1024, 'a,b\n') });
  await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  const upload = page.waitForRequest((request) => request.url().includes('/messages/file'));
  await write(part, 'The wrong orders');
  const failed = page.waitForEvent('requestfailed', (request) => request.url().includes('/messages/file'));
  await upload;
  await part('file-cancel').click();
  await failed;
  await expect(part('message')).toHaveCount(0);
  await expect(part('input')).toHaveValue('The wrong orders');
  await write(part, 'No file, sorry');
  await expect(page.locator('agentflow-chat [part="message"][data-author="agent"] [part="text"]')).toHaveText('Thanks! You wrote: No file, sorry');
  expect(server.files(key)).toEqual([]);
});

/** Red on the left and blue on the right, as the browser's share of a tab; what it was asked and how the chat looked goes in `asked`. */
async function sharesTab(page: Page) {
  await page.addInitScript(() => {
    const asked: unknown[] = [];
    Object.assign(window, { asked, refuses: false });
    const look = (name: string) => getComputedStyle(document.querySelector('agentflow-chat')!.shadowRoot!.querySelector(`[part="${name}"]`)!).opacity;
    MediaDevices.prototype.getDisplayMedia = async () => {
      const clicked = navigator.userActivation.isActive;
      await new Promise(requestAnimationFrame);
      asked.push({ clicked, launcher: look('launcher'), panel: look('panel') });
      if ((window as unknown as { refuses: boolean }).refuses) throw new DOMException('refused', 'NotAllowedError');
      const canvas = Object.assign(document.createElement('canvas'), { width: 1000, height: 600 });
      const context = canvas.getContext('2d')!;
      const paint = () => {
        context.fillStyle = 'rgb(200, 30, 40)';
        context.fillRect(0, 0, 500, 600);
        context.fillStyle = 'rgb(20, 60, 200)';
        context.fillRect(500, 0, 500, 600);
        if (stream.getVideoTracks()[0]!.readyState === 'live') requestAnimationFrame(paint);
      };
      const stream = canvas.captureStream();
      paint();
      return stream;
    };
  });
  return {
    ...(await editorOf(page)),
    asked: () => page.evaluate(() => (window as unknown as { asked: unknown[] }).asked),
    refuse: () => page.evaluate(() => Object.assign(window, { refuses: true })),
  };
}
const ASKED = { clicked: true, launcher: '0', panel: '0' };

/** The colours of a picture that was sent, at these points of it from 0 to 1. */
const coloursAt = (page: Page, bytes: Buffer, points: [number, number][]) =>
  page.evaluate(
    async ([base64, points]) => {
      const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))]));
      const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      return points.map(([x, y]) => {
        const [r, g, b] = context.getImageData(Math.floor(x * canvas.width), Math.floor(y * canvas.height), 1, 1).data;
        return r! + g! + b! === 0 ? 'black' : r! > b! ? 'red' : 'blue';
      });
    },
    [bytes.toString('base64'), points] as const,
  );

test('capture: by the keyboard alone the screen is captured, covered and sent, and reads Screenshot sent after a reload', async ({ page }, info) => {
  const key = keyOf(info.title);
  const { editor, boxes, button, asked } = await sharesTab(page);
  const part = await visit(page, key);
  await part('launcher').click();
  await part('input').fill('I paid twice');
  await part('attach').focus();
  await page.keyboard.press('Enter');
  const menu = page.locator('agentflow-chat').getByRole('menu', { name: 'More options' });
  await expect(menu.getByRole('menuitem', { name: 'Attach a file' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitem', { name: 'Capture screen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(editor).toBeVisible();
  expect(await asked()).toEqual([ASKED]);
  await expect(part('panel')).toHaveCSS('opacity', '1');
  await expect(part('panel')).toBeVisible();
  // Lays a box over the middle of the picture.
  await button('Black out').focus();
  await page.keyboard.press('Enter');
  await expect(boxes).toHaveCount(1);
  await button('Add to message').focus();
  await page.keyboard.down('Enter');
  await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  await expect(part('input')).toBeFocused();
  for (let i = 0; i < 3; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(part('message')).toHaveCount(0);
  await expect(menu).toBeHidden();
  await expect(part('file-about')).toHaveText('ScreenshotPage details included');
  await expect(part('input')).toHaveValue('I paid twice');
  await expect(part('input')).toHaveAttribute('placeholder', 'What do you need help with?');
  await page.keyboard.press('Enter');
  await expect(page.locator('agentflow-chat [part="message"] [part="picture"]')).toHaveAccessibleName('Screenshot');
  await expect(part('message').first()).toHaveAttribute('data-position', '1');
  const [sent, ...others] = server.files(key);
  expect(others).toEqual([]);
  const { width, height } = page.viewportSize()!;
  expect(sent).toEqual({
    parts: ['text', 'capture', 'file'],
    text: 'I paid twice',
    capture: { page: '/gallery/chat.html', browser: await page.evaluate(() => navigator.userAgent), window: `${width}x${height}`, language: 'en-US', site: null },
    name: 'screenshot.png',
    type: 'image/png',
    bytes: expect.any(Buffer),
  });
  expect(await coloursAt(page, sent!.bytes, [[0.5, 0.5], [0.05, 0.05], [0.95, 0.95]])).toEqual(['black', 'red', 'blue']);
  await page.reload();
  await part('launcher').click();
  await expect(part('message').first()).toHaveText('Screenshot sentI paid twice');
});

test('capture: a refusal under a full log leaves the chat as it was, its log at its end, and a quiet line', async ({ page }, info) => {
  const { asked, refuse, editor } = await sharesTab(page);
  const part = await visit(page, keyOf(info.title));
  await part('launcher').click();
  for (let i = 0; i < 2; i++) await write(part, 'A line of what went wrong.\n'.repeat(12).trim());
  await expect(part('message').nth(1)).toBeVisible();
  const below = () => part('log').evaluate((log) => Math.round(log.scrollHeight - log.scrollTop - log.clientHeight));
  await expect.poll(below).toBe(0);
  await refuse();
  await part('attach').click();
  expect(await below(), 'with the menu open').toBe(0);
  await page.locator('agentflow-chat').getByRole('menuitem', { name: 'Capture screen' }).click();
  await expect(part('file-note')).toHaveText('The screen was not captured. You can attach a picture instead.');
  expect(await asked()).toEqual([ASKED]);
  await expect(editor).toHaveCount(0);
  await expect(part('panel')).toHaveCSS('opacity', '1');
  await expect(part('attach')).toBeFocused();
  expect(await below(), 'with the line').toBe(0);
  const [problem, quiet] = await part('file-note').evaluate((note) => {
    const soft = getComputedStyle(note).color;
    note.removeAttribute('data-soft');
    return [getComputedStyle(note).color, soft];
  });
  expect(quiet).not.toBe(problem);
});

test('capture: the menu is whole inside the window on a desk and on a phone, and a press outside closes it', async ({ page }, info) => {
  await sharesTab(page);
  for (const [width, height, lang, dir] of [[1280, 800, 'en', 'ltr'], [320, 568, 'vi', 'ltr'], [667, 320, 'vi', 'ltr'], [1280, 800, 'en', 'rtl']] as const) {
    await page.setViewportSize({ width, height });
    const part = await visit(page, keyOf(info.title), lang);
    await page.evaluate((dir) => (document.documentElement.dir = dir), dir);
    await part('launcher').click();
    await part('attach').click();
    const whole = await part('menu').evaluate((menu) => {
      const [mine, panel] = [menu, menu.closest("[part='panel']")!].map((node) => node.getBoundingClientRect());
      const items = [...menu.querySelectorAll('[role="menuitem"]')];
      const seen = items.every((item) => {
        const { left, top, width, height } = item.getBoundingClientRect();
        return [[left + 8, top + 8], [left + width - 8, top + height - 8]].every(([x, y]) => item.contains((menu.getRootNode() as ShadowRoot).elementFromPoint(x!, y!)));
      });
      return seen && mine!.top >= panel!.top && mine!.left >= panel!.left && mine!.right <= panel!.right;
    });
    expect(whole, `${width}x${height}`).toBe(true);
    const [menu, button] = [await part('menu').boundingBox(), await part('attach').boundingBox()];
    expect(Math.abs(menu!.x - button!.x), `the menu starts where its button does, ${dir}`).toBeLessThanOrEqual(1);
    await part('header').click({ position: { x: 20, y: 10 } });
    await expect(part('menu')).toBeHidden();
    await expect(part('panel')).toBeVisible();
  }
});

test('capture: a site’s own button captures with the chat closed, which opens with the picture in it', async ({ page }, info) => {
  const { editor, boxes, button, asked } = await sharesTab(page);
  const part = await visit(page, keyOf(info.title));
  await page.evaluate(() => {
    const report = Object.assign(document.createElement('button'), { textContent: 'Report a problem' });
    const chat = document.querySelector('agentflow-chat') as HTMLElement & { captureScreen(): Promise<void> };
    report.addEventListener('click', () => void chat.captureScreen());
    document.body.append(report);
  });
  await page.getByRole('button', { name: 'Report a problem' }).click();
  await expect(editor).toBeVisible();
  expect(await asked()).toEqual([ASKED]);
  await expect(part('panel')).toBeHidden();
  await button('Black out').press('Enter');
  await button('Add to message').click();
  await expect(part('panel')).toBeVisible();
  await expect(part('input')).toBeFocused();
  expect(await middlePixel(page.locator('agentflow-chat [part="file-preview"] canvas'))).toEqual([0, 0, 0, 255]);
  // The pencil: the box is there to move, and Retake asks the browser inside its own click.
  await part('file-edit').click();
  await expect(boxes).toHaveCount(1);
  await button('Retake').click();
  await expect(boxes).toHaveCount(0);
  await expect.poll(asked).toEqual([ASKED, ASKED]);
  await expect(button('Retake')).toHaveAttribute('aria-disabled', 'false');
  await button('Cancel').click();
  await expect(editor).toHaveCount(0);
  await expect(part('file-edit')).toBeFocused();
  expect(await middlePixel(page.locator('agentflow-chat [part="file-preview"] canvas')), 'as it was').toEqual([0, 0, 0, 255]);
});

test('capture: Back shows no picture, neither one that waited nor one sent, which arrives once', async ({ playwright, browserName, baseURL }, info) => {
  test.skip(browserName !== 'chromium', 'Playwright’s WebKit keeps no page to go back to');
  // Playwright turns off what keeps the page, and its headless shell never does.
  const browser = await playwright.chromium.launch({ channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] });
  try {
    const page = await browser.newPage({ baseURL });
    // The dev server's own socket keeps a page from being kept.
    await page.routeWebSocket(/./, () => undefined);
    await page.addInitScript(() => addEventListener('pageshow', (event) => Object.assign(window, { persisted: event.persisted })));
    const { button } = await sharesTab(page);
    const key = keyOf(info.title);
    const part = await visit(page, key);
    const pictures = page.locator('agentflow-chat canvas');
    const capture = async () => {
      await part('attach').click();
      await page.locator('agentflow-chat').getByRole('menuitem', { name: 'Capture screen' }).click();
      await button('Add to message').click();
      await expect(part('file-preview').locator('canvas')).toBeVisible();
    };
    const leaveAndGoBack = async () => {
      await page.goto('/gallery/');
      // Playwright's own `goBack` waits for a load, which a kept page does not have.
      await page.evaluate(() => history.back()).catch(() => undefined);
      await expect(part('launcher')).toBeAttached();
      expect(await page.evaluate(() => (window as unknown as { persisted: boolean }).persisted), 'the browser kept the page').toBe(true);
      await expect(part('panel')).toBeVisible();
    };
    await part('launcher').click();
    await capture();
    await leaveAndGoBack();
    await expect(pictures).toHaveCount(0);
    await expect(part('tray')).toBeHidden();
    await capture();
    const arrived = server.slowUpload(key);
    await write(part, 'I paid twice');
    await expect(part('message')).toHaveAttribute('data-state', 'sending');
    // Before that there is no request to go on.
    await arrived;
    await leaveAndGoBack();
    await expect(pictures).toHaveCount(0);
    await expect(part('message')).toHaveAttribute('data-position', '1');
    await expect(part('message')).toHaveCount(1);
    await expect(part('input')).toHaveValue('');
    expect(server.files(key).map((file) => file.text)).toEqual(['I paid twice']);
  } finally {
    await browser.close();
  }
});

test('capture: the browser’s own share of the tab shows the page without the chat', async ({ playwright, browserName, baseURL }, info) => {
  test.skip(browserName !== 'chromium', 'Chromium alone can answer its prompt by itself');
  const browser = await playwright.chromium.launch({ args: ['--use-fake-ui-for-media-stream'] });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1000, height: 700 } });
    const { editor } = await editorOf(page);
    const part = await visit(page, keyOf(info.title));
    await page.addStyleTag({ content: 'html { background: rgb(200, 30, 40); } body { visibility: hidden; background: none !important; }' });
    await part('launcher').click();
    await part('attach').click();
    await page.locator('agentflow-chat').getByRole('menuitem', { name: 'Capture screen' }).click();
    await expect(editor).toBeVisible();
    const others = await editor.locator('canvas').evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      let others = 0;
      const [r, g, b] = data;
      // The browser shares a tab as video, which moves its colours a little, and all of one colour alike.
      if (r! < 150 || g! > 80 || b! > 80) return `not the page: ${r} ${g} ${b}`;
      for (let i = 0; i < data.length; i += 4) if ([r, g, b].some((value, at) => Math.abs(data[i + at]! - value!) > 12)) others++;
      return others;
    });
    expect(others).toBe(0);
    await expect(part('panel')).toHaveCSS('opacity', '1');
  } finally {
    await browser.close();
  }
});

test('capture: another tab the visitor chooses is captured, though Chrome would bring it to the front', async ({ playwright, browserName, baseURL }, info) => {
  test.skip(browserName !== 'chromium', 'Chromium alone can answer its prompt by itself');
  const free = createServer().listen(0, '127.0.0.1');
  await once(free, 'listening');
  const { port } = free.address() as AddressInfo;
  free.close();
  await once(free, 'close');
  // The headless shell shares no other tab.
  const browser = await playwright.chromium.launch({ channel: 'chromium', args: ['--auto-select-tab-capture-source-by-title=The other tab', `--remote-debugging-port=${port}`] });
  try {
    // Playwright makes every page of its own look visible, and this is about one that is hidden.
    const [context] = (await playwright.chromium.connectOverCDP(`http://127.0.0.1:${port}`, { noDefaults: true })).contexts();
    const other = await context!.newPage();
    await other.setContent('<title>The other tab</title><body style="background: rgb(20, 60, 200)">');
    const page = await context!.newPage();
    const { editor } = await editorOf(page);
    await page.addInitScript(() => {
      const share = MediaDevices.prototype.getDisplayMedia;
      // With `preferCurrentTab` Chromium offers this tab alone, and chooses no other by itself. The rest is as the chat asks.
      MediaDevices.prototype.getDisplayMedia = function (options) {
        const { controller } = options as { controller?: object };
        return share.call(this, { video: true, selfBrowserSurface: 'include', ...(controller && { controller }) } as DisplayMediaStreamOptions);
      };
    });
    const query = new URLSearchParams({ api: server.url, key: keyOf(info.title) });
    await page.goto(`${baseURL}/gallery/chat.html?${query}`);
    await page.bringToFront();
    await page.locator('agentflow-chat [part="launcher"]').click();
    await page.locator('agentflow-chat [part="attach"]').click();
    await page.locator('agentflow-chat').getByRole('menuitem', { name: 'Capture screen' }).click();
    const picture = editor.locator('canvas');
    await expect(picture.or(page.locator('agentflow-chat [part="file-note"]:not([hidden])'))).toBeVisible({ timeout: 10_000 });
    await expect(picture).toBeVisible();
    const [r, g, b] = await middlePixel(picture);
    expect(r! < 80 && g! < 110 && b! > 150, `the other tab: ${r} ${g} ${b}`).toBe(true);
  } finally {
    await browser.close();
  }
});
