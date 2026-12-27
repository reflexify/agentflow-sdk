import type { Mark } from './marks.js';
export declare const MAX_SIDE = 2560;
export declare const MAX_BYTES: number;
export declare const ARROW_COLOUR = "#e5484d";
export declare function canCapture(): boolean;
/**
 * Null when the person refuses, or when no picture could be taken. Nothing may be awaited before the prompt is
 * asked for, or the browser no longer counts it as the person's click. Once `signal` aborts, the share is ended as
 * soon as there is one, and no picture comes of it.
 */
export declare function captureTab(signal?: AbortSignal): Promise<HTMLCanvasElement | null>;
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
/** The same arrow as an SVG path. */
export declare function arrowPath(mark: Extract<Mark, {
    kind: 'arrow';
}>, width: number, height: number): {
    line: number;
    d: string;
};
//# sourceMappingURL=picture.d.ts.map