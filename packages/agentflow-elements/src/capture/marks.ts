/** Every coordinate is a fraction of the picture, 0 to 1. */
export type Mark =
  | { id: number; kind: 'box'; x: number; y: number; w: number; h: number }
  | { id: number; kind: 'arrow'; x: number; y: number; x2: number; y2: number };
export type Point = { x: number; y: number };
export type Hit =
  | { on: 'nothing' }
  | { on: 'remove' | 'body'; id: number }
  | { on: 'handle'; id: number; handle: number };

export interface Editor {
  marks: Mark[];
  selected: number | null;
  past: Mark[][];
}

export type Edit =
  | { type: 'add'; mark: Mark }
  | { type: 'replace'; mark: Mark }
  | { type: 'remove'; id: number }
  | { type: 'select'; id: number | null }
  | { type: 'undo' }
  | { type: 'reset' };

/** The picture's size on screen, in CSS pixels, not the image's own size. */
export type Size = { width: number; height: number };

/** A mark under the pointer, from the press to the release. */
export interface Drag {
  /** The mark as it was when the drag started; null for one being drawn. */
  start: Mark | null;
  moves: (to: Point) => Mark;
  resizes: boolean;
  /** Null until the pointer has moved. */
  mark: Mark | null;
}

export const ZOOMS = [1, 1.5, 2, 3, 4];
/** Room round a mark that is scrolled into view, for its handles and its remove button. */
const MARGIN = 36;
const KEY_STEP = 0.01;
const ARROW_KEYS: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

const HANDLE_REACH = { mouse: 9, touch: 20 };
const REMOVE_REACH = { mouse: 10, touch: 16 };
const ARROW_REACH = 8;
const SMALLEST_BOX = 5;
const SMALLEST_ARROW = 8;
const SMALLEST_SETTLED = 6;
const SMALLEST_BY_KEY = 0.01;
/** Fractions turned back into pixels can fall a hair short of the whole pixels they came from. */
const ROUNDING = 1e-6;

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
const distance = (a: Point, b: Point, size: Size) => Math.hypot((a.x - b.x) * size.width, (a.y - b.y) * size.height);

export function edit(state: Editor, change: Edit): Editor {
  const past = [...state.past, state.marks];
  switch (change.type) {
    case 'add':
      return { marks: [...state.marks, change.mark], selected: change.mark.id, past };
    case 'replace':
      return { ...state, marks: state.marks.map((mark) => (mark.id === change.mark.id ? change.mark : mark)), past };
    case 'remove':
      return {
        marks: state.marks.filter((mark) => mark.id !== change.id),
        selected: state.selected === change.id ? null : state.selected,
        past,
      };
    case 'select':
      return { ...state, selected: change.id };
    case 'undo': {
      const marks = state.past.at(-1);
      return marks ? { marks, selected: null, past: state.past.slice(0, -1) } : state;
    }
    case 'reset':
      return { marks: [], selected: null, past: [] };
  }
}

export function hitTest(state: Editor, at: Point, size: Size, touch: boolean): Hit {
  const pointer = touch ? 'touch' : 'mouse';
  const selected = state.marks.find((mark) => mark.id === state.selected);
  if (selected) {
    if (distance(at, removeButton(selected, size), size) <= REMOVE_REACH[pointer]) {
      return { on: 'remove', id: selected.id };
    }
    const away = handles(selected).map((handle) => distance(at, handle, size));
    const nearest = Math.min(...away);
    if (nearest <= HANDLE_REACH[pointer]) return { on: 'handle', id: selected.id, handle: away.indexOf(nearest) };
  }
  const touched = [...state.marks].reverse().find((mark) => onBody(mark, at, size));
  return touched ? { on: 'body', id: touched.id } : { on: 'nothing' };
}

function onBody(mark: Mark, at: Point, size: Size): boolean {
  if (mark.kind === 'box') {
    return at.x >= mark.x && at.x <= mark.x + mark.w && at.y >= mark.y && at.y <= mark.y + mark.h;
  }
  const vx = (mark.x2 - mark.x) * size.width;
  const vy = (mark.y2 - mark.y) * size.height;
  const wx = (at.x - mark.x) * size.width;
  const wy = (at.y - mark.y) * size.height;
  const along = clamp((vx * wx + vy * wy) / (vx * vx + vy * vy || 1));
  return Math.hypot(wx - along * vx, wy - along * vy) <= ARROW_REACH;
}

/** A box's corners from the top left, clockwise; an arrow's tail, then its head. */
export function handles(mark: Mark): Point[] {
  if (mark.kind === 'arrow') {
    return [
      { x: mark.x, y: mark.y },
      { x: mark.x2, y: mark.y2 },
    ];
  }
  const right = mark.x + mark.w;
  const bottom = mark.y + mark.h;
  return [
    { x: mark.x, y: mark.y },
    { x: right, y: mark.y },
    { x: right, y: bottom },
    { x: mark.x, y: bottom },
  ];
}

