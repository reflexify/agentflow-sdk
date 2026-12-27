import { h, icon } from './dom.js';

/** The menu a button opens. Its words are set as it is drawn: `label`. */
export class Menu {
  readonly node = h('div', { part: 'menu', role: 'menu', hidden: '' });
  readonly #button: HTMLElement;
  readonly #items: HTMLElement[];

  constructor(button: HTMLElement, choices: { shape: string; run: () => void }[]) {
    this.#button = button;
    this.#items = choices.map(({ shape, run }) => {
      const item = h('button', { type: 'button', role: 'menuitem', tabindex: '-1' }, icon(shape), h('span', {}));
      item.addEventListener('click', () => {
        this.close(true);
        run();
      });
      return item;
    });
    this.node.append(...this.#items);
    this.node.addEventListener('keydown', (event) => this.#keydown(event));
  }

  label(name: string, words: string[]): void {
    this.node.setAttribute('aria-label', name);
    this.#items.forEach((item, i) => (item.lastChild!.textContent = words[i]!));
  }

  toggle(): void {
    if (!this.node.hidden) return this.close(true);
    this.node.hidden = false;
    this.#button.setAttribute('aria-expanded', 'true');
    window.addEventListener('pointerdown', this.#outside, true);
    this.#items[0]!.focus();
  }

  close(refocus = false): void {
    if (this.node.hidden) return;
    window.removeEventListener('pointerdown', this.#outside, true);
    // First, or hiding the item that has the focus drops it.
    if (refocus) this.#button.focus();
    this.node.hidden = true;
    this.#button.setAttribute('aria-expanded', 'false');
  }

  #outside = (event: Event) => {
    if (![this.node, this.#button].some((node) => event.composedPath().includes(node))) this.close();
  };

  #keydown(event: KeyboardEvent): void {
    // The panel moves the focus on from the button.
    if (event.key === 'Tab') return this.close(true);
    const last = this.#items.length - 1;
    const at = this.#items.indexOf(event.target as HTMLElement);
    const to = { ArrowDown: at === last ? 0 : at + 1, ArrowUp: at <= 0 ? last : at - 1, Home: 0, End: last }[event.key];
    if (to === undefined && event.key !== 'Escape') return;
    event.preventDefault();
    // Escape would close the window as well.
    event.stopPropagation();
    if (to === undefined) this.close(true);
    else this.#items[to]!.focus();
  }
}
