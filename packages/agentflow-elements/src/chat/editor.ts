import {
  ZOOMS,
  cursorAt,
  edit,
  handles,
  nextId,
  placed,
  press,
  pressKey,
  released,
  removeButton,
  reveal,
  stacked,
  undone,
  zoomAbout,
  type Drag,
  type Edit,
  type Editor,
  type Mark,
  type Point,
} from '../capture/marks.js';
import { ARROW_COLOUR, arrowPath, flatten } from '../capture/picture.js';
import { adoptStyles, h, icon, setText, svg } from './dom.js';
import { EDITOR_CSS } from './editor-styles.js';
import type { ChatKey } from './strings.js';

export interface Edited {
  picture: HTMLCanvasElement;
  marks: Mark[];
  /** The picture with its marks painted in: the only copy that may be sent. */
  covered: Blob;
}

export interface EditorOptions {
  picture: HTMLCanvasElement;
  marks: Mark[];
  t: (key: ChatKey) => string;
  /**
   * Given for a capture alone. Called in the click, with the editor out of the way until it answers; null keeps the
   * picture and its marks.
   */
  retake?: () => Promise<HTMLCanvasElement | null>;
  signal: AbortSignal;
  /** The connection's colour and one that reads on it; the window's own neutral when left out. */
  accent?: string;
  onAccent?: string;
  /** What language `t` answers in. */
  lang?: string;
}

const SELECTED = '#1d7fe0';
const ICON = {
  close: 'M18 6 6 18M6 6l12 12',
  box: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
  arrow: 'M13 5h6v6M19 5 5 19',
  hand: 'M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
  undo: 'M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  minus: 'M5 12h14',
  plus: 'M5 12h14M12 5v14',
  retake: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',
};
const KEYS = ['keydown', 'keypress', 'keyup'] as const;
const POINTERS = ['pointerdown', 'pointermove'] as const;
/**
 * What a site's focus trap refuses outside its own dialog, already on the way down: on `document`, so these end before
 * it, on `window`.
 */
const TRAPPED = ['mousedown', 'touchstart', 'click', 'focusin'] as const;
/** What else a site listens to for a press or a focus outside its own menu or dialog, which it would then close. */
const OUTSIDE = ['pointerdown', 'focusout'];

/** The rest of the Escape that closed the editor, held down or let go, would close the site's own dialog as well. */
function afterEscape(event: KeyboardEvent) {
  if (!event.isTrusted) return;
  const same = event.key === 'Escape' && (event.repeat || event.type === 'keyup');
  if (same) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  if (!same || event.type === 'keyup') for (const type of KEYS) window.removeEventListener(type, afterEscape, true);
}

