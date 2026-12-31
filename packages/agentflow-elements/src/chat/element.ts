import { canCapture } from '../capture/picture.js';
import { VERSION } from '../version.js';
import { coveredCopy, pastedFile, prepare, problemText, refusedFile, type Waiting } from './attachment.js';
import { ScreenCapture, siteContext, wellFormed, type Outcome } from './capture.js';
import { adoptStyles, h, icon, setAttributes, setText } from './dom.js';
import {
  EMPTY_CONVERSATION,
  lastPosition,
  reduce,
  storedRow,
  type Conversation,
  type ConversationAction,
  type Pending,
  type PendingState,
  type Reply,
} from './conversation.js';
import { canEdit } from './editor.js';
import { ChatSheet } from './forms.js';
import { Menu } from './menu.js';
import { NO_MARKS, sessionStore, type SessionMarks, type SessionStore } from './session-store.js';
import { CHAT_LANGUAGES, CHAT_STRINGS, chatLocale, type ChatKey, type ChatLanguage } from './strings.js';
import { CHAT_CSS } from './styles.js';
import { FileTray, dropPreview, drawPreview, goneFile, nameOf, sentFile } from './tray.js';
import {
  ChatRefusal,
  apiOrigin,
  chatApi,
  choicesOf,
  drawableMethods,
  type Author,
  type ChatApi,
  type ChatConfig,
  type Choice,
  type Follow,
  type LoggedMessage,
  type ReplyEvent,
  type UploadImpl,
  type VerifyMethod,
} from './transport.js';

type Session =
  | { kind: 'none' }
  | { kind: 'opening'; token: Promise<string>; sub: string | null }
  | { kind: 'open'; token: string; follow: Follow | null }
  | { kind: 'ended'; token: string; at: number };

/** Why the window is unavailable: a `403` or `404` it could read is final, anything else may be an outage. */
type Down = 'refused' | 'unreachable';
type Notice = 'unavailable' | 'membersOnly' | 'ended' | 'reconnecting' | 'rateLimited' | 'sessionLimited' | 'tooLong';
type Flash = 'rateLimited' | 'sessionLimited' | 'tooLong';

const NOTICE_TEXT: Record<Notice, ChatKey> = {
  unavailable: 'noticeUnavailable',
  membersOnly: 'noticeMembersOnly',
  ended: 'noticeEnded',
  reconnecting: 'noticeReconnecting',
  rateLimited: 'noticeRateLimited',
  sessionLimited: 'noticeSessionLimited',
  tooLong: 'noticeTooLong',
};
const AUTHOR_TEXT: Record<Exclude<Author, 'visitor'>, ChatKey> = { agent: 'authorAgent', person: 'authorPerson', system: 'authorSystem' };
const STATUS_TEXT: Record<PendingState, ChatKey> = { sending: 'sending', sent: 'sent', failed: 'failed', held: 'waitingConfirm', refused: 'failed' };
const RESTART_ON = new Set(['MESSAGE_THREAD_CLOSED', 'CHAT_SESSION_INVALID']);
/**
 * How long the queue waits for a chat to open, for the page's identity to be taken, or for a post's answer. An open
 * that runs out leaves the message Not sent; an identity is then taken as lost; a post is Not sent, and Try again sends
 * it with the same id. Longer than the longest 429 the transport waits out, plus the request after it.
 */
const ANSWER_DEADLINE_MS = 45_000;
/** The same for a file: the server gives one 180 seconds to arrive and be read. */
const UPLOAD_DEADLINE_MS = 190_000;
/** Ends the queue's wait on a request: a leave, or the message's own row logged meanwhile. */
const GONE = Symbol('gone');
const TEXT_MAX_BYTES = 4096;
const NEUTRAL_ACCENT = '#374151';
const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const NEAR_BLACK_LUMINANCE = 0.0056;
// After the tries give up on an API that does not answer: one more try every 2.5 to 5 minutes while the page is
// visible, and one when the page wakes but not within 30 s of the last, since every visitor on the site does the same.
const RECHECK_MS = 5 * 60_000;
const RECHECK_GAP_MS = 30_000;

/** `toSend`: confirmed through the form drawn for held messages, rather than one a tool asked for. */
type Confirming = { after: number; taken: 'pending' | 'yes' | 'maybe'; toSend: boolean };
/** What a message may go through once only: a new chat after its thread closed, a hold to confirm, a leave that kept it. */
type Detour = 'restarted' | 'unverified' | 'carried';
type Note = { at: number; asked: number; by: string | null; been: Set<Detour> };
/** An identity answer lost on a chat this window cannot vouch for, and why. */
type Unconfirmed = { error: unknown };

const refusedAs = (error: unknown, code: string) => error instanceof ChatRefusal && error.code === code;
const identityAlreadySet = (error: unknown) => refusedAs(error, 'CHAT_IDENTITY_ALREADY_SET');
/** The system row a verification writes with the identity. A notice is a system row too, and so are a streamed step's words. */
const isIdentityRow = (row: LoggedMessage) => row.author === 'system' && row.notice === undefined && row.stream_id === undefined;
/** A post refused for its body (unreadable, too large, or a text the server does not take), which sending again cannot change. */
const refusedForGood = (error: unknown) => error instanceof ChatRefusal && [400, 413, 422].includes(error.status);
/** Blank as the server judges a text: only Unicode White_Space, which `trim()` does not match exactly. */
const BLANK = /^\p{White_Space}*$/u;

type Item =
  | { kind: 'row'; key: string; anchor: number; row: LoggedMessage }
  | { kind: 'pending'; key: string; anchor: number; pending: Pending }
  | { kind: 'draft'; key: string; anchor: number; reply: Reply }
  | { kind: 'note'; key: string; anchor: number; reply: Reply };

const PAPERCLIP = 'm16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551';
const PLUS = 'M5 12h14M12 5v14';
const CHECK = 'M20 6 9 17l-5-5';
const SCREEN = 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 21h8M12 17v4';

const ITEM_RANK: Record<Item['kind'], number> = { row: 0, draft: 1, note: 1, pending: 2 };
const draftKey = (streamId: string, segment: number) => `s:${streamId}#${segment}`;

function uuidV4(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** The id with its version digit set to 8, RFC 9562's custom layout, which no id the element makes (version 4) carries. */
const resendId = (clientId: string) => `${clientId.slice(0, 14)}8${clientId.slice(15)}`;

/** The `sub` of a site's identity token, read without checking its signature: it only decides to end the visitor's own chat. */
function tokenSubject(jwt: string): string | null {
  try {
    const part = jwt.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '=')), (c) => c.charCodeAt(0));
    const { sub } = JSON.parse(new TextDecoder().decode(bytes)) as { sub?: unknown };
    return typeof sub === 'string' ? sub : null;
  } catch {
    return null;
  }
}

function readableTextOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / (NEAR_BLACK_LUMINANCE + 0.05) ? '#ffffff' : '#111111';
}

const performanceMark = (name: string) => performance.mark?.(name);
const performanceMeasure = (name: string, start: number) => {
  try {
    performance.measure?.(name, { start, end: performance.now() });
  } catch {
    // Firefox before 103 reads the options as a mark name and throws; a metric never stops a send.
  }
};

function setAttr(node: Element, name: string, value: string | null): void {
  if (value === null) node.removeAttribute(name);
  else if (node.getAttribute(name) !== value) node.setAttribute(name, value);
}

const SLOT_ORDER = ['author', 'file', 'text', 'choices', 'label', 'line', 'email-offer', 'status', 'progress', 'retry', 'confirm-send', 'file-cancel', 'resent'];

const slotted = (node: HTMLElement, part: string) => Array.from(node.children).find((c): c is HTMLElement => c.getAttribute('part') === part);

function place(node: HTMLElement, part: string, tag: string): HTMLElement {
  const child = document.createElement(tag);
  child.setAttribute('part', part);
  const order = SLOT_ORDER.indexOf(part);
  node.insertBefore(child, Array.from(node.children).find((c) => SLOT_ORDER.indexOf(c.getAttribute('part') ?? '') > order) ?? null);
  return child;
}

function slot(node: HTMLElement, part: string, tag: string, text: string | null): void {
  let child = slotted(node, part);
  if (text === null) return child?.remove();
  if (!child) {
    child = place(node, part, tag);
    if (tag === 'button') child.setAttribute('type', 'button');
  }
  setText(child, text);
}

interface Ui {
  launcher: HTMLButtonElement;
  panel: HTMLElement;
  title: HTMLElement;
  end: HTMLButtonElement;
  close: HTMLButtonElement;
  log: HTMLElement;
  greeting: HTMLElement;
  typing: HTMLElement;
  notice: HTMLElement;
  sheet: ChatSheet;
  fileNote: HTMLElement;
  tray: FileTray;
  composer: HTMLFormElement;
  attach: HTMLButtonElement;
  menu: Menu;
  picker: HTMLInputElement;
  label: HTMLLabelElement;
  input: HTMLTextAreaElement;
  send: HTMLButtonElement;
  live: HTMLElement;
}

export class AgentFlowChat extends HTMLElement {
  static elementsVersion = VERSION;
  static scriptOrigin: string | null = null;
  static observedAttributes = ['identity-token'];

  fetchImpl: typeof fetch | undefined;
  uploadImpl: UploadImpl | undefined;

