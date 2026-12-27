import { redraw } from '../capture/index.js';
import type { PageDetails } from './capture.js';
import type { ChatKey, ChatLanguage } from './strings.js';
import type { ChatConfig } from './transport.js';

export interface Waiting {
  kind: 'file' | 'screenshot';
  blob: Blob;
  name: string;
  picture: boolean;
  /** On a capture alone: the page it shows. */
  details?: PageDetails;
}

export type FileRules = NonNullable<ChatConfig['files']>;

const PICTURES = ['.png', '.jpg', '.jpeg', '.webp'];
const KINDS: [endings: string[], name: ChatKey][] = [
  [PICTURES, 'kindPicture'],
  [['.pdf'], 'kindPdf'],
  [['.docx'], 'kindWord'],
  [['.xlsx'], 'kindExcel'],
  [['.txt'], 'kindText'],
  [['.csv'], 'kindCsv'],
];

const REFUSED: Record<string, ChatKey> = {
  VISITOR_FILE_TOO_LARGE: 'fileTooLarge',
  VISITOR_FILE_TYPE: 'fileType',
  VISITOR_FILE_PROTECTED: 'fileProtected',
  VISITOR_FILE_PAGES: 'filePages',
  VISITOR_FILE_ENCODING: 'fileEncoding',
  VISITOR_FILE_UNREADABLE: 'fileUnreadable',
  VISITOR_FILE_TIMEOUT: 'fileTimeout',
  VISITOR_FILE_LIMIT: 'fileLimit',
  VISITOR_FILE_BUSY: 'fileBusy',
  VISITOR_FILE_ROOM: 'fileRoom',
  VISITOR_FILES_OFF: 'filesOff',
};

export const refusedFile = (status: number, code: string): ChatKey => REFUSED[code] ?? (status === 413 ? 'fileTooLarge' : 'fileRefused');

/** The file as it will be sent, or why it cannot be: an upload the server cuts off reads as a lost network in a browser. */
export async function prepare(file: File, rules: FileRules): Promise<Waiting | ChatKey> {
  const ending = /\.[^.]*$/.exec(file.name)?.[0].toLowerCase() ?? '';
  if (!rules.types.includes(ending)) return 'fileType';
  if (file.size === 0) return 'fileUnreadable';
  if (PICTURES.includes(ending)) {
    // A photo's file can hold where it was taken.
    const drawn = await redraw(file);
    if (!drawn) return 'fileUnreadable';
    if (drawn.blob.size > rules.max_bytes) return 'fileTooLarge';
    return { kind: 'file', blob: drawn.blob, name: `${file.name.slice(0, -ending.length)}.${drawn.extension}`, picture: true };
  }
  if (file.size > rules.max_bytes) return 'fileTooLarge';
  // A `File` is a handle to the disk: saved again or deleted before it is sent, it would go with other bytes or not at all.
  const bytes = await file.arrayBuffer().catch(() => null);
  return bytes ? { kind: 'file', blob: new Blob([bytes], { type: file.type }), name: file.name, picture: false } : 'fileUnreadable';
}

/** What waits once the editor has covered it: `was`, with its name, or a new capture. */
export function coveredCopy(blob: Blob, was: Waiting | null, details: PageDetails | undefined, rules: FileRules | undefined): Waiting | ChatKey {
  if (rules && blob.size > rules.max_bytes) return 'fileTooLarge';
  const name = `${was ? was.name.replace(/\.[^.]*$/, '') : 'screenshot'}.${blob.type === 'image/jpeg' ? 'jpg' : 'png'}`;
  return { kind: was?.kind ?? 'screenshot', blob, name, picture: true, details };
}

/** The one file a paste brings; null for text copied with a picture of itself, as Word and Excel copy it. */
export function pastedFile(data: DataTransfer | null): File | null {
  if (!data || ['text/plain', 'text/html'].every((type) => data.types.includes(type))) return null;
  return data.files[0] ?? null;
}

export function sizeText(bytes: number, locale: ChatLanguage): string {
  const megabytes = bytes / 1024 ** 2;
  const [value, unit] = megabytes >= 1 ? [megabytes, 'MB'] : [Math.max(1, Math.round(bytes / 1024)), 'KB'];
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} ${unit}`;
}

export function problemText(problem: ChatKey, rules: FileRules | undefined, t: (key: ChatKey) => string, locale: ChatLanguage): string {
  const text = t(problem);
  if (!rules) return text.includes('{') ? t('fileRefused') : text;
  const kinds = KINDS.filter(([endings]) => endings.some((ending) => rules.types.includes(ending))).map(([, name]) => t(name));
  const last = kinds.pop() ?? '';
  return text
    .replace('{size}', sizeText(rules.max_bytes, locale))
    .replace('{kinds}', kinds.length > 0 ? `${kinds.join(', ')} ${t('or')} ${last}` : last);
}