function focused(): HTMLElement | null {
  let node = document.activeElement;
  while (node?.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
  return node instanceof HTMLElement ? node : null;
}

function drawn(mark: Mark, selected: boolean, width: number, height: number, pixel: number): SVGElement[] {
  if (mark.kind === 'arrow') {
    const { line, d } = arrowPath(mark, width, height);
    return [svg('path', { d, fill: 'none', stroke: ARROW_COLOUR, 'stroke-width': line, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })];
  }
  const line = (selected ? 2 : 1.5) * pixel;
  const [x, y, w, tall] = [mark.x * width, mark.y * height, mark.w * width, mark.h * height];
  return [
    svg('rect', { x, y, width: w, height: tall, fill: '#000' }),
    // Inside the edge: outside it, the outline would hide what is not covered.
    svg('rect', {
      x: x + line / 2,
      y: y + line / 2,
      width: Math.max(0, w - line),
      height: Math.max(0, tall - line),
      fill: 'none',
      stroke: selected ? SELECTED : '#8a8a8a',
      'stroke-width': line,
    }),
  ];
}

/** Safari before 15.4 has no `<dialog>`. */
export const canEdit = () => typeof HTMLDialogElement === 'function';

/**
 * Shows the picture over the whole page, for the visitor to cover what is private. Null when they leave, when `signal`
 * aborts and when the site takes the editor out of its page. The shadow root is closed, so the site's scripts and the
 * recorders it runs do not find the picture before it is covered. They can still aim events of their own at its host, or
 * at the page: every listener on `window` takes `isTrusted` ones alone, or a script could uncover the picture and add it.
 * Rejects when it cannot open, with nothing of it left in the page.
 */
export function openEditor(options: EditorOptions): Promise<Edited | null> {
  const { t, retake, signal } = options;
  if (signal.aborted) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    let { picture } = options;
    let editor: Editor = { marks: options.marks, selected: null, past: [] };
    let tool: Mark['kind'] = 'box';
    let zoom = 1;
    let moving = false;
    let drag: (Drag & { pointer: number }) | null = null;
    /** The mark drawn in place of its own while a drag holds it. */
    let held: Mark | null = null;
    /** A drag with the Move tool: the place it holds, in the whole picture. */
    let pan: { pointer: number; x: number; y: number } | null = null;
    let busy: 'making' | 'capturing' | null = null;
    let over = false;
    const before = focused();
    const presses = new Map<Element, (event: MouseEvent) => void>();
    /** The button under the press and its release; null when they were not on one and the same. */
    let aimed: Element | null | undefined;

    const button = (name: string, key: ChatKey, shape: string | null, worded: '' | 'word' | 'opt', run: (event: MouseEvent) => void) => {
      const node = h('button', { class: name, type: 'button', 'aria-label': t(key) });
      if (shape) node.append(icon(shape));
      if (worded) node.append(h('span', { class: worded }, document.createTextNode(t(key))));
      if (worded !== 'word') node.title = t(key);
      const pressed = (event: MouseEvent) => {
        // `aria-disabled`, since a button that turns `disabled` under the keyboard drops its focus.
        if (node.getAttribute('aria-disabled') !== 'true') run(event);
      };
      presses.set(node, pressed);
      // For a click made in the closed root itself, as a browser extension for the disabled may. The visitor's own ends
      // on `window`, and one that the site aims at the host does not come in here.
      node.addEventListener('click', pressed);
      return node;
    };
    const words = (tag: 'h2' | 'p', id: string, key: ChatKey) => h(tag, { id }, document.createTextNode(t(key)));

    const black = button('', 'blackOut', ICON.box, 'word', (event) => pickTool('box', event));
    const arrow = button('', 'arrow', ICON.arrow, 'word', (event) => pickTool('arrow', event));
    const move = button('', 'move', ICON.hand, 'opt', () => {
      if (drag) return;
      moving = true;
      paint();
    });
    const undo = button('', 'undo', ICON.undo, 'opt', () => {
      if (drag) return;
      const changed = undone(editor);
      change({ type: 'undo' });
      if (changed) show(handles(changed));
    });
    const zoomOut = button('', 'zoomOut', ICON.minus, '', () => zoomTo(-1));
    const zoomIn = button('', 'zoomIn', ICON.plus, '', () => zoomTo(1));
    const figure = h('output', {});
    const again = button('', 'retake', ICON.retake, 'word', () => void takeAgain());
    const add = button('add', 'addToMessage', null, 'word', () => void make());
    const marksNode = svg('svg', { 'aria-hidden': 'true' });
    const stage = h('div', { class: 'stage', tabindex: '0', role: 'application', 'aria-label': t('picture'), 'aria-describedby': 'hint' });
    const view = h('div', { class: 'view' }, stage);
    const frame = h('div', { class: 'frame' }, view);
    const problem = h('p', { role: 'alert' });
    const tools = h('div', { class: 'tools' }, black, arrow, move, undo, h('div', { class: 'zoom' }, zoomOut, figure, zoomIn));
    const about = h('div', { class: 'about' }, words('p', 'hint', 'coverHint'));
    if (retake) {
      tools.append(again);
      about.append(words('p', 'also', 'alsoSent'));
    }
    about.append(problem);
    const card = h(
      'div',
      { class: 'card' },
      words('h2', 'title', 'coverTitle'),
      button('x', 'closePanel', ICON.close, '', () => finish(null)),
      tools,
      frame,
      h('div', { class: 'foot' }, about, h('div', { class: 'bar' }, button('cancel', 'cancel', null, 'word', () => finish(null)), add)),
    );
    const dialog = h('dialog', { 'aria-labelledby': 'title' }, card);
    if (options.lang) dialog.lang = options.lang;
    dialog.style.setProperty('--afc-accent', options.accent ?? '#374151');
    dialog.style.setProperty('--afc-on-accent', options.onAccent ?? '#ffffff');
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'closed' });
    adoptStyles(root, EDITOR_CSS);
    root.append(dialog);

    const close = () => {
      over = true;
      removed.disconnect();
      resized.disconnect();
      signal.removeEventListener('abort', leave);
      for (const type of KEYS) window.removeEventListener(type, onKey, true);
      for (const type of POINTERS) window.removeEventListener(type, endIfReleased, true);
      for (const type of TRAPPED) window.removeEventListener(type, onTrapped, true);
      picture.remove();
      if (dialog.open) dialog.close();
      host.remove();
      before?.focus({ preventScroll: true });
    };
    const finish = (answer: Edited | null) => {
      if (over) return;
      close();
      resolve(answer);
    };
    const leave = () => finish(null);

    const change = (...changes: Edit[]) => {
      editor = changes.reduce(edit, editor);
      paint();
    };
    const show = (points: Point[]) => reveal(points, view, stage);

    const showPicture = () => {
      stage.replaceChildren(picture, marksNode);
      marksNode.setAttribute('viewBox', `0 0 ${picture.width} ${picture.height}`);
      frame.style.setProperty('--ratio', String(picture.width / picture.height));
    };

    const paintMarks = () => {
      const { width, height } = picture;
      const shown = stage.clientWidth || width;
      // Drawn in the picture's own pixels, so a mark covers here what it covers in the picture that is sent.
      const pixel = width / shown;
      const marks = stacked(held ? [...editor.marks.filter(({ id }) => id !== held!.id), held] : editor.marks);
      const selected = held ?? marks.find(({ id }) => id === editor.selected);
      const nodes = marks.flatMap((mark) => drawn(mark, mark.id === selected?.id, width, height, pixel));
      // The Move tool would not answer to a handle.
      if (selected && !moving) {
        for (const { x, y } of handles(selected)) {
          nodes.push(svg('circle', { cx: x * width, cy: y * height, r: 4.5 * pixel, fill: '#fff', stroke: SELECTED, 'stroke-width': 2 * pixel }));
        }
        const remove = removeButton(selected, { width: shown, height: height / pixel });
        nodes.push(
          svg(
            'g',
            { transform: `translate(${remove.x * width} ${remove.y * height}) scale(${pixel})`, stroke: '#fff' },
            svg('circle', { r: 8, fill: '#1f1f23', 'stroke-width': 1.5 }),
            svg('path', { d: 'M-3-3L3 3M3-3L-3 3', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
          ),
        );
      }
      marksNode.replaceChildren(...nodes);
    };

    const paint = () => {
      const locked = busy !== null;
      const disable = (node: Element, disabled: boolean) => node.setAttribute('aria-disabled', String(locked || disabled));
      black.setAttribute('aria-pressed', String(!moving && tool === 'box'));
      arrow.setAttribute('aria-pressed', String(!moving && tool === 'arrow'));
      move.setAttribute('aria-pressed', String(moving));
      move.hidden = zoom === 1;
      for (const node of [black, arrow, move, again]) disable(node, false);
      disable(undo, editor.past.length === 0);
      disable(zoomOut, zoom === ZOOMS[0]);
      disable(zoomIn, zoom === ZOOMS.at(-1));
      disable(add, drag !== null);
      card.setAttribute('aria-busy', String(locked));
      setText(figure, `${zoom * 100}%`);
      dialog.hidden = busy === 'capturing';
      view.toggleAttribute('data-zoomed', zoom > 1);
      stage.toggleAttribute('data-moving', moving);
      stage.style.width = `${zoom * 100}%`;
      frame.style.setProperty('--zoom', String(zoom));
      paintMarks();
    };

    const pickTool = (kind: Mark['kind'], event: MouseEvent) => {
      if (drag) return;
      tool = kind;
      moving = false;
      // A click with no `detail` is the keyboard's.
      if (event.detail !== 0) return paint();
      const mark = placed(kind, nextId(editor));
      change({ type: 'add', mark });
      stage.focus({ preventScroll: true });
      show(handles(mark));
    };

    const zoomTo = (by: 1 | -1) => {
      if (drag) return;
      zoomAbout(editor, view, stage, () => {
        zoom = ZOOMS[ZOOMS.indexOf(zoom) + by]!;
        if (zoom === 1) moving = false;
        paint();
      });
    };

    const endDrag = () => {
      if (!drag) return;
      const ended = drag;
      drag = held = null;
      change(...released(ended, stage.getBoundingClientRect()));
    };

    const takeAgain = async () => {
      endDrag();
      busy = 'capturing';
      paint();
      // Nothing may be awaited before this, or the browser no longer counts it as the visitor's click.
      let next: HTMLCanvasElement | null = null;
      try {
        next = await retake!();
      } catch {
        // The picture and its marks stay.
      }
      if (over) return;
      busy = null;
      if (next) {
        picture = next;
        editor = { marks: [], selected: null, past: [] };
        tool = 'box';
        zoom = 1;
        moving = false;
        showPicture();
      }
      paint();
      again.focus({ preventScroll: true });
    };

    const make = async () => {
      const { marks } = editor;
      busy = 'making';
      setText(problem, '');
      paint();
      const covered = await flatten(picture, marks).catch(() => null);
      if (over) return;
      if (covered) return finish({ picture, marks, covered });
      busy = null;
      setText(problem, t('pictureNotAdded'));
      paint();
    };

    const locate = (event: PointerEvent) => {
      const size = stage.getBoundingClientRect();
      return { size, at: { x: (event.clientX - size.left) / size.width, y: (event.clientY - size.top) / size.height } };
    };

    stage.addEventListener('pointerdown', (event) => {
      // On a Mac, Ctrl with a press opens the menu.
      if (busy || drag || event.button !== 0 || event.ctrlKey) return;
      stage.focus({ preventScroll: true });
      const touch = event.pointerType === 'touch';
      if (moving) {
        // A finger scrolls by itself.
        if (touch) return;
        stage.setPointerCapture(event.pointerId);
        pan = { pointer: event.pointerId, x: event.clientX + view.scrollLeft, y: event.clientY + view.scrollTop };
        stage.style.cursor = 'grabbing';
        return;
      }
      const { at, size } = locate(event);
      const pressed = press(editor, tool, at, size, touch);
      if ('remove' in pressed) return change({ type: 'remove', id: pressed.remove });
      stage.setPointerCapture(event.pointerId);
      drag = { ...pressed, pointer: event.pointerId };
      if (!pressed.resizes) held = pressed.start;
      paint();
    });

    stage.addEventListener('pointermove', (event) => {
      if (drag) {
        if (drag.pointer !== event.pointerId) return;
        held = drag.mark = drag.moves(locate(event).at);
        return paintMarks();
      }
      if (!moving) {
        const { at, size } = locate(event);
        stage.style.cursor = busy ? 'default' : cursorAt(editor, at, size);
        return;
      }
      if (event.buttons === 0) pan = null;
      stage.style.cursor = pan ? 'grabbing' : 'grab';
      if (pan?.pointer === event.pointerId) view.scrollTo(pan.x - event.clientX, pan.y - event.clientY);
    });

    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      stage.addEventListener(type, (event) => {
        if (pan?.pointer === event.pointerId) pan = null;
        if (drag?.pointer === event.pointerId) endDrag();
      });
    }

    // The browser can keep a release to itself, as when a menu opens on the press, and then nothing says that the drag
    // is over. The next event that shows it ends it, before that event goes on to press a button or start another mark.
    const endIfReleased = (event: PointerEvent | KeyboardEvent) => {
      if (!drag || !event.isTrusted) return;
      const isOver = 'pointerId' in event && event.pointerId === drag.pointer && (event.type === 'pointerdown' || event.buttons === 0);
      if (isOver || !stage.hasPointerCapture(drag.pointer)) endDrag();
    };

    const onKey = (event: KeyboardEvent) => {
      const { target, key, shiftKey } = event;
      // Anything else that has the focus is in a dialog the site has opened over this one.
      if (target !== host && target !== document.body && target !== document.documentElement) return;
      if (!event.isTrusted) return;
      event.stopImmediatePropagation();
      if (event.type !== 'keydown') return;
      endIfReleased(event);
      if (key === 'Escape') {
        event.preventDefault();
        if (busy !== 'capturing') {
          leave();
          for (const type of KEYS) window.addEventListener(type, afterEscape, true);
        }
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Move hides what shows which mark is selected, so its keys scroll the picture and change none.
      const pressed = root.activeElement === stage && !busy && !moving && !drag ? pressKey(editor, key, shiftKey) : null;
      if (pressed) {
        event.preventDefault();
        if (pressed.change) change(pressed.change);
        pressed.show.forEach(show);
      } else if (key === 'Tab') {
        event.preventDefault();
        // Every Tab is moved here, since Safari's own skips buttons.
        const controls = [...card.querySelectorAll<HTMLElement>('button, .stage')].filter((node) => !node.hidden);
        const at = controls.indexOf(root.activeElement as HTMLElement);
        const next = at < 0 && shiftKey ? -1 : at + (shiftKey ? -1 : 1);
        controls.at(next % controls.length)?.focus();
      }
    };

    const buttonOf = (target: EventTarget | null) => (target instanceof Element ? target.closest('button') : null);
    dialog.addEventListener('pointerdown', (event) => (aimed = buttonOf(event.target)));
    dialog.addEventListener('pointerup', (event) => {
      if (buttonOf(event.target) !== aimed) aimed = null;
    });

    /** `window` is not told what in the closed root was clicked. */
    const clicked = (event: MouseEvent) => {
      const pressed = aimed;
      aimed = undefined;
      if (event.detail !== 0 && pressed !== undefined) return pressed;
      // The keyboard's, for the button that has the focus, or a screen reader's, which may be for another.
      const { clientX: x, clientY: y } = event;
      if (x === 0 && y === 0) return root.activeElement;
      return buttonOf(root.elementFromPoint(x, y));
    };

    const onTrapped = (event: Event) => {
      if (event.target !== host || !event.isTrusted) return;
      event.stopImmediatePropagation();
      // A second mouse button has no `pointerdown`, so the button that was aimed at is not the one it is on.
      if (event.type === 'mousedown' && (event as MouseEvent).buttons > 1) aimed = null;
      if (event.type !== 'click') return;
      const node = clicked(event as MouseEvent);
      if (node) presses.get(node)?.(event as MouseEvent);
    };

    for (const type of [...TRAPPED, ...OUTSIDE]) host.addEventListener(type, (event) => event.stopPropagation());
    // Where nothing here can scroll, the wheel would scroll the page behind.
    dialog.addEventListener(
      'wheel',
      (event) => {
        // A pinch, or Ctrl with the wheel, enlarges the page.
        if (event.ctrlKey) return;
        const scrolls = [card, view].some((node) => node.contains(event.target as Node) && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth));
        if (!scrolls) event.preventDefault();
      },
      { passive: false },
    );
    // A phone's Back.
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      if (busy !== 'capturing') leave();
    });
    dialog.addEventListener('close', leave);
    const resized = new ResizeObserver(paintMarks);
    const removed = new MutationObserver((records) => {
      if (records.some(({ removedNodes }) => [...removedNodes].some((node) => node.contains(host)))) leave();
    });

    try {
      for (const type of KEYS) window.addEventListener(type, onKey, true);
      for (const type of POINTERS) window.addEventListener(type, endIfReleased, true);
      for (const type of TRAPPED) window.addEventListener(type, onTrapped, true);
      signal.addEventListener('abort', leave);
      document.body.append(host);
      for (const node of [document, document.documentElement, document.body]) removed.observe(node, { childList: true });
      showPicture();
      dialog.showModal();
      paint();
      resized.observe(stage);
      black.focus({ preventScroll: true });
    } catch (error) {
      close();
      reject(error);
    }
  });
}
