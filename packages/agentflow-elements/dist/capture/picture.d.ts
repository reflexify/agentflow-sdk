import type { Mark } from './marks.js';
export declare const MAX_SIDE = 2560;
export declare const MAX_BYTES: number;
export declare const ARROW_COLOUR = "#e5484d";
export declare function canCapture(): boolean;
/**
 * Null when the person refuses, or when no picture could be taken. Nothing may be awaited before the prompt is
 * asked for, or the browser no longer counts it as the person's click.
 */
export declare function captureTab(): Promise<HTMLCanvasElement | null>;
/** Null when the browser cannot read the file. Always a new canvas: a photo's file can hold where it was taken. */
export declare function readPicture(file: Blob): Promise<HTMLCanvasElement | null>;
/**
 * A file's picture alone, upright and at most `MAX_BYTES`, with nothing else the file held. In the file's own format
 * where this browser writes it. Null when the browser cannot read it.
 */
export declare function redraw(file: Blob): Promise<{
    blob: Blob;
    extension: 'png' | 'jpg' | 'webp';
} | null>;
/** Every pixel the box touches, however little of it. */
export declare function pixelBox(mark: Extract<Mark, {
    kind: 'box';
}>, width: number, height: number): {
    x: number;
    y: number;
    w: number;
    h: number;
};
/** A PNG, or a JPEG that fits when the PNG is over `MAX_BYTES`. */
export declare function flatten(picture: HTMLCanvasElement, marks: Mark[]): Promise<Blob>;
/** An arrow in the pixels of a picture this size: drawn on screen as it is painted into the one that is sent. */
export declare function arrowShape(mark: Extract<Mark, {
    kind: 'arrow';
}>, width: number, height: number): {
    line: number;
    tail: {
        x: number;
        y: number;
    };
    tip: {
        x: number;
        y: number;
    };
    barbs: {
        x: number;
        y: number;
    }[];
};
//# sourceMappingURL=picture.d.ts.map