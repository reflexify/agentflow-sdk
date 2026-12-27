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
type Size = {
    width: number;
    height: number;
};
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
export {};
//# sourceMappingURL=marks.d.ts.map