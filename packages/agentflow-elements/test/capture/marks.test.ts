import { describe, expect, it } from 'vitest';
import {
  dragHandle,
  drawn,
  edit,
  handles,
  hitTest,
  moveBy,
  removeButton,
  resizeBy,
  settled,
  tooSmall,
  type Edit,
  type Editor,
  type Mark,
} from '../../src/capture/index.js';

const EMPTY: Editor = { marks: [], selected: null, past: [] };
const SIZE = { width: 1000, height: 500 };

const box = (id: number, x: number, y: number, w: number, h: number): Mark => ({ id, kind: 'box', x, y, w, h });
const arrow = (id: number, x: number, y: number, x2: number, y2: number): Mark => ({
  id,
  kind: 'arrow',
  x,
  y,
  x2,
  y2,
});
const after = (...changes: Edit[]) => changes.reduce(edit, EMPTY);
const px = (x: number, y: number) => ({ x: x / SIZE.width, y: y / SIZE.height });

function expectMark(actual: Mark, expected: Mark) {
  const round = (mark: Mark) =>
    Object.fromEntries(Object.entries(mark).map(([k, v]) => [k, typeof v === 'number' ? Number(v.toFixed(3)) : v]));
  expect(round(actual)).toEqual(expected);
}

describe('marks', () => {
  it('a box drawn from any corner is the same box', () => {
    const corners = [
      [{ x: 0.5, y: 0.7 }, { x: 0.3, y: 0.6 }],
      [{ x: 0.3, y: 0.6 }, { x: 0.5, y: 0.7 }],
      [{ x: 0.5, y: 0.6 }, { x: 0.3, y: 0.7 }],
      [{ x: 0.3, y: 0.7 }, { x: 0.5, y: 0.6 }],
    ];
    for (const [from, to] of corners) expectMark(drawn('box', 1, from, to), box(1, 0.3, 0.6, 0.2, 0.1));

    expectMark(drawn('box', 1, { x: 0.5, y: 0.7 }, { x: 1.4, y: -0.2 }), box(1, 0.5, 0, 0.5, 0.7));
    expectMark(drawn('arrow', 2, { x: 0.5, y: 0.7 }, { x: 0.3, y: 0.6 }), arrow(2, 0.5, 0.7, 0.3, 0.6));
  });

  it('a corner resizes against the opposite corner', () => {
    const wider = dragHandle(box(1, 0.3, 0.6, 0.2, 0.1), 2, { x: 0.6, y: 0.8 });
    expectMark(wider, box(1, 0.3, 0.6, 0.3, 0.2));
    expectMark(dragHandle(wider, 0, { x: 0.4, y: 0.65 }), box(1, 0.4, 0.65, 0.2, 0.15));
    expectMark(dragHandle(wider, 1, { x: 0.7, y: 0.5 }), box(1, 0.3, 0.5, 0.4, 0.3));
    expectMark(dragHandle(wider, 3, { x: 0.2, y: 1.5 }), box(1, 0.2, 0.6, 0.4, 0.4));

    expectMark(dragHandle(arrow(2, 0.1, 0.2, 0.3, 0.4), 0, { x: 0.5, y: 0.6 }), arrow(2, 0.5, 0.6, 0.3, 0.4));
    expectMark(dragHandle(arrow(2, 0.1, 0.2, 0.3, 0.4), 1, { x: 0.5, y: 0.6 }), arrow(2, 0.1, 0.2, 0.5, 0.6));
  });

  it('a corner dragged past the far side flips the box', () => {
    expectMark(dragHandle(box(1, 0.4, 0.65, 0.2, 0.15), 0, { x: 0.75, y: 0.65 }), box(1, 0.6, 0.65, 0.15, 0.15));
  });

  it('a box resized to nothing can still be seen and grabbed', () => {
    expectMark(settled(box(1, 0.4, 0.4, 0, 0), SIZE), box(1, 0.4, 0.4, 0.006, 0.012));
    expectMark(settled(box(1, 1, 1, 0, 0), SIZE), box(1, 0.994, 0.988, 0.006, 0.012));

    const large = box(1, 0.3, 0.6, 0.2, 0.1);
    expect(settled(large, SIZE)).toEqual(large);
    const pointer = arrow(2, 0.4, 0.4, 0.4, 0.4);
    expect(settled(pointer, SIZE)).toEqual(pointer);
  });

  it('the keyboard resizes a box without moving it', () => {
    let mark = box(1, 0.3, 0.4, 0.02, 0.2);
    for (let press = 0; press < 8; press++) mark = resizeBy(mark, -0.01, 0);
    expectMark(mark, box(1, 0.3, 0.4, 0.01, 0.2));
    expectMark(resizeBy(mark, 0.9, 0), box(1, 0.3, 0.4, 0.7, 0.2));
    expectMark(resizeBy(mark, 0, 0.9), box(1, 0.3, 0.4, 0.01, 0.6));
    expectMark(resizeBy(mark, 0, -0.9), box(1, 0.3, 0.4, 0.01, 0.01));

    const narrow = box(1, 0.3, 0.4, 0.006, 0.2);
    expectMark(resizeBy(narrow, 0, 0.01), box(1, 0.3, 0.4, 0.006, 0.21));
    expectMark(resizeBy(narrow, -0.01, 0), narrow);
    expectMark(resizeBy(narrow, 0.01, 0), box(1, 0.3, 0.4, 0.016, 0.2));
    const flat = box(1, 0.3, 0.4, 0.2, 0.006);
    expectMark(resizeBy(flat, 0.01, 0), box(1, 0.3, 0.4, 0.21, 0.006));
    expectMark(resizeBy(flat, 0, -0.01), flat);

    expectMark(resizeBy(arrow(2, 0.6, 0.3, 0.4, 0.5), 0.01, -0.01), arrow(2, 0.6, 0.3, 0.41, 0.49));
    expectMark(resizeBy(arrow(2, 0.6, 0.3, 0.4, 0.5), -0.9, 0.9), arrow(2, 0.6, 0.3, 0, 1));
  });

  it('moving stops at the edge and keeps the size', () => {
    const mark = box(1, 0.4, 0.65, 0.2, 0.15);
    expectMark(moveBy(mark, 0.9, 0), box(1, 0.8, 0.65, 0.2, 0.15));
    expectMark(moveBy(mark, -0.9, 0.9), box(1, 0, 0.85, 0.2, 0.15));
    expectMark(moveBy(mark, 0.1, -0.05), box(1, 0.5, 0.6, 0.2, 0.15));

    expectMark(moveBy(arrow(2, 0.6, 0.3, 0.4, 0.5), 0.9, -0.9), arrow(2, 1, 0, 0.8, 0.2));
    expectMark(moveBy(arrow(2, 0.6, 0.3, 0.4, 0.5), -0.9, 0.9), arrow(2, 0.2, 0.8, 0, 1));
  });

  it('undo steps back one change at a time', () => {
    const first = box(1, 0.1, 0.1, 0.2, 0.2);
    const moved = box(1, 0.5, 0.5, 0.2, 0.2);
    const removed = after({ type: 'add', mark: first }, { type: 'replace', mark: moved }, { type: 'remove', id: 1 });
    expect(removed).toMatchObject({ marks: [], selected: null });

    const one = edit(removed, { type: 'undo' });
    expect(one.marks).toEqual([moved]);
    const two = edit(one, { type: 'undo' });
    expect(two.marks).toEqual([first]);
    const three = edit(two, { type: 'undo' });
    expect(three.marks).toEqual([]);
    expect(edit(three, { type: 'undo' })).toEqual(three);

    const replaced = after(
      { type: 'add', mark: first },
      { type: 'add', mark: box(2, 0.6, 0.1, 0.2, 0.2) },
      { type: 'replace', mark: moved },
    );
    expect(replaced.selected).toBe(2);
    expect(edit(replaced, { type: 'undo' }).selected).toBeNull();

    expect(edit(removed, { type: 'reset' })).toEqual(EMPTY);
  });

  it('selecting is not a change to undo', () => {
    const added = after({ type: 'add', mark: box(1, 0.1, 0.1, 0.2, 0.2) });
    expect(added.selected).toBe(1);
    const cleared = edit(added, { type: 'select', id: null });
    expect(cleared.selected).toBeNull();
    expect(edit(cleared, { type: 'undo' }).marks).toEqual([]);
  });

  it('the topmost mark is the one touched', () => {
    const state = after(
      { type: 'add', mark: box(1, 0.1, 0.1, 0.4, 0.4) },
      { type: 'add', mark: box(2, 0.3, 0.3, 0.4, 0.4) },
      { type: 'add', mark: arrow(3, 0.1, 0.9, 0.9, 0.9) },
      { type: 'select', id: null },
    );
    expect(hitTest(state, { x: 0.4, y: 0.4 }, SIZE, false)).toEqual({ on: 'body', id: 2 });
    expect(hitTest(state, { x: 0.2, y: 0.2 }, SIZE, false)).toEqual({ on: 'body', id: 1 });
    expect(hitTest(state, px(500, 457), SIZE, false)).toEqual({ on: 'body', id: 3 });
    expect(hitTest(state, px(500, 459), SIZE, false)).toEqual({ on: 'nothing' });
    expect(hitTest(state, px(909, 450), SIZE, false)).toEqual({ on: 'nothing' });
  });

  it('a finger reaches a handle a mouse would miss', () => {
    const mark = box(1, 0.3, 0.4, 0.2, 0.2);
    const state = after({ type: 'add', mark });
    expect(handles(mark)[3]).toEqual({ x: 0.3, y: 0.4 + 0.2 });
    const beside = px(300 - 14, 300);
    expect(hitTest(state, beside, SIZE, true)).toEqual({ on: 'handle', id: 1, handle: 3 });
    expect(hitTest(state, beside, SIZE, false)).toEqual({ on: 'nothing' });
    expect(hitTest(state, px(300 - 8, 300), SIZE, false)).toEqual({ on: 'handle', id: 1, handle: 3 });

    const button = removeButton(mark, SIZE);
    expect(button.x * SIZE.width).toBeCloseTo(522);
    expect(button.y * SIZE.height).toBeCloseTo(188);
    const above = { x: button.x, y: button.y - 14 / SIZE.height };
    expect(hitTest(state, above, SIZE, true)).toEqual({ on: 'remove', id: 1 });
    expect(hitTest(state, above, SIZE, false)).toEqual({ on: 'nothing' });
    expect(hitTest(state, button, SIZE, false)).toEqual({ on: 'remove', id: 1 });

    const thin = after({ type: 'add', mark: box(1, 0.3, 0.4, 0.02, 0.2) });
    expect(hitTest(thin, px(308, 300), SIZE, true)).toEqual({ on: 'handle', id: 1, handle: 3 });
    expect(hitTest(thin, px(312, 300), SIZE, true)).toEqual({ on: 'handle', id: 1, handle: 2 });
    expect(hitTest(thin, px(329, 194), SIZE, true)).toEqual({ on: 'remove', id: 1 });

    const cornered = removeButton(box(1, 0.8, 0, 0.2, 0.2), SIZE);
    expect(cornered.x * SIZE.width).toBeCloseTo(978);
    expect(cornered.y * SIZE.height).toBeCloseTo(10);

    const unselected = edit(state, { type: 'select', id: null });
    expect(hitTest(unselected, button, SIZE, true)).toEqual({ on: 'nothing' });
    expect(hitTest(unselected, beside, SIZE, true)).toEqual({ on: 'nothing' });
  });

  it('a slip of the pointer is not a mark', () => {
    const small = (kind: Mark['kind'], dx: number, dy: number) =>
      tooSmall(drawn(kind, 1, px(100, 100), px(100 + dx, 100 + dy)), SIZE);
    expect(small('box', 4, 40)).toBe(true);
    expect(small('box', 40, 4)).toBe(true);
    expect(small('box', 5, 5)).toBe(false);
    expect(small('arrow', 7, 0)).toBe(true);
    expect(small('arrow', 8, 0)).toBe(false);
    expect(small('arrow', 0, -8)).toBe(false);
  });
});
