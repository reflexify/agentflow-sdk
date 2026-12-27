import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  canCapture,
  captureTab,
  flatten,
  MAX_BYTES,
  MAX_SIDE,
  pixelBox,
  readPicture,
  redraw,
  type Mark,
} from '../../src/capture/index.js';

type Box = Extract<Mark, { kind: 'box' }>;
type Call = { canvas: HTMLCanvasElement; width: number; height: number; name: string; args: unknown[] } & Record<
  'fillStyle' | 'strokeStyle' | 'globalAlpha',
  unknown
>;

const MB = 1024 * 1024;
const box = (x: number, y: number, w: number, h: number, id = 1): Box => ({ id, kind: 'box', x, y, w, h });
const arrow: Mark = { id: 9, kind: 'arrow', x: 0.1, y: 0.1, x2: 0.5, y2: 0.5 };

let calls: Call[];
let contexts: Map<HTMLCanvasElement, unknown>;
let drawingFails: boolean;
const named = (name: string) => calls.filter((call) => call.name === name);

/** Records every method called, with the canvas's size and the paint in use at that moment. */
function fakeContext(canvas: HTMLCanvasElement) {
  const state: Record<string, unknown> = { fillStyle: '#000000', strokeStyle: '#000000', globalAlpha: 1 };
  return new Proxy(state, {
    get: (_, name: string) =>
      name in state
        ? state[name]
        : (...args: unknown[]) => {
            const { fillStyle, strokeStyle, globalAlpha } = state;
            const { width, height } = canvas;
            calls.push({ canvas, width, height, name, args, fillStyle, strokeStyle, globalAlpha });
            if (name === 'drawImage' && drawingFails) throw new Error('drawing failed');
          },
  });
}

beforeEach(() => {
  calls = [];
  contexts = new Map();
  drawingFails = false;
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    if (!contexts.has(this)) contexts.set(this, fakeContext(this));
    return contexts.get(this) as never;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const sizeOf = (canvas: HTMLCanvasElement | null) => canvas && [canvas.width, canvas.height];

function expectNoLargeCanvas() {
  expect(calls.length).toBeGreaterThan(0);
  expect(Math.max(...calls.flatMap(({ width, height }) => [width, height]))).toBeLessThanOrEqual(MAX_SIDE);
}

describe('pixelBox', () => {
  it.each([
    ['part pixels', box(0.1005, 0.2005, 0.1, 0.1), { x: 100, y: 200, w: 101, h: 101 }],
    ['a sliver of a pixel', box(0.1009, 0.2009, 0.0993, 0.0993), { x: 100, y: 200, w: 101, h: 101 }],
    ['whole pixels', box(0.25, 0.5, 0.25, 0.25), { x: 250, y: 500, w: 250, h: 250 }],
    ['the far corner', box(0.9995, 0.9995, 0.0005, 0.0005), { x: 999, y: 999, w: 1, h: 1 }],
  ])('a box covers every pixel it touches: %s', (_, mark, covered) => {
    expect(pixelBox(mark, 1000, 1000)).toEqual(covered);
  });
});

describe('flatten', () => {
  let encodings: { type: string; width: number; quality?: number }[];

  function encodeTo(...sizes: number[]) {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (
      this: HTMLCanvasElement,
      done,
      type = 'image/png',
      quality,
    ) {
      encodings.push({ type, width: this.width, quality });
      const blob = new Blob([], { type });
      Object.defineProperty(blob, 'size', { value: sizes.shift() });
      done(blob);
    });
  }

  function picture(width: number, height: number) {
    const canvas = document.createElement('canvas');
    return Object.assign(canvas, { width, height });
  }

  beforeEach(() => {
    encodings = [];
  });

  it('boxes are filled solid, under the arrows', async () => {
    encodeTo(MB);
    const original = picture(1000, 1000);

    const blob = await flatten(original, [box(0.1005, 0.2005, 0.1, 0.1), arrow, box(0.5, 0.5, 0.25, 0.25, 2)]);

    expect(blob.type).toBe('image/png');
    const order = calls.map((call) => call.name).filter((name) => ['drawImage', 'fillRect', 'stroke'].includes(name));
    expect(order).toEqual(['drawImage', 'fillRect', 'fillRect', 'stroke']);
    expect(named('fillRect').map(({ args, fillStyle, globalAlpha }) => ({ args, fillStyle, globalAlpha }))).toEqual([
      { args: [100, 200, 101, 101], fillStyle: '#000', globalAlpha: 1 },
      { args: [500, 500, 250, 250], fillStyle: '#000', globalAlpha: 1 },
    ]);
    expect(named('stroke')[0].strokeStyle).toBe('#e5484d');
    expect(calls.every((call) => call.canvas !== original)).toBe(true);
  });

  it('a picture over the limit is made to fit', async () => {
    encodeTo(6 * MB, 6 * MB, 4 * MB);
    const original = picture(2000, 1000);

    const blob = await flatten(original, [box(0.25, 0.5, 0.25, 0.25)]);

    expect(blob.type).toBe('image/jpeg');
    expect(blob.size).toBeLessThanOrEqual(MAX_BYTES);
    expect(encodings).toEqual([
      { type: 'image/png', width: 2000, quality: undefined },
      { type: 'image/jpeg', width: 2000, quality: 0.85 },
      { type: 'image/jpeg', width: 1500, quality: 0.85 },
    ]);
    expect(named('fillRect').at(-1)).toMatchObject({ width: 1500, height: 750, args: [375, 375, 375, 188] });
  });

  it('a smaller picture is made from the covered one, so nothing under a box blurs out past its edge', async () => {
    encodeTo(6 * MB, 6 * MB, 6 * MB, 4 * MB);
    const original = picture(2000, 1000);

    await flatten(original, [box(0.25, 0.5, 0.25, 0.25)]);

    const [first, ...smaller] = named('drawImage');
    expect(first.args[0]).toBe(original);
    expect(smaller).toHaveLength(2);
    for (const call of smaller) expect(call.args[0]).toBe(first.canvas);
  });

  it('a picture is covered at its own size, before any scaling could blur it', async () => {
    encodeTo(MB);
    await flatten(picture(4000, 3000), [box(0.25, 0.5, 0.25, 0.25)]);
    expect(named('fillRect')).toMatchObject([{ width: 4000, height: 3000, args: [1000, 1500, 1000, 750] }]);
  });

  it('a picture the browser cannot encode is an error', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(null));
    await expect(flatten(picture(10, 10), [])).rejects.toThrow();
  });
});

