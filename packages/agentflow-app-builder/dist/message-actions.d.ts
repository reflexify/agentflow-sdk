import { type ObjectEntry } from "./core.js";
import { type EntitySource } from "./invariants.js";
export declare const MESSAGE_ACTIONS_PLATFORM = "2028.03";
export type Text = string | Record<string, string>;
export interface MessageActionsOptions {
    actions?: {
        action: string;
        label?: Text;
    }[];
    summary?: string[];
    subject?: Text;
    intro?: Text;
}
export declare const messageActions: (options?: MessageActionsOptions) => MessageActionsOptions;
export declare function holdsMessageActions(graph: unknown): boolean;
export declare function checkMessageActions(nodes: unknown, where: string): void;
export declare function checkMessageSummaries(objects: ObjectEntry[]): void;
export declare const holdsWorkMessageActions: (entity: unknown) => boolean;
export declare function checkWorkMessageActions(file: EntitySource, where: string): void;
//# sourceMappingURL=message-actions.d.ts.map