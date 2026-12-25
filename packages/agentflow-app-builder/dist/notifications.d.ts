export declare const MAX_LABEL_CHARS = 60;
export declare const MAX_TITLE_CHARS = 120;
export declare const MAX_BODY_CHARS = 500;
export declare const LANGUAGE_TAG: RegExp;
export declare const chars: (text: string) => number;
export declare function templateIsValid(text: string): boolean;
export declare function openDefect(page: string, hasUi: boolean): string | undefined;
export declare function checkLabel(value: unknown, pointer: string, min: number, max: number, template: boolean, where?: string): Set<string> | undefined;
export declare function notificationsOf(source: unknown, hasUi: boolean): Record<string, unknown>;
//# sourceMappingURL=notifications.d.ts.map