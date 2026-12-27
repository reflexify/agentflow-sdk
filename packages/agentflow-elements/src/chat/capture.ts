import type { Mark } from '../capture/marks.js';
import { captureTab, readPicture } from '../capture/picture.js';
import type { Waiting } from './attachment.js';
import { openEditor, type EditorOptions } from './editor.js';

export interface SiteContext {
  release: string | null;
  values: Record<string, string>;
}

/** What goes with a capture, named as the server takes it. */
export interface PageDetails {
  page: string;
  browser: string;
  window: string;
  language: string;
  site: SiteContext | null;
}

/** The server refuses details over 4,096 bytes as a whole, so the largest of each must fit in it together. */
const MAX_BYTES = { page: 512, browser: 400, language: 35, site: 3 * 1024 };
const MAX_VALUES = 20;

/** A lone UTF-16 surrogate, which JSON cannot carry as text, in place of a pair; the pair matches first. */
const SURROGATE = /[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g;
export const wellFormed = (text: string) => text.replace(SURROGATE, (pair) => (pair.length === 2 ? pair : '\uFFFD'));

const jsonBytes = (value: unknown) => new TextEncoder().encode(JSON.stringify(value)).length;

function cut(text: string, bytes: number): string {
  let kept = '';
  let left = bytes;
  for (const character of text) {
    left -= jsonBytes(character) - 2;
    if (left < 0) break;
    kept += character;
  }
  return kept;
}

/** What the site says of its page, as it is sent; null when it is more or other than may be. */
export function siteContext(context: Record<string, unknown>): SiteContext | null {
  try {
    return readContext(context);
  } catch {
    // The site's own object may throw as it is read.
    return null;
  }
}

function readContext(context: Record<string, unknown>): SiteContext | null {
  const { release = null, ...others } = Object(context) as Record<string, unknown>;
  const entries = Object.entries(others).filter(([, value]) => value !== undefined);
  const texts = [...entries.flat(), ...(release === null ? [] : [release])];
  if (context === null || typeof context !== 'object' || entries.length > MAX_VALUES) return null;
  if (!texts.every((text) => typeof text === 'string' && !text.includes('\0'))) return null;
  const site = {
    release: release === null ? null : wellFormed(release as string),
    values: Object.fromEntries(entries.map(([name, value]) => [wellFormed(name), wellFormed(value as string)])),
  };
  return jsonBytes(site) > MAX_BYTES.site ? null : site;
}

export function pageDetails(site: SiteContext | null, { pathname }: Pick<Location, 'pathname'> = location): PageDetails {
  // A second slash would name a host in a link made of it, and a page such as `about:srcdoc` has no path.
  const path = /^[/\\]/.test(pathname) ? pathname.replace(/^[/\\]+/, '/') : '/';
  const page = cut(path, MAX_BYTES.page);
  return {
    page: page === path ? page : page.replace(/%.?$/, ''),
    browser: cut(navigator.userAgent, MAX_BYTES.browser),
    window: `${innerWidth}x${innerHeight}`,
    language: cut(navigator.language, MAX_BYTES.language),
    site,
  };
}

interface Original {
  picture: HTMLCanvasElement;
  marks: Mark[];
}

export interface Taken extends Original {
  covered: Blob;
  details?: PageDetails;
}

/** What came of it: `refused` by the visitor or the browser, which may have no way to open the editor, `cancelled` in the editor, `gone` when nobody waits for it. */
export type Outcome = Taken | 'refused' | 'unreadable' | 'cancelled' | 'gone';

/** Empties the canvas at once, whoever still refers to it. */
const release = (picture: HTMLCanvasElement) => void (picture.width = picture.height = 0);

/**
 * One capture, or one edit of the picture that waits, at a time. The only place that keeps a picture that is not
 * covered: the original of the one that waits.
 */
export class ScreenCapture {
  site: SiteContext | null = null;
  #running: { stop: AbortController; edits: boolean } | null = null;
  #original: Original | null = null;
  readonly #hide: (hidden: boolean) => void;
  readonly #look: () => Pick<EditorOptions, 't' | 'lang' | 'accent' | 'onAccent'>;

  /** `hide`: takes the window out of the picture while the browser asks and answers. */
  constructor(hide: (hidden: boolean) => void, look: () => Pick<EditorOptions, 't' | 'lang' | 'accent' | 'onAccent'>) {
    this.#hide = hide;
    this.#look = look;
  }

  get busy(): boolean {
    return this.#running !== null;
  }

  /** Ends what is under way, the browser's prompt still open or not. */
  stop(): void {
    if (!this.#running) return;
    this.#running.stop.abort();
    this.#running = null;
    this.#hide(false);
  }

  /** The original of the picture that waits from now on, null for one with none; the last one's is released. */
  keep(next: Original | null): void {
    if (this.#running?.edits) this.stop();
    if (this.#original && this.#original.picture !== next?.picture) release(this.#original.picture);
    this.#original = next && { picture: next.picture, marks: next.marks };
  }

  /** Drops what was taken; a picture that waits keeps its original. */
  discard({ picture }: Taken): void {
    if (picture !== this.#original?.picture) release(picture);
  }

  /** Asks the browser before anything is awaited, or it no longer counts as the visitor's click. */
  take(): Promise<Outcome> {
    return this.#run(false, async (signal) => {
      const details = pageDetails(this.site);
      const picture = await this.#shoot(signal);
      return picture ? this.#cover(signal, { picture, marks: [] }, details, true) : 'refused';
    });
  }

  edit(waiting: Waiting, retakes: boolean): Promise<Outcome> {
    return this.#run(true, async (signal) => {
      if (!this.#original) {
        const picture = await readPicture(waiting.blob);
        if (!picture) return 'unreadable';
        if (signal.aborted) {
          release(picture);
          return 'gone';
        }
        this.#original = { picture, marks: [] };
      }
      const outcome = await this.#cover(signal, this.#original, waiting.details, retakes);
      return outcome === 'refused' ? 'unreadable' : outcome;
    });
  }

  async #run(edits: boolean, work: (signal: AbortSignal) => Promise<Outcome>): Promise<Outcome> {
    if (this.#running) return 'gone';
    const running = { stop: new AbortController(), edits };
    this.#running = running;
    try {
      const outcome = await work(running.stop.signal);
      return running.stop.signal.aborted ? 'gone' : outcome;
    } finally {
      if (this.#running === running) this.#running = null;
    }
  }

  async #shoot(signal: AbortSignal): Promise<HTMLCanvasElement | null> {
    this.#hide(true);
    const stopped = new Promise<null>((resolve) => signal.addEventListener('abort', () => resolve(null), { once: true }));
    const taking = captureTab(signal);
    // An answer that comes after the visitor has gone is nobody's.
    void taking.then((picture) => signal.aborted && picture && release(picture));
    try {
      return await Promise.race([taking, stopped]);
    } finally {
      // Another capture may be under way by then, and hide the window for itself.
      if (!signal.aborted) this.#hide(false);
    }
  }

  async #cover(signal: AbortSignal, { picture, marks }: Original, details: PageDetails | undefined, retakes: boolean): Promise<Outcome> {
    const seen = new Set([picture]);
    const retake = async () => {
      const next = pageDetails(this.site);
      const again = await this.#shoot(signal);
      if (again) {
        details = next;
        seen.add(again);
      }
      return again;
    };
    const edited = await openEditor({ picture, marks, signal, ...this.#look(), ...(retakes ? { retake } : {}) }).catch(() => undefined);
    for (const each of seen) if (each !== edited?.picture && each !== this.#original?.picture) release(each);
    if (edited === undefined) return 'refused';
    return edited ? { ...edited, details } : 'cancelled';
  }
}
