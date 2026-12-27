/** Every coordinate is a fraction of the picture, 0 to 1. */
export type Mark = {
    id: number;
    kind: 'box';
    x: number;
    y: number;
    w: number;
    h: number;
} | {
    id: number;
    kind: 'arrow';
    x: number;
    y: number;
    x2: number;
    y2: number;
};
export type Point = {
    x: number;
    y: number;
};
export type Hit = {
    on: 'nothing';
} | {
    on: 'remove' | 'body';
    id: number;
} | {
    on: 'handle';
    id: number;
    handle: number;
};
export interface Editor {
    marks: Mark[];
    selected: number | null;
    past: Mark[][];
}
export type Edit = {
    type: 'add';
    mark: Mark;
} | {
    type: 'replace';
    mark: Mark;
} | {
    type: 'remove';
    id: number;
} | {
    type: 'select';
    id: number | null;
} | {
    type: 'undo';
} | {
    type: 'reset';
};
/** The picture's size on screen, in CSS pixels, not the image's own size. */
export type Size = {
    width: number;
    height: number;
};
/** A mark under the pointer, from the press to the release. */
export interface Drag {
    /** The mark as it was when the drag started; null for one being drawn. */
    start: Mark | null;
    moves: (to: Point) => Mark;
    resizes: boolean;
    /** Null until the pointer has moved. */
    mark: Mark | null;
}
export declare const ZOOMS: number[];
export declare function edit(state: Editor, change: Edit): Editor;
export declare function hitTest(state: Editor, at: Point, size: Size, touch: boolean): Hit;
/** A box's corners from the top left, clockwise; an arrow's tail, then its head. */
export declare function handles(mark: Mark): Point[];
export declare function removeButton(mark: Mark, size: Size): Point;
export declare function dragHandle(mark: Mark, handle: number, to: Point): Mark;
export declare function moveBy(mark: Mark, dx: number, dy: number): Mark;
/** The top left corner stays; an arrow's head moves. */
export declare function resizeBy(mark: Mark, dx: number, dy: number): Mark;
/** After a resize: a box dragged to nothing stays large enough to see and grab. */
export declare function settled(mark: Mark, size: Size): Mark;
export declare function drawn(kind: Mark['kind'], id: number, from: Point, to: Point): Mark;
export declare function tooSmall(mark: Mark, size: Size): boolean;
export declare const nextId: ({ marks, past }: Editor) => number;
/** Bottom to top: the arrows lie over every box, as they do in the picture that is sent. */
export declare const stacked: (marks: Mark[]) => Mark[];
/** Where the keyboard puts a new mark. */
export declare const placed: (kind: Mark['kind'], id: number) => Mark;
/** What a press starts, or the mark whose remove button it is on. */
export declare function press(state: Editor, tool: Mark['kind'], at: Point, size: Size, touch: boolean): Drag | {
    remove: number;
};
/** However a drag ends, its mark stays as it was last drawn: what looked covered has to be covered. */
export declare function released({ start, mark, resizes }: Drag, size: Size): Edit[];
/**
 * What a key does to the marks, and the points to show for it, in turn; null for a key that is the browser's. After the
 * last mark, Tab is.
 */
export declare function pressKey(state: Editor, key: string, shift: boolean): {
    change: Edit | null;
    show: Point[][];
} | null;
/** The mark that an undo changes, brings back or takes away. */
export declare function undone({ marks, past }: Editor): Mark | undefined;
export declare function cursorAt(state: Editor, at: Point, size: Size): string;
/** Zooms with `resize`, about the selected mark, or else about the middle of what `frame` shows of the `whole` picture. */
export declare function zoomAbout(state: Editor, frame: HTMLElement, whole: HTMLElement, resize: () => void): void;
/** Scrolls `frame` as little as it takes to show all of these points of the `whole` picture, or the first where they do not fit. */
export declare function reveal(points: Point[], frame: HTMLElement, whole: HTMLElement): void;
//# sourceMappingURL=marks.d.ts.map