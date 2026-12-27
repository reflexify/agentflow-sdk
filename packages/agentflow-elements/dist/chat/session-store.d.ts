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
export declare const NO_MARKS: SessionMarks;
/**
 * The visitor's token in the site's `localStorage` (or `sessionStorage`), and in memory beside it: either storage
 * throws when the browser's settings block site data, for the site or for a frame another site embeds, and the
 * session then lasts for the page's life.
 */
export declare function sessionStore(publicKey: string, kind?: StorageKind): SessionStore;
//# sourceMappingURL=session-store.d.ts.map