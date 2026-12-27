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
}
//# sourceMappingURL=element.d.ts.map