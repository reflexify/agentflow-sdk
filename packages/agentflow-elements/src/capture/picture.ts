import type { Mark } from './marks.js';

export const MAX_SIDE = 2560;
export const MAX_BYTES = 5 * 1024 * 1024;

const FRAME_TIMEOUT_MS = 5_000;
/** Long enough for a menu that has just closed to be out of the frame. */
const SETTLE_MS = 300;
const LOSSY_QUALITY = 0.85;
const SHRINK = 0.75;
export const ARROW_COLOUR = '#e5484d';

/** TypeScript's DOM types leave out the last two. */
type CaptureOptions = DisplayMediaStreamOptions & { preferCurrentTab: boolean; selfBrowserSurface: 'include' };

const CAPTURE: CaptureOptions = {
  video: { displaySurface: 'browser' },
  audio: false,
  preferCurrentTab: true,
  selfBrowserSurface: 'include',
};

export function canCapture(): boolean {
  return typeof navigator.mediaDevices?.getDisplayMedia === 'function';
}

/**
 * Null when the person refuses, or when no picture could be taken. Nothing may be awaited before the prompt is
 * asked for, or the browser no longer counts it as the person's click.
 */
export async function captureTab(): Promise<HTMLCanvasElement | null> {
  let stream: MediaStream | undefined;
  try {
    stream = await navigator.mediaDevices.getDisplayMedia(CAPTURE);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.srcObject = stream;
    await firstFrame(video);
    await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
    // Once the share has ended the video keeps its size but draws black.
    if (stream.getVideoTracks()[0]?.readyState !== 'live') return null;
    return read(video, video.videoWidth, video.videoHeight);
  } catch {
    return null;
  } finally {
    stream?.getTracks().forEach((track) => track.stop());
  }
}

function firstFrame(video: HTMLVideoElement): Promise<void> {
  let timer: ReturnType<typeof setTimeout>;
  const stopPainting = keepPainting();
  return new Promise<void>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error('No frame came')), FRAME_TIMEOUT_MS);
    // Asked for before `play`: a page that is not changing sends a single frame.
    if (typeof video.requestVideoFrameCallback === 'function') video.requestVideoFrameCallback(() => resolve());
    else video.addEventListener('loadeddata', () => resolve(), { once: true });
    video.play().catch(reject);
  }).finally(() => {
    clearTimeout(timer);
    stopPainting();
  });
}

/** Chrome sends a frame when the tab paints, so one that has gone still by the time it is shared sends none. */
function keepPainting(): () => void {
  const dot = document.createElement('div');
  dot.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;z-index:2147483647;pointer-events:none';
  document.body.append(dot);
  let next: number;
  let odd = false;
  const paint = () => {
    odd = !odd;
    dot.style.backgroundColor = `rgba(0, 0, 0, ${odd ? 0.01 : 0.02})`;
    next = requestAnimationFrame(paint);
  };
  paint();
  return () => {
    cancelAnimationFrame(next);
    dot.remove();
  };
}

/** Null when the browser cannot read the file. Always a new canvas: a photo's file can hold where it was taken. */
export async function readPicture(file: Blob): Promise<HTMLCanvasElement | null> {
  return decoded(file, '#fff');
}

async function decoded(file: Blob, ground: '#fff' | null): Promise<HTMLCanvasElement | null> {
  let bitmap: ImageBitmap | undefined;
  try {
    bitmap = await decode(file);
    return read(bitmap, bitmap.width, bitmap.height, ground);
  } catch {
    return null;
  } finally {
    bitmap?.close();
  }
}

/** Not an `<img>`: a site's `img-src` may refuse a `blob:` address. */
async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    // A photo is turned the way its camera was held.
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (error) {
    // An older engine does not know the value.
    if (error instanceof TypeError) return createImageBitmap(file);
    throw error;
  }
}

const EXTENSIONS = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' } as const;
type PictureType = keyof typeof EXTENSIONS;
const isPictureType = (type: string): type is PictureType => Object.hasOwn(EXTENSIONS, type);

/**
 * A file's picture alone, upright and at most `MAX_BYTES`, with nothing else the file held. In the file's own format
 * where this browser writes it. Null when the browser cannot read it.
 */
export async function redraw(file: Blob): Promise<{ blob: Blob; extension: 'png' | 'jpg' | 'webp' } | null> {
  const type = isPictureType(file.type) ? file.type : 'image/png';
  const picture = await decoded(file, type === 'image/jpeg' ? '#fff' : null);
  if (!picture) return null;
  try {
    let blob = await encode(picture, type);
    if (blob.size > MAX_BYTES) blob = await fitted(read(picture, picture.width, picture.height)!, [], 'image/jpeg');
    // Safari writes a PNG when asked for a WebP.
    return isPictureType(blob.type) ? { blob, extension: EXTENSIONS[blob.type] } : null;
  } catch {
    return null;
  }
}

