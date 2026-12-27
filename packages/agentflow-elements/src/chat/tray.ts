import { sizeText, type Waiting } from './attachment.js';
import { h, icon, setText } from './dom.js';
import { canEdit } from './editor.js';
import type { ChatKey, ChatLanguage } from './strings.js';

const DOCUMENT = 'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2zM14 2v5a1 1 0 0 0 1 1h5M10 9H8M16 13H8M16 17H8';
const PICTURE = 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 9a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21';
const PENCIL =
  'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4';
/** Twice the most a sent picture is drawn at, so it is sharp on a phone. */
const PREVIEW_SIDE = 520;

const previews = new WeakMap<Waiting, HTMLCanvasElement>();

function drawnAt(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, PREVIEW_SIDE / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d')?.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** On a canvas, not an `<img>`: a site's `img-src` may refuse a `blob:` address. */
export async function drawPreview(waiting: Waiting): Promise<void> {
  if (!waiting.picture) return;
  const bitmap = await createImageBitmap(waiting.blob).catch(() => null);
  if (!bitmap) return;
  previews.set(waiting, drawnAt(bitmap, bitmap.width, bitmap.height));
  bitmap.close();
}

export const dropPreview = (waiting: Waiting) => previews.delete(waiting);

function pictureOf(waiting: Waiting): HTMLCanvasElement | null {
  const preview = previews.get(waiting);
  return preview ? drawnAt(preview, preview.width, preview.height) : null;
}

const line = (part: string, path: string, text: string) => h('span', { part }, icon(path), h('span', {}, document.createTextNode(text)));

/** The file in the bubble it was sent in. */
export function sentFile(waiting: Waiting, name: string): HTMLElement {
  const picture = pictureOf(waiting);
  if (!picture) return line('document', DOCUMENT, name);
  picture.setAttribute('part', 'picture');
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', name);
  return picture;
}

/** What the visitor knows it by. */
export const nameOf = (waiting: Waiting, t: (key: ChatKey) => string) => (waiting.kind === 'screenshot' ? t('screenshot') : waiting.name);

/** What is left of it once the window no longer holds it. */
export const goneFile = (kind: Waiting['kind'], text: string) => line('file-gone', kind === 'screenshot' ? PICTURE : DOCUMENT, text);

export class FileTray {
  readonly node: HTMLElement;
  readonly edit: HTMLButtonElement;
  readonly remove: HTMLButtonElement;
  readonly #preview = h('span', { part: 'file-preview', 'aria-hidden': 'true' });
  readonly #name = h('span', { part: 'file-name' });
  readonly #size = h('span', { part: 'file-size' });
  #shown: HTMLCanvasElement | undefined;

  constructor(edited: () => void, removed: () => void) {
    this.edit = h('button', { part: 'file-edit', type: 'button' }, icon(PENCIL));
    this.edit.addEventListener('click', edited);
    this.remove = h('button', { part: 'file-remove', type: 'button' }, icon('M18 6 6 18M6 6l12 12'));
    this.remove.addEventListener('click', removed);
    this.node = h('div', { part: 'tray', hidden: '' }, this.#preview, h('span', { part: 'file-about' }, this.#name, this.#size), this.edit, this.remove);
  }

  /** `adding`: the name of a file still being read, which takes the waiting one's place only once it has been. */
  paint(waiting: Waiting | null, adding: string | null, t: (key: ChatKey) => string, locale: ChatLanguage): void {
    this.node.hidden = waiting === null && adding === null;
    this.node.setAttribute('data-state', adding === null ? 'ready' : 'adding');
    for (const [button, key] of [[this.edit, 'editPicture'], [this.remove, 'removeFile']] as const) {
      button.setAttribute('aria-label', t(key));
      button.title = t(key);
    }
    this.edit.hidden = !waiting?.picture || adding !== null || !canEdit();
    setText(this.#name, waiting ? nameOf(waiting, t) : (adding ?? ''));
    setText(this.#size, adding !== null ? t('addingFile') : !waiting ? '' : waiting.details ? t('pageIncluded') : sizeText(waiting.blob.size, locale));
    const preview = waiting ? previews.get(waiting) : undefined;
    if (preview === this.#shown && this.#preview.firstChild) return;
    this.#shown = preview;
    this.#preview.replaceChildren((waiting && pictureOf(waiting)) ?? icon(DOCUMENT));
  }
}
