/** The menu a button opens. Its words are set as it is drawn: `label`. */
export declare class Menu {
    #private;
    readonly node: HTMLDivElement;
    constructor(button: HTMLElement, choices: {
        shape: string;
        run: () => void;
    }[]);
    label(name: string, words: string[]): void;
    toggle(): void;
    close(refocus?: boolean): void;
}
//# sourceMappingURL=menu.d.ts.map