function read(source: CanvasImageSource, width: number, height: number, ground: '#fff' | null = '#fff'): HTMLCanvasElement | null {
  if (!width || !height) return null;
  // Scaled in the first draw: iOS Safari draws nothing on a canvas the size of a phone's photo.
  const { canvas, context } = blank(width, height, Math.min(1, MAX_SIDE / Math.max(width, height)));
  // A JPEG has no transparency and would turn it black.
  if (ground) {
    context.fillStyle = ground;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function blank(width: number, height: number, scale: number) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D canvas');
  context.imageSmoothingQuality = 'high';
  return { canvas, context };
}

/** Every pixel the box touches, however little of it. */
export function pixelBox(
  mark: Extract<Mark, { kind: 'box' }>,
  width: number,
  height: number,
): { x: number; y: number; w: number; h: number } {
  const x = Math.max(0, Math.floor(mark.x * width));
  const y = Math.max(0, Math.floor(mark.y * height));
  const right = Math.min(width, Math.ceil((mark.x + mark.w) * width));
  const bottom = Math.min(height, Math.ceil((mark.y + mark.h) * height));
  return { x, y, w: right - x, h: bottom - y };
}

/** A PNG, or a JPEG that fits when the PNG is over `MAX_BYTES`. */
export async function flatten(picture: HTMLCanvasElement, marks: Mark[]): Promise<Blob> {
  return fitted(paint(picture, marks, 1), marks, 'image/png');
}

/** `whole` already has its marks painted; they are painted again on each smaller copy. */
async function fitted(whole: HTMLCanvasElement, marks: Mark[], type: PictureType): Promise<Blob> {
  const first = await encode(whole, type);
  if (first.size <= MAX_BYTES) return first;
  let jpeg = type === 'image/jpeg' ? first : await encode(whole, 'image/jpeg');
  for (let scale = SHRINK; jpeg.size > MAX_BYTES; scale *= SHRINK) {
    // From the covered picture, not the original: scaling blurs what is under a box out past its edge.
    jpeg = await encode(paint(whole, marks, scale), 'image/jpeg');
  }
  return jpeg;
}

function paint(source: HTMLCanvasElement, marks: Mark[], scale: number): HTMLCanvasElement {
  const { canvas, context } = blank(source.width, source.height, scale);
  const { width, height } = canvas;
  context.drawImage(source, 0, 0, width, height);
  context.fillStyle = '#000';
  for (const mark of marks) {
    if (mark.kind !== 'box') continue;
    const { x, y, w, h } = pixelBox(mark, width, height);
    context.fillRect(x, y, w, h);
  }
  for (const mark of marks) {
    if (mark.kind === 'arrow') strokeArrow(context, mark, width, height);
  }
  return canvas;
}

/** An arrow in the pixels of a picture this size: drawn on screen as it is painted into the one that is sent. */
export function arrowShape(mark: Extract<Mark, { kind: 'arrow' }>, width: number, height: number) {
  const line = Math.max(2, Math.max(width, height) / 200);
  const head = (line * 10) / 3;
  const tip = { x: mark.x2 * width, y: mark.y2 * height };
  const tail = { x: mark.x * width, y: mark.y * height };
  const angle = Math.atan2(tip.y - tail.y, tip.x - tail.x);
  const barb = (turn: number) => ({
    x: tip.x - head * Math.cos(angle + turn),
    y: tip.y - head * Math.sin(angle + turn),
  });
  return { line, tail, tip, barbs: [barb(0.5), barb(-0.5)] };
}

function strokeArrow(
  context: CanvasRenderingContext2D,
  mark: Extract<Mark, { kind: 'arrow' }>,
  width: number,
  height: number,
) {
  const { line, tail, tip, barbs } = arrowShape(mark, width, height);
  context.strokeStyle = ARROW_COLOUR;
  context.lineWidth = line;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(tail.x, tail.y);
  context.lineTo(tip.x, tip.y);
  context.moveTo(barbs[0].x, barbs[0].y);
  context.lineTo(tip.x, tip.y);
  context.lineTo(barbs[1].x, barbs[1].y);
  context.stroke();
}

function encode(canvas: HTMLCanvasElement, type: PictureType): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The picture could not be encoded'))),
      type,
      type === 'image/png' ? undefined : LOSSY_QUALITY,
    );
  });
}
