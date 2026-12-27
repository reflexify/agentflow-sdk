export declare function setAttributes(node: Element, attributes: Record<string, string | number>): void;
export declare function h<K extends keyof HTMLElementTagNameMap>(tag: K, attributes: Record<string, string>, ...children: Node[]): HTMLElementTagNameMap[K];
export declare function setText(node: Node, text: string): void;
export declare function svg<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string | number>, ...children: Node[]): SVGElementTagNameMap[K];
export declare const icon: (d: string) => SVGSVGElement;
export declare function adoptStyles(root: ShadowRoot, css: string): void;
//# sourceMappingURL=dom.d.ts.map