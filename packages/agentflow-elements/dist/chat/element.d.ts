import { type UploadImpl } from './transport.js';
export declare class AgentFlowChat extends HTMLElement {
    #private;
    static elementsVersion: string;
    static scriptOrigin: string | null;
    static observedAttributes: string[];
    fetchImpl: typeof fetch | undefined;
    uploadImpl: UploadImpl | undefined;
    connectedCallback(): void;
    disconnectedCallback(): void;
    attributeChangedCallback(_name: string, before: string | null, after: string | null): void;
    /** Ends the visitor's chat and clears the window, for a site whose user signs out; unlike End chat, nothing stays on screen. */
    endChat(): void;
    /** Whether `captureScreen()` can capture now. `agentflow-chat:capture-ready` is dispatched each time it becomes true. */
    get canCapture(): boolean;
    /**
     * What Capture screen in the window does, for a button of the site's own: call it in the click. Where the browser
     * cannot capture, or the chat is not loaded, it opens the chat. Resolves once the visitor is done, and never rejects.
     */
    captureScreen(): Promise<void>;
    /**
     * What goes with a capture beside the page's address: the site's `release` and at most 20 short texts, 3 KB of JSON
     * in all. Each call replaces the one before.
     */
    setPageContext(context: {
        release?: string;
        [name: string]: string | undefined;
    }): void;
}
//# sourceMappingURL=element.d.ts.map