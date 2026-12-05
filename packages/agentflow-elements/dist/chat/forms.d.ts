import type { ChatKey } from './strings.js';
import { type VerifyMethod } from './transport.js';
export interface SheetActions {
    sendCode(email: string): Promise<void>;
    confirmCode(code: string): Promise<void>;
    startSignIn(): Promise<string>;
    confirmSignIn(code: string): Promise<void>;
    giveEmail(email: string): Promise<void>;
    verified(): void;
    emailGiven(): void;
    hidden(): void;
    /** The verify form went away, by Not now, a refusal, a confirm or another form taking its place. */
    closed(): void;
}
/** Why the window asks: a tool the app refused (`asked`), or messages it holds until the visitor confirms (`send`). */
export type VerifyReason = 'asked' | 'send';
export declare class ChatSheet {
    #private;
    readonly node: HTMLElement;
    constructor(t: (key: ChatKey) => string, actions: SheetActions);
    get verifying(): boolean;
    /** Whether the form asks the visitor to confirm so that held messages can go, rather than because a tool asked. */
    get toSend(): boolean;
    askVerify(methods: VerifyMethod[], reason?: VerifyReason): void;
    askEmail(): void;
    hide(): void;
    /** The next visitor on a shared device never sees this one's address. */
    clear(): void;
    paint(): void;
}
//# sourceMappingURL=forms.d.ts.map