describe('reading a file', () => {
  const close = vi.fn();
  const decode = vi.fn();
  const file = (type = 'image/png') => new Blob(['x'], { type });

  /** `size` null is a file the browser cannot read. */
  function stubBitmap(size: [number, number] | null) {
    close.mockClear();
    decode.mockReset().mockImplementation(async () => {
      if (!size) throw new DOMException('The source image could not be decoded.', 'InvalidStateError');
      return { width: size[0], height: size[1], close };
    });
    vi.stubGlobal('createImageBitmap', decode);
  }

  it.each([
    [[4000, 3000], [2560, 1920]],
    [[800, 600], [800, 600]],
    [[9000, 1], [2560, 1]],
  ] as [[number, number], [number, number]][])('a big picture is scaled as it is read: %j to %j', async (from, to) => {
    stubBitmap(from);
    expect(sizeOf(await readPicture(file()))).toEqual(to);
    expect(named('drawImage')[0].args.slice(1)).toEqual([0, 0, ...to]);
    expectNoLargeCanvas();
    expect(close).toHaveBeenCalledOnce();
  });

  it('a see-through picture is put on white, or a JPEG of it would turn black', async () => {
    stubBitmap([800, 600]);
    await readPicture(file());
    expect(calls.map((call) => call.name)).toEqual(['fillRect', 'drawImage']);
    expect(calls[0]).toMatchObject({ fillStyle: '#fff', args: [0, 0, 800, 600] });
  });

  it.each([
    ['image/png', 1, ['drawImage']],
    ['image/webp', 1, ['drawImage']],
    ['image/jpeg', 1, ['fillRect', 'drawImage']],
    ['image/png', 6, ['drawImage', 'fillRect', 'drawImage']],
  ])('redrawn, a see-through %s of %i MB is put on white only where a JPEG is written', async (type, size, drawn) => {
    stubBitmap([800, 600]);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, asked) =>
      done(Object.defineProperty(new Blob([], { type: asked }), 'size', { value: (asked === type ? size : 1) * MB })),
    );
    await redraw(file(type));
    expect(calls.map((call) => call.name)).toEqual(drawn);
  });

  it('no_img_element_is_made', async () => {
    stubBitmap([800, 600]);
    const image = vi.fn();
    vi.stubGlobal('Image', image);
    const create = vi.spyOn(document, 'createElement');
    const photo = file('image/jpeg');
    await readPicture(photo);
    expect(decode).toHaveBeenCalledExactlyOnceWith(photo, { imageOrientation: 'from-image' });
    expect(image).not.toHaveBeenCalled();
    expect(create.mock.calls.map(([tag]) => tag)).toEqual(['canvas']);
  });

  it('decodes without options where the engine does not know the orientation asked for', async () => {
    stubBitmap([800, 600]);
    decode.mockRejectedValueOnce(new TypeError("'from-image' is not a valid enum value"));
    const photo = file('image/jpeg');
    expect(sizeOf(await readPicture(photo))).toEqual([800, 600]);
    expect(decode.mock.calls).toEqual([[photo, { imageOrientation: 'from-image' }], [photo]]);
  });

  it('a file that is not a picture is no picture', async () => {
    stubBitmap(null);
    expect(await readPicture(file())).toBeNull();
    expect(await redraw(file())).toBeNull();
  });

  it('a picture that cannot be drawn is no picture, and its bitmap is closed', async () => {
    stubBitmap([800, 600]);
    drawingFails = true;
    expect(await readPicture(file())).toBeNull();
    expect(close).toHaveBeenCalledOnce();
  });

  it.each([
    ['image/png', [['image/png', 1]], 'png'],
    ['image/jpeg', [['image/jpeg', 1]], 'jpg'],
    ['image/webp', [['image/webp', 1]], 'webp'],
    ['image/webp, which the engine cannot write', [['image/png', 1]], 'png'],
    ['image/gif', [['image/png', 1]], 'png'],
    ['image/png, too large', [['image/png', 6], ['image/jpeg', 1]], 'jpg'],
    ['image/jpeg, too large', [['image/jpeg', 6], ['image/jpeg', 1]], 'jpg'],
  ] as [string, [string, number][], string][])('redraws %s', async (name, encoded, extension) => {
    stubBitmap([800, 600]);
    const type = name.split(',')[0];
    const asked: unknown[] = [];
    const made = encoded.map(([type, size]) => Object.defineProperty(new Blob([], { type }), 'size', { value: size * MB }));
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done, type) => {
      asked.push(type);
      done(made[asked.length - 1]);
    });
    expect(await redraw(file(type))).toEqual({ blob: made.at(-1), extension });
    expect(asked).toHaveLength(encoded.length);
    expect(asked[0]).toBe(type === 'image/gif' ? 'image/png' : type);
  });

  it('a picture the browser cannot encode is not redrawn', async () => {
    stubBitmap([800, 600]);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(null));
    expect(await redraw(file())).toBeNull();
  });
});

