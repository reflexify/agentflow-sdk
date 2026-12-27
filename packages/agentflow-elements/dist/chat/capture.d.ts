import type { Mark } from '../capture/marks.js';
import type { Waiting } from './attachment.js';
import { type EditorOptions } from './editor.js';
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
export declare const wellFormed: (text: string) => string;
/** What the site says of its page, as it is sent; null when it is more or other than may be. */
export declare function siteContext(context: Record<string, unknown>): SiteContext | null;
export declare function pageDetails(site: SiteContext | null, { pathname }?: Pick<Location, 'pathname'>): PageDetails;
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
/**
 * One capture, or one edit of the picture that waits, at a time. The only place that keeps a picture that is not
 * covered: the original of the one that waits.
 */
export declare class ScreenCapture {
    #private;
    site: SiteContext | null;
    /** `hide`: takes the window out of the picture while the browser asks and answers. */
    constructor(hide: (hidden: boolean) => void, look: () => Pick<EditorOptions, 't' | 'lang' | 'accent' | 'onAccent'>);
    get busy(): boolean;
    /** Ends what is under way, the browser's prompt still open or not. */
    stop(): void;
    /** The original of the picture that waits from now on, null for one with none; the last one's is released. */
    keep(next: Original | null): void;
    /** Drops what was taken; a picture that waits keeps its original. */
    discard({ picture }: Taken): void;
    /** Asks the browser before anything is awaited, or it no longer counts as the visitor's click. */
    take(): Promise<Outcome>;
    edit(waiting: Waiting, retakes: boolean): Promise<Outcome>;
}
export {};
//# sourceMappingURL=capture.d.ts.map