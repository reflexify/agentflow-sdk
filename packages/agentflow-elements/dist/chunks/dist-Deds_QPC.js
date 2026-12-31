import { Ft as x, dt, ot as s, wt as z, xt as i, yt as a } from "./version-DACXlq0M.js";
import { B as o, C, F, G, H as u, I, J, K, L, M, R, V, W, X as ee, Y as y, at as e, b, d, g, h, l, o as E, p, pt as te, q, s as t, ut, vt as ie, z as ae } from "./use-locale-context-DAVljmS8.js";
import { d as k, n as A, r as oe } from "./set-CS9mOGKh.js";
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/controller.mjs
var j = /* @__PURE__ */ new Set([
	"menu",
	"listbox",
	"dialog",
	"grid",
	"tree",
	"region",
	"application"
]), se = (e) => j.has(e), ce = (e) => e.getAttribute("aria-controls")?.split(" ") || [];
function le(e, t) {
	let n = /* @__PURE__ */ new Set(), r = o(e), i = (e) => {
		let a = e.querySelectorAll("[aria-controls]");
		for (let e of a) {
			if (e.getAttribute("aria-expanded") !== "true") continue;
			let a = ce(e);
			for (let e of a) {
				if (!e || n.has(e)) continue;
				n.add(e);
				let a = r.getElementById(e);
				if (a) {
					let e = a.getAttribute("role"), n = a.getAttribute("aria-modal") === "true";
					if (e && se(e) && !n && (a === t || a.contains(t) || i(a))) return !0;
				}
			}
		}
		return !1;
	};
	return i(e);
}
function ue(e, t) {
	let n = o(e), r = /* @__PURE__ */ new Set(), i = (e) => {
		let a = e.querySelectorAll("[aria-controls]");
		for (let e of a) {
			if (e.getAttribute("aria-expanded") !== "true") continue;
			let a = ce(e);
			for (let e of a) {
				if (!e || r.has(e)) continue;
				r.add(e);
				let a = n.getElementById(e);
				if (a) {
					let e = a.getAttribute("role"), n = a.getAttribute("aria-modal") === "true";
					e && j.has(e) && !n && (t(a), i(a));
				}
			}
		}
	};
	i(e);
}
function de(e) {
	return e.hasAttribute("aria-controls") && e.getAttribute("aria-expanded") === "true" ? !0 : !!e.querySelector?.("[aria-controls][aria-expanded=\"true\"]");
}
function et(e) {
	if (!e.id) return !1;
	let t = o(e), n = CSS.escape(e.id), r = `[aria-controls~="${n}"][aria-expanded="true"], [aria-controls="${n}"][aria-expanded="true"]`;
	return !!(t.querySelector(r) && function(e) {
		let t = e.getAttribute("role");
		return !!(t && j.has(t));
	}(e));
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/tabbable.mjs
var tt = (e) => q(e) && e.tagName === "IFRAME", nt = /^(audio|video|details)$/;
function rt(e) {
	let t = e.getAttribute("tabindex");
	return t ? parseInt(t, 10) : NaN;
}
var it = (e) => !Number.isNaN(rt(e)), at = (e) => rt(e) < 0;
function ot(e, t) {
	if (!t) return null;
	if (t === !0) return e.shadowRoot || null;
	let n = t(e);
	return (n === !0 ? e.shadowRoot : n) || null;
}
function st(e, t, n) {
	let r = [...e], i = [...e], a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map();
	e.forEach((e, t) => o.set(e, t));
	let C = 0;
	for (; C < i.length;) {
		let e = i[C++];
		if (!e || a.has(e)) continue;
		a.add(e);
		let F = ot(e, t);
		if (F) {
			let t = Array.from(F.querySelectorAll(w)).filter(n), a = o.get(e);
			if (a !== void 0) {
				let e = a + 1;
				r.splice(e, 0, ...t), t.forEach((t, n) => {
					o.set(t, e + n);
				});
				for (let n = e + t.length; n < r.length; n++) o.set(r[n], n);
			} else {
				let e = r.length;
				r.push(...t), t.forEach((t, n) => {
					o.set(t, e + n);
				});
			}
			i.push(...t);
		}
	}
	return r;
}
var w = "input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), details > summary:first-of-type", N = (e, t = {}) => {
	if (!e) return [];
	let { includeContainer: n = !1, getShadowRoot: r } = t, i = Array.from(e.querySelectorAll(w));
	(n == 1 || n == "if-empty" && i.length === 0) && q(e) && P(e) && i.unshift(e);
	let a = [];
	for (let e of i) if (P(e)) {
		if (tt(e) && e.contentDocument) {
			let t = e.contentDocument.body;
			a.push(...N(t, { getShadowRoot: r }));
		} else a.push(e);
	}
	return r ? st(a, r, P) : a;
};
function P(e) {
	return !q(e) || e.closest("[inert]") ? !1 : e.matches(w) && K(e);
}
function c(e, t = {}) {
	if (!e) return [];
	let { includeContainer: n, getShadowRoot: r } = t, i = Array.from(e.querySelectorAll(w));
	n && S(e) && i.unshift(e);
	let a = [];
	for (let e of i) if (S(e)) {
		if (tt(e) && e.contentDocument) {
			let t = e.contentDocument.body;
			a.push(...c(t, { getShadowRoot: r }));
		} else a.push(e);
	}
	if (r) {
		let e = st(a, r, S);
		return !e.length && n ? i : e;
	}
	return !a.length && n ? i : a;
}
function S(e) {
	return q(e) && e.tabIndex > 0 ? !0 : !P(e) || at(e) ? !1 : function(e) {
		if (!(J(e) && e.type === "radio") || !e.name || e.checked) return !0;
		let t = `input[type="radio"][name="${CSS.escape(e.name)}"]`, n = e.form ?? e.ownerDocument, r = Array.from(n.querySelectorAll(t)).filter((t) => t.form === e.form && P(t)), i = r.find((e) => e.checked);
		return i ? i === e : r[0] === e;
	}(e);
}
function ct(e, t = {}) {
	let n = c(e, t);
	return [n[0] || null, n[n.length - 1] || null];
}
function m(e) {
	return e.tabIndex < 0 && (nt.test(e.localName) || G(e)) && !it(e) ? 0 : e.tabIndex;
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/initial-focus.mjs
function n(e) {
	let { root: t, getInitialEl: n, filter: r, enabled: i = !0 } = e;
	if (!i) return;
	let a = typeof n == "function" ? n() : n;
	return a ||= t?.querySelector("[data-autofocus],[autofocus]"), (a ||= c(t).filter((e) => !r || r(e)).find((e) => !e.hasAttribute("data-no-autofocus"))) || t || void 0;
}
function r(e) {
	let t = e.currentTarget;
	if (!t) return !1;
	let [n, r] = ct(t);
	return !(u(n) && e.shiftKey || u(r) && !e.shiftKey || !n && !r);
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/overflow.mjs
function B(e) {
	let t = ae(e);
	return y(t) ? R(t).body : q(t) && _(t) ? t : B(t);
}
function lt(e, t = []) {
	let n = B(e), r = n === e.ownerDocument.body, i = V(n);
	return r ? t.concat(i, i.visualViewport || [], _(n) ? n : []) : t.concat(n, lt(n, []));
}
var re = /auto|scroll|overlay|hidden|clip/, ne = /* @__PURE__ */ new Set(["inline", "contents"]);
function _(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = V(e).getComputedStyle(e);
	return re.test(t + r + n) && !ne.has(i);
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/when-node.mjs
function en(e, t, n = {}) {
	let { defer: r, onMissing: i } = n, a = () => typeof e == "function" ? e() : e, o = [], C = (e) => {
		if (!e) return i?.();
		o.push(t(e));
	}, F = a();
	if (!r || F) C(F);
	else {
		let e = !1;
		o.push(() => {
			e = !0;
		}), queueMicrotask(() => {
			if (e) return;
			let t = a();
			t ? C(t) : o.push(h(() => {
				e || C(a());
			}));
		});
	}
	return () => {
		o.forEach((e) => e?.());
	};
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/utils/render-strategy.js
var [tn, nn] = t({
	name: "RenderStrategyContext",
	hookName: "useRenderStrategyContext",
	providerName: "<RenderStrategyPropsProvider />"
}), rn = E(), an = (e) => rn(e, ["lazyMount", "unmountOnExit"]), 
// ../../node_modules/.pnpm/@zag-js+presence@1.43.3/node_modules/@zag-js/presence/dist/presence.machine.mjs
on = e({
	props({ props: e }) {
		return {
			...e,
			present: !!e.present
		};
	},
	initialState({ prop: e }) {
		return e("present") ? "mounted" : "unmounted";
	},
	refs() {
		return {
			node: null,
			styles: null
		};
	},
	context({ bindable: e }) {
		return {
			unmountAnimationName: e(() => ({ defaultValue: null })),
			prevAnimationName: e(() => ({ defaultValue: null })),
			present: e(() => ({ defaultValue: !1 })),
			initial: e(() => ({
				sync: !0,
				defaultValue: !1
			}))
		};
	},
	exit: ["cleanupNode"],
	watch({ track: e, prop: t, send: n }) {
		e([() => t("present")], () => {
			n({ type: "PRESENCE.CHANGED" });
		});
	},
	on: {
		"NODE.SET": { actions: ["setupNode"] },
		"PRESENCE.CHANGED": { actions: ["setInitial", "syncPresence"] }
	},
	states: {
		mounted: {
			effects: ["trackEnterAnimation"],
			on: {
				UNMOUNT: {
					target: "unmounted",
					actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
				},
				"UNMOUNT.SUSPEND": { target: "unmountSuspended" }
			}
		},
		unmountSuspended: {
			effects: ["trackExitAnimation"],
			on: {
				MOUNT: {
					target: "mounted",
					actions: ["setPrevAnimationName"]
				},
				UNMOUNT: {
					target: "unmounted",
					actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
				}
			}
		},
		unmounted: { on: { MOUNT: {
			target: "mounted",
			actions: ["setPrevAnimationName"]
		} } }
	},
	implementations: {
		actions: {
			setInitial: ({ context: e }) => {
				e.get("initial") || queueMicrotask(() => {
					e.set("initial", !0);
				});
			},
			invokeOnExitComplete: ({ prop: e, refs: t }) => {
				e("onExitComplete")?.();
				let n = t.get("node");
				if (!n) return;
				let r = new (V(n)).CustomEvent("exitcomplete", { bubbles: !1 });
				n.dispatchEvent(r);
			},
			setupNode: ({ refs: e, event: t }) => {
				e.get("node") !== t.node && (e.set("node", t.node), e.set("styles", k(t.node)));
			},
			cleanupNode: ({ refs: e }) => {
				e.set("node", null), e.set("styles", null);
			},
			syncPresence: ({ context: e, refs: t, send: n, prop: r }) => {
				let i = r("present");
				if (i) return n({
					type: "MOUNT",
					src: "presence.changed"
				});
				let a = t.get("node");
				if (!i && a?.ownerDocument.visibilityState === "hidden") return n({
					type: "UNMOUNT",
					src: "visibilitychange"
				});
				h(() => {
					if (r("present")) return;
					let i = H(t.get("styles"));
					e.set("unmountAnimationName", i), i === "none" || i === e.get("prevAnimationName") || t.get("styles")?.display === "none" || t.get("styles")?.animationDuration === "0s" ? n({
						type: "UNMOUNT",
						src: "presence.changed"
					}) : n({ type: "UNMOUNT.SUSPEND" });
				});
			},
			setPrevAnimationName: ({ context: e, refs: t }) => {
				h(() => {
					e.set("prevAnimationName", H(t.get("styles")));
				});
			},
			clearPrevAnimationName: ({ context: e }) => {
				e.set("prevAnimationName", null);
			}
		},
		effects: {
			trackEnterAnimation: ({ context: e, refs: t, prop: n }) => {
				if (!n("onEnterComplete") || !e.get("initial")) return;
				let r, i = () => {
					r = h(() => {
						let e = t.get("node");
						if (!e || !e.isConnected) {
							i();
							return;
						}
						let r = k(e);
						if (H(r) === "none" || r.display === "none" || r.animationDuration === "0s") {
							n("onEnterComplete")?.();
							return;
						}
						let a = (t) => {
							b(t) === e && n("present") && (e.removeEventListener("animationend", a), n("onEnterComplete")?.());
						};
						return e.addEventListener("animationend", a), () => {
							e.removeEventListener("animationend", a);
						};
					});
				};
				return i(), () => r?.();
			},
			trackExitAnimation: ({ context: e, refs: t, send: n, prop: r }) => {
				let i = t.get("node");
				if (!i) return;
				let a = (n) => {
					(n.composedPath?.()?.[0] ?? n.target) === i && e.set("prevAnimationName", H(t.get("styles")));
				}, o = (a) => {
					let o = H(t.get("styles"));
					b(a) === i && o === e.get("unmountAnimationName") && !r("present") && n({
						type: "UNMOUNT",
						src: "animationend"
					});
				}, C = (e) => {
					b(e) === i && !r("present") && n({
						type: "UNMOUNT",
						src: "animationcancel"
					});
				};
				i.addEventListener("animationstart", a), i.addEventListener("animationcancel", C), i.addEventListener("animationend", o);
				let F = A(i, { animationFillMode: "forwards" });
				return () => {
					i.removeEventListener("animationstart", a), i.removeEventListener("animationcancel", C), i.removeEventListener("animationend", o), p(() => F());
				};
			}
		}
	}
});
function H(e) {
	return e?.animationName || "none";
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/presence/use-presence.svelte.js
var sn = (e) => {
	let t = z(() => ie(e)), n = z(() => an(s(t))), r = z(() => x(s(n), 2)), o = z(() => s(r)[0]), C = z(() => s(r)[1]), F = l(on, () => s(C)), G = z(() => (
	// ../../node_modules/.pnpm/@zag-js+presence@1.43.3/node_modules/@zag-js/presence/dist/presence.connect.mjs
	function(e, t) {
		let { state: n, send: r, context: i } = e, a = n.matches("mounted", "unmountSuspended");
		return {
			skip: !i.get("initial"),
			present: a,
			setNode(e) {
				e && r({
					type: "NODE.SET",
					node: e
				});
			},
			unmount() {
				r({ type: "UNMOUNT" });
			}
		};
	})(F, d)), u = i(!1);
	dt(() => {
		s(G).present && a(u, !0);
	});
	let I = (e) => {
		e && F.send({
			type: "NODE.SET",
			node: e
		});
	}, J = z(() => !s(G).present && !s(u) && s(o).lazyMount || s(o).unmountOnExit && !s(G).present && s(u)), K = z(() => ({
		getPresenceProps: () => ({
			"data-state": s(G).skip && s(t).skipAnimationOnMount ? void 0 : s(t).present ? "open" : "closed",
			hidden: !s(G).present
		}),
		present: s(G).present,
		setNode: I,
		unmounted: s(J)
	}));
	return () => s(K);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/presence/split-presence-props.svelte.js
cn = (e) => E()(e, [
	"immediate",
	"lazyMount",
	"onEnterComplete",
	"onExitComplete",
	"present",
	"skipAnimationOnMount",
	"unmountOnExit"
]), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/presence/use-presence-context.js
[ln, un] = t({ name: "PresenceContext" }), 
// ../../node_modules/.pnpm/@zag-js+interact-outside@1.43.3/node_modules/@zag-js/interact-outside/dist/index.mjs
dn = "pointerdown.outside", er = "focus.outside", tr = (e) => "clientY" in e;
function nr(e, t) {
	if (!t || !tr(e)) return !1;
	let n = t.scrollHeight > t.clientHeight, r = n && e.clientX > t.offsetLeft + t.clientWidth, i = t.scrollWidth > t.clientWidth, a = i && e.clientY > t.offsetTop + t.clientHeight;
	return function(e, t) {
		return e.y <= t.y && t.y <= e.y + e.height && e.x <= t.x && t.x <= e.x + e.width;
	}({
		x: t.offsetLeft,
		y: t.offsetTop,
		width: t.clientWidth + (n ? 16 : 0),
		height: t.clientHeight + (i ? 16 : 0)
	}, {
		x: e.clientX,
		y: e.clientY
	}) ? r || a : !1;
}
function rr(e, t, n) {
	let r = new (e.ownerDocument.defaultView || window).CustomEvent(t, n);
	return e.dispatchEvent(r);
}
// ../../node_modules/.pnpm/@zag-js+dismissable@1.43.3/node_modules/@zag-js/dismissable/dist/layer-stack.mjs
var ir = "layer:request-dismiss", U = {
	layers: [],
	branches: [],
	recentlyRemoved: /* @__PURE__ */ new Set(),
	count() {
		return this.layers.length;
	},
	pointerBlockingLayers() {
		return this.layers.filter((e) => e.pointerBlocking);
	},
	topMostPointerBlockingLayer() {
		return [...this.pointerBlockingLayers()].slice(-1)[0];
	},
	hasPointerBlockingLayer() {
		return this.pointerBlockingLayers().length > 0;
	},
	isBelowPointerBlockingLayer(e) {
		return this.indexOf(e) < (this.topMostPointerBlockingLayer() ? this.indexOf(this.topMostPointerBlockingLayer()?.node) : -1);
	},
	isTopMost(e) {
		return this.layers[this.count() - 1]?.node === e;
	},
	getNestedLayers(e) {
		return Array.from(this.layers).slice(this.indexOf(e) + 1);
	},
	getLayersByType(e) {
		return this.layers.filter((t) => t.type === e);
	},
	getNestedLayersByType(e, t) {
		let n = this.indexOf(e);
		return n === -1 ? [] : this.layers.slice(n + 1).filter((e) => e.type === t);
	},
	getParentLayerOfType(e, t) {
		let n = this.indexOf(e);
		if (!(n <= 0)) return this.layers.slice(0, n).reverse().find((e) => e.type === t);
	},
	countNestedLayersOfType(e, t) {
		return this.getNestedLayersByType(e, t).length;
	},
	isInNestedLayer(e, t) {
		return !!(this.getNestedLayers(e).some((e) => I(e.node, t)) || this.recentlyRemoved.size > 0);
	},
	isInBranch(e) {
		return Array.from(this.branches).some((t) => I(t, e));
	},
	add(e) {
		let t = this.indexOf(e.node);
		t !== -1 && this.layers.splice(t, 1), this.layers.push(e), this.syncLayers();
	},
	addBranch(e) {
		this.branches.push(e);
	},
	remove(e) {
		let t = this.indexOf(e);
		t < 0 || (this.layers[t].styleTargets?.forEach((e) => {
			let t = e();
			t && function(e) {
				e.style.removeProperty("--layer-index"), e.style.removeProperty("--nested-layer-count"), e.style.removeProperty("--z-index"), e.removeAttribute("data-nested"), e.removeAttribute("data-has-nested");
			}(t);
		}), this.recentlyRemoved.add(e), p(() => this.recentlyRemoved.delete(e)), t < this.count() - 1 && this.getNestedLayers(e).forEach((t) => U.dismiss(t.node, e)), this.layers.splice(t, 1), this.syncLayers());
	},
	removeBranch(e) {
		let t = this.branches.indexOf(e);
		t >= 0 && this.branches.splice(t, 1);
	},
	syncLayers() {
		this.layers.forEach((e, t) => {
			ar(e, t, e.node), e.styleTargets?.forEach((n) => {
				let r = n();
				if (!r || r === e.node) return;
				ar(e, t, r);
				let { zIndex: i } = k(e.node);
				r.style.setProperty("--z-index", i);
			});
		});
	},
	indexOf(e) {
		return this.layers.findIndex((t) => t.node === e);
	},
	dismiss(e, t) {
		let n = this.indexOf(e);
		if (n === -1) return;
		let r = this.layers[n];
		(function(e, t, n) {
			e.addEventListener(t, n, { once: !0 });
		})(e, ir, (e) => {
			r.requestDismiss?.(e), e.defaultPrevented || r?.dismiss();
		}), function(e, t, n) {
			let r = new (e.ownerDocument.defaultView || window).CustomEvent(t, {
				cancelable: !0,
				bubbles: !0,
				detail: n
			});
			return e.dispatchEvent(r);
		}(e, ir, {
			originalLayer: e,
			targetLayer: t,
			originalIndex: n,
			targetIndex: t ? this.indexOf(t) : -1
		}), this.syncLayers();
	},
	clear() {
		this.remove(this.layers[0].node);
	}
};
function ar(e, t, n) {
	n.style.setProperty("--layer-index", `${t}`), n.removeAttribute("data-nested"), n.removeAttribute("data-has-nested"), U.getParentLayerOfType(e.node, e.type) && n.setAttribute("data-nested", e.type);
	let r = U.countNestedLayersOfType(e.node, e.type);
	r > 0 && n.setAttribute("data-has-nested", e.type), n.style.setProperty("--nested-layer-count", `${r}`);
}
// ../../node_modules/.pnpm/@zag-js+dismissable@1.43.3/node_modules/@zag-js/dismissable/dist/pointer-event-outside.mjs
var v = /* @__PURE__ */ new WeakMap(), T = /* @__PURE__ */ new WeakMap();
function or(e) {
	let t = function(e) {
		return U.isBelowPointerBlockingLayer(e) ? "none" : "auto";
	}(e);
	e.style.pointerEvents !== t && (e.style.pointerEvents = t);
}
function sr() {
	U.layers.forEach(({ node: e }) => {
		or(e), function(e) {
			if (T.has(e)) return;
			let t = V(e);
			if (t.MutationObserver === void 0) return;
			let n = new t.MutationObserver(() => {
				T.has(e) && or(e);
			});
			n.observe(e, {
				attributes: !0,
				attributeFilter: ["style"]
			}), T.set(e, n);
		}(e);
	});
}
function cr(e, t) {
	let { warnOnMissingNode: n = !0 } = t;
	return en(e, (e) => (
	// ../../node_modules/.pnpm/@zag-js+dismissable@1.43.3/node_modules/@zag-js/dismissable/dist/dismissable-layer.mjs
	function(e, t) {
		let { onDismiss: n, onRequestDismiss: r, pointerBlocking: i, exclude: a, debug: o, type: G = "dialog", layerStyleTargets: u } = t, J = {
			dismiss: n,
			node: e,
			type: G,
			pointerBlocking: i,
			requestDismiss: r,
			styleTargets: u
		};
		U.add(J), sr();
		let K = [
			i ? function(e, t) {
				let n = R(e), r = [];
				return U.hasPointerBlockingLayer() && !n.body.hasAttribute("data-inert") && (v.set(n.body, n.body.style.pointerEvents), queueMicrotask(() => {
					let e = n.body;
					e && (e.style.pointerEvents = "none", e.setAttribute("data-inert", ""));
				})), t?.forEach((e) => {
					let [t, n] = function(e, t) {
						let { timeout: n, rootNode: r } = t, i = V(r), a = R(r), o = new i.AbortController();
						return (
						// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/wait-for.mjs
						function(e, t, n) {
							let { signal: r } = t;
							return [new Promise((t, i) => {
								let a = setTimeout(() => {
									i(/* @__PURE__ */ Error(`Timeout of ${n}ms exceeded`));
								}, n);
								r.addEventListener("abort", () => {
									clearTimeout(a), i(new DOMException("Promise aborted", "AbortError"));
								}), e.then((e) => {
									r.aborted || (clearTimeout(a), t(e));
								}).catch((e) => {
									r.aborted || (clearTimeout(a), i(e));
								});
							}), () => t.abort()];
						})(new Promise((t) => {
							let n = e();
							if (n) {
								t(n);
								return;
							}
							let r = new i.MutationObserver(() => {
								let n = e();
								n && n.isConnected && (r.disconnect(), t(n));
							});
							r.observe(a.body, {
								childList: !0,
								subtree: !0
							});
						}), o, n);
					}(() => {
						let t = e();
						return q(t) ? t : null;
					}, { timeout: 1e3 });
					t.then((e) => r.push(A(e, { pointerEvents: "auto" }))), r.push(n);
				}), () => {
					U.hasPointerBlockingLayer() || (queueMicrotask(() => {
						let e = n.body;
						if (!e) return;
						let t = v.get(e);
						t !== void 0 && (e.style.pointerEvents = t, v.delete(e)), e.removeAttribute("data-inert"), e.style.length === 0 && e.removeAttribute("style");
					}), r.forEach((e) => e()));
				};
			}(e, t.persistentElements) : void 0,
			(
			// ../../node_modules/.pnpm/@zag-js+dismissable@1.43.3/node_modules/@zag-js/dismissable/dist/escape-keydown.mjs
			function(e, t) {
				return g(R(e), "keydown", (e) => {
					e.key === "Escape" && (e.isComposing || t?.(e));
				}, { capture: !0 });
			})(e, function(r) {
				U.isTopMost(e) && (t.onEscapeKeyDown?.(r), !r.defaultPrevented && n && (r.preventDefault(), n()));
			}),
			function(e, t) {
				let { defer: n } = t, r = n ? h : (e) => e(), i = [];
				return i.push(r(() => {
					let n = typeof e == "function" ? e() : e;
					i.push(function(e, t) {
						let { exclude: n, onFocusOutside: r, onPointerDownOutside: i, onInteractOutside: a, defer: o, followControlledElements: G = !0 } = t;
						if (!e) return;
						let u = R(e), J = V(e), K = (
						// ../../node_modules/.pnpm/@zag-js+interact-outside@1.43.3/node_modules/@zag-js/interact-outside/dist/frame-utils.mjs
						function(e) {
							let t = {
								each(t) {
									for (let n = 0; n < e.frames?.length; n += 1) {
										let r = e.frames[n];
										r && t(r);
									}
								},
								addEventListener(e, n, r) {
									return t.each((t) => {
										try {
											t.document.addEventListener(e, n, r);
										} catch {}
									}), () => {
										try {
											t.removeEventListener(e, n, r);
										} catch {}
									};
								},
								removeEventListener(e, n, r) {
									t.each((t) => {
										try {
											t.document.removeEventListener(e, n, r);
										} catch {}
									});
								}
							};
							return t;
						})(J), L = function(e) {
							let t = e.frameElement == null ? null : e.parent;
							return {
								addEventListener: (e, n, r) => {
									try {
										t?.addEventListener(e, n, r);
									} catch {}
									return () => {
										try {
											t?.removeEventListener(e, n, r);
										} catch {}
									};
								},
								removeEventListener: (e, n, r) => {
									try {
										t?.removeEventListener(e, n, r);
									} catch {}
								}
							};
						}(J);
						function M(t, r) {
							if (!q(r) || !r.isConnected || I(e, r) || function(e, t) {
								if (!tr(t) || !e) return !1;
								let n = e.getBoundingClientRect();
								return n.width === 0 || n.height === 0 ? !1 : n.top <= t.clientY && t.clientY <= n.top + n.height && n.left <= t.clientX && t.clientX <= n.left + n.width;
							}(e, t) || G && le(e, r)) return !1;
							let i = u.querySelector(`[aria-controls="${e.id}"]`);
							return i && nr(t, B(i)) || nr(t, B(e)) ? !1 : !n?.(r);
						}
						let W = /* @__PURE__ */ new Set(), y = ee(e?.getRootNode()), x = !1;
						function d(t) {
							x = !0;
							let n = () => {
								x = !1;
							};
							function r(n) {
								let r = o && !F() ? h : (e) => e(), G = n ?? t, u = G?.composedPath?.() ?? [G?.target];
								r(() => {
									let n = y ? u[0] : b(t);
									if (e && M(t, n)) {
										if (i || a) {
											let t = te(i, a);
											e.addEventListener(dn, t, { once: !0 });
										}
										rr(e, dn, {
											bubbles: !1,
											cancelable: !0,
											detail: {
												originalEvent: G,
												contextmenu: C(G),
												focusable: function(e) {
													for (let t of e) if (q(t) && P(t)) return !0;
													return !1;
												}(u),
												target: n
											}
										});
									}
								});
							}
							u.addEventListener("pointerup", n, { once: !0 }), J.addEventListener("pointerup", n, { once: !0 }), t.pointerType === "touch" ? (W.forEach((e) => e()), W.add(g(u, "click", r, { once: !0 })), W.add(L.addEventListener("click", r, { once: !0 })), W.add(K.addEventListener("click", r, { once: !0 }))) : r();
						}
						let l = /* @__PURE__ */ new Set(), E = setTimeout(() => {
							l.add(g(u, "pointerdown", d, !0)), l.add(L.addEventListener("pointerdown", d, !0)), l.add(K.addEventListener("pointerdown", d, !0));
						}, 0);
						function p(t) {
							x || (o ? h : (e) => e())(() => {
								let n = t?.composedPath?.() ?? [t?.target], i = y ? n[0] : b(t);
								if (e && M(t, i)) {
									if (r || a) {
										let t = te(r, a);
										e.addEventListener(er, t, { once: !0 });
									}
									rr(e, er, {
										bubbles: !1,
										cancelable: !0,
										detail: {
											originalEvent: t,
											contextmenu: !1,
											focusable: P(i),
											target: i
										}
									});
								}
							});
						}
						return F() || (l.add(g(u, "focusin", p, !0)), l.add(L.addEventListener("focusin", p, !0)), l.add(K.addEventListener("focusin", p, !0))), () => {
							clearTimeout(E), W.forEach((e) => e()), l.forEach((e) => e());
						};
					}(n, t));
				})), () => {
					i.forEach((e) => e?.());
				};
			}(e, {
				exclude: function(n) {
					let r = typeof a == "function" ? a() : a, i = Array.isArray(r) ? r : [r], o = t.persistentElements?.map((e) => e()).filter(q);
					return o && i.push(...o), i.some((e) => I(e, n)) || U.isInNestedLayer(e, n);
				},
				onFocusOutside: function(e) {
					let r = b(e.detail.originalEvent);
					U.isInBranch(r) || (t.onFocusOutside?.(e), t.onInteractOutside?.(e), e.defaultPrevented || (o && console.log("onFocusOutside:", e.detail.originalEvent), n?.()));
				},
				onPointerDownOutside: function(r) {
					let i = b(r.detail.originalEvent);
					U.isBelowPointerBlockingLayer(e) || U.isInBranch(i) || (t.onPointerDownOutside?.(r), t.onInteractOutside?.(r), r.defaultPrevented || (o && console.log("onPointerDownOutside:", r.detail.originalEvent), n?.()));
				},
				defer: t.defer
			})
		];
		return () => {
			U.remove(e), sr(), function(e) {
				let t = T.get(e);
				t && (t.disconnect(), T.delete(e)), e.style.pointerEvents = "";
			}(e), K.forEach((e) => e?.());
		};
	})(e, t), {
		defer: t.defer,
		onMissing: n ? () => ut("[@zag-js/dismissable] node is `null` or `undefined`") : void 0
	});
}
function lr(e, t = {}) {
	return en(e, (e) => (U.addBranch(e), () => {
		U.removeBranch(e);
	}), {
		defer: t.defer,
		onMissing: () => ut("[@zag-js/dismissable] branch node is `null` or `undefined`")
	});
}
// ../../node_modules/.pnpm/@zag-js+aria-hidden@1.43.3/node_modules/@zag-js/aria-hidden/dist/walk-tree-outside.mjs
var D = /* @__PURE__ */ new WeakMap(), O = /* @__PURE__ */ new WeakMap(), f = {}, ur = 0, dr = (e) => e && (e.host || dr(e.parentNode)), ei = /* @__PURE__ */ new Set([
	"script",
	"output",
	"status",
	"next-route-announcer"
]), ti = (e) => ei.has(e.localName) || e.role === "status" || e.hasAttribute("aria-live") ? !0 : e.matches("[data-live-announcer]"), ni = (e, t) => {
	let { parentNode: n, markerName: r, controlAttribute: i, explicitBooleanValue: a, followControlledElements: o = !0 } = t, C = ((e, t) => t.map((t) => {
		if (e.contains(t)) return t;
		let n = dr(t);
		return n && e.contains(n) ? n : (console.error("[zag-js > ariaHidden] target", t, "in not contained inside", e, ". Doing nothing"), null);
	}).filter((e) => !!e))(n, Array.isArray(e) ? e : [e]);
	f[r] || (f[r] = /* @__PURE__ */ new WeakMap());
	let F = f[r], G = [], u = /* @__PURE__ */ new Set(), I = new Set(C), J = (e) => {
		e && !u.has(e) && (u.add(e), J(e.parentNode));
	};
	C.forEach((e) => {
		J(e), o && q(e) && ue(e, (e) => {
			J(e);
		});
	});
	let K = (e) => {
		e && !I.has(e) && Array.prototype.forEach.call(e.children, (e) => {
			if (u.has(e)) K(e);
			else try {
				if (ti(e)) return;
				let t = e.getAttribute(i), n = a ? t === "true" : t !== null && t !== "false", o = (D.get(e) || 0) + 1, C = (F.get(e) || 0) + 1;
				D.set(e, o), F.set(e, C), G.push(e), o === 1 && n && O.set(e, !0), C === 1 && e.setAttribute(r, ""), n || e.setAttribute(i, a ? "true" : "");
			} catch (t) {
				console.error("[zag-js > ariaHidden] cannot operate on ", e, t);
			}
		});
	};
	return K(n), u.clear(), ur++, () => {
		G.forEach((e) => {
			let t = D.get(e) - 1, n = F.get(e) - 1;
			D.set(e, t), F.set(e, n), t || (O.has(e) || e.removeAttribute(i), O.delete(e)), n || e.removeAttribute(r);
		}), --ur || (D = /* @__PURE__ */ new WeakMap(), D = /* @__PURE__ */ new WeakMap(), O = /* @__PURE__ */ new WeakMap(), f = {});
	};
}, 
// ../../node_modules/.pnpm/@zag-js+aria-hidden@1.43.3/node_modules/@zag-js/aria-hidden/dist/aria-hidden.mjs
ri = (e) => (Array.isArray(e) ? e[0] : e).ownerDocument.body, ii = (e, t = ri(e), n = "data-aria-hidden", r = !0) => {
	if (t) return ni(e, {
		parentNode: t,
		markerName: n,
		controlAttribute: "aria-hidden",
		explicitBooleanValue: !0,
		followControlledElements: r
	});
}, 
// ../../node_modules/.pnpm/@zag-js+aria-hidden@1.43.3/node_modules/@zag-js/aria-hidden/dist/index.mjs
ai = (e) => {
	let t = requestAnimationFrame(() => e());
	return () => cancelAnimationFrame(t);
};
function oi(e, t = {}) {
	let { defer: n = !0 } = t, r = n ? ai : (e) => e(), i = [];
	return i.push(r(() => {
		let t = (typeof e == "function" ? e() : e).filter(Boolean);
		t.length !== 0 && i.push(ii(t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
// ../../node_modules/.pnpm/@zag-js+focus-trap@1.43.3/node_modules/@zag-js/focus-trap/dist/chunk-QZ7TP4HQ.mjs
var si = Object.defineProperty, Y = (e, t, n) => ((e, t, n) => t in e ? si(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n)(e, typeof t == "symbol" ? t : t + "", n), 
// ../../node_modules/.pnpm/@zag-js+focus-trap@1.43.3/node_modules/@zag-js/focus-trap/dist/focus-trap.mjs
ci = {
	activateTrap(e, t) {
		if (e.length > 0) {
			let n = e[e.length - 1];
			n !== t && n.pause();
		}
		let n = e.indexOf(t);
		n === -1 || e.splice(n, 1), e.push(t);
	},
	deactivateTrap(e, t) {
		let n = e.indexOf(t);
		n !== -1 && e.splice(n, 1), e.length > 0 && e[e.length - 1].unpause();
	}
}, li = [], ui = class {
	constructor(e, t) {
		Y(this, "trapStack"), Y(this, "config"), Y(this, "doc"), Y(this, "state", {
			containers: [],
			containerGroups: [],
			tabbableGroups: [],
			nodeFocusedBeforeActivation: null,
			mostRecentlyFocusedNode: null,
			active: !1,
			paused: !1,
			delayInitialFocusTimer: void 0,
			recentNavEvent: void 0
		}), Y(this, "lastInteractionType", "keyboard"), Y(this, "portalContainers", /* @__PURE__ */ new Set()), Y(this, "listenerCleanups", []), Y(this, "handleFocus", (e) => {
			let t = b(e), n = this.findContainerIndex(t, e) >= 0;
			if (n || W(t)) n && (this.state.mostRecentlyFocusedNode = t);
			else {
				e.stopImmediatePropagation();
				let t, n = !0;
				if (this.state.mostRecentlyFocusedNode) {
					if (m(this.state.mostRecentlyFocusedNode) > 0) {
						let e = this.findContainerIndex(this.state.mostRecentlyFocusedNode), { tabbableNodes: r } = this.state.containerGroups[e];
						if (r.length > 0) {
							let e = r.findIndex((e) => e === this.state.mostRecentlyFocusedNode);
							e >= 0 && (this.config.isKeyForward(this.state.recentNavEvent) ? e + 1 < r.length && (t = r[e + 1], n = !1) : e - 1 >= 0 && (t = r[e - 1], n = !1));
						}
					} else this.state.containerGroups.some((e) => e.tabbableNodes.some((e) => m(e) > 0)) || (n = !1);
				} else n = !1;
				n && (t = this.findNextNavNode({
					target: this.state.mostRecentlyFocusedNode,
					isBackward: this.config.isKeyBackward(this.state.recentNavEvent)
				})), t ? this.tryFocus(t) : this.tryFocus(this.state.mostRecentlyFocusedNode || this.getInitialFocusNode());
			}
			this.state.recentNavEvent = void 0;
		}), Y(this, "handlePointerDown", (e) => {
			this.lastInteractionType = "pointer";
			let t = b(e);
			this.findContainerIndex(t, e) >= 0 || (Q(this.config.clickOutsideDeactivates, e) ? this.deactivate({ returnFocus: this.config.returnFocusOnDeactivate }) : Q(this.config.allowOutsideClick, e) || e.preventDefault());
		}), Y(this, "handleClick", (e) => {
			let t = b(e);
			this.findContainerIndex(t, e) >= 0 || Q(this.config.clickOutsideDeactivates, e) || Q(this.config.allowOutsideClick, e) || (e.preventDefault(), e.stopImmediatePropagation());
		}), Y(this, "handleTabKey", (e) => {
			if (this.lastInteractionType = "keyboard", this.config.isKeyForward(e) || this.config.isKeyBackward(e)) {
				this.state.recentNavEvent = e;
				let t = this.config.isKeyBackward(e), n = this.findNextNavNode({
					event: e,
					isBackward: t
				});
				if (!n) return;
				Z(e) && e.preventDefault(), this.tryFocus(n);
			}
		}), Y(this, "handleEscapeKey", (e) => {
			ta(e) && Q(this.config.escapeDeactivates, e) !== !1 && (e.preventDefault(), this.deactivate());
		}), Y(this, "_mutationObserver"), Y(this, "setupMutationObserver", () => {
			let e = this.doc.defaultView || window;
			this._mutationObserver = new e.MutationObserver((e) => {
				e.some((e) => Array.from(e.removedNodes).some((e) => e === this.state.mostRecentlyFocusedNode)) && this.tryFocus(this.getInitialFocusNode()), e.some((e) => e.type === "attributes" && (e.attributeName === "aria-controls" || e.attributeName === "aria-expanded") || e.type === "childList" && e.addedNodes.length > 0 && Array.from(e.addedNodes).some((e) => {
					if (e.nodeType !== Node.ELEMENT_NODE) return !1;
					let t = e;
					return de(t) ? !0 : t.id && !this.state.containers.some((e) => e.contains(t)) ? et(t) : !1;
				})) && this.state.active && !this.state.paused && (this.updateTabbableNodes(), this.updatePortalContainers());
			});
		}), Y(this, "updateObservedNodes", () => {
			this._mutationObserver?.disconnect(), this.state.active && !this.state.paused && (this.state.containers.map((e) => {
				this._mutationObserver?.observe(e, {
					subtree: !0,
					childList: !0,
					attributes: !0,
					attributeFilter: ["aria-controls", "aria-expanded"]
				});
			}), this.portalContainers.forEach((e) => {
				this.observePortalContainer(e);
			}));
		}), Y(this, "getInitialFocusNode", () => {
			let e = this.getNodeForOption("initialFocus", { hasFallback: !0 });
			if (e === !1) return !1;
			if (e === void 0 || e && !P(e)) {
				let t = L(this.doc);
				if (t && this.findContainerIndex(t) >= 0) e = t;
				else {
					let t = this.state.tabbableGroups[0];
					e = t && t.firstTabbableNode || this.getNodeForOption("fallbackFocus");
				}
			} else e === null && (e = this.getNodeForOption("fallbackFocus"));
			if (!e || (e.isConnected || (e = this.getNodeForOption("fallbackFocus")), !e || !e.isConnected)) throw Error("Your focus-trap needs to have at least one focusable element");
			return e;
		}), Y(this, "tryFocus", (e, t) => {
			e !== !1 && e !== L(this.doc) && (!e || !e.focus ? this.tryFocus(this.getInitialFocusNode()) : (e.focus({
				preventScroll: !!this.config.preventScroll,
				...t
			}), this.state.mostRecentlyFocusedNode = e, ra(e) && e.select()));
		}), Y(this, "deactivate", (e) => {
			if (!this.state.active) return this;
			let t = {
				onDeactivate: this.config.onDeactivate,
				onPostDeactivate: this.config.onPostDeactivate,
				checkCanReturnFocus: this.config.checkCanReturnFocus,
				...e
			};
			clearTimeout(this.state.delayInitialFocusTimer), this.state.delayInitialFocusTimer = void 0, this.removeListeners(), this.state.active = !1, this.state.paused = !1, this.updateObservedNodes(), ci.deactivateTrap(this.trapStack, this), this.portalContainers.clear();
			let n = this.getOption(t, "onDeactivate"), r = this.getOption(t, "onPostDeactivate"), i = this.getOption(t, "checkCanReturnFocus"), a = this.getOption(t, "returnFocus", "returnFocusOnDeactivate");
			n?.();
			let o = () => {
				na(() => {
					if (a && this.isSafeToOverrideFocus()) {
						let e = this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation), t = this.lastInteractionType === "keyboard" ? { focusVisible: !0 } : void 0;
						this.tryFocus(e, t);
					}
					r?.();
				});
			};
			return a && i ? i(this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation)).then(o, o) : o(), this;
		}), Y(this, "pause", (e) => {
			if (this.state.paused || !this.state.active) return this;
			let t = this.getOption(e, "onPause"), n = this.getOption(e, "onPostPause");
			return this.state.paused = !0, t?.(), this.removeListeners(), this.updateObservedNodes(), n?.(), this;
		}), Y(this, "unpause", (e) => {
			if (!this.state.paused || !this.state.active) return this;
			let t = this.getOption(e, "onUnpause"), n = this.getOption(e, "onPostUnpause");
			this.state.paused = !1, t?.();
			try {
				this.updateTabbableNodes();
			} catch {}
			this.attachListeners();
			try {
				this.commitInitialFocus();
			} catch {}
			return this.updateObservedNodes(), n?.(), this;
		}), Y(this, "updateContainerElements", (e) => (this.state.containers = Array.isArray(e) ? e.filter(Boolean) : [e].filter(Boolean), this.state.active && this.updateTabbableNodes(), this.updateObservedNodes(), this)), Y(this, "getReturnFocusNode", (e) => {
			let t = this.getNodeForOption("setReturnFocus", { params: [e] });
			return t || t !== !1 && e;
		}), Y(this, "getOption", (e, t, n) => e && e[t] !== void 0 ? e[t] : this.config[n || t]), Y(this, "getNodeForOption", (e, { hasFallback: t = !1, params: n = [] } = {}) => {
			let r = this.config[e];
			if (typeof r == "function" && (r = r(...n)), r === !0 && (r = void 0), !r) {
				if (r === void 0 || r === !1) return r;
				throw Error(`\`${e}\` was specified but was not a node, or did not return a node`);
			}
			let i = r;
			if (typeof r == "string") {
				try {
					i = this.doc.querySelector(r);
				} catch (t) {
					throw Error(`\`${e}\` appears to be an invalid selector; error="${t.message}"`);
				}
				if (!i && !t) throw Error(`\`${e}\` as selector refers to no known node`);
			}
			return i;
		}), Y(this, "findNextNavNode", (e) => {
			let { event: t, isBackward: n = !1 } = e, r = e.target || b(t);
			this.updateTabbableNodes();
			let i = null;
			if (this.state.tabbableGroups.length > 0) {
				let e = this.findContainerIndex(r, t), a = e >= 0 ? this.state.containerGroups[e] : void 0;
				if (e < 0) i = n ? this.state.tabbableGroups[this.state.tabbableGroups.length - 1].lastTabbableNode : this.state.tabbableGroups[0].firstTabbableNode;
				else if (n) {
					let n = this.state.tabbableGroups.findIndex(({ firstTabbableNode: e }) => r === e);
					if (n < 0 && (a?.container === r || P(r) && !S(r) && !a?.nextTabbableNode(r, !1)) && (n = e), n >= 0) {
						let e = n === 0 ? this.state.tabbableGroups.length - 1 : n - 1, t = this.state.tabbableGroups[e];
						i = m(r) >= 0 ? t.lastTabbableNode : t.lastDomTabbableNode;
					} else Z(t) || (i = a?.nextTabbableNode(r, !1));
				} else {
					let n = this.state.tabbableGroups.findIndex(({ lastTabbableNode: e }) => r === e);
					if (n < 0 && (a?.container === r || P(r) && !S(r) && !a?.nextTabbableNode(r)) && (n = e), n >= 0) {
						let e = n === this.state.tabbableGroups.length - 1 ? 0 : n + 1, t = this.state.tabbableGroups[e];
						i = m(r) >= 0 ? t.firstTabbableNode : t.firstDomTabbableNode;
					} else Z(t) || (i = a?.nextTabbableNode(r));
				}
			} else i = this.getNodeForOption("fallbackFocus");
			return i;
		}), this.trapStack = t.trapStack || li;
		let n = {
			returnFocusOnDeactivate: !0,
			escapeDeactivates: !0,
			delayInitialFocus: !0,
			followControlledElements: !0,
			isKeyForward: di,
			isKeyBackward: ea,
			...t
		};
		this.doc = n.document || R(Array.isArray(e) ? e[0] : e), this.config = n, this.updateContainerElements(e), this.setupMutationObserver();
	}
	addPortalContainer(e) {
		let t = e.parentElement;
		t && !this.portalContainers.has(t) && (this.portalContainers.add(t), this.state.active && !this.state.paused && this.observePortalContainer(t));
	}
	observePortalContainer(e) {
		this._mutationObserver?.observe(e, {
			subtree: !0,
			childList: !0,
			attributes: !0,
			attributeFilter: ["aria-controls", "aria-expanded"]
		});
	}
	updatePortalContainers() {
		this.config.followControlledElements && this.state.containers.forEach((e) => {
			(function(e) {
				let t = /* @__PURE__ */ new Set();
				return ue(e, (n) => {
					e.contains(n) || t.add(n);
				}), Array.from(t);
			})(e).forEach((e) => {
				this.addPortalContainer(e);
			});
		});
	}
	get active() {
		return this.state.active;
	}
	get paused() {
		return this.state.paused;
	}
	findContainerIndex(e, t) {
		let n = typeof t?.composedPath == "function" ? t.composedPath() : void 0;
		return this.state.containerGroups.findIndex(({ container: r, tabbableNodes: i }) => r.contains(e) || n?.includes(r) || i.find((t) => t === e) || this.isControlledElement(r, e) || this.isPersistentElement(e, t));
	}
	isControlledElement(e, t) {
		return this.config.followControlledElements ? le(e, t) : !1;
	}
	isPersistentElement(e, t) {
		let n = this.config.persistentElements;
		if (!n || n.length === 0) return !1;
		let r = typeof t?.composedPath == "function" ? t.composedPath() : void 0;
		return n.some((t) => {
			let n = t();
			return I(n, e) || n != null && r?.includes(n);
		});
	}
	updateTabbableNodes() {
		if (this.state.containerGroups = this.state.containers.map((e) => {
			let t = c(e, { getShadowRoot: this.config.getShadowRoot }), n = N(e, { getShadowRoot: this.config.getShadowRoot }), r = t[0], i = t[t.length - 1], a = !1;
			for (let e = 0; e < t.length; e++) if (m(t[e]) > 0) {
				a = !0;
				break;
			}
			return {
				container: e,
				tabbableNodes: t,
				focusableNodes: n,
				posTabIndexesFound: a,
				firstTabbableNode: r,
				lastTabbableNode: i,
				firstDomTabbableNode: r,
				lastDomTabbableNode: i,
				nextTabbableNode: function(e, r = !0) {
					let i = t.indexOf(e);
					if (i >= 0) return t[i + (r ? 1 : -1)];
					let a = n.indexOf(e);
					if (!(a < 0)) {
						if (r) {
							for (let e = a + 1; e < n.length; e++) if (S(n[e])) return n[e];
						} else for (let e = a - 1; e >= 0; e--) if (S(n[e])) return n[e];
					}
				}
			};
		}), this.state.tabbableGroups = this.state.containerGroups.filter((e) => e.tabbableNodes.length > 0), this.state.tabbableGroups.length <= 0 && !this.getNodeForOption("fallbackFocus")) throw Error("Your focus-trap must have at least one container with at least one tabbable node in it at all times");
		if (this.state.containerGroups.find((e) => e.posTabIndexesFound) && this.state.containerGroups.length > 1) throw Error("At least one node with a positive tabindex was found in one of your focus-trap's multiple containers. Positive tabindexes are only supported in single-container focus-traps.");
	}
	attachListeners() {
		if (this.state.active) return ci.activateTrap(this.trapStack, this), this.listenerCleanups.push(g(this.doc, "focusin", this.handleFocus, !0), g(this.doc, "mousedown", this.handlePointerDown, {
			capture: !0,
			passive: !1
		}), g(this.doc, "touchstart", this.handlePointerDown, {
			capture: !0,
			passive: !1
		}), g(this.doc, "click", this.handleClick, {
			capture: !0,
			passive: !1
		}), g(this.doc, "keydown", this.handleTabKey, {
			capture: !0,
			passive: !1
		}), g(this.doc, "keydown", this.handleEscapeKey)), this;
	}
	commitInitialFocus() {
		return this.state.delayInitialFocusTimer = this.config.delayInitialFocus ? na(() => {
			this.tryFocus(this.getInitialFocusNode());
		}) : this.tryFocus(this.getInitialFocusNode()), this;
	}
	addListeners() {
		if (this.state.active) return this.attachListeners(), this.commitInitialFocus(), this;
	}
	removeListeners() {
		if (this.state.active) return this.listenerCleanups.forEach((e) => e()), this.listenerCleanups = [], this;
	}
	containsElement(e) {
		return this.state.containers.some((t) => I(t, e));
	}
	isSafeToOverrideFocus() {
		let e = L(this.doc);
		return !e || e === this.doc.body || this.containsElement(e) ? !0 : this.trapStack.some((t) => t !== this && t.containsElement(e));
	}
	activate(e) {
		if (this.state.active) return this;
		let t = this.getOption(e, "onActivate"), n = this.getOption(e, "onPostActivate"), r = this.getOption(e, "checkCanFocusTrap");
		r || this.updateTabbableNodes(), this.state.active = !0, this.state.paused = !1, this.state.nodeFocusedBeforeActivation = L(this.doc), t?.();
		let i = () => {
			r && this.updateTabbableNodes(), this.addListeners(), this.updateObservedNodes(), n?.();
		};
		return r ? r(this.state.containers.concat()).then(i, i) : i(), this;
	}
}, X = (e) => e?.type === "keydown", Z = (e) => X(e) && e?.key === "Tab", di = (e) => X(e) && e.key === "Tab" && !e?.shiftKey, ea = (e) => X(e) && e.key === "Tab" && e?.shiftKey, Q = (e, ...t) => typeof e == "function" ? e(...t) : e, ta = (e) => !e.isComposing && e.key === "Escape", na = (e) => setTimeout(e, 0), ra = (e) => e.localName === "input" && "select" in e && typeof e.select == "function";
// ../../node_modules/.pnpm/@zag-js+focus-trap@1.43.3/node_modules/@zag-js/focus-trap/dist/index.mjs
function ia(e, t = {}) {
	let n, r = h(() => {
		let r = (Array.isArray(e) ? e : [e]).map((e) => typeof e == "function" ? e() : e).filter((e) => e != null);
		if (r.length === 0) return;
		let i = r[0];
		n = new ui(r, {
			escapeDeactivates: !1,
			allowOutsideClick: !0,
			preventScroll: !0,
			returnFocusOnDeactivate: !0,
			delayInitialFocus: !1,
			fallbackFocus: i,
			...t,
			document: R(i)
		});
		try {
			n.activate();
		} catch {}
	});
	return function() {
		n?.deactivate(), r();
	};
}
// ../../node_modules/.pnpm/@zag-js+remove-scroll@1.43.3/node_modules/@zag-js/remove-scroll/dist/index.mjs
var aa = "data-scroll-lock", $ = /* @__PURE__ */ new WeakMap();
function oa(e) {
	let t = k(e)?.scrollbarGutter;
	return t === "stable" || t?.startsWith("stable ") === !0;
}
function sa(e) {
	let t = e ?? document, n = $.get(t);
	n || (n = {
		count: 0,
		cleanup: function(e) {
			let t = e.defaultView ?? window, { documentElement: n, body: r } = e, i = function(e) {
				let { documentElement: t, body: n } = e;
				return _(t) ? t : n;
			}(e), a = oa(n) || oa(r), o = t.innerWidth - n.clientWidth;
			r.setAttribute(aa, "");
			let C = function(e) {
				let t = e.getBoundingClientRect().left;
				return Math.round(t) + e.scrollLeft ? "paddingLeft" : "paddingRight";
			}(n), F = [oe(n, "--scrollbar-width", `${o}px`), M() ? (() => {
				let { scrollX: e, scrollY: n, visualViewport: i } = t, F = i?.offsetLeft ?? 0, G = i?.offsetTop ?? 0, u = {
					position: "fixed",
					overflow: "hidden",
					top: `${-(n - Math.floor(G))}px`,
					left: `${-(e - Math.floor(F))}px`,
					right: "0"
				};
				!a && o > 0 && (u[C] = `${o}px`);
				let I = A(r, u);
				return () => {
					I?.(), t.scrollTo({
						left: e,
						top: n,
						behavior: "instant"
					});
				};
			})() : (() => {
				let e = { overflow: "hidden" };
				return !a && o > 0 && (e[C] = `${o}px`), A(i, e);
			})()];
			return () => {
				F.forEach((e) => e?.()), r.removeAttribute(aa);
			};
		}(t)
	}, $.set(t, n)), n.count++;
	let r = n, i = !1;
	return () => {
		i || (i = !0, r.count--, r.count === 0 && (r.cleanup(), $.delete(t)));
	};
}
export { N as _, cr as a, cn as c, an as d, nn as f, r as g, n as h, lr as i, sn as l, _ as m, ia as n, ln as o, lt as p, oi as r, un as s, sa as t, tn as u, ct as v, c as y };
