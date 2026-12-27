import { crc32 } from 'node:zlib';
import { expect, test, type Page } from '@playwright/test';

type Capture = typeof import('../src/capture/index.js');
type Corner = 'red' | 'lime' | 'blue' | 'yellow';

/**
 * How a camera stores each EXIF orientation of one upright picture: its corners as they lie in the file, top left, top
 * right, bottom left, bottom right. Upright they are red, lime, blue, yellow.
 */
const STORED: [orientation: number, corners: [Corner, Corner, Corner, Corner]][] = [
  [1, ['red', 'lime', 'blue', 'yellow']],
  [2, ['lime', 'red', 'yellow', 'blue']],
  [3, ['yellow', 'blue', 'lime', 'red']],
  [4, ['blue', 'yellow', 'red', 'lime']],
  [5, ['red', 'blue', 'lime', 'yellow']],
  [6, ['lime', 'yellow', 'red', 'blue']],
  [7, ['yellow', 'lime', 'blue', 'red']],
  [8, ['blue', 'red', 'yellow', 'lime']],
];
const UPRIGHT = { width: 96, height: 64 };

/** Stands for the three fractions of a latitude: 24 bytes that are easy to find. */
const LATITUDE = Buffer.from('LATITUDE-21-02-08-HANOI!', 'latin1');

/** Little-endian TIFF: an orientation and a location. */
function exif(orientation: number): Buffer {
  const tiff = Buffer.alloc(80);
  tiff.write('II*\0', 'latin1');
  tiff.writeUInt32LE(8, 4);
  const entry = (at: number, tag: number, type: number, count: number, value: number) => {
    tiff.writeUInt16LE(tag, at);
    tiff.writeUInt16LE(type, at + 2);
    tiff.writeUInt32LE(count, at + 4);
    tiff.writeUInt32LE(value, at + 8);
  };
  tiff.writeUInt16LE(2, 8);
  entry(10, 0x0112, 3, 1, orientation);
  entry(22, 0x8825, 4, 1, 38);
  tiff.writeUInt16LE(1, 38);
  entry(40, 0x0002, 5, 3, 56);
  LATITUDE.copy(tiff, 56);
  return tiff;
}

function jpegWithExif(jpeg: Buffer, orientation: number): Buffer {
  const body = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), exif(orientation)]);
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(body.length + 2, 2);
  return Buffer.concat([jpeg.subarray(0, 2), head, body, jpeg.subarray(2)]);
}

function pngWithExif(png: Buffer): Buffer {
  const body = Buffer.concat([Buffer.from('eXIf', 'latin1'), exif(1)]);
  const [length, check] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(body.length - 4);
  check.writeUInt32BE(crc32(body));
  const headerEnd = 33;
  return Buffer.concat([png.subarray(0, headerEnd), length, body, check, png.subarray(headerEnd)]);
}

/** A picture of four coloured quarters, as this browser encodes it. */
async function quarters(page: Page, type: string, width: number, height: number, corners: Corner[]): Promise<Buffer> {
  const url = await page.evaluate(
    ([type, width, height, corners]) => {
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d')!;
      corners.forEach((colour, i) => {
        context.fillStyle = colour;
        context.fillRect((i % 2) * (width / 2), Math.floor(i / 2) * (height / 2), width / 2, height / 2);
      });
      return canvas.toDataURL(type, 0.95);
    },
    [type, width, height, corners] as const,
  );
  expect(url.startsWith(`data:${type};`)).toBe(true);
  return Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
}

/** What `redraw` makes of a file: its bytes, and its size and corners as the browser shows them. */
async function redrawn(page: Page, file: Buffer, type: string) {
  const made = await page.evaluate(
    async ([base64, type, path]) => {
      const { redraw } = (await import(path)) as Capture;
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const result = await redraw(new Blob([bytes], { type }));
      if (!result) return null;
      const bitmap = await createImageBitmap(result.blob);
      const { width, height } = bitmap;
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const context = canvas.getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      const names = { '100': 'red', '010': 'lime', '001': 'blue', '110': 'yellow' } as Record<string, string>;
      const corners = [[1, 1], [3, 1], [1, 3], [3, 3]].map(([x, y]) => {
        const { data } = context.getImageData(Math.floor((x * width) / 4), Math.floor((y * height) / 4), 1, 1);
        const rounded = [...data.slice(0, 3)].map((channel) => (channel > 127 ? 1 : 0)).join('');
        return names[rounded] ?? rounded;
      });
      const out = new Uint8Array(await result.blob.arrayBuffer());
      let binary = '';
      for (const byte of out) binary += String.fromCharCode(byte);
      return { extension: result.extension, width, height, corners, file: btoa(binary) };
    },
    [file.toString('base64'), type, '/src/capture/index.ts'] as const,
  );
  return made && { ...made, file: Buffer.from(made.file, 'base64') };
}

// A site may let no picture load from a `blob:` address, so reading one must not need it.
test.beforeEach(async ({ page }) => {
  await page.route('**/capture-page', (route) =>
    route.fulfill({
      contentType: 'text/html',
      headers: { 'content-security-policy': "img-src 'none'" },
      body: '<!doctype html><title>Capture</title>',
    }),
  );
  await page.goto('/capture-page');
});

for (const [orientation, corners] of STORED) {
  test(`a photo with EXIF orientation ${orientation} comes out upright`, async ({ page }) => {
    const onItsSide = orientation >= 5;
    const [width, height] = onItsSide ? [UPRIGHT.height, UPRIGHT.width] : [UPRIGHT.width, UPRIGHT.height];
    const photo = jpegWithExif(await quarters(page, 'image/jpeg', width, height, corners), orientation);
    expect(await redrawn(page, photo, 'image/jpeg')).toMatchObject({
      ...UPRIGHT,
      corners: ['red', 'lime', 'blue', 'yellow'],
      extension: 'jpg',
    });
  });
}

for (const [type, extension, add] of [
  ['image/jpeg', 'jpg', (file: Buffer) => jpegWithExif(file, 1)],
  ['image/png', 'png', pngWithExif],
] as const) {
  test(`${type} that says where it was taken comes out without it`, async ({ page }) => {
    const plain = await quarters(page, type, UPRIGHT.width, UPRIGHT.height, STORED[0][1]);
    const located = add(plain);
    expect(located.includes(LATITUDE)).toBe(true);
    const made = await redrawn(page, located, type);
    expect(made).toMatchObject({ ...UPRIGHT, extension, corners: STORED[0][1] });
    expect(made!.file.includes(LATITUDE)).toBe(false);
    // WebKit writes an EXIF block of its own, so the block's absence cannot be the test.
    expect(made!.file.equals((await redrawn(page, plain, type))!.file)).toBe(true);
  });
}

test('a picture over 2,560 px shrinks', async ({ page }) => {
  const file = await quarters(page, 'image/png', 4000, 1000, STORED[0][1]);
  expect(await redrawn(page, file, 'image/png')).toMatchObject({ width: 2560, height: 640, corners: STORED[0][1] });
});

test('a file that is not a picture is no picture', async ({ page }) => {
  expect(await redrawn(page, Buffer.from('not a picture'), 'image/png')).toBeNull();
});
