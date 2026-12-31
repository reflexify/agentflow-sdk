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

export type ConversationAction =
  | { type: 'write'; clientId: string; text: string; held?: boolean; file?: Waiting; choice?: Choice }
  | { type: 'posted' | 'failed' | 'refused' | 'retry' | 'hold'; clientId: string }
  | { type: 'release' }
  | { type: 'logged'; row: LoggedMessage }
  | { type: 'reply'; event: ReplyEvent }
  | { type: 'typing'; until: number | null }
  | { type: 'reconnected' }
  | { type: 'reset' }
  | { type: 'forgetFiles' | 'hideFiles' }
  | { type: 'clear'; keep?: readonly string[] }
  | { type: 'drop'; clientIds: readonly string[] }
  | { type: 'choiceClosed'; messageId: string };

export const EMPTY_CONVERSATION: Conversation = { rows: [], pending: [], typingUntil: null, replies: [], closed: [] };

const PENDING_STATE = { posted: 'sent', failed: 'failed', refused: 'refused', retry: 'sending', hold: 'held' } as const;

export function storedRow(rows: readonly LoggedMessage[], streamId: string, segment: number): LoggedMessage | undefined {
  return rows.find((r) => r.stream_id === streamId && r.stream_segment === segment);
}

function highestStored(rows: readonly LoggedMessage[], streamId: string): number {
  return rows.reduce((top, r) => (r.stream_id === streamId && r.stream_segment !== undefined ? Math.max(top, r.stream_segment) : top), -1);
}

function withReply(c: Conversation, streamId: string, next: Reply | null): Conversation {
  if (!next) return { ...c, replies: c.replies.filter((r) => r.streamId !== streamId) };
  const known = c.replies.some((r) => r.streamId === streamId);
  return { ...c, replies: known ? c.replies.map((r) => (r.streamId === streamId ? next : r)) : [...c.replies, next] };
}

function onReply(c: Conversation, event: ReplyEvent): Conversation {
  const { stream_id: streamId, segment } = event;
  const reply = c.replies.find((r) => r.streamId === streamId);
  const put = (next: Reply | null) => withReply(c, streamId, next);
  const parked = reply?.shown === 'live' && reply.parked;
  switch (event.kind) {
    case 'started': {
      if (reply && segment < reply.segment) return c;
      const top = highestStored(c.rows, streamId);
      if (segment < top) return c;
      // A start of a segment the log holds is a replay: only a park keeps its label under the row.
      if (segment === top) return parked && reply.segment === segment ? put({ ...reply, label: event.label }) : c;
      if (parked) return put({ ...reply, label: event.label, resumedSegment: segment });
      const afterPosition = reply?.segment === segment ? reply.afterPosition : lastPosition(c);
      return put({ streamId, segment, afterPosition, label: event.label, text: '', done: false, shown: 'live', parked: false, resumedSegment: null });
    }
    case 'activity':
      if (!reply || ![reply.segment, reply.resumedSegment].includes(segment) || reply.done || reply.shown !== 'live') return c;
      return put({ ...reply, label: event.label });
    case 'delta':
      if (reply?.shown === 'live' && reply.resumedSegment === segment) {
        return put({ ...reply, segment, afterPosition: lastPosition(c), text: event.text, parked: false, resumedSegment: null });
      }
      if (!reply || reply.segment !== segment || reply.done || reply.parked || reply.shown !== 'live') return c;
      return put({ ...reply, text: reply.text + event.text });
    case 'done':
      if (parked) return segment >= reply.segment ? put(null) : c;
      if (!reply || reply.segment !== segment || reply.shown !== 'live') return c;
      return put(reply.text === '' ? null : { ...reply, done: true });
    case 'abandoned':
      if (parked) return put({ ...reply, shown: 'restUnsent', label: null, resumedSegment: null });
      if (!reply || reply.shown !== 'live') return c;
      return put(reply.done && !noticeFor(c.rows, reply.afterPosition) ? { ...reply, shown: 'unsent' } : null);
  }
}

/** The position of the visitor's last message before `position`, 0 with none. */
function askedBefore(rows: readonly LoggedMessage[], position: number): number {
  return rows.reduce((top, r) => (r.author === 'visitor' && r.position < position ? Math.max(top, r.position) : top), 0);
}

