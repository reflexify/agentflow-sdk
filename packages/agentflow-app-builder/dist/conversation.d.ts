import { type Connections, type EntitySource } from "./invariants.js";
export declare const CONVERSATION_CHANNEL_PLATFORM = "2028.02";
export declare const holdsConversationChannel: (file: EntitySource) => boolean;
export declare const appCreatesThreadRecords: (file: EntitySource) => boolean;
export declare function checkConversationChannel(file: EntitySource, sources: ReadonlyMap<string, EntitySource>, connections: Connections, where: string): void;
//# sourceMappingURL=conversation.d.ts.map