import { expect, test, type Page } from '@playwright/test';
import { ZOOMS } from '../src/capture/marks.js';
import { editorOf, keyOf } from './chat-page.js';
import { CHAT_SERVER_CODE, startChatServer, type ChatServer, type Received } from './chat-server.js';

let server: ChatServer;
test.beforeAll(async ({}, info) => {
  server = await startChatServer(new URL(info.project.use.baseURL!).origin);
});
test.afterAll(() => server.close());

type Area = [x: number, y: number, width: number, height: number];
/** What is private, each of a colour of its own, on a page that is grey everywhere else. */
const PRIVATE = {
  red: { colour: [200, 30, 40], area: [80, 60, 160, 90] },
  blue: { colour: [20, 60, 200], area: [760, 60, 160, 90] },
  green: { colour: [20, 150, 60], area: [80, 450, 160, 90] },
  teal: { colour: [20, 170, 180], area: [440, 490, 110, 60] },
  purple: { colour: [150, 40, 190], area: [820, 480, 90, 50] },
  orange: { colour: [230, 130, 20], area: [420, 330, 160, 90] },
} as const satisfies Record<string, { colour: number[]; area: Area }>;
type Private = keyof typeof PRIVATE;
const NOTHING_PRIVATE = { red: 0, blue: 0, green: 0, teal: 0, purple: 0, orange: 0 };
/** Covered as they are drawn, the first at the first zoom and so on. The orange one is left to the pencil. */
const DRAWN = ['red', 'blue', 'green', 'teal', 'purple'] as const satisfies Private[];
/** Where the box over the orange region is before the pencil moves it. */
const BESIDE: Area = [420, 120, 160, 90];
/** Beyond a region's own edge, where the browser's share of a tab blurs its colour. */
const EDGE = 4;
/** More than any request here needs for its words, and far less than the picture takes in any form: its noise does not pack. */
const WORDS = 4_000;

async function sharesPage(page: Page) {
  await page.addInitScript((areas) => {
    MediaDevices.prototype.getDisplayMedia = async () => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 1000, height: 600 });
      const context = canvas.getContext('2d')!;
      const image = context.createImageData(1000, 600);
      let state = 20_261_227;
      for (let i = 0; i < image.data.length; i += 4) {
        state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
        image.data.fill(190 + ((state >>> 16) % 40), i, i + 3);
        image.data[i + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      for (const { colour, area } of areas) {
        context.fillStyle = `rgb(${colour.join()})`;
        context.fillRect(...(area as unknown as Area));
      }
      const page = await createImageBitmap(canvas);
      const paint = () => {
        context.drawImage(page, 0, 0);
        if (stream.getVideoTracks()[0]!.readyState === 'live') requestAnimationFrame(paint);
      };
      const stream = canvas.captureStream();
      paint();
      return stream;
    };
  }, Object.values(PRIVATE));
}

/** How many pixels of a picture have each private colour, and how many are black; null for what is no picture. */
const look = (page: Page, picture: Buffer | 'editor') =>
  page.evaluate(
    async ([base64, colours]) => {
      let source: ImageBitmap | HTMLCanvasElement;
      if (base64 === null) {
        const hosts = [...document.body.children].filter((node) => node.shadowRoot?.querySelector('dialog'));
        source = hosts[0]!.shadowRoot!.querySelector('canvas')!;
      } else {
        const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(base64), (char) => char.charCodeAt(0))])).catch(() => null);
        if (!bitmap) return null;
        source = bitmap;
      }
      const { width, height } = source;
      const context = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d')!;
      context.drawImage(source, 0, 0);
      const { data } = context.getImageData(0, 0, width, height);
      const seen: Record<string, number> = Object.fromEntries(colours.map(([name]) => [name, 0]));
      let black = 0;
      for (let i = 0; i < data.length; i += 4) {
        const pixel = [data[i]!, data[i + 1]!, data[i + 2]!];
        if (Math.max(...pixel) === 0) black++;
        // Grey, and as near to it as a video's colours are.
        if (Math.max(...pixel) - Math.min(...pixel) <= 24) continue;
        const away = (colour: readonly number[]) => colour.reduce((sum, value, at) => sum + (value - pixel[at]!) ** 2, 0);
        seen[colours.reduce((near, next) => (away(next[1]) < away(near[1]) ? next : near))[0]]!++;
      }
      return { size: [width, height], seen, black };
    },
    [picture === 'editor' ? null : picture.toString('base64'), Object.entries(PRIVATE).map(([name, { colour }]) => [name, colour] as const)] as const,
  );

