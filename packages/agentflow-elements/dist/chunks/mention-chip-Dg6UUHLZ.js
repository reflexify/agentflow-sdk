import { Ct as s, Ft as _, I as E, J as ne, Mt as i, Ot as a, Pt as o, Q as e, R as c, T as l, W as u, X as d, Z as f, _ as p, b, dt as h, et as F, g as t, gt as w, j, kt as m, mt as x, ot as S, pt as C, ut as ee, v, wt as T, xt as te, y, yt as D } from "./version-DACXlq0M.js";
import { Et as O, I, M, a as n, at as r, b as A, c as N, d as re, dt as ie, et as P, g, h as ae, i as oe, l as se, lt as ce, n as le, o as ue, p as de, pt as et, r as tt, s as k, tt as L, u as R, v as z, vt as nt } from "./use-locale-context-DAVljmS8.js";
import { d as rt, l as B, r as V } from "./set-CS9mOGKh.js";
// ../../node_modules/.pnpm/@zag-js+utils@1.43.3/node_modules/@zag-js/utils/dist/number.mjs
var { floor: it, abs: at, round: ot, min: st, max: ct, pow: lt, sign: ut } = Math, H = (e) => ((e) => Number.isNaN(e))(e) ? 0 : e, dt = (e, t) => (e % t + t) % t, en = (e, t) => H(e) >= t, tn = (e, t) => H(e) <= t, nn = (e, t, n) => {
	let r = H(e);
	return (t == null || r >= t) && (n == null || r <= n);
}, U = (e, t, n) => st(ct(H(e), t), n), rn = (e, t) => typeof t == "number" ? it(e * t + .5) / t : ot(e), an = (e) => {
	if (!Number.isFinite(e)) return 0;
	let t = 1, n = 0;
	for (; Math.round(e * t) / t !== e;) t *= 10, n += 1;
	return n;
}, on = (e, t, n) => {
	let r = t === "+" ? e + n : e - n;
	if (e % 1 != 0 || n % 1 != 0) {
		let i = 10 ** Math.max(an(e), an(n));
		e = Math.round(e * i), n = Math.round(n * i), r = t === "+" ? e + n : e - n, r /= i;
	}
	return r;
}, sn = (e, t) => on(H(e), "+", t), cn = (e, t) => on(H(e), "-", t), W = (e) => typeof e == "number" ? `${e}px` : e, 
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/text-selection.mjs
G = "default", ln = "", un = /* @__PURE__ */ new WeakMap();
function dn(e = {}) {
	let { target: t, doc: n } = e, r = n ?? document, i = r.documentElement;
	return M() ? (G === "default" && (ln = i.style.webkitUserSelect, i.style.webkitUserSelect = "none"), G = "disabled") : t && (un.set(t, t.style.userSelect), t.style.userSelect = "none"), () => er({
		target: t,
		doc: r
	});
}
function er(e = {}) {
	let { target: t, doc: n } = e, r = (n ?? document).documentElement;
	if (M()) {
		if (G !== "disabled") return;
		G = "restoring", setTimeout(() => {
			de(() => {
				G === "restoring" && (r.style.webkitUserSelect === "none" && (r.style.webkitUserSelect = ln || ""), ln = "", G = "default");
			});
		}, 300);
	} else if (t && un.has(t)) {
		let e = un.get(t);
		t.style.userSelect === "none" && (t.style.userSelect = e ?? ""), t.getAttribute("style") === "" && t.removeAttribute("style"), un.delete(t);
	}
}
function tr(e = {}) {
	let { defer: t, target: n, ...r } = e, i = t ? ae : (e) => e(), a = [];
	return a.push(i(() => {
		let e = typeof n == "function" ? n() : n;
		a.push(dn({
			...r,
			target: e
		}));
	})), () => {
		a.forEach((e) => e?.());
	};
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/pointer-move.mjs
function nr(e, t) {
	let { onPointerMove: n, onPointerUp: r } = t, i = (e) => {
		let t = z(e);
		Math.sqrt(t.x ** 2 + t.y ** 2) < (e.pointerType === "touch" ? 10 : 5) || (e.pointerType === "mouse" && e.buttons === 0 ? a(e) : n({
			point: t,
			event: e
		}));
	}, a = (e) => {
		let t = z(e);
		r({
			point: t,
			event: e
		});
	}, o = [
		g(e, "pointermove", i, !1),
		g(e, "pointerup", a, !1),
		g(e, "pointercancel", a, !1),
		g(e, "contextmenu", a, !1),
		tr({ doc: e })
	];
	return () => {
		o.forEach((e) => e());
	};
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/use-scroll-area-context.js
var [rr, K] = k({
	name: "ScrollAreaContext",
	hookName: "useScrollAreaContext",
	providerName: "<ScrollAreaProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-content.svelte
ir = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ar(e, t) {
	m(t, !0);
	let n = p(t, "ref", 15, null), r = v(t, ir), i = K(), o = T(() => R(i().getContentProps(), r));
	return N(e, y({ as: "div" }, () => S(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), a({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), s();
		}
	});
}
t(ar, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-corner.svelte
var or = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sr(e, t) {
	m(t, !0);
	let n = p(t, "ref", 15, null), r = v(t, or), i = K(), o = T(() => R(i().getCornerProps(), r));
	return N(e, y({ as: "div" }, () => S(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), a({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), s();
		}
	});
}
t(sr, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/chunk-QZ7TP4HQ.mjs
var cr = Object.defineProperty, lr = (e, t, n) => ((e, t, n) => t in e ? cr(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n)(e, typeof t == "symbol" ? t : t + "", n), q = n("scroll-area").parts("root", "viewport", "content", "scrollbar", "thumb", "corner").build(), 
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/scroll-area.dom.mjs
J = (e) => e.ids?.root ?? `scroll-area-${e.id}`, ur = (e) => e.ids?.viewport ?? `scroll-area-${e.id}:viewport`, dr = (e) => e.ids?.content ?? `scroll-area-${e.id}:content`, ei = (e) => e.getById(J(e)), Y = (e) => e.getById(ur(e)), X = (e) => B(ei(e), `[data-part=scrollbar][data-orientation=horizontal]${L(J(e))}`), Z = (e) => B(ei(e), `[data-part=scrollbar][data-orientation=vertical]${L(J(e))}`), ti = (e) => B(X(e), `[data-part=thumb][data-orientation=horizontal]${L(J(e))}`), ni = (e) => B(Z(e), `[data-part=thumb][data-orientation=vertical]${L(J(e))}`), ri = {
	x: 0,
	y: 0
}, 
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/smooth-scroll.mjs
ii = 300, ai = (e) => e * (2 - e);
function oi(e, t = {}) {
	let { top: n, left: r, duration: i = ii, easing: a = ai, onComplete: o } = t;
	if (!e) return;
	let s = {
		startTime: 0,
		startScrollTop: e.scrollTop,
		startScrollLeft: e.scrollLeft,
		targetScrollTop: n ?? e.scrollTop,
		targetScrollLeft: r ?? e.scrollLeft
	}, c = !1, l = () => {
		s.rafId &&= (cancelAnimationFrame(s.rafId), void 0), c = !0;
	}, u = (t) => {
		if (c) return;
		s.startTime === 0 && (s.startTime = t);
		let n = t - s.startTime, r = Math.min(n / i, 1), l = a(r), d = s.targetScrollTop - s.startScrollTop, f = s.targetScrollLeft - s.startScrollLeft;
		e.scrollTop = s.startScrollTop + d * l, e.scrollLeft = s.startScrollLeft + f * l, r < 1 ? s.rafId = requestAnimationFrame(u) : o?.();
	};
	return s.rafId = requestAnimationFrame(u), l;
}
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/scroll-to.mjs
function si(e, t = {}) {
	if (!e) return;
	let { top: n, left: r, behavior: i = "smooth", easing: a, duration: o } = t;
	if (i === "smooth") oi(e, {
		top: n,
		left: r,
		easing: a,
		duration: o
	});
	else {
		let t = ie({
			behavior: i,
			top: n,
			left: r
		});
		e.scrollTo(t);
	}
}
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/scroll-to-edge.mjs
function ci(e, t, n, r = "smooth", i, a) {
	if (!e) return;
	let o = e.scrollWidth - e.clientWidth, s = e.scrollHeight - e.clientHeight, c = n === "rtl", l, u;
	switch (t) {
		case "top":
			l = 0;
			break;
		case "bottom":
			l = s;
			break;
		case "left":
			u = c && e.scrollLeft <= 0 ? -o : 0;
			break;
		case "right": u = c && e.scrollLeft <= 0 ? 0 : o;
	}
	if (r === "smooth") oi(e, {
		top: l,
		left: u,
		easing: i,
		duration: a
	});
	else {
		let t = ie({
			left: u,
			top: l,
			behavior: r
		});
		e.scrollTo(t);
	}
}
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/scroll-offset.mjs
function Q(e, t, n) {
	if (!e) return 0;
	let r = rt(e), i = n === "x" ? "Inline" : "Block";
	return n === "x" && t === "margin" ? parseFloat(r[`${t}InlineStart`]) * 2 : parseFloat(r[`${t}${i}Start`]) + parseFloat(r[`${t}${i}End`]);
}
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/scroll-sides.mjs
function li(e, t) {
	let n = e.scrollTop, r = e.scrollLeft, i = t === "rtl", a = e.scrollHeight - e.clientHeight > 1, o = e.scrollWidth - e.clientWidth > 1, s = e.scrollWidth - e.clientWidth, c = e.scrollHeight - e.clientHeight, l = !1, u = !1, d = !1, f = !1;
	return o && (i && r <= 0 ? (l = Math.abs(r) >= s - 1, u = Math.abs(r) <= 1) : (l = r <= 1, u = r >= s - 1)), a && (d = n <= 1, f = n >= c - 1), {
		top: d,
		right: u,
		bottom: f,
		left: l
	};
}
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/timeout.mjs
var $ = 0, ui = class {
	constructor() {
		lr(this, "currentId", $), lr(this, "clear", () => {
			this.currentId !== $ && (clearTimeout(this.currentId), this.currentId = $);
		}), lr(this, "disposeEffect", () => this.clear);
	}
	start(e, t) {
		this.clear(), this.currentId = setTimeout(() => {
			this.currentId = $, t();
		}, e);
	}
	isStarted() {
		return this.currentId !== $;
	}
}, 
// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/scroll-area.machine.mjs
di = 20, ea = 1e3, ta = r({
	props({ props: e }) {
		return ce(e, ["id"]), e;
	},
	context({ bindable: e }) {
		return {
			scrollingX: e(() => ({ defaultValue: !1 })),
			scrollingY: e(() => ({ defaultValue: !1 })),
			hovering: e(() => ({ defaultValue: !1 })),
			dragging: e(() => ({ defaultValue: !1 })),
			touchModality: e(() => ({ defaultValue: !1 })),
			atSides: e(() => ({ defaultValue: {
				top: !0,
				right: !1,
				bottom: !1,
				left: !0
			} })),
			cornerSize: e(() => ({ defaultValue: {
				width: 0,
				height: 0
			} })),
			thumbSize: e(() => ({ defaultValue: {
				width: 0,
				height: 0
			} })),
			hiddenState: e(() => ({
				defaultValue: {
					scrollbarYHidden: !1,
					scrollbarXHidden: !1,
					cornerHidden: !1
				},
				hash(e) {
					return `Y:${e.scrollbarYHidden} X:${e.scrollbarXHidden} C:${e.cornerHidden}`;
				}
			}))
		};
	},
	refs() {
		return {
			orientation: "vertical",
			scrollPosition: {
				x: 0,
				y: 0
			},
			scrollYTimeout: new ui(),
			scrollXTimeout: new ui(),
			scrollEndTimeout: new ui(),
			startX: 0,
			startY: 0,
			startScrollTop: 0,
			startScrollLeft: 0,
			programmaticScroll: !0
		};
	},
	initialState() {
		return "idle";
	},
	watch({ track: e, prop: t, context: n, send: r }) {
		e([() => t("dir"), () => n.hash("hiddenState")], () => {
			r({ type: "thumb.measure" });
		});
	},
	effects: [
		"trackContentResize",
		"trackViewportVisibility",
		"trackWheelEvent"
	],
	entry: ["checkHovering"],
	exit: ["clearTimeouts"],
	on: {
		"thumb.measure": { actions: ["setThumbSize"] },
		"viewport.scroll": { actions: [
			"setThumbSize",
			"setScrolling",
			"setProgrammaticScroll"
		] },
		"root.pointerenter": { actions: ["setTouchModality", "setHovering"] },
		"root.pointerdown": { actions: ["setTouchModality"] },
		"root.pointerleave": { actions: ["clearHovering"] }
	},
	states: {
		idle: { on: {
			"scrollbar.pointerdown": {
				target: "dragging",
				actions: ["scrollToPointer", "startDragging"]
			},
			"thumb.pointerdown": {
				target: "dragging",
				actions: ["startDragging"]
			}
		} },
		dragging: {
			effects: ["trackPointerMove"],
			on: {
				"thumb.pointermove": { actions: ["setDraggingScroll"] },
				"scrollbar.pointerup": {
					target: "idle",
					actions: ["stopDragging"]
				},
				"thumb.pointerup": {
					target: "idle",
					actions: ["clearScrolling", "stopDragging"]
				}
			}
		}
	},
	implementations: {
		actions: {
			setTouchModality({ context: e, event: t }) {
				e.set("touchModality", t.pointerType === "touch");
			},
			setHovering({ context: e }) {
				e.set("hovering", !0);
			},
			clearHovering({ context: e }) {
				e.set("hovering", !1);
			},
			setProgrammaticScroll({ refs: e }) {
				e.get("scrollEndTimeout").start(100, () => {
					e.set("programmaticScroll", !0);
				});
			},
			clearScrolling({ context: e, event: t }) {
				e.set(t.orientation === "vertical" ? "scrollingY" : "scrollingX", !1);
			},
			setThumbSize({ context: e, scope: t, prop: n }) {
				let r = Y(t);
				if (!r) return;
				let i = r.scrollHeight, a = r.scrollWidth;
				if (i === 0 || a === 0) return;
				let o = Z(t), s = X(t), c = ni(t), l = ti(t), u = r.clientHeight, d = r.clientWidth, f = r.scrollTop, p = r.scrollLeft, b = u >= i, h = d >= a, F = d / a, _ = u / i, w = h ? 0 : d, j = b ? 0 : u, m = Q(s, "padding", "x"), x = Q(o, "padding", "y"), S = Q(l, "margin", "x"), C = Q(c, "margin", "y"), ee = w - m - S, v = j - x - C, T = s ? Math.min(s.offsetWidth, ee) : ee, te = o ? Math.min(o.offsetHeight, v) : v, y = Math.max(di, T * F), D = Math.max(di, te * _);
				if (e.set("thumbSize", (e) => e.height === D && e.width === y ? e : {
					width: y,
					height: D
				}), o && c) {
					let e = o.offsetHeight - D - x - C, t = f / (i - u), n = Math.min(e, Math.max(0, t * e));
					c.style.transform = `translate3d(0,${n}px,0)`;
				}
				if (s && l) {
					let e = s.offsetWidth - y - m - S, t = p / (a - d), r = n("dir") === "rtl" ? U(t * e, -e, 0) : U(t * e, 0, e);
					l.style.transform = `translate3d(${r}px,0,0)`;
				}
				if (B(ei(t), `[data-part=corner]${L(J(t))}`)) {
					if (h || b) e.set("cornerSize", {
						width: 0,
						height: 0
					});
					else if (!h && !b) {
						let t = o?.offsetWidth || 0, n = s?.offsetHeight || 0;
						e.set("cornerSize", {
							width: t,
							height: n
						});
					}
				}
				e.set("hiddenState", (e) => {
					let t = b || h;
					return e.scrollbarYHidden === b && e.scrollbarXHidden === h && e.cornerHidden === t ? e : {
						scrollbarYHidden: b,
						scrollbarXHidden: h,
						cornerHidden: t
					};
				}), e.set("atSides", (e) => {
					let t = li(r, n("dir"));
					return O(e, t) ? e : t;
				});
				let I = Math.max(0, i - u), M = Math.max(0, a - d), E = 0, ne = 0;
				h || (E = n("dir") === "rtl" ? U(-p, 0, M) : U(p, 0, M), ne = M - E);
				let A = b ? 0 : U(f, 0, I), N = b ? 0 : I - A;
				V(r, "--scroll-area-overflow-x-start", `${E}px`), V(r, "--scroll-area-overflow-x-end", `${ne}px`), V(r, "--scroll-area-overflow-y-start", `${A}px`), V(r, "--scroll-area-overflow-y-end", `${N}px`);
			},
			checkHovering({ scope: e, context: t }) {
				Y(e)?.matches(":hover") && t.set("hovering", !0);
			},
			setScrolling({ event: e, refs: t, context: n, prop: r }) {
				let i = {
					x: e.target.scrollLeft,
					y: e.target.scrollTop
				}, a = t.get("scrollPosition"), o = i.x - a.x, s = i.y - a.y;
				t.set("scrollPosition", i), n.set("atSides", (t) => {
					let n = li(e.target, r("dir"));
					return O(t, n) ? t : n;
				}), s !== 0 && (n.set("scrollingY", !0), t.get("scrollYTimeout").start(ea, () => {
					n.set("scrollingY", !1);
				})), o !== 0 && (n.set("scrollingX", !0), t.get("scrollXTimeout").start(ea, () => {
					n.set("scrollingX", !1);
				}));
			},
			scrollToPointer({ event: e, scope: t, prop: n }) {
				let r = Y(t);
				if (!r) return;
				let i = ni(t), a = Z(t), o = ti(t), s = X(t), c = e.point;
				if (i && a && e.orientation === "vertical") {
					let e = Q(i, "margin", "y"), t = Q(a, "padding", "y"), n = i.offsetHeight, o = a.getBoundingClientRect(), s = c.y - o.top - n / 2 - t + e / 2, l = r.scrollHeight, u = r.clientHeight;
					r.scrollTop = s / (a.offsetHeight - n - t - e) * (l - u);
				}
				if (o && s && e.orientation === "horizontal") {
					let e = Q(o, "margin", "x"), t = Q(s, "padding", "x"), i = o.offsetWidth, a = s.getBoundingClientRect(), l = c.x - a.left - i / 2 - t + e / 2, u = r.scrollWidth, d = r.clientWidth, f = l / (s.offsetWidth - i - t - e), p;
					n("dir") === "rtl" ? (p = (1 - f) * (u - d), r.scrollLeft <= 0 && (p = -p)) : p = f * (u - d), r.scrollLeft = p;
				}
			},
			startDragging({ event: e, refs: t, scope: n }) {
				t.set("startX", e.point.x), t.set("startY", e.point.y), t.set("orientation", e.orientation);
				let r = Y(n);
				r && (t.set("startScrollTop", r.scrollTop), t.set("startScrollLeft", r.scrollLeft));
			},
			setDraggingScroll({ event: e, refs: t, scope: n, context: r }) {
				let i = t.get("startY"), a = t.get("startX"), o = t.get("startScrollTop"), s = t.get("startScrollLeft"), c = e.point, l = c.y - i, u = c.x - a, d = Y(n);
				if (!d) return;
				let f = d.scrollHeight, p = d.clientHeight, b = d.scrollWidth, h = d.clientWidth, F = t.get("orientation"), _ = ni(n), w = Z(n);
				if (_ && w && F === "vertical") {
					let e = Q(w, "padding", "y"), n = Q(_, "margin", "y"), i = _.offsetHeight;
					d.scrollTop = o + l / (w.offsetHeight - i - e - n) * (f - p), r.set("scrollingY", !0), t.get("scrollYTimeout").start(ea, () => {
						r.set("scrollingY", !1);
					});
				}
				let j = ti(n), m = X(n);
				if (j && m && F === "horizontal") {
					let e = Q(m, "padding", "x"), n = Q(j, "margin", "x"), i = j.offsetWidth;
					d.scrollLeft = s + u / (m.offsetWidth - i - e - n) * (b - h), r.set("scrollingX", !0), t.get("scrollXTimeout").start(ea, () => {
						r.set("scrollingX", !1);
					});
				}
			},
			stopDragging({ refs: e }) {
				e.set("orientation", null);
			},
			clearTimeouts({ refs: e }) {
				e.get("scrollYTimeout").clear(), e.get("scrollXTimeout").clear(), e.get("scrollEndTimeout").clear();
			}
		},
		effects: {
			trackContentResize({ scope: e, send: t }) {
				let n = e.getById(dr(e)), r = ei(e);
				if (!n || !r) return;
				let i = new (e.getWin()).ResizeObserver(() => {
					setTimeout(() => {
						t({ type: "thumb.measure" });
					}, 1);
				});
				return i.observe(n), i.observe(r), () => {
					i.disconnect();
				};
			},
			trackViewportVisibility({ scope: e, send: t }) {
				let n = e.getWin(), r = Y(e);
				if (!r) return;
				let i = new n.IntersectionObserver((e) => {
					e.forEach((e) => {
						e.intersectionRatio > 0 && (t({ type: "thumb.measure" }), i.disconnect());
					});
				});
				return i.observe(r), () => {
					i.disconnect();
				};
			},
			trackWheelEvent({ scope: e }) {
				let t = Z(e), n = X(e);
				if (!t && !n) return;
				let r = (t) => {
					let n = Y(e);
					if (!n || t.ctrlKey) return;
					let r = t.currentTarget.dataset.orientation;
					if (r === "vertical") {
						let e = n.scrollHeight > n.clientHeight, r = n.scrollTop === 0 && t.deltaY < 0, i = n.scrollTop === n.scrollHeight - n.clientHeight && t.deltaY > 0;
						if (!e || t.deltaY === 0 || r || i) return;
						t.preventDefault(), n.scrollTop += t.deltaY;
					} else if (r === "horizontal") {
						let e = n.scrollWidth > n.clientWidth, r = n.scrollLeft === 0 && t.deltaX < 0, i = n.scrollLeft === n.scrollWidth - n.clientWidth && t.deltaX > 0;
						if (!e || t.deltaX === 0 || r || i) return;
						t.preventDefault(), n.scrollLeft += t.deltaX;
					}
				};
				return et(t && g(t, "wheel", r, { passive: !1 }), n && g(n, "wheel", r, { passive: !1 }));
			},
			trackPointerMove({ scope: e, send: t, refs: n }) {
				let r = e.getDoc(), i = n.get("orientation");
				return nr(r, {
					onPointerMove({ point: e }) {
						t({
							type: "thumb.pointermove",
							orientation: i,
							point: e
						});
					},
					onPointerUp() {
						t({
							type: "thumb.pointerup",
							orientation: i
						});
					}
				});
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/use-scroll-area.svelte.js
na = (e = {}) => {
	let t = oe(), n = le(), r = T(() => {
		let r = nt(e);
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = se(ta, () => S(r)), a = T(() => (
	// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/scroll-area.connect.mjs
	function(e, t) {
		let { state: n, send: r, context: i, prop: a, scope: o } = e, s = n.matches("dragging"), c = i.get("hovering"), l = i.get("cornerSize"), u = i.get("thumbSize"), d = i.get("hiddenState"), f = i.get("atSides");
		return {
			isAtTop: f.top,
			isAtBottom: f.bottom,
			isAtLeft: f.left,
			isAtRight: f.right,
			hasOverflowX: !d.scrollbarXHidden,
			hasOverflowY: !d.scrollbarYHidden,
			getScrollProgress() {
				return (
				// ../../node_modules/.pnpm/@zag-js+scroll-area@1.43.3/node_modules/@zag-js/scroll-area/dist/utils/scroll-progress.mjs
				function(e, t) {
					if (!e) return ri;
					let n = 0, r = 0, i = e.scrollWidth - e.clientWidth;
					i > t && (n = Math.min(1, Math.max(0, e.scrollLeft / i)));
					let a = e.scrollHeight - e.clientHeight;
					return a > t && (r = Math.min(1, Math.max(0, e.scrollTop / a))), {
						x: n,
						y: r
					};
				})(Y(o), 0);
			},
			scrollToEdge(e) {
				let { edge: t, behavior: n } = e;
				return ci(Y(o), t, a("dir"), n);
			},
			scrollTo(e) {
				return si(Y(o), e);
			},
			getScrollbarState(e) {
				let t = e.orientation === "horizontal";
				return {
					hovering: c,
					dragging: s,
					scrolling: i.get(t ? "scrollingX" : "scrollingY"),
					hidden: t ? d.scrollbarXHidden : d.scrollbarYHidden
				};
			},
			getRootProps() {
				return t.element({
					...q.root.attrs,
					id: J(o),
					dir: a("dir"),
					role: "presentation",
					"data-overflow-x": P(!d.scrollbarXHidden),
					"data-overflow-y": P(!d.scrollbarYHidden),
					onPointerEnter(e) {
						let t = A(e);
						I(e.currentTarget, t) && r({
							type: "root.pointerenter",
							pointerType: e.pointerType
						});
					},
					onPointerMove(e) {
						let t = A(e);
						I(e.currentTarget, t) && r({
							type: "root.pointerenter",
							pointerType: e.pointerType
						});
					},
					onPointerDown({ pointerType: e }) {
						r({
							type: "root.pointerdown",
							pointerType: e
						});
					},
					onPointerLeave(e) {
						I(e.currentTarget, e.relatedTarget) || r({ type: "root.pointerleave" });
					},
					style: {
						position: "relative",
						"--corner-width": W(l?.width),
						"--corner-height": W(l?.height),
						"--thumb-width": W(u?.width),
						"--thumb-height": W(u?.height)
					}
				});
			},
			getViewportProps() {
				let e = () => {
					r({ type: "user.scroll" });
				};
				return t.element({
					...q.viewport.attrs,
					role: "presentation",
					"data-ownedby": J(o),
					id: ur(o),
					"data-at-top": P(f.top),
					"data-at-bottom": P(f.bottom),
					"data-at-left": P(f.left),
					"data-at-right": P(f.right),
					"data-overflow-x": P(!d.scrollbarXHidden),
					"data-overflow-y": P(!d.scrollbarYHidden),
					tabIndex: d.scrollbarXHidden || d.scrollbarYHidden ? void 0 : 0,
					style: { overflow: "auto" },
					onScroll(e) {
						r({
							type: "viewport.scroll",
							target: e.currentTarget
						});
					},
					onWheel: e,
					onTouchMove: e,
					onPointerMove: e,
					onPointerEnter: e,
					onKeyDown: e
				});
			},
			getContentProps() {
				return t.element({
					...q.content.attrs,
					id: dr(o),
					role: "presentation",
					"data-overflow-x": P(!d.scrollbarXHidden),
					"data-overflow-y": P(!d.scrollbarYHidden),
					style: { minWidth: "fit-content" }
				});
			},
			getScrollbarProps(e = {}) {
				let { orientation: n = "vertical" } = e;
				return t.element({
					...q.scrollbar.attrs,
					"data-ownedby": J(o),
					"data-orientation": n,
					"data-scrolling": P(i.get(n === "horizontal" ? "scrollingX" : "scrollingY")),
					"data-hover": P(c),
					"data-dragging": P(s),
					"data-overflow-x": P(!d.scrollbarXHidden),
					"data-overflow-y": P(!d.scrollbarYHidden),
					onPointerUp() {
						r({
							type: "scrollbar.pointerup",
							orientation: n
						});
					},
					onPointerDown(e) {
						if (e.button !== 0 || e.currentTarget !== e.target) return;
						let t = z(e);
						r({
							type: "scrollbar.pointerdown",
							orientation: n,
							point: t
						}), e.stopPropagation();
					},
					style: {
						position: "absolute",
						touchAction: "none",
						WebkitUserSelect: "none",
						userSelect: "none",
						...n === "vertical" && {
							top: 0,
							bottom: "var(--corner-height)",
							insetInlineEnd: 0
						},
						...n === "horizontal" && {
							insetInlineStart: 0,
							insetInlineEnd: "var(--corner-width)",
							bottom: 0
						}
					}
				});
			},
			getThumbProps(e = {}) {
				let { orientation: n = "vertical" } = e;
				return t.element({
					...q.thumb.attrs,
					"data-ownedby": J(o),
					"data-orientation": n,
					"data-hover": P(c),
					"data-dragging": P(s),
					onPointerDown(e) {
						if (e.button !== 0) return;
						let t = z(e);
						r({
							type: "thumb.pointerdown",
							orientation: n,
							point: t
						});
					},
					style: {
						...n === "vertical" && { height: "var(--thumb-height)" },
						...n === "horizontal" && { width: "var(--thumb-width)" }
					}
				});
			},
			getCornerProps() {
				return t.element({
					...q.corner.attrs,
					"data-ownedby": J(o),
					"data-hover": P(c),
					"data-state": d.cornerHidden ? "hidden" : "visible",
					"data-overflow-x": P(!d.scrollbarXHidden),
					"data-overflow-y": P(!d.scrollbarYHidden),
					style: {
						position: "absolute",
						bottom: 0,
						insetInlineEnd: 0,
						width: "var(--corner-width)",
						height: "var(--corner-height)"
					}
				});
			}
		};
	})(i, re));
	return () => S(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-root.svelte
ra = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ia(e, t) {
	let n = F();
	m(t, !0);
	let r = p(t, "ref", 15, null), i = v(t, ra), o = T(() => ue()(i, ["id", "ids"])), c = T(() => _(S(o), 2)), l = T(() => S(c)[0]), u = T(() => S(c)[1]), d = T(() => ({
		...S(l),
		id: S(l).id ?? n
	})), f = na(() => S(d)), b = T(() => R(f().getRootProps(), S(u)));
	return rr(f), N(e, y({ as: "div" }, () => S(b), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), a({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), s();
		}
	});
}
t(ia, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/use-scroll-area-scrollbar-context.js
var [aa, oa] = k({
	name: "ScrollAreaScrollbarContext",
	hookName: "useScrollAreaScrollbarContext",
	providerName: "<ScrollAreaScrollbarProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-scrollbar.svelte
sa = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ca(e, t) {
	m(t, !0);
	let n = p(t, "ref", 15, null), r = v(t, sa), i = T(() => ue()(r, ["orientation"])), o = T(() => _(S(i), 2)), c = T(() => S(o)[0]), l = T(() => S(o)[1]), u = K(), d = T(() => R(u().getScrollbarProps(S(c)), S(l)));
	return aa(() => S(c)), N(e, y({ as: "div" }, () => S(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), a({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), s();
		}
	});
}
t(ca, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-thumb.svelte
var la = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ua(e, t) {
	m(t, !0);
	let n = p(t, "ref", 15, null), r = v(t, la), i = K(), o = oa(), c = T(() => R(i().getThumbProps(o()), r));
	return N(e, y({ as: "div" }, () => S(c), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), a({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), s();
		}
	});
}
t(ua, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/scroll-area/scroll-area-viewport.svelte
var da = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function eo(e, t) {
	m(t, !0);
	let n = p(t, "ref", 15, null), r = v(t, da), i = K(), o = T(() => R(i().getViewportProps(), r));
	return N(e, y({ as: "div" }, () => S(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), a({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), s();
		}
	});
}
t(eo, { ref: {} }, [], [], { mode: "open" });
var to = [
	"tabindex",
	"disabled",
	"href",
	"contenteditable",
	"inert",
	"hidden"
], no = (e) => (!(e instanceof HTMLElement || e instanceof SVGElement) || !(e instanceof HTMLElement && e.isContentEditable && !e.parentElement?.isContentEditable) && e.tabIndex < 0 || (e instanceof HTMLAnchorElement || e instanceof HTMLAreaElement) && !e.hasAttribute("href") && !e.hasAttribute("tabindex") || e.matches(":disabled") || e.closest("[inert]") ? !1 : typeof e.checkVisibility != "function" || e.checkVisibility({ visibilityProperty: !0 })) || e instanceof HTMLSlotElement && e.assignedElements({ flatten: !0 }).some((e) => no(e) || ro(e)) || !!e.shadowRoot && ro(e.shadowRoot);
function ro(e) {
	for (let t of e.querySelectorAll("*")) if (no(t)) return !0;
	return !1;
}
// src/kit/scroll/Scroller.svelte
var io = ({ getElement: e }) => {
	let t = e(), n = t?.closest("[data-scope=\"scroll-area\"][data-part=\"viewport\"]");
	if (!t || !n) return;
	let r = n.parentElement?.getAttribute("data-orientation"), i = n.getBoundingClientRect(), a = t.getBoundingClientRect(), o = (e, t, n, r) => e < n ? e - n : t > r ? Math.min(t - r, e - n) : 0;
	if (r !== "horizontal") {
		let e = o(a.top, a.bottom, i.top, i.top + n.clientHeight);
		e && (n.scrollTop += e);
	}
	if (r === "horizontal" || r === "both") {
		let e = o(a.left, a.right, i.left, i.left + n.clientWidth);
		e && (n.scrollLeft += e);
	}
}, ao = e("<!><!><!><!>", 1), oo = e("<div data-scope=\"scroll-area\" data-part=\"root\" style=\"position: relative\"><div data-scope=\"scroll-area\" data-part=\"viewport\" part=\"viewport\"><div data-scope=\"scroll-area\" data-part=\"content\"><!></div></div></div>"), so = {
	hash: "svelte-1xls60m",
	code: "[data-scope='scroll-area'][data-part='root'] {display:flex;flex:1 1 auto;flex-direction:column;box-sizing:border-box;height:100%;min-width:0;min-height:0;max-height:inherit;border-radius:inherit;}[data-scope='scroll-area'][data-part='viewport'] {flex:1 1 auto;box-sizing:border-box;min-height:0;border-radius:inherit;outline:none;isolation:isolate;scrollbar-width:none;transition:box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}[data-scope='scroll-area'][data-part='viewport']::-webkit-scrollbar {display:none;}[data-scope='scroll-area'][data-part='content'] {--scroll-area-overflow-x-start: initial;--scroll-area-overflow-x-end: initial;--scroll-area-overflow-y-start: initial;--scroll-area-overflow-y-end: initial;}[data-scope='scroll-area'][data-part='viewport']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);outline:1px solid currentColor;}[data-scope='scroll-area'][data-part='scrollbar'] {z-index:1;display:flex;box-sizing:border-box;padding:1px;border:0 solid transparent;visibility:hidden;opacity:0;transition:opacity 150ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0s linear 150ms;}[data-scope='scroll-area'][data-part='scrollbar'][data-orientation='vertical'] {width:10px;border-inline-start-width:1px;}[data-scope='scroll-area'][data-part='scrollbar'][data-orientation='horizontal'] {flex-direction:column;height:10px;border-top-width:1px;}[data-scope='scroll-area'][data-part='scrollbar']:is([data-hover], [data-scrolling], [data-dragging]) {visibility:visible;opacity:1;transition:opacity 150ms cubic-bezier(0.4, 0, 0.2, 1), visibility 0s;}[data-scope='scroll-area'][data-part='scrollbar'][data-orientation='vertical']:not([data-overflow-y]),\n  [data-scope='scroll-area'][data-part='scrollbar'][data-orientation='horizontal']:not([data-overflow-x]) {display:none;}[data-scope='scroll-area'][data-part='thumb'] {position:relative;flex:1;border-radius:calc(infinity * 1px);background-color:var(--k-line);}\n  @media (prefers-reduced-motion: reduce) {[data-scope='scroll-area'][data-part='scrollbar'] {visibility:visible;opacity:1;transition:none;}[data-scope='scroll-area'][data-part='viewport'] {transition:none;}\n  }\n  @media (forced-colors: active) {[data-scope='scroll-area'][data-part='scrollbar'] {visibility:visible;opacity:1;transition:none;}[data-scope='scroll-area'][data-part='thumb'] {background-color:CanvasText;}[data-scope='scroll-area'][data-part='viewport']:focus-visible {outline:2px solid;outline-offset:-2px;}\n  }"
};
function co(e, t) {
	m(t, !0), E(e, so);
	let n = p(t, "axis", 7, "vertical"), r = p(t, "label", 7, null), F = p(t, "heading", 7, null), _ = p(t, "viewport", 15, null), v = p(t, "contentPart", 7, !1), y = p(t, "tabStop", 7, !0), O = p(t, "children", 7), I = oe(), M = te(null), A = () => S(M)?.getRootNode() ?? I().getRootNode(), N = {
		vertical: "overflow-x: hidden; overflow-y: auto",
		horizontal: "overflow-x: auto; overflow-y: hidden",
		both: "overflow: auto"
	}, re = {
		vertical: "min-width: 0",
		horizontal: void 0,
		both: void 0
	}, ie = typeof IntersectionObserver < "u" && typeof ResizeObserver < "u", P = T(() => n() !== "horizontal"), g = T(() => n() === "horizontal" || n() === "both"), ae = T(() => y() ? null : -1), se = te(!1);
	h(() => _() && y() ? (
	// src/kit/scroll/scroll-stop.ts
	function(e, t) {
		let n = () => {
			let n = (e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight) && !ro(e);
			n && e.getAttribute("tabindex") !== "0" ? e.tabIndex = 0 : !n && e.hasAttribute("tabindex") && e.removeAttribute("tabindex"), t?.(n);
		};
		n(), e.addEventListener("slotchange", n);
		let r = typeof MutationObserver > "u" ? null : new MutationObserver(n);
		r?.observe(e, {
			subtree: !0,
			childList: !0,
			attributes: !0,
			attributeFilter: to
		});
		let i = typeof ResizeObserver > "u" ? null : new ResizeObserver(n);
		return i?.observe(e), e.firstElementChild && i?.observe(e.firstElementChild), () => {
			i?.disconnect(), r?.disconnect(), e.removeEventListener("slotchange", n);
		};
	})(_(), (e) => D(se, e, !0)) : void 0);
	let ce = T(() => F()?.text.trim() ?? ""), le = T(() => !r() && S(se) && S(ce) !== ""), ue = T(() => !!_() && "ariaLabelledByElements" in _()), de = T(() => S(le) && S(ue) && !!F()?.element), et = T(() => r() || S(le) ? "region" : null), k = T(() => r() || (S(le) && !S(de) ? S(ce) : null));
	h(() => {
		_() && S(ue) && _(_().ariaLabelledByElements = S(de) ? [F().element] : null, !0);
	});
	let L = (e) => e.preventDefault();
	var R = {
		get axis() {
			return n();
		},
		set axis(e = "vertical") {
			n(e), s();
		},
		get label() {
			return r();
		},
		set label(e = null) {
			r(e), s();
		},
		get heading() {
			return F();
		},
		set heading(e = null) {
			F(e), s();
		},
		get viewport() {
			return _();
		},
		set viewport(e = null) {
			_(e), s();
		},
		get contentPart() {
			return v();
		},
		set contentPart(e = !1) {
			v(e), s();
		},
		get tabStop() {
			return y();
		},
		set tabStop(e = !0) {
			y(e), s();
		},
		get children() {
			return O();
		},
		set children(e) {
			O(e), s();
		}
	}, z = f(), nt = x(z), rt = (e) => {
		tt(e, {
			value: A,
			children: (e, t) => {
				var r = f(), i = x(r);
				c(i, () => ia, (e, t) => {
					t(e, {
						get "data-orientation"() {
							return n();
						},
						get ref() {
							return S(M);
						},
						set ref(e) {
							D(M, e, !0);
						},
						children: (e, t) => {
							var r = ao(), i = x(r);
							c(i, () => eo, (e, t) => {
								t(e, {
									part: "viewport",
									get style() {
										return N[n()];
									},
									get tabindex() {
										return S(ae);
									},
									get role() {
										return S(et);
									},
									get "aria-label"() {
										return S(k);
									},
									get ref() {
										return _();
									},
									set ref(e) {
										_(e);
									},
									children: (e, t) => {
										var r = f(), i = x(r);
										{
											let e = T(() => v() ? "content" : null);
											c(i, () => ar, (t, r) => {
												r(t, {
													get part() {
														return S(e);
													},
													get style() {
														return re[n()];
													},
													children: (e, t) => {
														var n = f(), r = x(n);
														ne(r, () => O() ?? o), d(e, n);
													},
													$$slots: { default: !0 }
												});
											});
										}
										d(e, r);
									},
									$$slots: { default: !0 }
								});
							});
							var a = w(i), s = (e) => {
								var t = f(), n = x(t);
								c(n, () => ca, (e, t) => {
									t(e, {
										orientation: "vertical",
										part: "scrollbar",
										onmousedown: L,
										children: (e, t) => {
											var n = f(), r = x(n);
											c(r, () => ua, (e, t) => {
												t(e, { part: "thumb" });
											}), d(e, n);
										},
										$$slots: { default: !0 }
									});
								}), d(e, t);
							};
							u(a, (e) => {
								S(P) && e(s);
							});
							var l = w(a), p = (e) => {
								var t = f(), n = x(t);
								c(n, () => ca, (e, t) => {
									t(e, {
										orientation: "horizontal",
										part: "scrollbar",
										onmousedown: L,
										children: (e, t) => {
											var n = f(), r = x(n);
											c(r, () => ua, (e, t) => {
												t(e, { part: "thumb" });
											}), d(e, n);
										},
										$$slots: { default: !0 }
									});
								}), d(e, t);
							};
							u(l, (e) => {
								S(g) && e(p);
							});
							var b = w(l), h = (e) => {
								var t = f(), n = x(t);
								c(n, () => sr, (e, t) => {
									t(e, { part: "corner" });
								}), d(e, t);
							};
							u(b, (e) => {
								n() === "both" && e(h);
							}), d(e, r);
						},
						$$slots: { default: !0 }
					});
				}), d(e, r);
			},
			$$slots: { default: !0 }
		});
	}, B = (e) => {
		var t = oo(), r = C(t), a = C(r), s = C(a);
		ne(s, () => O() ?? o), i(a), i(r), b(r, (e) => _(e), () => _()), i(t), ee(() => {
			l(t, "data-orientation", n()), j(r, N[n()]), l(r, "tabindex", S(ae)), l(r, "role", S(et)), l(r, "aria-label", S(k)), l(a, "part", v() ? "content" : null), j(a, re[n()]);
		}), d(e, t);
	};
	return u(nt, (e) => {
		ie ? e(rt) : e(B, -1);
	}), d(e, z), a(R);
}
t(co, {
	axis: {},
	label: {},
	heading: {},
	viewport: {},
	contentPart: {},
	tabStop: {},
	children: {}
}, [], [], { mode: "open" });
// src/kit/mention-chip.ts
var lo = (e) => e.more?.group ?? e.scope?.group ?? null;
function uo(e) {
	let t = Array.from(e.trim())[0];
	return t ? t.toUpperCase() : "?";
}
var es = "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z M14 3v5h5", ts = "http://www.w3.org/2000/svg";
function ns(e, t, n, r) {
	let i = e.split("/")[0];
	return n ? n.state === "ok" ? {
		state: "ok",
		text: n.label,
		href: n.kind === "record" ? n.href : null
	} : n.state === "deleted" ? {
		state: "deleted",
		text: i === "record" ? "" : t,
		href: null
	} : {
		state: "restricted",
		text: "",
		href: null
	} : r === "own" ? {
		state: "ok",
		text: t,
		href: null
	} : {
		state: r,
		text: r === "unresolved" ? t : "",
		href: null
	};
}
function rs(e, t, n) {
	return t.state === "restricted" ? e === "user" ? n.mentionRestrictedPerson : n.mentionRestricted : t.state === "deleted" && t.text === "" ? n.mentionDeleted : t.text;
}
function is(e, t, n, r, i = !1) {
	let a = e.split("/")[0], o = ns(e, t, n?.[e], i ? "own" : "restricted");
	return {
		kind: a,
		state: o.state === "unresolved" ? "restricted" : o.state,
		label: rs(a, o, r),
		href: o.href
	};
}
function as(e, t, n, r = document) {
	let i = e.split("/")[0], { state: a, text: o, href: s } = t, c = r.createElement("span");
	c.className = "af-mention", c.setAttribute("part", "mention"), c.setAttribute("data-mention", e), c.setAttribute("data-kind", i), c.setAttribute("data-state", a);
	let l = r.createElement("span");
	if (l.className = "af-mention-label", l.textContent = rs(i, t, n), a === "restricted") return c.append(l), c;
	if (i === "user") {
		let e = r.createElement("span");
		return e.className = "af-avatar af-mention-avatar", e.setAttribute("aria-hidden", "true"), e.textContent = uo(o), c.append(e, l), c;
	}
	if (i === "record" && c.append(function() {
		let e = document.createElementNS(ts, "svg");
		e.setAttribute("viewBox", "0 0 24 24"), e.setAttribute("width", "12"), e.setAttribute("height", "12"), e.setAttribute("fill", "none"), e.setAttribute("stroke", "currentColor"), e.setAttribute("stroke-width", "2"), e.setAttribute("aria-hidden", "true"), e.setAttribute("part", "mention-icon");
		let t = document.createElementNS(ts, "path");
		return t.setAttribute("d", es), e.append(t), e;
	}()), s && a === "ok") {
		let e = r.createElement("a");
		e.className = "af-mention-link", e.setAttribute("href", s), e.append(l), c.append(e);
	} else c.append(l);
	return c;
}
function os(e, t, n, r = document) {
	let i = as(e, ns(e, t, n.map?.[e], n.inserted.has(e) ? "own" : "restricted"), n.strings, r);
	return i.contentEditable = "false", i;
}
var ss = (e) => e.storage.mention;
function cs(e, t) {
	let n = ss(e);
	if (n) {
		n.map = t.map, n.strings = t.strings;
		for (let e of n.views) e.render();
	}
}
export { dt as C, W as S, sn as _, uo as a, nn as b, cs as c, io as d, nr as f, cn as g, U as h, lo as i, ss as l, er as m, as as n, ns as o, tr as p, os as r, is as s, es as t, co as u, en as v, rn as x, tn as y };
