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
export declare const refusedFile: (status: number, code: string) => ChatKey;
/** The file as it will be sent, or why it cannot be: an upload the server cuts off reads as a lost network in a browser. */
export declare function prepare(file: File, rules: FileRules): Promise<Waiting | ChatKey>;
/** What waits once the editor has covered it: `was`, with its name, or a new capture. */
export declare function coveredCopy(blob: Blob, was: Waiting | null, details: PageDetails | undefined, rules: FileRules | undefined): Waiting | ChatKey;
/** The one file a paste brings; null for text copied with a picture of itself, as Word and Excel copy it. */
export declare function pastedFile(data: DataTransfer | null): File | null;
export declare function sizeText(bytes: number, locale: ChatLanguage): string;
export declare function problemText(problem: ChatKey, rules: FileRules | undefined, t: (key: ChatKey) => string, locale: ChatLanguage): string;
//# sourceMappingURL=attachment.d.ts.map