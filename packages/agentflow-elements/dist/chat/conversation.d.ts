import type { Waiting } from './attachment.js';
import type { Choice, LoggedMessage, ReplyEvent } from './transport.js';
/**
 * `held`: written while the chat must be verified first, and posted only once it is. `refused`: refused for what it
 * is, so sending it again could only be refused again.
 */
export type PendingState = 'sending' | 'sent' | 'failed' | 'held' | 'refused';
export interface Pending {
    clientId: string;
    text: string;
    state: PendingState;
    file?: Waiting;
    /** A press, whose `text` is the label. It answers a question of the chat it was made in, so it goes into no other. */
    choice?: Choice;
    /** What a file the window no longer shows was. With `file` still there, it is only on its way: sent, it goes. */
    fileGone?: Waiting['kind'];
}
export interface Reply {
    streamId: string;
    segment: number;
    afterPosition: number;
    label: string | null;
    text: string;
    done: boolean;
    shown: 'live' | 'unsent' | 'restUnsent';
    /** The stored row at `segment` ends a park, as the server marks it: the step waits on a tool and goes on later. */
    parked: boolean;
    resumedSegment: number | null;
}
export interface Conversation {
    rows: LoggedMessage[];
    pending: Pending[];
    typingUntil: number | null;
    replies: Reply[];
    /** The questions a press was refused as closed, which may have no row to say so. */
    closed: readonly string[];
}
export type ConversationAction = {
    type: 'write';
    clientId: string;
    text: string;
    held?: boolean;
    file?: Waiting;
    choice?: Choice;
} | {
    type: 'posted' | 'failed' | 'refused' | 'retry' | 'hold';
    clientId: string;
} | {
    type: 'release';
} | {
    type: 'logged';
    row: LoggedMessage;
} | {
    type: 'reply';
    event: ReplyEvent;
} | {
    type: 'typing';
    until: number | null;
} | {
    type: 'reconnected';
} | {
    type: 'reset';
} | {
    type: 'forgetFiles' | 'hideFiles';
} | {
    type: 'clear';
    keep?: readonly string[];
} | {
    type: 'drop';
    clientIds: readonly string[];
} | {
    type: 'choiceClosed';
    messageId: string;
};
export declare const EMPTY_CONVERSATION: Conversation;
export declare function storedRow(rows: readonly LoggedMessage[], streamId: string, segment: number): LoggedMessage | undefined;
export declare function reduce(c: Conversation, action: ConversationAction): Conversation;
export declare function lastPosition(c: Conversation): number;
//# sourceMappingURL=conversation.d.ts.map