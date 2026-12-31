import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { $ as t, Ct as u, Ft as E, G as i, I as a, J as o, Mt as s, Ot as c, Pt as l, Q as n, R as d, S as f, T as p, V as m, W as h, X as g, Y as _, Z as v, _ as y, _t as b, at as x, b as S, ct as C, dt as w, et as T, g as r, gt as D, ht as O, it as k, kt as ee, mt as A, nt as j, ot as M, pt as N, rt as P, ut as F, v as te, w as ne, wt as I, xt as L, y as R, yt as z } from "./version-DACXlq0M.js";
import { i as re, o as ie } from "./text-nqJFThPf.js";
import { c as ae, i as oe } from "./environment-BuDlWuTc.js";
import { Ct as B, H as se, I as V, P as ce, Q as le, T as ue, V as de, _t as et, a as tt, at as nt, c as H, d as U, dt as rt, et as it, ft as at, g as ot, h as st, i as ct, l as lt, n as ut, o as dt, q as en, r as tn, s as nn, tt as rn, u as an, vt as on, wt as sn } from "./use-locale-context-DAVljmS8.js";
import { c as cn, i as ln, u as un } from "./mention-chip-Dg6UUHLZ.js";
import { d as dn, u as er } from "./set-CS9mOGKh.js";
import { a as tr, c as nr, h as rr, l as ir, n as ar, o as or, r as sr, s as cr, t as lr, v as ur, y as dr } from "./dist-Deds_QPC.js";
import { isClaimed as ei } from "../escape.js";
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/proxy-tab-focus.mjs
function ti(e) {
	return e == null ? null : typeof e == "function" ? e() : e;
}
function ni(e, t, n) {
	if (!t) return null;
	let r = dr(e.ownerDocument.body, { getShadowRoot: n }), i = r.indexOf(t);
	if (i === -1) return null;
	for (let t = i + 1; t < r.length; t++) {
		let n = r[t];
		if (!V(e, n)) return n;
	}
	return null;
}
function ri(e, t = {}) {
	let { triggerElement: n, onFocus: r, onFocusEnter: i, getShadowRoot: a } = t, o = (ti(e) ?? ti(n))?.ownerDocument || document;
	return ot(o, "keydown", function(t) {
		if (t.key !== "Tab") return;
		let o = ti(e), s = ti(n);
		if (!o) return;
		let [c, l] = ur(o, {
			includeContainer: !0,
			getShadowRoot: a
		}), u = !c && !l, d = null;
		if (t.shiftKey && (se(c) || u)) d = s;
		else if (!t.shiftKey && se(s)) i?.(), d = c;
		else if (!t.shiftKey && (se(l) || u)) d = ni(o, s, a);
		else if (t.shiftKey) {
			let e = ni(o, s, a);
			se(e) && (i?.(), d = l);
		}
		d && (t.preventDefault(), typeof r == "function" ? r(d) : d.focus());
	}, !0);
}
// ../../node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.mjs
var ii = [
	"top",
	"right",
	"bottom",
	"left"
], ai = Math.min, W = Math.max, oi = Math.round, si = Math.floor, G = (e) => ({
	x: e,
	y: e
}), ci = {
	left: "right",
	right: "left",
	bottom: "top",
	top: "bottom"
};
function li(e, t, n) {
	return W(e, ai(t, n));
}
function K(e, t) {
	return typeof e == "function" ? e(t) : e;
}
function ui(e) {
	return e.split("-")[0];
}
function di(e) {
	return e.split("-")[1];
}
function ea(e) {
	return e === "x" ? "y" : "x";
}
function ta(e) {
	return e === "y" ? "height" : "width";
}
function q(e) {
	let t = e[0];
	return t === "t" || t === "b" ? "y" : "x";
}
function na(e) {
	return ea(q(e));
}
function ra(e) {
	return e.includes("start") ? e.replace("start", "end") : e.replace("end", "start");
}
var ia = ["left", "right"], aa = ["right", "left"], oa = ["top", "bottom"], sa = ["bottom", "top"];
function ca(e) {
	let t = ui(e);
	return ci[t] + e.slice(t.length);
}
function la(e) {
	return typeof e == "number" ? {
		top: e,
		right: e,
		bottom: e,
		left: e
	} : {
		top: e.top ?? 0,
		right: e.right ?? 0,
		bottom: e.bottom ?? 0,
		left: e.left ?? 0
	};
}
function ua(e) {
	let { x: t, y: n, width: r, height: i } = e;
	return {
		width: r,
		height: i,
		top: n,
		left: t,
		right: t + r,
		bottom: n + i,
		x: t,
		y: n
	};
}
// ../../node_modules/.pnpm/@floating-ui+core@1.8.0/node_modules/@floating-ui/core/dist/floating-ui.core.mjs
function da(e, t, n) {
	let { reference: r, floating: i } = e, a = q(t), o = na(t), s = ta(o), c = ui(t), l = a === "y", u = r.x + r.width / 2 - i.width / 2, d = r.y + r.height / 2 - i.height / 2, f = r[s] / 2 - i[s] / 2, p;
	switch (c) {
		case "top":
			p = {
				x: u,
				y: r.y - i.height
			};
			break;
		case "bottom":
			p = {
				x: u,
				y: r.y + r.height
			};
			break;
		case "right":
			p = {
				x: r.x + r.width,
				y: d
			};
			break;
		case "left":
			p = {
				x: r.x - i.width,
				y: d
			};
			break;
		default: p = {
			x: r.x,
			y: r.y
		};
	}
	let m = di(t);
	return m && (p[o] += f * (m === "end" ? 1 : -1) * (n && l ? -1 : 1)), p;
}
async function eo(e, t) {
	t === void 0 && (t = {});
	let { x: n, y: r, platform: i, rects: a, elements: o, strategy: s } = e, { boundary: c = "clippingAncestors", rootBoundary: l = "viewport", elementContext: u = "floating", altBoundary: d = !1, padding: f = 0 } = K(t, e), p = la(f), m = o[d ? u === "floating" ? "reference" : "floating" : u], h = ua(await i.getClippingRect({
		element: await (i.isElement == null ? void 0 : i.isElement(m)) ?? !0 ? m : m.contextElement || await (i.getDocumentElement == null ? void 0 : i.getDocumentElement(o.floating)),
		boundary: c,
		rootBoundary: l,
		strategy: s
	})), g = u === "floating" ? {
		x: n,
		y: r,
		width: a.floating.width,
		height: a.floating.height
	} : a.reference, _ = await (i.getOffsetParent == null ? void 0 : i.getOffsetParent(o.floating)), v = await (i.isElement == null ? void 0 : i.isElement(_)) && await (i.getScale == null ? void 0 : i.getScale(_)) || {
		x: 1,
		y: 1
	}, y = ua(i.convertOffsetParentRelativeRectToViewportRelativeRect ? await i.convertOffsetParentRelativeRectToViewportRelativeRect({
		elements: o,
		rect: g,
		offsetParent: _,
		strategy: s
	}) : g);
	return {
		top: (h.top - y.top + p.top) / v.y,
		bottom: (y.bottom - h.bottom + p.bottom) / v.y,
		left: (h.left - y.left + p.left) / v.x,
		right: (y.right - h.right + p.right) / v.x
	};
}
var to = 50, no = async (e, t, n) => {
	let { placement: r = "bottom", strategy: i = "absolute", middleware: a = [], platform: o } = n, s = o.detectOverflow ? o : {
		...o,
		detectOverflow: eo
	}, c = await (o.isRTL == null ? void 0 : o.isRTL(t)), l = await o.getElementRects({
		reference: e,
		floating: t,
		strategy: i
	}), { x: u, y: d } = da(l, r, c), f = r, p = 0, m = {};
	for (let n = 0; n < a.length; n++) {
		let h = a[n];
		if (!h) continue;
		let { name: g, fn: _ } = h, { x: v, y, data: b, reset: x } = await _({
			x: u,
			y: d,
			initialPlacement: r,
			placement: f,
			strategy: i,
			middlewareData: m,
			rects: l,
			platform: s,
			elements: {
				reference: e,
				floating: t
			}
		});
		u = v ?? u, d = y ?? d, m[g] = {
			...m[g],
			...b
		}, x && p < to && (p++, typeof x == "object" && (x.placement && (f = x.placement), x.rects && (l = x.rects === !0 ? await o.getElementRects({
			reference: e,
			floating: t,
			strategy: i
		}) : x.rects), {x: u, y: d} = da(l, f, c)), n = -1);
	}
	return {
		x: u,
		y: d,
		placement: f,
		strategy: i,
		middlewareData: m
	};
}, ro = (e) => ({
	name: "arrow",
	options: e,
	async fn(t) {
		let { x: n, y: r, placement: i, rects: a, platform: o, elements: s, middlewareData: c } = t, { element: l, padding: u = 0 } = K(e, t) || {};
		if (l == null) return {};
		let d = la(u), f = {
			x: n,
			y: r
		}, p = na(i), m = ta(p), h = await o.getDimensions(l), g = p === "y", _ = g ? "top" : "left", v = g ? "bottom" : "right", y = g ? "clientHeight" : "clientWidth", b = a.reference[m] + a.reference[p] - f[p] - a.floating[m], x = f[p] - a.reference[p], S = await (o.getOffsetParent == null ? void 0 : o.getOffsetParent(l)), C = S ? S[y] : 0;
		C && await (o.isElement == null ? void 0 : o.isElement(S)) || (C = s.floating[y] || a.floating[m]);
		let w = b / 2 - x / 2, T = C / 2 - h[m] / 2 - 1, E = ai(d[_], T), D = ai(d[v], T), O = C - h[m] - D, k = C / 2 - h[m] / 2 + w, ee = li(E, k, O), A = !c.arrow && di(i) != null && k !== ee && a.reference[m] / 2 - (k < E ? E : D) - h[m] / 2 < 0, j = A ? k < E ? k - E : k - O : 0;
		return {
			[p]: f[p] + j,
			data: {
				[p]: ee,
				centerOffset: k - ee - j,
				...A && { alignmentOffset: j }
			},
			reset: A
		};
	}
}), io = function(e) {
	return e === void 0 && (e = {}), {
		name: "flip",
		options: e,
		async fn(t) {
			var n, r, i;
			let { placement: a, middlewareData: o, rects: s, initialPlacement: c, platform: l, elements: u } = t, { mainAxis: d = !0, crossAxis: f = !0, fallbackPlacements: p, fallbackStrategy: m = "bestFit", fallbackAxisSideDirection: h = "none", flipAlignment: g = !0, ..._ } = K(e, t);
			if ((i = o.arrow) != null && i.alignmentOffset) return {};
			let v = ui(a), y = q(c), b = ui(c) === c, x = await (l.isRTL == null ? void 0 : l.isRTL(u.floating)), S = p || (b || !g ? [ca(c)] : (n = c, r = ca(n), [
				ra(n),
				r,
				ra(r)
			])), C = h !== "none";
			!p && C && S.push(...function(e, t, n, r) {
				let i = di(e), a = function(e, t, n) {
					switch (e) {
						case "top":
						case "bottom": return n ? t ? aa : ia : t ? ia : aa;
						case "left":
						case "right": return t ? oa : sa;
						default: return [];
					}
				}(ui(e), n === "start", r);
				return i && (a = a.map((e) => e + "-" + i), t && (a = a.concat(a.map(ra)))), a;
			}(c, g, h, x));
			let w = [c, ...S], T = await l.detectOverflow(t, _), E = [], D = o.flip?.overflows || [];
			if (d && E.push(T[v]), f) {
				let e = function(e, t, n) {
					n === void 0 && (n = !1);
					let r = di(e), i = na(e), a = ta(i), o = i === "x" ? r === (n ? "end" : "start") ? "right" : "left" : r === "start" ? "bottom" : "top";
					return t.reference[a] > t.floating[a] && (o = ca(o)), [o, ca(o)];
				}(a, s, x);
				E.push(T[e[0]], T[e[1]]);
			}
			if (D = [...D, {
				placement: a,
				overflows: E
			}], !E.every((e) => e <= 0)) {
				let e = (o.flip?.index || 0) + 1, t = w[e];
				if (t && (f !== "alignment" || y === q(t) || D.every((e) => q(e.placement) !== y || e.overflows[0] > 0))) return {
					data: {
						index: e,
						overflows: D
					},
					reset: { placement: t }
				};
				let n = D.filter((e) => e.overflows[0] <= 0).sort((e, t) => e.overflows[1] - t.overflows[1])[0]?.placement;
				if (!n) switch (m) {
					case "bestFit": {
						let e = D.filter((e) => {
							if (C) {
								let t = q(e.placement);
								return t === y || t === "y";
							}
							return !0;
						}).map((e) => [e.placement, e.overflows.filter((e) => e > 0).reduce((e, t) => e + t, 0)]).sort((e, t) => e[1] - t[1])[0]?.[0];
						e && (n = e);
						break;
					}
					case "initialPlacement": n = c;
				}
				if (a !== n) return { reset: { placement: n } };
			}
			return {};
		}
	};
};
function ao(e, t) {
	return {
		top: e.top - t.height,
		right: e.right - t.width,
		bottom: e.bottom - t.height,
		left: e.left - t.width
	};
}
function oo(e) {
	return ii.some((t) => e[t] >= 0);
}
var so = function(e) {
	return e === void 0 && (e = {}), {
		name: "hide",
		options: e,
		async fn(t) {
			let { rects: n, platform: r } = t, { strategy: i = "referenceHidden", ...a } = K(e, t);
			switch (i) {
				case "referenceHidden": {
					let e = ao(await r.detectOverflow(t, {
						...a,
						elementContext: "reference"
					}), n.reference);
					return { data: {
						referenceHiddenOffsets: e,
						referenceHidden: oo(e)
					} };
				}
				case "escaped": {
					let e = ao(await r.detectOverflow(t, {
						...a,
						altBoundary: !0
					}), n.floating);
					return { data: {
						escapedOffsets: e,
						escaped: oo(e)
					} };
				}
				default: return {};
			}
		}
	};
}, co = /*#__PURE__*/ new Set(["left", "top"]);
async function lo(e, t) {
	let { placement: n, platform: r, elements: i } = e, a = await (r.isRTL == null ? void 0 : r.isRTL(i.floating)), o = ui(n), s = di(n), c = q(n) === "y", l = co.has(o) ? -1 : 1, u = a && c ? -1 : 1, d = K(t, e), { mainAxis: f, crossAxis: p, alignmentAxis: m } = typeof d == "number" ? {
		mainAxis: d,
		crossAxis: 0,
		alignmentAxis: null
	} : {
		mainAxis: d.mainAxis || 0,
		crossAxis: d.crossAxis || 0,
		alignmentAxis: d.alignmentAxis
	};
	return s && typeof m == "number" && (p = s === "end" ? m * -1 : m), c ? {
		x: p * u,
		y: f * l
	} : {
		x: f * l,
		y: p * u
	};
}
var uo = function(e) {
	return e === void 0 && (e = 0), {
		name: "offset",
		options: e,
		async fn(t) {
			var n;
			let { x: r, y: i, placement: a, middlewareData: o } = t, s = await lo(t, e);
			return a === o.offset?.placement && (n = o.arrow) != null && n.alignmentOffset ? {} : {
				x: r + s.x,
				y: i + s.y,
				data: {
					...s,
					placement: a
				}
			};
		}
	};
}, es = function(e) {
	return e === void 0 && (e = {}), {
		name: "shift",
		options: e,
		async fn(t) {
			let { x: n, y: r, placement: i, platform: a } = t, { mainAxis: o = !0, crossAxis: s = !1, limiter: c = { fn: (e) => {
				let { x: t, y: n } = e;
				return {
					x: t,
					y: n
				};
			} }, ...l } = K(e, t), u = {
				x: n,
				y: r
			}, d = await a.detectOverflow(t, l), f = q(i), p = ea(f), m = u[p], h = u[f], g = (e, t) => li(t + d[e === "y" ? "top" : "left"], t, t - d[e === "y" ? "bottom" : "right"]);
			o && (m = g(p, m)), s && (h = g(f, h));
			let _ = c.fn({
				...t,
				[p]: m,
				[f]: h
			});
			return {
				..._,
				data: {
					x: _.x - n,
					y: _.y - r,
					enabled: {
						[p]: o,
						[f]: s
					}
				}
			};
		}
	};
}, ts = function(e) {
	return e === void 0 && (e = {}), {
		options: e,
		fn(t) {
			let { x: n, y: r, placement: i, rects: a, middlewareData: o } = t, { offset: s = 0, mainAxis: c = !0, crossAxis: l = !0 } = K(e, t), u = {
				x: n,
				y: r
			}, d = q(i), f = ea(d), p = u[f], m = u[d], h = K(s, t), g = typeof h == "number" ? {
				mainAxis: h,
				crossAxis: 0
			} : {
				mainAxis: h.mainAxis ?? 0,
				crossAxis: h.crossAxis ?? 0
			};
			if (c) {
				let e = f === "y" ? "height" : "width", t = a.reference[f] - a.floating[e] + g.mainAxis, n = a.reference[f] + a.reference[e] - g.mainAxis;
				p < t ? p = t : p > n && (p = n);
			}
			if (l) {
				let e = f === "y" ? "width" : "height", t = co.has(ui(i)), n = a.reference[d] - a.floating[e] + (t && o.offset?.[d] || 0) + (t ? 0 : g.crossAxis), r = a.reference[d] + a.reference[e] + (t ? 0 : o.offset?.[d] || 0) - (t ? g.crossAxis : 0);
				m < n ? m = n : m > r && (m = r);
			}
			return {
				[f]: p,
				[d]: m
			};
		}
	};
}, ns = function(e) {
	return e === void 0 && (e = {}), {
		name: "size",
		options: e,
		async fn(t) {
			let { placement: n, rects: r, platform: i, elements: a } = t, { apply: o = () => {}, ...s } = K(e, t), c = await i.detectOverflow(t, s), l = ui(n), u = di(n), d = q(n) === "y", { width: f, height: p } = r.floating, m, h;
			l === "top" || l === "bottom" ? (m = l, h = u === (await (i.isRTL == null ? void 0 : i.isRTL(a.floating)) ? "start" : "end") ? "left" : "right") : (h = l, m = u === "end" ? "top" : "bottom");
			let g = p - c.top - c.bottom, _ = f - c.left - c.right, v = ai(p - c[m], g), y = ai(f - c[h], _), b = t.middlewareData.shift, x = !b, S = v, C = y;
			b != null && b.enabled.x && (C = _), b != null && b.enabled.y && (S = g), x && !u && (d ? C = f - 2 * W(c.left, c.right) : S = p - 2 * W(c.top, c.bottom)), await o({
				...t,
				availableWidth: C,
				availableHeight: S
			});
			let w = await i.getDimensions(a.floating);
			return f !== w.width || p !== w.height ? { reset: { rects: !0 } } : {};
		}
	};
};
// ../../node_modules/.pnpm/@floating-ui+utils@0.2.12/node_modules/@floating-ui/utils/dist/floating-ui.utils.dom.mjs
function rs() {
	return typeof window < "u";
}
function is(e) {
	return as(e) ? (e.nodeName || "").toLowerCase() : "#document";
}
function J(e) {
	var t;
	return (e == null || (t = e.ownerDocument) == null ? void 0 : t.defaultView) || window;
}
function Y(e) {
	return ((as(e) ? e.ownerDocument : e.document) || window.document)?.documentElement;
}
function as(e) {
	return rs() ? e instanceof Node || e instanceof J(e).Node : !1;
}
function X(e) {
	return rs() ? e instanceof Element || e instanceof J(e).Element : !1;
}
function os(e) {
	return rs() ? e instanceof HTMLElement || e instanceof J(e).HTMLElement : !1;
}
function ss(e) {
	return !rs() || typeof ShadowRoot > "u" ? !1 : e instanceof ShadowRoot || e instanceof J(e).ShadowRoot;
}
function cs(e) {
	let { overflow: t, overflowX: n, overflowY: r, display: i } = Z(e);
	return /auto|scroll|overlay|hidden|clip/.test(t + r + n) && i !== "inline" && i !== "contents";
}
function ls(e) {
	return /^(table|td|th)$/.test(is(e));
}
function us(e) {
	try {
		if (e.matches(":popover-open")) return !0;
	} catch {}
	try {
		return e.matches(":modal");
	} catch {
		return !1;
	}
}
var ds = /transform|translate|scale|rotate|perspective|filter/, ec = /paint|layout|strict|content/, tc = (e) => !!e && e !== "none", nc;
function rc(e) {
	let t = X(e) ? Z(e) : e;
	return tc(t.transform) || tc(t.translate) || tc(t.scale) || tc(t.rotate) || tc(t.perspective) || !ic() && (tc(t.backdropFilter) || tc(t.filter)) || ds.test(t.willChange || "") || ec.test(t.contain || "");
}
function ic() {
	return nc ??= typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none");
}
function ac(e) {
	return /^(html|body|#document)$/.test(is(e));
}
function Z(e) {
	return J(e).getComputedStyle(e);
}
function oc(e) {
	return X(e) ? {
		scrollLeft: e.scrollLeft,
		scrollTop: e.scrollTop
	} : {
		scrollLeft: e.scrollX,
		scrollTop: e.scrollY
	};
}
function sc(e) {
	if (is(e) === "html") return e;
	let t = e.assignedSlot || e.parentNode || ss(e) && e.host || Y(e);
	return ss(t) ? t.host : t;
}
function cc(e) {
	let t = sc(e);
	return ac(t) ? (e.ownerDocument || e).body : os(t) && cs(t) ? t : cc(t);
}
function lc(e, t, n) {
	t === void 0 && (t = []), n === void 0 && (n = !0);
	let r = cc(e), i = r === e.ownerDocument?.body, a = J(r);
	if (i) {
		let e = uc(a);
		return t.concat(a, a.visualViewport || [], cs(r) ? r : [], e && n ? lc(e) : []);
	}
	return t.concat(r, lc(r, [], n));
}
function uc(e) {
	return e.parent && Object.getPrototypeOf(e.parent) ? e.frameElement : null;
}
// ../../node_modules/.pnpm/@floating-ui+dom@1.8.0/node_modules/@floating-ui/dom/dist/floating-ui.dom.mjs
function dc(e) {
	let t = Z(e), n = parseFloat(t.width) || 0, r = parseFloat(t.height) || 0, i = os(e), a = i ? e.offsetWidth : n, o = i ? e.offsetHeight : r, s = oi(n) !== a || oi(r) !== o;
	return s && (n = a, r = o), {
		width: n,
		height: r,
		$: s
	};
}
function el(e) {
	return X(e) ? e : e.contextElement;
}
function tl(e) {
	let t = el(e);
	if (!os(t)) return G(1);
	let n = t.getBoundingClientRect(), { width: r, height: i, $: a } = dc(t), o = (a ? oi(n.width) : n.width) / r, s = (a ? oi(n.height) : n.height) / i;
	return o && Number.isFinite(o) || (o = 1), s && Number.isFinite(s) || (s = 1), {
		x: o,
		y: s
	};
}
var nl = /*#__PURE__*/ G(0);
function rl(e) {
	let t = J(e);
	return !ic() || !t.visualViewport ? nl : {
		x: t.visualViewport.offsetLeft,
		y: t.visualViewport.offsetTop
	};
}
function il(e, t, n, r) {
	t === void 0 && (t = !1), n === void 0 && (n = !1);
	let i = e.getBoundingClientRect(), a = el(e), o = G(1);
	t && (r ? X(r) && (o = tl(r)) : o = tl(e));
	let s = function(e, t, n) {
		return t === void 0 && (t = !1), !!n && t && n === J(e);
	}(a, n, r) ? rl(a) : G(0), c = (i.left + s.x) / o.x, l = (i.top + s.y) / o.y, u = i.width / o.x, d = i.height / o.y;
	if (a && r) {
		let e = J(a), t = X(r) ? J(r) : r, n = e, i = uc(n);
		for (; i && t !== n;) {
			let e = tl(i), t = i.getBoundingClientRect(), r = Z(i), a = t.left + (i.clientLeft + parseFloat(r.paddingLeft)) * e.x, o = t.top + (i.clientTop + parseFloat(r.paddingTop)) * e.y;
			c *= e.x, l *= e.y, u *= e.x, d *= e.y, c += a, l += o, n = J(i), i = uc(n);
		}
	}
	return ua({
		width: u,
		height: d,
		x: c,
		y: l
	});
}
function al(e, t) {
	let n = oc(e).scrollLeft;
	return t ? t.left + n : il(Y(e)).left + n;
}
function ol(e, t) {
	let n = e.getBoundingClientRect();
	return {
		x: n.left + t.scrollLeft - al(e, n),
		y: n.top + t.scrollTop
	};
}
function sl(e, t, n) {
	let r;
	if (t === "viewport" || t === "layoutViewport") r = function(e, t, n) {
		n === void 0 && (n = "viewport");
		let r = n === "layoutViewport", i = J(e), a = Y(e), o = i.visualViewport, s = a.clientWidth, c = a.clientHeight, l = 0, u = 0;
		if (o) {
			let e = !ic() || t === "fixed";
			r ? e || (l = -o.offsetLeft, u = -o.offsetTop) : (s = o.width, c = o.height, e && (l = o.offsetLeft, u = o.offsetTop));
		}
		if (al(a) <= 0) {
			let e = a.ownerDocument, t = e.body, n = getComputedStyle(t), r = e.compatMode === "CSS1Compat" && parseFloat(n.marginLeft) + parseFloat(n.marginRight) || 0, i = Math.abs(a.clientWidth - t.clientWidth - r), o = getComputedStyle(a).scrollbarGutter === "stable both-edges" ? i / 2 : i;
			o <= 25 && (s -= o);
		}
		return {
			width: s,
			height: c,
			x: l,
			y: u
		};
	}(e, n, t);
	else if (t === "document") r = function(e) {
		let t = oc(e), n = e.ownerDocument.body, r = W(e.scrollWidth, e.clientWidth, n.scrollWidth, n.clientWidth), i = W(e.scrollHeight, e.clientHeight, n.scrollHeight, n.clientHeight), a = -t.scrollLeft + al(e), o = -t.scrollTop;
		return Z(n).direction === "rtl" && (a += W(e.clientWidth, n.clientWidth) - r), {
			width: r,
			height: i,
			x: a,
			y: o
		};
	}(Y(e));
	else if (X(t)) r = function(e, t) {
		let n = il(e, !0, t === "fixed"), r = n.top + e.clientTop, i = n.left + e.clientLeft, a = tl(e);
		return {
			width: e.clientWidth * a.x,
			height: e.clientHeight * a.y,
			x: i * a.x,
			y: r * a.y
		};
	}(t, n);
	else {
		let n = rl(e);
		r = {
			x: t.x - n.x,
			y: t.y - n.y,
			width: t.width,
			height: t.height
		};
	}
	return ua(r);
}
function cl(e) {
	return Z(e).position === "static";
}
function ll(e, t) {
	if (!os(e) || Z(e).position === "fixed") return null;
	if (t) return t(e);
	let n = e.offsetParent;
	return Y(e) === n && (n = n.ownerDocument.body), n;
}
function ul(e, t) {
	let n = J(e);
	if (us(e)) return n;
	if (!os(e)) {
		let t = sc(e);
		for (; t && !ac(t);) {
			if (X(t) && !cl(t)) return t;
			t = sc(t);
		}
		return n;
	}
	let r = ll(e, t);
	for (; r && ls(r) && cl(r);) r = ll(r, t);
	return r && ac(r) && cl(r) && !rc(r) ? n : r || function(e) {
		let t = sc(e);
		for (; os(t) && !ac(t);) {
			if (rc(t)) return t;
			if (us(t)) return null;
			t = sc(t);
		}
		return null;
	}(e) || n;
}
var dl = {
	convertOffsetParentRelativeRectToViewportRelativeRect: function(e) {
		let { elements: t, rect: n, offsetParent: r, strategy: i } = e, a = i === "fixed", o = Y(r), s = t ? us(t.floating) : !1;
		if (r === o || s && a) return n;
		let c = {
			scrollLeft: 0,
			scrollTop: 0
		}, l = G(1), u = G(0), d = os(r);
		if ((d || !a) && ((is(r) !== "body" || cs(o)) && (c = oc(r)), d)) {
			let e = il(r);
			l = tl(r), u.x = e.x + r.clientLeft, u.y = e.y + r.clientTop;
		}
		let f = o && !d && !a ? ol(o, c) : G(0);
		return {
			width: n.width * l.x,
			height: n.height * l.y,
			x: n.x * l.x - c.scrollLeft * l.x + u.x + f.x,
			y: n.y * l.y - c.scrollTop * l.y + u.y + f.y
		};
	},
	getDocumentElement: Y,
	getClippingRect: function(e) {
		let { element: t, boundary: n, rootBoundary: r, strategy: i } = e, a = [...n === "clippingAncestors" ? us(t) ? [] : function(e, t) {
			let n = t.get(e);
			if (n) return n;
			let r = lc(e, [], !1).filter((e) => X(e) && is(e) !== "body"), i = null, a = Z(e).position === "fixed", o = a ? sc(e) : e;
			for (; X(o) && !ac(o);) {
				let e = Z(o), t = rc(o), n = i ? i.position : a ? "fixed" : "";
				!t && (n === "fixed" || n === "absolute" && e.position === "static") ? r = r.filter((e) => e !== o) : i = e, o = sc(o);
			}
			return t.set(e, r), r;
		}(t, this._c) : [].concat(n), r], o = sl(t, a[0], i), s = o.top, c = o.right, l = o.bottom, u = o.left;
		for (let e = 1; e < a.length; e++) {
			let n = sl(t, a[e], i);
			s = W(n.top, s), c = ai(n.right, c), l = ai(n.bottom, l), u = W(n.left, u);
		}
		return {
			width: c - u,
			height: l - s,
			x: u,
			y: s
		};
	},
	getOffsetParent: ul,
	getElementRects: async function(e) {
		let t = this.getOffsetParent || ul, n = await (0, this.getDimensions)(e.floating);
		return {
			reference: function(e, t, n) {
				let r = os(t), i = Y(t), a = n === "fixed", o = il(e, !0, a, t), s = {
					scrollLeft: 0,
					scrollTop: 0
				}, c = G(0);
				if ((r || !a) && ((is(t) !== "body" || cs(i)) && (s = oc(t)), r)) {
					let e = il(t, !0, a, t);
					c.x = e.x + t.clientLeft, c.y = e.y + t.clientTop;
				}
				!r && i && (c.x = al(i));
				let l = i && !r && !a ? ol(i, s) : G(0);
				return {
					x: o.left + s.scrollLeft - c.x - l.x,
					y: o.top + s.scrollTop - c.y - l.y,
					width: o.width,
					height: o.height
				};
			}(e.reference, await t(e.floating), e.strategy),
			floating: {
				x: 0,
				y: 0,
				width: n.width,
				height: n.height
			}
		};
	},
	getClientRects: function(e) {
		return e.getClientRects ? Array.from(e.getClientRects()) : [];
	},
	getDimensions: function(e) {
		let { width: t, height: n } = dc(e);
		return {
			width: t,
			height: n
		};
	},
	getScale: tl,
	isElement: X,
	isRTL: function(e) {
		return Z(e).direction === "rtl";
	}
};
function eu(e, t) {
	return e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
}
function tu(e, t, n, r) {
	r === void 0 && (r = {});
	let { ancestorScroll: i = !0, ancestorResize: a = !0, elementResize: o = typeof ResizeObserver == "function", layoutShift: s = typeof IntersectionObserver == "function", animationFrame: c = !1 } = r, l = el(e), u = i || a ? [...l ? lc(l) : [], ...t ? lc(t) : []] : [];
	u.forEach((e) => {
		i && e.addEventListener("scroll", n), a && e.addEventListener("resize", n);
	});
	let d = l && s ? function(e, t, n) {
		let r = null, i, a = Y(e);
		function o() {
			var e;
			clearTimeout(i), (e = r) == null || e.disconnect(), r = null;
		}
		function s(n, c) {
			n === void 0 && (n = !1), c === void 0 && (c = 1), o();
			let l = e.getBoundingClientRect(), { left: u, top: d, width: f, height: p } = l;
			if (n || t(), !f || !p) return;
			let m = si(d), h = si(a.clientWidth - (u + f)), g = si(a.clientHeight - (d + p)), _ = si(u), v = {
				rootMargin: -m + "px " + -h + "px " + -g + "px " + -_ + "px",
				threshold: W(0, ai(1, c)) || 1
			}, y = !0;
			function b(t) {
				let n = t[0].intersectionRatio;
				if (!eu(l, e.getBoundingClientRect())) return s();
				if (n !== c) {
					if (!y) return s();
					n ? s(!1, n) : i = setTimeout(() => {
						s(!1, 1e-7);
					}, 1e3);
				}
				y = !1;
			}
			try {
				r = new IntersectionObserver(b, {
					...v,
					root: a.ownerDocument
				});
			} catch {
				r = new IntersectionObserver(b, v);
			}
			r.observe(e);
		}
		let c = J(e), l = () => s(n);
		return c.addEventListener("resize", l), s(!0), () => {
			c.removeEventListener("resize", l), o();
		};
	}(l, n, a) : null, f = -1, p = null;
	o && (p = new ResizeObserver((e) => {
		let [r] = e;
		r && r.target === l && p && t && (p.unobserve(t), cancelAnimationFrame(f), f = requestAnimationFrame(() => {
			var e;
			(e = p) == null || e.observe(t);
		})), n();
	}), l && !c && p.observe(l), t && p.observe(t));
	let m, h = c ? il(e) : null;
	function g() {
		let t = il(e);
		h && !eu(h, t) && n(), h = t, m = requestAnimationFrame(g);
	}
	return c && g(), n(), () => {
		var e;
		u.forEach((e) => {
			i && e.removeEventListener("scroll", n), a && e.removeEventListener("resize", n);
		}), d?.(), (e = p) == null || e.disconnect(), p = null, c && cancelAnimationFrame(m);
	};
}
var nu = uo, ru = es, iu = io, au = ns, ou = so, su = ro, cu = ts, lu = (e, t, n) => {
	let r = /* @__PURE__ */ new Map(), i = n ?? {}, a = {
		...dl,
		...i.platform,
		_c: r
	};
	return no(e, t, {
		...i,
		platform: a
	});
};
// ../../node_modules/.pnpm/@zag-js+popper@1.43.3/node_modules/@zag-js/popper/dist/get-anchor.mjs
function uu(e = 0, t = 0, n = 0, r = 0) {
	if (typeof DOMRect == "function") return new DOMRect(e, t, n, r);
	let i = {
		x: e,
		y: t,
		width: n,
		height: r,
		top: t,
		right: e + n,
		bottom: t + r,
		left: e
	};
	return {
		...i,
		toJSON: () => i
	};
}
// ../../node_modules/.pnpm/@zag-js+popper@1.43.3/node_modules/@zag-js/popper/dist/middleware.mjs
var du = (e) => ({
	variable: e,
	reference: `var(${e})`
}), Q = {
	arrowSize: du("--arrow-size"),
	arrowSizeHalf: du("--arrow-size-half"),
	arrowBg: du("--arrow-background"),
	transformOrigin: du("--transform-origin"),
	arrowOffset: du("--arrow-offset")
}, ed = (e) => e === "top" || e === "bottom" ? "y" : "x", td = {
	name: "rects",
	fn({ rects: e }) {
		return { data: e };
	}
}, nd = (e) => {
	if (e) return {
		name: "shiftArrow",
		fn({ placement: t, middlewareData: n }) {
			if (!n.arrow) return {};
			let { x: r, y: i } = n.arrow, a = t.split("-")[0];
			return Object.assign(e.style, {
				left: r == null ? "" : `${r}px`,
				top: i == null ? "" : `${i}px`,
				[a]: `calc(100% + ${Q.arrowOffset.reference})`
			}), {};
		}
	};
};
function rd(e) {
	return e.split("-")[0];
}
// ../../node_modules/.pnpm/@zag-js+popper@1.43.3/node_modules/@zag-js/popper/dist/get-placement.mjs
var id = {
	strategy: "absolute",
	placement: "bottom",
	listeners: !0,
	restoreStyles: !1,
	applyStyles: !0,
	gutter: 8,
	flip: !0,
	slide: !0,
	overlap: !1,
	sameWidth: !1,
	fitViewport: !1,
	overflowPadding: 8,
	arrowPadding: 4
};
function ad(e, t) {
	let n = e.devicePixelRatio || 1;
	return Math.round(t * n) / n;
}
function od(e, t) {
	return e != null && Math.abs(e - t) < .5;
}
function sd(e) {
	return typeof e == "function" ? e() : e === "clipping-ancestors" ? "clippingAncestors" : e;
}
var cd = [
	"transform",
	"visibility",
	"pointer-events",
	"--x",
	"--y",
	"--z-index",
	"--reference-width",
	"--reference-height",
	"--available-width",
	"--available-height",
	"--transform-origin"
], ld = [
	"top",
	"right",
	"bottom",
	"left"
];
function ud(e, t) {
	if (!e) return et;
	let n = new Map(t.map((t) => [t, e.style.getPropertyValue(t)]));
	return () => {
		n.forEach((t, n) => {
			t ? e.style.setProperty(n, t) : e.style.removeProperty(n);
		}), e.style.length === 0 && e.removeAttribute("style");
	};
}
function dd(e) {
	return e == null ? null : en(e) ? e : typeof e == "object" && e && "contextElement" in e && e.contextElement ? e.contextElement : e;
}
function ef(e, t, n = {}) {
	var r;
	let i = () => (typeof t == "function" ? t() : t) ?? null, a = () => {
		let t = typeof e == "function" ? e() : e;
		return n.getAnchorElement?.() ?? t;
	}, o = () => {
		let e = a();
		return !e && !n.getAnchorRect ? null : function(e, t) {
			return {
				contextElement: en(e) ? e : e?.contextElement,
				getBoundingClientRect: () => {
					let n = e, r = t?.(n);
					return r || !n ? function(e) {
						if (!e) return uu();
						let { x: t, y: n, width: r, height: i } = e;
						return uu(t, n, r, i);
					}(r) : n.getBoundingClientRect();
				}
			};
		}(e, n.getAnchorRect);
	}, s = Object.assign({}, id, n), c = [], l = null, u, d, { placement: f, strategy: p, onComplete: m, onPositioned: h } = s, g, _, v = !1, y, b, x = et, S = (r = s.listeners) ? r === !0 ? {
		ancestorResize: !0,
		ancestorScroll: !0,
		elementResize: !0,
		layoutShift: !0
	} : r : {};
	async function C() {
		(function() {
			if (!s.listeners) return;
			let e = a(), t = o(), n = i();
			t && n && (dd(e) !== dd(y) || n !== b) && (x(), y = e, b = n, x = tu(t, n, w, S));
		})();
		let e = i();
		if (!e) return;
		e !== l && (function(e) {
			u?.(), d?.(), l = e, u = s.restoreStyles ? ud(e, cd) : void 0;
			let t = e.querySelector("[data-part=arrow]");
			d = s.restoreStyles ? ud(t, ld) : void 0, c = [
				function(e, t) {
					if (!sn(t.offset ?? t.gutter)) return nu(({ placement: n }) => {
						let r = (e?.clientHeight || 0) / 2, i = t.offset?.mainAxis ?? t.gutter, a = typeof i == "number" ? i + r : i ?? r, { hasAlign: o } = (
						// ../../node_modules/.pnpm/@zag-js+popper@1.43.3/node_modules/@zag-js/popper/dist/placement.mjs
						function(e) {
							let [t, n] = e.split("-");
							return {
								side: t,
								align: n,
								hasAlign: n != null
							};
						})(n), s = o ? void 0 : t.shift, c = t.offset?.crossAxis ?? s;
						return rt({
							crossAxis: c,
							mainAxis: a,
							alignmentAxis: t.shift
						});
					});
				}(t, s),
				function(e) {
					if (e.flip) return iu(() => {
						let t = sd(e.boundary);
						return {
							...t ? { boundary: t } : void 0,
							padding: e.overflowPadding,
							fallbackPlacements: e.flip === !0 ? void 0 : e.flip
						};
					});
				}(s),
				function(e) {
					if (e.slide || e.overlap) return ru(() => {
						let t = sd(e.boundary);
						return {
							...t ? { boundary: t } : void 0,
							mainAxis: e.slide,
							crossAxis: e.overlap,
							padding: e.overflowPadding,
							limiter: cu()
						};
					});
				}(s),
				function(e, t, n) {
					return su({
						element: e || t.createElement("div"),
						padding: n.arrowPadding
					});
				}(t, e.ownerDocument, s),
				nd(t),
				function(e, t) {
					return {
						name: "transformOrigin",
						fn(n) {
							let { elements: r, middlewareData: i, placement: a, rects: o, y: s } = n, c = a.split("-")[0], l = ed(c), u = i.arrow?.x || 0, d = i.arrow?.y || 0, f = t?.clientWidth || 0, p = t?.clientHeight || 0, m = u + f / 2, h = d + p / 2, g = Math.abs(i.shift?.y || 0), _ = o.reference.height / 2, v = p / 2, y = e.offset?.mainAxis ?? e.gutter, b = typeof y == "number" ? y + v : y ?? v, x = g > b, S = {
								top: `${m}px calc(100% + ${b}px)`,
								bottom: `${m}px ${-b}px`,
								left: `calc(100% + ${b}px) ${h}px`,
								right: `${-b}px ${h}px`
							}[c], C = `${m}px ${o.reference.y + _ - s}px`, w = !!e.overlap && l === "y" && x;
							return r.floating.style.setProperty(Q.transformOrigin.variable, w ? C : S), { data: { transformOrigin: w ? C : S } };
						}
					};
				}({
					gutter: s.gutter,
					offset: s.offset,
					overlap: s.overlap
				}, t),
				function(e) {
					if (e.sizeMiddleware === !1 && !e.sameWidth && !e.fitViewport) return;
					let t, n, r, i;
					return au(() => {
						let a = sd(e.boundary);
						return {
							padding: e.overflowPadding,
							...a ? { boundary: a } : void 0,
							apply({ elements: e, rects: a, availableHeight: o, availableWidth: s }) {
								let c = e.floating, l = Math.round(a.reference.width), u = Math.round(a.reference.height);
								s = Math.floor(s), o = Math.floor(o), od(t, l) || (c.style.setProperty("--reference-width", `${l}px`), t = l), od(n, u) || (c.style.setProperty("--reference-height", `${u}px`), n = u), od(r, s) || (c.style.setProperty("--available-width", `${s}px`), r = s), od(i, o) || (c.style.setProperty("--available-height", `${o}px`), i = o);
							}
						};
					});
				}(s),
				function(e) {
					if (e.hideWhenDetached) return ou(() => ({
						strategy: "referenceHidden",
						boundary: sd(e.boundary) ?? "clippingAncestors"
					}));
				}(s),
				td
			];
		}(e), v = !1);
		let t = o();
		if (!t) return;
		let n = await lu(t, e, {
			placement: f,
			middleware: c,
			strategy: p
		}), r = de(e), h = ad(r, n.x), C = ad(r, n.y);
		if (m?.({
			...n,
			x: h,
			y: C
		}), s.applyStyles !== !1 && (od(g, h) || (e.style.setProperty("--x", `${h}px`), g = h), od(_, C) || (e.style.setProperty("--y", `${C}px`), _ = C), s.hideWhenDetached && (n.middlewareData.hide?.referenceHidden ? (e.style.setProperty("visibility", "hidden"), e.style.setProperty("pointer-events", "none")) : (e.style.removeProperty("visibility"), e.style.removeProperty("pointer-events"))), !v)) {
			let t = e.firstElementChild;
			t && (e.style.setProperty("--z-index", dn(t).zIndex), v = !0);
		}
	}
	async function w() {
		n.updatePosition ? (await n.updatePosition({
			updatePosition: C,
			floatingElement: i()
		}), h?.({ placed: !0 })) : await C();
	}
	return w(), () => {
		x(), d?.(), u?.(), h?.({ placed: !1 });
	};
}
function tf(e, t, n = {}) {
	let { defer: r, ...i } = n, a = r ? st : (e) => e(), o = [];
	return o.push(a(() => {
		o.push(ef(e, t, i));
	})), () => {
		o.forEach((e) => e?.());
	};
}
// ../../node_modules/.pnpm/@zag-js+popper@1.43.3/node_modules/@zag-js/popper/dist/get-styles.mjs
var nf = {
	bottom: "rotate(45deg)",
	left: "rotate(135deg)",
	top: "rotate(225deg)",
	right: "rotate(315deg)"
};
function rf(e = {}) {
	let { placement: t, sameWidth: n, fitViewport: r, strategy: i = "absolute" } = e;
	return {
		arrow: {
			position: "absolute",
			width: Q.arrowSize.reference,
			height: Q.arrowSize.reference,
			[Q.arrowSizeHalf.variable]: `calc(${Q.arrowSize.reference} / 2)`,
			[Q.arrowOffset.variable]: `calc(${Q.arrowSizeHalf.reference} * -1)`
		},
		arrowTip: {
			transform: t ? nf[t.split("-")[0]] : void 0,
			background: Q.arrowBg.reference,
			top: "0",
			left: "0",
			width: "100%",
			height: "100%",
			position: "absolute",
			zIndex: "inherit"
		},
		floating: {
			position: i,
			isolation: "isolate",
			minWidth: n ? void 0 : "max-content",
			width: n ? "var(--reference-width)" : void 0,
			maxWidth: r ? "var(--available-width)" : void 0,
			maxHeight: r ? "var(--available-height)" : void 0,
			pointerEvents: t ? void 0 : "none",
			top: "0px",
			left: "0px",
			transform: t ? "translate3d(var(--x), var(--y), 0)" : "translate3d(0, -100vh, 0)",
			zIndex: "var(--z-index)"
		}
	};
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/use-popover-context.js
var [af, of] = nn({ name: "PopoverContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/popover-content.svelte
sf = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function cf(e, t) {
	ee(t, !0);
	let n = y(t, "ref", 15, null), r = te(t, sf), a = of(), o = cr(), s = I(() => an(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var d = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), u();
		}
	}, f = v(), p = A(f), m = (e) => {
		H(e, R({ as: "div" }, () => M(s), {
			[i()]: l,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, _ = I(() => !o().unmounted);
	return h(p, (e) => {
		M(_) && e(m);
	}), g(e, f), c(d);
}
r(cf, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/popover-positioner.svelte
var lf = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function uf(e, t) {
	ee(t, !0);
	let n = y(t, "ref", 15, null), r = te(t, lf), i = of(), a = cr(), o = I(() => an(i().getPositionerProps(), r));
	var s = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), u();
		}
	}, l = v(), d = A(l), f = (e) => {
		H(e, R({ as: "div" }, () => M(o), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, p = I(() => !a().unmounted);
	return h(d, (e) => {
		M(p) && e(f);
	}), g(e, l), c(s);
}
r(uf, { ref: {} }, [], [], { mode: "open" });
var $ = tt("popover").parts("arrow", "arrowTip", "anchor", "trigger", "indicator", "positioner", "content", "title", "description", "closeTrigger").build(), 
// ../../node_modules/.pnpm/@zag-js+popover@1.43.3/node_modules/@zag-js/popover/dist/popover.dom.mjs
df = (e) => e.ids?.anchor ?? `popover:${e.id}:anchor`, ep = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `popover:${e.id}:trigger:${t}` : `popover:${e.id}:trigger` : B(n) ? n(t) : n;
}, tp = (e) => e.ids?.content ?? `popover:${e.id}:content`, np = (e) => e.ids?.positioner ?? `popover:${e.id}:popper`, rp = (e) => e.ids?.arrow ?? `popover:${e.id}:arrow`, ip = (e) => e.ids?.title ?? `popover:${e.id}:title`, ap = (e) => e.ids?.description ?? `popover:${e.id}:desc`, op = (e) => e.ids?.closeTrigger ?? `popover:${e.id}:close`, sp = (e) => e.getById(df(e)), cp = (e) => e.getById(ep(e)), lp = (e) => er(e.getRootNode(), `[data-scope="popover"][data-part="trigger"]${rn(e.id)}`), up = (e, t) => t == null ? cp(e) ?? lp(e)[0] : e.getById(ep(e, t)), dp = (e) => e.getById(tp(e)), em = (e) => e.getById(np(e)), 
// ../../node_modules/.pnpm/@zag-js+popover@1.43.3/node_modules/@zag-js/popover/dist/popover.connect.mjs
tm = { closeTriggerLabel: "close" }, 
// ../../node_modules/.pnpm/@zag-js+popover@1.43.3/node_modules/@zag-js/popover/dist/popover.machine.mjs
nm = nt({
	props({ props: e }) {
		return {
			closeOnInteractOutside: !0,
			closeOnEscape: !0,
			autoFocus: !0,
			modal: !1,
			portalled: !0,
			restoreFocus: !0,
			...e,
			positioning: {
				placement: "bottom",
				...e.positioning
			}
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e, prop: t, scope: n }) {
		return {
			currentPlacement: e(() => ({ defaultValue: void 0 })),
			renderedElements: e(() => ({ defaultValue: {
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
						triggerElement: up(n, e)
					});
				}
			}))
		};
	},
	computed: { currentPortalled: ({ prop: e }) => !!e("modal") || !!e("portalled") },
	watch({ track: e, prop: t, action: n }) {
		e([() => t("open")], () => {
			n(["toggleVisibility"]);
		});
	},
	entry: ["checkRenderedElements"],
	on: { "TRIGGER_VALUE.SET": { actions: ["setTriggerValue", "reposition"] } },
	states: {
		closed: { on: {
			"CONTROLLED.OPEN": {
				target: "open",
				actions: ["setInitialFocus"]
			},
			TOGGLE: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: [
					"invokeOnOpen",
					"setTriggerValue",
					"setInitialFocus"
				]
			}],
			OPEN: [{
				guard: "isOpenControlled",
				actions: ["invokeOnOpen", "setTriggerValue"]
			}, {
				target: "open",
				actions: [
					"invokeOnOpen",
					"setTriggerValue",
					"setInitialFocus"
				]
			}]
		} },
		open: {
			effects: [
				"trapFocus",
				"preventScroll",
				"hideContentBelow",
				"trackDismissableElement",
				"trackPositioning",
				"proxyTabFocus"
			],
			on: {
				"CONTROLLED.CLOSE": {
					target: "closed",
					actions: ["setFinalFocus"]
				},
				CLOSE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose", "setFinalFocus"]
				}],
				TOGGLE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"POSITIONING.SET": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackPositioning({ context: e, prop: t, scope: n }) {
				e.set("currentPlacement", t("positioning").placement);
				let r = sp(n);
				return tf(() => r ?? up(n, e.get("triggerValue")), () => em(n), {
					...t("positioning"),
					defer: !0,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			trackDismissableElement({ send: e, prop: t, scope: n }) {
				let r = () => dp(n), i = !0;
				return tr(r, {
					type: "popover",
					pointerBlocking: t("modal"),
					exclude: [cp(n), ...lp(n)].filter(Boolean),
					defer: !0,
					onEscapeKeyDown(e) {
						t("onEscapeKeyDown")?.(e), t("closeOnEscape") || e.preventDefault();
					},
					onInteractOutside(e) {
						t("onInteractOutside")?.(e), e.defaultPrevented || (i = !(e.detail.focusable || e.detail.contextmenu), t("closeOnInteractOutside") || e.preventDefault());
					},
					onPointerDownOutside: t("onPointerDownOutside"),
					onFocusOutside: t("onFocusOutside"),
					persistentElements: t("persistentElements"),
					onRequestDismiss: t("onRequestDismiss"),
					onDismiss() {
						e({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: i
						});
					}
				});
			},
			proxyTabFocus({ prop: e, scope: t, context: n }) {
				return e("modal") || !e("portalled") ? void 0 : function(e, t) {
					let { defer: n, ...r } = t, i = n ? st : (e) => e(), a = [];
					return a.push(i(() => {
						a.push(ri(e, r));
					})), () => {
						a.forEach((e) => e?.());
					};
				}(() => dp(t), {
					triggerElement: up(t, n.get("triggerValue")),
					defer: !0,
					getShadowRoot: !0,
					onFocus(e) {
						e.focus({ preventScroll: !0 });
					}
				});
			},
			hideContentBelow({ prop: e, scope: t, context: n }) {
				return e("modal") ? sr(() => [dp(t), up(t, n.get("triggerValue"))], { defer: !0 }) : void 0;
			},
			preventScroll({ prop: e, scope: t }) {
				if (e("modal")) return lr(t.getDoc());
			},
			trapFocus({ prop: e, scope: t, context: n }) {
				return e("modal") ? ar(() => dp(t), {
					preventScroll: !0,
					returnFocusOnDeactivate: !!e("restoreFocus"),
					initialFocus: () => rr({
						root: dp(t),
						getInitialEl: e("initialFocusEl"),
						enabled: e("autoFocus")
					}),
					setReturnFocus: (r) => {
						let i = e("finalFocusEl")?.();
						if (i) return i;
						let a = n.get("triggerValue");
						if (a) {
							let e = up(t, a);
							if (e) return e;
						}
						return lp(t)[0] || r;
					},
					getShadowRoot: !0
				}) : void 0;
			}
		},
		actions: {
			reposition({ event: e, prop: t, scope: n, context: r }) {
				let i = sp(n);
				tf(() => i ?? up(n, r.get("triggerValue")), () => em(n), {
					...t("positioning"),
					...e.options,
					defer: !0,
					listeners: !1,
					onComplete(e) {
						r.set("currentPlacement", e.placement);
					}
				});
			},
			setTriggerValue({ context: e, event: t }) {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			checkRenderedElements({ context: e, scope: t }) {
				st(() => {
					Object.assign(e.get("renderedElements"), {
						title: !!((e) => e.getById(ip(e)))(t),
						description: !!((e) => e.getById(ap(e)))(t)
					});
				});
			},
			setInitialFocus({ prop: e, scope: t }) {
				e("modal") || st(() => {
					rr({
						root: dp(t),
						getInitialEl: e("initialFocusEl"),
						enabled: e("autoFocus")
					})?.focus({ preventScroll: !0 });
				});
			},
			setFinalFocus({ event: e, prop: t, scope: n, context: r }) {
				let i = e.restoreFocus ?? e.previousEvent?.restoreFocus;
				(i == null || i) && t("restoreFocus") && st(() => {
					let e = t("finalFocusEl")?.();
					e ? e.focus({ preventScroll: !0 }) : up(n, r.get("triggerValue"))?.focus({ preventScroll: !0 });
				});
			},
			invokeOnOpen({ prop: e, flush: t }) {
				t(() => {
					e("onOpenChange")?.({ open: !0 });
				});
			},
			invokeOnClose({ prop: e, flush: t }) {
				t(() => {
					e("onOpenChange")?.({ open: !1 });
				});
			},
			toggleVisibility({ event: e, send: t, prop: n }) {
				t({
					type: n("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: e
				});
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/use-popover.svelte.js
rm = (e) => {
	let t = ct(), n = ut(), r = I(() => {
		let r = on(e) || {};
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = lt(nm, () => M(r)), a = I(() => function(e, t) {
		let { state: n, context: r, send: i, computed: a, prop: o, scope: s } = e, c = at(tm, o("translations")), l = n.matches("open"), u = r.get("currentPlacement"), d = u ? rd(u) : void 0, f = a("currentPortalled"), p = r.get("renderedElements"), m = r.get("triggerValue"), h = rf({
			...o("positioning"),
			placement: u
		});
		return {
			portalled: f,
			open: l,
			setOpen(e) {
				n.matches("open") !== e && i({ type: e ? "OPEN" : "CLOSE" });
			},
			triggerValue: m,
			setTriggerValue(e) {
				i({
					type: "TRIGGER_VALUE.SET",
					value: e
				});
			},
			reposition(e = {}) {
				i({
					type: "POSITIONING.SET",
					options: e
				});
			},
			getArrowProps() {
				return t.element({
					id: rp(s),
					...$.arrow.attrs,
					dir: o("dir"),
					style: h.arrow
				});
			},
			getArrowTipProps() {
				return t.element({
					...$.arrowTip.attrs,
					dir: o("dir"),
					style: h.arrowTip
				});
			},
			getAnchorProps() {
				return t.element({
					...$.anchor.attrs,
					dir: o("dir"),
					id: df(s)
				});
			},
			getTriggerProps(e = {}) {
				let { value: n } = e, r = n != null && m === n;
				return t.button({
					...$.trigger.attrs,
					dir: o("dir"),
					type: "button",
					"data-placement": u,
					"data-side": d,
					id: ep(s, n),
					"data-ownedby": s.id,
					"data-value": n,
					"data-current": it(r),
					"aria-haspopup": "dialog",
					"aria-expanded": n == null ? l : l && r,
					"data-state": l ? "open" : "closed",
					"aria-controls": tp(s),
					onPointerDown(e) {
						ue(e) && ce() && e.currentTarget.focus();
					},
					onClick(e) {
						e.defaultPrevented || i({
							type: l && n != null && !r ? "TRIGGER_VALUE.SET" : "TOGGLE",
							value: n
						});
					},
					onBlur(e) {
						i({
							type: "TRIGGER_BLUR",
							target: e.relatedTarget
						});
					}
				});
			},
			getIndicatorProps() {
				return t.element({
					...$.indicator.attrs,
					dir: o("dir"),
					"data-state": l ? "open" : "closed"
				});
			},
			getPositionerProps() {
				return t.element({
					id: np(s),
					...$.positioner.attrs,
					dir: o("dir"),
					style: h.floating
				});
			},
			getContentProps() {
				return t.element({
					...$.content.attrs,
					dir: o("dir"),
					id: tp(s),
					tabIndex: -1,
					role: "dialog",
					"aria-modal": le(o("modal")),
					hidden: !l,
					"data-state": l ? "open" : "closed",
					"data-expanded": it(l),
					"aria-labelledby": p.title ? ip(s) : void 0,
					"aria-describedby": p.description ? ap(s) : void 0,
					"data-placement": u,
					"data-side": d
				});
			},
			getTitleProps() {
				return t.element({
					...$.title.attrs,
					id: ip(s),
					dir: o("dir")
				});
			},
			getDescriptionProps() {
				return t.element({
					...$.description.attrs,
					id: ap(s),
					dir: o("dir")
				});
			},
			getCloseTriggerProps() {
				return t.button({
					...$.closeTrigger.attrs,
					dir: o("dir"),
					id: op(s),
					type: "button",
					"aria-label": c.closeTriggerLabel,
					onClick(e) {
						e.defaultPrevented || (e.stopPropagation(), i({ type: "CLOSE" }));
					}
				});
			}
		};
	}(i, U));
	return () => M(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/popover-root.svelte
im = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"open",
	"children"
]);
function am(e, t) {
	let n = T();
	ee(t, !0);
	let r = y(t, "open", 15), i = y(t, "children", 7), a = te(t, im), s = I(() => nr(a)), d = I(() => E(M(s), 2)), f = I(() => M(d)[0]), p = I(() => M(d)[1]), m = I(() => ({
		...M(p),
		id: M(p).id ?? n,
		open: r(),
		onOpenChange(e) {
			M(p).onOpenChange?.(e), r() !== void 0 && r(e.open);
		}
	})), h = rm(() => M(m)), _ = I(() => ({
		...M(f),
		present: h().open
	})), b = ir(() => M(_));
	af(h), or(b);
	var x = {
		get open() {
			return r();
		},
		set open(e) {
			r(e), u();
		},
		get children() {
			return i();
		},
		set children(e) {
			i(e), u();
		}
	}, S = v(), C = A(S);
	return o(C, () => i() ?? l), g(e, S), c(x);
}
r(am, {
	open: {},
	children: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/popover-trigger.svelte
var om = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sm(e, t) {
	ee(t, !0);
	let n = y(t, "ref", 15, null), r = te(t, om), i = I(() => dt()(r, ["value"])), a = I(() => E(M(i), 2)), o = I(() => M(a)[0]), s = I(() => M(a)[1]), l = of(), d = cr(), f = I(() => {
		let e = l().getTriggerProps(M(o));
		return an({
			...e,
			"aria-controls": d().unmounted ? void 0 : e["aria-controls"]
		}, M(s));
	});
	return H(e, R({ as: "button" }, () => M(f), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), c({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), u();
		}
	});
}
r(sm, { ref: {} }, [], [], { mode: "open" });
// src/kit/RichEditor.svelte
var cm = /* @__PURE__ */ e({ default: () => ng }), lm = t("<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5\"></path><path d=\"M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5\"></path></svg>"), um = n("<form class=\"link-form svelte-9gj0md\" novalidate=\"\"><input part=\"link-input\" type=\"url\" inputmode=\"url\" placeholder=\"https://\" class=\"svelte-9gj0md\"/> <button type=\"submit\" class=\"af-button primary\" part=\"link-apply\"> </button></form>"), dm = n("<!> <!>", 1), eh = n("<div part=\"toolbar\" class=\"toolbar svelte-9gj0md\"><button type=\"button\" part=\"tool-bold\" class=\"tool svelte-9gj0md\"><b>B</b></button> <button type=\"button\" part=\"tool-italic\" class=\"tool svelte-9gj0md\"><i>I</i></button> <button type=\"button\" part=\"tool-bullet-list\" class=\"tool svelte-9gj0md\">•</button> <button type=\"button\" part=\"tool-numbered-list\" class=\"tool svelte-9gj0md\">1.</button> <!></div>"), th = n("<span part=\"placeholder\" class=\"placeholder svelte-9gj0md\" aria-hidden=\"true\"> </span>"), nh = n("<div class=\"mention-empty svelte-9gj0md\"> </div>"), rh = n("<div class=\"mention-title svelte-9gj0md\" part=\"mention-title\" aria-hidden=\"true\"> </div>"), ih = n("<div class=\"mention-scope svelte-9gj0md\" part=\"mention-scope\" role=\"option\" tabindex=\"-1\" data-kind=\"scope\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\" class=\"svelte-9gj0md\"><circle cx=\"11\" cy=\"11\" r=\"7\"></circle><path d=\"m20 20-3.5-3.5\"></path></svg> <span class=\"mention-name svelte-9gj0md\"> </span></div>"), ah = n("<div class=\"mention-scopes svelte-9gj0md\"></div>"), oh = n("<span class=\"mention-name svelte-9gj0md\"> </span>"), sh = n("<span class=\"mention-meta svelte-9gj0md\"> </span>"), ch = n("<span class=\"mention-meta mention-side svelte-9gj0md\"> </span>"), lh = n("<span class=\"af-avatar mention-avatar svelte-9gj0md\" aria-hidden=\"true\"> </span> <span class=\"mention-text svelte-9gj0md\"><span class=\"mention-name svelte-9gj0md\"> </span> <!></span> <!>", 1), uh = n("<div class=\"mention-option svelte-9gj0md\" part=\"mention-option\" role=\"option\" tabindex=\"-1\"><!></div>"), dh = n("<div class=\"mention-group\" role=\"group\"><!> <!></div>"), eg = n("<div class=\"af-kit editor svelte-9gj0md\"><!> <div class=\"surface svelte-9gj0md\"><!> <div part=\"content\" class=\"content svelte-9gj0md\"></div></div> <div part=\"mention-menu\" class=\"af-overlay mention-menu svelte-9gj0md\" popover=\"manual\" role=\"listbox\"><!></div></div>"), tg = {
	hash: "svelte-9gj0md",
	code: ".editor.svelte-9gj0md {display:flex;flex-direction:column;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-surface);}.editor.svelte-9gj0md:focus-within {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}.editor[data-readonly].svelte-9gj0md {border-color:transparent;background:transparent;}.toolbar.svelte-9gj0md {display:flex;gap:2px;padding:4px;border-bottom:1px solid var(--k-line);}.tool.svelte-9gj0md, [data-scope='popover'][data-part='trigger'].tool {min-width:28px;height:28px;padding:0 6px;border:0;border-radius:4px;background:none;color:var(--k-fg);font:inherit;cursor:pointer;}\n  @media (hover: hover) {.tool.svelte-9gj0md:not(:disabled):hover, [data-scope='popover'][data-part='trigger'].tool:hover {background:color-mix(in oklab, var(--k-fg) 6%, transparent);} }.tool.svelte-9gj0md:not(:disabled):active {background:color-mix(in oklab, var(--k-fg) 10%, transparent);}.tool[aria-pressed='true'].svelte-9gj0md, [data-scope='popover'][data-part='trigger'].tool[aria-pressed='true'] {background:color-mix(in oklab, var(--k-primary) 14%, transparent);}.tool.svelte-9gj0md:disabled {opacity:0.55;cursor:default;}.tool.svelte-9gj0md:focus-visible {outline:none;box-shadow:0 0 0 3px var(--k-focus-ring);}.surface.svelte-9gj0md {position:relative;}.placeholder.svelte-9gj0md {position:absolute;inset:8px 12px auto;color:var(--k-muted);pointer-events:none;}.content.svelte-9gj0md > [contenteditable] {min-height:4.5em;padding:8px 12px;outline:none;white-space:pre-wrap;word-wrap:break-word;font-variant-ligatures:none;}.editor[data-readonly].svelte-9gj0md .content:where(.svelte-9gj0md) > [contenteditable] {min-height:0;padding:0;}.content.svelte-9gj0md p {margin:0 0 0.5em;}.content.svelte-9gj0md > [contenteditable] > :last-child {margin-bottom:0;}.content.svelte-9gj0md ul, .content.svelte-9gj0md ol {margin:0 0 0.5em;padding-left:1.5em;}.content.svelte-9gj0md a {color:var(--k-primary);}.editor[data-single-line].svelte-9gj0md .content:where(.svelte-9gj0md) > [contenteditable] {min-height:0;padding:4px 8px;white-space:nowrap;overflow:hidden;}.editor[data-single-line].svelte-9gj0md .content:where(.svelte-9gj0md) p {margin:0;}.content.svelte-9gj0md .af-mention-holder {display:inline;}.content.svelte-9gj0md .af-mention {display:inline-flex;align-items:center;gap:4px;padding:0 6px;border-radius:999px;vertical-align:baseline;background:color-mix(in oklab, var(--k-primary) 12%, transparent);color:var(--k-fg);font-size:0.95em;line-height:1.5;}.content.svelte-9gj0md .af-mention[data-state='restricted'] {background:color-mix(in oklab, var(--k-fg) 7%, transparent);color:var(--k-muted);}.content.svelte-9gj0md .af-mention[data-state='deleted'] {background:color-mix(in oklab, var(--k-fg) 7%, transparent);color:var(--k-muted);}.content.svelte-9gj0md .af-mention[data-state='deleted'] .af-mention-label {text-decoration:line-through;}.content.svelte-9gj0md .af-mention-link {color:inherit;text-decoration:none;}\n  @media (hover: hover) {.content.svelte-9gj0md .af-mention-link:hover {text-decoration:underline;} }.content.svelte-9gj0md .af-mention-avatar {width:16px;height:16px;font-size:10px;}.content.svelte-9gj0md table {border-collapse:collapse;}.content.svelte-9gj0md th, .content.svelte-9gj0md td {border:1px solid var(--k-line);padding:4px 8px;}.content.svelte-9gj0md ul[data-type='taskList'] {list-style:none;padding-left:0.25em;}.content.svelte-9gj0md ul[data-type='taskList'] li {display:flex;gap:6px;}[data-scope='popover'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}.mention-menu.svelte-9gj0md {position:fixed;inset:auto;margin:0;padding:4px;min-width:240px;max-width:360px;max-height:320px;}.mention-menu.svelte-9gj0md:popover-open {display:flex;flex-direction:column;}.mention-title.svelte-9gj0md {padding:6px 8px 2px;color:var(--k-muted);font-size:12px;font-weight:600;}.mention-option.svelte-9gj0md {display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:4px;cursor:pointer;}.mention-option[aria-selected='true'].svelte-9gj0md {background:color-mix(in oklab, var(--k-primary) 10%, transparent);}.mention-avatar.svelte-9gj0md {flex:none;width:24px;height:24px;font-size:12px;}.mention-text.svelte-9gj0md {display:flex;flex-direction:column;min-width:0;flex:1;}.mention-name.svelte-9gj0md {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.mention-meta.svelte-9gj0md {color:var(--k-muted);font-size:12px;}.mention-side.svelte-9gj0md {flex:none;}.mention-empty.svelte-9gj0md {padding:8px;color:var(--k-muted);}.mention-scopes.svelte-9gj0md {display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px 6px;}.mention-scope.svelte-9gj0md {display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:2px 8px;border:1px solid var(--k-line);border-radius:999px;color:var(--k-fg);font-size:12px;cursor:pointer;}.mention-scope.svelte-9gj0md svg:where(.svelte-9gj0md) {flex:none;color:var(--k-muted);}.mention-scope[aria-selected='true'].svelte-9gj0md {border-color:var(--k-primary);background:color-mix(in oklab, var(--k-primary) 10%, transparent);}.link-form.svelte-9gj0md {display:flex;gap:6px;padding:8px;}.link-form.svelte-9gj0md input:where(.svelte-9gj0md) {min-width:240px;min-height:32px;padding:0 8px;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-bg);color:var(--k-fg);font:inherit;}.link-form.svelte-9gj0md input:where(.svelte-9gj0md):focus-visible {outline:none;border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}\n  @media (forced-colors: active) {.editor.svelte-9gj0md:focus-within {outline:2px solid;outline-offset:1px;}.tool.svelte-9gj0md:focus-visible, .link-form.svelte-9gj0md input:where(.svelte-9gj0md):focus-visible {outline:2px solid;outline-offset:1px;}\n  }"
};
function ng(e, t) {
	ee(t, !0), a(e, tg);
	let n = y(t, "value", 7, ""), r = y(t, "readonly", 7, !1), i = y(t, "placeholder", 7, null), o = y(t, "label", 7, null), l = y(t, "locale", 7, null), T = y(t, "strings", 7, null), E = y(t, "mentions", 7, null), j = y(t, "singleLine", 7, !1), te = y(t, "mentionMap", 7, null), R = t.$$host, B = I(() => re(l(), T() ?? void 0)), se = L(null), V = L(null), ce = L(!0), le = L(b({
		bold: !1,
		italic: !1,
		bulletList: !1,
		orderedList: !1,
		link: !1
	})), ue = L(!1), de = L(""), et = L(null);
	w(() => ae(M(et), M(ue), R));
	let tt = null, nt = null, H = L(null), U = L(0), rt = L(null), it = `af-mention-${Math.random().toString(36).slice(2, 9)}`;
	w(() => ae(M(rt), M(H) !== null, R)), w(() => x(R, "keydown", (e) => {
		e.key === "Escape" && ei(e) && e.defaultPrevented && M(H) && (M(V) && tt?.(M(V).view), z(H, null));
	})), w(() => {
		let e = M(H)?.rect?.();
		M(rt) && e && (M(rt).style.left = `${Math.max(0, e.left)}px`, M(rt).style.top = `${e.bottom + 4}px`);
	});
	let at = I(() => {
		let e = [];
		return (M(H)?.entries ?? []).forEach((t, n) => {
			let r = e[e.length - 1];
			r && r.key === t.group ? r.rows.push({
				entry: t,
				at: n
			}) : e.push({
				key: t.group,
				title: t.title,
				rows: [{
					entry: t,
					at: n
				}]
			});
		}), e;
	});
	async function ot(e) {
		let t = M(H);
		if (!t) return;
		if (e.kind === "item") {
			t.command(e);
			return;
		}
		let n = E(), r = ln(e);
		if (!n || !r) return;
		let i = await n(t.query, r);
		if (M(H) !== t) return;
		let a = nt?.(i) ?? [];
		z(H, {
			...t,
			entries: a
		}), z(U, 0);
	}
	let st = (e) => e.some((e) => e.kind !== "scope"), ct = (e) => !st(e.entries) && /\s/.test(e.query.trim()), lt = {
		show(e) {
			z(H, ct(e) ? null : e), z(U, 0);
		},
		update(e) {
			z(H, ct(e) ? null : e), z(U, 0);
		},
		hide() {
			z(H, null);
		},
		key(e) {
			let t = M(H);
			if (!t) return !1;
			let n = t.entries.length;
			if (e.key === "Escape") return M(V) && tt?.(M(V).view), z(H, null), !0;
			if (n === 0) return !1;
			if (e.key === "ArrowDown") return z(U, (M(U) + 1) % n), !0;
			if (e.key === "ArrowUp") return z(U, (M(U) - 1 + n) % n), !0;
			if (e.key === "Enter" || e.key === "Tab") {
				let e = t.entries[M(U)];
				return e && ot(e), !0;
			}
			return !1;
		}
	};
	w(() => {
		let e = M(V)?.view.dom;
		if (e) {
			if (M(H)) e.setAttribute("aria-haspopup", "listbox"), e.setAttribute("aria-expanded", "true"), e.setAttribute("aria-controls", it), M(H).entries.length > 0 ? e.setAttribute("aria-activedescendant", `${it}-${M(U)}`) : e.removeAttribute("aria-activedescendant");
			else for (let t of [
				"aria-expanded",
				"aria-controls",
				"aria-activedescendant"
			]) e.removeAttribute(t);
		}
	}), w(() => {
		M(V) && cn(M(V), {
			map: te() ?? null,
			strings: M(B)
		});
	});
	let ut, dt = null, en = !1, nn = !1, rn = (e) => e.getMarkdown().replace(/\u00A0+$/gm, "").trimEnd();
	function an() {
		if (clearTimeout(ut), ut = void 0, !M(V) || !en) return;
		en = !1;
		let e = rn(M(V));
		e !== (n() ?? "") && e !== dt && (dt = e, oe(R, "change", { value: e }));
	}
	function on(e, t) {
		nn = !1, rn(e) !== t && (e.commands.setContent(t, {
			contentType: "markdown",
			emitUpdate: !1
		}), en = !1, dt = null);
	}
	function sn(e) {
		z(ce, e.isEmpty, !0), z(le, {
			bold: e.isActive("bold"),
			italic: e.isActive("italic"),
			bulletList: e.isActive("bulletList"),
			orderedList: e.isActive("orderedList"),
			link: e.isActive("link")
		}, !0);
	}
	w(() => {
		let e = M(se);
		if (!e) return;
		let t = !!j(), i = !1, a = null;
		return import("./markdown-DefeAqdx.js").then(({ createMarkdownEditor: o, exitSuggestion: s, flatten: c }) => {
			if (i) return;
			tt = s, nt = c;
			let l = o({
				element: e,
				content: C(() => n() ?? ""),
				editable: C(() => !r()),
				singleLine: t,
				mention: {
					source: () => C(() => E()),
					controller: lt,
					strings: () => C(() => M(B))
				},
				onUpdate() {
					en = !0, clearTimeout(ut), ut = setTimeout(an, 600);
				},
				onBlur() {
					an(), nn && on(l, n() ?? "");
				},
				onFocus() {}
			});
			cn(l, {
				map: C(() => te() ?? null),
				strings: C(() => M(B))
			}), l.on("transaction", () => sn(l)), a = l, sn(l), z(V, l), R.editor = l;
		}), () => {
			i = !0, z(H, null), an(), a?.destroy(), R.editor === a && (R.editor = null), z(V, null);
		};
	}), w(() => {
		let e = n() ?? "", t = M(V);
		t && C(() => {
			t.isFocused ? nn = !0 : on(t, e);
		});
	}), w(() => {
		let e = M(V)?.view.dom;
		e && (o() ? e.setAttribute("aria-label", o()) : e.removeAttribute("aria-label"));
	}), w(() => {
		let e = !r();
		M(V) && M(V).isEditable !== e && M(V).setEditable(e, !1);
	});
	function dn(e) {
		e && M(V) && z(de, M(V).getAttributes("link").href ?? "", !0), z(ue, e, !0);
	}
	function er() {
		if (!M(V)) return;
		let e = M(de).trim(), t = M(V).chain().focus().extendMarkRange("link");
		e ? M(V).state.selection.empty && !M(V).isActive("link") ? t.insertContent({
			type: "text",
			text: e,
			marks: [{
				type: "link",
				attrs: { href: e }
			}]
		}).run() : t.setLink({ href: e }).run() : t.unsetLink().run(), z(ue, !1);
	}
	let tr = (e) => e.preventDefault();
	var nr = {
		get value() {
			return n();
		},
		set value(e = "") {
			n(e), u();
		},
		get readonly() {
			return r();
		},
		set readonly(e = !1) {
			r(e), u();
		},
		get placeholder() {
			return i();
		},
		set placeholder(e = null) {
			i(e), u();
		},
		get label() {
			return o();
		},
		set label(e = null) {
			o(e), u();
		},
		get locale() {
			return l();
		},
		set locale(e = null) {
			l(e), u();
		},
		get strings() {
			return T();
		},
		set strings(e = null) {
			T(e), u();
		},
		get mentions() {
			return E();
		},
		set mentions(e = null) {
			E(e), u();
		},
		get singleLine() {
			return j();
		},
		set singleLine(e = !1) {
			j(e), u();
		},
		get mentionMap() {
			return te();
		},
		set mentionMap(e = null) {
			te(e), u();
		}
	}, rr = dm(), ir = A(rr);
	ie(ir, {});
	var ar = D(ir, 2);
	return tn(ar, {
		value: () => R.shadowRoot,
		children: (e, t) => {
			var n = eg(), a = N(n), o = (e) => {
				var t = eh(), n = N(t), r = D(n, 2), i = D(r, 2), a = D(i, 2), o = D(a, 2);
				d(o, () => am, (e, t) => {
					t(e, {
						get open() {
							return M(ue);
						},
						portalled: !1,
						positioning: {
							strategy: "fixed",
							placement: "bottom-start"
						},
						onOpenChange: (e) => dn(e.open),
						onEscapeKeyDown: (e) => {
							ei(e) && e.defaultPrevented && dn(!1);
						},
						children: (e, t) => {
							var n = dm(), r = A(n);
							{
								let e = I(() => !M(V));
								d(r, () => sm, (t, n) => {
									n(t, {
										part: "tool-link",
										class: "tool",
										get "aria-label"() {
											return M(B).link;
										},
										get title() {
											return M(B).link;
										},
										get "aria-pressed"() {
											return M(le).link;
										},
										get disabled() {
											return M(e);
										},
										children: (e, t) => {
											var n = lm();
											g(e, n);
										},
										$$slots: { default: !0 }
									});
								});
							}
							var i = D(r, 2);
							d(i, () => uf, (e, t) => {
								t(e, {
									popover: "manual",
									get ref() {
										return M(et);
									},
									set ref(e) {
										z(et, e, !0);
									},
									children: (e, t) => {
										var n = v(), r = A(n);
										d(r, () => cf, (e, t) => {
											t(e, {
												class: "af-overlay link",
												part: "link-popover",
												children: (e, t) => {
													var n = um(), r = N(n);
													ne(r);
													var i = D(r, 2), a = O(i, !0);
													s(n), F(() => {
														p(r, "aria-label", M(B).link), _(a, M(B).confirm);
													}), k("submit", n, (e) => {
														e.preventDefault(), er();
													}), f(r, () => M(de), (e) => z(de, e)), g(e, n);
												},
												$$slots: { default: !0 }
											});
										}), g(e, n);
									},
									$$slots: { default: !0 }
								});
							}), g(e, n);
						},
						$$slots: { default: !0 }
					});
				}), s(t), F(() => {
					p(n, "aria-label", M(B).bold), p(n, "title", M(B).bold), p(n, "aria-pressed", M(le).bold), n.disabled = !M(V), p(r, "aria-label", M(B).italic), p(r, "title", M(B).italic), p(r, "aria-pressed", M(le).italic), r.disabled = !M(V), p(i, "aria-label", M(B).bulletList), p(i, "title", M(B).bulletList), p(i, "aria-pressed", M(le).bulletList), i.disabled = !M(V), p(a, "aria-label", M(B).numberedList), p(a, "title", M(B).numberedList), p(a, "aria-pressed", M(le).orderedList), a.disabled = !M(V);
				}), P("mousedown", n, tr), P("click", n, () => M(V)?.chain().focus().toggleBold().run()), P("mousedown", r, tr), P("click", r, () => M(V)?.chain().focus().toggleItalic().run()), P("mousedown", i, tr), P("click", i, () => M(V)?.chain().focus().toggleBulletList().run()), P("mousedown", a, tr), P("click", a, () => M(V)?.chain().focus().toggleOrderedList().run()), g(e, t);
			};
			h(a, (e) => {
				!r() && !j() && e(o);
			});
			var c = D(a, 2), l = N(c), u = (e) => {
				var t = th(), n = O(t, !0);
				F(() => _(n, i())), g(e, t);
			};
			h(l, (e) => {
				M(ce) && i() && e(u);
			});
			var y = D(l, 2);
			S(y, (e) => z(se, e), () => M(se)), s(c);
			var b = D(c, 2), x = N(b);
			un(x, {
				tabStop: !1,
				children: (e, t) => {
					var n = dm(), r = A(n), i = (e) => {
						var t = nh(), n = O(t, !0);
						F(() => _(n, M(B).noResults)), g(e, t);
					}, a = I(() => !st(M(H)?.entries ?? []));
					h(r, (e) => {
						M(a) && e(i);
					});
					var o = D(r, 2);
					m(o, 17, () => M(at), (e) => e.key + e.title, (e, t) => {
						var n = dh(), r = N(n), i = (e) => {
							var n = rh(), r = O(n, !0);
							F(() => _(r, M(t).title)), g(e, n);
						};
						h(r, (e) => {
							M(t).title && e(i);
						});
						var a = D(r, 2), o = (e) => {
							var n = ah();
							m(n, 21, () => M(t).rows, ({ entry: e, at: t }) => t, (e, t) => {
								let n = () => M(t).entry, r = () => M(t).at;
								var i = ih(), a = D(N(i), 2), o = O(a, !0);
								s(i), F(() => {
									p(i, "id", `${it}-${r() ?? ""}`), p(i, "aria-selected", r() === M(U)), p(i, "data-picked", r() === M(U) ? "" : void 0), p(i, "data-group", n().scope?.group), _(o, n().scope?.label);
								}), P("mousedown", i, (e) => e.preventDefault()), k("mouseenter", i, () => z(U, r(), !0)), P("click", i, () => void ot(n())), P("keydown", i, () => {}), g(e, i);
							}), s(n), g(e, n);
						}, c = I(() => M(t).rows.every(({ entry: e }) => e.kind === "scope")), l = (e) => {
							var n = v(), r = A(n);
							m(r, 17, () => M(t).rows, ({ entry: e, at: t }) => t, (e, t) => {
								let n = () => M(t).entry, r = () => M(t).at;
								var i = uh(), a = N(i), o = (e) => {
									var t = oh(), r = O(t, !0);
									F(() => _(r, n().more?.label)), g(e, t);
								}, c = (e) => {
									var t = lh(), r = A(t), i = O(r, !0), a = D(r, 2), o = N(a), c = O(o, !0), l = D(o, 2), u = (e) => {
										var t = sh(), r = O(t, !0);
										F(() => _(r, n().item.entity_label)), g(e, t);
									};
									h(l, (e) => {
										n().item.entity_label && e(u);
									}), s(a);
									var d = D(a, 2), f = (e) => {
										var t = ch(), r = O(t, !0);
										F(() => _(r, n().item.meta)), g(e, t);
									};
									h(d, (e) => {
										n().item.meta && e(f);
									}), F((e) => {
										_(i, e), _(c, n().item.label);
									}, [() => Array.from(n().item.label.trim())[0]?.toUpperCase() ?? "?"]), g(e, t);
								};
								h(a, (e) => {
									n().kind === "more" ? e(o) : n().item && e(c, 1);
								}), s(i), F(() => {
									p(i, "id", `${it}-${r() ?? ""}`), p(i, "aria-selected", r() === M(U)), p(i, "data-picked", r() === M(U) ? "" : void 0), p(i, "data-kind", n().kind);
								}), P("mousedown", i, (e) => e.preventDefault()), k("mouseenter", i, () => z(U, r(), !0)), P("click", i, () => void ot(n())), P("keydown", i, () => {}), g(e, i);
							}), g(e, n);
						};
						h(a, (e) => {
							M(c) ? e(o) : e(l, -1);
						}), s(n), F(() => p(n, "aria-label", M(t).title)), g(e, n);
					}), g(e, n);
				},
				$$slots: { default: !0 }
			}), s(b), S(b, (e) => z(rt, e), () => M(rt)), s(n), F(() => {
				p(n, "data-readonly", r() ? "" : void 0), p(n, "data-single-line", j() ? "" : void 0), p(b, "id", it), p(b, "aria-label", M(B).mentionMenu);
			}), g(e, n);
		},
		$$slots: { default: !0 }
	}), g(e, rr), c(nr);
}
j([
	"mousedown",
	"click",
	"keydown"
]), r(ng, {
	value: {
		attribute: "value",
		type: "String"
	},
	readonly: {
		attribute: "readonly",
		type: "Boolean"
	},
	placeholder: {
		attribute: "placeholder",
		type: "String"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	mentions: { type: "Object" },
	singleLine: {
		attribute: "single-line",
		type: "Boolean"
	},
	mentionMap: {
		attribute: "mention-map",
		type: "Object"
	}
}, [], [], { mode: "open" }, (e) => class extends e {
	editor = null;
});
export { cf as a, tf as c, lu as d, iu as f, uf as i, rd as l, cm as n, of as o, nu as p, am as r, rf as s, ng as t, tu as u };