/** The notice at `notice` answers for a reply drawn after `afterPosition`: the reply came after the visitor's message the notice is about. */
function noticeCovers(rows: readonly LoggedMessage[], notice: number, afterPosition: number): boolean {
  return afterPosition < notice && afterPosition >= askedBefore(rows, notice);
}

/** The log holds an `unanswered` notice for a reply drawn after `afterPosition`. */
function noticeFor(rows: readonly LoggedMessage[], afterPosition: number): boolean {
  return rows.some((r) => r.notice === 'unanswered' && noticeCovers(rows, r.position, afterPosition));
}

function onStoredRow(c: Conversation, row: LoggedMessage): Conversation {
  const { stream_id: streamId, stream_segment: segment } = row;
  if (streamId === undefined || segment === undefined) return c;
  const reply = c.replies.find((r) => r.streamId === streamId);
  if (reply && segment < reply.segment) return c;
  if (!row.stream_parked) return withReply(c, streamId, null);
  const label = reply?.shown === 'live' ? reply.label : null;
  return withReply(c, streamId, { streamId, segment, afterPosition: row.position, label, text: '', done: false, shown: 'live', parked: true, resumedSegment: null });
}

export function reduce(c: Conversation, action: ConversationAction): Conversation {
  switch (action.type) {
    case 'write':
      return { ...c, pending: [...c.pending, { clientId: action.clientId, text: action.text, state: action.held ? 'held' : 'sending', file: action.file, choice: action.choice }] };
    case 'posted':
    case 'failed':
    case 'refused':
    case 'retry':
    case 'hold': {
      const state = PENDING_STATE[action.type];
      if (!c.pending.some((p) => p.clientId === action.clientId && p.state !== state)) return c;
      const next = (p: Pending): Pending => ({ ...p, state, file: state === 'sent' && p.fileGone ? undefined : p.file });
      return { ...c, pending: c.pending.map((p) => (p.clientId === action.clientId ? next(p) : p)) };
    }
    case 'release':
      return c.pending.some((p) => p.state === 'held') ? { ...c, pending: c.pending.map((p) => (p.state === 'held' ? { ...p, state: 'sending' } : p)) } : c;
    case 'logged': {
      const { row } = action;
      if (c.rows.some((r) => r.position === row.position)) return c;
      let at = c.rows.length;
      while (at > 0 && c.rows[at - 1]!.position > row.position) at--;
      const next = {
        ...c,
        rows: [...c.rows.slice(0, at), row, ...c.rows.slice(at)],
        pending: row.client_message_id === null ? c.pending : c.pending.filter((p) => p.clientId !== row.client_message_id),
      };
      const stored = onStoredRow(next, row);
      // The notice says it for a reply to the same message that was never stored, which then shows nothing of its own.
      if (row.notice !== 'unanswered') return stored;
      return { ...stored, replies: stored.replies.filter((r) => r.shown !== 'unsent' || !noticeCovers(stored.rows, row.position, r.afterPosition)) };
    }
    case 'reply':
      return onReply(c, action.event);
    case 'typing':
      return c.typingUntil === action.until ? c : { ...c, typingUntil: action.until };
    case 'reconnected':
      return { ...c, replies: c.replies.filter((r) => r.shown !== 'live' || r.done || r.parked) };
    case 'reset':
      return { ...EMPTY_CONVERSATION, pending: c.pending.filter((p) => p.state !== 'sent' && !p.choice) };
    case 'forgetFiles':
      return { ...c, pending: c.pending.map(({ file, ...p }) => (file ? { ...p, fileGone: file.kind } : p)) };
    case 'hideFiles':
      return { ...c, pending: c.pending.map((p) => (p.file ? { ...p, fileGone: p.file.kind, file: p.state === 'sending' ? p.file : undefined } : p)) };
    case 'clear':
      return { ...EMPTY_CONVERSATION, pending: c.pending.filter((p) => !p.choice && action.keep?.includes(p.clientId)) };
    case 'drop':
      return { ...c, pending: c.pending.filter((p) => !action.clientIds.includes(p.clientId)) };
    case 'choiceClosed':
      return { ...c, closed: [...c.closed, action.messageId], pending: c.pending.filter((p) => p.choice?.message_id !== action.messageId) };
  }
}

export function lastPosition(c: Conversation): number {
  return c.rows.length === 0 ? 0 : c.rows[c.rows.length - 1]!.position;
}
