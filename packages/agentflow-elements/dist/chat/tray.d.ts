import { type Waiting } from './attachment.js';
import type { ChatKey, ChatLanguage } from './strings.js';
/** On a canvas, not an `<img>`: a site's `img-src` may refuse a `blob:` address. */
export declare function drawPreview(waiting: Waiting): Promise<void>;
export declare const dropPreview: (waiting: Waiting) => boolean;
/** The file in the bubble it was sent in. */
export declare function sentFile(waiting: Waiting, name: string): HTMLElement;
/** What the visitor knows it by. */
export declare const nameOf: (waiting: Waiting, t: (key: ChatKey) => string) => string;
/** What is left of it once the window no longer holds it. */
export declare const goneFile: (kind: Waiting['kind'], text: string) => HTMLSpanElement;
export declare class FileTray {
    #private;
    readonly node: HTMLElement;
    readonly edit: HTMLButtonElement;
    readonly remove: HTMLButtonElement;
    constructor(edited: () => void, removed: () => void);
    /** `adding`: the name of a file still being read, which takes the waiting one's place only once it has been. */
    paint(waiting: Waiting | null, adding: string | null, t: (key: ChatKey) => string, locale: ChatLanguage): void;
}
//# sourceMappingURL=tray.d.ts.map