export function removeButton(mark: Mark, size: Size): Point {
  const { x, y } = handles(mark)[1];
  const aside = 22 / size.width;
  return {
    x: x + aside > 0.99 ? x - aside : x + aside,
    y: clamp(y - 12 / size.height, 10 / size.height),
  };
}

export function dragHandle(mark: Mark, handle: number, to: Point): Mark {
  if (mark.kind === 'box') return drawn('box', mark.id, handles(mark)[(handle + 2) % 4], to);
  const x = clamp(to.x);
  const y = clamp(to.y);
  return handle === 0 ? { ...mark, x, y } : { ...mark, x2: x, y2: y };
}

export function moveBy(mark: Mark, dx: number, dy: number): Mark {
  if (mark.kind === 'box') {
    return { ...mark, x: clamp(mark.x + dx, 0, 1 - mark.w), y: clamp(mark.y + dy, 0, 1 - mark.h) };
  }
  const right = clamp(dx, -Math.min(mark.x, mark.x2), 1 - Math.max(mark.x, mark.x2));
  const down = clamp(dy, -Math.min(mark.y, mark.y2), 1 - Math.max(mark.y, mark.y2));
  return { ...mark, x: mark.x + right, y: mark.y + down, x2: mark.x2 + right, y2: mark.y2 + down };
}

/** The top left corner stays; an arrow's head moves. */
export function resizeBy(mark: Mark, dx: number, dy: number): Mark {
  if (mark.kind === 'arrow') return { ...mark, x2: clamp(mark.x2 + dx), y2: clamp(mark.y2 + dy) };
  return {
    ...mark,
    w: clamp(mark.w + dx, Math.min(mark.w, SMALLEST_BY_KEY), 1 - mark.x),
    h: clamp(mark.h + dy, Math.min(mark.h, SMALLEST_BY_KEY), 1 - mark.y),
  };
}

/** After a resize: a box dragged to nothing stays large enough to see and grab. */
export function settled(mark: Mark, size: Size): Mark {
  if (mark.kind === 'arrow') return mark;
  const w = Math.max(mark.w, SMALLEST_SETTLED / size.width);
  const h = Math.max(mark.h, SMALLEST_SETTLED / size.height);
  return moveBy({ ...mark, w, h }, 0, 0);
}

export function drawn(kind: Mark['kind'], id: number, from: Point, to: Point): Mark {
  const a = { x: clamp(from.x), y: clamp(from.y) };
  const b = { x: clamp(to.x), y: clamp(to.y) };
  if (kind === 'arrow') return { id, kind, x: a.x, y: a.y, x2: b.x, y2: b.y };
  return {
    id,
    kind,
    x: Math.min(a.x, b.x),
    y: Math.min(a.y, b.y),
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
  };
}

export function tooSmall(mark: Mark, size: Size): boolean {
  if (mark.kind === 'box') {
    return Math.min(mark.w * size.width, mark.h * size.height) < SMALLEST_BOX - ROUNDING;
  }
  return distance(mark, { x: mark.x2, y: mark.y2 }, size) < SMALLEST_ARROW - ROUNDING;
}

export const nextId = ({ marks, past }: Editor) => 1 + Math.max(0, ...[...past, marks].flat().map((mark) => mark.id));

/** Bottom to top: the arrows lie over every box, as they do in the picture that is sent. */
export const stacked = (marks: Mark[]) => [
  ...marks.filter(({ kind }) => kind === 'box'),
  ...marks.filter(({ kind }) => kind === 'arrow'),
];

/** A box's bottom right corner, or an arrow's head: what a resize from the keyboard moves. */
const farEnd = (mark: Mark) => handles(mark)[mark.kind === 'box' ? 2 : 1]!;

function middle(mark: Mark): Point {
  const [from, to] = [handles(mark)[0]!, farEnd(mark)];
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
}

const same = (a: Mark, b: Mark) => JSON.stringify(a) === JSON.stringify(b);

/** Where the keyboard puts a new mark. */
export const placed = (kind: Mark['kind'], id: number): Mark =>
  kind === 'box' ? { id, kind, x: 0.4, y: 0.46, w: 0.2, h: 0.08 } : { id, kind, x: 0.6, y: 0.6, x2: 0.5, y2: 0.5 };