  #ui: Ui | null = null;
  #api: ChatApi | null = null;
  #store: SessionStore | null = null;
  #config: ChatConfig | Down | null = null;
  #locale: ChatLanguage = 'en';
  #conversation: Conversation = EMPTY_CONVERSATION;
  #session: Session = { kind: 'none' };
  #reconnecting = false;
  #flash: Flash | null = null;
  #opened = false;
  /** The log could not be read at this time, so the stream brings its older rows as if they were new. */
  #unreadBefore = 0;
  #checking = false;
  #checkedAt = 0;
  #recheck: ReturnType<typeof setTimeout> | undefined;
  #nodes = new Map<string, HTMLElement>();
  #drawn = 0;
  #typingTimer: ReturnType<typeof setTimeout> | undefined;
  #marks: SessionMarks = NO_MARKS;
  #confirming: Confirming | null = null;
  #answer: { sent: number; words: boolean } | null = null;
  #announcing = false;
  /**
   * The chat whose server refused a post as needing verification, which holds later ones in that chat whatever the
   * config says or whether it can be read. A chat opened since goes by the config again.
   */
  #serverHolds: string | null = null;
  #pumping = false;
  #pumpAgain = false;
  /** The drain opens a chat or gives it the page's identity for held messages, so they read as waiting. */
  #preparing = false;
  /** The visitor asked to confirm and send what waits, so the drain may open a chat for held messages and show the form. */
  #askWanted = false;
  /** For each message in the queue: when it was written or tried again (`asked` by the clock tabs share), the page's user then, and what it went through. */
  #notes = new Map<string, Note>();
  /** The request the queue is waiting on, and the message it posts, if any. */
  #waiting: { stop: AbortController; clientId: string | null } | null = null;
  #identifying: { token: string; identity: string; done: Promise<Unconfirmed | undefined> } | null = null;
  /** Whether the connection offers `site`, as its config last said, so a config that cannot be read changes nothing. */
  #siteOffered = false;
  #refusedIdentity: string | null = null;
  #attached: Waiting | null = null;
  /** The file being read, and whether Send was pressed meanwhile. */
  #adding: { name: string; send: boolean } | null = null;
  #fileProblem: ChatKey | null = null;
  /** The last message's file, for a tool that has it sent again once the visitor confirms who they are. */
  #lastFile: { clientId: string; file: Waiting } | null = null;
  #progress: { clientId: string; percent: number } | null = null;
  /** Words given back that still stand first in the box, which the next given back go after. */
  #givenBack = '';
  /** The words given back of a message whose answer was lost, which the log may yet show. */
  #unanswered: { clientId: string; text: string } | null = null;
  /** Every message given back in this chat, whose row is the visitor's own if the server had stored it. */
  #takenBack = new Set<string>();
  /** The messages given back that `fileSendAgain` asks for. */
  #toSendAgain = new Set<string>();
  #warned = false;
  readonly #capture = new ScreenCapture(
    (hidden) => [this.#ui!.launcher, this.#ui!.panel].forEach((node) => node.toggleAttribute('data-away', hidden)),
    () => ({
      t: (key) => this.#t(key),
      lang: this.#locale,
      accent: this.style.getPropertyValue('--afc-accent'),
      onAccent: this.style.getPropertyValue('--afc-on-accent'),
    }),
  );
  #capturesOffSaid = false;
  /** `canCapture` as it was last drawn. */
  #couldCapture = false;
  /** `captureScreen()` was called before the settings said whether it can. */
  #openOnceKnown = false;
  #storageChanged = (event: StorageEvent) => {
    if (this.#store?.uses(event.storageArea) && event.key === this.#store.tokenKey && event.newValue === null) this.#endedBeside(event.oldValue);
    if (!this.#store || event.key !== this.#store.marksKey || event.newValue === null || !this.#store.uses(event.storageArea)) return;
    this.#marksChanged();
  };
  /** A page shown again from the back/forward cache heard no `storage` event while it was away. */
  #pageShown = (event: PageTransitionEvent) => {
    if (event.persisted && this.#store) this.#marksChanged();
  };

  /** The browser may keep the page as it is, to show it to whoever goes back to it. */
  #pageLeft = (event: PageTransitionEvent) => {
    if (event.persisted) this.#hideFiles(false);
  };

  /** Another tab has left the chat they share: its stream says so too, but not to a window that has not opened it. */
  #endedBeside(token: string | null): void {
    const { kind } = this.#session;
    if (kind === 'none' || (kind === 'open' && this.#session.token === token)) this.#dropFiles();
    // An open chat's own stream starts the queue: sooner, a message could go into the chat the other tab is ending.
    if (kind === 'none') this.#pump();
  }

  #marksChanged(): void {
    this.#readMarks();
    if (this.#marks.verified) {
      this.#ui!.sheet.hide();
      const session = this.#session;
      if (session.kind === 'open' && this.#store!.load() === session.token) this.#pump();
    }
    this.#render();
  }

  /** Whether the stored marks are this window's: storage holds no other chat's token than the one open, or ended, here. */
  get #marksStored(): boolean {
    const session = this.#session;
    if (session.kind === 'ended') return this.#storesNoOther(session.token);
    return session.kind !== 'open' || this.#store!.storedToken() === session.token;
  }

  /** The stored marks, which another page or tab may have written since, unless storage now holds another chat's token. */
  #readMarks(): void {
    if (this.#marksStored) this.#marks = this.#store!.marks();
  }

  #wake = () => {
    const due = this.#config === 'unreachable' && this.isConnected && document.visibilityState === 'visible';
    if (due && Date.now() - this.#checkedAt >= RECHECK_GAP_MS) void this.#check(1);
  };