const payloads = async ({ type, body }: Received): Promise<Buffer[]> => {
  if (!type.startsWith('multipart/form-data')) return [body];
  const form = await new Response(new Uint8Array(body), { headers: { 'content-type': type } }).formData();
  return Promise.all([...form.values()].map(async (part) => (typeof part === 'string' ? Buffer.from(part) : Buffer.from(await part.arrayBuffer()))));
};

async function visit(page: Page, key: string) {
  const frames: number[] = [];
  // The gallery's own socket is all there is; none leaves the browser, and what one is given is measured.
  await page.routeWebSocket(/./, (socket) => socket.onMessage((message) => frames.push(message.length)));
  const elsewhere: string[] = [];
  page.on('request', (request) => {
    const url = request.url();
    expect.soft(url.length, `the address ${url.slice(0, 200)}`).toBeLessThan(WORDS);
    const { origin } = new URL(url);
    // The gallery is only read from, and what the connection is sent is looked at. Nobody would see what went anywhere else.
    if (!url.startsWith(`${server.url}/api/v1/chat/${key}/`) && !(origin === new URL(page.url()).origin && request.method() === 'GET') && !request.isNavigationRequest()) elsewhere.push(`${request.method()} ${url.slice(0, 200)}`);
  });
  /** Every picture in anything that was sent; what is too large to be words and is no picture fails. */
  const picturesSent = async () => {
    expect(elsewhere, 'sent where nothing reads it').toEqual([]);
    expect(Math.max(0, ...frames)).toBeLessThan(WORDS);
    const pictures: Buffer[] = [];
    for (const received of server.received(key)) {
      expect(received.body.length, `read of ${received.method} ${received.url}`).toBe(received.length);
      for (const payload of await payloads(received)) {
        if (payload.length === 0) continue;
        if (await look(page, payload)) pictures.push(payload);
        else expect(payload.length, `what ${received.method} ${received.url} carries`).toBeLessThan(WORDS);
      }
    }
    return pictures;
  };
  /** The page's storage holds the chat's token and marks, and nothing the size of a picture. */
  const nothingKept = async () => {
    const kept = await page.evaluate(async () => ({
      words: [localStorage, sessionStorage].flatMap((area) => Object.entries(area)).join().length,
      databases: (await indexedDB.databases()).map(({ name }) => name),
      caches: await caches.keys(),
    }));
    expect(kept, 'kept by the page').toEqual({ words: expect.any(Number), databases: [], caches: [] });
    expect(kept.words, 'kept in localStorage and sessionStorage').toBeLessThan(WORDS);
  };
  await sharesPage(page);
  const editor = await editorOf(page);
  await page.goto(`/gallery/chat.html?${new URLSearchParams({ api: server.url, key })}`);
  const part = (name: string) => page.locator(`agentflow-chat [part="${name}"]`);
  await part('launcher').click();

  const zoomed = async (percent: number) => {
    const shown = editor.editor.locator('output');
    while ((await shown.textContent()) !== `${percent}%`) await editor.button('Zoom in').click();
  };
  /** The point of the picture on screen, once it has been scrolled into view. */
  const at = (x: number, y: number) =>
    editor.editor.locator('canvas').evaluate((canvas: HTMLCanvasElement, [x, y]) => {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      return { x: left + (x / canvas.width) * width, y: top + (y / canvas.height) * height };
    }, [x, y] as const);
  const scrollTo = ([x, y, width, height]: Area) =>
    editor.editor.locator('.view').evaluate((view, [x, y]) => {
      const canvas = view.querySelector('canvas')!;
      const { width, height } = canvas.getBoundingClientRect();
      view.scrollTo((x / canvas.width) * width - view.clientWidth / 2, (y / canvas.height) * height - view.clientHeight / 2);
    }, [x + width / 2, y + height / 2] as const);
  const drag = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 5 });
    await page.mouse.up();
  };
  const blackOut = async (area: Area) => {
    await scrollTo(area);
    const [x, y, width, height] = area;
    const before = await editor.boxes.count();
    await drag(await at(x - EDGE, y - EDGE), await at(x + width + EDGE, y + height + EDGE));
    await expect(editor.boxes).toHaveCount(before + 1);
  };
  const add = async () => {
    await editor.button('Add to message').click();
    // Chromium makes the file when it is idle, which on a busy machine it takes seconds to be.
    await expect(editor.editor).toHaveCount(0, { timeout: 15_000 });
    await expect(part('tray')).toHaveAttribute('data-state', 'ready');
  };

  return {
    ...editor,
    part,
    add,
    picturesSent,
    /** Covers what is private, a region at each zoom, and the last one only with the pencil. */
    async captureAndCover() {
      await part('attach').click();
      await page.locator('agentflow-chat').getByRole('menuitem', { name: 'Capture screen' }).click();
      await expect(editor.editor).toBeVisible();
      const shown = await look(page, 'editor');
      for (const name of Object.keys(PRIVATE) as Private[]) expect(shown!.seen[name], `${name} before it is covered`).toBeGreaterThan(4_000);
      await blackOut(BESIDE);
      for (const [index, zoom] of ZOOMS.entries()) {
        await zoomed(zoom * 100);
        const name = DRAWN[index]!;
        await blackOut([...PRIVATE[name].area]);
      }
      await add();
      await part('file-edit').click();
      await expect(editor.boxes).toHaveCount(ZOOMS.length + 1);
      const [from, to] = [BESIDE, PRIVATE.orange.area].map(([x, y, width, height]) => [x + width / 2, y + height / 2] as const);
      await drag(await at(...from!), await at(...to!));
      await add();
      await nothingKept();
    },
    /** Only covered copies were sent, this many, and what the server stored is the last of them. */
    async expectCovered(times: number, blacked = Object.values(PRIVATE).reduce((sum, { area }) => sum + area[2] * area[3], 0)) {
      await nothingKept();
      const pictures = await picturesSent();
      expect(pictures.length, 'pictures sent').toBe(times);
      for (const picture of pictures) {
        const { size, seen, black } = (await look(page, picture))!;
        expect(size).toEqual([1000, 600]);
        expect(seen).toEqual(NOTHING_PRIVATE);
        // The boxes and no more: the one that was moved left the page as it was.
        expect(black).toBeGreaterThanOrEqual(blacked);
        expect(black).toBeLessThan(blacked * 1.25);
      }
      const stored = server.files(key);
      expect(stored).toHaveLength(1);
      expect(stored[0]!.bytes.equals(pictures.at(-1)!)).toBe(true);
    },
  };
}