describe('captureTab', () => {
  const tracks = [
    { stop: vi.fn(), readyState: 'live' },
    { stop: vi.fn(), readyState: 'live' },
  ];
  const getDisplayMedia = vi.fn();
  let waiting: (() => void)[];

  /** A page that is not changing sends one frame, and only to a callback already waiting when `play` is called. */
  function stubVideo({ size = [800, 600], frame = true, frameCallback = true } = {}) {
    waiting = [];
    const video = HTMLVideoElement.prototype;
    for (const [name, value] of Object.entries({ videoWidth: size[0], videoHeight: size[1] })) {
      vi.spyOn(video, name as 'videoWidth', 'get').mockReturnValue(value);
    }
    if (frameCallback) video.requestVideoFrameCallback = (callback) => waiting.push(callback as () => void);
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function (this: HTMLMediaElement) {
      if (!frame) return;
      waiting.forEach((callback) => callback());
      this.dispatchEvent(new Event('loadeddata'));
    });
  }

  beforeEach(() => {
    vi.useFakeTimers();
    for (const track of tracks) {
      track.stop.mockReset();
      track.readyState = 'live';
    }
    getDisplayMedia.mockReset().mockResolvedValue({ getTracks: () => tracks, getVideoTracks: () => [tracks[0]] });
    vi.stubGlobal('navigator', { mediaDevices: { getDisplayMedia } });
  });

  afterEach(() => {
    delete (HTMLVideoElement.prototype as Partial<HTMLVideoElement>).requestVideoFrameCallback;
  });

  function expectSharingStopped() {
    for (const track of tracks) expect(track.stop).toHaveBeenCalledOnce();
  }

  it('asks for this tab before anything is awaited', async () => {
    stubVideo();
    const captured = captureTab();
    expect(getDisplayMedia).toHaveBeenCalledExactlyOnceWith({
      video: { displaySurface: 'browser' },
      audio: false,
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
    });
    await vi.runAllTimersAsync();
    await captured;
  });

  it.each<[string, (() => void) | undefined, boolean]>([
    ['keeps its focus, or this page would be hidden and get no frame', () => undefined, true],
    ['that will not say so is captured all the same', () => { throw new DOMException('no', 'InvalidStateError'); }, false],
    ['in a browser that knows only the rest of it is captured all the same', undefined, false],
  ])('another tab the person chooses %s', async (_, setFocusBehavior, passed) => {
    stubVideo();
    const focus = vi.fn(setFocusBehavior);
    class Controller {}
    if (setFocusBehavior) Object.assign(Controller.prototype, { setFocusBehavior: focus });
    vi.stubGlobal('CaptureController', Controller);
    for (let i = 0; i < 2; i++) {
      const captured = captureTab();
      expect(getDisplayMedia, 'nothing is awaited before it').toHaveBeenCalledTimes(i + 1);
      await vi.runAllTimersAsync();
      expect(sizeOf(await captured)).toEqual([800, 600]);
    }
    const controllers = getDisplayMedia.mock.calls.map(([options]) => options.controller);
    expect(controllers.map((controller) => controller instanceof Controller)).toEqual([passed, passed]);
    if (!passed) return;
    expect(controllers[0], 'one serves a single capture').not.toBe(controllers[1]);
    expect(focus.mock.calls).toEqual([['no-focus-change'], ['no-focus-change']]);
  });

  it('another tab that stands still is asked for a frame again until one comes, each time after a longer wait', async () => {
    stubVideo({ frame: false });
    vi.stubGlobal('CaptureController', class { setFocusBehavior() {} });
    const rates: unknown[] = [];
    const times: number[] = [];
    const applyConstraints = vi.fn(async ({ frameRate }: MediaTrackConstraints) => {
      rates.push(frameRate);
      times.push(Date.now());
      if (rates.length === 2) waiting.forEach((callback) => callback());
      else throw new DOMException('not now', 'OverconstrainedError');
    });
    getDisplayMedia.mockResolvedValue({ getTracks: () => tracks, getVideoTracks: () => [Object.assign(tracks[0]!, { applyConstraints })] });
    const captured = captureTab();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(sizeOf(await captured)).toEqual([800, 600]);
    expect([rates.length, vi.getTimerCount()], 'none after the frame').toEqual([2, 0]);
    expect(times[1]! - times[0]!, 'a change starts a slow window’s first frame over').toBeGreaterThanOrEqual(500);
    expect(rates[0], 'the same again brings no frame').not.toBe(rates[1]);
  });

  it('draws once a menu that has just closed is out of the frame, then stops sharing', async () => {
    stubVideo();
    const captured = captureTab();
    await vi.advanceTimersByTimeAsync(299);
    expect(named('drawImage')).toHaveLength(0);
    expect(tracks[0].stop).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(sizeOf(await captured)).toEqual([800, 600]);
    expectSharingStopped();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('the page is repainted until a frame comes, and is as it was before the picture is taken', async () => {
    stubVideo({ frame: false });
    const before = document.body.innerHTML;
    const captured = captureTab();
    const looks: string[] = [];
    for (let i = 0; i < 5; i++) {
      await vi.advanceTimersToNextFrame();
      await vi.advanceTimersByTimeAsync(0);
      looks.push(document.body.innerHTML);
    }
    for (const [i, look] of looks.entries()) expect(look).not.toBe(i ? looks[i - 1] : before);

    waiting.forEach((callback) => callback());
    await vi.advanceTimersByTimeAsync(0);
    expect(document.body.innerHTML).toBe(before);
    expect(named('drawImage')).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(300);
    expect(sizeOf(await captured)).toEqual([800, 600]);
  });

  it('a big capture is scaled as it is read', async () => {
    stubVideo({ size: [4000, 3000] });
    const captured = captureTab();
    await vi.runAllTimersAsync();
    expect(sizeOf(await captured)).toEqual([2560, 1920]);
    expectNoLargeCanvas();
  });

  it('captures where the browser has no frame callback', async () => {
    stubVideo({ frameCallback: false });
    const captured = captureTab();
    await vi.advanceTimersByTimeAsync(300);
    expect(sizeOf(await captured)).toEqual([800, 600]);
  });

  it.each([
    ['before the first frame', 0],
    ['during the wait', 200],
  ])('a share that ends %s is no picture', async (_, after) => {
    stubVideo();
    const captured = captureTab();
    if (after) await vi.advanceTimersByTimeAsync(after);
    tracks[0].readyState = 'ended';
    await vi.runAllTimersAsync();
    expect(await captured).toBeNull();
    expect(calls).toEqual([]);
    expectSharingStopped();
  });

  it.each([
    ['before the prompt is answered', async (stop: () => void, allow: () => void) => (stop(), allow())],
    ['before the first frame', async (stop: () => void, allow: () => void) => (allow(), await vi.advanceTimersByTimeAsync(0), stop())],
    ['during the wait', async (stop: () => void, allow: () => void) => (allow(), await vi.advanceTimersByTimeAsync(200), stop())],
  ])('a capture given up %s ends the share and draws nothing', async (when, giveUp) => {
    stubVideo({ frame: when === 'during the wait' });
    let allow!: () => void;
    const stream = { getTracks: () => tracks, getVideoTracks: () => tracks };
    tracks.forEach((track) => track.stop.mockImplementation(() => (track.readyState = 'ended')));
    getDisplayMedia.mockImplementation(() => new Promise((resolve) => (allow = () => resolve(stream))));
    const stop = new AbortController();
    const captured = captureTab(stop.signal);
    await giveUp(() => stop.abort(), () => allow());
    await vi.advanceTimersByTimeAsync(0);
    for (const track of tracks) expect(track.readyState).toBe('ended');
    await vi.advanceTimersByTimeAsync(300);
    expect(await captured).toBeNull();
    expect([calls, vi.getTimerCount()]).toEqual([[], 0]);
  });

  it('the capture stops sharing when drawing fails', async () => {
    stubVideo();
    drawingFails = true;
    const captured = captureTab();
    await vi.runAllTimersAsync();
    expect(await captured).toBeNull();
    expectSharingStopped();
  });

  it('the capture stops sharing when the video does not play', async () => {
    stubVideo();
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    const captured = captureTab();
    await vi.advanceTimersByTimeAsync(0);
    expect(await captured).toBeNull();
    expectSharingStopped();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('the capture stops sharing when no frame comes in five seconds', async () => {
    stubVideo({ frame: false });
    const captured = captureTab();
    await vi.advanceTimersByTimeAsync(4_999);
    expect(tracks[0].stop).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(await captured).toBeNull();
    expectSharingStopped();
  });

  it('a refused prompt is no picture', async () => {
    getDisplayMedia.mockRejectedValue(new DOMException('refused', 'NotAllowedError'));
    expect(await captureTab()).toBeNull();
  });

  it.each([
    [true, true],
    [false, false],
  ])('a page whose policy says %s to sharing the screen: %s', (allowed, can) => {
    const allowsFeature = vi.fn((_feature: string) => allowed);
    Object.defineProperty(document, 'featurePolicy', { value: { allowsFeature }, configurable: true });
    expect(canCapture()).toBe(can);
    expect(allowsFeature).toHaveBeenCalledWith('display-capture');
    delete (document as { featurePolicy?: unknown }).featurePolicy;
  });

  it('an insecure page cannot capture', async () => {
    expect(canCapture()).toBe(true);
    vi.stubGlobal('navigator', { mediaDevices: {} });
    expect(canCapture()).toBe(false);
    vi.stubGlobal('navigator', { mediaDevices: undefined });
    expect(canCapture()).toBe(false);
    expect(await captureTab()).toBeNull();
  });
});
