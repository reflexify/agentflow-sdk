export declare const MESSAGE_CHOICES_PLATFORM = "2028.03";
export type MessageChoice = {
    key?: string;
    label: string;
};
export declare function holdsMessageChoices(graph: unknown): boolean;
export declare function checkMessageChoices(where: string, base: string, id: string, step: {
    text?: unknown;
    draft?: unknown;
    choices?: unknown;
}): void;
//# sourceMappingURL=message-choices.d.ts.map