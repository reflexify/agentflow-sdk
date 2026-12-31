import type { Waiting } from './attachment.js';
import { type ChatLanguage } from './strings.js';
/** The answer to a question: `message_id` names the question as its row does, which is not the row's own position. */
export interface Choice {
    message_id: string;
    key: string;
}
export interface Choices {
    message_id: string;
    options: {
        key: string;
        label: string;
    }[];
}
export type Author = 'visitor' | 'agent' | 'person' | 'system';
export interface LoggedMessage {
    position: number;
    author: Author;
    author_display: string | null;
    text: string;
    client_message_id: string | null;
    stream_id?: string;
    stream_segment?: number;
    /** Absent when false, and from a server older than the marker, whose park rows then read as whole replies. */
    stream_parked?: true;
    /**
     * A system row the platform wrote on its own account, which the window draws in its own words. `unanswered`: the run
     * answering the visitor failed having stored nothing. Absent on every other row, and from an older server.
     */
    notice?: string;
    /** The message came with a file, which the window cannot show again. */
    file?: 'file' | 'screenshot';
    /** The answers this message offers. Read through `choicesOf`. */
    choices?: Choices;
    /** On the visitor's message that answered by a press, whose `text` is the label. */
    choice?: Choice;
    created_at: string;
}
/** The answers a row offers, or null for a list that does not read, which leaves the row its text alone. */
export declare function choicesOf(row: LoggedMessage): Choices | null;
export interface ChatConfig {
    branding: {
        color: string | null;
        logo_url: string | null;
        languages: ChatLanguage[];
        greetings: Partial<Record<ChatLanguage, string>>;
    };
    verify_methods: string[];
    /** Absent from an older API, which never holds a first message. */
    verify_before_first_message?: boolean;
    /** Only while the chat takes files. */
    files?: {
        types: string[];
        max_bytes: number;
    };
    /** Only while the chat takes captures of the page. */
    capture?: true;
}
export interface OpenedSession {
    token: string;
    expires_at: string;
}
export declare class ChatRefusal extends Error {
    readonly status: number;
    readonly code: string;
    readonly retryAfterMs: number | null;
    constructor(status: number, code: string, retryAfterMs: number | null);
    get unavailable(): boolean;
}
export type VerifyMethod = 'email_code' | 'agentflow';
/** The methods the window can draw a form for; `site` is the site's own. */
export declare const drawableMethods: (methods: readonly string[]) => VerifyMethod[];
export type ReplyEvent = {
    kind: 'started' | 'activity';
    stream_id: string;
    segment: number;
    label: string | null;
} | {
    kind: 'delta';
    stream_id: string;
    segment: number;
    text: string;
} | {
    kind: 'done' | 'abandoned';
    stream_id: string;
    segment: number;
};
export type Sleep = (ms: number, signal?: AbortSignal) => Promise<void>;
export interface Upload {
    headers: Record<string, string>;
    body: FormData;
    signal?: AbortSignal;
    onProgress(fraction: number): void;
}
export type UploadImpl = (url: string, upload: Upload) => Promise<Response>;
export interface ChatApiOptions {
    upload?: UploadImpl;
    sleep?: Sleep;
    random?: () => number;
}
export type FollowState = 'connecting' | 'live' | 'waiting' | 'ended';
export interface FollowHandlers {
    message(row: LoggedMessage): void;
    typing(until: number | null): void;
    reply(event: ReplyEvent): void;
    verify(methods: VerifyMethod[]): void;
    closed(reason: string): void;
    invalid(): void;
    unavailable(): void;
    unreachable(): void;
    state(state: FollowState): void;
}
export interface Follow {
    stop(): void;
}
export type ChatApi = ReturnType<typeof chatApi>;
/** The logo `GET config` names, resolved against the URL that answered it, so
 *  an uploaded logo's relative address (`logo/{id}`) names the origin and path
 *  the window reaches the API at. Kept only when it is `https` or on that origin. */
export declare function logoUrl(value: string | null | undefined, configUrl: string): string | null;
export declare function apiOrigin(attribute: string | null, scriptOrigin: string | null, pageOrigin: string): string;
export declare function chatApi(origin: string, publicKey: string, fetchImpl: typeof fetch, options?: ChatApiOptions): {
    config: (failed?: () => void, attempts?: number) => Promise<ChatConfig>;
    openSession: (identityToken?: string, signal?: AbortSignal) => Promise<OpenedSession>;
    post: (token: string, content: {
        text: string;
    } | {
        choice: Choice;
    }, clientMessageId: string, signal?: AbortSignal) => Promise<{
        position: number;
    }>;
    postFile: (token: string, text: string, clientMessageId: string, file: Waiting, onProgress: (fraction: number) => void, signal?: AbortSignal) => Promise<void>;
    history: (token: string, after: number) => Promise<LoggedMessage[]>;
    close: (token: string) => Promise<void>;
    identify: (token: string, identityToken: string, signal?: AbortSignal) => Promise<void>;
    giveEmail: (token: string, email: string) => Promise<void>;
    sendCode: (token: string, email: string) => Promise<unknown>;
    confirmCode: (token: string, code: string, language: ChatLanguage) => Promise<void>;
    startSignIn: (token: string) => Promise<{
        authorize_url: string;
    }>;
    confirmSignIn: (token: string, code: string, language: ChatLanguage) => Promise<void>;
    follow: (token: string, after: number, on: FollowHandlers) => Follow;
};
//# sourceMappingURL=transport.d.ts.map