test('a region covered at each zoom, and one covered with the pencil, are in nothing the page sends', async ({ page }, info) => {
  const { part, captureAndCover, picturesSent, expectCovered } = await visit(page, keyOf(`capture ${info.title}`));
  await captureAndCover();
  expect(await picturesSent(), 'before Send').toEqual([]);
  await part('input').press('Enter');
  await expect(part('message')).toHaveAttribute('data-position', '1');
  await expectCovered(1);
});

test('held until the visitor confirms who they are, the covered picture alone goes', async ({ page }) => {
  const { part, captureAndCover, picturesSent, expectCovered } = await visit(page, keyOf('held for verification'));
  await captureAndCover();
  await part('input').press('Enter');
  await page.getByLabel('Email address').fill('ada@example.org');
  await page.getByRole('button', { name: 'Email me a code' }).click();
  expect(await picturesSent(), 'while it is held').toEqual([]);
  await page.getByLabel('6-digit code').fill(CHAT_SERVER_CODE);
  await page.keyboard.press('Enter');
  await expect(part('message').filter({ has: page.locator('[part="picture"]') })).toHaveAttribute('data-position', /\d/);
  await expectCovered(1);
});

test('refused, it comes back covered for good, and goes covered again', async ({ page }) => {
  const key = keyOf('capture sent after a refusal');
  const { part, boxes, editor, captureAndCover, add, expectCovered } = await visit(page, key);
  await captureAndCover();
  server.refuseUpload(key, 429, 'VISITOR_FILE_LIMIT');
  await part('input').press('Enter');
  await expect(part('file-note')).toBeVisible();
  await part('file-edit').click();
  await expect(editor).toBeVisible();
  await expect(boxes).toHaveCount(0);
  expect((await look(page, 'editor'))!.seen, 'with the pencil').toEqual(NOTHING_PRIVATE);
  await add();
  await part('input').press('Enter');
  await expect(part('message')).toHaveAttribute('data-position', '1');
  await expectCovered(2);
});

test('sent again after it failed, it goes covered again', async ({ page }) => {
  const key = keyOf('capture sent again');
  const { part, captureAndCover, expectCovered } = await visit(page, key);
  await captureAndCover();
  server.refuseUpload(key, 500, 'INTERNAL');
  await part('input').press('Enter');
  await part('retry').click();
  await expect(part('message')).toHaveAttribute('data-position', '1');
  await expectCovered(2);
});