  connectedCallback(): void {
    const key = this.getAttribute('connection');
    if (!key) return;
    this.#ui ??= this.#build();
    window.addEventListener('storage', this.#storageChanged);
    window.addEventListener('pageshow', this.#pageShown);
    window.addEventListener('pagehide', this.#pageLeft);
    window.addEventListener('online', this.#wake);
    window.addEventListener('focus', this.#wake);
    document.addEventListener('visibilitychange', this.#wake);
    if (!this.#api) {
      const origin = apiOrigin(this.getAttribute('api-base'), AgentFlowChat.scriptOrigin, location.origin);
      this.#api = chatApi(origin, key, this.fetchImpl ?? ((input, init) => fetch(input, init)), { upload: this.uploadImpl });
      this.#store = sessionStore(key, this.getAttribute('storage') === 'session' ? 'session' : 'local');
      this.#marks = this.#store.marks();
      void this.#check();
    } else if (this.#session.kind === 'open' && this.#opened) {
      this.#follow(this.#session.token);
    }
    if (this.#config === 'unreachable') this.#recheckLater();
  }

  disconnectedCallback(): void {
    window.removeEventListener('storage', this.#storageChanged);
    window.removeEventListener('pageshow', this.#pageShown);
    window.removeEventListener('pagehide', this.#pageLeft);
    window.removeEventListener('online', this.#wake);
    window.removeEventListener('focus', this.#wake);
    document.removeEventListener('visibilitychange', this.#wake);
    if (this.#session.kind === 'open') {
      this.#session.follow?.stop();
      this.#session = { ...this.#session, follow: null };
    }
    clearTimeout(this.#typingTimer);
    clearTimeout(this.#recheck);
    if (!this.#ui) return;
    this.#ui.menu.close();
    // An element that is only moved is back in the page by then.
    queueMicrotask(() => this.isConnected || this.#hideFiles(true));
  }

  attributeChangedCallback(_name: string, before: string | null, after: string | null): void {
    if (before === after || !this.#api) return;
    // Another user on the page, or none: what the one before wrote and no chat has yet goes nowhere, the draft too.
    const [was, now] = [before, after].map((identity) => (identity?.trim() && this.#takesIdentity ? tokenSubject(identity.trim()) : null));
    if (was && was !== now) {
      const others = this.#queue().filter((p) => p.file || now === null || this.#notes.get(p.clientId)?.by !== now);
      this.#dispatch({ type: 'drop', clientIds: others.map((p) => p.clientId) });
      this.#ui!.input.value = '';
      this.#forgetFiles();
    }
    this.#leaveIfSiteUserChanged();
    this.#pump();
    this.#render();
  }

  /** Ends the visitor's chat and clears the window, for a site whose user signs out; unlike End chat, nothing stays on screen. */
  endChat(): void {
    if (this.#api) this.#leave();
  }

  /** Whether `captureScreen()` can capture now. `agentflow-chat:capture-ready` is dispatched each time it becomes true. */
  get canCapture(): boolean {
    return this.#takesFiles && this.#settings?.capture === true && canCapture() && canEdit();
  }

  /**
   * What Capture screen in the window does, for a button of the site's own: call it in the click. Where the browser
   * cannot capture, or the chat is not loaded, it opens the chat. Resolves once the visitor is done, and never rejects.
   */
  async captureScreen(): Promise<void> {
    if (!this.#ui || !this.isConnected) return;
    if (this.canCapture) return this.#captureScreen(null);
    const settings = this.#settings;
    if (settings && !(settings.files && settings.capture)) {
      if (!this.#capturesOffSaid) console.warn('agentflow-chat: captureScreen() did nothing, since visitors cannot capture their screen in this chat.');
      this.#capturesOffSaid = true;
    } else if (this.#config === null) this.#openOnceKnown = true;
    else this.#open();
  }

  /**
   * What goes with a capture beside the page's address: the site's `release` and at most 20 short texts, 3 KB of JSON
   * in all. Each call replaces the one before.
   */
  setPageContext(context: { release?: string; [name: string]: string | undefined }): void {
    this.#capture.site = siteContext(context);
    if (this.#capture.site) return;
    console.warn('agentflow-chat: setPageContext() kept nothing: it takes at most 20 texts beside `release`, 3 KB in all, with no NUL character.');
  }

  #build(): Ui {
    const root = this.attachShadow({ mode: 'open' });
    adoptStyles(root, CHAT_CSS);
    const attach = h('button', { part: 'attach', type: 'button', hidden: '' }, icon(PAPERCLIP));
    const ui: Ui = {
      launcher: h('button', { part: 'launcher', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'panel', hidden: '' }, icon('M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12Z')),
      panel: h('section', { part: 'panel', id: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'title', hidden: '' }),
      title: h('h2', { part: 'title', id: 'title' }),
      end: h('button', { part: 'end', type: 'button', hidden: '' }),
      close: h('button', { part: 'close', type: 'button' }, icon('M6 6l12 12M18 6 6 18')),
      log: h('div', { part: 'log', role: 'region', tabindex: '0' }),
      greeting: h('p', { part: 'greeting' }),
      typing: h('p', { part: 'typing', hidden: '' }),
      notice: h('p', { part: 'notice', role: 'status', hidden: '' }),
      sheet: new ChatSheet((key) => this.#t(key), {
        sendCode: (email) => this.#unlessVerified((token) => this.#api!.sendCode(token, email).then(() => undefined)),
        confirmCode: (code) => this.#confirm((token) => this.#api!.confirmCode(token, code, this.#locale)),
        startSignIn: () => this.#unlessVerified((token) => this.#api!.startSignIn(token).then(({ authorize_url }) => authorize_url)),
        confirmSignIn: (code) => this.#confirm((token) => this.#api!.confirmSignIn(token, code, this.#locale)),
        giveEmail: (email) => this.#withToken((token) => this.#api!.giveEmail(token, email)),
        verified: () => this.#mark(() => ({ hasEmail: true })),
        emailGiven: () => this.#mark(() => ({ hasEmail: true })),
        hidden: () => this.#ui!.input.focus(),
        closed: () => this.#render(),
      }),
      fileNote: h('p', { part: 'file-note', hidden: '' }),
      tray: new FileTray(
        () => void this.#editPicture(),
        () => {
          this.#detach();
          this.#ui!.input.focus();
        },
      ),
      composer: h('form', { part: 'composer', novalidate: '' }),
      attach,
      menu: new Menu(attach, [
        { shape: PAPERCLIP, run: () => ui.picker.click() },
        { shape: SCREEN, run: () => void this.#captureScreen(attach) },
      ]),
      picker: h('input', { type: 'file', hidden: '' }),
      label: h('label', { class: 'label', for: 'input' }),
      input: h('textarea', { part: 'input', id: 'input', rows: '1' }),
      send: h('button', { part: 'send', type: 'submit' }, icon('M5 12h14M13 6l6 6-6 6')),
      live: h('div', { part: 'live', 'aria-live': 'polite' }),
    };
    ui.log.append(ui.greeting);
    ui.composer.append(ui.picker, ui.attach, ui.menu.node, ui.label, ui.input, ui.send);
    ui.panel.append(h('header', { part: 'header' }, ui.title, ui.end, ui.close), ui.log, ui.typing, ui.notice, ui.sheet.node, ui.fileNote, ui.tray.node, ui.composer);
    root.append(ui.launcher, ui.panel, ui.live);
    ui.launcher.addEventListener('click', () => (ui.panel.hidden ? this.#open() : this.#close()));
    ui.close.addEventListener('click', () => this.#close());
    ui.end.addEventListener('click', () => this.#endChat());
    ui.panel.addEventListener('keydown', (event) => this.#keydown(event));
    ui.composer.addEventListener('submit', (event) => {
      event.preventDefault();
      this.#submit();
    });
    ui.input.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      this.#submit();
    });
    // An Enter held down on a button that then closes or moves the focus goes on to press what has the focus next.
    ui.composer.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Enter' || !event.repeat || event.shiftKey || event.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
      },
      true,
    );
    ui.attach.addEventListener('click', () => (this.canCapture ? ui.menu.toggle() : ui.picker.click()));
    ui.picker.addEventListener('change', () => {
      const file = ui.picker.files?.[0];
      if (file) void this.#add(file);
      // Or the same file picked again would be no change.
      ui.picker.value = '';
    });
    const take = (event: Event, file: File | null | undefined) => {
      if (!file) return;
      event.preventDefault();
      // The site's own paste and drop handlers do not get the visitor's file.
      event.stopPropagation();
      void this.#add(file);
    };
    ui.panel.addEventListener('paste', (event) => this.#takesFiles && take(event, pastedFile(event.clipboardData)));
    ui.panel.addEventListener('drop', (event) => this.#takesFiles && take(event, event.dataTransfer?.files[0]));
    ui.panel.addEventListener('dragover', (event) => {
      if (!this.#takesFiles || !event.dataTransfer?.types.includes('Files')) return;
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = 'copy';
    });
    ui.log.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest("[part='email-offer']")) return ui.sheet.askEmail();
      const cancelled = target.closest("[part='file-cancel']")?.parentElement?.getAttribute('data-client-id');
      if (cancelled) return this.#cancelFile(cancelled);
      const clientId = target.closest("[part='retry'], [part='confirm-send']")?.parentElement?.getAttribute('data-client-id');
      if (clientId) this.#retry(clientId);
      const choice = target.closest<HTMLElement>("[part='choice']");
      if (choice) this.#choose({ message_id: choice.parentElement!.dataset.messageId!, key: choice.dataset.key! }, choice.textContent!);
    });
    return ui;
  }

  #t(key: ChatKey): string {
    return CHAT_STRINGS[this.#locale][key];
  }

  /** What one task announces is kept together, since a live region read once a task hears only its last text. */
  #announce(text: string): void {
    const live = this.#ui!.live;
    if (!this.#announcing) {
      this.#announcing = true;
      live.replaceChildren();
      setTimeout(() => (this.#announcing = false));
    }
    live.append(h('p', {}, document.createTextNode(text)));
  }

  async #check(attempts?: number): Promise<void> {
    if (this.#checking) return;
    this.#checking = true;
    const fail = (down: Down) => (this.#config === null ? this.#apply(down) : this.#unavailable(down));
    const answer = await this.#api!.config(() => fail('unreachable'), attempts).catch(
      (error: unknown): Down => (error instanceof ChatRefusal && error.unavailable ? 'refused' : 'unreachable'),
    );
    this.#checking = false;
    this.#checkedAt = Date.now();
    if (typeof answer === 'object') return this.#apply(answer);
    fail(answer);
    if (answer === 'unreachable') this.#recheckLater();
  }

  #recheckLater(): void {
    clearTimeout(this.#recheck);
    this.#recheck = setTimeout(this.#wake, RECHECK_MS * (0.5 + Math.random() / 2));
  }

  get #down(): boolean {
    return this.#config === 'refused' || this.#config === 'unreachable';
  }

  #apply(answer: ChatConfig | Down): void {
    const ui = this.#ui!;
    this.#config = answer;
    const config = typeof answer === 'object' ? answer : null;
    if (config) this.#siteOffered = config.verify_methods.includes('site');
    if (config && !config.files && (this.#attached || this.#adding || this.#capture.busy)) {
      this.#capture.stop();
      this.#detach();
    }
    this.#locale = chatLocale(this.getAttribute('lang'), navigator.languages, config ? config.branding.languages : CHAT_LANGUAGES);
    const color = config?.branding.color;
    const accent = color && HEX_COLOR.test(color) ? color : NEUTRAL_ACCENT;
    this.style.setProperty('--afc-accent', accent);
    this.style.setProperty('--afc-on-accent', readableTextOn(accent));
    const logo = config?.branding.logo_url;
    if (logo && !ui.panel.querySelector("[part='logo']")) {
      const img = document.createElement('img');
      img.setAttribute('part', 'logo');
      img.alt = '';
      img.addEventListener('error', () => img.remove());
      img.src = logo;
      ui.title.before(img);
    }
    for (const node of [ui.launcher, ui.panel, ui.live]) node.lang = this.#locale;
    ui.launcher.setAttribute('aria-label', this.#t('title'));
    ui.title.textContent = this.#t('title');
    ui.end.textContent = this.#t('endChat');
    ui.close.setAttribute('aria-label', this.#t('closePanel'));
    ui.log.setAttribute('aria-label', this.#t('log'));
    ui.greeting.textContent = config?.branding.greetings[this.#locale] || this.#t('greeting');
    ui.typing.textContent = this.#t('typing');
    ui.label.textContent = this.#t('inputLabel');
    ui.send.setAttribute('aria-label', this.#t('send'));
    ui.menu.label(this.#t('moreOptions'), [this.#t('attachFile'), this.#t('captureScreen')]);
    ui.picker.accept = config?.files?.types.join(',') ?? '';
    ui.sheet.paint();
    this.#render();
    this.#pump();
    if (config && this.#opened && this.#session.kind === 'open' && !this.#session.follow) this.#follow(this.#session.token);
    if (!ui.panel.hidden) this.#start();
    if (!ui.launcher.hidden) return;
    ui.launcher.hidden = false;
    performanceMark('agentflow-chat:launcher');
    if (this.#openOnceKnown) this.#open();
  }

  #open(): void {
    const ui = this.#ui!;
    this.#wake();
    this.#leaveIfSiteUserChanged();
    ui.panel.hidden = false;
    ui.launcher.setAttribute('aria-expanded', 'true');
    (ui.input.disabled ? ui.close : ui.input).focus();
    ui.log.scrollTop = ui.log.scrollHeight;
    this.#start();
  }

  #start(): void {
    if (this.#opened || this.#down) return;
    this.#opened = true;
    const token = this.#store!.load();
    if (token && this.#session.kind === 'none') void this.#restore(token);
  }

  #close(): void {
    const ui = this.#ui!;
    ui.menu.close();
    ui.panel.hidden = true;
    ui.launcher.setAttribute('aria-expanded', 'false');
    ui.launcher.focus();
  }

  #keydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      this.#close();
      return;
    }
    if (event.key !== 'Tab') return;
    const ui = this.#ui!;
    const controls = Array.from(ui.panel.querySelectorAll<HTMLElement>('button, textarea, input, a[href], [tabindex="0"]')).filter(
      // Answered questions pile up in a long chat, so their choices are passed over; the one with the focus keeps its place.
      (el) => !el.closest('[hidden]') && !(el as HTMLButtonElement).disabled && (el === this.shadowRoot!.activeElement || el.getAttribute('aria-disabled') !== 'true'),
    );
    // Every Tab is moved here, not only at the ends: Safari's own Tab skips buttons and would leave the panel.
    const at = controls.indexOf(this.shadowRoot!.activeElement as HTMLElement);
    const step = event.shiftKey ? -1 : 1;
    const next = controls[at < 0 ? (step > 0 ? 0 : controls.length - 1) : (at + step + controls.length) % controls.length];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  #isCurrent(token: string): boolean {
    return this.#session.kind === 'open' && this.#session.token === token;
  }

  async #restore(token: string): Promise<void> {
    this.#session = { kind: 'open', token, follow: null };
    this.#readMarks();
    this.#render();
    let rows: LoggedMessage[] = [];
    try {
      rows = await this.#api!.history(token, 0);
    } catch (error) {
      if (error instanceof ChatRefusal && error.status === 401) {
        this.#restart(token);
        this.#pump();
        return;
      }
      this.#unreadBefore = Date.now();
    }
    if (!this.#isCurrent(token)) return;
    this.#dispatch(...rows.map((row): ConversationAction => ({ type: 'logged', row })));
    this.#follow(token);
  }

  #follow(token: string): void {
    const session = this.#session;
    if (session.kind !== 'open' || session.token !== token || !this.isConnected || this.#down) return;
    session.follow?.stop();
    const follow = this.#api!.follow(token, lastPosition(this.#conversation), {
      message: (row) => this.#logged(row),
      typing: (until) => this.#dispatch({ type: 'typing', until }),
      reply: (event) => this.#reply(event),
      verify: (methods) => {
        if (methods.length === 0) return;
        this.#ui!.sheet.askVerify(methods, this.#held().length > 0 ? 'send' : 'asked');
        this.#announce(this.#t('verifyTitle'));
      },
      closed: () => this.#endedByServer(token),
      invalid: () => this.#endedByServer(token),
      unavailable: () => this.#unavailable('refused'),
      unreachable: () => void this.#check(),
      state: (state) => {
        if (state === 'live') this.#dispatch({ type: 'reconnected' });
        if (state === 'waiting') this.#reconnecting = true;
        else if (state !== 'connecting') this.#reconnecting = false;
        this.#render();
      },
    });
    if (this.#isCurrent(token)) this.#session = { kind: 'open', token, follow };
    else follow.stop();
  }

  #logged(row: LoggedMessage): void {
    const fresh = !this.#conversation.rows.some((r) => r.position === row.position);
    // Before the row is drawn, so a park's line drawn with it is heard after its words.
    if (fresh && row.author !== 'visitor') {
      const labels = choicesOf(row)?.options.map((o) => o.label).join(', ');
      const choices = labels ? ` ${this.#t('choicesSaid').replace('{labels}', () => labels)}` : '';
      this.#announce(`${this.#authorName(row.author, row.author_display)}: ${this.#rowText(row)}${choices}`);
    } else if (fresh && this.#answersElsewhere(row)) this.#announce(this.#t('answeredElsewhere'));
    this.#dispatch({ type: 'logged', row });
    // A logged message leaves the queue, which may let the ones behind it go.
    if (row.client_message_id) this.#pump();
    if (!fresh || row.author === 'visitor') return;
    if (isIdentityRow(row) && this.#confirming && row.position > this.#confirming.after) {
      if (this.#confirming.taken !== 'pending') this.#settle();
    } else if (row.notice !== undefined) {
      // No answer is coming, so a later row must not be measured as one.
      this.#answer = null;
    } else if (row.author !== 'system' && this.#answer) {
      performanceMeasure('agentflow-chat:answered', this.#answer.sent);
      this.#answer = null;
    }
  }

  #reply(event: ReplyEvent): void {
    const before = this.#conversation;
    this.#dispatch({ type: 'reply', event });
    if (event.kind !== 'delta' || before === this.#conversation || !this.#answer || this.#answer.words) return;
    this.#answer.words = true;
    performanceMeasure('agentflow-chat:first-words', this.#answer.sent);
  }

  #mark(change: (marks: SessionMarks) => Partial<SessionMarks>): void {
    // Once storage holds another chat, this one's marks change here alone, so they cannot overwrite that chat's.
    const stored = this.#marksStored;
    const marks = stored ? this.#store!.marks() : this.#marks;
    this.#marks = { ...marks, ...change(marks) };
    if (stored) this.#store!.mark(this.#marks);
    this.#render();
  }

  #withToken<T>(call: (token: string) => Promise<T>): Promise<T> {
    const session = this.#session;
    if (session.kind !== 'open') return Promise.reject(new ChatRefusal(409, 'MESSAGE_THREAD_CLOSED', null));
    return call(session.token);
  }

  async #confirm(call: (token: string) => Promise<void>): Promise<void> {
    const earlier = this.#confirming;
    const confirming: Confirming = { after: earlier?.after ?? lastPosition(this.#conversation), taken: 'pending', toSend: this.#ui!.sheet.toSend };
    this.#confirming = confirming;
    let refusal: unknown = null;
    try {
      await this.#withToken(call);
    } catch (error) {
      refusal = error;
    }
    if (this.#confirming !== confirming) {
      if (refusal !== null) throw refusal;
      return;
    }
    // A confirm whose answer was lost may have taken the code, so a later refusal of the same code proves nothing.
    if (refusal === null || identityAlreadySet(refusal)) this.#confirming = { ...confirming, taken: 'yes' };
    else if (!(refusal instanceof ChatRefusal) || earlier?.taken === 'maybe') this.#confirming = { ...confirming, taken: 'maybe' };
    else this.#confirming = null;
    // Held messages read as waiting only while the confirm may still settle, which the form, closed or open, does not draw.
    this.#render();
    if (this.#confirming === null) throw refusal;
    if (refusal === null) {
      // The row commits with the identity, so the log holds it already if the stream is slow to bring it.
      void this.#settleByLog();
      return;
    }
    await this.#settleByLog();
    if (this.#confirming !== null) throw refusal;
  }

  async #unlessVerified<T>(call: (token: string) => Promise<T>): Promise<T> {
    const session = this.#session;
    try {
      return await this.#withToken(call);
    } catch (error) {
      // A confirm or an identity this window is giving the chat may be what the server has, so its answer decides.
      const judged = session.kind === 'open' && this.#isCurrent(session.token) && this.#identifying?.token !== session.token && this.#confirming === null;
      if (identityAlreadySet(error) && this.#confirming !== null && this.#confirming.taken !== 'pending') {
        this.#confirming = { ...this.#confirming, taken: 'yes' };
        await this.#settleByLog();
      } else if (identityAlreadySet(error) && judged && this.#held().length > 0) {
        const known = this.#knownIdentity(session.token);
        if (known) this.#markVerified(known.sub);
        // Verified, but not through this browser: with a page token it may be another person's chat, so it is not used,
        // and without one it is used only until the page names a user.
        else if (this.#usableIdentity() !== null) this.#leave();
        else this.#markVerified(null, true);
      }
      throw error;
    }
  }

  /**
   * The identity the server says the chat already has, as this browser knows it: marked verified by any page or tab
   * here, with the site user it recorded if any, or given from here with its answer lost.
   */
  #knownIdentity(token: string): { sub: string | null } | null {
    this.#readMarks();
    if (this.#marks.verified) return { sub: this.#marks.siteSub };
    const lost = this.#lostIdentityOf(token);
    return lost === null ? null : { sub: lost };
  }

  /**
   * The user an identity call from here (this window, or one before a reload) named on a chat opened here with none,
   * when that call's answer was lost and the page still names them. On any other chat the identity may have been
   * someone else's before the call.
   */
  #lostIdentityOf(token: string): string | null {
    const lost = this.#marks.lostSiteSub;
    const identity = this.#usableIdentity();
    return this.#isCurrent(token) && this.#marks.openedBlank && identity !== null && tokenSubject(identity) === lost ? lost : null;
  }

  #identityRow(): boolean {
    const confirming = this.#confirming;
    return confirming !== null && this.#conversation.rows.some((r) => isIdentityRow(r) && r.position > confirming.after);
  }

  /** The identity and its system row commit together, so once the log is read a known identity with no row is not this tab's. */
  async #settleByLog(): Promise<void> {
    if (this.#identityRow()) return this.#settle();
    const session = this.#session;
    const confirming = this.#confirming;
    if (session.kind !== 'open' || !confirming) return;
    const rows = await this.#api!.history(session.token, confirming.after).catch(() => null);
    if (!rows || !this.#isCurrent(session.token)) return;
    for (const row of rows) this.#logged(row);
    if (this.#confirming === confirming && confirming.taken === 'yes') this.#confirming = null;
  }

  #settle(): void {
    const toSend = this.#confirming?.toSend === true;
    this.#confirming = null;
    this.#ui!.sheet.hide();
    this.#mark(() => ({ hasEmail: true, verified: true }));
    if (this.#held().length > 0) this.#pump();
    // Sent again only for a tool that asked after its message was posted; held messages the log took meanwhile went once.
    else if (!toSend) this.#resend();
  }

  #resend(): void {
    const rows = this.#conversation.rows;
    const visitor = rows.filter((r) => r.author === 'visitor');
    const last = visitor.at(-1);
    if (!last) return;
    // One id a thread, so another tab that settles too sends the same message, and the server answers it with the row it holds.
    const clientId = resendId(visitor[0]!.client_message_id ?? uuidV4());
    if (rows.some((r) => r.client_message_id === clientId)) return;
    const file = this.#lastFile?.clientId === last.client_message_id ? this.#lastFile?.file : undefined;
    if (last.file && !file) return this.#sayFileProblem('fileSendAgain');
    const choice = last.choice && { message_id: last.choice.message_id, key: last.choice.key };
    this.#mark((marks) => ({ resentIds: [...marks.resentIds, clientId] }));
    this.#note(clientId, ['restarted']);
    if (file) this.#lastFile = { clientId, file };
    this.#dispatch({ type: 'write', clientId, text: last.text, file, choice });
    this.#pump();
  }

  #ended(token: string): void {
    const session = this.#session;
    if (session.kind !== 'open' || session.token !== token) return;
    session.follow?.stop();
    this.#forget(token);
    this.#session = { kind: 'ended', token, at: performance.now() };
    this.#reconnecting = false;
    this.#dropFiles();
    const presses = this.#queue().filter((p) => p.choice);
    this.#dispatch({ type: 'typing', until: null }, { type: 'drop', clientIds: presses.map((p) => p.clientId) });
  }

  /** What was written behind a press or a file that went with the chat waits for it no more. */
  #endedByServer(token: string): void {
    this.#ended(token);
    this.#pump();
  }

  #discard(token: string): void {
    const session = this.#session;
    if (session.kind !== 'open' || session.token !== token) return;
    session.follow?.stop();
    this.#forget();
    this.#session = { kind: 'none' };
    this.#reconnecting = false;
    this.#dropFiles();
    this.#reset();
  }

  /** Leaves an ended chat for a new one, or only ends it where what waits may open none by itself, as a press alone never does. */
  #restart(token: string): void {
    const queue = this.#queue();
    const pressOnly = queue.length > 0 && queue.every((p) => p.choice);
    if (!pressOnly && this.#mayRestart(token)) this.#discard(token);
    else this.#ended(token);
  }

  /** Not once the window has left the page or storage holds another chat, which may be the next person's on the device. */
  #mayRestart(token: string): boolean {
    return this.isConnected && this.#storesNoOther(token);
  }

  #storesNoOther(token: string): boolean {
    const stored = this.#store!.storedToken();
    return stored === null || stored === token;
  }

  /** With `token`, another chat's stored token and marks stay. */
  #forget(token?: string): void {
    if (token === undefined || this.#storesNoOther(token)) this.#store!.forget();
    this.#confirming = null;
    this.#ui!.sheet.clear();
  }

  #reset(): void {
    this.#marks = NO_MARKS;
    this.#unreadBefore = 0;
    this.#takenBack.clear();
    this.#dispatch({ type: 'reset' });
  }

  get #takesFiles(): boolean {
    return this.#settings?.files !== undefined && !this.#membersOnly;
  }

  async #add(file: File): Promise<void> {
    const rules = this.#settings?.files;
    if (rules) await this.#attach(file.name, prepare(file, rules));
  }

  async #attach(name: string, preparing: Promise<Waiting | ChatKey>): Promise<void> {
    const adding = { name, send: false };
    this.#adding = adding;
    this.#fileProblem = null;
    this.#render();
    const ready = await preparing.catch((): ChatKey => 'fileUnreadable');
    if (typeof ready === 'object') await drawPreview(ready).catch(() => undefined);
    // Removed, replaced or cleared for another person while it was read.
    if (this.#adding !== adding) return;
    this.#adding = null;
    if (typeof ready === 'string') return this.#sayFileProblem(ready);
    if (ready !== this.#attached) this.#capture.keep(null);
    this.#attached = ready;
    this.#render();
    if (adding.send) this.#submit();
    else this.#announce(this.#t('fileAdded'));
  }

  /** `back`: what has the focus again when nothing comes of it, if it is the window's own. */
  #captureScreen(back: HTMLElement | null): Promise<void> {
    if (this.#capture.busy) return Promise.resolve();
    this.#fileProblem = null;
    this.#render();
    return this.#covered(this.#capture.take(), null, back);
  }

  async #editPicture(): Promise<void> {
    const waiting = this.#attached;
    if (!waiting || this.#adding || this.#capture.busy) return;
    await this.#covered(this.#capture.edit(waiting, waiting.kind === 'screenshot' && this.canCapture), waiting, this.#ui!.tray.edit);
  }

  async #covered(work: Promise<Outcome>, was: Waiting | null, back: HTMLElement | null): Promise<void> {
    const ui = this.#ui!;
    const outcome = await work;
    if (outcome === 'gone') return;
    if (typeof outcome === 'string') {
      // A site's button would seem to do nothing.
      if (outcome === 'refused' && ui.panel.hidden) this.#open();
      if (outcome !== 'cancelled') this.#sayFileProblem(outcome === 'refused' ? 'notCaptured' : 'fileUnreadable');
      return back?.focus();
    }
    if (ui.panel.hidden) this.#open();
    else ui.input.focus();
    const copy = coveredCopy(outcome.covered, was, outcome.details, this.#settings?.files);
    if (typeof copy === 'string') {
      this.#capture.discard(outcome);
      return this.#sayFileProblem(copy);
    }
    // At once, so that whatever happens while its preview is drawn finds the two together.
    this.#capture.keep(outcome);
    this.#attached = copy;
    await this.#attach(nameOf(copy, (key) => this.#t(key)), Promise.resolve(copy));
  }

  #detach(): void {
    this.#capture.keep(null);
    this.#attached = null;
    this.#adding = null;
    this.#fileProblem = null;
    this.#render();
  }

  /** Everything the window holds of a file, the pictures drawn in the log included. */
  #forgetFiles(): void {
    this.#lastFile = null;
    this.#unanswered = null;
    this.#toSendAgain.clear();
    for (const node of this.#nodes.values()) slotted(node, 'file')?.remove();
    this.#dispatch({ type: 'forgetFiles' });
    this.#capture.stop();
    this.#detach();
  }

  /** A file goes into the chat it was attached in and no other; the words written with one not posted go back to the box. */
  #dropFiles(): void {
    const queued = this.#queue().filter((p) => p.file);
    const { busy } = this.#capture;
    const lost = queued.length > 0 || this.#attached !== null || this.#adding !== null || busy;
    // A chat ended in another tab is told twice, by the storage they share and by the stream.
    const said = this.#fileProblem === 'fileChatEnded';
    this.#forgetFiles();
    this.#takeBack(queued);
    // Its editor was all the visitor saw of the chat.
    if (busy && this.#ui!.panel.hidden) this.#open();
    if (lost || said) this.#sayFileProblem('fileChatEnded');
  }

  /**
   * The page or the element goes away, and the next to see it may be someone else: no picture stays to be seen, and what
   * waits is gone. What the visitor has sent goes on: with `queued` all of it, else only the request on its way.
   */
  #hideFiles(queued: boolean): void {
    const dropped = this.#attached !== null || this.#adding !== null || this.#capture.busy;
    const said = this.#fileProblem;
    const files = this.#queue().filter((p) => p.file);
    const stays = files.filter((p) => p.state !== 'sending' || (!queued && p.clientId !== this.#waiting?.clientId));
    this.#lastFile = null;
    this.#askAgainFor(stays);
    for (const { file } of files) dropPreview(file!);
    this.#dispatch({ type: 'hideFiles' });
    for (const node of this.#nodes.values()) slotted(node, 'file')?.remove();
    this.#capture.stop();
    this.#detach();
    const problem = stays.length > 0 ? 'fileSendAgain' : dropped ? 'fileNotKept' : said;
    if (problem) this.#sayFileProblem(problem);
    this.#pump();
  }

  /** Gives back messages that cannot go again without their file, for `fileSendAgain` to ask for. */
  #askAgainFor(messages: Pending[]): void {
    this.#takeBack(messages);
    this.#unanswered = messages.find((p) => p.state === 'failed') ?? this.#unanswered;
    for (const { clientId } of messages) this.#toSendAgain.add(clientId);
  }

  /** The words of a message given back, which the log shows after all: sent again, they would arrive twice. */
  #answered(): void {
    const { clientId, text } = this.#unanswered!;
    const input = this.#ui!.input;
    this.#unanswered = null;
    this.#toSendAgain.delete(clientId);
    if (this.#toSendAgain.size === 0 && this.#fileProblem === 'fileSendAgain') this.#fileProblem = null;
    const first = (words: string) => text !== '' && `${words}\n`.startsWith(`${text}\n`);
    // Changed since, they are words of the visitor's not sent.
    if (!first(input.value)) return;
    input.value = input.value.slice(text.length + 1);
    if (first(this.#givenBack)) this.#givenBack = this.#givenBack.slice(text.length + 1);
  }

  #takeBack(messages: Pending[]): void {
    if (messages.length === 0) return;
    const input = this.#ui!.input;
    const first = this.#givenBack !== '' && input.value.startsWith(this.#givenBack) ? this.#givenBack : '';
    const words = [first, ...messages.map((p) => p.text)].filter((text) => text !== '').join('\n');
    const since = input.value.slice(first.length).replace(/^\n/, '');
    input.value = [words, since].filter((text) => text !== '').join('\n');
    this.#givenBack = words;
    for (const { clientId } of messages) this.#takenBack.add(clientId);
    this.#dispatch({ type: 'drop', clientIds: messages.map((p) => p.clientId) });
    if (messages.some((p) => p.clientId === this.#lastFile?.clientId)) this.#lastFile = null;
  }

  #sayFileProblem(problem: ChatKey): void {
    this.#fileProblem = problem;
    this.#render();
    this.#announce(this.#ui!.fileNote.textContent!);
  }

  /** A picture not sent waits again as it was sent, covered, unless another has taken its place. */
  #giveBack(message: Pending | undefined): void {
    const file = message?.fileGone ? undefined : message?.file;
    if (!file?.picture || this.#attached || this.#adding) return;
    this.#attached = file;
    this.#render();
  }

  #cancelFile(clientId: string): void {
    const cancelled = this.#queue().filter((p) => p.clientId === clientId);
    this.#takeBack(cancelled);
    this.#giveBack(cancelled[0]);
    this.#pump();
  }

  #fileRefused(message: Pending, { status, code }: ChatRefusal): void {
    const file = message.file!;
    // As it is now: the window may have let go of the file since the request began.
    const sent = this.#conversation.pending.find((p) => p.clientId === message.clientId);
    this.#takeBack([message]);
    let problem = refusedFile(status, code);
    if (code === 'VISITOR_FILES_OFF' && this.#settings) {
      // One code for both switches: the first refusal of a capture leaves files on.
      const captured = file.details !== undefined;
      this.#config = { ...this.#settings, files: captured ? this.#settings.files : undefined, capture: undefined };
      if (captured) {
        problem = 'capturesOff';
        // With its page it would only be refused again.
        Object.assign(file, { kind: 'file', details: undefined });
      } else {
        this.#capture.stop();
        this.#detach();
      }
    }
    if (this.#settings?.files) this.#giveBack(sent);
    this.#sayFileProblem(problem);
  }

  #uploaded(clientId: string, fraction: number): void {
    const percent = Math.floor(fraction * 100);
    const before = this.#progress;
    if (before?.clientId !== clientId || before.percent === percent) return;
    this.#progress = { clientId, percent };
    this.#render();
    if (before.percent < 50 && percent >= 50 && percent < 100) this.#announce(this.#t('sendingPercent').replace('{percent}', String(percent)));
  }

  #unavailable(down: Down): void {
    if (this.#session.kind === 'open') {
      this.#session.follow?.stop();
      this.#session = { ...this.#session, follow: null };
    }
    this.#config = down;
    this.#reconnecting = false;
    this.#dispatch({ type: 'typing', until: null });
  }

  #endChat(): void {
    const session = this.#session;
    if (session.kind !== 'open') return;
    this.#api!.close(session.token).catch(() => undefined);
    this.#ended(session.token);
    // What waits is held, so it goes into a new chat only once the visitor sends again, and the queue stops waiting on
    // the ended chat, so it can go at once; a post that was on its way may have been stored there too.
    this.#holdSending();
    this.#waiting?.stop.abort(GONE);
  }

  #holdSending(): void {
    this.#dispatch(...this.#queue().flatMap(({ clientId, state }): ConversationAction[] => (state === 'sending' ? [{ type: 'hold', clientId }] : [])));
  }

  /** A chat a site's signed-in user opened or was given ends when the page's user is no longer that one. Answers as `#leave` does. */
  #leaveIfSiteUserChanged(keepDraft = false): boolean {
    const session = this.#session;
    // A chat opening with no identity has no user yet; the open checks again when it lands.
    if (session.kind === 'opening' && session.sub === null) return false;
    // Opening with the page's identity, or given it with its answer lost or still to come, the chat is taken as that user's.
    const asked = this.#identifying;
    const recorded =
      session.kind === 'opening'
        ? session.sub
        : (this.#marks.siteSub ?? this.#marks.lostSiteSub ?? (asked && this.#isCurrent(asked.token) ? tokenSubject(asked.identity) : null));
    const identity = this.#identityToken();
    // An identity the chat had and the window could not name decides nothing once the chat has ended, so what End chat
    // kept goes on into the next one; a named user's change still clears an ended chat's log.
    const unnamed = this.#marks.unknownIdentity && session.kind !== 'ended';
    const same = recorded === null ? !unnamed || this.#pageUser() === null : identity !== null && tokenSubject(identity) === recorded;
    return !same && this.#leave({ keepOwn: true, keepDraft });
  }

  /**
   * Ends the chat and clears the window as for the next person on the device: the log, the draft and every message
   * not yet logged go. With `keepOwn`, the messages the page's present user wrote and none has posted stay for a new
   * chat to take; one already carried that way once is Not sent instead, so a chat that keeps ending cannot loop.
   * Answers whether the words of a file not sent went back to the box.
   */
  #leave({ keepOwn = false, keepDraft = false }: { keepOwn?: boolean; keepDraft?: boolean } = {}): boolean {
    const user = this.#pageUser();
    const written = keepOwn && user !== null ? this.#queue().filter((p) => this.#notes.get(p.clientId)?.by === user) : [];
    const own = written.filter((p) => p.state !== 'failed' && !p.file);
    const files = written.filter((p) => p.file);
    this.#waiting?.stop.abort(GONE);
    this.#capture.stop();
    const session = this.#session;
    const token = session.kind === 'open' ? session.token : session.kind === 'none' ? this.#store!.load() : null;
    if (token) this.#api!.close(token).catch(() => undefined);
    if (session.kind === 'open') session.follow?.stop();
    this.#forget();
    this.#session = { kind: 'none' };
    this.#reconnecting = false;
    this.#flash = null;
    this.#answer = null;
    this.#marks = NO_MARKS;
    if (keepDraft) this.#lastFile = null;
    else {
      this.#ui!.input.value = '';
      this.#forgetFiles();
    }
    if (files.length > 0) {
      this.#takeBack(files);
      this.#sayFileProblem('fileChatEnded');
    }
    this.#dispatch({ type: 'clear', keep: own.map((p) => p.clientId) });
    const carried = own.filter((p) => !this.#first(p.clientId, 'carried'));
    this.#dispatch(...carried.map(({ clientId }): ConversationAction => ({ type: 'failed', clientId })));
    return files.length > 0;
  }

  /** The user the page's identity token names, when the connection takes one. */
  #pageUser(): string | null {
    const identity = this.#identityToken();
    return identity !== null && this.#takesIdentity ? tokenSubject(identity) : null;
  }

  get #takesIdentity(): boolean {
    return this.#siteOffered;
  }

  /** Whether the message goes through this for the first time; a second time it fails rather than repeats. */
  #first(clientId: string, detour: Detour): boolean {
    const been = this.#notes.get(clientId)?.been;
    if (!been || been.has(detour)) return false;
    been.add(detour);
    return true;
  }

  #note(clientId: string, been: Detour[] = [], by = this.#pageUser()): void {
    this.#notes.set(clientId, { at: performance.now(), asked: Date.now(), by, been: new Set(been) });
  }

  get #settings(): ChatConfig | null {
    return typeof this.#config === 'object' ? this.#config : null;
  }

  get #drawable(): VerifyMethod[] {
    return drawableMethods(this.#settings?.verify_methods ?? []);
  }

  get #knownVerified(): boolean {
    return this.#session.kind !== 'ended' && this.#marks.verified;
  }

  get #mustHold(): boolean {
    const serverHolds = this.#serverHolds !== null && this.#isCurrent(this.#serverHolds);
    return (this.#settings?.verify_before_first_message === true || serverHolds) && !this.#knownVerified;
  }

  get #membersOnly(): boolean {
    return this.#mustHold && this.#drawable.length === 0 && this.#usableIdentity() === null;
  }

  #identityToken(): string | null {
    return this.getAttribute('identity-token')?.trim() || null;
  }

  /** The page's identity token, unless the server already refused that very token or the connection does not offer `site`. */
  #usableIdentity(): string | null {
    const identity = this.#identityToken();
    if (identity === null || identity === this.#refusedIdentity || !this.#takesIdentity) return null;
    return identity;
  }

  #identityRefused(identity: string): void {
    this.#refusedIdentity = identity;
    if (this.#warned) return;
    this.#warned = true;
    console.warn('agentflow-chat: the identity-token the site set was refused (expired or invalid), so the chat goes on unverified.');
  }

  #held(): Pending[] {
    return this.#conversation.pending.filter((p) => p.state === 'held');
  }

  #token(signal?: AbortSignal): Promise<string> {
    const session = this.#session;
    // A wait that runs out gives the open up, so the next try opens another chat; this one, if it lands later, is closed.
    const waited = (opening: Promise<string>) => {
      signal?.addEventListener(
        'abort',
        () => {
          const now = this.#session;
          if (signal.reason !== GONE && now.kind === 'opening' && now.token === opening) this.#session = { kind: 'none' };
        },
        { once: true },
      );
      return opening;
    };
    if (session.kind === 'open') return Promise.resolve(session.token);
    if (session.kind === 'opening') return waited(session.token);
    if (session.kind === 'ended') {
      this.#session = { kind: 'none' };
      this.#reset();
    }
    const adopted = () => this.#session.kind === 'opening' && this.#session.token === opening;
    const given = this.#usableIdentity();
    const before = this.#store!.storedToken();
    const opening: Promise<string> = this.#openSession(given, signal).then(
      ({ token, identity }) => {
        // A leave while it opened abandoned it, and cleared every message that waited on it.
        if (!adopted()) {
          this.#api!.close(token).catch(() => undefined);
          return token;
        }
        const now = this.#store!.storedToken();
        const askedAt = Math.max(0, ...this.#queue().map((p) => this.#notes.get(p.clientId)?.asked ?? 0));
        // Of two chats that opened at once, the one written to last is stored, whichever answer came first: the other
        // may be the last person's, and lasts for its window's life.
        const stores = now === null || (this.isConnected && (now === before || this.#store!.marks().askedAt < askedAt));
        if (stores) this.#store!.save(token);
        this.#marks = { ...NO_MARKS, verified: identity !== null, siteSub: identity === null ? null : tokenSubject(identity), openedBlank: identity === null, askedAt };
        if (stores) this.#store!.mark(this.#marks);
        this.#session = { kind: 'open', token, follow: null };
        this.#leaveIfSiteUserChanged();
        this.#follow(token);
        return token;
      },
      (error: unknown) => {
        if (adopted()) this.#session = { kind: 'none' };
        throw error;
      },
    );
    this.#session = { kind: 'opening', token: opening, sub: given === null ? null : tokenSubject(given) };
    return waited(opening);
  }

  async #openSession(identity: string | null, signal?: AbortSignal): Promise<{ token: string; identity: string | null }> {
    if (identity !== null) {
      try {
        return { token: (await this.#api!.openSession(identity, signal)).token, identity };
      } catch (error) {
        if (!refusedAs(error, 'CHAT_IDENTITY_INVALID')) throw error;
        this.#identityRefused(identity);
      }
    }
    return { token: (await this.#api!.openSession(undefined, signal)).token, identity: null };
  }

  /** The page's identity given to the chat when due, waiting at most the deadline; an answer that does not come in time is lost. */
  async #identified(token: string): Promise<Unconfirmed | undefined | typeof GONE> {
    try {
      return await this.#within((signal) => this.#identifyIfDue(token, signal), null, ANSWER_DEADLINE_MS);
    } catch (error) {
      // A request deaf to the abort is let go, so the next try asks again rather than waiting on it.
      const asked = this.#identifying;
      if (asked?.token !== token) return undefined;
      this.#identifying = null;
      return this.#identityAnswerLost(token, tokenSubject(asked.identity), error);
    }
  }

  /** Gives an open chat the page's identity token once, before a post, when the chat is not known to have one. */
  #identifyIfDue(token: string, signal?: AbortSignal): Promise<Unconfirmed | undefined> {
    const identity = this.#usableIdentity();
    if (identity === null || this.#marks.verified || this.#marks.siteSub !== null || !this.#isCurrent(token)) return Promise.resolve(undefined);
    const busy = this.#identifying;
    if (busy && busy.token === token && busy.identity === identity) return busy.done;
    const sub = tokenSubject(identity);
    const done: Promise<Unconfirmed | undefined> = this.#api!.identify(token, identity, signal)
      .then(
        () => {
          if (this.#isCurrent(token)) this.#markVerified(sub);
          return undefined;
        },
        (error: unknown) => {
          if (!this.#isCurrent(token)) return undefined;
          const known = identityAlreadySet(error) ? this.#knownIdentity(token) : null;
          if (known) this.#markVerified(known.sub);
          // Neither recorded here nor given from here with its answer lost, the chat's identity may be anyone's.
          else if (identityAlreadySet(error)) this.#leave({ keepOwn: true, keepDraft: true });
          else if (refusedAs(error, 'CHAT_IDENTITY_INVALID')) this.#identityRefused(identity);
          else if (!(error instanceof ChatRefusal) || error.status >= 500) return this.#identityAnswerLost(token, sub, error);
          // Past the waits the transport takes, a limit stops the head as a post's would.
          else if (error.status === 429) return { error };
          // Closed or unknown, the chat is left for a new one, which takes the identity as it opens, so what was held for
          // it goes too, and this cannot repeat.
          else if (RESTART_ON.has(error.code)) {
            this.#restart(token);
            if (this.#session.kind === 'none') this.#dispatch({ type: 'release' });
          }
          return undefined;
        },
      )
      .finally(() => {
        if (this.#identifying?.done === done) this.#identifying = null;
      });
    this.#identifying = { token, identity, done };
    return done;
  }

  /**
   * The chat may have taken the identity whose answer was lost, so it is taken as that user's. A chat this window opened
   * with none goes on; any other may be someone else's, so the queue stops at its head until Try again asks again.
   */
  #identityAnswerLost(token: string, sub: string | null, error: unknown): Unconfirmed | undefined {
    if (sub === null || !this.#isCurrent(token)) return undefined;
    this.#mark(() => ({ lostSiteSub: sub }));
    return this.#marks.openedBlank || !this.#isCurrent(token) ? undefined : { error };
  }

  /** Verified with no `system` row for this window to wait on (the site's identity, or the server's word), so the held messages go at once. */
  #markVerified(sub: string | null, unknown = false): void {
    this.#confirming = null;
    this.#mark(() => (sub !== null ? { verified: true, siteSub: sub } : unknown ? { verified: true, unknownIdentity: true } : { verified: true }));
    if (this.#ui!.sheet.verifying) this.#ui!.sheet.hide();
    // The page may name another user, or none, by the time the answer lands.
    this.#leaveIfSiteUserChanged(true);
    this.#pump();
  }

  #unverified(token: string): void {
    this.#serverHolds = token;
    this.#mark(() => ({ verified: false, siteSub: null }));
    // A config read before the setting turned on may offer no way to confirm.
    void this.#check();
  }

  #submit(): void {
    const ui = this.#ui!;
    const text = wellFormed(ui.input.value.replace(/\0/g, ''));
    if (this.#down) return;
    if (this.#adding) {
      this.#adding.send = true;
      this.#render();
      return;
    }
    const blank = BLANK.test(text);
    if (blank && !this.#attached) return;
    // The text being sent stays in the box if it cannot go yet.
    const givenBack = this.#leaveIfSiteUserChanged(true);
    if (this.#membersOnly) return;
    // The words of a file not sent now stand first in the box, and the visitor may want to attach it again.
    if (givenBack) return this.#pump();
    const file = this.#attached ?? undefined;
    if (new TextEncoder().encode(text).length > TEXT_MAX_BYTES) {
      this.#flash = 'tooLong';
      this.#render();
      return;
    }
    const clicked = performance.now();
    const clientId = uuidV4();
    ui.input.value = '';
    ui.input.focus();
    this.#flash = null;
    this.#givenBack = '';
    this.#unanswered = null;
    this.#toSendAgain.clear();
    this.#lastFile = file ? { clientId, file } : null;
    this.#detach();
    this.#answer = { sent: clicked, words: false };
    const held = this.#mustHold && this.#usableIdentity() === null;
    this.#note(clientId);
    this.#dispatch({ type: 'write', clientId, text: blank ? '' : text, held, file });
    this.#pump(held);
  }

  /** Whether a question can still be answered, as far as the rows this window holds say. */
  #stillOpen(row: LoggedMessage): boolean {
    return !this.#conversation.rows.some((r) => r.author === 'visitor' && r.position > row.position);
  }

  /** Whether a press on this question would be the visitor's next message: whatever of theirs still waits closes it first. */
  #mayChoose(row: LoggedMessage, messageId: string): boolean {
    if (this.#session.kind !== 'open' || this.#down || this.#membersOnly || this.#adding?.send) return false;
    const { pending, closed } = this.#conversation;
    return !closed.includes(messageId) && pending.every((p) => p.state === 'refused') && this.#stillOpen(row);
  }

  /** The visitor's row closes a question that was open here, and is news: neither of this window nor from before it read the log. */
  #answersElsewhere(row: LoggedMessage): boolean {
    const { rows, pending } = this.#conversation;
    const id = row.client_message_id;
    const own = id !== null && (this.#takenBack.has(id) || pending.some((p) => p.clientId === id));
    if (own || Date.parse(row.created_at) < this.#unreadBefore) return false;
    return rows.some((r) => r.position < row.position && choicesOf(r) !== null && this.#stillOpen(r));
  }

  #choose(choice: Choice, label: string): void {
    const row = this.#conversation.rows.find((r) => choicesOf(r)?.message_id === choice.message_id);
    if (!row || !this.#mayChoose(row, choice.message_id)) return;
    // A question of a chat that a change of the site's user ends here is answered in no other.
    if (this.#leaveIfSiteUserChanged(true) || this.#session.kind !== 'open') return this.#pump();
    const clientId = uuidV4();
    this.#flash = null;
    this.#lastFile = null;
    this.#answer = { sent: performance.now(), words: false };
    const held = this.#mustHold && this.#usableIdentity() === null;
    this.#note(clientId);
    this.#dispatch({ type: 'write', clientId, text: label, held, choice });
    this.#pump(held);
  }

  #retry(clientId: string): void {
    const pending = this.#conversation.pending.find((p) => p.clientId === clientId);
    if (pending?.state === 'held') {
      const note = this.#notes.get(clientId);
      if (note) note.asked = Date.now();
      return this.#pump(true);
    }
    if (pending?.state !== 'failed') return;
    this.#flash = null;
    // Still its writer's: a leave carries it only for them, so one possibly stored in the chat left is not sent into another.
    this.#note(clientId, [], this.#notes.get(clientId)?.by);
    this.#dispatch({ type: 'retry', clientId });
    this.#pump();
  }

  #askToConfirm(): void {
    const methods = this.#drawable;
    const sheet = this.#ui!.sheet;
    // The form acts on the open chat; a chat that ended meanwhile leaves the held messages Not sent until one opens.
    if (methods.length > 0 && this.#session.kind === 'open') {
      const fresh = !sheet.verifying;
      sheet.askVerify(methods, 'send');
      if (fresh) this.#announce(this.#t('verifyTitle'));
    }
    this.#render();
  }

  /** The messages written and not yet posted, in the order written: held, being sent, or Not sent until Try again. */
  #queue(): Pending[] {
    return this.#conversation.pending.filter((p) => p.state !== 'sent' && p.state !== 'refused');
  }

  /** Drains the queue, one drain at a time: a call while one runs has it look again before it stops. */
  #pump(ask = false): void {
    if (ask) this.#askWanted = true;
    if (this.#pumping) {
      this.#pumpAgain = true;
      return;
    }
    if (this.#queue().length === 0) {
      this.#askWanted = false;
      this.#notes.clear();
      return;
    }
    this.#pumping = true;
    void this.#drain().finally(() => {
      this.#pumping = false;
      this.#preparing = false;
      if (!this.#pumpAgain) return this.#render();
      this.#pumpAgain = false;
      this.#pump();
    });
  }

  /**
   * Posts the queue from its head, one message at a time, each with the id it was written with, and stops at a message
   * that cannot go yet: one Not sent, which waits for Try again, or held ones waiting for the visitor to confirm. No
   * message is posted while one written before it is not.
   */
  async #drain(): Promise<void> {
    for (;;) {
      this.#pumpAgain = false;
      const queue = this.#queue();
      const head = queue[0];
      if (!this.#askWanted && this.#onlyLeftOver(queue)) return this.#holdSending();
      const sending = queue.some((p) => p.state === 'sending');
      // Held messages alone go through the open chat, once it is verified or a page token may verify it, or when the visitor asks.
      const open = this.#session.kind === 'open' && (!this.#mustHold || this.#usableIdentity() !== null);
      if (!head || head.state === 'failed' || (!sending && !this.#askWanted && !open)) {
        this.#askWanted = false;
        return;
      }
      if (!this.#preparing && head.state === 'held') {
        this.#preparing = true;
        this.#render();
      }
      let token: string | typeof GONE;
      try {
        // A leave while the chat opens ends the wait, so its fate is no message's.
        token = await this.#within((signal) => this.#token(signal), null, ANSWER_DEADLINE_MS);
      } catch (error) {
        return this.#failHead(error, true);
      }
      const identified = token === GONE ? GONE : await this.#identified(token);
      if (token === GONE || identified === GONE || !this.#isCurrent(token)) {
        // Left or ended meanwhile: messages still being sent go on to a new chat, and held ones wait to be asked for.
        this.#askWanted = false;
        continue;
      }
      if (identified) return this.#failHead(identified.error, false);
      if (this.#mustHold) {
        const fresh = this.#queue().filter((p) => p.state === 'sending');
        const ask = this.#askWanted || fresh.length > 0;
        this.#askWanted = false;
        this.#dispatch(...fresh.map(({ clientId }): ConversationAction => ({ type: 'hold', clientId })));
        if (ask) this.#askToConfirm();
        return;
      }
      this.#askWanted = false;
      this.#dispatch({ type: 'release' });
      const next = this.#queue()[0];
      if (next?.state !== 'sending' || !(await this.#post(token, next))) return;
    }
  }

  /** Whether all that is being sent was written for a chat that has ended, and may not open another by itself. */
  #onlyLeftOver(queue: Pending[]): boolean {
    const session = this.#session;
    if (session.kind !== 'ended' || this.#mayRestart(session.token)) return false;
    return queue.every((p) => p.state !== 'sending' || (this.#notes.get(p.clientId)?.at ?? 0) <= session.at);
  }

  /** Leaves the queue's head Not sent, which Try again sends. */
  #failHead(error: unknown, opening: boolean): void {
    this.#askWanted = false;
    const first = this.#queue()[0];
    if (!first || first.state === 'failed') return;
    this.#refused(error, opening);
    this.#dispatch({ type: 'failed', clientId: first.clientId });
  }

  /**
   * The request's answer, or `GONE` once a leave, or the message it posts leaving the queue, ends the wait for it. After
   * `deadline` the request is aborted and taken as an answer lost on the way, unless it answers the abort with what it
   * had, such as a 429 it was waiting out.
   */
  async #within<T>(request: (signal: AbortSignal) => Promise<T>, clientId: string | null = null, deadline?: number): Promise<T | typeof GONE> {
    const stop = new AbortController();
    const waiting = { stop, clientId };
    this.#waiting = waiting;
    const timer = deadline === undefined ? undefined : setTimeout(() => stop.abort(new DOMException('The request got no answer in time.', 'TimeoutError')), deadline);
    const ended = new Promise<typeof GONE>((resolve, reject) =>
      stop.signal.addEventListener('abort', () => (stop.signal.reason === GONE ? resolve(GONE) : setTimeout(() => reject(stop.signal.reason))), { once: true }),
    );
    try {
      return await Promise.race([request(stop.signal), ended]);
    } finally {
      clearTimeout(timer);
      if (this.#waiting === waiting) this.#waiting = null;
    }
  }

  /** Whether the queue may go on: the message was posted, refused for good, or is no longer this window's to send. */
  async #post(token: string, message: Pending): Promise<boolean> {
    const { clientId, text, file, choice } = message;
    let refusal: unknown = null;
    try {
      const post = (signal: AbortSignal): Promise<unknown> =>
        file ? this.#api!.postFile(token, text, clientId, file, (fraction) => this.#uploaded(clientId, fraction), signal) : this.#api!.post(token, choice ? { choice } : { text }, clientId, signal);
      if (file) {
        this.#progress = { clientId, percent: 0 };
        this.#render();
      }
      if ((await this.#within(post, clientId, file ? UPLOAD_DEADLINE_MS : ANSWER_DEADLINE_MS)) === GONE) {
        // Logged by the stream or cleared by a leave before its answer: the window has no bubble left to mark.
        if (file && this.#conversation.rows.some((r) => r.client_message_id === clientId)) this.#announce(this.#t('sent'));
        return true;
      }
    } catch (error) {
      refusal = error;
    } finally {
      this.#progress = null;
    }
    const pending = this.#conversation.pending.some((p) => p.clientId === clientId);
    if (refusal === null) {
      if (pending) this.#dispatch({ type: 'posted', clientId });
      if (file && pending) this.#announce(this.#t('sent'));
      const written = this.#notes.get(clientId)?.at;
      if (written !== undefined) performanceMeasure('agentflow-chat:sent', written);
      return true;
    }
    if (!pending) return true;
    if (choice && refusedAs(refusal, 'CHAT_CHOICE_CLOSED')) {
      this.#dispatch({ type: 'choiceClosed', messageId: choice.message_id });
      return true;
    }
    // Held to be confirmed once; refused again once confirmed, it is Not sent, so a server that keeps asking cannot loop.
    if (refusedAs(refusal, 'CHAT_VERIFICATION_REQUIRED') && this.#first(clientId, 'unverified')) {
      this.#unverified(token);
      return true;
    }
    if (refusal instanceof ChatRefusal && RESTART_ON.has(refusal.code) && (file || choice || this.#first(clientId, 'restarted'))) {
      this.#restart(token);
      return true;
    }
    if (file && refusal instanceof ChatRefusal && (refusedForGood(refusal) || refusal.code.startsWith('VISITOR_FILE'))) {
      this.#fileRefused(message, refusal);
      return true;
    }
    this.#refused(refusal, false);
    // Refused for its body, it reads Not sent with nothing to try, and holds up none written after it.
    const forGood = refusedForGood(refusal);
    this.#dispatch({ type: forGood ? 'refused' : 'failed', clientId });
    return forGood;
  }

  #refused(error: unknown, opening: boolean): void {
    if (error instanceof ChatRefusal && error.status === 429) this.#flash = opening ? 'sessionLimited' : 'rateLimited';
    if (error instanceof ChatRefusal && error.unavailable) this.#unavailable('refused');
    else if (!(error instanceof ChatRefusal)) void this.#check();
  }

  #dispatch(...actions: ConversationAction[]): void {
    this.#conversation = actions.reduce(reduce, this.#conversation);
    const waiting = this.#waiting;
    if (waiting?.clientId && !this.#conversation.pending.some((p) => p.clientId === waiting.clientId)) waiting.stop.abort(GONE);
    if (this.#unanswered && this.#conversation.rows.some((r) => r.client_message_id === this.#unanswered!.clientId)) this.#answered();
    // Not sent, a file the window no longer shows cannot be sent again.
    const lost = this.#conversation.pending.filter((p) => p.file && p.fileGone && p.state !== 'sending');
    if (lost.length === 0) return this.#render();
    this.#askAgainFor(lost);
    this.#sayFileProblem('fileSendAgain');
    // What was written after it waits for it no more.
    this.#pump();
  }

  /** A notice is drawn in the window's words; its stored text is in the connection's first language. */
  #rowText(row: LoggedMessage): string {
    return row.notice === 'unanswered' ? this.#t('replyUnanswered') : row.text;
  }

  #authorName(author: Exclude<Author, 'visitor'>, display: string | null): string {
    return display ?? this.#t(AUTHOR_TEXT[author]);
  }

  #items(): Item[] {
    const c = this.#conversation;
    const items: Item[] = c.rows.map((row) => ({
      kind: 'row',
      key: row.client_message_id ? `c:${row.client_message_id}` : row.stream_id !== undefined ? draftKey(row.stream_id, row.stream_segment ?? 0) : `p:${row.position}`,
      anchor: row.position,
      row,
    }));
    for (const reply of c.replies) {
      const row = storedRow(c.rows, reply.streamId, reply.segment);
      if (!row) items.push({ kind: 'draft', key: draftKey(reply.streamId, reply.segment), anchor: reply.afterPosition, reply });
      else if (reply.shown !== 'unsent') items.push({ kind: 'note', key: `n:${reply.streamId}`, anchor: row.position, reply });
    }
    items.push(...c.pending.map((pending): Item => ({ kind: 'pending', key: `c:${pending.clientId}`, anchor: Infinity, pending })));
    return items.sort((a, b) => a.anchor - b.anchor || ITEM_RANK[a.kind] - ITEM_RANK[b.kind]);
  }

  #render(): void {
    const ui = this.#ui;
    if (!ui || this.#config === null) return;
    const c = this.#conversation;
    const now = Date.now();
    const focused = this.shadowRoot!.activeElement;
    const items = this.#items();
    const keys = new Set(items.map((item) => item.key));
    for (const [key, node] of this.#nodes) {
      if (keys.has(key)) continue;
      node.remove();
      this.#nodes.delete(key);
    }
    const toEnd = items.length !== this.#drawn || ui.log.scrollHeight - ui.log.scrollTop - ui.log.clientHeight < 32;
    let previous: Element = ui.greeting;
    for (const item of items) {
      const part = item.kind === 'note' ? 'note' : 'message';
      let node = this.#nodes.get(item.key);
      if (!node || node.getAttribute('part') !== part) {
        node?.remove();
        node = document.createElement('div');
        node.setAttribute('part', part);
        this.#nodes.set(item.key, node);
      }
      this.#paint(node, item);
      if (previous.nextElementSibling !== node) previous.after(node);
      previous = node;
    }
    this.#drawn = items.length;
    const files = this.#settings?.files;
    ui.attach.hidden = !files;
    this.#paintAttach();
    ui.input.placeholder = this.#t(this.#attached?.kind === 'screenshot' ? 'askProblem' : 'placeholder');
    ui.fileNote.hidden = this.#fileProblem === null;
    ui.fileNote.toggleAttribute('data-soft', this.#fileProblem === 'notCaptured');
    setText(ui.fileNote, this.#fileProblem === null ? '' : problemText(this.#fileProblem, files, (key) => this.#t(key), this.#locale));
    ui.tray.paint(this.#attached, this.#adding?.name ?? null, (key) => this.#t(key), this.#locale);
    const goneWithFile = focused !== null && [ui.attach, ui.menu.node, ui.tray.node].some((node) => node.contains(focused)) && focused.closest('[hidden]') !== null;
    if (focused && (!focused.isConnected || goneWithFile)) ui.input.focus();

    clearTimeout(this.#typingTimer);
    const until = c.typingUntil;
    const writing = c.replies.some((r) => r.shown === 'live' && !r.done && r.text !== '');
    const typing = until !== null && until > now && !writing;
    ui.typing.hidden = !typing;
    if (until !== null && until > now) this.#typingTimer = setTimeout(() => this.#render(), Math.min(until - now, 2 ** 31 - 1));

    const unavailable = this.#down;
    const membersOnly = !unavailable && this.#membersOnly;
    const notice: Notice | null = unavailable
      ? 'unavailable'
      : membersOnly
        ? 'membersOnly'
        : this.#session.kind === 'ended'
          ? 'ended'
          : (this.#flash ?? (this.#reconnecting ? 'reconnecting' : null));
    ui.notice.hidden = notice === null;
    setText(ui.notice, notice === null ? '' : this.#t(NOTICE_TEXT[notice]));
    ui.end.hidden = unavailable || this.#session.kind !== 'open';
    ui.input.disabled = ui.send.disabled = ui.attach.disabled = unavailable || membersOnly;
    // Last: a line or a file drawn under the log makes it shorter.
    if (toEnd) ui.log.scrollTop = ui.log.scrollHeight;
    const could = this.#couldCapture;
    this.#couldCapture = this.canCapture;
    if (this.#couldCapture && !could) this.dispatchEvent(new CustomEvent('agentflow-chat:capture-ready', { bubbles: true, composed: true }));
  }

  #paintAttach(): void {
    const { attach, menu } = this.#ui!;
    const opens = this.canCapture;
    const name = this.#t(opens ? 'moreOptions' : 'attachFile');
    setAttr(attach, 'aria-label', name);
    attach.title = name;
    if (opens === attach.hasAttribute('aria-haspopup')) return;
    if (!opens) menu.close(true);
    setAttr(attach, 'aria-haspopup', opens ? 'menu' : null);
    setAttr(attach, 'aria-expanded', opens ? 'false' : null);
    attach.replaceChildren(icon(opens ? PLUS : PAPERCLIP));
  }

  #paint(node: HTMLElement, item: Item): void {
    if (item.kind === 'note') return this.#paintNote(node, item.reply);
    const row = item.kind === 'row' ? item.row : null;
    const pending = item.kind === 'pending' ? item.pending : null;
    const reply = item.kind === 'draft' ? item.reply : null;
    const author: Author = row ? row.author : reply ? 'agent' : 'visitor';
    const clientId = row?.client_message_id ?? pending?.clientId ?? null;
    const resent = clientId !== null && this.#marks.resentIds.includes(clientId);
    const named = reply ? this.#conversation.rows.filter((r) => r.stream_id === reply.streamId).at(-1)?.author_display : row?.author_display;
    if (reply?.shown === 'unsent' && node.getAttribute('data-state') !== 'unsent') this.#announce(this.#t('replyUnsent'));
    setAttr(node, 'data-author', author);
    setAttr(node, 'data-position', row ? String(row.position) : null);
    setAttr(node, 'data-client-id', pending ? pending.clientId : null);
    setAttr(node, 'data-state', pending ? pending.state : reply?.shown === 'unsent' ? 'unsent' : null);
    setAttr(node, 'data-draft', reply?.shown === 'live' ? '' : null);
    setAttr(node, 'data-resent', resent ? '' : null);
    slot(node, 'author', 'span', author === 'visitor' ? null : this.#authorName(author, named ?? null));
    const text = row ? this.#rowText(row) : (pending?.text ?? (reply!.shown === 'unsent' ? this.#t('replyUnsent') : reply!.text));
    this.#paintFile(node, pending?.fileGone ? null : (pending?.file ?? null), this.#goneText(row, pending));
    slot(node, 'text', 'p', text === '' ? null : text);
    this.#paintChoices(node, row);
    slot(node, 'label', 'span', reply?.shown === 'live' && !reply.done ? (reply.label ?? this.#t('working')) : null);
    const queue = this.#queue();
    // Behind a message Not sent, a message waits for that one to go, and has no button of its own.
    const at = pending ? queue.indexOf(pending) : -1;
    const blocked = at > 0 && queue.slice(0, at).some((p) => p.state === 'failed');
    // A confirm whose answer was lost waits only while its form is open.
    const waiting = this.#preparing || this.#ui!.sheet.verifying || (this.#confirming !== null && this.#confirming.taken !== 'maybe');
    const declined = pending?.state === 'held' && !blocked && !waiting;
    const percent = pending?.state === 'sending' && this.#progress?.clientId === pending.clientId ? this.#progress.percent : null;
    const status = pending ? this.#t(blocked || declined ? 'failed' : STATUS_TEXT[pending.state]) : null;
    slot(node, 'status', 'span', percent ? this.#t('sendingPercent').replace('{percent}', String(percent)) : status);
    this.#paintProgress(node, percent);
    slot(node, 'file-cancel', 'button', at >= 0 && pending?.file ? this.#t('cancel') : null);
    const retry = (pending?.state === 'failed' && !blocked) || (declined && !this.#mustHold);
    slot(node, 'retry', 'button', retry && !this.#down ? this.#t('retry') : null);
    const canConfirm = this.#drawable.length > 0 || this.#usableIdentity() !== null;
    slot(node, 'confirm-send', 'button', declined && this.#mustHold && !this.#down && canConfirm ? this.#t('confirmToSend') : null);
    slot(node, 'resent', 'span', resent ? this.#t('resent') : null);
  }

  /** The buttons are made once and only marked after, so a repaint never takes the focus from one. */
  #paintChoices(node: HTMLElement, row: LoggedMessage | null): void {
    const choices = row && choicesOf(row);
    let group = slotted(node, 'choices');
    if (group && group.dataset.messageId !== choices?.message_id) {
      group.remove();
      group = undefined;
    }
    if (!choices) return;
    if (!group) {
      const label = `question-${row.position}`;
      slotted(node, 'text')?.setAttribute('id', label);
      group = place(node, 'choices', 'div');
      setAttributes(group, { role: 'group', 'aria-labelledby': label, 'data-message-id': choices.message_id });
      group.append(...choices.options.map((o) => h('button', { part: 'choice', type: 'button', 'data-key': o.key }, h('span', {}, document.createTextNode(o.label)))));
    }
    const open = this.#mayChoose(row, choices.message_id);
    const chosen = this.#conversation.rows.find((r) => r.position > row.position && r.choice?.message_id === choices.message_id)?.choice?.key;
    for (const button of group.children as HTMLCollectionOf<HTMLElement>) {
      setAttr(button, 'aria-disabled', open ? null : 'true');
      if (button.dataset.key !== chosen || button.hasAttribute('aria-pressed')) continue;
      setAttr(button, 'aria-pressed', 'true');
      button.prepend(icon(CHECK));
    }
  }

  /** Drawn once: the bubble keeps the picture after the message is logged, until the window is reloaded or cleared. */
  #paintFile(node: HTMLElement, waiting: Waiting | null, gone: { kind: Waiting['kind']; text: string } | null): void {
    const drawn = slotted(node, 'file');
    if (drawn) {
      const line = drawn.querySelector<HTMLElement>("[part='file-gone'] > span");
      if (line && gone) setText(line, gone.text);
    } else if (waiting) place(node, 'file', 'span').append(sentFile(waiting, nameOf(waiting, (key) => this.#t(key))));
    else if (gone) place(node, 'file', 'span').append(goneFile(gone.kind, gone.text));
  }

  /** The line of a file the window no longer shows: its name until the message has gone. */
  #goneText(row: LoggedMessage | null, pending: Pending | null): { kind: Waiting['kind']; text: string } | null {
    const kind = row?.file ?? pending?.fileGone;
    if (!kind) return null;
    const file = pending?.state === 'sent' ? undefined : pending?.file;
    return { kind, text: file ? nameOf(file, (key) => this.#t(key)) : this.#t(kind === 'screenshot' ? 'screenshotSent' : 'fileSent') };
  }

  #paintProgress(node: HTMLElement, percent: number | null): void {
    if (percent === null) return slotted(node, 'progress')?.remove();
    const bar = (slotted(node, 'progress') ?? place(node, 'progress', 'progress')) as HTMLProgressElement;
    setAttr(bar, 'aria-label', this.#t('uploadProgress'));
    bar.max = 100;
    bar.value = percent;
  }

  #paintNote(node: HTMLElement, reply: Reply): void {
    const failed = reply.shown === 'restUnsent';
    const line = !failed && reply.parked;
    const lineText = line ? this.#t(this.#marks.hasEmail ? 'replyComingEmail' : 'replyComing') : null;
    const offer = line && !this.#marks.hasEmail && this.#session.kind === 'open' ? this.#t('emailOffer') : null;
    if (failed && node.getAttribute('data-state') !== 'unsent') this.#announce(this.#t('replyRestUnsent'));
    if (lineText && !node.querySelector("[part='line']")) this.#announce(offer ? `${lineText} ${offer}` : lineText);
    setAttr(node, 'data-state', failed ? 'unsent' : null);
    slot(node, 'label', 'span', failed ? null : (reply.label ?? this.#t('working')));
    slot(node, 'line', 'span', lineText);
    slot(node, 'email-offer', 'button', offer);
    slot(node, 'text', 'p', failed ? this.#t('replyRestUnsent') : null);
  }
}
