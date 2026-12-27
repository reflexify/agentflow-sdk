import { type Waiting } from './attachment.js';
import type { ChatKey, ChatLanguage } from './strings.js';
/** On a canvas, not an `<img>`: a site's `img-src` may refuse a `blob:` address. */
export declare function drawPreview(waiting: Waiting): Promise<void>;
/** The file in the bubble it was sent in. */
export declare function sentFile(waiting: Waiting): HTMLElement;
/** What is left of it once the window no longer holds it. */
export declare const goneFile: (kind: Waiting['kind'], text: string) => HTMLSpanElement;
export declare class FileTray {
    #private;
    readonly node: HTMLElement;
    readonly remove: HTMLButtonElement;
    constructor(removed: () => void);
    /** `adding`: the name of a file still being read, which takes the waiting one's place only once it has been. */
    paint(waiting: Waiting | null, adding: string | null, t: (key: ChatKey) => string, locale: ChatLanguage): void;
}
//# sourceMappingURL=tray.d.ts.map