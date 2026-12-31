import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { C, Ct as f, Ft as k, G as i, I as a, J as o, M, Mt as B, N, Ot as K, Pt as V, Q as t, R, T, W, X, Y, Z, _, b, dt as x, et as S, g as n, gt as w, ht as m, jt as E, kt as D, mt as O, nt as r, ot as A, pt as j, rt, tt, ut as s, v, wt as P, xt as ne, y, yt as I } from "./version-DACXlq0M.js";
import { i as re, o as ie } from "./text-nqJFThPf.js";
import { i as L, s as ae } from "./environment-BuDlWuTc.js";
import { Ct as p, a as z, at as oe, c, d, dt as H, et as se, h, i as ce, l, n as G, r as le, s as ue, tt as de, u, vt as et } from "./use-locale-context-DAVljmS8.js";
import { u as te } from "./set-CS9mOGKh.js";
import { a as nt, c as ee, d as it, h as at, l as ot, n as st, o as ct, r as lt, s as ut, t as dt, u as en } from "./dist-Deds_QPC.js";
import { isClaimed as tn } from "../escape.js";
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/use-dialog-context.js
var [nn, q] = ue({ name: "DialogContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/dialog-content.svelte
rn = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function J(e, t) {
	D(t, !0);
	let n = _(t, "ref", 15, null), r = v(t, rn), a = q(), o = ut(), M = P(() => u(a().getContentProps(), o().getPresenceProps(), r));
	function B(e) {
		o().setNode(e);
	}
	var N = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), f();
		}
	}, V = Z(), C = O(V), R = (e) => {
		c(e, y({ as: "div" }, () => A(M), {
			[i()]: B,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, T = P(() => !o().unmounted);
	return W(C, (e) => {
		A(T) && e(R);
	}), X(e, V), K(N);
}
n(J, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/dialog-description.svelte
var an = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function on(e, t) {
	D(t, !0);
	let n = _(t, "ref", 15, null), r = v(t, an), i = q(), a = P(() => u(i().getDescriptionProps(), r));
	return c(e, y({ as: "p" }, () => A(a), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), K({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), f();
		}
	});
}
n(on, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/dialog-positioner.svelte
var sn = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function F(e, t) {
	D(t, !0);
	let n = _(t, "ref", 15, null), r = v(t, sn), i = q(), a = ut(), o = P(() => u(i().getPositionerProps(), r));
	var M = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), f();
		}
	}, B = Z(), N = O(B), V = (e) => {
		c(e, y({ as: "div" }, () => A(o), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, C = P(() => !a().unmounted);
	return W(N, (e) => {
		A(C) && e(V);
	}), X(e, B), K(M);
}
n(F, { ref: {} }, [], [], { mode: "open" });
var g = z("dialog").parts("trigger", "backdrop", "positioner", "content", "title", "description", "closeTrigger").build(), 
// ../../node_modules/.pnpm/@zag-js+dialog@1.43.3/node_modules/@zag-js/dialog/dist/dialog.dom.mjs
cn = (e) => e.ids?.positioner ?? `dialog:${e.id}:positioner`, ln = (e) => e.ids?.backdrop ?? `dialog:${e.id}:backdrop`, un = (e) => e.ids?.content ?? `dialog:${e.id}:content`, dn = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `dialog:${e.id}:trigger:${t}` : `dialog:${e.id}:trigger` : p(n) ? n(t) : n;
}, er = (e) => e.ids?.title ?? `dialog:${e.id}:title`, tr = (e) => e.ids?.description ?? `dialog:${e.id}:description`, nr = (e) => e.ids?.closeTrigger ?? `dialog:${e.id}:close`, U = (e) => e.getById(un(e)), rr = (e) => e.getById(dn(e)), Q = (e) => te(e.getRootNode(), `[data-scope="dialog"][data-part="trigger"]${de(e.id)}`), ir = (e, t) => t == null ? rr(e) ?? Q(e)[0] : e.getById(dn(e, t)), 
// ../../node_modules/.pnpm/@zag-js+dialog@1.43.3/node_modules/@zag-js/dialog/dist/dialog.machine.mjs
ar = oe({
	props({ props: e, scope: t }) {
		let n = e.role === "alertdialog", r = n ? () => ((e) => e.getById(nr(e)))(t) : void 0, i = typeof e.modal != "boolean" || e.modal;
		return {
			role: "dialog",
			modal: i,
			trapFocus: i,
			preventScroll: i,
			closeOnInteractOutside: i && !n,
			closeOnEscape: !0,
			restoreFocus: !0,
			initialFocusEl: r,
			...e
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e, prop: t, scope: n }) {
		return {
			rendered: e(() => ({ defaultValue: {
				title: !0,
				description: !0
			} })),
			triggerValue: e(() => ({
				defaultValue: t("defaultTriggerValue") ?? null,
				value: t("triggerValue"),
				onChange(e) {
					let r = t("onTriggerValueChange");
					r && r({
						value: e,
						triggerElement: ir(n, e)
					});
				}
			}))
		};
	},
	watch({ track: e, action: t, prop: n }) {
		e([() => n("open")], () => {
			t(["toggleVisibility"]);
		});
	},
	states: {
		open: {
			entry: ["checkRenderedElements", "setInitialFocus"],
			effects: [
				"trackDismissableElement",
				"trapFocus",
				"preventScroll",
				"hideContentBelow"
			],
			on: {
				"CONTROLLED.CLOSE": { target: "closed" },
				CLOSE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				TOGGLE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"TRIGGER_VALUE.SET": { actions: ["setTriggerValue"] }
			}
		},
		closed: { on: {
			"CONTROLLED.OPEN": { target: "open" },
			OPEN: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}],
			TOGGLE: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}],
			"TRIGGER_VALUE.SET": { actions: ["setTriggerValue"] }
		} }
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackDismissableElement({ scope: e, send: t, prop: n }) {
				return nt(() => U(e), {
					type: "dialog",
					defer: !0,
					pointerBlocking: n("modal"),
					layerStyleTargets: [() => ((e) => e.getById(ln(e)))(e), () => ((e) => e.getById(cn(e)))(e)],
					exclude: [rr(e), ...Q(e)].filter(Boolean),
					onInteractOutside(e) {
						n("onInteractOutside")?.(e), n("closeOnInteractOutside") || e.preventDefault();
					},
					persistentElements: n("persistentElements"),
					onFocusOutside: n("onFocusOutside"),
					onPointerDownOutside: n("onPointerDownOutside"),
					onRequestDismiss: n("onRequestDismiss"),
					onEscapeKeyDown(e) {
						n("onEscapeKeyDown")?.(e), n("closeOnEscape") || e.preventDefault();
					},
					onDismiss() {
						t({
							type: "CLOSE",
							src: "interact-outside"
						});
					}
				});
			},
			preventScroll({ scope: e, prop: t }) {
				if (t("preventScroll")) return dt(e.getDoc());
			},
			trapFocus({ scope: e, prop: t, context: n }) {
				return t("trapFocus") ? st(() => U(e), {
					preventScroll: !0,
					returnFocusOnDeactivate: !!t("restoreFocus"),
					initialFocus: () => at({
						root: U(e),
						getInitialEl: t("initialFocusEl")
					}),
					setReturnFocus: (r) => {
						let i = t("finalFocusEl")?.();
						if (i) return i;
						let a = n.get("triggerValue");
						if (a) {
							let t = ir(e, a);
							if (t) return t;
						}
						return Q(e)[0] || r;
					},
					getShadowRoot: !0
				}) : void 0;
			},
			hideContentBelow({ scope: e, prop: t }) {
				return t("modal") ? lt(() => [U(e)], { defer: !0 }) : void 0;
			}
		},
		actions: {
			setInitialFocus({ prop: e, scope: t }) {
				e("trapFocus") || h(() => {
					at({
						root: U(t),
						getInitialEl: e("initialFocusEl")
					})?.focus({ preventScroll: !0 });
				});
			},
			checkRenderedElements({ context: e, scope: t }) {
				h(() => {
					e.set("rendered", {
						title: !!((e) => e.getById(er(e)))(t),
						description: !!((e) => e.getById(tr(e)))(t)
					});
				});
			},
			invokeOnClose({ prop: e }) {
				e("onOpenChange")?.({ open: !1 });
			},
			invokeOnOpen({ prop: e }) {
				e("onOpenChange")?.({ open: !0 });
			},
			setTriggerValue({ context: e, event: t }) {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			toggleVisibility({ prop: e, send: t, event: n }) {
				t({
					type: e("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: n
				});
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/use-dialog.svelte.js
or = (e) => {
	let t = ce(), n = G(), r = P(() => {
		let r = et(e) || {};
		return {
			getRootNode: t().getRootNode,
			dir: n().dir,
			...r
		};
	}), i = l(ar, () => A(r)), a = P(() => (
	// ../../node_modules/.pnpm/@zag-js+dialog@1.43.3/node_modules/@zag-js/dialog/dist/dialog.connect.mjs
	function(e, t) {
		let { state: n, send: r, context: i, prop: a, scope: o } = e, M = a("aria-label"), B = n.matches("open"), N = i.get("triggerValue");
		return {
			open: B,
			setOpen(e) {
				n.matches("open") !== e && r({ type: e ? "OPEN" : "CLOSE" });
			},
			triggerValue: N,
			setTriggerValue(e) {
				r({
					type: "TRIGGER_VALUE.SET",
					value: e
				});
			},
			getTriggerProps(e = {}) {
				let { value: n } = e, i = n != null && N === n;
				return t.button({
					...g.trigger.attrs,
					dir: a("dir"),
					id: dn(o, n),
					"data-ownedby": o.id,
					"data-value": n,
					"aria-haspopup": "dialog",
					type: "button",
					"aria-expanded": n == null ? B : B && i,
					"data-state": B ? "open" : "closed",
					"aria-controls": un(o),
					"data-current": se(i),
					onClick(e) {
						e.defaultPrevented || r({
							type: B && n != null && !i ? "TRIGGER_VALUE.SET" : "TOGGLE",
							value: n
						});
					}
				});
			},
			getBackdropProps() {
				return t.element({
					...g.backdrop.attrs,
					dir: a("dir"),
					hidden: !B,
					id: ln(o),
					"data-state": B ? "open" : "closed"
				});
			},
			getPositionerProps() {
				return t.element({
					...g.positioner.attrs,
					dir: a("dir"),
					id: cn(o),
					style: H({ pointerEvents: !B || !a("modal") ? "none" : void 0 })
				});
			},
			getContentProps() {
				let e = i.get("rendered");
				return t.element({
					...g.content.attrs,
					dir: a("dir"),
					role: a("role"),
					hidden: !B,
					id: un(o),
					tabIndex: -1,
					"data-state": B ? "open" : "closed",
					"aria-modal": a("modal"),
					"aria-label": M || void 0,
					"aria-labelledby": M || !e.title ? void 0 : er(o),
					"aria-describedby": e.description ? tr(o) : void 0,
					style: H({ pointerEvents: a("modal") ? void 0 : "auto" })
				});
			},
			getTitleProps() {
				return t.element({
					...g.title.attrs,
					dir: a("dir"),
					id: er(o)
				});
			},
			getDescriptionProps() {
				return t.element({
					...g.description.attrs,
					dir: a("dir"),
					id: tr(o)
				});
			},
			getCloseTriggerProps() {
				return t.button({
					...g.closeTrigger.attrs,
					dir: a("dir"),
					id: nr(o),
					type: "button",
					onClick(e) {
						e.defaultPrevented || (e.stopPropagation(), r({ type: "CLOSE" }));
					}
				});
			}
		};
	})(i, d));
	return () => A(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/dialog-root.svelte
sr = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"open",
	"children"
]);
function cr(e, t) {
	let n = S();
	D(t, !0);
	let r = _(t, "open", 15), i = _(t, "children", 7), a = v(t, sr), M = P(() => ee(a)), B = P(() => k(A(M), 2)), N = P(() => A(B)[0]), C = P(() => A(B)[1]), R = P(() => it(A(N))), T = P(() => k(A(R), 1)), W = P(() => A(T)[0]), Y = P(() => ({
		...A(C),
		id: A(C).id ?? n,
		open: r(),
		onOpenChange(e) {
			A(C).onOpenChange?.(e), r() !== void 0 && r(e.open);
		}
	})), b = or(() => A(Y)), x = P(() => ({
		...A(N),
		present: b().open
	})), w = ot(() => A(x));
	nn(b), en(() => A(W)), ct(w);
	var m = {
		get open() {
			return r();
		},
		set open(e) {
			r(e), f();
		},
		get children() {
			return i();
		},
		set children(e) {
			i(e), f();
		}
	}, E = Z(), j = O(E);
	return o(j, () => i() ?? V), X(e, E), K(m);
}
n(cr, {
	open: {},
	children: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/dialog/dialog-title.svelte
var lr = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ur(e, t) {
	D(t, !0);
	let n = _(t, "ref", 15, null), r = v(t, lr), i = q(), a = P(() => u(i().getTitleProps(), r));
	return c(e, y({ as: "h2" }, () => A(a), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), K({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), f();
		}
	});
}
n(ur, { ref: {} }, [], [], { mode: "open" });
// src/kit/Confirm.svelte
var dr = /* @__PURE__ */ e({ default: () => $ }), ei = t("<p part=\"message\" class=\"svelte-1fchw0y\"> </p>"), ti = t("<p part=\"impact\" class=\"svelte-1fchw0y\"> </p>"), ni = t("<div><!> <!></div>"), ri = t("<!> <!> <footer part=\"actions\" class=\"svelte-1fchw0y\"><button type=\"button\" part=\"cancel\" class=\"af-button\"> </button> <button type=\"button\" part=\"confirm\"> </button></footer>", 1), ii = t("<dialog><!></dialog>"), ai = t("<!> <!>", 1), oi = {
	hash: "svelte-1fchw0y",
	code: ":host {display:contents;}dialog.svelte-1fchw0y {border:0;padding:0;background:transparent;max-width:calc(100vw - 32px);overflow:visible;}dialog.svelte-1fchw0y::backdrop {background:rgb(0 0 0 / 0.5);}p.svelte-1fchw0y {margin:0;}footer.svelte-1fchw0y {display:flex;justify-content:flex-end;gap:8px;}[data-scope='dialog'][data-part='content'] {box-sizing:border-box;display:grid;gap:16px;width:calc(100vw - 32px);padding:24px;border-radius:var(--k-radius);background-color:var(--k-bg);color:var(--k-fg);box-shadow:0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);}[data-scope='dialog'][data-part='title'] {margin:0;font-size:18px;font-weight:600;line-height:28px;}.description.svelte-1fchw0y {display:grid;gap:8px;margin-top:-10px;font-size:14px;line-height:20px;}[part='message'].svelte-1fchw0y {color:var(--k-muted);}[part='impact'].svelte-1fchw0y {color:var(--k-fg);font-weight:500;}\n  @media (min-width: 40rem) {[data-scope='dialog'][data-part='content'] {max-width:512px;} }\n  @media not (min-width: 40rem) {footer.svelte-1fchw0y {flex-direction:column-reverse;} }"
};
function $(e, t) {
	D(t, !0), a(e, oi);
	let n = _(t, "open", 7, !1), r = _(t, "heading", 7, ""), i = _(t, "message", 7, ""), o = _(t, "confirmLabel", 7, null), S = _(t, "danger", 7, !1), k = _(t, "impact", 7, null), v = _(t, "busy", 7, !1), y = _(t, "locale", 7, null), p = _(t, "strings", 7, null), z = t.$$host, oe = P(() => re(y(), p() ?? void 0)), c = ne(null), d = ne(!1), H = !1, se = ae(z);
	x(() => se(A(c), !!n())), x(() => {
		n() && I(d, !1);
	}), x(() => {
		let e = !!v();
		H && !e && I(d, !1), H = e;
	});
	function h() {
		A(d) || v() || (I(d, !0), L(z, "confirm", {}));
	}
	var ce = {
		get open() {
			return n();
		},
		set open(e = !1) {
			n(e), f();
		},
		get heading() {
			return r();
		},
		set heading(e = "") {
			r(e), f();
		},
		get message() {
			return i();
		},
		set message(e = "") {
			i(e), f();
		},
		get confirmLabel() {
			return o();
		},
		set confirmLabel(e = null) {
			o(e), f();
		},
		get danger() {
			return S();
		},
		set danger(e = !1) {
			S(e), f();
		},
		get impact() {
			return k();
		},
		set impact(e = null) {
			k(e), f();
		},
		get busy() {
			return v();
		},
		set busy(e = !1) {
			v(e), f();
		},
		get locale() {
			return y();
		},
		set locale(e = null) {
			y(e), f();
		},
		get strings() {
			return p();
		},
		set strings(e = null) {
			p(e), f();
		}
	}, l = ai(), G = O(l);
	ie(G, {});
	var ue = w(G, 2);
	return le(ue, {
		value: () => z.shadowRoot,
		children: (e, t) => {
			var a = Z(), K = O(a);
			R(K, () => cr, (e, t) => {
				t(e, {
					get open() {
						return !!n();
					},
					set open(e) {},
					modal: !1,
					preventScroll: !0,
					closeOnInteractOutside: !1,
					role: "alertdialog",
					onEscapeKeyDown: (e) => {
						tn(e) && e.defaultPrevented && L(z, "cancel", { reason: "escape" });
					},
					onOpenChange: (e) => {
						e.open || L(z, "cancel", { reason: "escape" });
					},
					children: (e, t) => {
						var n = Z(), a = O(n);
						{
							let e = (e, t = V) => {
								var n = ii(), a = (e) => e.preventDefault();
								C(n, (e) => ({
									...e,
									class: "af-kit",
									oncancel: a
								}), [() => t()()], void 0, void 0, "svelte-1fchw0y");
								var K = j(n);
								R(K, () => J, (e, t) => {
									t(e, {
										part: "content",
										class: "af-overlay dialog",
										"aria-modal": "true",
										children: (e, t) => {
											var n = ri(), a = O(n);
											R(a, () => ur, (e, t) => {
												t(e, {
													part: "heading",
													children: (e, t) => {
														E();
														var n = tt();
														s(() => Y(n, r() ?? "")), X(e, n);
													},
													$$slots: { default: !0 }
												});
											});
											var K = w(a, 2), _ = (e) => {
												var t = Z(), n = O(t);
												{
													let e = (e, t = V) => {
														var n = ni();
														C(n, (e) => ({
															...e,
															class: "description"
														}), [() => t()()], void 0, void 0, "svelte-1fchw0y");
														var r = j(n), a = (e) => {
															var t = ei(), n = m(t, !0);
															s(() => Y(n, i())), X(e, t);
														};
														W(r, (e) => {
															i() && e(a);
														});
														var o = w(r, 2), M = (e) => {
															var t = ti(), n = m(t, !0);
															s(() => Y(n, k())), X(e, t);
														};
														W(o, (e) => {
															k() && e(M);
														}), B(n), X(e, n);
													};
													R(n, () => on, (t, n) => {
														n(t, {
															asChild: e,
															$$slots: { asChild: !0 }
														});
													});
												}
												X(e, t);
											};
											W(K, (e) => {
												(i() || k()) && e(_);
											});
											var b = w(K, 2), x = j(b), f = m(x, !0), D = w(x, 2), P = m(D, !0);
											B(b), s(() => {
												Y(f, A(oe).cancel), M(D, 1, N(S() ? "af-button danger" : "af-button primary")), T(D, "aria-disabled", A(d) || v() ? "true" : void 0), Y(P, o() || A(oe).confirm);
											}), rt("click", x, () => L(z, "cancel", { reason: "close-button" })), rt("click", D, h), X(e, n);
										},
										$$slots: { default: !0 }
									});
								}), B(n), b(n, (e) => I(c, e), () => A(c)), X(e, n);
							};
							R(a, () => F, (t, n) => {
								n(t, {
									asChild: e,
									$$slots: { asChild: !0 }
								});
							});
						}
						X(e, n);
					},
					$$slots: { default: !0 }
				});
			}), X(e, a);
		},
		$$slots: { default: !0 }
	}), X(e, l), K(ce);
}
r(["click"]), n($, {
	open: { type: "Boolean" },
	heading: {
		attribute: "heading",
		type: "String"
	},
	message: {
		attribute: "message",
		type: "String"
	},
	confirmLabel: {
		attribute: "confirm-label",
		type: "String"
	},
	danger: {
		attribute: "danger",
		type: "Boolean"
	},
	impact: {
		attribute: "impact",
		type: "String"
	},
	busy: { type: "Boolean" },
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
export { F as a, cr as i, dr as n, J as o, ur as r, $ as t };
