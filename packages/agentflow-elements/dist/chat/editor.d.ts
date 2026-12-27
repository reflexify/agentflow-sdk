import { type Mark } from '../capture/marks.js';
import type { ChatKey } from './strings.js';
export interface Edited {
    picture: HTMLCanvasElement;
    marks: Mark[];
    /** The picture with its marks painted in: the only copy that may be sent. */
    covered: Blob;
}
export interface EditorOptions {
    picture: HTMLCanvasElement;
    marks: Mark[];
    t: (key: ChatKey) => string;
    /**
     * Given for a capture alone. Called in the click, with the editor out of the way until it answers; null keeps the
     * picture and its marks.
     */
    retake?: () => Promise<HTMLCanvasElement | null>;
    signal: AbortSignal;
    /** The connection's colour and one that reads on it; the window's own neutral when left out. */
    accent?: string;
    onAccent?: string;
    /** What language `t` answers in. */
    lang?: string;
}
/** Safari before 15.4 has no `<dialog>`. */
export declare const canEdit: () => boolean;
/**
 * Shows the picture over the whole page, for the visitor to cover what is private. Null when they leave, when `signal`
 * aborts and when the site takes the editor out of its page. The shadow root is closed, so the site's scripts and the
 * recorders it runs do not find the picture before it is covered. They can still aim events of their own at its host, or
 * at the page: every listener on `window` takes `isTrusted` ones alone, or a script could uncover the picture and add it.
 * Rejects when it cannot open, with nothing of it left in the page.
 */
export declare function openEditor(options: EditorOptions): Promise<Edited | null>;
//# sourceMappingURL=editor.d.ts.map