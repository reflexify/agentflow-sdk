export interface SessionMarks {
  resentIds: string[];
  hasEmail: boolean;
  verified: boolean;
  /** The `sub` of the site identity token the chat was opened with or given, so a different signed-in user ends it. */
  siteSub: string | null;
  /** The `sub` of a site identity token given to the chat whose answer was lost, so the chat may hold it. */
  lostSiteSub: string | null;
  /** Opened here with no identity, so only an identity given from here can be on it. */
  openedBlank: boolean;
  /** Verified by an identity no window here could name, so it is used only while the page names no user. */
  unknownIdentity: boolean;
  /** When the visitor wrote the last text that waited for the chat to open. Infinity, which JSON holds as null, where an older script stored it. */
  askedAt: number;
}

export interface SessionStore {
  readonly tokenKey: string;
  readonly marksKey: string;
  load(): string | null;
  /** The token storage holds, if it can be read; unlike `load`, never the copy in memory. */
  storedToken(): string | null;
  /** Whether this store keeps the token and its marks in `area`. */
  uses(area: Storage | null): boolean;
  save(token: string): void;
  forget(): void;
  marks(): SessionMarks;
  mark(marks: SessionMarks): void;
}

export type StorageKind = 'local' | 'session';

export const NO_MARKS: SessionMarks = { resentIds: [], hasEmail: false, verified: false, siteSub: null, lostSiteSub: null, openedBlank: false, unknownIdentity: false, askedAt: Infinity };

const RESENT_KEPT = 20;

/**
 * The visitor's token in the site's `localStorage` (or `sessionStorage`), and in memory beside it: either storage
 * throws when the browser's settings block site data, for the site or for a frame another site embeds, and the
 * session then lasts for the page's life.
 */
export function sessionStore(publicKey: string, kind: StorageKind = 'local'): SessionStore {
  const key = `agentflow-chat:${publicKey}`;
  const marksKey = `${key}:marks`;
  let memory: string | null = null;
  let marks: SessionMarks = NO_MARKS;
  const attempt = <T>(use: (storage: Storage) => T): T | null => {
    try {
      return use(kind === 'session' ? window.sessionStorage : window.localStorage);
    } catch {
      return null;
    }
  };
  const stored = (): SessionMarks | null => {
    const parsed = attempt((storage) => JSON.parse(storage.getItem(marksKey) ?? 'null') as Partial<SessionMarks> | null);
    if (!parsed) return null;
    return {
      resentIds: Array.isArray(parsed.resentIds) ? parsed.resentIds.filter((id) => typeof id === 'string') : [],
      hasEmail: parsed.hasEmail === true,
      verified: parsed.verified === true,
      siteSub: typeof parsed.siteSub === 'string' ? parsed.siteSub : null,
      lostSiteSub: typeof parsed.lostSiteSub === 'string' ? parsed.lostSiteSub : null,
      openedBlank: parsed.openedBlank === true,
      unknownIdentity: parsed.unknownIdentity === true,
      askedAt: typeof parsed.askedAt === 'number' ? parsed.askedAt : Infinity,
    };
  };
  return {
    tokenKey: key,
    marksKey,
    load: () => attempt((storage) => storage.getItem(key)) ?? memory,
    storedToken: () => attempt((storage) => storage.getItem(key)),
    uses: (area) => attempt((storage) => storage === area) === true,
    save: (token) => {
      memory = token;
      attempt((storage) => storage.setItem(key, token));
    },
    forget: () => {
      memory = null;
      marks = NO_MARKS;
      attempt((storage) => {
        storage.removeItem(key);
        storage.removeItem(marksKey);
      });
    },
    marks: () => stored() ?? marks,
    mark: (next) => {
      marks = { ...next, resentIds: next.resentIds.slice(-RESENT_KEPT) };
      attempt((storage) => storage.setItem(marksKey, JSON.stringify(marks)));
    },
  };
}