/** What a press starts, or the mark whose remove button it is on. */
export function press(state: Editor, tool: Mark['kind'], at: Point, size: Size, touch: boolean): Drag | { remove: number } {
  const hit = hitTest({ ...state, marks: stacked(state.marks) }, at, size, touch);
  if (hit.on === 'remove') return { remove: hit.id };
  const start = hit.on === 'nothing' ? undefined : state.marks.find(({ id }) => id === hit.id);
  if (!start) {
    const id = nextId(state);
    return { start: null, moves: (to) => drawn(tool, id, at, to), resizes: true, mark: null };
  }
  if (hit.on === 'handle') return { start, moves: (to) => dragHandle(start, hit.handle, to), resizes: true, mark: null };
  return { start, moves: (to) => moveBy(start, to.x - at.x, to.y - at.y), resizes: false, mark: null };
}

/** However a drag ends, its mark stays as it was last drawn: what looked covered has to be covered. */
export function released({ start, mark, resizes }: Drag, size: Size): Edit[] {
  if (!start) return [!mark || tooSmall(mark, size) ? { type: 'select', id: null } : { type: 'add', mark: settled(mark, size) }];
  const end = mark && resizes ? settled(mark, size) : mark;
  const select: Edit = { type: 'select', id: start.id };
  return end && !same(start, end) ? [select, { type: 'replace', mark: end }] : [select];
}

/**
 * What a key does to the marks, and the points to show for it, in turn; null for a key that is the browser's. After the
 * last mark, Tab is.
 */
export function pressKey(state: Editor, key: string, shift: boolean): { change: Edit | null; show: Point[][] } | null {
  const index = state.marks.findIndex((mark) => mark.id === state.selected);
  if (key === 'Tab') {
    const next = state.marks[index + (shift ? -1 : 1)];
    return next ? { change: { type: 'select', id: next.id }, show: [handles(next)] } : null;
  }
  const selected = state.marks[index];
  if (!selected) return null;
  if (key === 'Delete' || key === 'Backspace') return { change: { type: 'remove', id: selected.id }, show: [handles(selected)] };
  const step = ARROW_KEYS[key];
  if (!step) return null;
  const mark = (shift ? resizeBy : moveBy)(selected, ...step);
  return {
    change: same(selected, mark) ? null : { type: 'replace', mark },
    // Its far end last, for a mark too large to be shown whole.
    show: shift ? [handles(mark), [farEnd(mark)]] : [handles(mark)],
  };
}

/** The mark that an undo changes, brings back or takes away. */
export function undone({ marks, past }: Editor): Mark | undefined {
  const before = past.at(-1) ?? marks;
  const missing = (from: Mark[], other: Mark[]) => from.find((mark) => !other.some((one) => same(mark, one)));
  return missing(before, marks) ?? missing(marks, before);
}

export function cursorAt(state: Editor, at: Point, size: Size): string {
  const hit = hitTest({ ...state, marks: stacked(state.marks) }, at, size, false);
  if (hit.on === 'nothing') return '';
  if (hit.on !== 'handle') return hit.on === 'remove' ? 'pointer' : 'move';
  const isBox = state.marks.find(({ id }) => id === hit.id)?.kind === 'box';
  if (!isBox) return 'grab';
  return hit.handle % 2 ? 'nesw-resize' : 'nwse-resize';
}

/** Zooms with `resize`, about the selected mark, or else about the middle of what `frame` shows of the `whole` picture. */
export function zoomAbout(state: Editor, frame: HTMLElement, whole: HTMLElement, resize: () => void): void {
  const selected = state.marks.find(({ id }) => id === state.selected);
  const centre = selected
    ? middle(selected)
    : {
        x: (frame.scrollLeft + frame.clientWidth / 2) / whole.offsetWidth,
        y: (frame.scrollTop + frame.clientHeight / 2) / whole.offsetHeight,
      };
  resize();
  frame.scrollLeft = centre.x * whole.offsetWidth - frame.clientWidth / 2;
  frame.scrollTop = centre.y * whole.offsetHeight - frame.clientHeight / 2;
}

/** Scrolls `frame` as little as it takes to show all of these points of the `whole` picture, or the first where they do not fit. */
export function reveal(points: Point[], frame: HTMLElement, whole: HTMLElement): void {
  const scrolled = (now: number, shown: number, places: number[]) => {
    const from = Math.min(...places) - MARGIN;
    const to = Math.max(...places) + MARGIN;
    return from < now || to - from > shown ? from : Math.max(now, to - shown);
  };
  const { offsetWidth: width, offsetHeight: height } = whole;
  frame.scrollLeft = scrolled(
    frame.scrollLeft,
    frame.clientWidth,
    points.map(({ x }) => x * width),
  );
  frame.scrollTop = scrolled(
    frame.scrollTop,
    frame.clientHeight,
    points.map(({ y }) => y * height),
  );
}
