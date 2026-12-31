import { t as e } from "./chunks/ActivityFeed-C85WDX2g.js";
import { $ as t, B as y, C as ie, Ct as i, D as a, Ft as o, G as s, H as c, I as l, J as u, L as d, M as f, Mt as p, Nt as m, O as h, Ot as g, P as _, Pt as v, Q as n, R as b, T as x, U as S, V as C, W as w, X as T, Y as E, Z as D, _ as O, _t as ee, at as k, b as te, bt as A, ct as ne, dt as j, et as M, ft as re, g as r, gt as N, ht as P, it as F, jt as ae, kt as I, lt as L, mt as R, nt as z, ot as B, pt as V, q as H, r as oe, rt as se, st as ce, t as le, tt as ue, ut as U, v as W, vt as G, w as de, wt as K, xt as q, y as J, yt as Y, z as fe } from "./chunks/version-DACXlq0M.js";
import { a as pe, c as me, i as he, l as ge, n as _e, o as ve, r as ye, s as be, t as xe } from "./chunks/environment-BuDlWuTc.js";
import { a as Se, c as Ce, i as we, l as Te, o as Ee, r as et, s as tt, t as nt } from "./chunks/RichEditor-Dj-53WEO.js";
import { a as rt, i as sr, n as at, o as vr, r as st, s as ct } from "./chunks/text-nqJFThPf.js";
import { a as lt, i as ut, o as dt, r as ft, s as br, t as mt } from "./chunks/FileUpload-WmxnhjtL.js";
import { $ as ht, A as gt, At as _t, C as vt, Ct as yt, D as bt, Dt as xt, E as St, Et as Ct, Ft as wt, G as Tt, I as Et, It as en, L as tn, Lt as nn, N as rn, Nt as an, O as on, Ot as sn, P as cn, Pt as ln, Q as un, R as dn, Rt as fn, S as pn, St as mn, T as hn, Tt as gn, U as _n, V as vn, Z as yn, _ as bn, a as xn, at as Sn, b as Cn, bt as wn, c as X, ct as Tn, d as En, dt as er, et as Z, f as tr, ft as nr, g as rr, gt as ir, h as ar, i as or, it, j as cr, jt as lr, k as ur, kt as dr, l as fr, lt as pr, m as mr, mt as hr, n as gr, o as _r, ot, p as yr, pt, q as xr, r as Sr, rt as Cr, s as wr, st as Tr, t as Er, tt as ei, u as Q, ut as ti, v as ni, vt as ri, w as ii, x as ai, xt as oi, y as si, yt as ci, zt as li } from "./chunks/use-locale-context-DAVljmS8.js";
import { C as ui, S as di, _ as fi, b as pi, d as mi, f as hi, g as gi, h as _i, m as vi, p as yi, u as bi, v as xi, x as Si, y as Ci } from "./chunks/mention-chip-Dg6UUHLZ.js";
import { t as wi } from "./chunks/CommentThread-BiMXsHs0.js";
import { a as Ti, i as Ei, o as ea, r as ta, t as na } from "./chunks/Confirm-C3WWg5DI.js";
import { t as ra } from "./chunks/FolderSource-CVbuzIkk.js";
import { claimEscape as ia, isClaimed as aa } from "./escape.js";
import { t as oa } from "./chunks/Markdown-GUj0autg.js";
import { s as sa, t as ca } from "./chunks/Loading-BSox1ZXX.js";
import { _ as la, a as ua, c as da, d as fa, f as pa, g as ma, h as ha, i as ga, l as _a, m as va, o as ya, p as ba, s as xa, u as Sa, y as Ca } from "./chunks/dist-Deds_QPC.js";
import { a as wa, c as Ta, d as Ea, i as eo, l as to, n as no, o as ro, s as io, t as ao, u as oo } from "./chunks/set-CS9mOGKh.js";
// ../agentflow-sdk/dist/conventions/dates.js
var so = /^(\d{4})-(\d{2})-(\d{2})$/, co = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, lo = (e) => String(e).padStart(2, "0"), uo = (e) => /^vi(-|$)/i.test(e ?? "");
function fo(e, t, n) {
	let r = new Date(Date.UTC(2e3, t - 1, n));
	return r.setUTCFullYear(e), r.getUTCFullYear() !== e || r.getUTCMonth() !== t - 1 || r.getUTCDate() !== n ? null : `${String(e).padStart(4, "0")}-${lo(t)}-${lo(n)}`;
}
function po(e) {
	let t = so.exec(e ?? "");
	return t ? fo(Number(t[1]), Number(t[2]), Number(t[3])) : null;
}
function mo(e) {
	let t = e.trim(), n = co.exec(t);
	return n ? fo(Number(n[3]), Number(n[2]), Number(n[1])) : po(t);
}
function ho(e, t) {
	let n = uo(t);
	return new Intl.DateTimeFormat(n ? "vi-VN" : "en-GB", n ? {
		day: "2-digit",
		month: "2-digit",
		year: "numeric",
		timeZone: "UTC"
	} : {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC"
	}).format(/* @__PURE__ */ new Date(`${e}T00:00:00Z`));
}
var go = /DD|MM|YYYY/g;
function _o(e) {
	if (!e) return null;
	let t = e.match(go), n = e.split(go);
	if (!t || t.length !== 3 || new Set(t).size !== 3) return null;
	let [r, i, a, o] = n;
	return r !== "" || o !== "" || /\p{L}/u.test(i + a) ? null : {
		tokens: t,
		between: [i, a]
	};
}
function vo(e = /* @__PURE__ */ new Date()) {
	return `${String(e.getFullYear()).padStart(4, "0")}-${lo(e.getMonth() + 1)}-${lo(e.getDate())}`;
}
// ../agentflow-sdk/dist/conventions/match.js
function yo(e) {
	return e.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}
function bo(e, t) {
	return yo(e ?? "").includes(yo(t.trim()));
}
var xo = {
	runs: {},
	lagged: !1
};
function So(e) {
	let t = {};
	for (let [n, r] of Object.entries(e.runs)) {
		let e;
		for (let [t, n] of Object.entries(r.steps)) n.status === "running" && n.streamed && n.textKnown && (e ??= { ...r.steps }, e[t] = {
			...n,
			textKnown: !1
		});
		t[n] = e ? {
			...r,
			steps: e
		} : r;
	}
	return {
		runs: t,
		lagged: !0
	};
}
// src/kit/BulkBar.svelte
var Co = "button, a[href], input, select, textarea, [role=\"button\"], [tabindex]";
function wo(e) {
	return e.matches(Co) ? e : e.querySelector(Co) ?? e;
}
var To = (e) => !e.matches(":disabled") && e.getAttribute("aria-disabled") !== "true", Eo = (e) => (e.textContent ?? "").replace(/\s+/g, " ").trim() || e.getAttribute("aria-label") || e.title, es = n("<span class=\"words svelte-i31wrt\"> </span>"), ts = n("<span part=\"count\" class=\"count svelte-i31wrt\"> </span><!>", 1), ns = n("<!><!>", 1), rs = n("<af-menu><svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"1\"></circle><circle cx=\"19\" cy=\"12\" r=\"1\"></circle><circle cx=\"5\" cy=\"12\" r=\"1\"></circle></svg></af-menu>", 2), is = n("<!> <div class=\"af-kit svelte-i31wrt\"><div part=\"status\" role=\"status\" class=\"live svelte-i31wrt\"> </div> <div part=\"bar\" popover=\"manual\"><span part=\"text\" class=\"summary svelte-i31wrt\"><!></span> <div class=\"tail svelte-i31wrt\"><div><!> <!></div> <button type=\"button\" part=\"clear\" class=\"af-button ghost sm clear svelte-i31wrt\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg> </button></div></div></div>", 1), as = {
	hash: "svelte-i31wrt",
	code: ":host {display:contents;}.af-kit.svelte-i31wrt {display:contents;}.live.svelte-i31wrt {position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}.bar[popover].svelte-i31wrt {inset:auto 0 24px 0;box-sizing:border-box;width:max-content;max-width:calc(100vw - 2rem);margin:0 auto;padding:10px 12px 10px 16px;border:0;border-radius:calc(var(--k-radius) + 4px);background:var(--k-fg);color:var(--k-surface);box-shadow:0 25px 50px -12px rgb(0 0 0 / 0.25);overflow:visible;}.bar[popover].svelte-i31wrt:popover-open {display:flex;align-items:center;gap:12px;}.bar.wide.svelte-i31wrt {width:calc(100vw - 2rem);}.summary.svelte-i31wrt {display:flex;flex:none;align-items:center;gap:8px;font-size:13px;font-weight:600;line-height:1.5;}.words.svelte-i31wrt {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.count.svelte-i31wrt {flex:none;border-radius:calc(var(--k-radius) - 2px);padding:2px 8px;background:var(--k-surface);color:var(--k-fg);font-variant-numeric:tabular-nums;}.bar.svelte-i31wrt[data-compact] .summary:where(.svelte-i31wrt) {flex:0 1 auto;min-width:0;}.bar.svelte-i31wrt[data-compact] .tail:where(.svelte-i31wrt) {min-width:min-content;}.tail.svelte-i31wrt {display:flex;flex:0 1 auto;align-items:center;gap:8px;min-width:0;margin-left:auto;color:color-mix(in oklab, var(--k-surface) 75%, transparent);--k-accent: color-mix(in oklab, var(--k-surface) calc(10% + var(--k-dark, 0) * 10%), transparent);--k-accent-fg: var(--k-surface);}.actions.svelte-i31wrt {display:flex;flex:0 1 auto;align-items:center;gap:8px;min-width:0;}.actions.empty.svelte-i31wrt {display:none;}.actions.svelte-i31wrt ::slotted([data-overflow]) {display:none !important;}.more.svelte-i31wrt {display:block;flex:none;width:32px;height:32px;}.more.idle.svelte-i31wrt {position:absolute;visibility:hidden;pointer-events:none;}.more.svelte-i31wrt::part(trigger) {width:32px;height:32px;padding:0;color:color-mix(in oklab, var(--k-surface) 75%, transparent);}\n  @media (hover: hover) {.more.svelte-i31wrt::part(trigger):hover {background:color-mix(in oklab, var(--k-surface) 10%, transparent);color:var(--k-surface);} }button.af-button.sm.clear.svelte-i31wrt {gap:4px;}"
};
function os(e, t) {
	I(t, !0), l(e, as);
	let n = O(t, "count", 7, 0), r = O(t, "total", 7, null), o = O(t, "label", 7, null), s = O(t, "locale", 7, null), c = O(t, "strings", 7, null), u = t.$$host, d = K(() => sr(s(), c() ?? void 0)), m = K(() => new Intl.NumberFormat(st(s()) ? "vi-VN" : "en-GB")), h = K(() => Number(n()) > 0), _ = K(() => B(m).format(Number(n()) || 0)), v = K(() => Number.isFinite(Number(r())) && Number(r()) > 0), b = K(() => at(B(v) ? B(d).selectedOfTotal : B(d).selectedCount, { total: B(m).format(Number(r())) })), x = K(() => B(b).split("{count}")), S = K(() => o() || at(B(b), { count: B(_) })), C = q(null), D = q(null), ee = q(null), A = q(!1), M = q([]), re = q([]), ie = (e) => e?.getBoundingClientRect().width ?? 0, ae = () => B(D)?.querySelector("slot") ?? null;
	function L() {
		let e = B(D), t = ae()?.assignedElements() ?? [];
		for (let e of t) e.removeAttribute("data-overflow");
		if (!e) return;
		B(C)?.removeAttribute("data-compact");
		let n = ie(e), r = parseFloat(getComputedStyle(e).columnGap) || 0, i = t.map(ie), a = t.length;
		if (i.reduce((e, t) => e + t, 0) + r * Math.max(0, t.length - 1) > n + .5) {
			let e = n - ie(B(ee)) - r, t = 0;
			for (a = 0; a < i.length; a++) {
				let n = t + (a ? r : 0) + i[a];
				if (n > e) break;
				t = n;
			}
		}
		B(C)?.toggleAttribute("data-compact", a === 0), Y(M, t.slice(a).filter((e) => e !== z));
		for (let e of B(M)) e.setAttribute("data-overflow", "");
		ue();
	}
	let z = null, H = null, oe = (e) => e.matches("[data-raised=\"true\"]") || !!e.querySelector("[data-raised=\"true\"]");
	function le(e = !0) {
		H?.disconnect(), H = null, z && (z = null, e && L());
	}
	j(() => () => le(!1));
	function ue() {
		Y(re, B(M).map((e, t) => {
			let n = wo(e);
			return {
				id: String(t),
				label: Eo(n),
				disabled: !To(n)
			};
		}));
	}
	function W(e) {
		if (!(e instanceof CustomEvent)) return;
		let t = B(M)[Number(e.detail?.id)];
		if (!t) return;
		let n = wo(t);
		if (le(), n === t) {
			n.click();
			return;
		}
		z = t, L();
		let r = t;
		H = new MutationObserver(() => {
			z === r && !oe(r) && le();
		}), H.observe(r, {
			attributes: !0,
			attributeFilter: ["data-raised"],
			subtree: !0
		}), n.click(), ce().then(() => {
			z === r && !oe(r) && le();
		});
	}
	let G = null;
	function de() {
		if (G && B(C)) {
			G.disconnect(), G.observe(B(C));
			for (let e of ae()?.assignedElements() ?? []) G.observe(e);
		}
	}
	j(() => {
		if (!B(C) || typeof ResizeObserver > "u") return;
		let e = new ResizeObserver(() => L());
		return G = e, ne(de), () => {
			e.disconnect(), G = null;
		};
	}), j(() => {
		let e = ae();
		if (!e) return;
		let t = () => {
			Y(A, e.assignedElements().length > 0), de(), ce().then(L);
		};
		return ne(t), k(e, "slotchange", t);
	}), j(() => {
		let e = B(h);
		if (!e) {
			le(!1);
			let e = xe();
			e && ge(u, e) && e.blur();
		}
		me(B(C), e, u), e && ne(L);
	}), j(() => {
		let e = B(C);
		if (e) return k(e, "keydown", (t) => {
			if (!(t.key !== "Escape" || t.defaultPrevented || t.isComposing)) {
				for (let n of t.composedPath()) {
					if (n === e) break;
					if (n instanceof HTMLElement && n.dataset.raised === "true") return;
				}
				he(u, "clear", {});
			}
		});
	});
	var J = {
		get count() {
			return n();
		},
		set count(e = 0) {
			n(e), i();
		},
		get total() {
			return r();
		},
		set total(e = null) {
			r(e), i();
		},
		get label() {
			return o();
		},
		set label(e = null) {
			o(e), i();
		},
		get locale() {
			return s();
		},
		set locale(e = null) {
			s(e), i();
		},
		get strings() {
			return c();
		},
		set strings(e = null) {
			c(e), i();
		}
	}, fe = is(), pe = R(fe);
	vr(pe, {});
	var _e = N(pe, 2), ve = V(_e), ye = P(ve, !0), be = N(ve, 2);
	let Se;
	var Ce = V(be), we = V(Ce), Te = (e) => {
		var t = es(), n = P(t, !0);
		U(() => E(n, o())), T(e, t);
	}, Ee = (e) => {
		var t = ns(), n = R(t), r = (e) => {
			var t = es(), n = P(t, !0);
			U(() => E(n, B(x)[0])), T(e, t);
		}, i = K(() => B(x)[0]?.trim());
		w(n, (e) => {
			B(i) && e(r);
		});
		var a = N(n), o = (e) => {
			var t = ts(), n = R(t), r = P(n, !0), i = N(n), a = (e) => {
				var t = es(), n = P(t, !0);
				U((e) => E(n, e), [() => B(x).slice(1).join(B(_))]), T(e, t);
			}, o = K(() => B(x).slice(1).join(B(_)).trim());
			w(i, (e) => {
				B(o) && e(a);
			}), U(() => E(r, B(_))), T(e, t);
		};
		w(a, (e) => {
			B(x).length > 1 && e(o);
		}), T(e, t);
	};
	w(we, (e) => {
		o() ? e(Te) : e(Ee, -1);
	}), p(Ce);
	var et = N(Ce, 2), tt = V(et);
	let nt;
	var rt = V(tt);
	y(rt, () => "<slot name=\"actions\"></slot>");
	var ct = N(rt, 2), lt = (e) => {
		var t = rs();
		a(t, "part", "more");
		let n;
		U(() => a(t, "items", B(re))), U(() => a(t, "label", B(d).moreActions)), U(() => a(t, "locale", s() || void 0)), U(() => a(t, "strings", c() ?? void 0)), te(t, (e) => Y(ee, e), () => B(ee)), U(() => n = f(t, 1, "more svelte-i31wrt", null, n, { idle: B(M).length === 0 })), F("select", t, W), F("pointerdown", t, ue, !0), F("keydown", t, ue, !0), T(e, t);
	};
	w(ct, (e) => {
		B(h) && e(lt);
	}), p(tt), te(tt, (e) => Y(D, e), () => B(D));
	var ut = N(tt, 2), dt = N(V(ut), 1, !0);
	return p(ut), p(et), p(be), te(be, (e) => Y(C, e), () => B(C)), p(_e), U(() => {
		E(ye, B(h) ? B(S) : ""), Se = f(be, 1, "bar svelte-i31wrt", null, Se, { wide: B(M).length > 0 }), nt = f(tt, 1, "actions svelte-i31wrt", null, nt, { empty: !B(A) }), E(dt, B(d).clearSelection);
	}), se("click", ut, () => he(u, "clear", {})), T(e, fe), g(J);
}
z(["click"]), r(os, {
	count: {
		attribute: "count",
		type: "Number"
	},
	total: {
		attribute: "total",
		type: "Number"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" }, (e) => class extends e {
	focus() {
		(function(e) {
			let t = e.shadowRoot;
			for (let e of t?.querySelector("slot")?.assignedElements() ?? []) {
				let t = wo(e);
				if (e.hasAttribute("data-overflow") || !To(t)) continue;
				t.focus();
				let n = xe();
				if (n && ge(e, n)) return;
			}
			t?.querySelector("[part~=\"clear\"]")?.focus();
		})(this);
	}
});
// ../../node_modules/.pnpm/@zag-js+collection@1.43.3/node_modules/@zag-js/collection/dist/chunk-QZ7TP4HQ.mjs
var ss = Object.defineProperty, $ = (e, t, n) => ((e, t, n) => t in e ? ss(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n)(e, typeof t == "symbol" ? t : t + "", n), 
// ../../node_modules/.pnpm/@zag-js+utils@1.43.3/node_modules/@zag-js/utils/dist/chunk-MXGZDBDQ.mjs
cs = Object.defineProperty, ls = (e) => {
	throw TypeError(e);
}, us = (e, t, n) => ((e, t, n) => t in e ? cs(e, t, {
	enumerable: !0,
	configurable: !0,
	writable: !0,
	value: n
}) : e[t] = n)(e, typeof t == "symbol" ? t : t + "", n), ds = (e, t, n) => (t.has(e) || ls("Cannot read from private field"), n ? n.call(e) : t.get(e)), 
// ../../node_modules/.pnpm/@zag-js+utils@1.43.3/node_modules/@zag-js/utils/dist/timers.mjs
fs = () => performance.now(), ps, ms = class {
	constructor(e) {
		us(this, "onTick", e), us(this, "frameId", null), us(this, "pausedAtMs", null), us(this, "context"), us(this, "cancelFrame", () => {
			this.frameId !== null && (cancelAnimationFrame(this.frameId), this.frameId = null);
		}), us(this, "setStartMs", (e) => {
			this.context.startMs = e;
		}), us(this, "start", () => {
			if (this.frameId !== null) return;
			let e = fs();
			this.pausedAtMs === null ? this.context.startMs = e : (this.context.startMs += e - this.pausedAtMs, this.pausedAtMs = null), this.frameId = requestAnimationFrame(ds(this, ps));
		}), us(this, "pause", () => {
			this.frameId !== null && (this.cancelFrame(), this.pausedAtMs = fs());
		}), us(this, "stop", () => {
			this.frameId !== null && (this.cancelFrame(), this.pausedAtMs = null);
		}), ((e, t, n) => t.has(e) ? ls("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n))(this, ps, (e) => {
			this.context.now = e, this.context.deltaMs = e - this.context.startMs, this.onTick(this.context) === !1 ? this.stop() : this.frameId = requestAnimationFrame(ds(this, ps));
		}), this.context = {
			now: 0,
			startMs: fs(),
			deltaMs: 0
		};
	}
	get elapsedMs() {
		return this.pausedAtMs === null ? fs() - this.context.startMs : this.pausedAtMs - this.context.startMs;
	}
};
ps = /* @__PURE__ */ new WeakMap();
function hs(e, t) {
	let n = new ms(({ deltaMs: n }) => {
		if (n >= t) return e(), !1;
	});
	return n.start(), () => n.stop();
}
// ../../node_modules/.pnpm/@zag-js+collection@1.43.3/node_modules/@zag-js/collection/dist/list-collection.mjs
var gs = {
	itemToValue(e) {
		return typeof e == "string" ? e : gn(e) && wn(e, "value") ? e.value : "";
	},
	itemToString(e) {
		return typeof e == "string" ? e : gn(e) && wn(e, "label") ? e.label : gs.itemToValue(e);
	},
	isItemDisabled(e) {
		return gn(e) && wn(e, "disabled") ? !!e.disabled : !1;
	}
}, _s = class e {
	constructor(t) {
		$(this, "options", t), $(this, "items"), $(this, "indexMap", null), $(this, "copy", (t) => new e({
			...this.options,
			items: t ?? [...this.items]
		})), $(this, "isEqual", (e) => Ct(this.items, e.items)), $(this, "setItems", (e) => this.copy(e)), $(this, "getValues", (e = this.items) => {
			let t = [];
			for (let n of e) {
				let e = this.getItemValue(n);
				e != null && t.push(e);
			}
			return t;
		}), $(this, "find", (e) => {
			if (e == null) return null;
			let t = this.indexOf(e);
			return t === -1 ? null : this.at(t);
		}), $(this, "findMany", (e) => {
			let t = [];
			for (let n of e) {
				let e = this.find(n);
				e != null && t.push(e);
			}
			return t;
		}), $(this, "at", (e) => {
			if (!this.options.groupBy && !this.options.groupSort) return this.items[e] ?? null;
			let t = 0, n = this.group();
			for (let [, r] of n) for (let n of r) {
				if (t === e) return n;
				t++;
			}
			return null;
		}), $(this, "sortFn", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return (n ?? 0) - (r ?? 0);
		}), $(this, "sort", (e) => [...e].sort(this.sortFn.bind(this))), $(this, "getItemValue", (e) => e == null ? null : this.options.itemToValue?.(e) ?? gs.itemToValue(e)), $(this, "getItemDisabled", (e) => e == null ? !1 : this.options.isItemDisabled?.(e) ?? gs.isItemDisabled(e)), $(this, "stringifyItem", (e) => e == null ? null : this.options.itemToString?.(e) ?? gs.itemToString(e)), $(this, "stringify", (e) => e == null ? null : this.stringifyItem(this.find(e))), $(this, "stringifyItems", (e, t = ", ") => {
			let n = [];
			for (let t of e) {
				let e = this.stringifyItem(t);
				e != null && n.push(e);
			}
			return n.join(t);
		}), $(this, "stringifyMany", (e, t) => this.stringifyItems(this.findMany(e), t)), $(this, "has", (e) => this.indexOf(e) !== -1), $(this, "hasItem", (e) => e != null && this.has(this.getItemValue(e))), $(this, "group", () => {
			let { groupBy: e, groupSort: t } = this.options;
			if (!e) return [["", [...this.items]]];
			let n = /* @__PURE__ */ new Map();
			this.items.forEach((t, r) => {
				let i = e(t, r);
				n.has(i) || n.set(i, []), n.get(i).push(t);
			});
			let r = Array.from(n.entries());
			return t && r.sort(([e], [n]) => {
				if (typeof t == "function") return t(e, n);
				if (Array.isArray(t)) {
					let r = t.indexOf(e), i = t.indexOf(n);
					return r === -1 ? 1 : i === -1 ? -1 : r - i;
				}
				return t === "asc" ? e.localeCompare(n) : t === "desc" ? n.localeCompare(e) : 0;
			}), r;
		}), $(this, "getNextValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.min(r + t, this.size - 1) : r + t; r <= this.size && this.getItemDisabled(this.at(r));) r++;
			return this.getItemValue(this.at(r));
		}), $(this, "getPreviousValue", (e, t = 1, n = !1) => {
			let r = this.indexOf(e);
			if (r === -1) return null;
			for (r = n ? Math.max(r - t, 0) : r - t; r >= 0 && this.getItemDisabled(this.at(r));) r--;
			return this.getItemValue(this.at(r));
		}), $(this, "indexOf", (e) => {
			if (e == null) return -1;
			if (!this.options.groupBy && !this.options.groupSort) return this.items.findIndex((t) => this.getItemValue(t) === e);
			if (!this.indexMap) {
				this.indexMap = /* @__PURE__ */ new Map();
				let e = 0, t = this.group();
				for (let [, n] of t) for (let t of n) {
					let n = this.getItemValue(t);
					n != null && this.indexMap.set(n, e), e++;
				}
			}
			return this.indexMap.get(e) ?? -1;
		}), $(this, "getByText", (e, t) => {
			let n = t == null ? -1 : this.indexOf(t), r = e.length === 1;
			for (let i = 0; i < this.items.length; i++) {
				let a = this.items[(n + i + 1) % this.items.length];
				if (!(r && this.getItemValue(a) === t) && !this.getItemDisabled(a) && vs(this.stringifyItem(a), e)) return a;
			}
		}), $(this, "search", (e, t) => {
			let { state: n, currentValue: r, timeout: i = 350 } = t, a = n.keysSoFar + e, o = a.length > 1 && Array.from(a).every((e) => e === a[0]) ? a[0] : a, s = this.getByText(o, r), c = this.getItemValue(s);
			function l() {
				clearTimeout(n.timer), n.timer = -1;
			}
			function u(e) {
				n.keysSoFar = e, l(), e !== "" && (n.timer = +setTimeout(() => {
					u(""), l();
				}, i));
			}
			return u(a), c;
		}), $(this, "update", (e, t) => {
			let n = this.indexOf(e);
			return n === -1 ? this : this.copy([
				...this.items.slice(0, n),
				t,
				...this.items.slice(n + 1)
			]);
		}), $(this, "upsert", (e, t, n = "append") => {
			let r = this.indexOf(e);
			return r === -1 ? (n === "append" ? this.append : this.prepend)(t) : this.copy([
				...this.items.slice(0, r),
				t,
				...this.items.slice(r + 1)
			]);
		}), $(this, "insert", (e, ...t) => this.copy(ys(this.items, e, ...t))), $(this, "insertBefore", (e, ...t) => {
			let n = this.indexOf(e);
			if (n === -1) {
				if (this.items.length === 0) n = 0;
				else return this;
			}
			return this.copy(ys(this.items, n, ...t));
		}), $(this, "insertAfter", (e, ...t) => {
			let n = this.indexOf(e);
			if (n === -1) {
				if (this.items.length === 0) n = 0;
				else return this;
			}
			return this.copy(ys(this.items, n + 1, ...t));
		}), $(this, "prepend", (...e) => this.copy(ys(this.items, 0, ...e))), $(this, "append", (...e) => this.copy(ys(this.items, this.items.length, ...e))), $(this, "filter", (e) => {
			let t = this.items.filter((t, n) => e(this.stringifyItem(t), n, t));
			return this.copy(t);
		}), $(this, "remove", (...e) => {
			let t = e.map((e) => typeof e == "string" ? e : this.getItemValue(e));
			return this.copy(this.items.filter((e) => {
				let n = this.getItemValue(e);
				return n != null && !t.includes(n);
			}));
		}), $(this, "move", (e, t) => {
			let n = this.indexOf(e);
			return n === -1 ? this : this.copy(bs(this.items, [n], t));
		}), $(this, "moveBefore", (e, ...t) => {
			let n = this.items.findIndex((t) => this.getItemValue(t) === e);
			if (n === -1) return this;
			let r = t.map((e) => this.items.findIndex((t) => this.getItemValue(t) === e)).sort((e, t) => e - t);
			return this.copy(bs(this.items, r, n));
		}), $(this, "moveAfter", (e, ...t) => {
			let n = this.items.findIndex((t) => this.getItemValue(t) === e);
			if (n === -1) return this;
			let r = t.map((e) => this.items.findIndex((t) => this.getItemValue(t) === e)).sort((e, t) => e - t);
			return this.copy(bs(this.items, r, n + 1));
		}), $(this, "reorder", (e, t) => this.copy(bs(this.items, [e], t))), $(this, "compareValue", (e, t) => {
			let n = this.indexOf(e), r = this.indexOf(t);
			return n < r ? -1 : +(n > r);
		}), $(this, "range", (e, t) => {
			let n = [], r = e;
			for (; r != null;) {
				if (this.find(r) && n.push(r), r === t) return n;
				r = this.getNextValue(r);
			}
			return [];
		}), $(this, "getValueRange", (e, t) => e && t ? this.compareValue(e, t) <= 0 ? this.range(e, t) : this.range(t, e) : []), $(this, "toString", () => {
			let e = "";
			for (let t of this.items) {
				let n = [
					this.getItemValue(t),
					this.stringifyItem(t),
					this.getItemDisabled(t)
				].filter(Boolean).join(":");
				e += n + ",";
			}
			return e;
		}), $(this, "toJSON", () => ({
			size: this.size,
			first: this.firstValue,
			last: this.lastValue
		})), this.items = [...t.items];
	}
	get size() {
		return this.items.length;
	}
	get firstValue() {
		let e = 0;
		for (; this.getItemDisabled(this.at(e));) e++;
		return this.getItemValue(this.at(e));
	}
	get lastValue() {
		let e = this.size - 1;
		for (; this.getItemDisabled(this.at(e));) e--;
		return this.getItemValue(this.at(e));
	}
	*[Symbol.iterator]() {
		yield* this.items;
	}
}, vs = (e, t) => !!e?.toLowerCase().startsWith(t.toLowerCase());
function ys(e, t, ...n) {
	return [
		...e.slice(0, t),
		...n,
		...e.slice(t)
	];
}
function bs(e, t, n) {
	t = [...t].sort((e, t) => e - t);
	let r = t.map((t) => e[t]);
	for (let n = t.length - 1; n >= 0; n--) e = [...e.slice(0, t[n]), ...e.slice(t[n] + 1)];
	return n = Math.max(0, n - t.filter((e) => e < n).length), [
		...e.slice(0, n),
		...r,
		...e.slice(n)
	];
}
// ../../node_modules/.pnpm/@zag-js+collection@1.43.3/node_modules/@zag-js/collection/dist/selection-map.mjs
function xs({ values: e, collection: t, selectedItemMap: n }) {
	let r = [];
	for (let i of e) {
		let e = t.find(i) ?? n.get(i);
		e != null && r.push(e);
	}
	return r;
}
function Ss({ selectedItemMap: e, values: t, selectedItems: n, collection: r }) {
	let i = new Map(e);
	for (let e of n) {
		let t = r.getItemValue(e);
		t != null && i.set(t, e);
	}
	let a = new Set(t);
	for (let e of i.keys()) a.has(e) || i.delete(e);
	return i;
}
function Cs({ values: e, collection: t, selectedItemMap: n }) {
	let r = xs({
		values: e,
		collection: t,
		selectedItemMap: n
	});
	return {
		selectedItems: r,
		nextSelectedItemMap: Ss({
			selectedItemMap: n,
			values: e,
			selectedItems: r,
			collection: t
		})
	};
}
function ws({ selectedItems: e, collection: t }) {
	return Ss({
		selectedItemMap: /* @__PURE__ */ new Map(),
		values: e.map((e) => t.getItemValue(e)).filter(Boolean),
		selectedItems: e,
		collection: t
	});
}
// ../../node_modules/.pnpm/@zag-js+collection@1.43.3/node_modules/@zag-js/collection/dist/tree-visit.mjs
function Ts(e, t, n) {
	for (let r = 0; r < t.length; r++) e = n.getChildren(e, t.slice(r + 1))[t[r]];
	return e;
}
function Es(e, t) {
	for (let n = 0; n < Math.min(e.length, t.length); n++) {
		if (e[n] < t[n]) return -1;
		if (e[n] > t[n]) return 1;
	}
	return e.length - t.length;
}
function ec(e, t) {
	let n;
	return cc(e, {
		onEnter: (e, r) => {
			if (t.predicate(e, r)) return n = [...r], "stop";
		},
		getChildren: t.getChildren
	}), n;
}
function tc(e) {
	return {
		type: "remove",
		indexes: e
	};
}
function nc() {
	return { type: "replace" };
}
function rc(e) {
	return [e.slice(0, -1), e[e.length - 1]];
}
function ic(e, t, n = /* @__PURE__ */ new Map()) {
	let [r, i] = rc(e);
	for (let e = r.length - 1; e >= 0; e--) {
		let t = r.slice(0, e).join();
		n.get(t)?.type !== "remove" && n.set(t, nc());
	}
	let a = n.get(r.join());
	return a?.type === "remove" ? n.set(r.join(), {
		type: "removeThenInsert",
		removeIndexes: a.indexes,
		insertIndex: i,
		insertNodes: t
	}) : n.set(r.join(), function(e, t) {
		return {
			type: "insert",
			index: e,
			nodes: t
		};
	}(i, t)), n;
}
function ac(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = t.slice(0, -1).join(), r = n.get(e) ?? [];
		r.push(t[t.length - 1]), n.set(e, r.sort((e, t) => e - t));
	}
	for (let n of e) for (let e = n.length - 2; e >= 0; e--) {
		let r = n.slice(0, e).join();
		t.has(r) || t.set(r, nc());
	}
	for (let [e, r] of n) t.set(e, tc(r));
	return t;
}
function oc(e, t, n) {
	return function(e, t) {
		let n = {};
		return cc(e, {
			...t,
			onLeave: (e, r) => {
				let i = [0, ...r], a = i.join(), o = t.transform(e, n[a] ?? [], r), s = i.slice(0, -1).join(), c = n[s] ?? [];
				c.push(o), n[s] = c;
			}
		}), n[""][0];
	}(e, {
		...n,
		getChildren: (e, r) => {
			let i = r.join();
			switch (t.get(i)?.type) {
				case "replace":
				case "remove":
				case "removeThenInsert":
				case "insert": return n.getChildren(e, r);
				default: return [];
			}
		},
		transform: (e, r, i) => {
			let a = i.join(), o = t.get(a);
			switch (o?.type) {
				case "remove": return n.create(e, r.filter((e, t) => !o.indexes.includes(t)), i);
				case "removeThenInsert":
					let t = r.filter((e, t) => !o.removeIndexes.includes(t)), a = o.removeIndexes.reduce((e, t) => t < e ? e - 1 : e, o.insertIndex);
					return n.create(e, sc(t, a, 0, ...o.insertNodes), i);
				case "insert": return n.create(e, sc(r, o.index, 0, ...o.nodes), i);
				case "replace": return n.create(e, r, i);
				default: return e;
			}
		}
	});
}
function sc(e, t, n, ...r) {
	return [
		...e.slice(0, t),
		...r,
		...e.slice(t + n)
	];
}
function cc(e, t) {
	let { onEnter: n, onLeave: r, getChildren: i } = t, a = [], o = [{ node: e }], s = t.reuseIndexPath ? () => a : () => a.slice();
	for (; o.length > 0;) {
		let e = o[o.length - 1];
		if (e.state === void 0) {
			let t = n?.(e.node, s());
			if (t === "stop") return;
			e.state = t === "skip" ? -1 : 0;
		}
		let t = e.children || i(e.node, s());
		if (e.children ||= t, e.state !== -1) {
			if (e.state < t.length) {
				let n = e.state;
				a.push(n), o.push({ node: t[n] }), e.state = n + 1;
				continue;
			}
			if (r?.(e.node, s()) === "stop") return;
		}
		a.pop(), o.pop();
	}
}
// ../../node_modules/.pnpm/@zag-js+collection@1.43.3/node_modules/@zag-js/collection/dist/tree-collection.mjs
var lc = class e {
	constructor(t) {
		$(this, "options", t), $(this, "rootNode"), $(this, "isEqual", (e) => Ct(this.rootNode, e.rootNode)), $(this, "getNodeChildren", (e) => this.options.nodeToChildren?.(e) ?? uc.nodeToChildren(e) ?? []), $(this, "resolveIndexPath", (e) => typeof e == "string" ? this.getIndexPath(e) : e), $(this, "resolveNode", (e) => {
			let t = this.resolveIndexPath(e);
			return t ? this.at(t) : void 0;
		}), $(this, "getNodeChildrenCount", (e) => this.options.nodeToChildrenCount?.(e) ?? uc.nodeToChildrenCount(e)), $(this, "getNodeValue", (e) => this.options.nodeToValue?.(e) ?? uc.nodeToValue(e)), $(this, "getNodeDisabled", (e) => this.options.isNodeDisabled?.(e) ?? uc.isNodeDisabled(e)), $(this, "stringify", (e) => {
			let t = this.findNode(e);
			return t ? this.stringifyNode(t) : null;
		}), $(this, "stringifyNode", (e) => this.options.nodeToString?.(e) ?? uc.nodeToString(e)), $(this, "getFirstNode", (e = this.rootNode, t = {}) => {
			let n;
			return cc(e, {
				getChildren: this.getNodeChildren,
				onEnter: (r, i) => {
					if (!this.isSameNode(r, e)) {
						if (t.skip?.({
							value: this.getNodeValue(r),
							node: r,
							indexPath: i
						})) return "skip";
						if (!n && i.length > 0 && !this.getNodeDisabled(r)) return n = r, "stop";
					}
				}
			}), n;
		}), $(this, "getLastNode", (e = this.rootNode, t = {}) => {
			let n;
			return cc(e, {
				getChildren: this.getNodeChildren,
				onEnter: (r, i) => {
					if (!this.isSameNode(r, e)) {
						if (t.skip?.({
							value: this.getNodeValue(r),
							node: r,
							indexPath: i
						})) return "skip";
						i.length > 0 && !this.getNodeDisabled(r) && (n = r);
					}
				}
			}), n;
		}), $(this, "at", (e) => Ts(this.rootNode, e, { getChildren: this.getNodeChildren })), $(this, "findNode", (e, t = this.rootNode) => function(e, t) {
			let n;
			return cc(e, {
				...t,
				onEnter: (e, r) => {
					if (t.predicate(e, r)) return n = e, "stop";
				}
			}), n;
		}(t, {
			getChildren: this.getNodeChildren,
			predicate: (t) => this.getNodeValue(t) === e
		})), $(this, "findNodes", (e, t = this.rootNode) => {
			let n = new Set(e.filter((e) => e != null));
			return function(e, t) {
				let n = [];
				return cc(e, {
					onEnter: (e, r) => {
						t.predicate(e, r) && n.push(e);
					},
					getChildren: t.getChildren
				}), n;
			}(t, {
				getChildren: this.getNodeChildren,
				predicate: (e) => n.has(this.getNodeValue(e))
			});
		}), $(this, "sort", (e) => e.reduce((e, t) => {
			let n = this.getIndexPath(t);
			return n && e.push({
				value: t,
				indexPath: n
			}), e;
		}, []).sort((e, t) => Es(e.indexPath, t.indexPath)).map(({ value: e }) => e)), $(this, "getValue", (e) => {
			let t = this.at(e);
			return t ? this.getNodeValue(t) : void 0;
		}), $(this, "getValuePath", (e) => {
			if (!e) return [];
			let t = [], n = [...e];
			for (; n.length > 0;) {
				let e = this.at(n);
				e && t.unshift(this.getNodeValue(e)), n.pop();
			}
			return t;
		}), $(this, "getDepth", (e) => ec(this.rootNode, {
			getChildren: this.getNodeChildren,
			predicate: (t) => this.getNodeValue(t) === e
		})?.length ?? 0), $(this, "isSameNode", (e, t) => this.getNodeValue(e) === this.getNodeValue(t)), $(this, "isRootNode", (e) => this.isSameNode(e, this.rootNode)), $(this, "contains", (e, t) => !e || !t ? !1 : t.slice(0, e.length).every((n, r) => e[r] === t[r])), $(this, "getNextNode", (e, t = {}) => {
			let n = !1, r;
			return cc(this.rootNode, {
				getChildren: this.getNodeChildren,
				onEnter: (i, a) => {
					if (this.isRootNode(i)) return;
					let o = this.getNodeValue(i);
					if (t.skip?.({
						value: o,
						node: i,
						indexPath: a
					})) return o === e && (n = !0), "skip";
					if (n && !this.getNodeDisabled(i)) return r = i, "stop";
					o === e && (n = !0);
				}
			}), r;
		}), $(this, "getPreviousNode", (e, t = {}) => {
			let n, r = !1;
			return cc(this.rootNode, {
				getChildren: this.getNodeChildren,
				onEnter: (i, a) => {
					if (this.isRootNode(i)) return;
					let o = this.getNodeValue(i);
					if (t.skip?.({
						value: o,
						node: i,
						indexPath: a
					})) return "skip";
					if (o === e) return r = !0, "stop";
					this.getNodeDisabled(i) || (n = i);
				}
			}), r ? n : void 0;
		}), $(this, "getParentNodes", (e) => {
			let t = this.resolveIndexPath(e)?.slice();
			if (!t) return [];
			let n = [];
			for (; t.length > 0;) {
				t.pop();
				let e = this.at(t);
				e && !this.isRootNode(e) && n.unshift(e);
			}
			return n;
		}), $(this, "getDescendantNodes", (e, t) => {
			let n = this.resolveNode(e);
			if (!n) return [];
			let r = [];
			return cc(n, {
				getChildren: this.getNodeChildren,
				onEnter: (e, n) => {
					n.length !== 0 && (t?.withBranch || !this.isBranchNode(e)) && r.push(e);
				}
			}), r;
		}), $(this, "getDescendantValues", (e, t) => this.getDescendantNodes(e, t).map((e) => this.getNodeValue(e))), $(this, "getParentIndexPath", (e) => e.slice(0, -1)), $(this, "getParentNode", (e) => {
			let t = this.resolveIndexPath(e);
			return t ? this.at(this.getParentIndexPath(t)) : void 0;
		}), $(this, "visit", (e) => {
			let { skip: t, ...n } = e;
			cc(this.rootNode, {
				...n,
				getChildren: this.getNodeChildren,
				onEnter: (e, r) => {
					if (!this.isRootNode(e)) return t?.({
						value: this.getNodeValue(e),
						node: e,
						indexPath: r
					}) ? "skip" : n.onEnter?.(e, r);
				}
			});
		}), $(this, "getPreviousSibling", (e) => {
			let t = this.getParentNode(e);
			if (!t) return;
			let n = this.getNodeChildren(t), r = e[e.length - 1];
			for (; --r >= 0;) {
				let e = n[r];
				if (!this.getNodeDisabled(e)) return e;
			}
		}), $(this, "getNextSibling", (e) => {
			let t = this.getParentNode(e);
			if (!t) return;
			let n = this.getNodeChildren(t), r = e[e.length - 1];
			for (; ++r < n.length;) {
				let e = n[r];
				if (!this.getNodeDisabled(e)) return e;
			}
		}), $(this, "getSiblingNodes", (e) => {
			let t = this.getParentNode(e);
			return t ? this.getNodeChildren(t) : [];
		}), $(this, "getValues", (e = this.rootNode) => function(e, t) {
			return function(e, t) {
				let n = t.initialResult;
				return cc(e, {
					...t,
					onEnter: (e, r) => {
						n = t.nextResult(n, e, r);
					}
				}), n;
			}(e, {
				...t,
				initialResult: [],
				nextResult: (e, n, r) => (e.push(...t.transform(n, r)), e)
			});
		}(e, {
			getChildren: this.getNodeChildren,
			transform: (e) => [this.getNodeValue(e)]
		}).slice(1)), $(this, "isValidDepth", (e, t) => t == null ? !0 : typeof t == "function" ? t(e.length) : e.length === t), $(this, "isBranchNode", (e) => this.getNodeChildren(e).length > 0 || this.getNodeChildrenCount(e) != null), $(this, "getBranchValues", (e = this.rootNode, t = {}) => {
			let n = [];
			return cc(e, {
				getChildren: this.getNodeChildren,
				onEnter: (e, r) => {
					if (r.length === 0) return;
					let i = this.getNodeValue(e);
					if (t.skip?.({
						value: i,
						node: e,
						indexPath: r
					})) return "skip";
					this.isBranchNode(e) && this.isValidDepth(r, t.depth) && n.push(this.getNodeValue(e));
				}
			}), n;
		}), $(this, "flatten", (e = this.rootNode) => function(e, t) {
			let n = [], r = 0, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
			return cc(e, {
				getChildren: t.getChildren,
				onEnter: (e, o) => {
					i.has(e) || i.set(e, r++);
					let s = t.getChildren(e, o);
					s.forEach((t) => {
						a.has(t) || a.set(t, e), i.has(t) || i.set(t, r++);
					});
					let c = s.length > 0 ? s.map((e) => i.get(e)) : void 0, l = a.get(e), u = l ? i.get(l) : void 0, d = i.get(e);
					n.push({
						...e,
						_children: c,
						_parent: u,
						_index: d
					});
				}
			}), n;
		}(e, { getChildren: this.getNodeChildren })), $(this, "_create", (e, t) => this.getNodeChildren(e).length > 0 || t.length > 0 ? {
			...e,
			children: t
		} : { ...e }), $(this, "_insert", (e, t, n) => this.copy(function(e, t) {
			let { nodes: n, at: r } = t;
			if (r.length === 0) throw Error("Can't insert nodes at the root");
			return oc(e, ic(r, n), t);
		}(e, {
			at: t,
			nodes: n,
			getChildren: this.getNodeChildren,
			create: this._create
		}))), $(this, "copy", (t) => new e({
			...this.options,
			rootNode: t
		})), $(this, "_replace", (e, t, n) => this.copy(function(e, t) {
			return t.at.length === 0 ? t.node : oc(e, function(e, t) {
				let n = /* @__PURE__ */ new Map(), [r, i] = rc(e);
				for (let e = r.length - 1; e >= 0; e--) {
					let t = r.slice(0, e).join();
					n.set(t, nc());
				}
				return n.set(r.join(), {
					type: "removeThenInsert",
					removeIndexes: [i],
					insertIndex: i,
					insertNodes: [t]
				}), n;
			}(t.at, t.node), t);
		}(e, {
			at: t,
			node: n,
			getChildren: this.getNodeChildren,
			create: this._create
		}))), $(this, "_move", (e, t, n) => this.copy(function(e, t) {
			if (t.indexPaths.length === 0) return e;
			for (let e of t.indexPaths) if (e.length === 0) throw Error("Can't move the root node");
			if (t.to.length === 0) throw Error("Can't move nodes to the root");
			let n = function(e) {
				let t = e.sort(Es), n = [], r = /* @__PURE__ */ new Set();
				for (let e of t) {
					let t = e.join();
					r.has(t) || (r.add(t), n.push(e));
				}
				return n;
			}(t.indexPaths), r = n.map((n) => Ts(e, n, t));
			return oc(e, ic(t.to, r, ac(n)), t);
		}(e, {
			indexPaths: t,
			to: n,
			getChildren: this.getNodeChildren,
			create: this._create
		}))), $(this, "_remove", (e, t) => this.copy(function(e, t) {
			if (t.indexPaths.length === 0) return e;
			for (let e of t.indexPaths) if (e.length === 0) throw Error("Can't remove the root node");
			return oc(e, ac(t.indexPaths), t);
		}(e, {
			indexPaths: t,
			getChildren: this.getNodeChildren,
			create: this._create
		}))), $(this, "replace", (e, t) => this._replace(this.rootNode, e, t)), $(this, "remove", (e) => this._remove(this.rootNode, e)), $(this, "insertBefore", (e, t) => this.getParentNode(e) ? this._insert(this.rootNode, e, t) : void 0), $(this, "insertAfter", (e, t) => {
			if (!this.getParentNode(e)) return;
			let n = [...e.slice(0, -1), e[e.length - 1] + 1];
			return this._insert(this.rootNode, n, t);
		}), $(this, "move", (e, t) => this._move(this.rootNode, e, t)), $(this, "filter", (e) => {
			let t = function(e, t) {
				let { predicate: n, create: r, getChildren: i } = t, a = (e, t) => {
					let o = i(e, t), s = [];
					o.forEach((e, n) => {
						let r = [...t, n], i = a(e, r);
						i && s.push(i);
					});
					let c = t.length === 0, l = n(e, t), u = s.length > 0;
					return c || l || u ? r(e, s, t) : null;
				};
				return a(e, []) || r(e, [], []);
			}(this.rootNode, {
				predicate: e,
				getChildren: this.getNodeChildren,
				create: this._create
			});
			return this.copy(t);
		}), $(this, "toJSON", () => this.getValues(this.rootNode)), this.rootNode = t.rootNode;
	}
	getIndexPath(e) {
		if (Array.isArray(e)) {
			if (e.length === 0) return [];
			let t = [], n = this.getNodeChildren(this.rootNode);
			for (let r = 0; r < e.length; r++) {
				let i = e[r], a = n.findIndex((e) => this.getNodeValue(e) === i);
				if (a === -1) break;
				if (t.push(a), r < e.length - 1) {
					let e = n[a];
					n = this.getNodeChildren(e);
				}
			}
			return t;
		}
		return ec(this.rootNode, {
			getChildren: this.getNodeChildren,
			predicate: (t) => this.getNodeValue(t) === e
		});
	}
}, uc = {
	nodeToValue(e) {
		return typeof e == "string" ? e : gn(e) && wn(e, "value") ? e.value : "";
	},
	nodeToString(e) {
		return typeof e == "string" ? e : gn(e) && wn(e, "label") ? e.label : uc.nodeToValue(e);
	},
	isNodeDisabled(e) {
		return gn(e) && wn(e, "disabled") ? !!e.disabled : !1;
	},
	nodeToChildren(e) {
		return e.children;
	},
	nodeToChildrenCount(e) {
		if (gn(e) && wn(e, "childrenCount")) return e.childrenCount;
	}
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collection/list-collection.js
dc = (e) => new _s(e), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collection/tree-collection.js
fc = (e) => new lc(e);
// ../../node_modules/.pnpm/@zag-js+core@1.43.3/node_modules/@zag-js/core/dist/memo.mjs
function pc(e, t, n) {
	let r = [], i;
	return (a) => {
		let o = e(a);
		return (o.length !== r.length || o.some((e, t) => !Ct(r[t], e))) && (r = o, i = t(o, a), n?.onChange?.(i)), i;
	};
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/caret.mjs
function mc(e) {
	if (e) try {
		if (e.ownerDocument.activeElement !== e) return;
		let t = e.value.length;
		e.setSelectionRange(t, t);
	} catch {}
}
function hc(e, t, n = "value") {
	if (!e) return;
	let r = function(e) {
		if (e.localName === "input") return "HTMLInputElement";
		if (e.localName === "textarea") return "HTMLTextAreaElement";
		if (e.localName === "select") return "HTMLSelectElement";
	}(e);
	r && (
	// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/form.mjs
	function(e, t) {
		let { type: n = "HTMLInputElement", property: r = "value" } = t, i = vn(e)[n].prototype;
		return Object.getOwnPropertyDescriptor(i, r) ?? {};
	})(e, {
		type: r,
		property: n
	}).set?.call(e, t), e.setAttribute(n, t);
}
function gc(e, t) {
	if (!e) return;
	let { onFieldsetDisabledChange: n, onFormReset: r } = t, i = [function(e, t) {
		if (!e) return;
		let n = e.matches("textarea, input, select, button") ? e.form : e.closest("form"), r = (e) => {
			e.defaultPrevented || t();
		};
		return n?.addEventListener("reset", r, { passive: !0 }), () => n?.removeEventListener("reset", r);
	}(e, r), function(e, t) {
		let n = e?.closest("fieldset");
		if (!n) return;
		t(n.disabled);
		let r = new (vn(n)).MutationObserver(() => t(n.disabled));
		return r.observe(n, {
			attributes: !0,
			attributeFilter: ["disabled"]
		}), () => r.disconnect();
	}(e, n)];
	return () => i.forEach((e) => e?.());
}
var _c = /* @__PURE__ */ Symbol.for("zag.changeEvent");
function vc(e) {
	return Object.prototype.hasOwnProperty.call(e, _c);
}
function yc(e, t) {
	let { defer: n } = t, r = n ? ar : (e) => e(), i = [];
	return i.push(r(() => {
		let n = typeof e == "function" ? e() : e;
		i.push((
		// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/mutation-observer.mjs
		function(e, t) {
			if (!e) return;
			let { attributes: n, callback: r } = t, i = new (e.ownerDocument.defaultView || window).MutationObserver((e) => {
				for (let t of e) t.type === "attributes" && t.attributeName && n.includes(t.attributeName) && r(t);
			});
			return i.observe(e, {
				attributes: !0,
				attributeFilter: n
			}), () => i.disconnect();
		})(n, t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
function bc(e, t) {
	let { defer: n } = t, r = n ? ar : (e) => e(), i = [];
	return i.push(r(() => {
		let n = typeof e == "function" ? e() : e;
		i.push(function(e, t) {
			let { callback: n } = t;
			if (!e) return;
			let r = new (e.ownerDocument.defaultView || window).MutationObserver(n);
			return r.observe(e, {
				childList: !0,
				subtree: !0
			}), () => r.disconnect();
		}(n, t));
	})), () => {
		i.forEach((e) => e?.());
	};
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/navigate.mjs
function xc(e) {
	let t = () => {
		let t = vn(e);
		e.dispatchEvent(new t.MouseEvent("click"));
	};
	cr() ? mr(e, "keyup", t) : queueMicrotask(t);
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/point.mjs
function Sc(e, t) {
	let { left: n, top: r, width: i, height: a } = t.getBoundingClientRect(), o = {
		x: e.x - n,
		y: e.y - r
	}, s = {
		x: ht(o.x / i),
		y: ht(o.y / a)
	};
	return {
		offset: o,
		percent: s,
		getPercentValue: function(e = {}) {
			let { dir: t = "ltr", orientation: n = "horizontal", inverted: r } = e, i = typeof r == "object" ? r.x : r, a = typeof r == "object" ? r.y : r;
			return n === "horizontal" ? t === "rtl" || i ? 1 - s.x : s.x : a ? 1 - s.y : s.y;
		}
	};
}
var Cc = /* @__PURE__ */ (
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/resize-observer.mjs
function(e) {
	let t = /* @__PURE__ */ new WeakMap(), n, r = /* @__PURE__ */ new WeakMap(), i = (e) => n ||= new e.ResizeObserver((e) => {
		for (let n of e) {
			r.set(n.target, n);
			let e = t.get(n.target);
			if (e) for (let t of e) t(n);
		}
	});
	return {
		observe: (n, r) => {
			let a = t.get(n) || /* @__PURE__ */ new Set();
			a.add(r), t.set(n, a);
			let o = vn(n);
			return i(o).observe(n, e), () => {
				let e = t.get(n);
				e && (e.delete(r), e.size === 0 && (t.delete(n), i(o).unobserve(n)));
			};
		},
		unobserve: (e) => {
			t.delete(e), n?.unobserve(e);
		}
	};
})({ box: "border-box" });
function wc(e, t) {
	var n;
	let { rootEl: r, ...i } = t || {};
	e && r && va(r) && ((n = r).scrollHeight > n.clientHeight || n.scrollWidth > n.clientWidth) && e.scrollIntoView(i);
}
var Tc = (e) => (e.dataset?.valuetext ?? e.textContent ?? "").split("").map((e) => {
	let t = e.charCodeAt(0);
	return t > 0 && t < 128 ? e : t >= 128 && t <= 255 ? `/x${t.toString(16)}`.replace("/", "\\") : "";
}).join("").trim(), Ec = (e, t) => e.trim().toLowerCase().startsWith(t.toLowerCase());
function el(e, t, n, r = eo) {
	let i = n ? wa(e, n, r) : -1, a = n ? Cr(e, i) : e;
	return t.length === 1 && (a = a.filter((e) => r(e) !== n)), a.find((e) => Ec(Tc(e), t));
}
var tl = /* @__PURE__ */ Object.assign(
	// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/typeahead.mjs
	function(e, t) {
		let { state: n, activeId: r, key: i, timeout: a = 350, itemToId: o } = t, s = n.keysSoFar + i, c = s.length > 1 && Array.from(s).every((e) => e === s[0]) ? s[0] : s, l = el(e.slice(), c, r, o);
		function u() {
			clearTimeout(n.timer), n.timer = -1;
		}
		function d(e) {
			n.keysSoFar = e, u(), e !== "" && (n.timer = +setTimeout(() => {
				d(""), u();
			}, a));
		}
		return d(s), l;
	},
	{
		defaultOptions: {
			keysSoFar: "",
			timer: -1
		},
		isValidEvent: function(e) {
			return e.key.length === 1 && !e.ctrlKey && !e.metaKey;
		}
	}
), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/use-combobox-context.js
[nl, rl] = wr({
	name: "ComboboxContext",
	hookName: "useComboboxContext",
	providerName: "<ComboboxProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-content.svelte
il = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function al(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, il), a = rl(), o = xa(), c = K(() => Q(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var u = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, d = D(), f = R(d), p = (e) => {
		X(e, J({ as: "div" }, () => B(c), {
			[s()]: l,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, m = K(() => !o().unmounted);
	return w(f, (e) => {
		B(m) && e(p);
	}), T(e, d), g(u);
}
r(al, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@zag-js+combobox@1.43.3/node_modules/@zag-js/combobox/dist/combobox.anatomy.mjs
var ol = xn("combobox").parts("root", "clearTrigger", "content", "control", "input", "item", "itemGroup", "itemGroupLabel", "itemIndicator", "itemText", "label", "list", "positioner", "trigger"), sl = ol.build(), 
// ../../node_modules/.pnpm/@zag-js+combobox@1.43.3/node_modules/@zag-js/combobox/dist/combobox.collection.mjs
cl = (e) => new _s(e);
cl.empty = () => new _s({ items: [] });
var ll = /* @__PURE__ */ new Set([
	"checkbox",
	"radio",
	"range",
	"color",
	"file",
	"image",
	"button",
	"submit",
	"reset"
]), ul = "a[href],audio[controls],button,details,embed,iframe,img[controls],img[usemap],input,select,textarea,video[controls]", dl = null, fl = /* @__PURE__ */ new Set(), pl = /* @__PURE__ */ new Map(), ml = !1, hl = null, gl = !1, _l = null, vl = {
	Tab: !0,
	Escape: !0
};
function yl(e, t) {
	for (let n of fl) n(e, t);
}
function bl(e) {
	hl = null, ml = !0, !(e.metaKey || !rn() && e.altKey || e.ctrlKey || e.key === "Control" || e.key === "Shift" || e.key === "Meta") && (dl = "keyboard", yl("keyboard", e));
}
function xl(e) {
	(e.type !== "pointermove" && e.type !== "mousemove" || _l?.x !== e.clientX || _l?.y !== e.clientY) && (_l = {
		x: e.clientX,
		y: e.clientY
	}, dl = "pointer", e.type === "mousedown" || e.type === "pointerdown") && (hl = null, ml = !0, yl("pointer", e));
}
function Sl(e) {
	if (ur(e)) {
		hl = null, ml = !0, dl = "virtual";
		return;
	}
	hl = null;
	let t = Cn(e), n = t?.closest("label"), r = n?.control;
	if (!n || !r || r.matches(":disabled")) return;
	let i = t?.closest(ul);
	i && n.contains(i) && i !== r || r !== tn(n.ownerDocument) && (hl = r);
}
function Cl(e) {
	let t = Cn(e), n = t === hl;
	t !== vn(t) && t !== dn(t) && e.isTrusted && (ml || n || gl || (dl = "virtual", yl("virtual", e)), ml = !1, hl = null, gl = !1);
}
function wl() {
	ml = !1, hl = null, gl = !0;
}
var Tl = (e, t) => {
	let n = vn(e), r = dn(e);
	t && r.removeEventListener("DOMContentLoaded", t);
	let i = pl.get(n);
	if (i) {
		try {
			Object.defineProperty(n.HTMLElement.prototype, "focus", {
				configurable: !0,
				value: i.focus
			});
		} catch {}
		r.removeEventListener("keydown", bl, !0), r.removeEventListener("keyup", bl, !0), r.removeEventListener("click", Sl, !0), n.removeEventListener("focus", Cl, !0), n.removeEventListener("blur", wl, !1), n.PointerEvent === void 0 ? (r.removeEventListener("mousedown", xl, !0), r.removeEventListener("mousemove", xl, !0), r.removeEventListener("mouseup", xl, !0)) : (r.removeEventListener("pointerdown", xl, !0), r.removeEventListener("pointermove", xl, !0), r.removeEventListener("pointerup", xl, !0)), pl.delete(n);
	}
};
function El() {
	return dl;
}
function eu(e) {
	dl = e, yl(e, null);
}
function tu() {
	return dl === "keyboard" || dl === "virtual";
}
function nu(e = {}) {
	let { isTextInput: t, autoFocus: n, onChange: r, root: i } = e;
	(function(e) {
		if (typeof window > "u" || pl.get(vn(e))) return;
		let t = vn(e), n = dn(e), r = t.HTMLElement.prototype.focus;
		function i() {
			ml = !0, r.apply(this, arguments);
		}
		try {
			Object.defineProperty(t.HTMLElement.prototype, "focus", {
				configurable: !0,
				value: i
			});
		} catch {}
		n.addEventListener("keydown", bl, !0), n.addEventListener("keyup", bl, !0), n.addEventListener("click", Sl, !0), t.addEventListener("focus", Cl, !0), t.addEventListener("blur", wl, !1), t.PointerEvent === void 0 ? (n.addEventListener("mousedown", xl, !0), n.addEventListener("mousemove", xl, !0), n.addEventListener("mouseup", xl, !0)) : (n.addEventListener("pointerdown", xl, !0), n.addEventListener("pointermove", xl, !0), n.addEventListener("pointerup", xl, !0)), t.addEventListener("beforeunload", () => {
			Tl(e);
		}, { once: !0 }), pl.set(t, { focus: r });
	})(i), r?.({
		isFocusVisible: n || tu(),
		modality: dl
	});
	let a = (e, n) => {
		(function(e, t, n) {
			let r = n ? Cn(n) : null, i = dn(r), a = vn(r), o = tn(i);
			return !((e = e || o instanceof a.HTMLInputElement && !ll.has(o?.type) || o instanceof a.HTMLTextAreaElement || o instanceof a.HTMLElement && o.isContentEditable) && t === "keyboard" && n instanceof a.KeyboardEvent && !Reflect.has(vl, n.key));
		})(!!t, e, n) && r?.({
			isFocusVisible: tu(),
			modality: e
		});
	};
	return fl.add(a), () => {
		fl.delete(a);
	};
}
// ../../node_modules/.pnpm/@zag-js+combobox@1.43.3/node_modules/@zag-js/combobox/dist/combobox.dom.mjs
var ru = (e) => e.ids?.label ?? `combobox:${e.id}:label`, iu = (e) => e.ids?.control ?? `combobox:${e.id}:control`, au = (e) => e.ids?.input ?? `combobox:${e.id}:input`, ou = (e) => e.ids?.content ?? `combobox:${e.id}:content`, su = (e) => e.ids?.positioner ?? `combobox:${e.id}:popper`, cu = (e) => e.ids?.trigger ?? `combobox:${e.id}:toggle-btn`, lu = (e) => e.ids?.clearTrigger ?? `combobox:${e.id}:clear-btn`, uu = (e, t) => e.ids?.itemGroupLabel?.(t) ?? `combobox:${e.id}:optgroup-label:${t}`, du = (e, t) => e.ids?.item?.(t) ?? `combobox:${e.id}:option:${t}`, fu = (e) => e.getById(ou(e)), pu = (e) => e.getById(au(e)), mu = (e) => e.getById(su(e)), hu = (e) => e.getById(iu(e)), gu = (e) => e.getById(cu(e)), _u = (e, t) => {
	if (t == null) return null;
	let n = `[role=option][data-value="${CSS.escape(t)}"]`;
	return to(fu(e), n);
}, vu = (e) => {
	let t = pu(e);
	e.isActiveElement(t) || t?.focus({ preventScroll: !0 }), mc(t);
}, yu = (e) => {
	let t = gu(e);
	e.isActiveElement(t) || t?.focus({ preventScroll: !0 });
}, 
// ../../node_modules/.pnpm/@zag-js+combobox@1.43.3/node_modules/@zag-js/combobox/dist/combobox.connect.mjs
bu = {
	triggerLabel: "Toggle suggestions",
	clearTriggerLabel: "Clear value"
}, 
// ../../node_modules/.pnpm/@zag-js+live-region@1.43.3/node_modules/@zag-js/live-region/dist/index.mjs
xu = "__live-region__", Su = "__live-region-debug__", Cu = "position:fixed;inset-inline:0;bottom:0;z-index:2147483647;padding:12px 16px;background:black;color:white;font-size:14px;line-height:20px;text-align:center;pointer-events:none;";
function wu(e = {}) {
	let { level: t = "polite", document: n = document, root: r, delay: i = 0, debug: a = !1 } = e, o = n.defaultView ?? window, s = r ?? n.body;
	return {
		announce: function(e, r) {
			n.getElementById(xu)?.remove(), r ??= i;
			let c = n.createElement("span");
			c.id = xu, c.dataset.liveAnnouncer = "true";
			let l = t === "assertive" ? "alert" : "status";
			c.setAttribute("aria-live", t), c.setAttribute("role", l), Object.assign(c.style, {
				border: "0",
				clip: "rect(0 0 0 0)",
				height: "1px",
				margin: "-1px",
				overflow: "hidden",
				padding: "0",
				position: "absolute",
				width: "1px",
				whiteSpace: "nowrap",
				wordWrap: "normal"
			}), s.appendChild(c), o.setTimeout(() => {
				if (!c.isConnected) return;
				c.textContent = e;
				let t = function() {
					if (!a) return;
					let e = n.getElementById(Su);
					return e || (e = n.createElement("div"), e.id = Su, e.dataset.liveAnnouncerDebug = "true", e.setAttribute("aria-hidden", "true"), e.style.cssText = Cu, s.appendChild(e), e);
				}();
				t && (t.textContent = e);
			}, r);
		},
		destroy: function() {
			n.getElementById(xu)?.remove(), n.getElementById(Su)?.remove();
		},
		toJSON() {
			return xu;
		}
	};
}
// ../../node_modules/.pnpm/@zag-js+combobox@1.43.3/node_modules/@zag-js/combobox/dist/combobox.machine.mjs
var { guards: Tu, createMachine: Eu, choose: ed } = ot(), { and: td, not: nd } = Tu, rd = Eu({
	props({ props: e }) {
		return {
			loopFocus: !0,
			openOnClick: !1,
			defaultValue: [],
			defaultInputValue: "",
			closeOnSelect: !e.multiple,
			allowCustomValue: !1,
			alwaysSubmitOnEnter: !1,
			inputBehavior: "none",
			selectionBehavior: e.multiple ? "clear" : "replace",
			openOnKeyPress: !0,
			openOnChange: !0,
			composite: !0,
			navigate({ node: e }) {
				xc(e);
			},
			collection: cl.empty(),
			...e,
			positioning: {
				placement: "bottom",
				sameWidth: !0,
				...e.positioning
			}
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open.suggesting" : "closed.idle";
	},
	context({ prop: e, bindable: t, getContext: n, getEvent: r }) {
		let i = e("value") ?? e("defaultValue") ?? [], a = e("collection").findMany(i);
		return {
			currentPlacement: t(() => ({ defaultValue: void 0 })),
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				isEqual: Ct,
				hash(e) {
					return e.join(",");
				},
				onChange(t) {
					let r = n(), i = e("collection"), a = Cs({
						values: t,
						collection: i,
						selectedItemMap: r.get("selectedItemMap")
					}), o = e("value") ?? t, s = o === t ? a : Cs({
						values: o,
						collection: i,
						selectedItemMap: a.nextSelectedItemMap
					});
					r.set("selectedItemMap", s.nextSelectedItemMap), e("onValueChange")?.({
						value: t,
						items: a.selectedItems
					});
				}
			})),
			highlightedValue: t(() => ({
				defaultValue: e("defaultHighlightedValue") || null,
				value: e("highlightedValue"),
				onChange(t) {
					let n = e("collection").find(t);
					e("onHighlightChange")?.({
						highlightedValue: t,
						highlightedItem: n
					});
				}
			})),
			inputValue: t(() => {
				let t = e("inputValue") || e("defaultInputValue"), n = e("value") || e("defaultValue");
				if (!t.trim() && !e("multiple")) {
					let r = e("collection").stringifyMany(n);
					t = ir(e("selectionBehavior"), {
						preserve: t || r,
						replace: r,
						clear: ""
					});
				}
				return {
					defaultValue: t,
					value: e("inputValue"),
					onChange(t) {
						let n = r(), i = (n.previousEvent || n).src;
						e("onInputValueChange")?.({
							inputValue: t,
							reason: i
						});
					}
				};
			}),
			highlightedItem: t(() => {
				let t = e("highlightedValue");
				return { defaultValue: e("collection").find(t) };
			}),
			selectedItemMap: t(() => ({ defaultValue: ws({
				selectedItems: a,
				collection: e("collection")
			}) }))
		};
	},
	computed: {
		isInputValueEmpty: ({ context: e }) => e.get("inputValue").length === 0,
		isInteractive: ({ prop: e }) => !(e("readOnly") || e("disabled")),
		autoComplete: ({ prop: e }) => e("inputBehavior") === "autocomplete",
		autoHighlight: ({ prop: e }) => e("inputBehavior") === "autohighlight",
		hasSelectedItems: ({ context: e }) => e.get("value").length > 0,
		selectedItems: ({ context: e, prop: t }) => xs({
			values: e.get("value"),
			collection: t("collection"),
			selectedItemMap: e.get("selectedItemMap")
		}),
		valueAsString: ({ computed: e, prop: t }) => t("collection").stringifyItems(e("selectedItems")),
		isCustomValue: ({ context: e, computed: t }) => e.get("inputValue") !== t("valueAsString")
	},
	watch({ context: e, prop: t, track: n, action: r, send: i }) {
		n([() => e.hash("value")], () => {
			r(["syncSelectedItems"]);
		}), n([() => e.get("inputValue")], () => {
			r(["syncInputValue"]);
		}), n([() => e.get("highlightedValue")], () => {
			r([
				"syncHighlightedItem",
				"autofillInputValue",
				"announceHighlightedItem"
			]);
		}), n([() => t("open")], () => {
			r(["toggleVisibility"]);
		}), n([() => t("collection").toString()], () => {
			i({ type: "CHILDREN_CHANGE" });
		});
	},
	on: {
		"SELECTED_ITEMS.SYNC": { actions: ["syncSelectedItems"] },
		"HIGHLIGHTED_VALUE.SET": { actions: ["setHighlightedValue"] },
		"HIGHLIGHTED_VALUE.CLEAR": { actions: ["clearHighlightedValue"] },
		"ITEM.SELECT": { actions: ["selectItem"] },
		"ITEM.CLEAR": { actions: ["clearItem"] },
		"VALUE.SET": { actions: ["setValue"] },
		"INPUT_VALUE.SET": { actions: ["setInputValue"] },
		"POSITIONING.SET": { actions: ["reposition"] }
	},
	entry: ed([{
		guard: "autoFocus",
		actions: ["setInitialFocus"]
	}]),
	states: {
		closed: {
			tags: ["closed"],
			initial: "idle",
			states: {
				idle: {
					tags: ["idle"],
					entry: ["scrollContentToTop", "clearHighlightedValue"],
					on: {
						"CONTROLLED.OPEN": { target: "open.interacting" },
						"TRIGGER.CLICK": [{
							guard: "isOpenControlled",
							actions: [
								"setInitialFocus",
								"highlightFirstSelectedItem",
								"invokeOnOpen"
							]
						}, {
							target: "open.interacting",
							actions: [
								"setInitialFocus",
								"highlightFirstSelectedItem",
								"invokeOnOpen"
							]
						}],
						"INPUT.CLICK": [{
							guard: "isOpenControlled",
							actions: ["highlightFirstSelectedItem", "invokeOnOpen"]
						}, {
							target: "open.interacting",
							actions: ["highlightFirstSelectedItem", "invokeOnOpen"]
						}],
						"INPUT.FOCUS": { target: "focused" },
						OPEN: [{
							guard: "isOpenControlled",
							actions: ["invokeOnOpen"]
						}, {
							target: "open.interacting",
							actions: ["invokeOnOpen"]
						}],
						"VALUE.CLEAR": {
							target: "focused",
							actions: [
								"clearInputValue",
								"clearSelectedItems",
								"setInitialFocus"
							]
						}
					}
				},
				focused: {
					tags: ["focused"],
					entry: ["scrollContentToTop", "clearHighlightedValue"],
					on: {
						"CONTROLLED.OPEN": [{
							guard: "isChangeEvent",
							target: "open.suggesting"
						}, { target: "open.interacting" }],
						"INPUT.CHANGE": [
							{
								guard: td("isOpenControlled", "openOnChange"),
								actions: [
									"setInputValue",
									"invokeOnOpen",
									"highlightFirstItemIfNeeded"
								]
							},
							{
								guard: "openOnChange",
								target: "open.suggesting",
								actions: [
									"setInputValue",
									"invokeOnOpen",
									"highlightFirstItemIfNeeded"
								]
							},
							{ actions: ["setInputValue"] }
						],
						"LAYER.INTERACT_OUTSIDE": { target: "idle" },
						"INPUT.ESCAPE": {
							guard: td("isCustomValue", nd("allowCustomValue")),
							actions: ["revertInputValue"]
						},
						"INPUT.BLUR": { target: "idle" },
						"INPUT.CLICK": [{
							guard: "isOpenControlled",
							actions: ["highlightFirstSelectedItem", "invokeOnOpen"]
						}, {
							target: "open.interacting",
							actions: ["highlightFirstSelectedItem", "invokeOnOpen"]
						}],
						"TRIGGER.CLICK": [{
							guard: "isOpenControlled",
							actions: [
								"setInitialFocus",
								"highlightFirstSelectedItem",
								"invokeOnOpen"
							]
						}, {
							target: "open.interacting",
							actions: [
								"setInitialFocus",
								"highlightFirstSelectedItem",
								"invokeOnOpen"
							]
						}],
						"INPUT.ARROW_DOWN": [
							{
								guard: td("isOpenControlled", "autoComplete"),
								actions: ["invokeOnOpen"]
							},
							{
								guard: "autoComplete",
								target: "open.interacting",
								actions: ["invokeOnOpen"]
							},
							{
								guard: "isOpenControlled",
								actions: ["highlightFirstOrSelectedItem", "invokeOnOpen"]
							},
							{
								target: "open.interacting",
								actions: ["highlightFirstOrSelectedItem", "invokeOnOpen"]
							}
						],
						"INPUT.ARROW_UP": [
							{
								guard: td("isOpenControlled", "autoComplete"),
								actions: ["invokeOnOpen"]
							},
							{
								guard: "autoComplete",
								target: "open.interacting",
								actions: ["invokeOnOpen"]
							},
							{
								guard: "isOpenControlled",
								actions: ["highlightLastOrSelectedItem", "invokeOnOpen"]
							},
							{
								target: "open.interacting",
								actions: ["highlightLastOrSelectedItem", "invokeOnOpen"]
							}
						],
						OPEN: [{
							guard: "isOpenControlled",
							actions: ["invokeOnOpen"]
						}, {
							target: "open.interacting",
							actions: ["invokeOnOpen"]
						}],
						"VALUE.CLEAR": { actions: ["clearInputValue", "clearSelectedItems"] }
					}
				}
			}
		},
		open: {
			tags: ["open", "focused"],
			entry: ["setInitialFocus"],
			effects: [
				"trackFocusVisible",
				"scrollToHighlightedItem",
				"trackDismissableLayer",
				"trackPlacement",
				"trackLiveRegion"
			],
			on: {
				"CONTROLLED.CLOSE": [{
					guard: "restoreFocus",
					target: "closed.focused",
					actions: ["setFinalFocus"]
				}, { target: "closed.idle" }],
				"INPUT.ENTER": [
					{
						guard: td("isOpenControlled", "isCustomValue", nd("hasHighlightedItem"), nd("allowCustomValue")),
						actions: ["revertInputValue", "invokeOnClose"]
					},
					{
						guard: td("isCustomValue", nd("hasHighlightedItem"), nd("allowCustomValue")),
						target: "closed.focused",
						actions: ["revertInputValue", "invokeOnClose"]
					},
					{
						guard: td("isOpenControlled", "closeOnSelect"),
						actions: ["selectHighlightedItem", "invokeOnClose"]
					},
					{
						guard: "closeOnSelect",
						target: "closed.focused",
						actions: [
							"selectHighlightedItem",
							"invokeOnClose",
							"setFinalFocus"
						]
					},
					{ actions: ["selectHighlightedItem"] }
				],
				"ITEM.CLICK": [
					{
						guard: td("isOpenControlled", "closeOnSelect"),
						actions: ["selectItem", "invokeOnClose"]
					},
					{
						guard: "closeOnSelect",
						target: "closed.focused",
						actions: [
							"selectItem",
							"invokeOnClose",
							"setFinalFocus"
						]
					},
					{ actions: ["selectItem"] }
				],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed.focused",
					actions: ["invokeOnClose"]
				}],
				"LAYER.INTERACT_OUTSIDE": [
					{
						guard: td("isOpenControlled", "isCustomValue", nd("allowCustomValue")),
						actions: ["revertInputValue", "invokeOnClose"]
					},
					{
						guard: td("isCustomValue", nd("allowCustomValue")),
						target: "closed.idle",
						actions: ["revertInputValue", "invokeOnClose"]
					},
					{
						guard: "isOpenControlled",
						actions: ["invokeOnClose"]
					},
					{
						target: "closed.idle",
						actions: ["invokeOnClose"]
					}
				],
				CLOSE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed.focused",
					actions: ["invokeOnClose", "setFinalFocus"]
				}],
				"VALUE.CLEAR": [{
					guard: "isOpenControlled",
					actions: [
						"clearInputValue",
						"clearSelectedItems",
						"invokeOnClose"
					]
				}, {
					target: "closed.focused",
					actions: [
						"clearInputValue",
						"clearSelectedItems",
						"invokeOnClose",
						"setFinalFocus"
					]
				}]
			},
			initial: "interacting",
			states: {
				interacting: { on: {
					CHILDREN_CHANGE: [{
						guard: "isHighlightedItemRemoved",
						actions: ["clearHighlightedValue"]
					}, { actions: ["scrollToHighlightedItem"] }],
					"INPUT.HOME": { actions: ["highlightFirstItem"] },
					"INPUT.END": { actions: ["highlightLastItem"] },
					"INPUT.ARROW_DOWN": [{
						guard: td("autoComplete", "isLastItemHighlighted"),
						actions: ["clearHighlightedValue", "scrollContentToTop"]
					}, { actions: ["highlightNextItem"] }],
					"INPUT.ARROW_UP": [{
						guard: td("autoComplete", "isFirstItemHighlighted"),
						actions: ["clearHighlightedValue"]
					}, { actions: ["highlightPrevItem"] }],
					"INPUT.CHANGE": [{
						guard: "autoComplete",
						target: "suggesting",
						actions: ["setInputValue"]
					}, {
						target: "suggesting",
						actions: ["clearHighlightedValue", "setInputValue"]
					}],
					"ITEM.POINTER_MOVE": { actions: ["setHighlightedValue"] },
					"ITEM.POINTER_LEAVE": { actions: ["clearHighlightedValue"] },
					"LAYER.ESCAPE": [
						{
							guard: td("isOpenControlled", "autoComplete"),
							actions: ["syncInputValue", "invokeOnClose"]
						},
						{
							guard: "autoComplete",
							target: "closed.focused",
							actions: ["syncInputValue", "invokeOnClose"]
						},
						{
							guard: "isOpenControlled",
							actions: ["invokeOnClose"]
						},
						{
							target: "closed.focused",
							actions: ["invokeOnClose", "setFinalFocus"]
						}
					]
				} },
				suggesting: { on: {
					CHILDREN_CHANGE: [
						{
							guard: td("isHighlightedItemRemoved", "hasCollectionItems", "autoHighlight"),
							actions: ["clearHighlightedValue", "highlightFirstItem"]
						},
						{
							guard: "isHighlightedItemRemoved",
							actions: ["clearHighlightedValue"]
						},
						{
							guard: "autoHighlight",
							actions: ["highlightFirstItem"]
						}
					],
					"INPUT.ARROW_DOWN": {
						target: "interacting",
						actions: ["highlightNextItem"]
					},
					"INPUT.ARROW_UP": {
						target: "interacting",
						actions: ["highlightPrevItem"]
					},
					"INPUT.HOME": {
						target: "interacting",
						actions: ["highlightFirstItem"]
					},
					"INPUT.END": {
						target: "interacting",
						actions: ["highlightLastItem"]
					},
					"INPUT.CHANGE": { actions: ["setInputValue"] },
					"LAYER.ESCAPE": [{
						guard: "isOpenControlled",
						actions: ["invokeOnClose"]
					}, {
						target: "closed.focused",
						actions: ["invokeOnClose"]
					}],
					"ITEM.POINTER_MOVE": {
						target: "interacting",
						actions: ["setHighlightedValue"]
					},
					"ITEM.POINTER_LEAVE": { actions: ["clearHighlightedValue"] }
				} }
			}
		}
	},
	implementations: {
		guards: {
			isInputValueEmpty: ({ computed: e }) => e("isInputValueEmpty"),
			autoComplete: ({ computed: e, prop: t }) => e("autoComplete") && !t("multiple"),
			autoHighlight: ({ computed: e }) => e("autoHighlight"),
			isFirstItemHighlighted: ({ prop: e, context: t }) => e("collection").firstValue === t.get("highlightedValue"),
			isLastItemHighlighted: ({ prop: e, context: t }) => e("collection").lastValue === t.get("highlightedValue"),
			isCustomValue: ({ computed: e }) => e("isCustomValue"),
			allowCustomValue: ({ prop: e }) => !!e("allowCustomValue"),
			hasHighlightedItem: ({ context: e }) => e.get("highlightedValue") != null,
			closeOnSelect: ({ prop: e }) => !!e("closeOnSelect"),
			isOpenControlled: ({ prop: e }) => e("open") != null,
			openOnChange: ({ prop: e, context: t }) => {
				let n = e("openOnChange");
				return mn(n) ? n : !!n?.({ inputValue: t.get("inputValue") });
			},
			restoreFocus: ({ event: e }) => {
				let t = e.restoreFocus ?? e.previousEvent?.restoreFocus;
				return t == null || !!t;
			},
			isChangeEvent: ({ event: e }) => e.previousEvent?.type === "INPUT.CHANGE",
			autoFocus: ({ prop: e }) => !!e("autoFocus"),
			isHighlightedItemRemoved: ({ prop: e, context: t }) => !e("collection").has(t.get("highlightedValue")),
			hasCollectionItems: ({ prop: e }) => e("collection").size > 0
		},
		effects: {
			trackFocusVisible({ scope: e }) {
				return nu({ root: e.getRootNode?.() });
			},
			trackDismissableLayer({ send: e, prop: t, scope: n }) {
				return t("disableLayer") ? void 0 : ua(() => fu(n), {
					type: "listbox",
					defer: !0,
					exclude: () => [
						pu(n),
						gu(n),
						((e) => e.getById(lu(e)))(n)
					],
					onFocusOutside: t("onFocusOutside"),
					onPointerDownOutside: t("onPointerDownOutside"),
					onInteractOutside: t("onInteractOutside"),
					onEscapeKeyDown(t) {
						t.preventDefault(), t.stopPropagation(), e({
							type: "LAYER.ESCAPE",
							src: "escape-key"
						});
					},
					onDismiss() {
						e({
							type: "LAYER.INTERACT_OUTSIDE",
							src: "interact-outside",
							restoreFocus: !1
						});
					}
				});
			},
			trackLiveRegion({ refs: e, scope: t }) {
				let n = wu({
					level: "assertive",
					document: t.getDoc()
				});
				return e.set("liveRegion", n), () => n.destroy();
			},
			trackPlacement({ context: e, prop: t, scope: n }) {
				return e.set("currentPlacement", t("positioning").placement), Ce(() => hu(n) || gu(n), () => mu(n), {
					...t("positioning"),
					defer: !0,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			scrollToHighlightedItem({ context: e, prop: t, scope: n }) {
				let r = pu(n), i = [], a = (r) => {
					if (El() === "pointer") return;
					let a = e.get("highlightedValue");
					if (!a) return;
					let o = fu(n), s = t("scrollToIndexFn");
					if (s) {
						s({
							index: t("collection").indexOf(a),
							immediate: r,
							getElement: () => _u(n, a)
						});
						return;
					}
					let c = _u(n, a), l = ar(() => {
						wc(c, {
							rootEl: o,
							block: "nearest"
						});
					});
					i.push(l);
				}, o = ar(() => {
					eu("virtual"), a(!0);
				});
				i.push(o);
				let s = yc(r, {
					attributes: ["aria-activedescendant"],
					callback: () => a(!1)
				});
				return i.push(s), () => {
					i.forEach((e) => e());
				};
			}
		},
		actions: {
			reposition({ context: e, prop: t, scope: n, event: r }) {
				Ce(() => hu(n), () => mu(n), {
					...t("positioning"),
					...r.options,
					defer: !0,
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			setHighlightedValue({ context: e, event: t }) {
				t.value != null && e.set("highlightedValue", t.value);
			},
			clearHighlightedValue({ context: e }) {
				e.set("highlightedValue", null);
			},
			selectHighlightedItem(e) {
				let { context: t, prop: n } = e, r = n("collection"), i = t.get("highlightedValue");
				if (!i || !r.has(i)) return;
				let a = n("multiple") ? sn(t.get("value"), i) : [i];
				n("onSelect")?.({
					value: a,
					itemValue: i
				}), t.set("value", a);
				let o = ir(n("selectionBehavior"), {
					preserve: t.get("inputValue"),
					replace: r.stringifyMany(a),
					clear: ""
				});
				t.set("inputValue", o);
			},
			scrollToHighlightedItem({ context: e, prop: t, scope: n }) {
				yr(() => {
					let r = e.get("highlightedValue");
					if (r == null) return;
					let i = _u(n, r), a = fu(n), o = t("scrollToIndexFn");
					o ? o({
						index: t("collection").indexOf(r),
						immediate: !0,
						getElement: () => _u(n, r)
					}) : wc(i, {
						rootEl: a,
						block: "nearest"
					});
				});
			},
			selectItem(e) {
				let { context: t, event: n, flush: r, prop: i } = e;
				n.value != null && r(() => {
					let e = i("multiple") ? sn(t.get("value"), n.value) : [n.value];
					i("onSelect")?.({
						value: e,
						itemValue: n.value
					}), t.set("value", e);
					let r = ir(i("selectionBehavior"), {
						preserve: t.get("inputValue"),
						replace: i("collection").stringifyMany(e),
						clear: ""
					});
					t.set("inputValue", r);
				});
			},
			clearItem(e) {
				let { context: t, event: n, flush: r, prop: i } = e;
				n.value != null && r(() => {
					let e = nn(t.get("value"), n.value);
					t.set("value", e);
					let r = ir(i("selectionBehavior"), {
						preserve: t.get("inputValue"),
						replace: i("collection").stringifyMany(e),
						clear: ""
					});
					t.set("inputValue", r);
				});
			},
			setInitialFocus({ scope: e }) {
				ar(() => {
					vu(e);
				});
			},
			setFinalFocus({ scope: e }) {
				ar(() => {
					gu(e)?.dataset.focusable == null ? vu(e) : yu(e);
				});
			},
			syncInputValue({ context: e, scope: t, event: n }) {
				let r = pu(t);
				r && (r.value = e.get("inputValue"), queueMicrotask(() => {
					n.current().type !== "INPUT.CHANGE" && mc(r);
				}));
			},
			setInputValue({ context: e, event: t }) {
				e.set("inputValue", t.value);
			},
			clearInputValue({ context: e }) {
				e.set("inputValue", "");
			},
			revertInputValue({ context: e, prop: t, computed: n }) {
				let r = t("selectionBehavior"), i = ir(r, {
					replace: n("hasSelectedItems") ? n("valueAsString") : "",
					preserve: e.get("inputValue"),
					clear: ""
				});
				e.set("inputValue", i);
			},
			setValue(e) {
				let { context: t, flush: n, event: r, prop: i } = e;
				n(() => {
					t.set("value", r.value);
					let e = ir(i("selectionBehavior"), {
						preserve: t.get("inputValue"),
						replace: i("collection").stringifyMany(r.value),
						clear: ""
					});
					t.set("inputValue", e);
				});
			},
			clearSelectedItems(e) {
				let { context: t, flush: n, prop: r } = e;
				n(() => {
					t.set("value", []);
					let e = ir(r("selectionBehavior"), {
						preserve: t.get("inputValue"),
						replace: r("collection").stringifyMany([]),
						clear: ""
					});
					t.set("inputValue", e);
				});
			},
			scrollContentToTop({ prop: e, scope: t }) {
				let n = e("scrollToIndexFn");
				if (n) {
					let r = e("collection").firstValue;
					n({
						index: 0,
						immediate: !0,
						getElement: () => _u(t, r)
					});
				} else {
					let e = fu(t);
					if (!e) return;
					e.scrollTop = 0;
				}
			},
			invokeOnOpen({ prop: e, event: t, context: n }) {
				let r = id(t);
				e("onOpenChange")?.({
					open: !0,
					reason: r,
					value: n.get("value")
				});
			},
			invokeOnClose({ prop: e, event: t, context: n }) {
				let r = id(t);
				e("onOpenChange")?.({
					open: !1,
					reason: r,
					value: n.get("value")
				});
			},
			highlightFirstItem({ context: e, prop: t, scope: n }) {
				(fu(n) ? queueMicrotask : ar)(() => {
					let n = t("collection").firstValue;
					n && e.set("highlightedValue", n);
				});
			},
			highlightFirstItemIfNeeded({ computed: e, action: t }) {
				e("autoHighlight") && t(["highlightFirstItem"]);
			},
			highlightLastItem({ context: e, prop: t, scope: n }) {
				(fu(n) ? queueMicrotask : ar)(() => {
					let n = t("collection").lastValue;
					n && e.set("highlightedValue", n);
				});
			},
			highlightNextItem({ context: e, prop: t }) {
				let n = null, r = e.get("highlightedValue"), i = t("collection");
				r ? !(n = i.getNextValue(r)) && t("loopFocus") && (n = i.firstValue) : n = i.firstValue, n && e.set("highlightedValue", n);
			},
			highlightPrevItem({ context: e, prop: t }) {
				let n = null, r = e.get("highlightedValue"), i = t("collection");
				r ? !(n = i.getPreviousValue(r)) && t("loopFocus") && (n = i.lastValue) : n = i.lastValue, n && e.set("highlightedValue", n);
			},
			highlightFirstSelectedItem({ context: e, prop: t }) {
				ar(() => {
					let [n] = t("collection").sort(e.get("value"));
					n && e.set("highlightedValue", n);
				});
			},
			highlightFirstOrSelectedItem({ context: e, prop: t, computed: n }) {
				ar(() => {
					let r = null;
					(r = n("hasSelectedItems") ? t("collection").sort(e.get("value"))[0] : t("collection").firstValue) && e.set("highlightedValue", r);
				});
			},
			highlightLastOrSelectedItem({ context: e, prop: t, computed: n }) {
				ar(() => {
					let r = t("collection"), i = null;
					(i = n("hasSelectedItems") ? r.sort(e.get("value"))[0] : r.lastValue) && e.set("highlightedValue", i);
				});
			},
			autofillInputValue({ context: e, computed: t, prop: n, event: r, scope: i }) {
				let a = pu(i), o = n("collection");
				if (!t("autoComplete") || !a || !r.keypress) return;
				let s = o.stringify(e.get("highlightedValue"));
				ar(() => {
					a.value = s || e.get("inputValue");
				});
			},
			syncSelectedItems(e) {
				queueMicrotask(() => {
					let { context: t, prop: n } = e, r = n("collection"), i = t.get("value"), a = Cs({
						values: i,
						collection: r,
						selectedItemMap: t.get("selectedItemMap")
					});
					t.set("selectedItemMap", a.nextSelectedItemMap);
					let o = ir(n("selectionBehavior"), {
						preserve: t.get("inputValue"),
						replace: r.stringifyMany(i),
						clear: ""
					});
					t.set("inputValue", o);
				});
			},
			syncHighlightedItem({ context: e, prop: t }) {
				let n = t("collection").find(e.get("highlightedValue"));
				e.set("highlightedItem", n);
			},
			announceHighlightedItem({ context: e, prop: t, refs: n }) {
				if (!gt()) return;
				let r = e.get("highlightedValue"), i = r ? t("collection").stringifyItem(t("collection").find(r)) : null;
				if (!i) return;
				let a = r ? e.get("value").includes(r) : !1;
				n.get("liveRegion")?.announce(a ? `${i}, selected` : i);
			},
			toggleVisibility({ event: e, send: t, prop: n }) {
				t({
					type: n("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: e
				});
			}
		}
	}
});
function id(e) {
	return (e.previousEvent || e).src;
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox.anatomy.js
var ad = ol.extendWith("empty"), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-empty.svelte
od = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sd(e, t) {
	I(t, !0);
	let n = ad.build(), r = O(t, "ref", 15, null), a = W(t, od), o = rl(), s = K(() => o().collection.size === 0);
	var c = {
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => n.empty.attrs, () => a, {
			role: "presentation",
			get ref() {
				return r();
			},
			set ref(e) {
				r(e);
			}
		}));
	};
	return w(u, (e) => {
		B(s) && e(d);
	}), T(e, l), g(c);
}
r(sd, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-control.svelte
var cd = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ld(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, cd), a = rl(), o = K(() => Q(a().getControlProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(ld, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-input.svelte
var ud = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function dd(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ud), a = rl(), o = K(() => Q(a().getInputProps(), r));
	return X(e, J({ as: "input" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(dd, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/use-combobox-item-context.js
var [fd, pd] = wr({
	name: "ComboboxItemContext",
	hookName: "useComboboxItemContext",
	providerName: "<ComboboxItemProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/use-combobox-item-props-context.js
[md, hd] = wr({
	name: "ComboboxItemPropsContext",
	hookName: "useComboboxItemPropsContext",
	providerName: "<ComboboxItemPropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-item.svelte
gd = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function _d(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, gd), a = K(() => _r()(r, ["item", "persistFocus"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = rl(), d = K(() => u().getItemState(B(c))), f = K(() => Q(u().getItemProps(B(c)), B(l)));
	return fd(() => B(d)), md(() => B(c)), X(e, J({ as: "div" }, () => B(f), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(_d, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-positioner.svelte
var vd = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function yd(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, vd), a = rl(), o = xa(), s = K(() => Q(a().getPositionerProps(), r));
	var c = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => B(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, f = K(() => !o().unmounted);
	return w(u, (e) => {
		B(f) && e(d);
	}), T(e, l), g(c);
}
r(yd, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@zag-js+i18n-utils@1.43.3/node_modules/@zag-js/i18n-utils/dist/is-rtl.mjs
var bd = /* @__PURE__ */ new Set([
	"Avst",
	"Arab",
	"Armi",
	"Syrc",
	"Samr",
	"Mand",
	"Thaa",
	"Mend",
	"Nkoo",
	"Adlm",
	"Rohg",
	"Hebr"
]), xd = /* @__PURE__ */ new Set([
	"ae",
	"ar",
	"arc",
	"bcc",
	"bqi",
	"ckb",
	"dv",
	"fa",
	"glk",
	"he",
	"ku",
	"mzn",
	"nqo",
	"pnb",
	"ps",
	"sd",
	"ug",
	"ur",
	"yi"
]);
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/providers/locale/locale-provider.svelte
function Sd(e, t) {
	I(t, !0);
	let n = O(t, "locale", 7), r = O(t, "children", 7), a = K(() => ({
		locale: n(),
		dir: function(e) {
			if (Intl.Locale) {
				let t = new Intl.Locale(e).maximize().script ?? "";
				return bd.has(t);
			}
			let t = e.split("-")[0];
			return xd.has(t);
		}(n()) ? "rtl" : "ltr"
	}));
	Er(() => B(a));
	var o = {
		get locale() {
			return n();
		},
		set locale(e) {
			n(e), i();
		},
		get children() {
			return r();
		},
		set children(e) {
			r(e), i();
		}
	}, s = D(), c = R(s);
	return u(c, () => r() ?? v), T(e, s), g(o);
}
r(Sd, {
	locale: {},
	children: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/utils.mjs
function Cd(e, t) {
	return e - t * Math.floor(e / t);
}
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/calendars/GregorianCalendar.mjs
var wd = 1721426;
function Td(e, t, n, r) {
	t = ef(e, t);
	let i = t - 1, a = -2;
	return n <= 2 ? a = 0 : Ed(t) && (a = -1), 1721425 + 365 * i + Math.floor(i / 4) - Math.floor(i / 100) + Math.floor(i / 400) + Math.floor((367 * n - 362) / 12 + a + r);
}
function Ed(e) {
	return e % 4 == 0 && (e % 100 != 0 || e % 400 == 0);
}
function ef(e, t) {
	return e === "BC" ? 1 - t : t;
}
var tf = {
	standard: [
		31,
		28,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	],
	leapyear: [
		31,
		29,
		31,
		30,
		31,
		30,
		31,
		31,
		30,
		31,
		30,
		31
	]
}, nf = class {
	fromJulianDay(e) {
		let t = e - wd, n = Math.floor(t / 146097), r = Cd(t, 146097), i = Math.floor(r / 36524), a = Cd(r, 36524), o = Math.floor(a / 1461), s = Cd(a, 1461), c = Math.floor(s / 365), [l, u] = function(e) {
			let t = "AD";
			return e <= 0 && (t = "BC", e = 1 - e), [t, e];
		}(n * 400 + i * 100 + o * 4 + c + +(i !== 4 && c !== 4)), d = e - Td(l, u, 1, 1), f = 2;
		e < Td(l, u, 3, 1) ? f = 0 : Ed(u) && (f = 1);
		let p = Math.floor(((d + f) * 12 + 373) / 367);
		return new dm(l, u, p, e - Td(l, u, p, 1) + 1);
	}
	toJulianDay(e) {
		return Td(e.era, e.year, e.month, e.day);
	}
	getDaysInMonth(e) {
		return tf[Ed(e.year) ? "leapyear" : "standard"][e.month - 1];
	}
	getMonthsInYear(e) {
		return 12;
	}
	getDaysInYear(e) {
		return Ed(e.year) ? 366 : 365;
	}
	getMaximumMonthsInYear() {
		return 12;
	}
	getMaximumDaysInMonth() {
		return 31;
	}
	getYearsInEra(e) {
		return 9999;
	}
	getEras() {
		return ["BC", "AD"];
	}
	isInverseEra(e) {
		return e.era === "BC";
	}
	balanceDate(e) {
		e.year <= 0 && (e.era = e.era === "BC" ? "AD" : "BC", e.year = 1 - e.year);
	}
	constructor() {
		this.identifier = "gregory";
	}
}, 
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/weekStartData.mjs
rf = {
	"001": 1,
	AD: 1,
	AE: 6,
	AF: 6,
	AI: 1,
	AL: 1,
	AM: 1,
	AN: 1,
	AR: 1,
	AT: 1,
	AU: 1,
	AX: 1,
	AZ: 1,
	BA: 1,
	BE: 1,
	BG: 1,
	BH: 6,
	BM: 1,
	BN: 1,
	BY: 1,
	CH: 1,
	CL: 1,
	CM: 1,
	CN: 1,
	CR: 1,
	CY: 1,
	CZ: 1,
	DE: 1,
	DJ: 6,
	DK: 1,
	DZ: 6,
	EC: 1,
	EE: 1,
	EG: 6,
	ES: 1,
	FI: 1,
	FJ: 1,
	FO: 1,
	FR: 1,
	GB: 1,
	GE: 1,
	GF: 1,
	GP: 1,
	GR: 1,
	HR: 1,
	HU: 1,
	IE: 1,
	IQ: 6,
	IR: 6,
	IS: 1,
	IT: 1,
	JO: 6,
	KG: 1,
	KW: 6,
	KZ: 1,
	LB: 1,
	LI: 1,
	LK: 1,
	LT: 1,
	LU: 1,
	LV: 1,
	LY: 6,
	MC: 1,
	MD: 1,
	ME: 1,
	MK: 1,
	MN: 1,
	MQ: 1,
	MV: 5,
	MY: 1,
	NL: 1,
	NO: 1,
	NZ: 1,
	OM: 6,
	PL: 1,
	QA: 6,
	RE: 1,
	RO: 1,
	RS: 1,
	RU: 1,
	SD: 6,
	SE: 1,
	SI: 1,
	SK: 1,
	SM: 1,
	SY: 6,
	TJ: 1,
	TM: 1,
	TR: 1,
	UA: 1,
	UY: 1,
	UZ: 1,
	VA: 1,
	VN: 1,
	XK: 1
};
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/queries.mjs
function af(e, t) {
	return t = hp(t, e.calendar), e.era === t.era && e.year === t.year && e.month === t.month && e.day === t.day;
}
function of(e, t) {
	return cf(e.calendar, t.calendar) && function(e, t) {
		return t = hp(t, e.calendar), e = yf(e), t = yf(t), e.era === t.era && e.year === t.year && e.month === t.month;
	}(e, t);
}
function sf(e, t) {
	return cf(e.calendar, t.calendar) && function(e, t) {
		return t = hp(t, e.calendar), e = xf(e), t = xf(t), e.era === t.era && e.year === t.year;
	}(e, t);
}
function cf(e, t) {
	return e.isEqual?.(t) ?? t.isEqual?.(e) ?? e.identifier === t.identifier;
}
var lf = {
	sun: 0,
	mon: 1,
	tue: 2,
	wed: 3,
	thu: 4,
	fri: 5,
	sat: 6
};
function uf(e, t, n) {
	let r = e.calendar.toJulianDay(e), i = n ? lf[n] : function(e) {
		let t = Ef.get(e);
		if (!t) {
			if (Intl.Locale) {
				let n = new Intl.Locale(e);
				if ("getWeekInfo" in n && (t = n.getWeekInfo())) return Ef.set(e, t), t.firstDay;
			}
			let n = ep(e);
			if (e.includes("-fw-")) {
				let n = e.split("-fw-")[1].split("-")[0];
				t = n === "mon" ? { firstDay: 1 } : n === "tue" ? { firstDay: 2 } : n === "wed" ? { firstDay: 3 } : n === "thu" ? { firstDay: 4 } : n === "fri" ? { firstDay: 5 } : n === "sat" ? { firstDay: 6 } : { firstDay: 0 };
			} else t = e.includes("-ca-iso8601") ? { firstDay: 1 } : { firstDay: n && rf[n] || 0 };
			Ef.set(e, t);
		}
		return t.firstDay;
	}(t), a = Math.ceil(r + 1 - i) % 7;
	return a < 0 && (a += 7), a;
}
function df(e) {
	return fp(Date.now(), e);
}
function ff(e) {
	return pp(df(e));
}
function pf(e, t) {
	return e.calendar.toJulianDay(e) - t.calendar.toJulianDay(t);
}
function mf(e) {
	return e.hour * 36e5 + e.minute * 6e4 + e.second * 1e3 + e.millisecond;
}
var hf = null, gf = !1;
function _f() {
	return hf ??= new Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function vf() {
	return gf;
}
function yf(e) {
	return e.subtract({ days: e.day - 1 });
}
function bf(e) {
	return e.add({ days: e.calendar.getDaysInMonth(e) - e.day });
}
function xf(e) {
	return yf(e.subtract({ months: e.month - 1 }));
}
function Sf(e) {
	return bf(e.add({ months: e.calendar.getMonthsInYear(e) - e.month }));
}
function Cf(e, t, n) {
	let r = uf(e, t, n);
	return e.subtract({ days: r });
}
function wf(e, t, n) {
	return Cf(e, t, n).add({ days: 6 });
}
var Tf = /* @__PURE__ */ new Map(), Ef = /* @__PURE__ */ new Map();
function ep(e) {
	if (Intl.Locale) {
		let t = Tf.get(e);
		return t || (t = new Intl.Locale(e).maximize().region) && Tf.set(e, t), t;
	}
	let t = e.split("-")[1];
	return t === "u" ? void 0 : t;
}
function tp(e, t) {
	return e && t ? e.compare(t) <= 0 ? e : t : e || t;
}
function np(e, t) {
	return e && t ? e.compare(t) >= 0 ? e : t : e || t;
}
var rp = {
	AF: [4, 5],
	AE: [5, 6],
	BH: [5, 6],
	DZ: [5, 6],
	EG: [5, 6],
	IL: [5, 6],
	IQ: [5, 6],
	IR: [5, 5],
	JO: [5, 6],
	KW: [5, 6],
	LY: [5, 6],
	OM: [5, 6],
	QA: [5, 6],
	SA: [5, 6],
	SD: [5, 6],
	SY: [5, 6],
	YE: [5, 6]
};
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/conversion.mjs
function ip(e) {
	return e = hp(e, new nf()), ap(ef(e.era, e.year), e.month, e.day, e.hour, e.minute, e.second, e.millisecond);
}
function ap(e, t, n, r, i, a, o) {
	let s = /* @__PURE__ */ new Date();
	return s.setUTCHours(r, i, a, o), s.setUTCFullYear(e, t - 1, n), s.getTime();
}
function op(e, t) {
	if (t === "UTC") return 0;
	if (e > 0 && t === _f() && !vf()) return new Date(e).getTimezoneOffset() * -6e4;
	let { year: n, month: r, day: i, hour: a, minute: o, second: s } = cp(e, t);
	return ap(n, r, i, a, o, s, 0) - Math.floor(e / 1e3) * 1e3;
}
var sp = /* @__PURE__ */ new Map();
function cp(e, t) {
	let n = sp.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hour12: !1,
		era: "short",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		second: "numeric"
	}), sp.set(t, n));
	let r = n.formatToParts(new Date(e)), i = {};
	for (let e of r) e.type !== "literal" && (i[e.type] = e.value);
	return {
		year: i.era === "BC" || i.era === "B" ? -i.year + 1 : +i.year,
		month: +i.month,
		day: +i.day,
		hour: i.hour === "24" ? 0 : +i.hour,
		minute: +i.minute,
		second: +i.second
	};
}
var lp = 864e5;
function up(e, t, n = "compatible") {
	let r = mp(e);
	if (t === "UTC") return ip(r);
	if (t === _f() && n === "compatible" && !vf()) {
		r = hp(r, new nf());
		let e = /* @__PURE__ */ new Date(), t = ef(r.era, r.year);
		return e.setFullYear(t, r.month - 1, r.day), e.setHours(r.hour, r.minute, r.second, r.millisecond), e.getTime();
	}
	let i = ip(r), a = op(i - lp, t), o = op(i + lp, t), s = function(e, t, n, r) {
		return (n === r ? [n] : [n, r]).filter((n) => function(e, t, n) {
			let r = cp(n, t);
			return e.year === r.year && e.month === r.month && e.day === r.day && e.hour === r.hour && e.minute === r.minute && e.second === r.second;
		}(e, t, n));
	}(r, t, i - a, i - o);
	if (s.length === 1) return s[0];
	if (s.length > 1) switch (n) {
		case "compatible":
		case "earlier": return s[0];
		case "later": return s[s.length - 1];
		case "reject": throw RangeError("Multiple possible absolute times found");
	}
	switch (n) {
		case "earlier": return Math.min(i - a, i - o);
		case "compatible":
		case "later": return Math.max(i - a, i - o);
		case "reject": throw RangeError("No such absolute time found");
	}
}
function dp(e, t, n = "compatible") {
	return new Date(up(e, t, n));
}
function fp(e, t) {
	let n = op(e, t), r = new Date(e + n), i = r.getUTCFullYear(), a = r.getUTCMonth() + 1, o = r.getUTCDate(), s = r.getUTCHours(), c = r.getUTCMinutes(), l = r.getUTCSeconds(), u = r.getUTCMilliseconds();
	return new pm(i < 1 ? "BC" : "AD", i < 1 ? -i + 1 : i, a, o, t, n, s, c, l, u);
}
function pp(e) {
	return new dm(e.calendar, e.era, e.year, e.month, e.day);
}
function mp(e, t) {
	let n = 0, r = 0, i = 0, a = 0;
	if ("timeZone" in e) ({hour: n, minute: r, second: i, millisecond: a} = e);
	else if ("hour" in e && !t) return e;
	return t && ({hour: n, minute: r, second: i, millisecond: a} = t), new fm(e.calendar, e.era, e.year, e.month, e.day, n, r, i, a);
}
function hp(e, t) {
	if (cf(e.calendar, t)) return e;
	let n = t.fromJulianDay(e.calendar.toJulianDay(e)), r = e.copy();
	return r.calendar = t, r.era = n.era, r.year = n.year, r.month = n.month, r.day = n.day, Sp(r), r;
}
function gp(e, t, n) {
	return e instanceof pm ? e.timeZone === t ? e : hp(fp(ip(e) - e.offset, t), e.calendar) : fp(up(e, t, n), t);
}
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/manipulation.mjs
var _p = 36e5;
function vp(e, t) {
	let n = e.copy(), r = "hour" in n ? function(e, t) {
		return e.hour += t.hours || 0, e.minute += t.minutes || 0, e.second += t.seconds || 0, e.millisecond += t.milliseconds || 0, function(e) {
			e.second += Math.floor(e.millisecond / 1e3), e.millisecond = em(e.millisecond, 1e3), e.minute += Math.floor(e.second / 60), e.second = em(e.second, 60), e.hour += Math.floor(e.minute / 60), e.minute = em(e.minute, 60);
			let t = Math.floor(e.hour / 24);
			return e.hour = em(e.hour, 24), t;
		}(e);
	}(n, t) : 0;
	yp(n, t.years || 0), n.calendar.balanceYearMonth && n.calendar.balanceYearMonth(n, e), n.month += t.months || 0, bp(n), xp(n), n.day += (t.weeks || 0) * 7, n.day += t.days || 0, n.day += r, function(e) {
		for (; e.day < 1;) e.month--, bp(e), e.day += e.calendar.getDaysInMonth(e);
		for (; e.day > e.calendar.getDaysInMonth(e);) e.day -= e.calendar.getDaysInMonth(e), e.month++, bp(e);
	}(n), n.calendar.balanceDate && n.calendar.balanceDate(n), n.year < 1 && (n.year = 1, n.month = 1, n.day = 1);
	let i = n.calendar.getYearsInEra(n);
	if (n.year > i) {
		let e = n.calendar.isInverseEra?.(n);
		n.year = i, n.month = e ? 1 : n.calendar.getMonthsInYear(n), n.day = e ? 1 : n.calendar.getDaysInMonth(n);
	}
	n.month < 1 && (n.month = 1, n.day = 1);
	let a = n.calendar.getMonthsInYear(n);
	return n.month > a && (n.month = a, n.day = n.calendar.getDaysInMonth(n)), n.day = Math.max(1, Math.min(n.calendar.getDaysInMonth(n), n.day)), n;
}
function yp(e, t) {
	e.calendar.isInverseEra?.(e) && (t = -t), e.year += t;
}
function bp(e) {
	for (; e.month < 1;) yp(e, -1), e.month += e.calendar.getMonthsInYear(e);
	let t = 0;
	for (; e.month > (t = e.calendar.getMonthsInYear(e));) e.month -= t, yp(e, 1);
}
function xp(e) {
	e.month = Math.max(1, Math.min(e.calendar.getMonthsInYear(e), e.month)), e.day = Math.max(1, Math.min(e.calendar.getDaysInMonth(e), e.day));
}
function Sp(e) {
	e.calendar.constrainDate && e.calendar.constrainDate(e), e.year = Math.max(1, Math.min(e.calendar.getYearsInEra(e), e.year)), xp(e);
}
function Cp(e) {
	let t = {};
	for (let n in e) typeof e[n] == "number" && (t[n] = -e[n]);
	return t;
}
function wp(e, t) {
	return vp(e, Cp(t));
}
function Tp(e, t) {
	let n = e.copy();
	return t.era != null && (n.era = t.era), t.year != null && (n.year = t.year), t.month != null && (n.month = t.month), t.day != null && (n.day = t.day), Sp(n), n;
}
function Ep(e, t) {
	let n = e.copy();
	return t.hour != null && (n.hour = t.hour), t.minute != null && (n.minute = t.minute), t.second != null && (n.second = t.second), t.millisecond != null && (n.millisecond = t.millisecond), n.millisecond = Math.max(0, Math.min(n.millisecond, 999)), n.second = Math.max(0, Math.min(n.second, 59)), n.minute = Math.max(0, Math.min(n.minute, 59)), n.hour = Math.max(0, Math.min(n.hour, 23)), n;
}
function em(e, t) {
	let n = e % t;
	return n < 0 && (n += t), n;
}
function tm(e, t, n, r) {
	let i = e.copy();
	switch (t) {
		case "era": {
			let t = e.calendar.getEras(), a = t.indexOf(e.era);
			if (a < 0) throw Error("Invalid era: " + e.era);
			a = rm(a, n, 0, t.length - 1, r?.round), i.era = t[a], Sp(i);
			break;
		}
		case "year":
			i.calendar.isInverseEra?.(i) && (n = -n), i.year = rm(e.year, n, -1e400, 9999, r?.round), i.year === -1e400 && (i.year = 1), i.calendar.balanceYearMonth && i.calendar.balanceYearMonth(i, e);
			break;
		case "month":
			i.month = rm(e.month, n, 1, e.calendar.getMonthsInYear(e), r?.round);
			break;
		case "day":
			i.day = rm(e.day, n, 1, e.calendar.getDaysInMonth(e), r?.round);
			break;
		default: throw Error("Unsupported field " + t);
	}
	return e.calendar.balanceDate && e.calendar.balanceDate(i), Sp(i), i;
}
function nm(e, t, n, r) {
	let i = e.copy();
	switch (t) {
		case "hour": {
			let t = e.hour, a = 0, o = 23;
			if (r?.hourCycle === 12) {
				let e = t >= 12;
				a = e ? 12 : 0, o = e ? 23 : 11;
			}
			i.hour = rm(t, n, a, o, r?.round);
			break;
		}
		case "minute":
			i.minute = rm(e.minute, n, 0, 59, r?.round);
			break;
		case "second":
			i.second = rm(e.second, n, 0, 59, r?.round);
			break;
		case "millisecond":
			i.millisecond = rm(e.millisecond, n, 0, 999, r?.round);
			break;
		default: throw Error("Unsupported field " + t);
	}
	return i;
}
function rm(e, t, n, r, i = !1) {
	if (i) {
		(e += Math.sign(t)) < n && (e = r);
		let i = Math.abs(t);
		(e = t > 0 ? Math.ceil(e / i) * i : Math.floor(e / i) * i) > r && (e = n);
	} else (e += t) < n ? e = r - (n - e - 1) : e > r && (e = n + (e - r - 1));
	return e;
}
function im(e, t) {
	let n;
	return n = t.years != null && t.years !== 0 || t.months != null && t.months !== 0 || t.weeks != null && t.weeks !== 0 || t.days != null && t.days !== 0 ? up(vp(mp(e), {
		years: t.years,
		months: t.months,
		weeks: t.weeks,
		days: t.days
	}), e.timeZone) : ip(e) - e.offset, n += t.milliseconds || 0, n += (t.seconds || 0) * 1e3, n += (t.minutes || 0) * 6e4, n += (t.hours || 0) * 36e5, hp(fp(n, e.timeZone), e.calendar);
}
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/string.mjs
var am = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})$/, om = /^([+-]\d{6}|\d{4})-(\d{2})-(\d{2})(?:T(\d{2}))?(?::(\d{2}))?(?::(\d{2}))?(\.\d+)?(?:(?:([+-]\d{2})(?::?(\d{2}))?)|Z)$/;
function sm(e, t, n) {
	let r = Number(e);
	if (r < t || r > n) throw RangeError(`Value out of range: ${t} <= ${r} <= ${n}`);
	return r;
}
function cm(e) {
	let t = hp(e, new nf()), n;
	return n = t.era === "BC" ? t.year === 1 ? "0000" : "-" + String(Math.abs(1 - t.year)).padStart(6, "00") : String(t.year).padStart(4, "0"), `${n}-${String(t.month).padStart(2, "0")}-${String(t.day).padStart(2, "0")}`;
}
function lm(e) {
	return `${cm(e)}T${String(e.hour).padStart(2, "0")}:${String(e.minute).padStart(2, "0")}:${String(e.second).padStart(2, "0")}${e.millisecond ? String(e.millisecond / 1e3).slice(1) : ""}`;
}
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/CalendarDate.mjs
function um(e) {
	let t = typeof e[0] == "object" ? e.shift() : new nf(), n;
	if (typeof e[0] == "string") n = e.shift();
	else {
		let e = t.getEras();
		n = e[e.length - 1];
	}
	let r = e.shift(), i = e.shift(), a = e.shift();
	return [
		t,
		n,
		r,
		i,
		a
	];
}
var dm = class e {
	constructor(...e) {
		let [t, n, r, i, a] = um(e);
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, Sp(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day) : new e(this.calendar, this.year, this.month, this.day);
	}
	add(e) {
		return vp(this, e);
	}
	subtract(e) {
		return wp(this, e);
	}
	set(e) {
		return Tp(this, e);
	}
	cycle(e, t, n) {
		return tm(this, e, t, n);
	}
	toDate(e) {
		return dp(this, e);
	}
	toString() {
		return cm(this);
	}
	compare(e) {
		return pf(this, e);
	}
}, fm = class e {
	constructor(...e) {
		let [t, n, r, i, a] = um(e);
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, this.hour = e.shift() || 0, this.minute = e.shift() || 0, this.second = e.shift() || 0, this.millisecond = e.shift() || 0, Sp(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day, this.hour, this.minute, this.second, this.millisecond) : new e(this.calendar, this.year, this.month, this.day, this.hour, this.minute, this.second, this.millisecond);
	}
	add(e) {
		return vp(this, e);
	}
	subtract(e) {
		return wp(this, e);
	}
	set(e) {
		return Tp(Ep(this, e), e);
	}
	cycle(e, t, n) {
		switch (e) {
			case "era":
			case "year":
			case "month":
			case "day": return tm(this, e, t, n);
			default: return nm(this, e, t, n);
		}
	}
	toDate(e, t) {
		return dp(this, e, t);
	}
	toString() {
		return lm(this);
	}
	compare(e) {
		let t = pf(this, e);
		return t === 0 ? function(e, t) {
			return mf(e) - mf(t);
		}(this, mp(e)) : t;
	}
}, pm = class e {
	constructor(...e) {
		let [t, n, r, i, a] = um(e), o = e.shift(), s = e.shift();
		this.calendar = t, this.era = n, this.year = r, this.month = i, this.day = a, this.timeZone = o, this.offset = s, this.hour = e.shift() || 0, this.minute = e.shift() || 0, this.second = e.shift() || 0, this.millisecond = e.shift() || 0, Sp(this);
	}
	copy() {
		return this.era ? new e(this.calendar, this.era, this.year, this.month, this.day, this.timeZone, this.offset, this.hour, this.minute, this.second, this.millisecond) : new e(this.calendar, this.year, this.month, this.day, this.timeZone, this.offset, this.hour, this.minute, this.second, this.millisecond);
	}
	add(e) {
		return im(this, e);
	}
	subtract(e) {
		return function(e, t) {
			return im(e, Cp(t));
		}(this, e);
	}
	set(e, t) {
		return function(e, t, n) {
			let r = mp(e), i = Ep(Tp(r, t), t);
			return i.compare(r) === 0 ? e : hp(fp(up(i, e.timeZone, n), e.timeZone), e.calendar);
		}(this, e, t);
	}
	cycle(e, t, n) {
		return function(e, t, n, r) {
			switch (t) {
				case "hour": {
					let t = 0, i = 23;
					if (r?.hourCycle === 12) {
						let n = e.hour >= 12;
						t = n ? 12 : 0, i = n ? 23 : 11;
					}
					let a = mp(e), o = hp(Ep(a, { hour: t }), new nf()), s = [up(o, e.timeZone, "earlier"), up(o, e.timeZone, "later")].filter((t) => fp(t, e.timeZone).day === o.day)[0], c = hp(Ep(a, { hour: i }), new nf()), l = [up(c, e.timeZone, "earlier"), up(c, e.timeZone, "later")].filter((t) => fp(t, e.timeZone).day === c.day).pop(), u = ip(e) - e.offset, d = Math.floor(u / _p), f = u % _p;
					return u = rm(d, n, Math.floor(s / _p), Math.floor(l / _p), r?.round) * _p + f, hp(fp(u, e.timeZone), e.calendar);
				}
				case "minute":
				case "second":
				case "millisecond": return nm(e, t, n, r);
				case "era":
				case "year":
				case "month":
				case "day": return hp(fp(up(tm(mp(e), t, n, r), e.timeZone), e.timeZone), e.calendar);
				default: throw Error("Unsupported field " + t);
			}
		}(this, e, t, n);
	}
	toDate() {
		return function(e) {
			let t = ip(e) - e.offset;
			return new Date(t);
		}(this);
	}
	toString() {
		var e = this;
		return `${lm(e)}${function(e) {
			let t = Math.sign(e) < 0 ? "-" : "+";
			e = Math.abs(e);
			let n = Math.floor(e / 36e5), r = Math.floor(e % 36e5 / 6e4), i = Math.floor(e % 36e5 % 6e4 / 1e3), a = `${t}${String(n).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
			return i !== 0 && (a += `:${String(i).padStart(2, "0")}`), a;
		}(e.offset)}[${e.timeZone}]`;
	}
	toAbsoluteString() {
		return this.toDate().toISOString();
	}
	compare(e) {
		return this.toDate().getTime() - gp(e, this.timeZone).toDate().getTime();
	}
}, 
// ../../node_modules/.pnpm/@internationalized+date@3.12.4/node_modules/@internationalized/date/dist/private/DateFormatter.mjs
mm = /* @__PURE__ */ new Map(), hm = class {
	constructor(e, t = {}) {
		this.formatter = _m(e, t), this.options = t;
	}
	format(e) {
		return this.formatter.format(e);
	}
	formatToParts(e) {
		return this.formatter.formatToParts(e);
	}
	formatRange(e, t) {
		if (typeof this.formatter.formatRange == "function") return this.formatter.formatRange(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		return `${this.formatter.format(e)} – ${this.formatter.format(t)}`;
	}
	formatRangeToParts(e, t) {
		if (typeof this.formatter.formatRangeToParts == "function") return this.formatter.formatRangeToParts(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		let n = this.formatter.formatToParts(e), r = this.formatter.formatToParts(t);
		return [
			...n.map((e) => ({
				...e,
				source: "startRange"
			})),
			{
				type: "literal",
				value: " – ",
				source: "shared"
			},
			...r.map((e) => ({
				...e,
				source: "endRange"
			}))
		];
	}
	resolvedOptions() {
		let e = this.formatter.resolvedOptions();
		return (ym ??= new Intl.DateTimeFormat("fr", {
			hour: "numeric",
			hour12: !1
		}).resolvedOptions().hourCycle === "h12") && (this.resolvedHourCycle ||= function(e, t) {
			if (!t.timeStyle && !t.hour) return;
			e = e.replace(/(-u-)?-nu-[a-zA-Z0-9]+/, ""), e += (e.includes("-u-") ? "" : "-u") + "-nu-latn";
			let n = _m(e, {
				...t,
				timeZone: void 0
			}), r = parseInt(n.formatToParts(/* @__PURE__ */ new Date(2020, 2, 3, 0)).find((e) => e.type === "hour").value, 10), i = parseInt(n.formatToParts(/* @__PURE__ */ new Date(2020, 2, 3, 23)).find((e) => e.type === "hour").value, 10);
			if (r === 0 && i === 23) return "h23";
			if (r === 24 && i === 23) return "h24";
			if (r === 0 && i === 11) return "h11";
			if (r === 12 && i === 11) return "h12";
			throw Error("Unexpected hour cycle result");
		}(e.locale, this.options), e.hourCycle = this.resolvedHourCycle, e.hour12 = this.resolvedHourCycle === "h11" || this.resolvedHourCycle === "h12"), e.calendar === "ethiopic-amete-alem" && (e.calendar = "ethioaa"), e;
	}
}, gm = {
	true: { ja: "h11" },
	false: {}
};
function _m(e, t = {}) {
	if (typeof t.hour12 == "boolean" && (vm ??= new Intl.DateTimeFormat("en-US", {
		hour: "numeric",
		hour12: !1
	}).format(/* @__PURE__ */ new Date(2020, 2, 3, 0)) === "24")) {
		t = { ...t };
		let n = gm[String(t.hour12)][e.split("-")[0]], r = t.hour12 ? "h12" : "h23";
		t.hourCycle = n ?? r, delete t.hour12;
	}
	let n = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
	if (mm.has(n)) return mm.get(n);
	let r = new Intl.DateTimeFormat(e, t);
	return mm.set(n, r), r;
}
var vm = null, ym = null, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/use-combobox.svelte.js
bm = (e) => {
	let t = or(), n = gr(), r = ft(), i = K(() => {
		let i = ri(e), a = ri(i.collection);
		return {
			ids: {
				label: r?.()?.ids.label,
				input: r?.()?.ids.control
			},
			disabled: r?.()?.disabled,
			readOnly: r?.()?.readOnly,
			required: r?.()?.required,
			invalid: r?.()?.invalid,
			dir: n().dir,
			getRootNode: t().getRootNode,
			...i,
			collection: a
		};
	}), a = fr(rd, () => B(i)), o = K(() => function(e, t) {
		let { context: n, prop: r, state: i, send: a, scope: o, computed: s } = e, c = nr(bu, r("translations")), l = r("collection"), u = !!r("disabled"), d = s("isInteractive"), f = !!r("invalid"), p = !!r("required"), m = !!r("readOnly"), h = i.hasTag("open"), g = i.hasTag("focused"), _ = r("composite"), v = n.get("highlightedValue"), y = n.get("currentPlacement"), b = y ? Te(y) : void 0, x = tt({
			...r("positioning"),
			placement: y
		});
		function S(e) {
			let t = l.getItemDisabled(e.item), r = l.getItemValue(e.item);
			return Tn(r, () => `[zag-js] No value found for item ${JSON.stringify(e.item)}`), {
				value: r,
				disabled: !!(u || t),
				highlighted: v === r,
				selected: n.get("value").includes(r)
			};
		}
		return {
			focused: g,
			open: h,
			inputValue: n.get("inputValue"),
			highlightedValue: v,
			highlightedItem: n.get("highlightedItem"),
			value: n.get("value"),
			valueAsString: s("valueAsString"),
			hasSelectedItems: s("hasSelectedItems"),
			selectedItems: s("selectedItems"),
			collection: r("collection"),
			multiple: !!r("multiple"),
			disabled: !!u,
			syncSelectedItems() {
				a({ type: "SELECTED_ITEMS.SYNC" });
			},
			reposition(e = {}) {
				a({
					type: "POSITIONING.SET",
					options: e
				});
			},
			setHighlightValue(e) {
				a({
					type: "HIGHLIGHTED_VALUE.SET",
					value: e
				});
			},
			clearHighlightValue() {
				a({ type: "HIGHLIGHTED_VALUE.CLEAR" });
			},
			selectValue(e) {
				a({
					type: "ITEM.SELECT",
					value: e
				});
			},
			setValue(e) {
				a({
					type: "VALUE.SET",
					value: e
				});
			},
			setInputValue(e, t = "script") {
				a({
					type: "INPUT_VALUE.SET",
					value: e,
					src: t
				});
			},
			clearValue(e) {
				a(e == null ? { type: "VALUE.CLEAR" } : {
					type: "ITEM.CLEAR",
					value: e
				});
			},
			focus() {
				pu(o)?.focus();
			},
			setOpen(e, t = "script") {
				i.hasTag("open") !== e && a({
					type: e ? "OPEN" : "CLOSE",
					src: t
				});
			},
			getRootProps() {
				return t.element({
					...sl.root.attrs,
					dir: r("dir"),
					id: ((e) => e.ids?.root ?? `combobox:${e.id}`)(o),
					"data-invalid": Z(f),
					"data-readonly": Z(m)
				});
			},
			getLabelProps() {
				return t.label({
					...sl.label.attrs,
					dir: r("dir"),
					htmlFor: au(o),
					id: ru(o),
					"data-readonly": Z(m),
					"data-disabled": Z(u),
					"data-invalid": Z(f),
					"data-required": Z(p),
					"data-focus": Z(g),
					onClick(e) {
						_ || (e.preventDefault(), gu(o)?.focus({ preventScroll: !0 }));
					}
				});
			},
			getControlProps() {
				return t.element({
					...sl.control.attrs,
					dir: r("dir"),
					id: iu(o),
					"data-state": h ? "open" : "closed",
					"data-focus": Z(g),
					"data-disabled": Z(u),
					"data-invalid": Z(f)
				});
			},
			getPositionerProps() {
				return t.element({
					...sl.positioner.attrs,
					dir: r("dir"),
					id: su(o),
					style: x.floating
				});
			},
			getInputProps() {
				return t.input({
					...sl.input.attrs,
					dir: r("dir"),
					"aria-invalid": un(f),
					"data-invalid": Z(f),
					"data-autofocus": Z(r("autoFocus")),
					name: r("name"),
					form: r("form"),
					disabled: u,
					required: r("required"),
					autoComplete: "off",
					autoCorrect: "off",
					autoCapitalize: "none",
					spellCheck: "false",
					readOnly: m,
					placeholder: r("placeholder"),
					id: au(o),
					type: "text",
					role: "combobox",
					defaultValue: n.get("inputValue"),
					"aria-autocomplete": s("autoComplete") ? "both" : "list",
					"aria-controls": ou(o),
					"aria-expanded": h,
					"data-state": h ? "open" : "closed",
					"aria-activedescendant": v ? du(o, v) : void 0,
					onClick(e) {
						e.defaultPrevented || r("openOnClick") && d && a({
							type: "INPUT.CLICK",
							src: "input-click"
						});
					},
					onFocus() {
						u || a({ type: "INPUT.FOCUS" });
					},
					onBlur() {
						u || a({ type: "INPUT.BLUR" });
					},
					onChange(e) {
						a({
							type: "INPUT.CHANGE",
							value: e.currentTarget.value,
							src: "input-change"
						});
					},
					onKeyDown(e) {
						if (e.defaultPrevented || !d || e.ctrlKey || e.shiftKey || pn(e)) return;
						let t = r("openOnKeyPress"), n = e.ctrlKey || e.metaKey || e.shiftKey;
						(0, {
							ArrowDown(e) {
								(t || h) && (a({
									type: e.altKey ? "OPEN" : "INPUT.ARROW_DOWN",
									keypress: !0,
									src: "arrow-key"
								}), e.preventDefault());
							},
							ArrowUp() {
								(t || h) && (a({
									type: e.altKey ? "CLOSE" : "INPUT.ARROW_UP",
									keypress: !0,
									src: "arrow-key"
								}), e.preventDefault());
							},
							Home(e) {
								n || (a({
									type: "INPUT.HOME",
									keypress: !0
								}), h && e.preventDefault());
							},
							End(e) {
								n || (a({
									type: "INPUT.END",
									keypress: !0
								}), h && e.preventDefault());
							},
							Enter(e) {
								a({
									type: "INPUT.ENTER",
									keypress: !0,
									src: "item-select"
								});
								let t = v != null, n = r("alwaysSubmitOnEnter"), i = s("isCustomValue") && !r("allowCustomValue");
								if (h && !n && (t || i) && e.preventDefault(), v == null) return;
								let c = _u(o, v);
								_n(c) && r("navigate")?.({
									value: v,
									node: c,
									href: c.href
								});
							},
							Escape() {
								a({
									type: "INPUT.ESCAPE",
									keypress: !0,
									src: "escape-key"
								}), e.preventDefault();
							}
						}[bn(e, { dir: r("dir") })])?.(e);
					}
				});
			},
			getTriggerProps(e = {}) {
				return t.button({
					...sl.trigger.attrs,
					dir: r("dir"),
					id: cu(o),
					"aria-haspopup": _ ? "listbox" : "dialog",
					type: "button",
					tabIndex: e.focusable ? void 0 : -1,
					"aria-label": c.triggerLabel,
					"aria-expanded": h,
					"data-state": h ? "open" : "closed",
					"aria-controls": h ? ou(o) : void 0,
					disabled: u,
					"data-invalid": Z(f),
					"data-focusable": Z(e.focusable),
					"data-readonly": Z(m),
					"data-disabled": Z(u),
					onFocus() {
						e.focusable && a({
							type: "INPUT.FOCUS",
							src: "trigger"
						});
					},
					onClick(e) {
						e.defaultPrevented || d && hn(e) && a({
							type: "TRIGGER.CLICK",
							src: "trigger-click"
						});
					},
					onPointerDown(e) {
						d && e.pointerType !== "touch" && hn(e) && (e.preventDefault(), queueMicrotask(() => {
							vu(o);
						}));
					},
					onKeyDown(e) {
						if (e.defaultPrevented || _) return;
						let t = {
							ArrowDown() {
								a({
									type: "INPUT.ARROW_DOWN",
									src: "arrow-key"
								});
							},
							ArrowUp() {
								a({
									type: "INPUT.ARROW_UP",
									src: "arrow-key"
								});
							}
						}[bn(e, { dir: r("dir") })];
						t && (t(e), e.preventDefault());
					}
				});
			},
			getContentProps() {
				return t.element({
					...sl.content.attrs,
					dir: r("dir"),
					id: ou(o),
					role: _ ? "listbox" : "dialog",
					tabIndex: -1,
					hidden: !h,
					"data-state": h ? "open" : "closed",
					"data-placement": y,
					"data-side": b,
					"aria-labelledby": ru(o),
					"aria-multiselectable": r("multiple") && _ ? !0 : void 0,
					"data-empty": Z(l.size === 0),
					onPointerDown(e) {
						hn(e) && e.preventDefault();
					}
				});
			},
			getListProps() {
				return t.element({
					...sl.list.attrs,
					role: _ ? void 0 : "listbox",
					"data-empty": Z(l.size === 0),
					"aria-labelledby": ru(o),
					"aria-multiselectable": r("multiple") && !_ ? !0 : void 0
				});
			},
			getClearTriggerProps() {
				return t.button({
					...sl.clearTrigger.attrs,
					dir: r("dir"),
					id: lu(o),
					type: "button",
					tabIndex: -1,
					disabled: u,
					"data-invalid": Z(f),
					"aria-label": c.clearTriggerLabel,
					"aria-controls": au(o),
					hidden: !n.get("value").length,
					onPointerDown(e) {
						hn(e) && e.preventDefault();
					},
					onClick(e) {
						e.defaultPrevented || d && a({
							type: "VALUE.CLEAR",
							src: "clear-trigger"
						});
					}
				});
			},
			getItemState: S,
			getItemProps(e) {
				let n = S(e), i = n.value;
				return t.element({
					...sl.item.attrs,
					dir: r("dir"),
					id: du(o, i),
					role: "option",
					tabIndex: -1,
					"data-highlighted": Z(n.highlighted),
					"data-state": n.selected ? "checked" : "unchecked",
					"aria-selected": un(n.selected),
					"aria-disabled": un(n.disabled),
					"data-disabled": Z(n.disabled),
					"data-value": n.value,
					onPointerMove() {
						n.disabled || El() === "pointer" && (n.highlighted || a({
							type: "ITEM.POINTER_MOVE",
							value: i
						}));
					},
					onPointerLeave() {
						e.persistFocus || n.disabled || El() === "pointer" && a({
							type: "ITEM.POINTER_LEAVE",
							value: i
						});
					},
					onClick(e) {
						ii(e) || bt(e) || vt(e) || n.disabled || a({
							type: "ITEM.CLICK",
							src: "item-select",
							value: i
						});
					}
				});
			},
			getItemTextProps(e) {
				let n = S(e);
				return t.element({
					...sl.itemText.attrs,
					dir: r("dir"),
					"data-state": n.selected ? "checked" : "unchecked",
					"data-disabled": Z(n.disabled),
					"data-highlighted": Z(n.highlighted)
				});
			},
			getItemIndicatorProps(e) {
				let n = S(e);
				return t.element({
					"aria-hidden": !0,
					...sl.itemIndicator.attrs,
					dir: r("dir"),
					"data-state": n.selected ? "checked" : "unchecked",
					hidden: !n.selected
				});
			},
			getItemGroupProps(e) {
				let { id: n } = e;
				return t.element({
					...sl.itemGroup.attrs,
					dir: r("dir"),
					id: ((e, t) => e.ids?.itemGroup?.(t) ?? `combobox:${e.id}:optgroup:${t}`)(o, n),
					"aria-labelledby": uu(o, n),
					"data-empty": Z(l.size === 0),
					role: "group"
				});
			},
			getItemGroupLabelProps(e) {
				let { htmlFor: n } = e;
				return t.element({
					...sl.itemGroupLabel.attrs,
					dir: r("dir"),
					id: uu(o, n),
					role: "presentation"
				});
			}
		};
	}(a, En));
	return () => B(o);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/combobox/combobox-root.svelte
xm = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"open",
	"value",
	"inputValue"
]);
function Sm(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "open", 15), s = O(t, "value", 15), c = O(t, "inputValue", 15), l = W(t, xm), u = K(() => da(l)), d = K(() => o(B(u), 2)), f = K(() => B(d)[0]), p = K(() => B(d)[1]), m = K(() => _r()(B(p), /* @__PURE__ */ "allowCustomValue.alwaysSubmitOnEnter.autoFocus.closeOnSelect.collection.composite.defaultHighlightedValue.defaultInputValue.defaultOpen.defaultValue.disabled.disableLayer.form.highlightedValue.id.ids.inputBehavior.inputValue.invalid.loopFocus.multiple.name.navigate.onFocusOutside.onHighlightChange.onInputValueChange.onInteractOutside.onOpenChange.onPointerDownOutside.onSelect.onValueChange.open.openOnChange.openOnClick.openOnKeyPress.placeholder.positioning.readOnly.required.scrollToIndexFn.selectionBehavior.translations.value".split("."))), h = K(() => o(B(m), 2)), _ = K(() => B(h)[0]), v = K(() => B(h)[1]), y = K(() => ({
		...B(_),
		id: B(_).id ?? n,
		open: a(),
		value: s(),
		inputValue: c(),
		onOpenChange(e) {
			B(_).onOpenChange?.(e), a() !== void 0 && a(e.open);
		},
		onValueChange(e) {
			B(_).onValueChange?.(e), s() !== void 0 && s(e.value);
		},
		onInputValueChange(e) {
			B(_).onInputValueChange?.(e), c() !== void 0 && c(e.inputValue);
		}
	})), b = bm(() => B(y)), x = _a(() => ({
		present: b().open,
		...B(f)
	})), S = K(() => Q(b().getRootProps(), B(v)));
	return nl(b), ya(x), X(e, J({ as: "div" }, () => B(S), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get open() {
			return a();
		},
		set open(e) {
			a(e), i();
		},
		get value() {
			return s();
		},
		set value(e) {
			s(e), i();
		},
		get inputValue() {
			return c();
		},
		set inputValue(e) {
			c(e), i();
		}
	});
}
r(Sm, {
	ref: {},
	open: {},
	value: {},
	inputValue: {}
}, [], [], { mode: "open" });
// src/kit/ComboboxStyles.svelte
var Cm = {
	hash: "svelte-n2y5i3",
	code: "[data-scope='combobox'] [part='chip'] .af-avatar {width:16px;height:16px;margin-left:-4px;font-size:8px;line-height:1;}[data-scope='combobox'] [part='chip'] button {display:inline-grid;flex:none;place-items:center;width:16px;height:16px;margin-right:-4px;padding:0;border:0;border-radius:calc(infinity * 1px);background:transparent;color:inherit;outline:none;cursor:pointer;}\n  @media (hover: hover) {[data-scope='combobox'] [part='chip'] button:hover:not(:disabled) {background-color:color-mix(in oklab, currentColor 10%, transparent);} }[data-scope='combobox'] [part='chip'] button:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[data-scope='combobox'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='combobox'][hidden] {display:none !important;}[data-scope='combobox'][data-part='control'] {display:flex;flex-wrap:wrap;align-items:center;gap:4px;box-sizing:border-box;width:100%;min-width:14em;min-height:36px;padding:4px 12px;border:1px solid var(--k-input);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 30%, transparent) calc(var(--k-dark, 0) * 100%), transparent);box-shadow:0 1px 2px 0 rgb(0 0 0 / 0.05);font-size:16px;line-height:24px;transition:color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}\n  @media (min-width: 48rem) {[data-scope='combobox'][data-part='control'] {font-size:14px;line-height:20px;} }[data-scope='combobox'][data-part='control']:has(input:focus-visible) {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='combobox'][data-part='control'][data-disabled] {opacity:0.5;cursor:not-allowed;}[data-scope='combobox'][data-part='input'] {flex:1;min-width:6em;padding:0;border:0;outline:none;background:transparent;color:inherit;font:inherit;}[data-scope='combobox'][data-part='input']::placeholder {color:var(--k-muted);opacity:1;}[data-scope='combobox'][data-part='content'] {display:flex;flex-direction:column;width:var(--reference-width, auto);max-height:300px;padding:4px;}[data-scope='combobox'][data-part='item'] {position:relative;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 8px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 4px));outline:none;font-size:14px;line-height:20px;cursor:default;-webkit-user-select:none;user-select:none;}[data-scope='combobox'][data-part='item'][data-highlighted] {background-color:var(--k-accent);color:var(--k-accent-fg);}[data-scope='combobox'][data-part='item'][data-state='checked'] {font-weight:600;}[data-scope='combobox'][data-part='item'] .lines {display:flex;flex-direction:column;min-width:0;}[data-scope='combobox'][data-part='item'] .detail {color:var(--k-muted);font-size:12px;line-height:16px;}[data-scope='combobox'][data-part='empty'] {padding:24px 0;font-size:14px;line-height:20px;text-align:center;}[data-scope='combobox'] [part='loading'] {padding:6px 12px;color:var(--k-muted);font-size:14px;line-height:20px;}[data-scope='combobox'] [part='load-more'] {display:flex;box-sizing:border-box;gap:8px;width:100%;margin:0;padding:6px 12px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 4px));background:transparent;color:inherit;font:inherit;font-size:14px;line-height:20px;text-align:start;outline:none;cursor:pointer;}[data-scope='combobox'].people [part='loading'], [data-scope='combobox'].people [part='load-more'] {padding-left:8px;padding-right:8px;}\n  @media (hover: hover) {[data-scope='combobox'] [part='load-more']:hover {background-color:var(--k-accent);color:var(--k-accent-fg);} }[data-scope='combobox'] [part='load-more']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}\n  @media (prefers-reduced-motion: reduce) {[data-scope='combobox'][data-part='control'] {transition:none;} }\n  @media (forced-colors: active) {[data-scope='combobox'][data-part='control']:has(input:focus-visible), [data-scope='combobox'] [part='chip'] button:focus-visible,\n    [data-scope='combobox'] [part='load-more']:focus-visible {outline:2px solid;outline-offset:2px;}[data-scope='combobox'][data-part='item'][data-highlighted] {forced-color-adjust:none;background-color:Highlight;color:HighlightText;}\n  }"
};
function wm(e) {
	l(e, Cm);
}
// src/kit/Direction.svelte
function Tm(e, t) {
	I(t, !0);
	let n = O(t, "dir", 7), r = O(t, "children", 7);
	var a = {
		get dir() {
			return n();
		},
		set dir(e) {
			n(e), i();
		},
		get children() {
			return r();
		},
		set children(e) {
			r(e), i();
		}
	};
	{
		let t = K(() => n() === "rtl" ? "ar" : "en-US");
		Sd(e, {
			get locale() {
				return B(t);
			},
			children: (e, t) => {
				var n = D(), i = R(n);
				u(i, r), T(e, n);
			},
			$$slots: { default: !0 }
		});
	}
	return g(a);
}
r(wm, {}, [], [], { mode: "open" }), r(Tm, {
	dir: {},
	children: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/reactivity/set.js
var Em = [
	"forEach",
	"isDisjointFrom",
	"isSubsetOf",
	"isSupersetOf"
], eh = [
	"difference",
	"intersection",
	"symmetricDifference",
	"union"
], th = !1, nh = class e extends Set {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ q(0);
	#n = /* @__PURE__ */ q(0);
	#r = L || -1;
	constructor(e) {
		if (super(), e) {
			for (var t of e) super.add(t);
			this.#n.v = super.size;
		}
		th || this.#a();
	}
	#i(e) {
		return L === this.#r ? /* @__PURE__ */ q(e) : A(e);
	}
	#a() {
		th = !0;
		var t = e.prototype, n = Set.prototype;
		for (let e of Em) t[e] = function(...t) {
			return B(this.#t), n[e].apply(this, t);
		};
		for (let r of eh) t[r] = function(...t) {
			B(this.#t);
			var i = n[r].apply(this, t);
			return new e(i);
		};
	}
	has(e) {
		var t = super.has(e), n = this.#e, r = n.get(e);
		if (r === void 0) {
			if (!t) return B(this.#t), !1;
			r = this.#i(!0), n.set(e, r);
		}
		return B(r), t;
	}
	add(e) {
		return super.has(e) || (super.add(e), Y(this.#n, super.size), G(this.#t)), this;
	}
	delete(e) {
		var t = super.delete(e), n = this.#e, r = n.get(e);
		return r !== void 0 && (n.delete(e), Y(r, !1)), t && (Y(this.#n, super.size), G(this.#t)), t;
	}
	clear() {
		if (super.size !== 0) {
			super.clear();
			var e = this.#e;
			for (var t of e.values()) Y(t, !1);
			e.clear(), Y(this.#n, 0), G(this.#t);
		}
	}
	keys() {
		return this.values();
	}
	values() {
		return B(this.#t), super.values();
	}
	entries() {
		return B(this.#t), super.entries();
	}
	[Symbol.iterator]() {
		return this.keys();
	}
	get size() {
		return B(this.#n);
	}
}, 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/reactivity/map.js
rh = class extends Map {
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ q(0);
	#n = /* @__PURE__ */ q(0);
	#r = L || -1;
	constructor(e) {
		if (super(), e) {
			for (var [t, n] of e) super.set(t, n);
			this.#n.v = super.size;
		}
	}
	#i(e) {
		return L === this.#r ? /* @__PURE__ */ q(e) : A(e);
	}
	has(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else return B(this.#t), !1;
		}
		return B(n), !0;
	}
	forEach(e, t) {
		this.#a(), super.forEach(e, t);
	}
	get(e) {
		var t = this.#e, n = t.get(e);
		if (n === void 0) {
			if (super.has(e)) n = this.#i(0), t.set(e, n);
			else {
				B(this.#t);
				return;
			}
		}
		return B(n), super.get(e);
	}
	getOrInsert(e, t) {
		return super.has(e) || this.set(e, t), this.get(e);
	}
	getOrInsertComputed(e, t) {
		return super.has(e) || this.set(e, t(e)), this.get(e);
	}
	set(e, t) {
		var n = this.#e, r = n.get(e), i = super.get(e), a = super.set(e, t), o = this.#t;
		if (r === void 0) r = this.#i(0), n.set(e, r), Y(this.#n, super.size), G(o);
		else if (i !== t) {
			G(r);
			var s = o.reactions === null ? null : new Set(o.reactions);
			s !== null && r.reactions?.every((e) => s.has(e)) || G(o);
		}
		return a;
	}
	delete(e) {
		var t = this.#e, n = t.get(e), r = super.delete(e);
		return n !== void 0 && (t.delete(e), Y(n, -1)), r && (Y(this.#n, super.size), G(this.#t)), r;
	}
	clear() {
		if (super.size !== 0) {
			super.clear();
			var e = this.#e;
			Y(this.#n, 0);
			for (var t of e.values()) Y(t, -1);
			G(this.#t), e.clear();
		}
	}
	#a() {
		B(this.#t);
		var e = this.#e;
		if (this.#n.v !== e.size) {
			for (var t of super.keys()) if (!e.has(t)) {
				var n = this.#i(0);
				e.set(t, n);
			}
		}
		for ([, n] of this.#e) B(n);
	}
	keys() {
		return B(this.#t), super.keys();
	}
	values() {
		return this.#a(), super.values();
	}
	entries() {
		return this.#a(), super.entries();
	}
	[Symbol.iterator]() {
		return this.entries();
	}
	get size() {
		return B(this.#n), super.size;
	}
};
function ih(e) {
	try {
		return Promise.resolve(e());
	} catch (e) {
		return Promise.reject(e);
	}
}
function ah(e) {
	let t = q(null), n = q([]), r = q(null), i = "", a = q(!1), o = q(!1), s = q(!1), c = new rh(), l = new nh(), u = /* @__PURE__ */ new Set(), d = null, f = /* @__PURE__ */ new Set(), p;
	function m() {
		clearTimeout(p), Y(o, !1), d?.abort(), d = null, Y(a, !1);
	}
	function h(l, u) {
		let f = B(t);
		if (!f) return;
		l === null && (clearTimeout(p), Y(o, !1)), d?.abort();
		let m = new AbortController();
		d = m, Y(a, !0), ih(() => f({
			q: u,
			cursor: l,
			signal: m.signal
		})).then((t) => {
			if (m.signal.aborted) return;
			let a = t?.items ?? [];
			for (let t of a) c.set(e(t), t);
			let o = new Set(l === null ? [] : B(n).map(e)), s = a.filter((t) => !o.has(e(t)) && !!o.add(e(t)));
			Y(n, l === null ? s : [...B(n), ...s]), i = u, Y(r, t?.next ?? null, !0);
		}, () => {}).finally(() => {
			d === m && (d = null, Y(a, !1), l === null && Y(s, !0));
		});
	}
	function g() {
		for (let e of f) e.abort();
		f.clear();
	}
	return {
		get items() {
			return B(n);
		},
		get next() {
			return B(r);
		},
		get busy() {
			return B(o) || B(a);
		},
		get listed() {
			return B(s);
		},
		named: c,
		unnamed: l,
		pending(e) {
			return B(o) || B(a) || !!B(t)?.resolve && !l.has(e);
		},
		answered(e) {
			return l.has(e) || !B(t)?.resolve && B(s);
		},
		search(e) {
			B(t) && (clearTimeout(p), Y(o, !0), p = setTimeout(() => h(null, e), 250));
		},
		now(e) {
			h(null, e);
		},
		more() {
			B(r) === null || B(o) || B(a) || h(B(r), i);
		},
		resolve(n) {
			let r = B(t);
			if (!r?.resolve) return;
			let i = [...new Set(n)].filter((e) => !c.has(e) && !u.has(e));
			if (i.length === 0) return;
			for (let e of i) u.add(e);
			let a = new AbortController();
			f.add(a), ih(() => r.resolve(i, a.signal)).then((t) => {
				if (!a.signal.aborted) for (let n of t ?? []) c.set(e(n), n);
			}, () => {}).finally(() => {
				if (f.delete(a), !a.signal.aborted) for (let e of i) c.has(e) || l.add(e);
			});
		},
		stop: m,
		reset(e) {
			e !== B(t) && (Y(t, e), m(), g(), u = /* @__PURE__ */ new Set(), l.clear(), Y(n, []), Y(r, null), i = "", Y(s, !1));
		},
		destroy() {
			m(), g();
		}
	};
}
function oh(e, t, n, r) {
	let i;
	j(() => {
		let n = t() ?? null;
		ne(() => {
			n !== i && (i = n, e.reset(n), n && r());
		});
	}), j(() => {
		let r = t(), i = n();
		r?.resolve && ne(() => e.resolve(i));
	}), j(() => () => e.destroy());
}
// src/kit/Combobox.svelte
var sh = (e, t = v, n = v) => {
	var r = D(), i = R(r);
	b(i, () => _d, (e, r) => {
		r(e, J({
			get item() {
				return t();
			},
			part: "option"
		}, n, {
			children: (e, n) => {
				var r = lh(), i = V(r), a = P(i, !0), o = N(i, 2), s = (e) => {
					var n = ch(), r = P(n, !0);
					U(() => E(r, t().description)), T(e, n);
				};
				w(o, (e) => {
					t().description && e(s);
				}), p(r), U(() => E(a, t().label)), T(e, r);
			},
			$$slots: { default: !0 }
		}));
	}), T(e, r);
}, ch = n("<span class=\"detail\"> </span>"), lh = n("<span class=\"lines\"><span> </span> <!></span>"), uh = n("<span id=\"af-described\" hidden=\"\"> </span>"), dh = n("<span class=\"af-chip secondary\" part=\"chip\"><span> </span> <button type=\"button\" part=\"remove\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></span>"), fh = n("<button type=\"button\" part=\"clear\" class=\"af-button ghost icon xs\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button>"), ph = n("<!> <!> <!>", 1), mh = n("<af-tooltip><!></af-tooltip>", 2), hh = n("<div part=\"loading\"> </div>"), gh = n("<button type=\"button\" part=\"load-more\"> </button>"), _h = n("<!> <!>", 1), vh = n("<div class=\"af-kit\"><!> <!></div>"), yh = {
	hash: "svelte-52f5fd",
	code: ":host {display:inline-block;max-width:100%;vertical-align:middle;}af-tooltip.svelte-52f5fd {display:block;}[data-scope='combobox'][data-part='item'][part='option'] {padding:6px 12px;}[data-scope='combobox'][data-part='item'][part='option'][data-disabled] {opacity:0.5;}"
};
function bh(e, t) {
	I(t, !0), l(e, yh);
	let n = O(t, "options", 23, () => []), r = O(t, "source", 7, null), o = O(t, "value", 7, null), s = O(t, "multiple", 7, !1), c = O(t, "placeholder", 7, null), u = O(t, "label", 7, null), d = O(t, "loading", 7, !1), m = O(t, "disabled", 7, !1), h = O(t, "locale", 7, null), _ = O(t, "strings", 7, null), v = O(t, "name", 7, null), y = O(t, "required", 7, !1), S = O(t, "readonly", 7, !1), ee = O(t, "description", 7, null), k = O(t, "error", 7, null), te = O(t, "invalid", 7, !1), A = t.$$host, ne = _e(A), M = K(() => sr(h(), _() ?? void 0)), re = K(() => function(e) {
		let t = /* @__PURE__ */ new Set();
		return e.filter((e) => !t.has(e.value) && !!t.add(e.value));
	}(n() ?? [])), ie = K(() => new Map(B(re).map((e) => [e.value, e]))), F = K(() => [...new Set(Array.isArray(o()) ? o() : o() ? [o()] : [])]), L = q(null), z = q(!1), H = ah((e) => e.value);
	oh(H, () => r(), () => B(F), () => {
		B(z) && H.now(B(L) ?? "");
	});
	let oe = (e) => r() ? H.named.get(e) : B(ie).get(e), ce = K(() => B(F).filter((e) => !oe(e)));
	function le(e) {
		let t = oe(e);
		return t ? t.label : d() || r() && H.pending(e) ? "…" : (r() ? H.answered(e) : B(re).length > 0) ? B(ce).length > 1 ? `${B(M).unknownOption} ${B(ce).indexOf(e) + 1}` : B(M).unknownOption : "";
	}
	let W = K(() => B(L) ?? (s() || !B(F)[0] ? "" : le(B(F)[0]))), G = K(() => r() ? H.items : B(re).filter((e) => bo(e.label, B(L) ?? "") || bo(e.description, B(L) ?? ""))), de = K(() => dc({
		items: B(G),
		itemToValue: (e) => e.value,
		itemToString: (e) => e.label,
		isItemDisabled: (e) => !!e.disabled
	})), J = K(() => !!d() || H.busy), fe = q(null);
	j(() => me(B(fe), B(z), A));
	let ge = (e) => he(A, "change", { value: s() ? e : e[0] ?? null }), ve = q(!1), ye = K(() => !!m() || B(ve)), be = K(() => B(ye) || !!S()), Se = K(() => [ee(), k()].filter(Boolean).join(" ")), Ce = q(null);
	j(() => {
		B(Ce) && pe(A, B(Ce));
	});
	let we = -1e400, Te = -1e400;
	j(() => {
		let e = !!y() && B(F).length === 0;
		br(A, {
			name: v(),
			value: s() ? B(F) : B(F)[0] ?? null,
			validity: e ? { valueMissing: !0 } : {},
			message: e ? rt(B(M), "valueMissing") : "",
			anchor: B(Ce)
		});
	}), dt(A, {
		reset() {
			let e = A.getAttribute("value"), t = e ? [e] : [];
			(t.length !== B(F).length || t.some((e, t) => e !== B(F)[t])) && ge(t);
		},
		disabled(e) {
			Y(ve, e, !0);
		}
	});
	function Ee(e) {
		let t = e.target;
		t === B(Ce) || t.closest("button") || (e.preventDefault(), B(Ce)?.focus());
	}
	let et = (e) => e ? { "aria-description": e } : {};
	var tt = {
		get options() {
			return n();
		},
		set options(e = []) {
			n(e), i();
		},
		get source() {
			return r();
		},
		set source(e = null) {
			r(e), i();
		},
		get value() {
			return o();
		},
		set value(e = null) {
			o(e), i();
		},
		get multiple() {
			return s();
		},
		set multiple(e = !1) {
			s(e), i();
		},
		get placeholder() {
			return c();
		},
		set placeholder(e = null) {
			c(e), i();
		},
		get label() {
			return u();
		},
		set label(e = null) {
			u(e), i();
		},
		get loading() {
			return d();
		},
		set loading(e = !1) {
			d(e), i();
		},
		get disabled() {
			return m();
		},
		set disabled(e = !1) {
			m(e), i();
		},
		get locale() {
			return h();
		},
		set locale(e = null) {
			h(e), i();
		},
		get strings() {
			return _();
		},
		set strings(e = null) {
			_(e), i();
		},
		get name() {
			return v();
		},
		set name(e = null) {
			v(e), i();
		},
		get required() {
			return y();
		},
		set required(e = !1) {
			y(e), i();
		},
		get readonly() {
			return S();
		},
		set readonly(e = !1) {
			S(e), i();
		},
		get description() {
			return ee();
		},
		set description(e = null) {
			ee(e), i();
		},
		get error() {
			return k();
		},
		set error(e = null) {
			k(e), i();
		},
		get invalid() {
			return te();
		},
		set invalid(e = !1) {
			te(e), i();
		}
	}, nt = ph(), at = R(nt);
	vr(at, {});
	var st = N(at, 2);
	wm(st, {});
	var ct = N(st, 2);
	return Sr(ct, {
		value: () => A.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return ne;
				},
				children: (e, t) => {
					var n = vh(), i = V(n), o = (e) => {
						var t = uh(), n = P(t, !0);
						U(() => E(n, B(Se))), T(e, t);
					};
					w(i, (e) => {
						B(Se) && e(o);
					});
					var l = N(i, 2), d = () => B(F), m = () => B(W);
					{
						let e = K(() => !!s()), t = K(() => !!S()), n = K(() => !!te()), i = K(() => r() ? "none" : "autohighlight");
						b(l, () => Sm, (o, l) => {
							l(o, {
								get collection() {
									return B(de);
								},
								get multiple() {
									return B(e);
								},
								get disabled() {
									return B(ye);
								},
								get readOnly() {
									return B(t);
								},
								get invalid() {
									return B(n);
								},
								get inputBehavior() {
									return B(i);
								},
								selectionBehavior: "preserve",
								positioning: {
									strategy: "fixed",
									placement: "bottom-start"
								},
								onInteractOutside: (e) => {
									let t = e.detail.originalEvent.timeStamp;
									B(Ce) && xe() === B(Ce) && we >= t && Te >= we && e.preventDefault();
								},
								get scrollToIndexFn() {
									return mi;
								},
								get value() {
									return d();
								},
								set value(e) {},
								get inputValue() {
									return m();
								},
								set inputValue(e) {},
								onValueChange: (e) => {
									B(L) !== null && r() && B(z) && H.search(""), Y(L, null), ge(e.value);
								},
								onInputValueChange: (e) => {
									e.reason === "input-change" && (Y(L, e.inputValue, !0), he(A, "search", { query: e.inputValue }), r() && H.search(e.inputValue));
								},
								onOpenChange: (e) => {
									e.open ? r() && e.reason !== "input-change" && H.now(B(L) ?? "") : (Y(L, null), H.stop());
								},
								get open() {
									return B(z);
								},
								set open(e) {
									Y(z, e, !0);
								},
								children: (e, t) => {
									var n = _h(), i = R(n);
									b(i, () => ld, (e, t) => {
										t(e, {
											part: "control",
											onmousedown: Ee,
											children: (e, t) => {
												var n = ph(), r = R(n), i = (e) => {
													var t = D(), n = R(t);
													C(n, 16, () => B(F), (e) => e, (e, t) => {
														let n = K(() => le(t));
														var r = dh(), i = V(r), a = P(i, !0), o = N(i, 2);
														p(r), U(() => {
															E(a, B(n)), x(o, "aria-label", `${B(M).remove ?? ""}: ${B(n) ?? ""}`), o.disabled = B(be);
														}), se("click", o, () => ge(B(F).filter((e) => e !== t))), T(e, r);
													}), T(e, t);
												};
												w(r, (e) => {
													s() && e(i);
												});
												var a = N(r, 2);
												{
													let e = K(() => c() ?? ""), t = K(() => u() || void 0), n = K(() => B(Se) ? "af-described" : void 0), r = K(() => y() ? "true" : void 0);
													b(a, () => dd, (i, a) => {
														a(i, {
															onfocusout: (e) => we = e.timeStamp,
															onfocusin: (e) => Te = e.timeStamp,
															part: "input",
															autocomplete: "off",
															spellcheck: "false",
															get placeholder() {
																return B(e);
															},
															get "aria-label"() {
																return B(t);
															},
															get "aria-describedby"() {
																return B(n);
															},
															get "aria-required"() {
																return B(r);
															},
															get ref() {
																return B(Ce);
															},
															set ref(e) {
																Y(Ce, e, !0);
															}
														});
													});
												}
												var o = N(a, 2), l = (e) => {
													var t = fh();
													U(() => x(t, "aria-label", B(M).clear)), se("click", t, () => ge([])), T(e, t);
												};
												w(o, (e) => {
													!s() && B(F)[0] && !B(be) && e(l);
												}), T(e, n);
											},
											$$slots: { default: !0 }
										});
									});
									var o = N(i, 2);
									b(o, () => yd, (e, t) => {
										t(e, {
											popover: "manual",
											get ref() {
												return B(fe);
											},
											set ref(e) {
												Y(fe, e, !0);
											},
											children: (e, t) => {
												var n = D(), i = R(n);
												b(i, () => al, (e, t) => {
													t(e, {
														class: "af-overlay",
														part: "content",
														children: (e, t) => {
															bi(e, {
																tabStop: !1,
																children: (e, t) => {
																	var n = _h(), i = R(n);
																	C(i, 17, () => B(de).items, (e) => e.value, (e, t) => {
																		var n = D(), r = R(n), i = (e) => {
																			var n = mh();
																			U(() => a(n, "text", B(t).reason ?? "")), f(n, 1, "svelte-52f5fd");
																			var r = V(n);
																			{
																				let e = K(() => et(B(t).reason));
																				sh(r, () => B(t), () => B(e));
																			}
																			p(n), T(e, n);
																		}, o = (e) => {
																			sh(e, () => B(t), () => ({}));
																		};
																		w(r, (e) => {
																			B(t).disabled ? e(i) : e(o, -1);
																		}), T(e, n);
																	});
																	var o = N(i, 2), s = (e) => {
																		var t = hh(), n = P(t, !0);
																		U(() => E(n, B(M).loading)), T(e, t);
																	}, c = (e) => {
																		var t = _h(), n = R(t), i = (e) => {
																			var t = gh(), n = P(t, !0);
																			U(() => E(n, B(M).loadMore)), se("pointerdown", t, (e) => e.preventDefault()), se("click", t, () => H.more()), T(e, t);
																		};
																		w(n, (e) => {
																			r() && H.next && e(i);
																		});
																		var a = N(n, 2);
																		b(a, () => sd, (e, t) => {
																			t(e, {
																				part: "empty",
																				children: (e, t) => {
																					ae();
																					var n = ue();
																					U(() => E(n, B(M).noResults)), T(e, n);
																				},
																				$$slots: { default: !0 }
																			});
																		}), T(e, t);
																	};
																	w(o, (e) => {
																		B(J) ? e(s) : e(c, -1);
																	}), T(e, n);
																},
																$$slots: { default: !0 }
															});
														},
														$$slots: { default: !0 }
													});
												}), T(e, n);
											},
											$$slots: { default: !0 }
										});
									}), T(e, n);
								},
								$$slots: { default: !0 }
							});
						});
					}
					p(n), T(e, n);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, nt), g(tt);
}
z(["click", "pointerdown"]), r(bh, {
	options: { type: "Array" },
	source: { type: "Object" },
	value: { attribute: "value" },
	multiple: {
		attribute: "multiple",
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
	loading: {
		attribute: "loading",
		type: "Boolean"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, lt);
// src/kit/CopyButton.svelte
var xh = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"></path></svg>"), Sh = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"></rect><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"></path></svg>"), Ch = n("<span> </span>"), wh = n("<!> <span class=\"af-kit svelte-dc4eyn\"><button type=\"button\" part=\"trigger\" class=\"af-button ghost icon xs\"><!></button> <div part=\"status\" role=\"status\" class=\"live svelte-dc4eyn\"><!></div></span>", 1), Th = {
	hash: "svelte-dc4eyn",
	code: ":host {position:relative;display:inline-flex;vertical-align:middle;}.af-kit.svelte-dc4eyn {display:inline-flex;}.live.svelte-dc4eyn {position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}"
};
function Eh(e, t) {
	I(t, !0), l(e, Th);
	let n = O(t, "value", 7, null), r = O(t, "label", 7, null), a = O(t, "locale", 7, null), o = O(t, "strings", 7, null), s = t.$$host, c = K(() => sr(a(), o() ?? void 0)), u = q(null), d = q(0), f = q(null), m = 0, h, _ = !0;
	j(() => () => {
		_ = !1, clearTimeout(h);
	});
	let v = K(() => B(u) === "copied" ? B(c).copied : B(u) === "failed" ? B(c).copyFailed : "");
	async function y(e) {
		try {
			if (navigator.clipboard?.writeText) return await navigator.clipboard.writeText(e), !0;
		} catch {}
		return function(e) {
			let t = s.shadowRoot;
			if (!t) return !1;
			let n = xe(), r = document.createElement("textarea");
			r.value = e, r.readOnly = !0, r.tabIndex = -1, r.setAttribute("aria-hidden", "true"), r.style.cssText = "position: fixed; top: 0; left: 0; width: 1px; height: 1px; margin: 0; padding: 0; border: 0; opacity: 0; pointer-events: none", r.addEventListener("copy", (e) => e.stopPropagation()), t.append(r);
			try {
				return r.focus({ preventScroll: !0 }), r.select(), r.setSelectionRange(0, e.length), document.execCommand("copy");
			} catch {
				return !1;
			} finally {
				r.remove(), (n && n !== document.body && n.isConnected ? n : B(f))?.focus({ preventScroll: !0 });
			}
		}(e);
	}
	var b = {
		get value() {
			return n();
		},
		set value(e = null) {
			n(e), i();
		},
		get label() {
			return r();
		},
		set label(e = null) {
			r(e), i();
		},
		get locale() {
			return a();
		},
		set locale(e = null) {
			a(e), i();
		},
		get strings() {
			return o();
		},
		set strings(e = null) {
			o(e), i();
		}
	}, C = wh(), D = R(C);
	vr(D, {});
	var ee = N(D, 2), k = V(ee), A = V(k), ne = (e) => {
		var t = xh();
		T(e, t);
	}, M = (e) => {
		var t = Sh();
		T(e, t);
	};
	w(A, (e) => {
		B(u) === "copied" ? e(ne) : e(M, -1);
	}), p(k), te(k, (e) => Y(f, e), () => B(f));
	var re = N(k, 2), ie = V(re);
	return S(ie, () => B(d), (e) => {
		var t = Ch(), n = P(t, !0);
		U(() => E(n, B(v))), T(e, t);
	}), p(re), p(ee), U(() => x(k, "aria-label", r() || B(c).copy)), se("click", k, async function() {
		let e = ++m, t = n() ?? "", r = t !== "" && await y(t);
		he(s, "af-copy", {
			value: t,
			ok: r
		}), _ && e === m && (Y(u, r ? "copied" : "failed", !0), Y(d, B(d) + 1), clearTimeout(h), h = setTimeout(() => Y(u, null), 2e3));
	}), T(e, C), g(b);
}
z(["click"]), r(Eh, {
	value: {
		attribute: "value",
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
	strings: { type: "Object" }
}, [], [], { mode: "open" });
var eg = xn("date-picker").parts("clearTrigger", "content", "control", "input", "label", "monthSelect", "nextTrigger", "positioner", "presetTrigger", "prevTrigger", "rangeText", "root", "table", "tableBody", "tableCell", "tableCellTrigger", "tableHead", "tableHeader", "tableRow", "trigger", "view", "viewControl", "viewTrigger", "yearSelect").build();
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/constrain.mjs
function tg(e, t, n, r, i) {
	let a = {};
	for (let e in t) {
		let n = e, r = t[n];
		r != null && (a[n] = Math.floor(r / 2), a[n] > 0 && r % 2 == 0 && a[n]--);
	}
	return ig(e, ng(e, t, n).subtract(a), t, n, r, i);
}
function ng(e, t, n, r, i) {
	let a = e;
	return t.years ? a = xf(e) : t.months ? a = yf(e) : t.weeks && (a = Cf(e, n)), ig(e, a, t, n, r, i);
}
function rg(e, t, n, r, i) {
	let a = { ...t };
	return a.days ? a.days-- : a.weeks ? a.weeks-- : a.months ? a.months-- : a.years && a.years--, ig(e, ng(e, t, n).subtract(a), t, n, r, i);
}
function ig(e, t, n, r, i, a) {
	return i && e.compare(i) >= 0 && (t = np(t, ng(pp(i), n, r))), a && e.compare(a) <= 0 && (t = tp(t, rg(pp(a), n, r))), t;
}
function ag(e, t, n) {
	let r = pp(e), i = t ? pp(t) : void 0, a = n ? pp(n) : void 0, o = r;
	return i && (o = np(o, i)), a && (o = tp(o, a)), o.compare(r) === 0 ? e : "hour" in e ? e.set({
		year: o.year,
		month: o.month,
		day: o.day
	}) : o;
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/align.mjs
function og(e, t, n, r, i, a) {
	switch (t) {
		case "start": return ng(e, n, r, i, a);
		case "end": return rg(e, n, r, i, a);
		default: return tg(e, n, r, i, a);
	}
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/assertion.mjs
function sg(e, t) {
	return e == null || t == null ? e === t : !("hour" in e) && !("hour" in t) ? af(e, t) : mp(e).compare(mp(t)) === 0;
}
function cg(e, t, n, r, i) {
	return e ? t?.(e, n) ? !0 : lg(e, r, i) : !1;
}
function lg(e, t, n) {
	return t != null && e.compare(t) < 0 || n != null && e.compare(n) > 0;
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/duration.mjs
function ug(e) {
	let t = { ...e };
	for (let e in t) t[e] = 1;
	return t;
}
function dg(e, t) {
	let n = { ...t };
	return n.days ? n.days-- : n.days = -1, e.add(n);
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/get-era-format.mjs
function fg(e) {
	if (!e) return;
	let t = e.calendar.identifier;
	return t === "gregory" || t === "iso8601" ? e.era === "BC" ? "short" : void 0 : "short";
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/formatter.mjs
function pg(e, t, n) {
	let r = n ?? mp(ff(t));
	return new hm(e, {
		weekday: "long",
		month: "long",
		year: "numeric",
		day: "numeric",
		era: fg(r),
		calendar: r.calendar.identifier,
		timeZone: t
	});
}
function mg(e, t, n) {
	let r = n ?? ff(t);
	return new hm(e, {
		month: "long",
		year: "numeric",
		era: fg(r),
		calendar: r.calendar.identifier,
		timeZone: t
	});
}
function hg(e, t, n, r) {
	if (!e) return "";
	let i = t ?? e, a = pg(n, r);
	return af(e, i) ? a.format(e.toDate(r)) : (
	// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/format.mjs
	function(e, t, n, r, i) {
		let a = n.formatRangeToParts(e.toDate(i), t.toDate(i)), o = -1;
		for (let e = 0; e < a.length; e++) {
			let t = a[e];
			if (t.source === "shared" && t.type === "literal") o = e;
			else if (t.source === "endRange") break;
		}
		let s = "", c = "";
		for (let e = 0; e < a.length; e++) e < o ? s += a[e].value : e > o && (c += a[e].value);
		return r(s, c);
	})(e, i, a, (e, t) => `${e} – ${t}`, r);
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/date-month.mjs
var gg = [
	"sun",
	"mon",
	"tue",
	"wed",
	"thu",
	"fri",
	"sat"
];
function _g(e) {
	return e == null ? void 0 : gg[e];
}
function vg(e, t, n) {
	return Cf(e, t, _g(n));
}
function yg(e, t, n, r) {
	let i = t.add({ weeks: e }), a = [], o = vg(i, n, r);
	for (; a.length < 7;) {
		a.push(o);
		let e = o.add({ days: 1 });
		if (af(o, e)) break;
		o = e;
	}
	return a;
}
function bg(e, t = "long", n) {
	if (!n || n.calendar.identifier === "gregory" || n.calendar.identifier === "iso8601") {
		let n = /* @__PURE__ */ new Date(2021, 0, 1), r = [];
		for (let i = 0; i < 12; i++) r.push(n.toLocaleString(e, { month: t })), n.setMonth(n.getMonth() + 1);
		return r;
	}
	let r = n.calendar.getMonthsInYear(n), i = new hm(e, {
		month: t,
		calendar: n.calendar.identifier
	}), a = [];
	for (let e = 1; e <= r; e++) {
		let t = n.set({ month: e });
		a.push(i.format(t.toDate("UTC")));
	}
	return a;
}
function xg(e, t) {
	let n = Cf(e, t, "mon"), r = n.year, i = Cf(n.set({
		month: 1,
		day: 4
	}), t, "mon"), a = n.calendar.toJulianDay(n), o = i.calendar.toJulianDay(i);
	if (a >= o) return 1 + Math.floor((a - o) / 7);
	let s = Cf(n.set({
		year: r - 1,
		month: 1,
		day: 4
	}), t, "mon"), c = s.calendar.toJulianDay(s);
	return 1 + Math.floor((a - c) / 7);
}
var Sg = 1900, Cg = 2099, wg = 10;
function Tg(e, t) {
	let n = t?.strict ? 10 : 12, r = e - e % 10, i = [];
	for (let e = 0; e < n; e += 1) {
		let t = r + e;
		i.push(t);
	}
	return i;
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/mutation.mjs
function Eg(e, t) {
	let n = ff(e ?? _f());
	return t ? hp(n, t) : n;
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/pagination.mjs
function e_(e, t, n, r) {
	return function(i) {
		let { startDate: a, focusedDate: o } = i, s = dg(a, e);
		return lg(o, n, r) ? {
			startDate: a,
			focusedDate: ag(o, n, r),
			endDate: s
		} : o.compare(a) < 0 ? {
			startDate: rg(o, e, t, n, r),
			focusedDate: ag(o, n, r),
			endDate: s
		} : o.compare(s) > 0 ? {
			startDate: ng(o, e, t, n, r),
			endDate: s,
			focusedDate: ag(o, n, r)
		} : {
			startDate: a,
			endDate: s,
			focusedDate: ag(o, n, r)
		};
	};
}
function t_(e, t, n, r, i, a) {
	let o = e_(n, r, i, a), s = t.add(n);
	return o({
		focusedDate: e.add(n),
		startDate: ng(ig(e, s, n, r, i, a), n, r)
	});
}
function n_(e, t, n, r, i, a) {
	let o = e_(n, r, i, a), s = t.subtract(n);
	return o({
		focusedDate: e.subtract(n),
		startDate: ng(ig(e, s, n, r, i, a), n, r)
	});
}
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/locale.mjs
var r_ = /* @__PURE__ */ new Map(), i_ = (e, t, n) => !e || e.length !== 1 || ((e, t) => {
	var n;
	return t ? ((n = r_.get(t)) ?? (n = "0123456789" + new Intl.NumberFormat(t, { useGrouping: !1 }).format(0x499602d2), r_.set(t, n)), n).includes(e) : /\d/.test(e);
})(e, n) || t.includes(e), a_ = (e, t, n) => e.split("").filter((e) => i_(e, t, n)).join(""), o_ = /* @__PURE__ */ new Map(), 
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/parse-date.mjs
s_ = (e) => e != null && e.length === 4;
// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/preset.mjs
function c_(e, t, n) {
	let r = pp(df(n));
	switch (e) {
		case "thisWeek": return [Cf(r, t), wf(r, t)];
		case "thisMonth": return [yf(r), r];
		case "thisQuarter": return [yf(r).add({ months: -((r.month - 1) % 3) }), r];
		case "thisYear": return [xf(r), r];
		case "last3Days": return [r.add({ days: -2 }), r];
		case "last7Days": return [r.add({ days: -6 }), r];
		case "last14Days": return [r.add({ days: -13 }), r];
		case "last30Days": return [r.add({ days: -29 }), r];
		case "last90Days": return [r.add({ days: -89 }), r];
		case "lastMonth": return [yf(r.add({ months: -1 })), bf(r.add({ months: -1 }))];
		case "lastQuarter": return [yf(r.add({ months: -((r.month - 1) % 3) - 3 })), bf(r.add({ months: -((r.month - 1) % 3) - 1 }))];
		case "lastWeek": return [Cf(r, t).add({ weeks: -1 }), wf(r, t).add({ weeks: -1 })];
		case "lastYear": return [xf(r.add({ years: -1 })), Sf(r.add({ years: -1 }))];
		default: throw Error(`Invalid date range preset: ${e}`);
	}
}
// ../../node_modules/.pnpm/@zag-js+date-picker@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-picker/dist/date-picker.dom.mjs
var l_ = (e) => e.ids?.content ?? `datepicker:${e.id}:content`, u_ = (e, t) => e.ids?.cellTrigger?.(t) ?? `datepicker:${e.id}:cell-trigger:${t}`, d_ = (e) => e.ids?.clearTrigger ?? `datepicker:${e.id}:clear`, f_ = (e) => e.ids?.control ?? `datepicker:${e.id}:control`, p_ = (e, t) => e.ids?.input?.(t) ?? `datepicker:${e.id}:input:${t}`, m_ = (e) => e.ids?.trigger ?? `datepicker:${e.id}:trigger`, h_ = (e) => e.ids?.positioner ?? `datepicker:${e.id}:positioner`, g_ = (e) => e.ids?.monthSelect ?? `datepicker:${e.id}:month-select`, __ = (e) => e.ids?.yearSelect ?? `datepicker:${e.id}:year-select`, v_ = (e, t) => to(b_(e), `[data-part=table-cell-trigger][data-view=${t}][data-focus]:not([data-outside-range])`), y_ = (e) => e.getById(m_(e)), b_ = (e) => e.getById(l_(e)), x_ = (e) => oo(C_(e), "[data-part=input]"), S_ = (e) => e.getById(h_(e)), C_ = (e) => e.getById(f_(e));
// ../../node_modules/.pnpm/@zag-js+date-picker@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-picker/dist/date-picker.utils.mjs
function w_(e) {
	let [t, n] = e;
	return !t || !n || t.compare(n) <= 0 ? e : [n, t];
}
function T_(e, t) {
	let [n, r] = t;
	return !n || !r ? !1 : n.compare(e) <= 0 && r.compare(e) >= 0;
}
function E_(e) {
	return e.slice().filter((e) => e != null).sort((e, t) => e.compare(t));
}
var e1 = {
	day: "dd",
	month: "mm",
	year: "yyyy"
}, t1 = (e) => !Number.isNaN(e.day) && !Number.isNaN(e.month) && !Number.isNaN(e.year), n1 = {
	dayCell(e) {
		return e.unavailable ? `Not available. ${e.valueText}` : e.firstInRange ? `Starting range from ${e.valueText}` : e.lastInRange ? `Range ending at ${e.valueText}` : e.inRange ? `In range. ${e.valueText}` : e.selected ? `Selected date. ${e.valueText}` : `Choose ${e.valueText}`;
	},
	trigger(e) {
		return e ? "Close calendar" : "Open calendar";
	},
	viewTrigger(e, t) {
		return t ? `Switch to ${t} view` : `${e} view`;
	},
	presetTrigger(e) {
		let [t = "", n = ""] = e;
		return `select ${t} to ${n}`;
	},
	prevTrigger(e) {
		return ir(e, {
			year: "Switch to previous decade",
			month: "Switch to previous year",
			day: "Switch to previous month"
		});
	},
	nextTrigger(e) {
		return ir(e, {
			year: "Switch to next decade",
			month: "Switch to next year",
			day: "Switch to next month"
		});
	},
	placeholder() {
		return {
			day: "dd",
			month: "mm",
			year: "yyyy"
		};
	},
	content: "calendar",
	monthSelect: "Select month",
	yearSelect: "Select year",
	clearTrigger: "Clear selected dates",
	weekColumnHeader: "Wk",
	weekNumberCell(e) {
		return `Week ${e}`;
	}
};
function r1(e, t) {
	return e ? e === "day" ? 0 : e === "month" ? 1 : 2 : t || 0;
}
function i1(e) {
	return e === 0 ? "day" : e === 1 ? "month" : "year";
}
function a1(e, t, n) {
	return i1(_i(r1(e, 0), r1(t, 0), r1(n, 2)));
}
function o1(e, t, n) {
	return a1(i1(r1(e, 0) + 1), t, n);
}
var s1 = [
	"day",
	"month",
	"year"
], c1 = pc((e) => [
	e.view,
	e.startValue.toString(),
	e.endValue.toString(),
	e.locale,
	e.timeZone,
	e.selectionMode
], ([e], t) => {
	let { startValue: n, endValue: r, locale: i, timeZone: a, selectionMode: o } = t;
	if (e === "year") {
		let e = Tg(n.year, { strict: !0 }), t = e.at(0).toString(), r = e.at(-1).toString();
		return {
			start: t,
			end: r,
			formatted: `${t} - ${r}`
		};
	}
	if (e === "month") {
		let e = new hm(i, {
			year: "numeric",
			timeZone: a,
			calendar: n.calendar.identifier
		}), t = e.format(n.toDate(a)), s = e.format(r.toDate(a));
		return {
			start: t,
			end: s,
			formatted: o === "range" ? `${t} - ${s}` : t
		};
	}
	let s = new hm(i, {
		month: "long",
		year: "numeric",
		timeZone: a,
		calendar: n.calendar.identifier
	}), c = s.format(n.toDate(a)), l = s.format(r.toDate(a));
	return {
		start: c,
		end: l,
		formatted: o === "range" ? `${c} - ${l}` : c
	};
}), 
// ../../node_modules/.pnpm/@zag-js+date-picker@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-picker/dist/date-picker.machine.mjs
{ and: l1 } = it();
function u1(e, t) {
	if (e?.length !== t?.length) return !1;
	let n = Math.max(e.length, t.length);
	for (let r = 0; r < n; r++) if (!sg(e[r], t[r])) return !1;
	return !0;
}
function d1(e, t) {
	return e.map((e) => e == null ? "" : t("format")(e, {
		locale: t("locale"),
		timeZone: t("timeZone")
	}));
}
var f1 = Sn({
	props({ props: e }) {
		let t = e.locale || "en-US", n = e.timeZone || "UTC", r = e.selectionMode || "single", i = e.numOfMonths || 1, a;
		if (e.createCalendar) {
			let n = new Intl.DateTimeFormat(t).resolvedOptions().calendar;
			n !== "gregory" && n !== "iso8601" && (a = e.createCalendar(n));
		}
		let o = (e) => !a || e.calendar.identifier === a.identifier ? e : hp(e, a), s = e.defaultValue ? E_(e.defaultValue).map((t) => ag(o(t), e.min, e.max)) : void 0, c = e.value ? E_(e.value).map((t) => ag(o(t), e.min, e.max)) : void 0, l = e.focusedValue || e.defaultFocusedValue || c?.[0] || s?.[0] || Eg(n, a);
		l = ag(o(l), e.min, e.max);
		let u = e.minView || "day", d = e.maxView || "year", f = a1(e.defaultView || e.view || u, u, d);
		return {
			locale: t,
			numOfMonths: i,
			timeZone: n,
			selectionMode: r,
			minView: u,
			maxView: d,
			outsideDaySelectable: !1,
			closeOnSelect: !0,
			format(e, { locale: t, timeZone: n }) {
				return new hm(t, {
					timeZone: n,
					day: "2-digit",
					month: "2-digit",
					year: "numeric",
					calendar: a?.identifier
				}).format(e.toDate(n));
			},
			parse(e, { locale: t, timeZone: n }) {
				return function(e, t, n) {
					let { year: r, month: i, day: a } = function(e, t) {
						let n = t.match(e);
						return e.toString().match(/<(.+?)>/g)?.map((e) => {
							let t = e.match(/<(.+)>/);
							return !t || t.length <= 0 ? null : e.match(/<(.+)>/)?.[1];
						}).reduce((e, t, r) => (t && (e[t] = n && n.length > r ? n[r + 1] : null), e), {});
					}(new hm(t, {
						day: "numeric",
						month: "numeric",
						year: "numeric",
						timeZone: n
					}).formatToParts(/* @__PURE__ */ new Date(2e3, 11, 25)).map(({ type: e, value: t }) => e === "literal" ? `${t}?` : `((?!=<${e}>)\\d+)?`).join(""), e) ?? {};
					if (r != null || i != null || a != null) {
						let e = /* @__PURE__ */ new Date();
						r ||= e.getFullYear().toString(), i ||= (e.getMonth() + 1).toString(), a ||= e.getDate().toString();
					}
					if (s_(r) || (r = function(e) {
						if (e) {
							if (e.length === 3) return e.padEnd(4, "0");
							if (e.length === 2) {
								let t = (/* @__PURE__ */ new Date()).getFullYear(), n = Math.floor(t / 100) * 100 + parseInt(e.slice(-2), 10);
								return n > t + wg ? (n - 100).toString() : n.toString();
							}
							return e;
						}
					}(r)), s_(r) && ((e) => e != null && parseFloat(e) <= 12)(i) && ((e) => e != null && parseFloat(e) <= 31)(a)) return new dm(+r, +i, +a);
					let o = Date.parse(e);
					if (!isNaN(o)) {
						let e = new Date(o);
						return new dm(e.getFullYear(), e.getMonth() + 1, e.getDate());
					}
				}(e, t, n);
			},
			...e,
			focusedValue: e.focusedValue === void 0 ? void 0 : l,
			defaultFocusedValue: l,
			value: c,
			defaultValue: s ?? [],
			defaultView: f,
			positioning: {
				placement: "bottom",
				...e.positioning
			}
		};
	},
	initialState({ prop: e }) {
		return e("inline") || (e("open") ?? e("defaultOpen")) ? "open" : "idle";
	},
	refs() {
		return { announcer: void 0 };
	},
	context({ prop: e, bindable: t, getContext: n }) {
		return {
			focusedValue: t(() => ({
				defaultValue: e("defaultFocusedValue"),
				value: e("focusedValue"),
				isEqual: sg,
				hash: (e) => e.toString(),
				sync: !0,
				onChange(t) {
					let r = n(), i = r.get("view"), a = r.get("value"), o = d1(a, e);
					e("onFocusChange")?.({
						value: a,
						valueAsString: o,
						view: i,
						focusedValue: t
					});
				}
			})),
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				isEqual: u1,
				hash: (e) => e.map((e) => e?.toString() ?? "").join(","),
				onChange(t) {
					let r = n(), i = d1(t, e);
					e("onValueChange")?.({
						value: t,
						valueAsString: i,
						view: r.get("view")
					});
				}
			})),
			inputValue: t(() => ({ defaultValue: "" })),
			activeIndex: t(() => ({
				defaultValue: 0,
				sync: !0
			})),
			hoveredValue: t(() => ({
				defaultValue: null,
				isEqual: sg
			})),
			view: t(() => ({
				defaultValue: e("defaultView"),
				value: e("view"),
				onChange(t) {
					e("onViewChange")?.({ view: t });
				}
			})),
			startValue: t(() => ({
				defaultValue: og(e("focusedValue") || e("defaultFocusedValue"), "start", { months: e("numOfMonths") }, e("locale")),
				isEqual: sg,
				hash: (e) => e.toString()
			})),
			currentPlacement: t(() => ({ defaultValue: void 0 })),
			restoreFocus: t(() => ({ defaultValue: !1 }))
		};
	},
	computed: {
		isInteractive: ({ prop: e }) => !e("disabled") && !e("readOnly"),
		visibleDuration: ({ prop: e }) => ({ months: e("numOfMonths") }),
		endValue: ({ context: e, computed: t }) => dg(e.get("startValue"), t("visibleDuration")),
		visibleRange: ({ context: e, computed: t }) => ({
			start: e.get("startValue"),
			end: t("endValue")
		}),
		visibleRangeText: ({ context: e, prop: t, computed: n }) => c1({
			view: e.get("view"),
			startValue: e.get("startValue"),
			endValue: n("endValue"),
			locale: t("locale"),
			timeZone: t("timeZone"),
			selectionMode: t("selectionMode")
		}),
		isPrevVisibleRangeValid: ({ context: e, prop: t }) => !function(e, t, n) {
			let r = e.subtract({ days: 1 });
			return af(r, e) || lg(r, t, n);
		}(e.get("startValue"), t("min"), t("max")),
		isNextVisibleRangeValid: ({ prop: e, computed: t }) => !function(e, t, n) {
			let r = e.add({ days: 1 });
			return af(r, e) || lg(r, t, n);
		}(t("endValue"), e("min"), e("max")),
		valueAsString: ({ context: e, prop: t }) => d1(e.get("value"), t)
	},
	effects: ["setupLiveRegion"],
	watch({ track: e, prop: t, context: n, action: r, computed: i }) {
		e([() => t("locale")], () => {
			r(["setStartValue", "syncInputElement"]);
		}), e([() => n.hash("focusedValue")], () => {
			r([
				"setStartValue",
				"focusActiveCellIfNeeded",
				"setHoveredValueIfKeyboard"
			]);
		}), e([() => n.hash("startValue")], () => {
			r([
				"syncMonthSelectElement",
				"syncYearSelectElement",
				"invokeOnVisibleRangeChange"
			]);
		}), e([() => n.get("inputValue")], () => {
			r(["syncInputValue"]);
		}), e([() => n.hash("value")], () => {
			r(["syncInputElement"]);
		}), e([() => i("valueAsString").toString()], () => {
			r(["announceValueText"]);
		}), e([() => n.get("view")], () => {
			r(["focusActiveCell"]);
		}), e([() => t("open")], () => {
			r(["toggleVisibility"]);
		});
	},
	on: {
		"VALUE.SET": { actions: ["setDateValue", "setFocusedDate"] },
		"VIEW.SET": { actions: ["setView"] },
		"FOCUS.SET": { actions: ["setFocusedDate"] },
		"VALUE.CLEAR": { actions: [
			"clearDateValue",
			"clearFocusedDate",
			"setActiveIndexToStart",
			"clearHoveredDate",
			"focusFirstInputElement"
		] },
		"INPUT.CHANGE": [{
			guard: "isInputValueEmpty",
			actions: [
				"setInputValue",
				"clearDateValue",
				"clearFocusedDate"
			]
		}, { actions: ["setInputValue", "focusParsedDate"] }],
		"INPUT.ENTER": { actions: ["focusParsedDate", "selectFocusedDate"] },
		"INPUT.FOCUS": { actions: ["setActiveIndex"] },
		"INPUT.BLUR": [{
			guard: "shouldFixOnBlur",
			actions: ["setActiveIndexToStart", "selectParsedDate"]
		}, { actions: ["setActiveIndexToStart"] }],
		"PRESET.CLICK": [{
			guard: "isOpenControlled",
			actions: [
				"setDateValue",
				"setFocusedDate",
				"invokeOnClose"
			]
		}, {
			target: "focused",
			actions: [
				"setDateValue",
				"setFocusedDate",
				"focusInputElement"
			]
		}],
		"GOTO.NEXT": [
			{
				guard: "isYearView",
				actions: ["focusNextDecade", "announceVisibleRange"]
			},
			{
				guard: "isMonthView",
				actions: ["focusNextYear", "announceVisibleRange"]
			},
			{ actions: ["focusNextPage"] }
		],
		"GOTO.PREV": [
			{
				guard: "isYearView",
				actions: ["focusPreviousDecade", "announceVisibleRange"]
			},
			{
				guard: "isMonthView",
				actions: ["focusPreviousYear", "announceVisibleRange"]
			},
			{ actions: ["focusPreviousPage"] }
		]
	},
	states: {
		idle: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell"
					]
				},
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell",
						"invokeOnOpen"
					]
				}],
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell",
						"invokeOnOpen"
					]
				}]
			}
		},
		focused: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell"
					]
				},
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell",
						"invokeOnOpen"
					]
				}],
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"resetView",
						"focusFirstSelectedDate",
						"focusActiveCell",
						"invokeOnOpen"
					]
				}]
			}
		},
		open: {
			tags: ["open"],
			entry: ["resumeRangeSelection"],
			effects: ["trackDismissableElement", "trackPositioning"],
			exit: ["clearHoveredDate"],
			on: {
				"CONTROLLED.CLOSE": [
					{
						guard: l1("shouldRestoreFocus", "isInteractOutsideEvent"),
						target: "focused",
						actions: ["focusTriggerElement"]
					},
					{
						guard: "shouldRestoreFocus",
						target: "focused",
						actions: ["focusInputElement"]
					},
					{ target: "idle" }
				],
				"CELL.CLICK": [
					{
						guard: "isAboveMinView",
						actions: ["setFocusedValueForView", "setPreviousView"]
					},
					{
						guard: l1("isRangePicker", "hasSelectedRange"),
						actions: [
							"setActiveIndexToStart",
							"resetSelection",
							"setActiveIndexToEnd"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate", "closeOnSelect", "isOpenControlled"),
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate",
							"invokeOnClose",
							"setRestoreFocus"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate", "closeOnSelect"),
						target: "focused",
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate",
							"invokeOnClose",
							"focusInputElement"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate"),
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate"
						]
					},
					{
						guard: "isRangePicker",
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"setActiveIndexToEnd"
						]
					},
					{
						guard: l1("isMultiPicker", "canSelectDate"),
						actions: ["setFocusedDate", "toggleSelectedDate"]
					},
					{
						guard: "isMultiPicker",
						actions: ["setFocusedDate"]
					},
					{
						guard: l1("closeOnSelect", "isOpenControlled"),
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"invokeOnClose"
						]
					},
					{
						guard: "closeOnSelect",
						target: "focused",
						actions: [
							"setFocusedDate",
							"setSelectedDate",
							"invokeOnClose",
							"focusInputElement"
						]
					},
					{ actions: ["setFocusedDate", "setSelectedDate"] }
				],
				"CELL.POINTER_MOVE": [{
					guard: l1("isRangePicker", "isSelectingEndDate", "isDayPointerMoveOutsideVisibleMonth"),
					actions: ["setHoveredDate"]
				}, {
					guard: l1("isRangePicker", "isSelectingEndDate"),
					actions: ["setHoveredDate", "setFocusedDate"]
				}],
				"TABLE.POINTER_LEAVE": {
					guard: "isRangePicker",
					actions: ["clearHoveredDate"]
				},
				"TABLE.POINTER_DOWN": { actions: ["disableTextSelection"] },
				"TABLE.POINTER_UP": { actions: ["enableTextSelection"] },
				"TABLE.ESCAPE": [{
					guard: "isOpenControlled",
					actions: ["focusFirstSelectedDate", "invokeOnClose"]
				}, {
					target: "focused",
					actions: [
						"focusFirstSelectedDate",
						"invokeOnClose",
						"focusTriggerElement"
					]
				}],
				"TABLE.ENTER": [
					{
						guard: "isAboveMinView",
						actions: ["setPreviousView"]
					},
					{
						guard: l1("isRangePicker", "hasSelectedRange"),
						actions: [
							"setActiveIndexToStart",
							"resetSelection",
							"setActiveIndexToEnd",
							"focusNextDay"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate", "closeOnSelect", "isOpenControlled"),
						actions: [
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate",
							"invokeOnClose"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate", "closeOnSelect"),
						target: "focused",
						actions: [
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate",
							"invokeOnClose",
							"focusInputElement"
						]
					},
					{
						guard: l1("isRangePicker", "isSelectingEndDate"),
						actions: [
							"setSelectedDate",
							"setActiveIndexToStart",
							"clearHoveredDate"
						]
					},
					{
						guard: "isRangePicker",
						actions: [
							"setSelectedDate",
							"setActiveIndexToEnd",
							"focusNextDay"
						]
					},
					{
						guard: l1("isMultiPicker", "canSelectDate"),
						actions: ["toggleSelectedDate"]
					},
					{ guard: "isMultiPicker" },
					{
						guard: l1("closeOnSelect", "isOpenControlled"),
						actions: ["selectFocusedDate", "invokeOnClose"]
					},
					{
						guard: "closeOnSelect",
						target: "focused",
						actions: [
							"selectFocusedDate",
							"invokeOnClose",
							"focusInputElement"
						]
					},
					{ actions: ["selectFocusedDate"] }
				],
				"TABLE.ARROW_RIGHT": [
					{
						guard: "isMonthView",
						actions: ["focusNextMonth"]
					},
					{
						guard: "isYearView",
						actions: ["focusNextYear"]
					},
					{ actions: ["focusNextDay", "setHoveredDate"] }
				],
				"TABLE.ARROW_LEFT": [
					{
						guard: "isMonthView",
						actions: ["focusPreviousMonth"]
					},
					{
						guard: "isYearView",
						actions: ["focusPreviousYear"]
					},
					{ actions: ["focusPreviousDay"] }
				],
				"TABLE.ARROW_UP": [
					{
						guard: "isMonthView",
						actions: ["focusPreviousMonthColumn"]
					},
					{
						guard: "isYearView",
						actions: ["focusPreviousYearColumn"]
					},
					{ actions: ["focusPreviousWeek"] }
				],
				"TABLE.ARROW_DOWN": [
					{
						guard: "isMonthView",
						actions: ["focusNextMonthColumn"]
					},
					{
						guard: "isYearView",
						actions: ["focusNextYearColumn"]
					},
					{ actions: ["focusNextWeek"] }
				],
				"TABLE.PAGE_UP": { actions: ["focusPreviousSection"] },
				"TABLE.PAGE_DOWN": { actions: ["focusNextSection"] },
				"TABLE.HOME": [
					{
						guard: "isMonthView",
						actions: ["focusFirstMonth"]
					},
					{
						guard: "isYearView",
						actions: ["focusFirstYear"]
					},
					{ actions: ["focusSectionStart"] }
				],
				"TABLE.END": [
					{
						guard: "isMonthView",
						actions: ["focusLastMonth"]
					},
					{
						guard: "isYearView",
						actions: ["focusLastYear"]
					},
					{ actions: ["focusSectionEnd"] }
				],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "focused",
					actions: ["invokeOnClose"]
				}],
				"VIEW.TOGGLE": { actions: ["setNextView"] },
				INTERACT_OUTSIDE: [
					{
						guard: "isOpenControlled",
						actions: ["setActiveIndexToStart", "invokeOnClose"]
					},
					{
						guard: "shouldRestoreFocus",
						target: "focused",
						actions: [
							"setActiveIndexToStart",
							"invokeOnClose",
							"focusTriggerElement"
						]
					},
					{
						target: "idle",
						actions: ["setActiveIndexToStart", "invokeOnClose"]
					}
				],
				CLOSE: [{
					guard: "isOpenControlled",
					actions: ["setActiveIndexToStart", "invokeOnClose"]
				}, {
					target: "idle",
					actions: ["setActiveIndexToStart", "invokeOnClose"]
				}]
			}
		}
	},
	implementations: {
		guards: {
			isAboveMinView: ({ context: e, prop: t }) => function(e, t) {
				return r1(e, 0) > r1(t, 0);
			}(e.get("view"), t("minView")),
			isDayView: ({ context: e, event: t }) => (t.view || e.get("view")) === "day",
			isMonthView: ({ context: e, event: t }) => (t.view || e.get("view")) === "month",
			isYearView: ({ context: e, event: t }) => (t.view || e.get("view")) === "year",
			isRangePicker: ({ prop: e }) => e("selectionMode") === "range",
			hasSelectedRange: ({ context: e }) => e.get("value").length === 2,
			isMultiPicker: ({ prop: e }) => e("selectionMode") === "multiple",
			canSelectDate: (e) => {
				let { context: t, prop: n, event: r } = e, i = n("maxSelectedDates");
				if (i == null) return !0;
				let a = t.get("value"), o = p1(e, r.value ?? t.get("focusedValue"));
				return a.some((e) => sg(e, o)) ? !0 : a.length < i;
			},
			shouldRestoreFocus: ({ context: e }) => !!e.get("restoreFocus"),
			isSelectingEndDate: ({ context: e }) => e.get("activeIndex") === 1,
			closeOnSelect: ({ prop: e }) => !!e("closeOnSelect"),
			isOpenControlled: ({ prop: e }) => e("open") != null || !!e("inline"),
			isInteractOutsideEvent: ({ event: e }) => e.previousEvent?.type === "INTERACT_OUTSIDE",
			isInputValueEmpty: ({ event: e }) => e.value.trim() === "",
			shouldFixOnBlur: ({ event: e }) => !!e.fixOnBlur,
			isDayPointerMoveOutsideVisibleMonth: ({ event: e }) => e.cell === "day" && e.outsideRange === !0
		},
		effects: {
			trackPositioning({ context: e, prop: t, scope: n }) {
				if (t("inline")) return;
				e.get("currentPlacement") || e.set("currentPlacement", t("positioning").placement);
				let r = C_(n);
				return Ce(r, () => S_(n), {
					...t("positioning"),
					defer: !0,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			setupLiveRegion({ scope: e, refs: t }) {
				let n = e.getDoc();
				return t.set("announcer", wu({
					level: "assertive",
					document: n
				})), () => t.get("announcer")?.destroy?.();
			},
			trackDismissableElement({ scope: e, send: t, context: n, prop: r }) {
				return r("inline") ? void 0 : ua(() => b_(e), {
					type: "popover",
					defer: !0,
					layerStyleTargets: [() => S_(e)],
					exclude: [
						...x_(e),
						y_(e),
						e.getById(d_(e))
					],
					onInteractOutside(e) {
						n.set("restoreFocus", !e.detail.focusable);
					},
					onDismiss() {
						t({ type: "INTERACT_OUTSIDE" });
					},
					onEscapeKeyDown(e) {
						e.preventDefault(), t({
							type: "TABLE.ESCAPE",
							src: "dismissable"
						});
					}
				});
			}
		},
		actions: {
			setNextView({ context: e, prop: t }) {
				let n = o1(e.get("view"), t("minView"), t("maxView"));
				e.set("view", n);
			},
			setPreviousView({ context: e, prop: t }) {
				let n = function(e, t, n) {
					return a1(i1(r1(e, 0) - 1), t, n);
				}(e.get("view"), t("minView"), t("maxView"));
				e.set("view", n);
			},
			setView({ context: e, event: t }) {
				e.set("view", t.view);
			},
			setRestoreFocus({ context: e }) {
				e.set("restoreFocus", !0);
			},
			announceValueText({ context: e, prop: t, refs: n }) {
				let r = e.get("value"), i = t("locale"), a = t("timeZone"), o;
				if (t("selectionMode") === "range") {
					let [e, t] = r;
					o = e && t ? hg(e, t, i, a) : e ? hg(e, null, i, a) : t ? hg(t, null, i, a) : "";
				} else o = r.map((e) => hg(e, null, i, a)).filter(Boolean).join(",");
				n.get("announcer")?.announce(o, 3e3);
			},
			announceVisibleRange({ computed: e, refs: t }) {
				let { formatted: n } = e("visibleRangeText");
				t.get("announcer")?.announce(n);
			},
			disableTextSelection({ scope: e }) {
				yi({
					target: b_(e),
					doc: e.getDoc()
				});
			},
			enableTextSelection({ scope: e }) {
				vi({
					doc: e.getDoc(),
					target: b_(e)
				});
			},
			focusFirstSelectedDate(e) {
				let { context: t } = e;
				t.get("value").length && h1(e, t.get("value")[0]);
			},
			syncInputElement({ scope: e, computed: t }) {
				ar(() => {
					x_(e).forEach((e, n) => {
						hc(e, t("valueAsString")[n] || "");
					});
				});
			},
			setFocusedDate(e) {
				let { event: t } = e;
				h1(e, Array.isArray(t.value) ? t.value[0] : t.value);
			},
			setFocusedValueForView(e) {
				let { context: t, event: n } = e;
				h1(e, t.get("focusedValue").set({ [t.get("view")]: n.value }));
			},
			focusNextMonth(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").add({ months: 1 }));
			},
			focusPreviousMonth(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").subtract({ months: 1 }));
			},
			setDateValue({ context: e, event: t, prop: n }) {
				if (!Array.isArray(t.value)) return;
				let r = t.value.map((e) => ag(e, n("min"), n("max")));
				e.set("value", r);
			},
			clearDateValue({ context: e }) {
				e.set("value", []);
			},
			setSelectedDate(e) {
				let { context: t, event: n } = e, r = Array.from(t.get("value")), i = t.get("activeIndex");
				r[i] = m1(r[i], p1(e, n.value ?? t.get("focusedValue"))), t.set("value", w_(r));
			},
			resetSelection(e) {
				let { context: t, event: n } = e, r = t.get("value")[0], i = p1(e, n.value ?? t.get("focusedValue"));
				t.set("value", [m1(r, i)]);
			},
			toggleSelectedDate(e) {
				let { context: t, event: n } = e, r = p1(e, n.value ?? t.get("focusedValue")), i = t.get("value"), a = i.findIndex((e) => sg(e, r));
				if (a === -1) {
					let e = [...i, r];
					t.set("value", E_(e));
				} else {
					let e = Array.from(i);
					e.splice(a, 1), t.set("value", E_(e));
				}
			},
			setHoveredDate({ context: e, event: t }) {
				e.set("hoveredValue", t.value);
			},
			clearHoveredDate({ context: e }) {
				e.set("hoveredValue", null);
			},
			selectFocusedDate({ context: e, computed: t }) {
				let n = Array.from(e.get("value")), r = e.get("activeIndex");
				n[r] = m1(n[r], e.get("focusedValue").copy()), e.set("value", w_(n));
				let i = t("valueAsString");
				e.set("inputValue", i[r]);
			},
			focusPreviousDay(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").subtract({ days: 1 }));
			},
			focusNextDay(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").add({ days: 1 }));
			},
			focusPreviousWeek(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").subtract({ weeks: 1 }));
			},
			focusNextWeek(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").add({ weeks: 1 }));
			},
			focusNextPage(e) {
				let { context: t, computed: n, prop: r } = e;
				g1(e, t_(t.get("focusedValue"), t.get("startValue"), n("visibleDuration"), r("locale"), r("min"), r("max")));
			},
			focusPreviousPage(e) {
				let { context: t, computed: n, prop: r } = e;
				g1(e, n_(t.get("focusedValue"), t.get("startValue"), n("visibleDuration"), r("locale"), r("min"), r("max")));
			},
			focusSectionStart(e) {
				let { context: t } = e;
				h1(e, t.get("startValue").copy());
			},
			focusSectionEnd(e) {
				let { computed: t } = e;
				h1(e, t("endValue").copy());
			},
			focusNextSection(e) {
				let { context: t, event: n, computed: r, prop: i } = e, a = function(e, t, n, r, i, a, o) {
					let s = e_(r, i, a, o);
					if (!n && !r.days) return s({
						focusedDate: e.add(ug(r)),
						startDate: t
					});
					if (r.days) return t_(e, t, r, i, a, o);
					if (r.weeks) return s({
						focusedDate: e.add({ months: 1 }),
						startDate: t
					});
					if (r.months || r.years) return s({
						focusedDate: e.add({ years: 1 }),
						startDate: t
					});
				}(t.get("focusedValue"), t.get("startValue"), n.larger, r("visibleDuration"), i("locale"), i("min"), i("max"));
				a && g1(e, a);
			},
			focusPreviousSection(e) {
				let { context: t, event: n, computed: r, prop: i } = e, a = function(e, t, n, r, i, a, o) {
					let s = e_(r, i, a, o);
					if (!n && !r.days) return s({
						focusedDate: e.subtract(ug(r)),
						startDate: t
					});
					if (r.days) return n_(e, t, r, i, a, o);
					if (r.weeks) return s({
						focusedDate: e.subtract({ months: 1 }),
						startDate: t
					});
					if (r.months || r.years) return s({
						focusedDate: e.subtract({ years: 1 }),
						startDate: t
					});
				}(t.get("focusedValue"), t.get("startValue"), n.larger, r("visibleDuration"), i("locale"), i("min"), i("max"));
				a && g1(e, a);
			},
			focusNextYear(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").add({ years: 1 }));
			},
			focusPreviousYear(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").subtract({ years: 1 }));
			},
			focusNextDecade(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").add({ years: 10 }));
			},
			focusPreviousDecade(e) {
				let { context: t } = e;
				h1(e, t.get("focusedValue").subtract({ years: 10 }));
			},
			clearFocusedDate(e) {
				let { context: t, prop: n } = e, r = t.get("focusedValue").calendar;
				h1(e, Eg(n("timeZone"), r));
			},
			focusPreviousMonthColumn(e) {
				let { context: t, event: n } = e;
				h1(e, t.get("focusedValue").subtract({ months: n.columns }));
			},
			focusNextMonthColumn(e) {
				let { context: t, event: n } = e;
				h1(e, t.get("focusedValue").add({ months: n.columns }));
			},
			focusPreviousYearColumn(e) {
				let { context: t, event: n } = e;
				h1(e, t.get("focusedValue").subtract({ years: n.columns }));
			},
			focusNextYearColumn(e) {
				let { context: t, event: n } = e;
				h1(e, t.get("focusedValue").add({ years: n.columns }));
			},
			focusFirstMonth(e) {
				let { context: t } = e, n = t.get("focusedValue"), r = n.calendar.getMinimumMonthInYear?.(n) ?? 1;
				h1(e, n.set({ month: r }));
			},
			focusLastMonth(e) {
				let { context: t } = e, n = t.get("focusedValue"), r = n.calendar.getMonthsInYear(n);
				h1(e, n.set({ month: r }));
			},
			focusFirstYear(e) {
				let { context: t } = e, n = Tg(t.get("focusedValue").year);
				h1(e, t.get("focusedValue").set({ year: n[0] }));
			},
			focusLastYear(e) {
				let { context: t } = e, n = Tg(t.get("focusedValue").year);
				h1(e, t.get("focusedValue").set({ year: n[n.length - 1] }));
			},
			setActiveIndex({ context: e, event: t }) {
				e.set("activeIndex", t.index);
			},
			setActiveIndexToEnd({ context: e }) {
				e.set("activeIndex", 1);
			},
			setActiveIndexToStart({ context: e }) {
				e.set("activeIndex", 0);
			},
			resumeRangeSelection({ context: e, prop: t }) {
				t("selectionMode") === "range" && e.get("value").length === 1 && e.set("activeIndex", 1);
			},
			focusActiveCell({ scope: e, context: t, event: n }) {
				n.src !== "input.click" && ar(() => {
					v_(e, t.get("view"))?.focus({ preventScroll: !0 });
				});
			},
			focusActiveCellIfNeeded({ scope: e, context: t, event: n }) {
				n.focus && ar(() => {
					v_(e, t.get("view"))?.focus({ preventScroll: !0 });
				});
			},
			setHoveredValueIfKeyboard({ context: e, event: t, prop: n }) {
				(t.type.startsWith("TABLE.ARROW") || [
					"TABLE.ENTER",
					"TABLE.HOME",
					"TABLE.END",
					"TABLE.PAGE_UP",
					"TABLE.PAGE_DOWN"
				].includes(t.type)) && n("selectionMode") === "range" && e.get("activeIndex") !== 0 && e.set("hoveredValue", e.get("focusedValue").copy());
			},
			focusTriggerElement({ scope: e }) {
				ar(() => {
					y_(e)?.focus({ preventScroll: !0 });
				});
			},
			focusFirstInputElement({ scope: e, event: t }) {
				t.focus !== !1 && ar(() => {
					let [t] = x_(e);
					(t ?? y_(e))?.focus({ preventScroll: !0 });
				});
			},
			focusInputElement({ scope: e }) {
				ar(() => {
					let t = x_(e);
					if (t.length === 0) {
						y_(e)?.focus({ preventScroll: !0 });
						return;
					}
					let n = t.findLastIndex((e) => e.value !== ""), r = t[Math.max(n, 0)];
					r?.focus({ preventScroll: !0 }), r?.setSelectionRange(r.value.length, r.value.length);
				});
			},
			syncMonthSelectElement({ scope: e, context: t }) {
				hc(e.getById(g_(e)), t.get("startValue").month.toString());
			},
			syncYearSelectElement({ scope: e, context: t }) {
				hc(e.getById(__(e)), t.get("startValue").year.toString());
			},
			setInputValue({ context: e, event: t }) {
				e.get("activeIndex") === t.index && e.set("inputValue", t.value);
			},
			syncInputValue({ scope: e, context: t, event: n }) {
				queueMicrotask(() => {
					hc(x_(e)[n.index ?? t.get("activeIndex")], t.get("inputValue"));
				});
			},
			focusParsedDate(e) {
				let { event: t, prop: n } = e;
				if (t.index == null) return;
				let r = n("parse")(t.value, {
					locale: n("locale"),
					timeZone: n("timeZone")
				});
				r && t1(r) && h1(e, r);
			},
			selectParsedDate({ context: e, event: t, prop: n }) {
				if (t.index == null) return;
				let r = n("parse")(t.value, {
					locale: n("locale"),
					timeZone: n("timeZone")
				});
				if (r && t1(r) || !t.value || (r = e.get("focusedValue").copy()), !r) return;
				r = ag(r, n("min"), n("max"));
				let i = Array.from(e.get("value"));
				i[t.index] = m1(i[t.index], r);
				let a = w_(i);
				e.set("value", a);
				let o = d1(a, n);
				e.set("inputValue", o[t.index]);
			},
			resetView({ context: e }) {
				e.set("view", e.initial("view"));
			},
			setStartValue({ context: e, computed: t, prop: n }) {
				let r = e.get("focusedValue");
				if (!lg(r, e.get("startValue"), t("endValue"))) return;
				let i = og(r, "start", { months: n("numOfMonths") }, n("locale"));
				e.set("startValue", i);
			},
			invokeOnOpen({ prop: e, context: t }) {
				e("inline") || e("onOpenChange")?.({
					open: !0,
					value: t.get("value")
				});
			},
			invokeOnClose({ prop: e, context: t }) {
				e("inline") || e("onOpenChange")?.({
					open: !1,
					value: t.get("value")
				});
			},
			invokeOnVisibleRangeChange({ prop: e, context: t, computed: n }) {
				e("onVisibleRangeChange")?.({
					view: t.get("view"),
					visibleRange: n("visibleRange")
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
}), p1 = (e, t) => {
	let { context: n, prop: r } = e, i = n.get("view"), a = typeof t == "number" ? n.get("focusedValue").set({ [i]: t }) : t;
	return function(e) {
		s1.forEach((t) => e(t));
	}((e) => {
		(function(e, t) {
			return r1(e, 0) < r1(t, 0);
		})(e, r("minView")) && (a = a.set({ [e]: +(e === "day") }));
	}), a;
}, m1 = (e, t) => {
	if (!e || !("hour" in e)) return t;
	let n = "timeZone" in e, r = t;
	return "hour" in t || (r = n ? gp(mp(t), e.timeZone) : mp(t)), r.set({
		hour: e.hour,
		minute: e.minute,
		second: e.second,
		millisecond: e.millisecond
	});
};
function h1(e, t) {
	let { context: n, prop: r, computed: i } = e;
	if (!t) return;
	let a = p1(e, t);
	if (sg(n.get("focusedValue"), a)) return;
	let o = e_(i("visibleDuration"), r("locale"), r("min"), r("max"))({
		focusedDate: a,
		startDate: n.get("startValue")
	});
	n.set("startValue", o.startDate), n.set("focusedValue", o.focusedDate);
}
function g1(e, t) {
	let { context: n } = e;
	n.set("startValue", t.startDate), sg(n.get("focusedValue"), t.focusedDate) || n.set("focusedValue", t.focusedDate);
}
// ../../node_modules/.pnpm/@zag-js+date-picker@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-picker/dist/date-picker.parse.mjs
function _1(e) {
	return Array.isArray(e) ? e.map((e) => _1(e)) : e instanceof Date ? new dm(e.getFullYear(), e.getMonth() + 1, e.getDate()) : function(e) {
		let t = e.match(am);
		if (!t) throw om.test(e) ? Error(`Invalid ISO 8601 date string: ${e}. Use parseAbsolute() instead.`) : Error("Invalid ISO 8601 date string: " + e);
		let n = new dm(sm(t[1], 0, 9999), sm(t[2], 1, 12), 1);
		return n.day = sm(t[3], 1, n.calendar.getDaysInMonth(n)), n;
	}(e);
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/use-date-picker-context.js
var [v1, y1] = wr({
	name: "DatePickerContext",
	hookName: "useDatePickerContext",
	providerName: "<DatePickerProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-clear-trigger.svelte
b1 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function x1(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, b1), a = y1(), o = K(() => Q(a().getClearTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(x1, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-content.svelte
var S1 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function C1(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, S1), a = y1(), o = xa(), c = K(() => Q(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var u = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, d = D(), f = R(d), p = (e) => {
		X(e, J({ as: "div" }, () => B(c), {
			[s()]: l,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, m = K(() => !o().unmounted);
	return w(f, (e) => {
		B(m) && e(p);
	}), T(e, d), g(u);
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-context.svelte
function w1(e, t) {
	I(t, !0);
	let n = O(t, "render", 7), r = y1();
	var a = {
		get render() {
			return n();
		},
		set render(e) {
			n(e), i();
		}
	}, o = D(), s = R(o);
	return u(s, n, () => r), T(e, o), g(a);
}
r(C1, { ref: {} }, [], [], { mode: "open" }), r(w1, { render: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-control.svelte
var T1 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function E1(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, T1), a = y1(), o = K(() => Q(a().getControlProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(E1, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/use-date-picker-view-props-context.js
var [e0, t0] = wr({
	name: "DatePickerViewPropsContext",
	hookName: "useDatePickerViewPropsContext",
	providerName: "<DatePickerViewPropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-next-trigger.svelte
n0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function r0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, n0), a = y1(), o = t0(), s = K(() => Q(a().getNextTriggerProps(o()), r));
	return X(e, J({ as: "button" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(r0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-positioner.svelte
var i0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function a0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, i0), a = y1(), o = xa(), s = K(() => Q(a().getPositionerProps(), r));
	var c = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => B(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, f = K(() => !o().unmounted);
	return w(u, (e) => {
		B(f) && e(d);
	}), T(e, l), g(c);
}
r(a0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-prev-trigger.svelte
var o0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function s0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, o0), a = y1(), o = t0(), s = K(() => Q(a().getPrevTriggerProps(o()), r));
	return X(e, J({ as: "button" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(s0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-range-text.svelte
var c0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function l0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, c0), a = y1(), o = K(() => Q(a().getRangeTextProps(), r)), s = K(() => {
		let { start: e, end: t } = a().visibleRangeText;
		return li([e, t]).filter(Boolean).join(" - ");
	});
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		},
		children: (e, t) => {
			ae();
			var n = ue();
			U(() => E(n, B(s))), T(e, n);
		},
		$$slots: { default: !0 }
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(l0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/use-date-picker.svelte.js
var u0 = (e) => {
	let t = or(), n = gr(), r = K(() => {
		let r = ri(e);
		return {
			dir: n().dir,
			locale: n().locale,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = fr(f1, () => B(r)), a = K(() => (
	// ../../node_modules/.pnpm/@zag-js+date-picker@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-picker/dist/date-picker.connect.mjs
	function(e, t) {
		let { state: n, context: r, prop: i, send: a, computed: o, scope: s } = e, c = r.get("startValue"), l = o("endValue"), u = r.get("value"), d = r.get("focusedValue"), f = r.get("hoveredValue"), p = f ? w_([u[0], f]) : [], m = !!i("disabled"), h = !!i("readOnly"), g = !!i("invalid"), _ = o("isInteractive"), v = u.length === 0, y = i("min"), b = i("max"), x = i("locale"), S = i("timeZone"), C = i("startOfWeek"), w = n.matches("focused"), T = n.matches("open"), E = i("selectionMode") === "range", D = i("selectionMode") === "multiple", O = i("isDateUnavailable"), ee = i("maxSelectedDates"), k = D && ee != null && u.length >= ee, te = r.get("currentPlacement"), A = te ? Te(te) : void 0, ne = tt({
			...i("positioning"),
			placement: te
		}), j = function(e) {
			let t = o_.get(e);
			if (t != null) return t;
			let n = new Intl.DateTimeFormat(e).formatToParts(/* @__PURE__ */ new Date()).find((e) => e.type === "literal");
			return t = n ? n.value : "/", o_.set(e, t), t;
		}(x), M = nr(n1, i("translations"));
		function re(e = c) {
			let t = i("fixedWeeks") ? 6 : void 0;
			return function(e, t, n, r) {
				let i = _g(r), a = n ?? function(e, t, n) {
					let r = e.calendar.getDaysInMonth(e);
					return Math.ceil((uf(yf(e), t, n) + r) / 7);
				}(e, t, i);
				return [...Array(a).keys()].map((n) => yg(n, e, t, r));
			}(e, x, t, C);
		}
		function ie(e = {}) {
			let { format: t } = e;
			return bg(x, t, d).map((e, t) => {
				let n = t + 1;
				return {
					label: e,
					value: n,
					disabled: lg(d.set({ month: n }), y, b)
				};
			});
		}
		function N(e) {
			return cg(e, O, x, y, b);
		}
		function P(e) {
			let t = c ?? Eg(S, d.calendar);
			a({
				type: "FOCUS.SET",
				value: t.set({ month: e })
			});
		}
		function F(e) {
			let t = c ?? Eg(S, d.calendar);
			a({
				type: "FOCUS.SET",
				value: t.set({ year: e })
			});
		}
		function ae(e) {
			let { value: t, disabled: n } = e, r = d.set({ year: t }), i = !Tg(c.year, { strict: !0 }).includes(t), a = pi(t, y?.year, b?.year), o = E && T_(r, u), s = E && u[0] && sf(r, u[0]), l = E && u[1] && sf(r, u[1]), f = E && p.length > 0, m = f && T_(r, p), h = f && p[0] && sf(r, p[0]), g = f && p[1] && sf(r, p[1]), _ = {
				focused: d.year === e.value,
				selectable: !i && a,
				outsideRange: i,
				selected: !!u.find((e) => e && e.year === t),
				valueText: t.toString(),
				inRange: o || m,
				firstInRange: !!s,
				lastInRange: !!l,
				inHoveredRange: !!m,
				firstInHoveredRange: !!h,
				lastInHoveredRange: !!g,
				value: r,
				get disabled() {
					return n || !_.selectable;
				}
			};
			return _;
		}
		function I(e) {
			let { value: t, disabled: n } = e, r = d.set({ month: t }), i = mg(x, S, d), a = E && T_(r, u), o = E && u[0] && of(r, u[0]), s = E && u[1] && of(r, u[1]), c = E && p.length > 0, l = c && T_(r, p), f = c && p[0] && of(r, p[0]), m = c && p[1] && of(r, p[1]), h = {
				focused: d.month === e.value,
				selectable: !lg(r, y, b),
				selected: !!u.find((e) => e && e.month === t && e.year === d.year),
				valueText: i.format(r.toDate(S)),
				inRange: a || l,
				firstInRange: !!o,
				lastInRange: !!s,
				inHoveredRange: !!l,
				firstInHoveredRange: !!f,
				lastInHoveredRange: !!m,
				outsideRange: !1,
				value: r,
				get disabled() {
					return n || !h.selectable;
				}
			};
			return h;
		}
		function L(e) {
			let { value: t, disabled: n, visibleRange: r = o("visibleRange") } = e, a = pg(x, S, d), s = ug(o("visibleDuration")), c = i("outsideDaySelectable"), l = r.start.add(s).subtract({ days: 1 }), f = lg(t, r.start, l), m = E && T_(t, u), h = E && u[0] && af(t, u[0]), g = E && u[1] && af(t, u[1]), _ = E && p.length > 0, v = _ && T_(t, p), C = _ && p[0] && af(t, p[0]), w = _ && p[1] && af(t, p[1]), T = u.some((e) => e != null && af(t, e)), D = {
				invalid: lg(t, y, b),
				disabled: n || !c && f || lg(t, y, b) || k && !T,
				selected: T,
				unavailable: cg(t, O, x, y, b) && !n,
				outsideRange: f,
				today: function(e, t) {
					return af(e, ff(t));
				}(t, S),
				weekend: function(e, t) {
					let n = e.calendar.toJulianDay(e), r = Math.ceil(n + 1) % 7;
					r < 0 && (r += 7);
					let [i, a] = rp[ep(t)] || [6, 0];
					return r === i || r === a;
				}(t, x),
				value: t,
				valueText: a.format(t.toDate(S)),
				get focused() {
					return d != null && af(t, d) && (!D.outsideRange || c);
				},
				get selectable() {
					return !D.disabled && !D.unavailable;
				},
				inRange: m || v,
				firstInRange: h,
				lastInRange: g,
				inHoveredRange: v,
				firstInHoveredRange: C,
				lastInHoveredRange: w
			};
			return D;
		}
		return {
			focused: w,
			open: T,
			disabled: m,
			invalid: g,
			readOnly: h,
			inline: !!i("inline"),
			numOfMonths: i("numOfMonths"),
			showWeekNumbers: !!i("showWeekNumbers"),
			selectionMode: i("selectionMode"),
			maxSelectedDates: ee,
			isMaxSelected: k,
			view: r.get("view"),
			getRangePresetValue(e) {
				return c_(e, x, S);
			},
			getWeekNumber(e) {
				let t = e[0];
				return t ? xg(t, x) : 0;
			},
			getDaysInWeek(e, t = c) {
				return yg(e, t, x, C);
			},
			getOffset(e) {
				let t = c.add(e), n = l.add(e), r = mg(x, S, d);
				return {
					visibleRange: {
						start: t,
						end: n
					},
					weeks: re(t),
					visibleRangeText: {
						start: r.format(t.toDate(S)),
						end: r.format(n.toDate(S))
					}
				};
			},
			getMonthWeeks: re,
			isUnavailable: N,
			weeks: re(),
			weekDays: function(e, t, n, r) {
				let i = vg(e, r, t), a = [...Array(7).keys()], o = function(e, t) {
					let n = new hm(e, {
						weekday: "long",
						timeZone: t
					}), r = new hm(e, {
						weekday: "short",
						timeZone: t
					}), i = new hm(e, {
						weekday: "narrow",
						timeZone: t
					});
					return (e) => {
						let a = e instanceof Date ? e : e.toDate(t);
						return {
							value: e,
							short: r.format(a),
							long: n.format(a),
							narrow: i.format(a)
						};
					};
				}(r, n);
				return a.map((e) => o(i.add({ days: e })));
			}(c, C, S, x),
			visibleRangeText: o("visibleRangeText"),
			value: u,
			valueAsDate: u.filter((e) => e != null).map((e) => e.toDate(S)),
			valueAsString: o("valueAsString"),
			focusedValue: d,
			focusedValueAsDate: d?.toDate(S),
			focusedValueAsString: i("format")(d, {
				locale: x,
				timeZone: S
			}),
			visibleRange: o("visibleRange"),
			selectToday() {
				let e = ag(Eg(S, d.calendar), y, b);
				a({
					type: "VALUE.SET",
					value: [e]
				});
			},
			setValue(e) {
				let t = e.map((e) => ag(e, y, b));
				a({
					type: "VALUE.SET",
					value: t
				});
			},
			setTime(e, t = 0) {
				let n = Array.from(u), r = n[t];
				r && ("hour" in r || (r = mp(r)), r = r.set({
					hour: e.hour ?? ("hour" in r ? r.hour : 0),
					minute: e.minute ?? ("minute" in r ? r.minute : 0),
					second: e.second ?? ("second" in r ? r.second : 0),
					millisecond: e.millisecond ?? ("millisecond" in r ? r.millisecond : 0)
				}), n[t] = ag(r, y, b), a({
					type: "VALUE.SET",
					value: n
				}));
			},
			clearValue(e = {}) {
				let { focus: t = !0 } = e;
				a({
					type: "VALUE.CLEAR",
					focus: t
				});
			},
			setFocusedValue(e) {
				a({
					type: "FOCUS.SET",
					value: e
				});
			},
			setOpen(e) {
				i("inline") || n.matches("open") !== e && a({ type: e ? "OPEN" : "CLOSE" });
			},
			focusMonth: P,
			focusYear: F,
			getYears: function() {
				return (
				// ../../node_modules/.pnpm/@zag-js+date-utils@1.43.3_@internationalized+date@3.12.4/node_modules/@zag-js/date-utils/dist/date-year.mjs
				function(e) {
					let t = [];
					for (let n = e.from; n <= e.to; n += 1) t.push(n);
					return t;
				})(function(e, t, n) {
					let r = e.calendar;
					return {
						from: t?.year ?? hp(new dm(Sg, 1, 1), r).year,
						to: n?.year ?? hp(new dm(Cg, 12, 31), r).year
					};
				}(d, y, b)).map((e) => ({
					label: e.toString(),
					value: e,
					disabled: !pi(e, y?.year, b?.year)
				}));
			},
			getMonths: ie,
			getYearsGrid(e = {}) {
				let { columns: t = 1 } = e, n = Tg(c.year, { strict: !0 }).map((e) => ({
					label: e.toString(),
					value: e,
					disabled: !pi(e, y?.year, b?.year)
				}));
				return dr(n, t);
			},
			getDecade() {
				let e = Tg(c.year, { strict: !0 });
				return {
					start: e.at(0),
					end: e.at(-1)
				};
			},
			getMonthsGrid(e = {}) {
				let { columns: t = 1, format: n } = e;
				return dr(ie({ format: n }), t);
			},
			format(e, t = {
				month: "long",
				year: "numeric"
			}) {
				return new hm(x, {
					...t,
					calendar: e.calendar.identifier
				}).format(e.toDate(S));
			},
			setView(e) {
				a({
					type: "VIEW.SET",
					view: e
				});
			},
			goToNext() {
				a({
					type: "GOTO.NEXT",
					view: r.get("view")
				});
			},
			goToPrev() {
				a({
					type: "GOTO.PREV",
					view: r.get("view")
				});
			},
			getRootProps() {
				return t.element({
					...eg.root.attrs,
					dir: i("dir"),
					id: ((e) => e.ids?.root ?? `datepicker:${e.id}`)(s),
					"data-state": T ? "open" : "closed",
					"data-disabled": Z(m),
					"data-readonly": Z(h),
					"data-empty": Z(v)
				});
			},
			getLabelProps(e = {}) {
				let { index: n = 0 } = e;
				return t.label({
					...eg.label.attrs,
					id: ((e, t) => e.ids?.label?.(t) ?? `datepicker:${e.id}:label:${t}`)(s, n),
					dir: i("dir"),
					htmlFor: p_(s, n),
					"data-state": T ? "open" : "closed",
					"data-index": n,
					"data-disabled": Z(m),
					"data-readonly": Z(h)
				});
			},
			getControlProps() {
				return t.element({
					...eg.control.attrs,
					dir: i("dir"),
					id: f_(s),
					"data-disabled": Z(m),
					"data-placeholder-shown": Z(v)
				});
			},
			getRangeTextProps() {
				return t.element({
					...eg.rangeText.attrs,
					dir: i("dir")
				});
			},
			getContentProps() {
				return t.element({
					...eg.content.attrs,
					hidden: !T,
					dir: i("dir"),
					"data-state": T ? "open" : "closed",
					"data-placement": te,
					"data-side": A,
					"data-inline": Z(i("inline")),
					id: l_(s),
					tabIndex: -1,
					role: "application",
					"aria-roledescription": "datepicker",
					"aria-label": M.content
				});
			},
			getTableProps(e = {}) {
				let { view: n = "day", columns: r = n === "day" ? 7 : 4 } = e, o = function(e) {
					let { view: t = "day", id: n } = e;
					return [t, n].filter(Boolean).join(" ");
				}(e);
				return t.element({
					...eg.table.attrs,
					role: "grid",
					"data-columns": r,
					"aria-roledescription": function(e) {
						return ir(e, {
							year: "calendar decade",
							month: "calendar year",
							day: "calendar month"
						});
					}(n),
					id: ((e, t) => e.ids?.table?.(t) ?? `datepicker:${e.id}:table:${t}`)(s, o),
					"aria-readonly": un(h),
					"aria-disabled": un(m),
					"aria-multiselectable": un(i("selectionMode") !== "single"),
					"data-view": n,
					dir: i("dir"),
					tabIndex: -1,
					onKeyDown(e) {
						if (e.defaultPrevented || m) return;
						let t = {
							Enter() {
								_ && (n === "day" && N(d) || (n !== "month" || I({ value: d.month }).selectable) && (n !== "year" || ae({ value: d.year }).selectable) && a({
									type: "TABLE.ENTER",
									view: n,
									columns: r,
									focus: !0
								}));
							},
							ArrowLeft() {
								a({
									type: "TABLE.ARROW_LEFT",
									view: n,
									columns: r,
									focus: !0
								});
							},
							ArrowRight() {
								a({
									type: "TABLE.ARROW_RIGHT",
									view: n,
									columns: r,
									focus: !0
								});
							},
							ArrowUp() {
								a({
									type: "TABLE.ARROW_UP",
									view: n,
									columns: r,
									focus: !0
								});
							},
							ArrowDown() {
								a({
									type: "TABLE.ARROW_DOWN",
									view: n,
									columns: r,
									focus: !0
								});
							},
							PageUp(e) {
								a({
									type: "TABLE.PAGE_UP",
									larger: e.shiftKey,
									view: n,
									columns: r,
									focus: !0
								});
							},
							PageDown(e) {
								a({
									type: "TABLE.PAGE_DOWN",
									larger: e.shiftKey,
									view: n,
									columns: r,
									focus: !0
								});
							},
							Home() {
								a({
									type: "TABLE.HOME",
									view: n,
									columns: r,
									focus: !0
								});
							},
							End() {
								a({
									type: "TABLE.END",
									view: n,
									columns: r,
									focus: !0
								});
							}
						}[bn(e, { dir: i("dir") })];
						t && (t(e), e.preventDefault(), e.stopPropagation());
					},
					onPointerLeave() {
						a({ type: "TABLE.POINTER_LEAVE" });
					},
					onPointerDown() {
						a({
							type: "TABLE.POINTER_DOWN",
							view: n
						});
					},
					onPointerUp() {
						a({
							type: "TABLE.POINTER_UP",
							view: n
						});
					}
				});
			},
			getTableHeadProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.tableHead.attrs,
					"aria-hidden": !0,
					dir: i("dir"),
					"data-view": n,
					"data-disabled": Z(m)
				});
			},
			getTableHeaderProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.tableHeader.attrs,
					dir: i("dir"),
					"data-view": n,
					"data-disabled": Z(m)
				});
			},
			getTableBodyProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.tableBody.attrs,
					"data-view": n,
					"data-disabled": Z(m)
				});
			},
			getTableRowProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.tableRow.attrs,
					"aria-disabled": un(m),
					"data-disabled": Z(m),
					"data-view": n
				});
			},
			getWeekNumberHeaderCellProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.tableCell.attrs,
					scope: "col",
					"aria-label": M.weekColumnHeader,
					"data-view": n,
					"data-type": "week-number",
					"data-disabled": Z(m)
				});
			},
			getWeekNumberCellProps(e) {
				let { weekIndex: n, week: r } = e, i = r[0] ? xg(r[0], x) : 0;
				return t.element({
					...eg.tableCell.attrs,
					role: "rowheader",
					"aria-label": M.weekNumberCell?.(i),
					"data-view": "day",
					"data-week-index": n,
					"data-type": "week-number",
					"data-disabled": Z(m)
				});
			},
			getDayTableCellState: L,
			getDayTableCellProps(e) {
				let { value: n } = e, r = L(e);
				return t.element({
					...eg.tableCell.attrs,
					role: "gridcell",
					"aria-disabled": un(!r.selectable),
					"aria-selected": r.selected || r.inRange,
					"aria-invalid": un(r.invalid),
					"aria-current": r.today ? "date" : void 0,
					"data-value": n.toString()
				});
			},
			getDayTableCellTriggerProps(e) {
				let { value: n } = e, r = L(e);
				return t.element({
					...eg.tableCellTrigger.attrs,
					id: u_(s, n.toString()),
					role: "button",
					dir: i("dir"),
					tabIndex: m ? -1 : r.focused ? 0 : -1,
					"aria-label": M.dayCell(r),
					"aria-disabled": un(!r.selectable),
					"aria-invalid": un(r.invalid),
					"data-disabled": Z(!r.selectable),
					"data-selectable": Z(r.selectable),
					"data-selected": Z(r.selected),
					"data-value": n.toString(),
					"data-view": "day",
					"data-today": Z(r.today),
					"data-focus": Z(r.focused),
					"data-unavailable": Z(r.unavailable),
					"data-range-start": Z(r.firstInRange),
					"data-range-end": Z(r.lastInRange),
					"data-in-range": Z(r.inRange),
					"data-outside-range": Z(r.outsideRange),
					"data-weekend": Z(r.weekend),
					"data-in-hover-range": Z(r.inHoveredRange),
					"data-hover-range-start": Z(r.firstInHoveredRange),
					"data-hover-range-end": Z(r.lastInHoveredRange),
					onClick(e) {
						e.defaultPrevented || _ && r.selectable && a({
							type: "CELL.CLICK",
							cell: "day",
							value: n
						});
					},
					onPointerMove: E ? (e) => {
						if (e.pointerType === "touch" || !r.selectable) return;
						let t = !s.isActiveElement(e.currentTarget);
						f && function(e, t) {
							return cf(e.calendar, t.calendar) && af(e, t);
						}(n, f) || a({
							type: "CELL.POINTER_MOVE",
							cell: "day",
							value: n,
							focus: t,
							outsideRange: r.outsideRange
						});
					} : void 0
				});
			},
			getMonthTableCellState: I,
			getMonthTableCellProps(e) {
				let { value: n, columns: r } = e, a = I(e);
				return t.element({
					...eg.tableCell.attrs,
					dir: i("dir"),
					colSpan: r,
					role: "gridcell",
					"aria-selected": un(a.selected || a.inRange),
					"data-selected": Z(a.selected),
					"aria-disabled": un(!a.selectable),
					"data-value": n
				});
			},
			getMonthTableCellTriggerProps(e) {
				let { value: n } = e, r = I(e);
				return t.element({
					...eg.tableCellTrigger.attrs,
					id: u_(s, n.toString()),
					role: "button",
					dir: i("dir"),
					tabIndex: m ? -1 : r.focused ? 0 : -1,
					"aria-label": r.valueText,
					"aria-disabled": un(!r.selectable),
					"data-disabled": Z(!r.selectable),
					"data-selectable": Z(r.selectable),
					"data-selected": Z(r.selected),
					"data-value": n,
					"data-view": "month",
					"data-focus": Z(r.focused),
					"data-outside-range": Z(r.outsideRange),
					"data-range-start": Z(r.firstInRange),
					"data-range-end": Z(r.lastInRange),
					"data-in-range": Z(r.inRange),
					"data-in-hover-range": Z(r.inHoveredRange),
					"data-hover-range-start": Z(r.firstInHoveredRange),
					"data-hover-range-end": Z(r.lastInHoveredRange),
					onClick(e) {
						e.defaultPrevented || _ && r.selectable && a({
							type: "CELL.CLICK",
							cell: "month",
							value: n
						});
					},
					onPointerMove: E ? (e) => {
						if (e.pointerType === "touch" || !r.selectable) return;
						let t = !s.isActiveElement(e.currentTarget);
						f && r.value && of(r.value, f) || a({
							type: "CELL.POINTER_MOVE",
							cell: "month",
							value: r.value,
							focus: t
						});
					} : void 0
				});
			},
			getYearTableCellState: ae,
			getYearTableCellProps(e) {
				let { value: n, columns: r } = e, a = ae(e);
				return t.element({
					...eg.tableCell.attrs,
					dir: i("dir"),
					colSpan: r,
					role: "gridcell",
					"aria-selected": un(a.selected || a.inRange),
					"data-selected": Z(a.selected),
					"aria-disabled": un(!a.selectable),
					"data-value": n
				});
			},
			getYearTableCellTriggerProps(e) {
				let { value: n } = e, r = ae(e);
				return t.element({
					...eg.tableCellTrigger.attrs,
					id: u_(s, n.toString()),
					role: "button",
					dir: i("dir"),
					tabIndex: m ? -1 : r.focused ? 0 : -1,
					"aria-label": r.valueText,
					"aria-disabled": un(!r.selectable),
					"data-disabled": Z(!r.selectable),
					"data-selectable": Z(r.selectable),
					"data-selected": Z(r.selected),
					"data-value": n,
					"data-view": "year",
					"data-focus": Z(r.focused),
					"data-outside-range": Z(r.outsideRange),
					"data-range-start": Z(r.firstInRange),
					"data-range-end": Z(r.lastInRange),
					"data-in-range": Z(r.inRange),
					"data-in-hover-range": Z(r.inHoveredRange),
					"data-hover-range-start": Z(r.firstInHoveredRange),
					"data-hover-range-end": Z(r.lastInHoveredRange),
					onClick(e) {
						e.defaultPrevented || _ && r.selectable && a({
							type: "CELL.CLICK",
							cell: "year",
							value: n
						});
					},
					onPointerMove: E ? (e) => {
						if (e.pointerType === "touch" || !r.selectable) return;
						let t = !s.isActiveElement(e.currentTarget);
						f && r.value && sf(r.value, f) || a({
							type: "CELL.POINTER_MOVE",
							cell: "year",
							value: r.value,
							focus: t
						});
					} : void 0
				});
			},
			getNextTriggerProps(e = {}) {
				let { view: n = "day" } = e, r = m || !o("isNextVisibleRangeValid");
				return t.button({
					...eg.nextTrigger.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.nextTrigger?.(t) ?? `datepicker:${e.id}:next:${t}`)(s, n),
					type: "button",
					"aria-label": M.nextTrigger(n),
					disabled: r,
					"data-disabled": Z(r),
					onClick(e) {
						e.defaultPrevented || a({
							type: "GOTO.NEXT",
							view: n
						});
					}
				});
			},
			getPrevTriggerProps(e = {}) {
				let { view: n = "day" } = e, r = m || !o("isPrevVisibleRangeValid");
				return t.button({
					...eg.prevTrigger.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.prevTrigger?.(t) ?? `datepicker:${e.id}:prev:${t}`)(s, n),
					type: "button",
					"aria-label": M.prevTrigger(n),
					disabled: r,
					"data-disabled": Z(r),
					onClick(e) {
						e.defaultPrevented || a({
							type: "GOTO.PREV",
							view: n
						});
					}
				});
			},
			getClearTriggerProps() {
				return t.button({
					...eg.clearTrigger.attrs,
					id: d_(s),
					dir: i("dir"),
					type: "button",
					"aria-label": M.clearTrigger,
					hidden: !u.length,
					onClick(e) {
						e.defaultPrevented || _ && a({ type: "VALUE.CLEAR" });
					}
				});
			},
			getTriggerProps() {
				return t.button({
					...eg.trigger.attrs,
					id: m_(s),
					dir: i("dir"),
					type: "button",
					"data-placement": te,
					"data-side": A,
					"aria-label": M.trigger(T),
					"aria-controls": l_(s),
					"aria-expanded": T,
					"data-state": T ? "open" : "closed",
					"data-placeholder-shown": Z(v),
					"aria-haspopup": "grid",
					disabled: m,
					onClick(e) {
						e.defaultPrevented || _ && a({ type: "TRIGGER.CLICK" });
					}
				});
			},
			getViewProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.view.attrs,
					"data-view": n,
					hidden: r.get("view") !== n
				});
			},
			getViewTriggerProps(e = {}) {
				let { view: n = "day" } = e, r = o1(n, i("minView"), i("maxView")), o = r !== n, c = m || !o;
				return t.button({
					...eg.viewTrigger.attrs,
					"data-view": n,
					dir: i("dir"),
					id: ((e, t) => e.ids?.viewTrigger?.(t) ?? `datepicker:${e.id}:view:${t}`)(s, n),
					type: "button",
					disabled: c,
					"data-disabled": Z(c),
					"aria-label": M.viewTrigger(n, o ? r : void 0),
					onClick(e) {
						e.defaultPrevented || _ && a({
							type: "VIEW.TOGGLE",
							src: "viewTrigger"
						});
					}
				});
			},
			getViewControlProps(e = {}) {
				let { view: n = "day" } = e;
				return t.element({
					...eg.viewControl.attrs,
					"data-view": n,
					dir: i("dir")
				});
			},
			getInputProps(e = {}) {
				let { index: n = 0, fixOnBlur: r = !0 } = e;
				return t.input({
					...eg.input.attrs,
					id: p_(s, n),
					autoComplete: "off",
					autoCorrect: "off",
					spellCheck: "false",
					dir: i("dir"),
					name: i("name"),
					"data-index": n,
					"data-state": T ? "open" : "closed",
					"data-placeholder-shown": Z(v),
					readOnly: h,
					disabled: m,
					required: i("required"),
					"aria-invalid": un(g),
					"data-invalid": Z(g),
					placeholder: i("placeholder") || function(e) {
						return new hm(e).formatToParts(/* @__PURE__ */ new Date()).map((e) => e1[e.type] ?? e.value).join("");
					}(x),
					defaultValue: o("valueAsString")[n],
					onBeforeInput(e) {
						let { data: t } = ai(e);
						i_(t, j, x) || e.preventDefault();
					},
					onClick(e) {
						e.defaultPrevented || i("openOnClick") && _ && a({
							type: "OPEN",
							src: "input.click"
						});
					},
					onFocus() {
						a({
							type: "INPUT.FOCUS",
							index: n
						});
					},
					onBlur(e) {
						let t = e.currentTarget.value.trim();
						a({
							type: "INPUT.BLUR",
							value: t,
							index: n,
							fixOnBlur: r
						});
					},
					onKeyDown(e) {
						if (e.defaultPrevented || !_) return;
						let t = { Enter(e) {
							pn(e) || N(d) || e.currentTarget.value.trim() !== "" && a({
								type: "INPUT.ENTER",
								value: e.currentTarget.value,
								index: n
							});
						} }[e.key];
						t && (t(e), e.preventDefault());
					},
					onInput(e) {
						let t = e.currentTarget.value;
						a({
							type: "INPUT.CHANGE",
							value: a_(t, j, x),
							index: n
						});
					}
				});
			},
			getMonthSelectProps() {
				return t.select({
					...eg.monthSelect.attrs,
					id: g_(s),
					"aria-label": M.monthSelect,
					disabled: m,
					dir: i("dir"),
					defaultValue: c.month,
					onChange(e) {
						P(Number(e.currentTarget.value));
					}
				});
			},
			getYearSelectProps() {
				return t.select({
					...eg.yearSelect.attrs,
					id: __(s),
					disabled: m,
					"aria-label": M.yearSelect,
					dir: i("dir"),
					defaultValue: c.year,
					onChange(e) {
						F(Number(e.currentTarget.value));
					}
				});
			},
			getPositionerProps() {
				return t.element({
					id: h_(s),
					...eg.positioner.attrs,
					dir: i("dir"),
					style: ne.floating
				});
			},
			getPresetTriggerProps(e) {
				let n = Array.isArray(e.value) ? e.value : c_(e.value, x, S), r = n.filter((e) => e != null).map((e) => e.toDate(S).toDateString());
				return t.button({
					...eg.presetTrigger.attrs,
					"aria-label": M.presetTrigger(r),
					type: "button",
					onClick(e) {
						e.defaultPrevented || _ && a({
							type: "PRESET.CLICK",
							value: n
						});
					}
				});
			}
		};
	})(i, En));
	return () => B(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-root-provider.svelte
d0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"value"
]);
function f0(e, t) {
	I(t, !0);
	let n = O(t, "value", 7), r = W(t, d0), a = K(() => da(r)), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = _a(() => ({
		present: n()().open,
		...B(c)
	})), d = K(() => Q(n()().getRootProps(), B(l)));
	return v1(() => n()()), ya(u), X(e, J({ as: "div" }, () => B(d))), g({
		get value() {
			return n();
		},
		set value(e) {
			n(e), i();
		}
	});
}
r(f0, { value: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/use-date-picker-table-props-context.js
var [p0, m0] = wr({
	name: "DatePickerTablePropsContext",
	hookName: "useDatePickerTablePropsContext",
	providerName: "<DatePickerTablePropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table.svelte
h0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"columns"
]);
function g0(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "columns", 7), a = W(t, h0), o = y1(), s = t0(), c = K(() => ({
		id: n,
		columns: r(),
		...s()
	})), l = K(() => Q(o().getTableProps(B(c)), a));
	return p0(() => B(c)), X(e, J({ as: "table" }, () => B(l))), g({
		get columns() {
			return r();
		},
		set columns(e) {
			r(e), i();
		}
	});
}
r(g0, { columns: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-body.svelte
var _0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function v0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, _0), a = y1(), o = K(() => Q(a().getTableBodyProps(), r));
	return X(e, J({ as: "tbody" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(v0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-head.svelte
var y0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function b0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, y0), a = y1(), o = m0(), s = K(() => Q(a().getTableHeadProps(o()), r));
	return X(e, J({ as: "thead" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(b0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-row.svelte
var x0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function S0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, x0), a = y1(), o = m0(), s = K(() => Q(a().getTableRowProps(o()), r));
	return X(e, J({ as: "tr" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(S0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-trigger.svelte
var C0 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function w0(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, C0), a = y1(), o = K(() => Q(a().getTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(w0, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/use-date-picker-table-cell-props-context.js
var [T0, E0] = wr({
	name: "DatePickerTableCellPropsContext",
	hookName: "useDatePickerTableCellPropsContext",
	providerName: "<DatePickerTableCellPropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-cell.svelte
ev = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function tv(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ev), a = K(() => _r()(r, [
		"disabled",
		"value",
		"visibleRange",
		"columns"
	])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = y1(), d = t0(), f = K(() => () => ({
		day: u().getDayTableCellProps,
		month: u().getMonthTableCellProps,
		year: u().getYearTableCellProps
	})[d().view](B(c))), p = K(() => Q(B(f), B(l)));
	return T0(() => B(c)), X(e, J({ as: "td" }, () => B(p), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(tv, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-cell-trigger.svelte
var nv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function rv(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, nv), a = y1(), o = E0(), s = t0(), c = K(() => (0, {
		day: a().getDayTableCellTriggerProps,
		month: a().getMonthTableCellTriggerProps,
		year: a().getYearTableCellTriggerProps
	}[s().view])(o())), l = K(() => Q(B(c), r));
	return X(e, J({ as: "button" }, () => B(l), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(rv, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-table-header.svelte
var iv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function av(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, iv), a = y1(), o = m0(), s = K(() => Q(a().getTableHeaderProps(o()), r));
	return X(e, J({ as: "th" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(av, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-view.svelte
var ov = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sv(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ov), a = K(() => _r()(r, ["view"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = y1(), d = K(() => Q(u().getViewProps(B(c)), B(l)));
	return e0(() => B(c)), X(e, J({ as: "div" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(sv, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-view-control.svelte
var cv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function lv(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, cv), a = y1(), o = t0(), s = K(() => Q(a().getViewControlProps(o()), r));
	return X(e, J({ as: "div" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(lv, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/date-picker/date-picker-view-trigger.svelte
var uv = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function dv(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, uv), a = y1(), o = t0(), s = K(() => Q(a().getViewTriggerProps(o()), r));
	return X(e, J({ as: "button" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(dv, { ref: {} }, [], [], { mode: "open" });
// src/kit/DateField.svelte
var fv = (e, t = v) => {
	var n = pv(), r = P(n);
	U(() => x(r, "d", t())), T(e, n);
}, pv = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-1voin8a\"><path></path></svg>"), mv = n("<input data-scope=\"date-picker\" autocomplete=\"off\" spellcheck=\"false\" class=\"svelte-1voin8a\"/>"), hv = n("<span id=\"af-described\" hidden=\"\"> </span>"), gv = n("<!> <span part=\"separator\" class=\"separator svelte-1voin8a\" aria-hidden=\"true\">–</span> <!>", 1), _v = n("<input part=\"input\" data-scope=\"date-picker\" autocomplete=\"off\" spellcheck=\"false\" class=\"svelte-1voin8a\"/>"), vv = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-1voin8a\"><path d=\"M8 2v4\"></path><path d=\"M16 2v4\"></path><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"></rect><path d=\"M3 10h18\"></path></svg>"), yv = n("<!> <!>", 1), bv = n("<!> <!> <!>", 1), xv = n("<!> <!> <!> <footer class=\"svelte-1voin8a\"><button type=\"button\" part=\"today\" class=\"af-button ghost sm\"> </button> <!></footer>", 1), Sv = n("<div class=\"af-kit\"><!> <!></div>"), Cv = {
	hash: "svelte-1voin8a",
	code: ":host {display:inline-block;max-width:100%;vertical-align:middle;}input.svelte-1voin8a {flex:1;min-width:0;width:8.5em;padding:0;border:0;outline:none;background:transparent;color:inherit;font:inherit;}input.svelte-1voin8a::placeholder {color:var(--k-muted);opacity:1;}.separator.svelte-1voin8a {flex:none;color:var(--k-muted);}footer.svelte-1voin8a {display:flex;justify-content:space-between;gap:8px;margin-top:8px;}[data-scope='date-picker'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='date-picker'][hidden] {display:none !important;}[data-scope='date-picker'][data-part='control'] {position:relative;display:flex;align-items:center;box-sizing:border-box;width:100%;height:36px;padding:4px 36px 4px 12px;border:1px solid var(--k-input);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 30%, transparent) calc(var(--k-dark, 0) * 100%), transparent);box-shadow:0 1px 2px 0 rgb(0 0 0 / 0.05);font-size:16px;line-height:24px;transition:color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}\n  @media (min-width: 48rem) {[data-scope='date-picker'][data-part='control'] {font-size:14px;line-height:20px;} }[data-scope='date-picker'][data-part='control']:has(input:focus-visible) {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='date-picker'][data-part='control'][data-disabled] {opacity:0.5;cursor:not-allowed;}[data-scope='date-picker'][data-part='control'].range {gap:8px;height:auto;padding:0;border:0;border-radius:0;background:none;box-shadow:none;transition:none;}[data-scope='date-picker'][data-part='control'].range:has(input:focus-visible) {box-shadow:none;}[data-scope='date-picker'][data-part='control'].range input.svelte-1voin8a {box-sizing:border-box;flex:1 1 auto;width:calc(8.5em + 26px);height:36px;min-height:0;padding:4px 12px;border:1px solid var(--k-input);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 30%, transparent) calc(var(--k-dark, 0) * 100%), transparent);box-shadow:0 1px 2px 0 rgb(0 0 0 / 0.05);transition:color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}[data-scope='date-picker'][data-part='control'].range input.svelte-1voin8a:last-of-type {width:calc(8.5em + 50px);padding-right:36px;}[data-scope='date-picker'][data-part='control'].range input.svelte-1voin8a:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='date-picker'][data-part='trigger'] {position:absolute;top:50%;right:4px;display:flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0 solid var(--k-line);border-radius:4px;background:transparent;color:var(--k-muted);outline:none;cursor:pointer;transform:translateY(-50%);}[data-scope='date-picker'][data-part='trigger'] svg.svelte-1voin8a {width:14px;height:14px;pointer-events:none;}\n  @media (hover: hover) {[data-scope='date-picker'][data-part='trigger']:not(:disabled):hover {background-color:var(--k-muted-bg);color:color-mix(in oklab, var(--k-fg) 55%, var(--k-muted));} }[data-scope='date-picker'][data-part='trigger']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[data-scope='date-picker'][data-part='trigger']:disabled {opacity:0.5;pointer-events:none;}[data-scope='date-picker'][data-part='content'] {padding:12px;outline:none;}.af-button.icon[data-scope='date-picker'][data-part='prev-trigger'], .af-button.icon[data-scope='date-picker'][data-part='next-trigger'] {padding-inline:12px;}[data-scope='date-picker'][data-part='view-control'] {display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:16px;}[data-scope='date-picker'][data-part='table'] {border-collapse:collapse;}[data-scope='date-picker'][data-part='table-header'] {padding:0;color:var(--k-muted);font-size:0.8rem;font-weight:400;}[data-scope='date-picker'][data-part='table-cell'] {padding:8px 0 0;text-align:center;}[data-scope='date-picker'][data-part='table-cell-trigger'] {display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:32px;height:32px;padding:0;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background:transparent;color:inherit;outline:none;font:inherit;font-size:14px;font-weight:400;line-height:1;cursor:pointer;-webkit-user-select:none;user-select:none;transition:background-color 100ms cubic-bezier(0.2, 0, 0, 1), color 100ms cubic-bezier(0.2, 0, 0, 1), box-shadow 100ms cubic-bezier(0.2, 0, 0, 1);}[data-scope='date-picker'][data-part='table-cell-trigger'][data-view='month'], [data-scope='date-picker'][data-part='table-cell-trigger'][data-view='year'] {width:auto;min-width:56px;padding:0 8px;}[data-scope='date-picker'][data-part='table-cell-trigger'][data-today] {background-color:var(--k-accent);color:var(--k-accent-fg);}[data-scope='date-picker'][data-part='table-cell-trigger'][data-outside-range] {color:var(--k-muted);}\n  @media (hover: hover) {[data-scope='date-picker'][data-part='table-cell-trigger']:hover:not([data-disabled], [data-selected]) {background-color:color-mix(in oklab, var(--k-accent) calc(100% - var(--k-dark, 0) * 50%), transparent);color:var(--k-accent-fg);}\n  }[data-scope='date-picker'][data-part='table-cell-trigger'][data-in-range]:not([data-selected]) {border-radius:0;background-color:var(--k-accent);color:var(--k-accent-fg);}[data-scope='date-picker'][data-part='table-cell-trigger'][data-selected] {background-color:var(--k-primary);color:var(--k-primary-fg);}[data-scope='date-picker'][data-part='table-cell-trigger']:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}[data-scope='date-picker'][data-part='table-cell-trigger'][data-disabled]:not([data-outside-range]) {opacity:0.5;color:var(--k-muted);cursor:not-allowed;}\n  @media (prefers-reduced-motion: reduce) {[data-scope='date-picker'][data-part='control'] input.svelte-1voin8a, [data-scope='date-picker'][data-part='control'], [data-scope='date-picker'][data-part='table-cell-trigger'] {transition:none;} }\n  @media (forced-colors: active) {[data-scope='date-picker'][data-part='control']:has(input:focus-visible), [data-scope='date-picker'][data-part='trigger']:focus-visible,\n    [data-scope='date-picker'][data-part='table-cell-trigger']:focus-visible,\n    [data-scope='date-picker'][data-part='content']:focus-visible,\n    [data-scope='date-picker'][data-part='control'].range input.svelte-1voin8a:focus-visible {outline:2px solid;outline-offset:2px;}[data-scope='date-picker'][data-part='table-cell-trigger'][data-in-range]:not([data-selected]) {border:1px dashed CanvasText;}[data-scope='date-picker'][data-part='table-cell-trigger'][data-selected] {forced-color-adjust:none;background-color:Highlight;color:HighlightText;}[data-scope='date-picker'][data-part='table-cell-trigger'][data-today]:not([data-selected]) {border:1px solid CanvasText;}\n  }"
};
function wv(e, t) {
	let n = M();
	I(t, !0), l(e, Cv);
	let r = (e, t = v) => {
		var n = mv();
		de(n), te(n, (e) => {
			t() === "start" ? Y(xt, e, !0) : Y(St, e, !0);
		}, () => t() === "start" ? B(xt) : B(St)), U(() => {
			x(n, "part", `input ${t() ?? ""}`), x(n, "data-part", B(ut) || B(Tt) && (B(ht) || B(wt).start || B(wt).end) ? void 0 : "input"), h(n, t() === "start" ? B(tt) : B(nt)), x(n, "placeholder", f() || "dd/mm/yyyy"), x(n, "aria-label", m() ? `${m()}: ${t() === "start" ? B(G).rangeStart : B(G).rangeEnd}` : t() === "start" ? B(G).rangeStart : B(G).rangeEnd), x(n, "aria-describedby", B(tn) ? "af-described" : void 0), x(n, "aria-invalid", L() ? "true" : void 0), x(n, "aria-required", k() ? "true" : void 0), n.readOnly = !!A(), n.disabled = B(en);
		}), se("keydown", n, (e) => {
			e.key === "Enter" && !e.isComposing && (e.preventDefault(), pn(t()));
		}), se("input", n, () => B(wt)[t()] = !0), F("blur", n, () => pn(t())), T(e, n);
	}, a = O(t, "value", 7, null), o = O(t, "locale", 7, null), s = O(t, "min", 7, null), u = O(t, "max", 7, null), d = O(t, "clearable", 7, !1), f = O(t, "placeholder", 7, null), m = O(t, "label", 7, null), _ = O(t, "disabled", 7, !1), y = O(t, "strings", 7, null), S = O(t, "name", 7, null), k = O(t, "required", 7, !1), A = O(t, "readonly", 7, !1), re = O(t, "description", 7, null), ie = O(t, "error", 7, null), L = O(t, "invalid", 7, !1), z = O(t, "range", 7, !1), H = O(t, "start", 7, null), oe = O(t, "end", 7, null), ce = O(t, "format", 7, null), le = t.$$host, W = _e(le), G = K(() => sr(o(), y() ?? void 0)), fe = K(() => st(o()) ? "vi-VN" : "en-GB"), pe = K(() => po(a())), ge = K(() => po(s())), ve = K(() => po(u())), ye = K(() => !z() && function(e) {
		return _o(e) !== null;
	}(ce()) ? ce() : null), be = (e) => B(ye) ? function(e, t) {
		let n = _o(t), r = po(e);
		if (!n || !r) return null;
		let i = {
			YYYY: r.slice(0, 4),
			MM: r.slice(5, 7),
			DD: r.slice(8, 10)
		};
		return n.tokens.map((e, t) => i[e] + (n.between[t] ?? "")).join("");
	}(e, B(ye)) ?? "" : ho(e, o()), xe = (e) => (B(ye) ? function(e, t) {
		let n = _o(t);
		if (!n) return null;
		let r = n.tokens.map((e, t) => (e === "YYYY" ? "(\\d{4})" : n.between[t - 1] === "" || n.between[t] === "" ? "(\\d{2})" : "(\\d{1,2})") + (n.between[t] ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(""), i = RegExp(`^${r}$`).exec(e.trim());
		if (!i) return null;
		let a = (e) => Number(i[n.tokens.indexOf(e) + 1]);
		return fo(a("YYYY"), a("MM"), a("DD"));
	}(e, B(ye)) : null) ?? po(e.trim()), Se = K(() => B(pe) ? be(B(pe)) : ""), Ce = q(!1);
	j(() => {
		B(Se), B(ye), Y(Ce, !1);
	}), j(() => {
		le.toggleAttribute("data-unparsed", B(Ce));
	});
	let we = K(() => B(pe) !== null && (B(ge) !== null && B(pe) < B(ge) || B(ve) !== null && B(pe) > B(ve))), Te = K(() => B(pe) && !B(we) ? [_1(B(pe))] : []), Ee = K(() => po(H())), et = K(() => po(oe())), tt = K(() => B(Ee) ? ho(B(Ee), o()) : ""), nt = K(() => B(et) ? ho(B(et), o()) : ""), ct = K(() => B(Ee) !== null && ln(B(Ee))), lt = K(() => B(et) !== null && ln(B(et))), ut = K(() => B(ct) || B(lt)), ft = q(null), mt = K(() => B(ft) ?? (B(ut) ? [] : B(Ee) && B(et) ? [_1(B(Ee)), _1(B(et))] : B(Ee) ? [_1(B(Ee))] : [])), ht = K(() => z() && !B(ft) && B(Ee) === null && B(et) !== null), gt = K(() => z() ? B(mt) : B(Te)), _t = K(() => z() ? B(Ee) !== null || B(et) !== null : B(we)), vt = q(!1), yt = q(null), bt = q(null), xt = q(null), St = q(null), Ct = q(!1), wt = q(ee({
		start: !1,
		end: !1
	})), Tt = q(!1);
	j(() => {
		B(gt), B(fe), Y(Tt, !0), z() && !B(ft) && ne(mn);
		let e = requestAnimationFrame(() => e = requestAnimationFrame(() => Y(Tt, !1)));
		return () => cancelAnimationFrame(e);
	}), j(() => me(B(yt), B(vt), le));
	let Et = q(!1), en = K(() => !!_() || B(Et)), tn = K(() => [re(), ie()].filter(Boolean).join(" ")), nn = (e) => e !== null && B(ge) !== null && e < B(ge), rn = (e) => e !== null && B(ve) !== null && e > B(ve), an = K(() => z() ? k() && B(Ee) === null && B(et) === null ? { valueMissing: !0 } : nn(B(Ee)) || nn(B(et)) ? { rangeUnderflow: !0 } : rn(B(Ee)) || rn(B(et)) ? { rangeOverflow: !0 } : {} : B(Ce) ? { badInput: !0 } : k() && B(pe) === null ? { valueMissing: !0 } : nn(B(pe)) ? { rangeUnderflow: !0 } : rn(B(pe)) ? { rangeOverflow: !0 } : {}), on = K(() => "badInput" in B(an) ? at(rt(B(G), "badDate"), { format: B(ye) ?? "" }) : "valueMissing" in B(an) ? rt(B(G), "valueMissing") : "rangeUnderflow" in B(an) ? at(rt(B(G), "rangeUnderflow"), { min: ho(B(ge), o()) }) : "rangeOverflow" in B(an) ? at(rt(B(G), "rangeOverflow"), { max: ho(B(ve), o()) }) : ""), sn = K(() => z() ? B(Ee) === null && B(et) === null ? null : `${B(Ee) ?? ""}/${B(et) ?? ""}` : B(pe)), cn = K(() => z() ? !B(ct) && B(lt) ? B(St) : B(xt) : B(bt));
	j(() => br(le, {
		name: S(),
		value: B(sn),
		validity: B(an),
		message: B(on),
		anchor: B(cn)
	})), dt(le, {
		reset() {
			if (z()) {
				let e = {
					start: po(le.getAttribute("start")),
					end: po(le.getAttribute("end"))
				};
				(e.start !== B(Ee) || e.end !== B(et)) && he(le, "change", e);
				return;
			}
			let e = po(le.getAttribute("value"));
			e !== B(pe) && he(le, "change", { value: e });
		},
		disabled(e) {
			Y(Et, e, !0);
		}
	});
	function ln(e) {
		return B(ge) !== null && e < B(ge) || B(ve) !== null && e > B(ve);
	}
	function un(e) {
		let t = e !== null && ln(e);
		return (t ? B(Ce) : e !== B(pe) || B(Ce)) && he(le, "change", { value: t ? B(pe) : e }), !t && (B(Ce) && B(bt) && (B(bt).value = B(Se)), Y(Ce, !1), !0);
	}
	function dn() {
		if (!B(bt) || !B(Ct)) return;
		Y(Ct, !1);
		let e = B(bt).value.trim();
		if (B(ye)) {
			let t = e === "" ? null : xe(e);
			if (e !== "" && t === null) {
				Y(Ce, !0), he(le, "unparsed", { text: B(bt).value });
				return;
			}
			un(t), Y(Ce, !1), B(bt).value = B(Se);
			return;
		}
		let t = e === "" ? d() ? null : void 0 : mo(e) ?? void 0;
		t !== void 0 && t !== B(pe) && un(t), B(bt).value = B(Se);
	}
	function fn(e, t) {
		return e !== null && e !== B(Ee) && ln(e) || t !== null && t !== B(et) && ln(t) || e !== null && t !== null && t < e ? !1 : ((e !== B(Ee) || t !== B(et)) && he(le, "change", {
			start: e,
			end: t
		}), !0);
	}
	function pn(e) {
		let t = B(e === "start" ? xt : St);
		if (!t || !B(wt)[e]) return;
		B(wt)[e] = !1;
		let n = t.value.trim(), r = n === "" ? null : mo(n);
		(n === "" || r !== null) && (e === "start" ? fn(r, B(et)) : fn(B(Ee), r)), t.value = B(e === "start" ? tt : nt);
	}
	function mn() {
		B(xt) && !B(wt).start && (B(xt).value = B(tt)), B(St) && !B(wt).end && (B(St).value = B(nt));
	}
	function hn(e) {
		let t = vo();
		e().setFocusedValue(_1(t)), requestAnimationFrame(() => le.shadowRoot?.querySelector(`[data-part="table-cell-trigger"][data-view="day"][data-value="${t}"]`)?.focus());
	}
	function gn(e) {
		e().setOpen(!1), le.shadowRoot?.querySelector("[part=\"trigger\"]")?.focus();
	}
	let _n = u0(() => ({
		id: n,
		dir: W,
		getRootNode: () => le.shadowRoot,
		value: B(gt),
		locale: B(fe),
		selectionMode: z() ? "range" : "single",
		min: B(ge) ? _1(B(ge)) : void 0,
		max: B(ve) ? _1(B(ve)) : void 0,
		disabled: B(en),
		readOnly: !!A(),
		fixedWeeks: !0,
		positioning: {
			strategy: "fixed",
			placement: "bottom-start"
		},
		format: (e) => be(e.toString()),
		translations: {
			trigger: (e) => e ? B(G).closeCalendar : B(G).openCalendar,
			content: B(G).calendar,
			clearTrigger: B(G).clear,
			dayCell: (e) => at(e.selected ? B(G).selectedDate : B(G).chooseDate, { date: e.valueText }),
			viewTrigger: (e, t) => at(t ? B(G).switchView : B(G).currentView, { view: ((e) => e === "month" ? B(G).viewMonth : e === "year" ? B(G).viewYear : B(G).viewDay)(t ?? e) }),
			prevTrigger: (e) => e === "day" ? B(G).previousMonth : e === "month" ? B(G).previousYear : B(G).previousDecade,
			nextTrigger: (e) => e === "day" ? B(G).nextMonth : e === "month" ? B(G).nextYear : B(G).nextDecade
		},
		onValueChange: (e) => z() ? function(e) {
			let [t, n] = e;
			t && (n ? (Y(ft, null), fn(t.toString(), n.toString())) : Y(ft, [t], !0));
		}(e.value) : un(e.value[0]?.toString() ?? null),
		onOpenChange: (e) => {
			if (Y(vt, e.open, !0), !e.open) B(ft) && (_n().clearValue({ focus: !1 }), _n().setFocusedValue(B(ft)[0])), Y(ft, null);
			else if (B(ye) && B(bt)) {
				let e = xe(B(bt).value);
				e && _n().setFocusedValue(_1(e));
			}
		}
	}));
	var vn = {
		get value() {
			return a();
		},
		set value(e = null) {
			a(e), i();
		},
		get locale() {
			return o();
		},
		set locale(e = null) {
			o(e), i();
		},
		get min() {
			return s();
		},
		set min(e = null) {
			s(e), i();
		},
		get max() {
			return u();
		},
		set max(e = null) {
			u(e), i();
		},
		get clearable() {
			return d();
		},
		set clearable(e = !1) {
			d(e), i();
		},
		get placeholder() {
			return f();
		},
		set placeholder(e = null) {
			f(e), i();
		},
		get label() {
			return m();
		},
		set label(e = null) {
			m(e), i();
		},
		get disabled() {
			return _();
		},
		set disabled(e = !1) {
			_(e), i();
		},
		get strings() {
			return y();
		},
		set strings(e = null) {
			y(e), i();
		},
		get name() {
			return S();
		},
		set name(e = null) {
			S(e), i();
		},
		get required() {
			return k();
		},
		set required(e = !1) {
			k(e), i();
		},
		get readonly() {
			return A();
		},
		set readonly(e = !1) {
			A(e), i();
		},
		get description() {
			return re();
		},
		set description(e = null) {
			re(e), i();
		},
		get error() {
			return ie();
		},
		set error(e = null) {
			ie(e), i();
		},
		get invalid() {
			return L();
		},
		set invalid(e = !1) {
			L(e), i();
		},
		get range() {
			return z();
		},
		set range(e = !1) {
			z(e), i();
		},
		get start() {
			return H();
		},
		set start(e = null) {
			H(e), i();
		},
		get end() {
			return oe();
		},
		set end(e = null) {
			oe(e), i();
		},
		get format() {
			return ce();
		},
		set format(e = null) {
			ce(e), i();
		}
	}, yn = yv(), bn = R(yn);
	vr(bn, {});
	var xn = N(bn, 2);
	return Sr(xn, {
		value: () => le.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return W;
				},
				children: (e, t) => {
					var n = Sv(), i = V(n), a = (e) => {
						var t = hv(), n = P(t, !0);
						U(() => E(n, B(tn))), T(e, t);
					};
					w(i, (e) => {
						B(tn) && e(a);
					});
					var o = N(i, 2);
					b(o, () => f0, (e, t) => {
						t(e, {
							get value() {
								return _n;
							},
							children: (e, t) => {
								var n = yv(), i = R(n);
								{
									let e = K(() => z() ? "range" : void 0);
									b(i, () => E1, (t, n) => {
										n(t, {
											part: "control",
											get class() {
												return B(e);
											},
											children: (e, t) => {
												var n = yv(), i = R(n), a = (e) => {
													var t = gv(), n = R(t);
													r(n, () => "start");
													var i = N(n, 4);
													r(i, () => "end"), T(e, t);
												}, o = (e) => {
													var t = _v();
													de(t), te(t, (e) => Y(bt, e), () => B(bt)), U(() => {
														x(t, "data-part", B(we) || B(Tt) && B(Ct) ? void 0 : "input"), h(t, B(Se)), x(t, "placeholder", f() || B(ye) || "dd/mm/yyyy"), x(t, "aria-label", m() || f() || void 0), x(t, "aria-describedby", B(tn) ? "af-described" : void 0), x(t, "aria-invalid", L() || B(Ce) ? "true" : void 0), x(t, "aria-required", k() ? "true" : void 0), t.readOnly = !!A(), t.disabled = B(en);
													}), se("keydown", t, (e) => {
														e.key === "Enter" && !e.isComposing && (e.preventDefault(), dn());
													}), se("input", t, () => Y(Ct, !0)), F("blur", t, dn), T(e, t);
												};
												w(i, (e) => {
													z() ? e(a) : e(o, -1);
												});
												var s = N(i, 2);
												b(s, () => w0, (e, t) => {
													t(e, {
														part: "trigger",
														children: (e, t) => {
															var n = vv();
															T(e, n);
														},
														$$slots: { default: !0 }
													});
												}), T(e, n);
											},
											$$slots: { default: !0 }
										});
									});
								}
								var a = N(i, 2);
								b(a, () => a0, (e, t) => {
									t(e, {
										popover: "manual",
										get ref() {
											return B(yt);
										},
										set ref(e) {
											Y(yt, e, !0);
										},
										children: (e, t) => {
											var n = D(), r = R(n);
											b(r, () => C1, (e, t) => {
												t(e, {
													class: "af-overlay date",
													part: "content",
													children: (e, t) => {
														var n = D(), r = R(n);
														{
															let e = (e, t = v) => {
																var n = xv(), r = R(n);
																b(r, () => sv, (e, n) => {
																	n(e, {
																		view: "day",
																		children: (e, n) => {
																			var r = yv(), i = R(r);
																			b(i, () => lv, (e, t) => {
																				t(e, {
																					children: (e, t) => {
																						var n = bv(), r = R(n);
																						b(r, () => s0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m15 18-6-6 6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var i = N(r, 2);
																						b(i, () => dv, (e, t) => {
																							t(e, {
																								class: "af-button ghost sm",
																								children: (e, t) => {
																									var n = D(), r = R(n);
																									b(r, () => l0, (e, t) => {
																										t(e, {});
																									}), T(e, n);
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var a = N(i, 2);
																						b(a, () => r0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m9 18 6-6-6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, n);
																					},
																					$$slots: { default: !0 }
																				});
																			});
																			var a = N(i, 2);
																			b(a, () => g0, (e, n) => {
																				n(e, {
																					children: (e, n) => {
																						var r = yv(), i = R(r);
																						b(i, () => b0, (e, n) => {
																							n(e, {
																								children: (e, n) => {
																									var r = D(), i = R(r);
																									b(i, () => S0, (e, n) => {
																										n(e, {
																											children: (e, n) => {
																												var r = D(), i = R(r);
																												C(i, 17, () => t()().weekDays, c, (e, t) => {
																													var n = D(), r = R(n);
																													b(r, () => av, (e, n) => {
																														n(e, {
																															children: (e, n) => {
																																ae();
																																var r = ue();
																																U(() => E(r, B(t).narrow)), T(e, r);
																															},
																															$$slots: { default: !0 }
																														});
																													}), T(e, n);
																												}), T(e, r);
																											},
																											$$slots: { default: !0 }
																										});
																									}), T(e, r);
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var a = N(i, 2);
																						b(a, () => v0, (e, n) => {
																							n(e, {
																								children: (e, n) => {
																									var r = D(), i = R(r);
																									C(i, 17, () => t()().weeks, c, (e, n, r) => {
																										var i = D(), a = R(i);
																										b(a, () => S0, (e, n) => {
																											n(e, {
																												children: (e, n) => {
																													var i = D(), a = R(i);
																													C(a, 17, () => t()().getDaysInWeek(r), (e) => e.toString(), (e, t) => {
																														var n = D(), r = R(n);
																														b(r, () => tv, (e, n) => {
																															n(e, {
																																get value() {
																																	return B(t);
																																},
																																children: (e, n) => {
																																	var r = D(), i = R(r);
																																	b(i, () => rv, (e, n) => {
																																		n(e, {
																																			children: (e, n) => {
																																				ae();
																																				var r = ue();
																																				U(() => E(r, B(t).day)), T(e, r);
																																			},
																																			$$slots: { default: !0 }
																																		});
																																	}), T(e, r);
																																},
																																$$slots: { default: !0 }
																															});
																														}), T(e, n);
																													}), T(e, i);
																												},
																												$$slots: { default: !0 }
																											});
																										}), T(e, i);
																									}), T(e, r);
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, r);
																					},
																					$$slots: { default: !0 }
																				});
																			}), T(e, r);
																		},
																		$$slots: { default: !0 }
																	});
																});
																var i = N(r, 2);
																b(i, () => sv, (e, n) => {
																	n(e, {
																		view: "month",
																		children: (e, n) => {
																			var r = yv(), i = R(r);
																			b(i, () => lv, (e, t) => {
																				t(e, {
																					children: (e, t) => {
																						var n = bv(), r = R(n);
																						b(r, () => s0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m15 18-6-6 6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var i = N(r, 2);
																						b(i, () => dv, (e, t) => {
																							t(e, {
																								class: "af-button ghost sm",
																								children: (e, t) => {
																									var n = D(), r = R(n);
																									b(r, () => l0, (e, t) => {
																										t(e, {});
																									}), T(e, n);
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var a = N(i, 2);
																						b(a, () => r0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m9 18 6-6-6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, n);
																					},
																					$$slots: { default: !0 }
																				});
																			});
																			var a = N(i, 2);
																			b(a, () => g0, (e, n) => {
																				n(e, {
																					children: (e, n) => {
																						var r = D(), i = R(r);
																						b(i, () => v0, (e, n) => {
																							n(e, {
																								children: (e, n) => {
																									var r = D(), i = R(r);
																									C(i, 17, () => t()().getMonthsGrid({
																										columns: 4,
																										format: "short"
																									}), c, (e, t) => {
																										var n = D(), r = R(n);
																										b(r, () => S0, (e, n) => {
																											n(e, {
																												children: (e, n) => {
																													var r = D(), i = R(r);
																													C(i, 17, () => B(t), (e) => e.value, (e, t) => {
																														var n = D(), r = R(n);
																														b(r, () => tv, (e, n) => {
																															n(e, {
																																get value() {
																																	return B(t).value;
																																},
																																children: (e, n) => {
																																	var r = D(), i = R(r);
																																	b(i, () => rv, (e, n) => {
																																		n(e, {
																																			children: (e, n) => {
																																				ae();
																																				var r = ue();
																																				U(() => E(r, B(t).label)), T(e, r);
																																			},
																																			$$slots: { default: !0 }
																																		});
																																	}), T(e, r);
																																},
																																$$slots: { default: !0 }
																															});
																														}), T(e, n);
																													}), T(e, r);
																												},
																												$$slots: { default: !0 }
																											});
																										}), T(e, n);
																									}), T(e, r);
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, r);
																					},
																					$$slots: { default: !0 }
																				});
																			}), T(e, r);
																		},
																		$$slots: { default: !0 }
																	});
																});
																var a = N(i, 2);
																b(a, () => sv, (e, n) => {
																	n(e, {
																		view: "year",
																		children: (e, n) => {
																			var r = yv(), i = R(r);
																			b(i, () => lv, (e, t) => {
																				t(e, {
																					children: (e, t) => {
																						var n = bv(), r = R(n);
																						b(r, () => s0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m15 18-6-6 6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var i = N(r, 2);
																						b(i, () => dv, (e, t) => {
																							t(e, {
																								class: "af-button ghost sm",
																								children: (e, t) => {
																									var n = D(), r = R(n);
																									b(r, () => l0, (e, t) => {
																										t(e, {});
																									}), T(e, n);
																								},
																								$$slots: { default: !0 }
																							});
																						});
																						var a = N(i, 2);
																						b(a, () => r0, (e, t) => {
																							t(e, {
																								class: "af-button ghost icon sm",
																								children: (e, t) => {
																									fv(e, () => "m9 18 6-6-6-6");
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, n);
																					},
																					$$slots: { default: !0 }
																				});
																			});
																			var a = N(i, 2);
																			b(a, () => g0, (e, n) => {
																				n(e, {
																					children: (e, n) => {
																						var r = D(), i = R(r);
																						b(i, () => v0, (e, n) => {
																							n(e, {
																								children: (e, n) => {
																									var r = D(), i = R(r);
																									C(i, 17, () => t()().getYearsGrid({ columns: 4 }), c, (e, t) => {
																										var n = D(), r = R(n);
																										b(r, () => S0, (e, n) => {
																											n(e, {
																												children: (e, n) => {
																													var r = D(), i = R(r);
																													C(i, 17, () => B(t), (e) => e.value, (e, t) => {
																														var n = D(), r = R(n);
																														b(r, () => tv, (e, n) => {
																															n(e, {
																																get value() {
																																	return B(t).value;
																																},
																																children: (e, n) => {
																																	var r = D(), i = R(r);
																																	b(i, () => rv, (e, n) => {
																																		n(e, {
																																			children: (e, n) => {
																																				ae();
																																				var r = ue();
																																				U(() => E(r, B(t).label)), T(e, r);
																																			},
																																			$$slots: { default: !0 }
																																		});
																																	}), T(e, r);
																																},
																																$$slots: { default: !0 }
																															});
																														}), T(e, n);
																													}), T(e, r);
																												},
																												$$slots: { default: !0 }
																											});
																										}), T(e, n);
																									}), T(e, r);
																								},
																								$$slots: { default: !0 }
																							});
																						}), T(e, r);
																					},
																					$$slots: { default: !0 }
																				});
																			}), T(e, r);
																		},
																		$$slots: { default: !0 }
																	});
																});
																var o = N(a, 2), s = V(o), l = P(s, !0), u = N(s, 2), f = (e) => {
																	var n = D(), r = R(n);
																	b(r, () => x1, (e, n) => {
																		n(e, J({
																			part: "clear",
																			class: "af-button ghost sm"
																		}, () => B(_t) ? { hidden: !1 } : {}, {
																			onclick: () => {
																				z() ? fn(null, null) : B(we) && un(null), gn(t());
																			},
																			children: (e, t) => {
																				ae();
																				var n = ue();
																				U(() => E(n, B(G).clear)), T(e, n);
																			},
																			$$slots: { default: !0 }
																		}));
																	}), T(e, n);
																};
																w(u, (e) => {
																	d() && e(f);
																}), p(o), U((e) => {
																	s.disabled = e, E(l, B(G).today);
																}, [() => ln(vo())]), se("click", s, () => {
																	z() ? hn(t()) : un(vo()) && gn(t());
																}), T(e, n);
															};
															b(r, () => w1, (t, n) => {
																n(t, {
																	render: e,
																	$$slots: { render: !0 }
																});
															});
														}
														T(e, n);
													},
													$$slots: { default: !0 }
												});
											}), T(e, n);
										},
										$$slots: { default: !0 }
									});
								}), T(e, n);
							},
							$$slots: { default: !0 }
						});
					}), p(n), T(e, n);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, yn), g(vn);
}
z([
	"keydown",
	"input",
	"click"
]), r(wv, {
	value: {
		attribute: "value",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	min: {
		attribute: "min",
		type: "String"
	},
	max: {
		attribute: "max",
		type: "String"
	},
	clearable: {
		attribute: "clearable",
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
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	},
	range: {
		attribute: "range",
		type: "Boolean"
	},
	start: {
		attribute: "start",
		type: "String"
	},
	end: {
		attribute: "end",
		type: "String"
	},
	format: {
		attribute: "format",
		type: "String"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, lt);
// src/kit/tooltip-escape.ts
function Tv(e, t) {
	return t.composedPath().some((t) => t instanceof HTMLElement && t.localName === "af-tooltip" && t.dataset.raised === "true" && e.contains(t));
}
// src/kit/Dialog.svelte
var Ev = n("<header class=\"svelte-gp7kvq\"><!> <button type=\"button\" part=\"close\" class=\"svelte-gp7kvq\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-gp7kvq\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></header> <div part=\"body\" class=\"svelte-gp7kvq\"><!></div> <footer part=\"actions\" class=\"svelte-gp7kvq\"><!></footer>", 1), ey = n("<dialog><!></dialog>"), ty = n("<!> <!>", 1), ny = {
	hash: "svelte-gp7kvq",
	code: ":host {display:contents;}dialog.svelte-gp7kvq {border:0;padding:0;background:transparent;max-width:calc(100vw - 32px);overflow:visible;}dialog.svelte-gp7kvq::backdrop {background:rgb(0 0 0 / 0.5);}header.svelte-gp7kvq {display:flex;flex:none;align-items:center;padding-right:24px;}[part='body'].svelte-gp7kvq {display:flex;flex:1 1 auto;flex-direction:column;min-height:0;margin:-4px -16px;}[part='body'].svelte-gp7kvq [data-scope='scroll-area'][data-part='viewport'] {padding:4px 16px;overscroll-behavior:contain;}footer.svelte-gp7kvq {display:flex;flex:none;flex-wrap:wrap;justify-content:flex-end;gap:8px;}footer[hidden].svelte-gp7kvq {display:none;}[part='close'].svelte-gp7kvq {position:absolute;top:16px;right:16px;display:flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;border:0 solid var(--k-line);border-radius:2px;background:transparent;color:inherit;opacity:0.7;outline:none;cursor:pointer;transition:opacity 150ms cubic-bezier(0.4, 0, 0.2, 1);}[part='close'].svelte-gp7kvq svg:where(.svelte-gp7kvq) {flex:none;width:16px;height:16px;pointer-events:none;}\n  @media (hover: hover) {[part='close'].svelte-gp7kvq:hover {opacity:1;} }[part='close'].svelte-gp7kvq:focus-visible {box-shadow:0 0 0 2px var(--k-bg), 0 0 0 4px var(--k-focus-border);}[data-scope='dialog'][data-part='content'] {position:relative;display:flex;flex-direction:column;gap:16px;width:calc(100vw - 32px);max-height:calc(100dvh - 64px);padding:24px;border-radius:var(--k-radius);background-color:var(--k-bg);color:var(--k-fg);outline:none;box-shadow:0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);}[data-scope='dialog'][data-part='title'] {margin:0;font-size:18px;font-weight:600;line-height:1;}\n  @media (min-width: 40rem) {[data-scope='dialog'][data-part='content'] {max-width:512px;} }\n  @media not (min-width: 40rem) {footer.svelte-gp7kvq {flex-direction:column-reverse;} }dialog[data-placement='end'].svelte-gp7kvq {inset:0 0 0 auto;height:100dvh;max-width:none;max-height:none;margin:0;}[data-scope='dialog'][data-part='content'][data-placement='end'] {width:min(75vw, 384px);max-width:none;height:100%;max-height:none;padding:0;border:0 solid var(--k-line);border-left-width:1px;border-radius:0;}[data-scope='dialog'][data-part='content'][data-placement='end'] header.svelte-gp7kvq {box-sizing:border-box;padding:16px 40px 16px 16px;}[data-scope='dialog'][data-part='content'][data-placement='end'] [part='body'].svelte-gp7kvq {margin:-4px 0;}[data-scope='dialog'][data-part='content'][data-placement='end']:has(> footer[hidden]) [part='body'].svelte-gp7kvq {margin-bottom:0;}[data-scope='dialog'][data-part='content'][data-placement='end'] footer.svelte-gp7kvq {box-sizing:border-box;flex-direction:column;justify-content:normal;margin-top:auto;padding:16px;}[data-scope='dialog'][data-part='content'][data-placement='end'] [data-scope='dialog'][data-part='title'] {font-size:16px;line-height:24px;}\n  @keyframes af-dialog-slide-in { from { transform: translateX(100%); } }\n  @media (prefers-reduced-motion: no-preference) {[data-scope='dialog'][data-part='content'][data-placement='end'] { animation: af-dialog-slide-in 500ms cubic-bezier(0.4, 0, 0.2, 1);}\n  }\n  @media (prefers-reduced-motion: reduce) {[part='close'].svelte-gp7kvq {transition:none;} }\n  @media (forced-colors: active) {[part='close'].svelte-gp7kvq:focus-visible, [data-scope='dialog'][data-part='content']:focus-visible {outline:2px solid;outline-offset:2px;}\n  }"
};
function ry(e, t) {
	I(t, !0), l(e, ny);
	let n = O(t, "open", 7, !1), r = O(t, "heading", 7, ""), a = O(t, "placement", 7, "center"), o = O(t, "locale", 7, null), s = O(t, "strings", 7, null), c = t.$$host, u = K(() => sr(o(), s() ?? void 0)), d = K(() => a() === "end" ? "end" : "center"), f = q(null), m = "escape", h = q(null), _ = q(null), y = q(!1), S = be(c);
	j(() => S(B(f), !!n()));
	let C = null, w = null, ee = (e) => !(e instanceof Node && ge(c, e)) && ve(c);
	j(() => {
		if (n() && B(f)) return k(c.ownerDocument, "pointerdown", (e) => {
			e !== w && e.button === 0 && e.pointerType !== "touch" && ee(e.composedPath()[0] ?? null) && (C = e, he(c, "close", { reason: "outside" }));
		}, { capture: !0 });
	}), j(() => {
		let e = B(h)?.querySelector("slot");
		if (!e) return;
		let t = () => Y(y, e.assignedNodes().length > 0);
		return t(), k(e, "slotchange", t);
	});
	var A = {
		get open() {
			return n();
		},
		set open(e = !1) {
			n(e), i();
		},
		get heading() {
			return r();
		},
		set heading(e = "") {
			r(e), i();
		},
		get placement() {
			return a();
		},
		set placement(e = "center") {
			a(e), i();
		},
		get locale() {
			return o();
		},
		set locale(e = null) {
			o(e), i();
		},
		get strings() {
			return s();
		},
		set strings(e = null) {
			s(e), i();
		}
	}, ne = ty(), M = R(ne);
	vr(M, {});
	var re = N(M, 2);
	return Sr(re, {
		value: () => c.shadowRoot,
		children: (e, i) => {
			var a = D(), o = R(a);
			b(o, () => Ei, (e, i) => {
				i(e, {
					get open() {
						return !!n();
					},
					set open(e) {},
					modal: !1,
					preventScroll: !0,
					closeOnInteractOutside: !0,
					onEscapeKeyDown: (e) => {
						Tv(c, e) ? e.preventDefault() : aa(e) && e.defaultPrevented ? he(c, "close", { reason: "escape" }) : m = "escape";
					},
					onInteractOutside: (e) => {
						e.detail.originalEvent === C || !ee(e.detail.target) ? e.preventDefault() : (w = e.detail.originalEvent, m = "outside");
					},
					onOpenChange: (e) => {
						e.open || (he(c, "close", { reason: m }), m = "escape");
					},
					children: (e, n) => {
						var i = D(), a = R(i);
						{
							let e = (e, n = v) => {
								var i = ey(), a = (e) => e.preventDefault();
								ie(i, (e) => ({
									...e,
									class: "af-kit",
									"data-placement": B(d),
									oncancel: a
								}), [() => n()()], void 0, void 0, "svelte-gp7kvq");
								var o = V(i);
								b(o, () => ea, (e, n) => {
									n(e, {
										part: "content",
										class: "af-overlay dialog",
										"aria-modal": "true",
										get "data-placement"() {
											return B(d);
										},
										children: (e, n) => {
											var i = Ev(), a = R(i), o = V(a);
											b(o, () => ta, (e, t) => {
												t(e, {
													part: "heading",
													get ref() {
														return B(_);
													},
													set ref(e) {
														Y(_, e, !0);
													},
													children: (e, t) => {
														ae();
														var n = ue();
														U(() => E(n, r() ?? "")), T(e, n);
													},
													$$slots: { default: !0 }
												});
											});
											var s = N(o, 2);
											p(a);
											var l = N(a, 2), d = V(l);
											{
												let e = K(() => ({
													element: B(_),
													text: r() ?? ""
												}));
												bi(d, {
													get heading() {
														return B(e);
													},
													children: (e, n) => {
														var r = D(), i = R(r);
														fe(i, t, "default", {}, null), T(e, r);
													},
													$$slots: { default: !0 }
												});
											}
											p(l);
											var f = N(l, 2), m = V(f);
											fe(m, t, "actions", {}, null), p(f), te(f, (e) => Y(h, e), () => B(h)), U(() => {
												x(s, "aria-label", B(u).close), x(f, "hidden", !B(y));
											}), se("click", s, () => he(c, "close", { reason: "close-button" })), T(e, i);
										},
										$$slots: { default: !0 }
									});
								}), p(i), te(i, (e) => Y(f, e), () => B(f)), T(e, i);
							};
							b(a, () => Ti, (t, n) => {
								n(t, {
									asChild: e,
									$$slots: { asChild: !0 }
								});
							});
						}
						T(e, i);
					},
					$$slots: { default: !0 }
				});
			}), T(e, a);
		},
		$$slots: { default: !0 }
	}), T(e, ne), g(A);
}
z(["click"]), r(ry, {
	open: { type: "Boolean" },
	heading: {
		attribute: "heading",
		type: "String"
	},
	placement: {
		attribute: "placement",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, ["default", "actions"], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-context.js
var [iy, ay] = wr({
	name: "MenuContext",
	hookName: "useMenuContext",
	providerName: "<MenuProvider />",
	strict: !1
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-item-context.js
[oy, sy] = wr({
	name: "MenuItemContext",
	hookName: "useMenuItemContext",
	providerName: "<MenuItemProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-option-item-props-context.js
[cy, ly] = wr({
	name: "MenuItemPropsContext",
	hookName: "useMenuItemPropsContext",
	providerName: "<MenuItemPropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-checkbox-item.svelte
uy = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"checked"
]);
function dy(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = O(t, "checked", 15), a = W(t, uy), s = K(() => _r()(a, [
		"checked",
		"closeOnSelect",
		"disabled",
		"onCheckedChange",
		"value",
		"valueText"
	])), c = K(() => o(B(s), 2)), l = K(() => B(c)[0]), u = K(() => B(c)[1]), d = K(() => ({
		...B(l),
		type: "checkbox",
		checked: r(),
		onCheckedChange(e) {
			r() !== void 0 && r(e), B(l).onCheckedChange?.(e);
		}
	})), f = ay(), p = K(() => Q(f().getOptionItemProps(B(d)), B(u))), m = K(() => f().getOptionItemState(B(d)));
	return cy(() => B(d)), oy(() => B(m)), X(e, J({ as: "div" }, () => B(p), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		},
		get checked() {
			return r();
		},
		set checked(e) {
			r(e), i();
		}
	});
}
r(dy, {
	ref: {},
	checked: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-content.svelte
var fy = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function py(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, fy), a = ay(), o = xa(), c = K(() => Q(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var u = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, d = D(), f = R(d), p = (e) => {
		X(e, J({
			as: "div",
			[s()]: l
		}, () => B(c), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, m = K(() => !o().unmounted);
	return w(f, (e) => {
		B(m) && e(p);
	}), T(e, d), g(u);
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-context.svelte
function my(e, t) {
	I(t, !0);
	let n = O(t, "render", 7), r = ay();
	var a = {
		get render() {
			return n();
		},
		set render(e) {
			n(e), i();
		}
	}, o = D(), s = R(o);
	return u(s, n, () => r), T(e, o), g(a);
}
r(py, { ref: {} }, [], [], { mode: "open" }), r(my, { render: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-item-group-context.js
var [hy, gy] = wr({
	name: "MenuItemGroupContext",
	hookName: "useMenuItemGroupContext",
	providerName: "<MenuItemGroupProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-item-group-label.svelte
_y = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function vy(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, _y), a = ay(), o = gy(), s = K(() => Q(a().getItemGroupLabelProps({ htmlFor: o().id }), r));
	return X(e, J({ as: "div" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(vy, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-item-group.svelte
var yy = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function by(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = W(t, yy), o = ay(), s = K(() => ({
		id: n,
		...a
	})), c = K(() => Q(o().getItemGroupProps(B(s)), a));
	return hy(() => B(s)), X(e, J({ as: "div" }, () => B(c), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		}
	});
}
r(by, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-item-indicator.svelte
var xy = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function Sy(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, xy), a = ay(), o = ly(), s = K(() => Q(a().getItemIndicatorProps(o()), r));
	return X(e, J({ as: "div" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(Sy, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-item.svelte
var Cy = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function wy(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, Cy), a = K(() => _r()(r, [
		"closeOnSelect",
		"disabled",
		"value",
		"valueText",
		"onSelect"
	])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = ay(), d = K(() => Q(u().getItemProps(B(c)), B(l))), f = K(() => u().getItemState(B(c)));
	return j(() => u().addItemListener({
		id: B(f).id,
		onSelect: B(c).onSelect
	})), cy(() => B(c)), oy(() => B(f)), X(e, J({ as: "div" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(wy, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-positioner.svelte
var Ty = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function Ey(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, Ty), a = ay(), o = xa(), s = K(() => Q(a().getPositionerProps(), r));
	var c = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => B(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, f = K(() => !o().unmounted);
	return w(u, (e) => {
		B(f) && e(d);
	}), T(e, l), g(c);
}
r(Ey, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-radio-item-group.svelte
var e2 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"value"
]);
function t2(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "value", 15), s = W(t, e2), c = K(() => _r()(s, [
		"id",
		"onValueChange",
		"value"
	])), l = K(() => o(B(c), 2)), u = K(() => B(l)[0]), d = K(() => B(l)[1]), f = ay(), p = K(() => ({
		id: B(u).id ?? n,
		value: a(),
		onValueChange(e) {
			a(e.value), B(u)?.onValueChange?.(e);
		}
	})), m = K(() => Q(f().getItemGroupProps({ id: B(p).id }), B(d)));
	return hy(() => B(p)), X(e, J({ as: "div" }, () => B(m), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get value() {
			return a();
		},
		set value(e) {
			a(e), i();
		}
	});
}
r(t2, {
	ref: {},
	value: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-radio-item.svelte
var n2 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function r2(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, n2), a = K(() => _r()(r, [
		"closeOnSelect",
		"disabled",
		"value",
		"valueText"
	])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = ay(), d = gy(), f = K(() => ({
		...B(c),
		checked: d().value === B(c).value,
		type: "radio",
		onCheckedChange: () => d().onValueChange?.({ value: B(c).value })
	})), p = K(() => Q(u().getOptionItemProps(B(f)), B(l))), m = K(() => u().getOptionItemState(B(f)));
	return cy(() => B(f)), oy(() => B(m)), X(e, J({ as: "div" }, () => B(p), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(r2, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-machine-context.js
var [i2, a2] = wr({
	name: "MenuMachineContext",
	hookName: "useMenuMachineContext",
	providerName: "<MenuMachineProvider />",
	strict: !1
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu-trigger-item-context.js
[o2, s2] = wr({
	name: "MenuTriggerItemContext",
	hookName: "useMenuTriggerItemContext",
	providerName: "<MenuTriggerItemProvider />",
	strict: !1
}), c2 = xn("menu").parts("arrow", "arrowTip", "content", "contextTrigger", "indicator", "item", "itemGroup", "itemGroupLabel", "itemIndicator", "itemText", "positioner", "separator", "trigger", "triggerItem").build(), 
// ../../node_modules/.pnpm/@zag-js+menu@1.43.3/node_modules/@zag-js/menu/dist/menu.dom.mjs
l2 = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `menu:${e.id}:trigger:${t}` : `menu:${e.id}:trigger` : yt(n) ? n(t) : n;
}, u2 = (e, t) => {
	let n = e.ids?.contextTrigger;
	return n == null ? t ? `menu:${e.id}:ctx-trigger:${t}` : `menu:${e.id}:ctx-trigger` : yt(n) ? n(t) : n;
}, d2 = (e) => e.ids?.content ?? `menu:${e.id}:content`, f2 = (e) => e.ids?.positioner ?? `menu:${e.id}:popper`, p2 = (e, t) => `${e.id}/${t}`, m2 = (e) => e?.dataset.value ?? null, h2 = (e, t) => e.ids?.groupLabel?.(t) ?? `menu:${e.id}:group-label:${t}`, g2 = (e) => e.getById(d2(e)), _2 = (e) => e.getById(f2(e)), v2 = (e) => e.getById(l2(e)), y2 = (e) => oo(e.getRootNode(), `[data-scope="menu"][data-part="trigger"]${ei(e.id)}`), b2 = (e) => oo(e.getRootNode(), `[data-scope="menu"][data-part="context-trigger"]${ei(e.id)}`), x2 = (e, t) => t == null ? v2(e) ?? y2(e)[0] : e.getById(l2(e, t)), S2 = (e) => {
	let t = `[role^="menuitem"]${ei(d2(e))}:not([data-disabled])`;
	return oo(g2(e), t);
}, C2 = (e) => lr(S2(e)), w2 = (e) => an(S2(e)), T2 = (e, t) => t ? e.id === t || e.dataset.value === t : !1, E2 = (e, t) => {
	let n = S2(e), r = n.findIndex((e) => T2(e, t.value));
	return ln(n, r, { loop: t.loop ?? t.loopFocus });
}, e4 = (e, t) => {
	let n = S2(e), r = n.findIndex((e) => T2(e, t.value));
	return en(n, r, { loop: t.loop ?? t.loopFocus });
}, t4 = (e, t) => {
	let n = S2(e), r = n.find((e) => T2(e, t.value));
	return tl(n, {
		state: t.typeaheadState,
		key: t.key,
		activeId: r?.id ?? null
	});
}, n4 = (e) => xr(e) && (e.dataset.disabled === "" || e.hasAttribute("disabled")), r4 = (e) => !!e?.getAttribute("role")?.startsWith("menuitem") && !!e?.hasAttribute("data-controls"), i4 = "menu:select";
function a4(e) {
	let t = d2(e);
	return g2(e) ?? e.getDoc().getElementById(t);
}
function o4(e, t) {
	if (!xr(e)) return !1;
	for (let n in t) {
		let r = t[n], i = a4(r.scope);
		if (i && Et(i, e)) return !0;
		let a = r.refs.get("children");
		if (Object.keys(a).length > 0 && o4(e, a)) return !0;
	}
	return !1;
}
// ../../node_modules/.pnpm/@zag-js+rect-utils@1.43.3/node_modules/@zag-js/rect-utils/dist/rect.mjs
var s4 = (e, t) => ({
	x: e,
	y: t
});
function c4(e, t) {
	let { x: n, y: r } = t, i = !1;
	for (let t = 0, a = e.length - 1; t < e.length; a = t++) {
		let o = e[t].x, s = e[t].y, c = e[a].x, l = e[a].y;
		s > r != l > r && n < (c - o) * (r - s) / (l - s) + o && (i = !i);
	}
	return i;
}
// ../../node_modules/.pnpm/@zag-js+menu@1.43.3/node_modules/@zag-js/menu/dist/menu.utils.mjs
function l4(e) {
	let t = e.parent;
	for (; t && t.context.get("isSubmenu");) t = t.refs.get("parent");
	t?.send({ type: "CLOSE" });
}
function u4(e, t) {
	e && (e.refs.set("pointerRoutingLocked", t), e.context.set("pointerRoutingMode", t ? "locked" : "interactive"));
}
function d4(e) {
	let t = e.context.get("highlightedValue");
	if (!t) return !1;
	let n = e.refs.get("children");
	for (let e in n) {
		let r = n[e];
		if (r.state.hasTag("open") && l2(r.scope) === t) return !0;
	}
	return !1;
}
// ../../node_modules/.pnpm/@zag-js+menu@1.43.3/node_modules/@zag-js/menu/dist/menu.machine.mjs
var { not: f4, and: p4, or: m4 } = it(), h4 = Sn({
	props({ props: e }) {
		return {
			closeOnSelect: !0,
			typeahead: !0,
			composite: !0,
			loopFocus: !1,
			navigate(e) {
				xc(e.node);
			},
			...e,
			positioning: {
				placement: "bottom-start",
				gutter: 8,
				...e.positioning
			}
		};
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "idle";
	},
	context({ bindable: e, prop: t, scope: n }) {
		return {
			highlightedValue: e(() => ({
				defaultValue: t("defaultHighlightedValue") || null,
				value: t("highlightedValue"),
				onChange(e) {
					t("onHighlightChange")?.({ highlightedValue: e });
				}
			})),
			lastHighlightedValue: e(() => ({ defaultValue: null })),
			currentPlacement: e(() => ({ defaultValue: void 0 })),
			intentPolygon: e(() => ({ defaultValue: null })),
			anchorPoint: e(() => ({
				defaultValue: null,
				hash(e) {
					return `x: ${e?.x}, y: ${e?.y}`;
				}
			})),
			isSubmenu: e(() => ({ defaultValue: !1 })),
			triggerValue: e(() => ({
				defaultValue: t("defaultTriggerValue") ?? null,
				value: t("triggerValue"),
				onChange(e) {
					let r = t("onTriggerValueChange");
					r && r({
						value: e,
						triggerElement: x2(n, e)
					});
				}
			})),
			pointerRoutingMode: e(() => ({ defaultValue: "interactive" }))
		};
	},
	refs() {
		return {
			parent: null,
			children: {},
			pointerRoutingLocked: !1,
			typeaheadState: { ...tl.defaultOptions },
			positioningOverride: {}
		};
	},
	computed: {
		isRtl: ({ prop: e }) => e("dir") === "rtl",
		isTypingAhead: ({ refs: e }) => e.get("typeaheadState").keysSoFar !== "",
		highlightedId: ({ context: e, scope: t, refs: n }) => function(e, t, n) {
			let r = Object.keys(e).length > 0;
			if (!t) return null;
			if (!r) return p2(n, t);
			for (let n in e) {
				let r = l2(e[n].scope);
				if (r === t) return r;
			}
			return p2(n, t);
		}(n.get("children"), e.get("highlightedValue"), t)
	},
	watch({ track: e, action: t, context: n, prop: r }) {
		e([() => n.get("isSubmenu")], () => {
			t(["setSubmenuPlacement"]);
		}), e([() => n.hash("anchorPoint")], () => {
			n.get("anchorPoint") && t(["reposition"]);
		}), e([() => r("open")], () => {
			t(["toggleVisibility"]);
		});
	},
	on: {
		"TRIGGER_VALUE.SET": { actions: [
			"setTriggerValue",
			"setAnchorPoint",
			"reposition",
			"focusMenu"
		] },
		"PARENT.SET": { actions: ["setParentMenu"] },
		"CHILD.SET": { actions: ["setChildMenu"] },
		OPEN: [{
			guard: "isOpenControlled",
			actions: ["setTriggerValue", "invokeOnOpen"]
		}, {
			target: "open",
			actions: ["setTriggerValue", "invokeOnOpen"]
		}],
		OPEN_AUTOFOCUS: [{
			guard: "isOpenControlled",
			actions: ["setTriggerValue", "invokeOnOpen"]
		}, {
			target: "open",
			actions: [
				"setTriggerValue",
				"highlightFirstItem",
				"invokeOnOpen"
			]
		}],
		CLOSE: [{
			guard: "isOpenControlled",
			actions: ["invokeOnClose", "releaseParentRoutingLock"]
		}, {
			target: "closed",
			actions: [
				"invokeOnClose",
				"releaseParentRoutingLock",
				"focusTrigger"
			]
		}],
		"HIGHLIGHTED.RESTORE": { actions: ["restoreHighlightedItem"] },
		"HIGHLIGHTED.SET": { actions: ["setHighlightedItem"] },
		"HIGHLIGHTED.SUGGEST": { actions: ["suggestHighlightedItem"] }
	},
	states: {
		idle: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": { target: "open" },
				"CONTROLLED.CLOSE": { target: "closed" },
				CONTEXT_MENU_START: {
					target: "opening:contextmenu",
					actions: ["setAnchorPoint", "setTriggerValue"]
				},
				CONTEXT_MENU: [{
					guard: "isOpenControlled",
					actions: [
						"setAnchorPoint",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}, {
					target: "open",
					actions: [
						"setAnchorPoint",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}],
				TRIGGER_CLICK: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}, {
					target: "open",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}],
				TRIGGER_FOCUS: {
					guard: f4("isSubmenu"),
					target: "closed"
				},
				TRIGGER_POINTERMOVE: {
					guard: "isSubmenu",
					target: "opening"
				}
			}
		},
		"opening:contextmenu": {
			tags: ["closed"],
			effects: ["waitForLongPress"],
			on: {
				"CONTROLLED.OPEN": {
					target: "open",
					actions: ["reposition"]
				},
				"CONTROLLED.CLOSE": {
					target: "closed",
					actions: ["focusTrigger"]
				},
				CONTEXT_MENU_CANCEL: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					target: "closed",
					actions: [
						"invokeOnClose",
						"releaseParentRoutingLock",
						"focusTrigger"
					]
				}],
				"LONG_PRESS.OPEN": [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setTriggerValue",
						"invokeOnOpen",
						"reposition"
					]
				}]
			}
		},
		opening: {
			tags: ["closed"],
			effects: ["waitForOpenDelay"],
			on: {
				"CONTROLLED.OPEN": { target: "open" },
				"CONTROLLED.CLOSE": {
					target: "closed",
					actions: ["focusTrigger"]
				},
				BLUR: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					target: "closed",
					actions: [
						"invokeOnClose",
						"releaseParentRoutingLock",
						"focusTrigger"
					]
				}],
				TRIGGER_POINTERLEAVE: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					target: "closed",
					actions: [
						"invokeOnClose",
						"releaseParentRoutingLock",
						"focusTrigger"
					]
				}],
				"DELAY.OPEN": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["invokeOnOpen"]
				}]
			}
		},
		closing: {
			tags: ["open"],
			effects: [
				"trackPointerMove",
				"trackInteractOutside",
				"waitForCloseDelay"
			],
			on: {
				"CONTROLLED.OPEN": { target: "open" },
				"CONTROLLED.CLOSE": {
					target: "closed",
					actions: ["focusParentMenu", "restoreParentHighlightedItem"]
				},
				MENU_POINTERENTER: {
					target: "open",
					actions: ["clearIntentPolygon"]
				},
				POINTER_MOVED_AWAY_FROM_SUBMENU: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					target: "closed",
					actions: ["focusParentMenu", "restoreParentHighlightedItem"]
				}],
				"DELAY.CLOSE": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					target: "closed",
					actions: [
						"focusParentMenu",
						"restoreParentHighlightedItem",
						"invokeOnClose",
						"releaseParentRoutingLock"
					]
				}]
			}
		},
		closed: {
			tags: ["closed"],
			entry: [
				"clearHighlightedItem",
				"unlockParentOnClose",
				"clearAnchorPoint"
			],
			on: {
				"CONTROLLED.OPEN": [
					{
						guard: m4("isOpenAutoFocusEvent", "isArrowDownEvent"),
						target: "open",
						actions: ["highlightFirstItem"]
					},
					{
						guard: "isArrowUpEvent",
						target: "open",
						actions: ["highlightLastItem"]
					},
					{ target: "open" }
				],
				CONTEXT_MENU_START: {
					target: "opening:contextmenu",
					actions: ["setAnchorPoint", "setTriggerValue"]
				},
				CONTEXT_MENU: [{
					guard: "isOpenControlled",
					actions: [
						"setAnchorPoint",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}, {
					target: "open",
					actions: [
						"setAnchorPoint",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}],
				TRIGGER_CLICK: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}, {
					target: "open",
					actions: ["invokeOnOpen", "setTriggerValue"]
				}],
				TRIGGER_POINTERMOVE: {
					guard: "isTriggerItem",
					target: "opening"
				},
				TRIGGER_BLUR: { target: "idle" },
				ARROW_DOWN: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setTriggerValue",
						"highlightFirstItem",
						"invokeOnOpen"
					]
				}],
				ARROW_UP: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setTriggerValue",
						"highlightLastItem",
						"invokeOnOpen"
					]
				}]
			}
		},
		open: {
			tags: ["open"],
			effects: [
				"trackInteractOutside",
				"trackFocusVisible",
				"trackPositioning",
				"scrollToHighlightedItem"
			],
			entry: ["focusMenu", "unlockParentOnOpen"],
			on: {
				"CONTROLLED.CLOSE": [{
					target: "closed",
					guard: "isArrowLeftEvent",
					actions: ["focusParentMenu"]
				}, {
					target: "closed",
					actions: ["focusTrigger"]
				}],
				TRIGGER_CLICK: [{
					guard: p4(f4("isTriggerItem"), "isOpenControlled"),
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					guard: f4("isTriggerItem"),
					target: "closed",
					actions: [
						"invokeOnClose",
						"releaseParentRoutingLock",
						"focusTrigger"
					]
				}],
				CONTEXT_MENU: { actions: [
					"setAnchorPoint",
					"setTriggerValue",
					"focusMenu"
				] },
				ARROW_UP: { actions: ["highlightPrevItem", "focusMenu"] },
				ARROW_DOWN: { actions: ["highlightNextItem", "focusMenu"] },
				ARROW_LEFT: [{
					guard: p4("isSubmenu", "isOpenControlled"),
					actions: ["invokeOnClose", "releaseParentRoutingLock"]
				}, {
					guard: "isSubmenu",
					target: "closed",
					actions: [
						"focusParentMenu",
						"invokeOnClose",
						"releaseParentRoutingLock"
					]
				}],
				HOME: { actions: ["highlightFirstItem", "focusMenu"] },
				END: { actions: ["highlightLastItem", "focusMenu"] },
				ARROW_RIGHT: {
					guard: "isTriggerItemHighlighted",
					actions: ["openSubmenu"]
				},
				ENTER: [{
					guard: "isTriggerItemHighlighted",
					actions: ["openSubmenu"]
				}, { actions: ["clickHighlightedItem"] }],
				ITEM_POINTERMOVE: [{
					guard: f4("isPointerRoutingLocked"),
					actions: [
						"setHighlightedItem",
						"focusMenu",
						"closeSiblingMenus"
					]
				}, { actions: ["setLastHighlightedItem", "closeSiblingMenus"] }],
				ITEM_POINTERLEAVE: {
					guard: p4(f4("isPointerRoutingLocked"), f4("isTriggerItem")),
					actions: ["clearHighlightedItem"]
				},
				ITEM_CLICK: [
					{
						guard: p4(f4("isTriggerItemHighlighted"), f4("isHighlightedItemEditable"), "closeOnSelect", "isOpenControlled"),
						actions: [
							"invokeOnSelect",
							"setOptionState",
							"closeRootMenu",
							"invokeOnClose",
							"releaseParentRoutingLock"
						]
					},
					{
						guard: p4(f4("isTriggerItemHighlighted"), f4("isHighlightedItemEditable"), "closeOnSelect"),
						target: "closed",
						actions: [
							"invokeOnSelect",
							"setOptionState",
							"closeRootMenu",
							"invokeOnClose",
							"releaseParentRoutingLock",
							"focusTrigger"
						]
					},
					{
						guard: p4(f4("isTriggerItemHighlighted"), f4("isHighlightedItemEditable")),
						actions: ["invokeOnSelect", "setOptionState"]
					},
					{ actions: ["setHighlightedItem"] }
				],
				TRIGGER_POINTERMOVE: {
					guard: "isTriggerItem",
					actions: ["setIntentPolygon"]
				},
				TRIGGER_POINTERLEAVE: {
					target: "closing",
					actions: ["setIntentPolygon"]
				},
				ITEM_POINTERDOWN: { actions: ["setHighlightedItem"] },
				TYPEAHEAD: { actions: ["highlightMatchedItem"] },
				FOCUS_MENU: { actions: ["focusMenu"] },
				"POSITIONING.SET": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: {
			closeOnSelect: ({ prop: e, event: t }) => !!(t?.closeOnSelect ?? e("closeOnSelect")),
			isTriggerItem: ({ event: e }) => r4(e.target),
			isTriggerItemHighlighted: ({ event: e, scope: t, computed: n }) => !!(e.target ?? t.getById(n("highlightedId")))?.hasAttribute("data-controls"),
			isSubmenu: ({ context: e }) => e.get("isSubmenu"),
			isPointerRoutingLocked: ({ refs: e }) => e.get("pointerRoutingLocked"),
			isHighlightedItemEditable: ({ scope: e, computed: t }) => Tt(e.getById(t("highlightedId"))),
			isOpenControlled: ({ prop: e }) => e("open") !== void 0,
			isArrowLeftEvent: ({ event: e }) => e.previousEvent?.type === "ARROW_LEFT",
			isArrowUpEvent: ({ event: e }) => e.previousEvent?.type === "ARROW_UP",
			isArrowDownEvent: ({ event: e }) => e.previousEvent?.type === "ARROW_DOWN",
			isOpenAutoFocusEvent: ({ event: e }) => e.previousEvent?.type === "OPEN_AUTOFOCUS"
		},
		effects: {
			waitForOpenDelay({ send: e }) {
				let t = setTimeout(() => {
					e({ type: "DELAY.OPEN" });
				}, 200);
				return () => clearTimeout(t);
			},
			waitForCloseDelay({ send: e }) {
				let t = setTimeout(() => {
					e({ type: "DELAY.CLOSE" });
				}, 100);
				return () => clearTimeout(t);
			},
			waitForLongPress({ send: e }) {
				let t = setTimeout(() => {
					e({ type: "LONG_PRESS.OPEN" });
				}, 700);
				return () => clearTimeout(t);
			},
			trackFocusVisible({ scope: e }) {
				return nu({ root: e.getRootNode?.() });
			},
			trackPositioning({ context: e, prop: t, scope: n, refs: r }) {
				if (n.getById(u2(n)) || b2(n).length > 0) return;
				let i = {
					...t("positioning"),
					...r.get("positioningOverride")
				};
				return e.set("currentPlacement", i.placement), Ce(() => x2(n, e.get("triggerValue")), () => _2(n), {
					...i,
					defer: !0,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			trackInteractOutside({ refs: e, scope: t, prop: n, context: r, send: i }) {
				let a = () => g2(t), o = !0, s = (e) => b2(t).some((t) => Et(t, e));
				return ua(a, {
					type: "menu",
					defer: !0,
					exclude: [v2(t), ...y2(t)].filter(Boolean),
					onInteractOutside: n("onInteractOutside"),
					onRequestDismiss: n("onRequestDismiss"),
					onFocusOutside(t) {
						n("onFocusOutside")?.(t);
						let r = Cn(t.detail.originalEvent);
						(s(r) || o4(r, e.get("children"))) && t.preventDefault();
					},
					onEscapeKeyDown(t) {
						n("onEscapeKeyDown")?.(t), r.get("isSubmenu") && t.preventDefault(), l4({ parent: e.get("parent") });
					},
					onPointerDownOutside(e) {
						n("onPointerDownOutside")?.(e);
						let t = Cn(e.detail.originalEvent);
						s(t) && e.detail.contextmenu ? e.preventDefault() : o = !e.detail.focusable;
					},
					onDismiss() {
						i({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: o
						});
					}
				});
			},
			trackPointerMove({ context: e, scope: t, send: n, refs: r }) {
				let i = r.get("parent");
				if (!i) return;
				u4(i, !0);
				let a = t.getDoc();
				return rr(a, "pointermove", (t) => {
					(function(e, t) {
						return e ? c4(e, t) : !1;
					})(e.get("intentPolygon"), {
						x: t.clientX,
						y: t.clientY
					}) || (n({ type: "POINTER_MOVED_AWAY_FROM_SUBMENU" }), u4(i, !1));
				});
			},
			scrollToHighlightedItem({ scope: e, computed: t }) {
				let n = () => {
					El() !== "pointer" && wc(e.getById(t("highlightedId")), {
						rootEl: g2(e),
						block: "nearest"
					});
				};
				return ar(() => {
					eu("virtual"), n();
				}), yc(() => g2(e), {
					defer: !0,
					attributes: ["aria-activedescendant"],
					callback: n
				});
			}
		},
		actions: {
			setAnchorPoint({ context: e, event: t }) {
				e.set("anchorPoint", (e) => Ct(e, t.point) ? e : t.point);
			},
			setSubmenuPlacement({ context: e, computed: t, refs: n }) {
				if (!e.get("isSubmenu")) return;
				let r = t("isRtl") ? "left-start" : "right-start";
				n.set("positioningOverride", {
					placement: r,
					gutter: 0
				});
			},
			reposition({ context: e, scope: t, prop: n, event: r, refs: i }) {
				let a = () => _2(t), o = r.point ?? e.get("anchorPoint"), s = o ? () => ({
					width: 0,
					height: 0,
					...o
				}) : void 0, c = {
					...n("positioning"),
					...i.get("positioningOverride")
				}, l = r.value ?? e.get("triggerValue");
				Ce(() => x2(t, l), a, {
					...c,
					defer: !0,
					getAnchorRect: s,
					...r.options ?? {},
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			setOptionState({ event: e }) {
				if (!e.option) return;
				let { checked: t, onCheckedChange: n, type: r } = e.option;
				r === "radio" ? n?.(!0) : r === "checkbox" && n?.(!t);
			},
			clickHighlightedItem({ scope: e, computed: t, prop: n, context: r }) {
				let i = e.getById(t("highlightedId"));
				if (!i || i.dataset.disabled) return;
				let a = r.get("highlightedValue");
				_n(i) ? n("navigate")?.({
					value: a,
					node: i,
					href: i.href
				}) : queueMicrotask(() => i.click());
			},
			setIntentPolygon({ context: e, scope: t, event: n }) {
				let r = g2(t), i = e.get("currentPlacement");
				if (!r || !i) return;
				let a = (
				// ../../node_modules/.pnpm/@zag-js+rect-utils@1.43.3/node_modules/@zag-js/rect-utils/dist/polygon.mjs
				function(e, t) {
					var n = function(e) {
						let { x: t, y: n, width: r, height: i } = e, a = t + r / 2, o = n + i / 2;
						return {
							x: t,
							y: n,
							width: r,
							height: i,
							minX: t,
							minY: n,
							maxX: t + r,
							maxY: n + i,
							midX: a,
							midY: o,
							center: s4(a, o)
						};
					}(e);
					let { top: r, right: i, left: a, bottom: o } = {
						top: s4(n.minX, n.minY),
						right: s4(n.maxX, n.minY),
						bottom: s4(n.maxX, n.maxY),
						left: s4(n.minX, n.maxY)
					}, [s] = t.split("-");
					return {
						top: [
							a,
							r,
							i,
							o
						],
						right: [
							r,
							i,
							o,
							a
						],
						bottom: [
							r,
							a,
							o,
							i
						],
						left: [
							i,
							r,
							a,
							o
						]
					}[s];
				})(r.getBoundingClientRect(), i);
				if (!a) return;
				let o = Te(i) === "right" ? -5 : 5;
				e.set("intentPolygon", [{
					...n.point,
					x: n.point.x + o
				}, ...a]);
			},
			clearIntentPolygon({ context: e }) {
				e.set("intentPolygon", null);
			},
			clearAnchorPoint({ context: e }) {
				e.set("anchorPoint", null);
			},
			unlockParentOnOpen({ refs: e, context: t, scope: n }) {
				let r = e.get("parent");
				if (t.get("isSubmenu")) {
					let e = l2(n);
					r?.send({
						type: "HIGHLIGHTED.SUGGEST",
						value: e
					});
				}
				u4(r, !1);
			},
			unlockParentOnClose({ refs: e, context: t }) {
				{
					let n = e.get("parent"), r = t.get("isSubmenu");
					n && (n.refs.get("pointerRoutingLocked") || r && d4(n) || u4(n, !1));
				}
			},
			setHighlightedItem({ context: e, event: t }) {
				let n = t.value || m2(t.target);
				e.set("highlightedValue", n);
			},
			clearHighlightedItem({ context: e }) {
				e.set("highlightedValue", null);
			},
			focusMenu({ scope: e }) {
				ar(() => {
					let t = g2(e);
					ha({
						root: t,
						enabled: !Et(t, e.getActiveElement()),
						filter(e) {
							return !e.role?.startsWith("menuitem");
						}
					})?.focus({ preventScroll: !0 });
				});
			},
			highlightFirstItem({ context: e, scope: t }) {
				(g2(t) ? queueMicrotask : ar)(() => {
					let n = C2(t);
					n && e.set("highlightedValue", m2(n));
				});
			},
			highlightLastItem({ context: e, scope: t }) {
				(g2(t) ? queueMicrotask : ar)(() => {
					let n = w2(t);
					n && e.set("highlightedValue", m2(n));
				});
			},
			highlightNextItem({ context: e, scope: t, event: n, prop: r }) {
				let i = E2(t, {
					loop: n.loop,
					value: e.get("highlightedValue"),
					loopFocus: r("loopFocus")
				});
				e.set("highlightedValue", m2(i));
			},
			highlightPrevItem({ context: e, scope: t, event: n, prop: r }) {
				let i = e4(t, {
					loop: n.loop,
					value: e.get("highlightedValue"),
					loopFocus: r("loopFocus")
				});
				e.set("highlightedValue", m2(i));
			},
			invokeOnSelect({ context: e, prop: t, scope: n }) {
				let r = e.get("highlightedValue");
				r != null && (function(e, t) {
					if (!e) return;
					let n = new (vn(e)).CustomEvent(i4, { detail: { value: t } });
					e.dispatchEvent(n);
				}(r ? n.getById(p2(n, r)) : null, r), t("onSelect")?.({ value: r }));
			},
			focusTrigger({ scope: e, context: t, event: n }) {
				t.get("isSubmenu") || t.get("anchorPoint") || n.restoreFocus === !1 || queueMicrotask(() => {
					x2(e, t.get("triggerValue"))?.focus({ preventScroll: !0 });
				});
			},
			highlightMatchedItem({ scope: e, context: t, event: n, refs: r }) {
				let i = t4(e, {
					key: n.key,
					value: t.get("highlightedValue"),
					typeaheadState: r.get("typeaheadState")
				});
				i && t.set("highlightedValue", m2(i));
			},
			setParentMenu({ refs: e, event: t, context: n }) {
				e.set("parent", t.value), n.set("isSubmenu", !0);
			},
			setChildMenu({ refs: e, event: t }) {
				let n = e.get("children");
				n[t.id] = t.value, e.set("children", n);
			},
			closeSiblingMenus({ refs: e, event: t, scope: n }) {
				let r = t.target;
				if (!r4(r)) return;
				let i = r?.getAttribute("data-uid"), a = e.get("children");
				for (let e in a) {
					if (e === i) continue;
					let r = a[e], o = r.context.get("intentPolygon");
					o && t.point && c4(o, t.point) || (g2(n)?.focus({ preventScroll: !0 }), r.send({ type: "CLOSE" }));
				}
			},
			closeRootMenu({ refs: e }) {
				l4({ parent: e.get("parent") });
			},
			openSubmenu({ refs: e, scope: t, computed: n }) {
				let r = t.getById(n("highlightedId"))?.getAttribute("data-uid"), i = e.get("children");
				(r ? i[r] : null)?.send({ type: "OPEN_AUTOFOCUS" });
			},
			focusParentMenu({ refs: e }) {
				e.get("parent")?.send({ type: "FOCUS_MENU" });
			},
			setLastHighlightedItem({ context: e, event: t }) {
				e.set("lastHighlightedValue", m2(t.target));
			},
			suggestHighlightedItem({ context: e, event: t }) {
				let n = t.value;
				n && (e.get("highlightedValue") == null ? e.set("highlightedValue", n) : e.set("lastHighlightedValue", n));
			},
			restoreHighlightedItem({ context: e }) {
				let t = e.get("lastHighlightedValue");
				e.set("lastHighlightedValue", null), t && e.set("highlightedValue", t);
			},
			restoreParentHighlightedItem({ refs: e }) {
				e.get("parent")?.send({ type: "HIGHLIGHTED.RESTORE" });
			},
			invokeOnOpen({ prop: e }) {
				e("onOpenChange")?.({ open: !0 });
			},
			invokeOnClose({ prop: e }) {
				e("onOpenChange")?.({ open: !1 });
			},
			releaseParentRoutingLock({ refs: e, context: t }) {
				t.get("isSubmenu") && function(e) {
					e && (d4(e) || u4(e, !1));
				}(e.get("parent"));
			},
			toggleVisibility({ prop: e, event: t, send: n }) {
				n({
					type: e("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: t
				});
			},
			setTriggerValue({ context: e, event: t }) {
				t.value !== void 0 && e.set("triggerValue", t.value);
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/use-menu.svelte.js
g4 = (e) => {
	let t = or(), n = gr(), r = K(() => {
		let r = ri(e);
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = fr(h4, () => B(r)), a = K(() => (
	// ../../node_modules/.pnpm/@zag-js+menu@1.43.3/node_modules/@zag-js/menu/dist/menu.connect.mjs
	function(e, t) {
		let { context: n, send: r, state: i, computed: a, prop: o, scope: s } = e, c = i.hasTag("open"), l = n.get("isSubmenu"), u = a("isTypingAhead"), d = o("composite"), f = n.get("currentPlacement"), p = f ? Te(f) : void 0, m = n.get("anchorPoint"), h = n.get("highlightedValue"), g = n.get("triggerValue"), _ = tt({
			...o("positioning"),
			placement: f
		});
		function v(e) {
			return {
				id: p2(s, e.value),
				disabled: !!e.disabled,
				highlighted: h === e.value
			};
		}
		function y(e) {
			let t = e.valueText ?? e.value;
			return {
				...e,
				id: e.value,
				valueText: t
			};
		}
		function b(e) {
			return {
				...v(y(e)),
				checked: !!e.checked
			};
		}
		function x(e) {
			let { closeOnSelect: n, valueText: i, value: a } = e, o = v(e), c = p2(s, a);
			return t.element({
				...c2.item.attrs,
				id: c,
				role: "menuitem",
				"aria-disabled": un(o.disabled),
				"data-disabled": Z(o.disabled),
				"data-ownedby": d2(s),
				"data-highlighted": Z(o.highlighted),
				"data-value": a,
				"data-valuetext": i,
				onDragStart(e) {
					e.currentTarget.matches("a[href]") && e.preventDefault();
				},
				onPointerMove(e) {
					if (o.disabled || e.pointerType !== "mouse" || El() !== "pointer") return;
					let t = e.currentTarget;
					if (o.highlighted) return;
					let i = ni(e);
					r({
						type: "ITEM_POINTERMOVE",
						id: c,
						target: t,
						closeOnSelect: n,
						point: i
					});
				},
				onPointerLeave(e) {
					if (o.disabled || e.pointerType !== "mouse" || El() !== "pointer") return;
					let t = e.currentTarget;
					r({
						type: "ITEM_POINTERLEAVE",
						id: c,
						target: t,
						closeOnSelect: n
					});
				},
				onPointerDown(e) {
					if (o.disabled) return;
					let t = e.currentTarget;
					r({
						type: "ITEM_POINTERDOWN",
						target: t,
						id: c,
						closeOnSelect: n
					});
				},
				onClick(e) {
					if (ii(e) || bt(e) || o.disabled) return;
					let t = e.currentTarget;
					r({
						type: "ITEM_CLICK",
						target: t,
						id: c,
						closeOnSelect: n
					});
				}
			});
		}
		return {
			highlightedValue: h,
			open: c,
			setOpen(e) {
				i.hasTag("open") !== e && r({ type: e ? "OPEN" : "CLOSE" });
			},
			triggerValue: g,
			setTriggerValue(e) {
				r({
					type: "TRIGGER_VALUE.SET",
					value: e
				});
			},
			setHighlightedValue(e) {
				r({
					type: "HIGHLIGHTED.SET",
					value: e
				});
			},
			setParent(e) {
				r({
					type: "PARENT.SET",
					value: e,
					id: e.prop("id")
				});
			},
			setChild(e) {
				r({
					type: "CHILD.SET",
					value: e,
					id: e.prop("id")
				});
			},
			reposition(e = {}) {
				r({
					type: "POSITIONING.SET",
					options: e
				});
			},
			addItemListener(e) {
				let t = s.getById(e.id);
				if (!t) return;
				let n = () => e.onSelect?.();
				return t.addEventListener(i4, n), () => t.removeEventListener(i4, n);
			},
			getContextTriggerProps(e = {}) {
				let { value: n } = e, i = n != null && g === n, a = u2(s, n);
				return t.element({
					...c2.contextTrigger.attrs,
					dir: o("dir"),
					id: a,
					"data-ownedby": s.id,
					"data-value": n,
					"data-current": Z(i),
					"data-state": c ? "open" : "closed",
					onPointerDown(e) {
						if (e.pointerType === "mouse") return;
						let t = ni(e);
						r({
							type: "CONTEXT_MENU_START",
							point: t,
							value: n
						});
					},
					onPointerCancel(e) {
						e.pointerType !== "mouse" && r({ type: "CONTEXT_MENU_CANCEL" });
					},
					onPointerMove(e) {
						e.pointerType !== "mouse" && r({ type: "CONTEXT_MENU_CANCEL" });
					},
					onPointerUp(e) {
						e.pointerType !== "mouse" && r({ type: "CONTEXT_MENU_CANCEL" });
					},
					onContextMenu(e) {
						let t = ni(e);
						r({
							type: c && n != null && !i ? "TRIGGER_VALUE.SET" : "CONTEXT_MENU",
							point: t,
							value: n
						}), e.preventDefault();
					},
					style: {
						WebkitTouchCallout: "none",
						WebkitUserSelect: "none",
						userSelect: "none"
					}
				});
			},
			getTriggerItemProps(e) {
				let t = e.getTriggerProps();
				return Tr(x({ value: t.id }), t);
			},
			getTriggerProps(n = {}) {
				let { value: i } = n, a = i != null && g === i, u = l2(s, i);
				return t.button({
					...l ? c2.triggerItem.attrs : c2.trigger.attrs,
					"data-placement": f,
					"data-side": p,
					type: "button",
					dir: o("dir"),
					id: u,
					...i != null && {
						"data-ownedby": s.id,
						"data-value": i,
						"data-current": Z(a)
					},
					"data-uid": o("id"),
					"aria-haspopup": d ? "menu" : "dialog",
					"aria-controls": d2(s),
					"data-controls": d2(s),
					"aria-expanded": i == null ? c : c && a,
					"data-state": c ? "open" : "closed",
					onPointerMove(e) {
						if (e.pointerType !== "mouse" || n4(e.currentTarget) || !l) return;
						let t = ni(e);
						r({
							type: "TRIGGER_POINTERMOVE",
							target: e.currentTarget,
							point: t
						});
					},
					onPointerLeave(t) {
						if (n4(t.currentTarget) || t.pointerType !== "mouse" || !l) return;
						u4(e.refs.get("parent"), !0);
						let n = ni(t);
						r({
							type: "TRIGGER_POINTERLEAVE",
							target: t.currentTarget,
							point: n
						});
					},
					onPointerDown(e) {
						n4(e.currentTarget) || vt(e) || e.preventDefault();
					},
					onClick(e) {
						e.defaultPrevented || n4(e.currentTarget) || r({
							type: c && i != null && !a ? "TRIGGER_VALUE.SET" : "TRIGGER_CLICK",
							target: e.currentTarget,
							value: i
						});
					},
					onBlur() {
						r({ type: "TRIGGER_BLUR" });
					},
					onFocus() {
						r({ type: "TRIGGER_FOCUS" });
					},
					onKeyDown(e) {
						if (e.defaultPrevented) return;
						let t = {
							ArrowDown() {
								r({
									type: "ARROW_DOWN",
									value: i
								});
							},
							ArrowUp() {
								r({
									type: "ARROW_UP",
									value: i
								});
							},
							Enter() {
								r({
									type: "ARROW_DOWN",
									src: "enter",
									value: i
								});
							},
							Space() {
								r({
									type: "ARROW_DOWN",
									src: "space",
									value: i
								});
							}
						}[bn(e, {
							orientation: "vertical",
							dir: o("dir")
						})];
						t && (e.preventDefault(), t(e));
					}
				});
			},
			getIndicatorProps() {
				return t.element({
					...c2.indicator.attrs,
					dir: o("dir"),
					"data-state": c ? "open" : "closed"
				});
			},
			getPositionerProps() {
				return t.element({
					...c2.positioner.attrs,
					dir: o("dir"),
					id: f2(s),
					style: _.floating
				});
			},
			getArrowProps() {
				return t.element({
					id: ((e) => e.ids?.arrow ?? `menu:${e.id}:arrow`)(s),
					...c2.arrow.attrs,
					dir: o("dir"),
					style: _.arrow
				});
			},
			getArrowTipProps() {
				return t.element({
					...c2.arrowTip.attrs,
					dir: o("dir"),
					style: _.arrowTip
				});
			},
			getContentProps() {
				return t.element({
					...c2.content.attrs,
					id: d2(s),
					"aria-label": o("aria-label"),
					hidden: !c,
					"data-state": c ? "open" : "closed",
					role: d ? "menu" : "dialog",
					tabIndex: 0,
					dir: o("dir"),
					"aria-activedescendant": a("highlightedId") || void 0,
					"aria-labelledby": m ? u2(s, g ?? void 0) : l2(s, g ?? void 0),
					"data-placement": f,
					"data-side": p,
					onPointerEnter(e) {
						e.pointerType === "mouse" && r({ type: "MENU_POINTERENTER" });
					},
					onKeyDown(e) {
						if (e.defaultPrevented || !Et(e.currentTarget, Cn(e))) return;
						let t = Cn(e);
						if (t?.closest("[role=menu]") !== e.currentTarget && t !== e.currentTarget) return;
						if (e.key === "Tab" && !ma(e)) {
							e.preventDefault();
							return;
						}
						let n = {
							ArrowDown() {
								r({ type: "ARROW_DOWN" });
							},
							ArrowUp() {
								r({ type: "ARROW_UP" });
							},
							ArrowLeft() {
								r({ type: "ARROW_LEFT" });
							},
							ArrowRight() {
								r({ type: "ARROW_RIGHT" });
							},
							Enter() {
								r({ type: "ENTER" });
							},
							Space(e) {
								u ? r({
									type: "TYPEAHEAD",
									key: e.key
								}) : n.Enter?.(e);
							},
							Home() {
								r({ type: "HOME" });
							},
							End() {
								r({ type: "END" });
							}
						}, i = n[bn(e, { dir: o("dir") })];
						i ? (i(e), e.stopPropagation(), e.preventDefault()) : o("typeahead") && on(e) && (St(e) || Tt(t) || (r({
							type: "TYPEAHEAD",
							key: e.key
						}), e.preventDefault()));
					}
				});
			},
			getSeparatorProps() {
				return t.element({
					...c2.separator.attrs,
					role: "separator",
					dir: o("dir"),
					"aria-orientation": "horizontal"
				});
			},
			getItemState: v,
			getItemProps: x,
			getOptionItemState: b,
			getOptionItemProps(e) {
				let { type: n, disabled: i, closeOnSelect: a } = e, s = y(e), c = b(e);
				return {
					...x(s),
					...t.element({
						"data-type": n,
						...c2.item.attrs,
						dir: o("dir"),
						"data-value": s.value,
						role: `menuitem${n}`,
						"aria-checked": !!c.checked,
						"data-state": c.checked ? "checked" : "unchecked",
						onClick(e) {
							if (i || ii(e) || bt(e)) return;
							let t = e.currentTarget;
							r({
								type: "ITEM_CLICK",
								target: t,
								option: s,
								closeOnSelect: a
							});
						}
					})
				};
			},
			getItemIndicatorProps(e) {
				let n = b(hr(e)), r = n.checked ? "checked" : "unchecked";
				return t.element({
					...c2.itemIndicator.attrs,
					dir: o("dir"),
					"data-disabled": Z(n.disabled),
					"data-highlighted": Z(n.highlighted),
					"data-state": wn(e, "checked") ? r : void 0,
					hidden: wn(e, "checked") ? !n.checked : void 0
				});
			},
			getItemTextProps(e) {
				let n = b(hr(e)), r = n.checked ? "checked" : "unchecked";
				return t.element({
					...c2.itemText.attrs,
					dir: o("dir"),
					"data-disabled": Z(n.disabled),
					"data-highlighted": Z(n.highlighted),
					"data-state": wn(e, "checked") ? r : void 0
				});
			},
			getItemGroupLabelProps(e) {
				return t.element({
					...c2.itemGroupLabel.attrs,
					id: h2(s, e.htmlFor),
					dir: o("dir")
				});
			},
			getItemGroupProps(e) {
				return t.element({
					id: ((e, t) => e.ids?.group?.(t) ?? `menu:${e.id}:group:${t}`)(s, e.id),
					...c2.itemGroup.attrs,
					dir: o("dir"),
					"aria-labelledby": h2(s, e.id),
					role: "group"
				});
			}
		};
	})(i, En));
	return () => ({
		api: B(a),
		service: i
	});
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-root.svelte
_4 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"open"
]);
function v4(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "open", 15), a = W(t, _4), s = K(() => da(a)), c = K(() => o(B(s), 2)), l = K(() => B(c)[0]), d = K(() => B(c)[1]), f = K(() => _r()(B(d), [
		"anchorPoint",
		"aria-label",
		"closeOnSelect",
		"composite",
		"defaultHighlightedValue",
		"defaultOpen",
		"defaultTriggerValue",
		"highlightedValue",
		"id",
		"ids",
		"loopFocus",
		"navigate",
		"onEscapeKeyDown",
		"onFocusOutside",
		"onHighlightChange",
		"onInteractOutside",
		"onOpenChange",
		"onPointerDownOutside",
		"onRequestDismiss",
		"onSelect",
		"onTriggerValueChange",
		"open",
		"positioning",
		"triggerValue",
		"typeahead"
	])), p = K(() => o(B(f), 2)), m = K(() => B(p)[0]), h = K(() => B(p)[1]), _ = ay(), y = a2(), b = K(() => ({
		...B(m),
		id: B(m).id ?? n,
		open: r(),
		onOpenChange(e) {
			B(m).onOpenChange?.(e), r() !== void 0 && r(e.open);
		}
	})), x = g4(() => B(b)), S = K(() => x().api), C = K(() => x().service), w = _a(() => ({
		present: B(S).open,
		...B(l)
	}));
	H(() => {
		let e = y?.(), t = _?.();
		e && t && (t.setChild(B(C)), B(S).setParent(e));
	});
	let E = K(() => _?.().getTriggerItemProps(B(S)));
	o2(() => B(E)), i2(() => B(C)), iy(() => B(S)), ya(w);
	var ee = {
		get open() {
			return r();
		},
		set open(e) {
			r(e), i();
		}
	}, k = D(), te = R(k);
	return u(te, () => B(h).children ?? v), T(e, k), g(ee);
}
r(v4, { open: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-separator.svelte
var y4 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function b4(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, y4), a = ay(), o = K(() => Q(a().getSeparatorProps(), r));
	return X(e, J({
		as: "div",
		"data-scope": "menu",
		"data-part": "separator"
	}, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(b4, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/menu/menu-trigger.svelte
var x4 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function S4(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, x4), a = K(() => _r()(r, ["value"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = ay(), d = s2(), f = K(() => Q(u().getTriggerProps(B(c)), d?.() || {}, B(l)));
	return X(e, J({
		as: "button",
		"data-scope": "menu",
		"data-part": "trigger"
	}, () => B(f), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(S4, { ref: {} }, [], [], { mode: "open" });
// src/kit/Menu.svelte
var C4 = n("<af-tooltip><!></af-tooltip>", 2), w4 = t("<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"></path></svg>"), T4 = t("<svg viewBox=\"0 0 24 24\" width=\"8\" height=\"8\" fill=\"currentColor\" stroke=\"currentColor\" stroke-width=\"2\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle></svg>"), E4 = n("<!> ", 1), e3 = n("<!> <!>", 1), t3 = n("<div class=\"af-kit\"><!></div>"), n3 = {
	hash: "svelte-j0sh25",
	code: "af-tooltip.svelte-j0sh25 {display:block;}af-tooltip.lock.svelte-j0sh25 {display:inline-block;}[data-scope='menu'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='menu'][data-part='content'] {display:flex;flex-direction:column;min-width:128px;max-height:var(--available-height, none);padding:4px;}[data-scope='menu'][data-part='content'][hidden] {display:none;}[data-scope='menu'][data-part='item'] {position:relative;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:6px 8px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 4px));outline:none;font-size:14px;line-height:20px;cursor:default;-webkit-user-select:none;user-select:none;}[data-scope='menu'][data-part='item'][data-highlighted] {background-color:var(--k-accent);color:var(--k-accent-fg);}[data-scope='menu'][data-part='item'][data-danger] {color:var(--k-danger);}[data-scope='menu'][data-part='item'][data-danger][data-highlighted] {background-color:color-mix(in oklab, var(--k-danger) calc(10% + var(--k-dark, 0) * 10%), transparent);color:var(--k-danger);}[data-scope='menu'][data-part='item'][data-tone='success'] {--k-tone: var(--k-success);}[data-scope='menu'][data-part='item'][data-tone='warning'] {--k-tone: var(--k-warning);}[data-scope='menu'][data-part='item'][data-tone='info'] {--k-tone: var(--k-info);}[data-scope='menu'][data-part='item'][data-tone] {color:color-mix(in oklab, var(--k-tone) 75%, var(--k-fg));}[data-scope='menu'][data-part='item'][data-tone][data-highlighted] {background-color:color-mix(in oklab, var(--k-tone) calc(10% + var(--k-dark, 0) * 10%), transparent);color:color-mix(in oklab, var(--k-tone) 75%, var(--k-fg));}[data-scope='menu'][data-part='item'][aria-disabled='true'] {opacity:0.5;}[data-scope='menu'][data-part='item'][data-type] {padding-inline:32px 8px;}[data-scope='menu'][data-part='item-indicator'] {position:absolute;inset-inline-start:8px;display:flex;align-items:center;justify-content:center;width:14px;height:14px;pointer-events:none;}[data-scope='menu'][data-part='item-indicator'][hidden] {display:none;}[data-scope='menu'][data-part='item-indicator'] svg {flex-shrink:0;}[data-scope='menu'][data-part='item-group-label'] {box-sizing:border-box;padding:6px 8px;border:0 solid var(--k-line);font-size:14px;line-height:20px;font-weight:500;}[data-scope='menu'][data-part='content'] > [data-scope='scroll-area'][data-part='root'] {margin-inline:-4px;}[data-scope='menu'][data-part='content'] > [data-scope='scroll-area'] > [data-part='viewport'] {padding-inline:4px;}[data-scope='menu'][data-part='separator'] {height:1px;margin:4px -4px;background-color:var(--k-line);}[data-scope='menu'][data-part='item-group'].lone {display:contents;}\n  @media (forced-colors: active) {[data-scope='menu'][data-part='item'][data-highlighted], [data-scope='menu'][data-part='item'][data-tone][data-highlighted] {forced-color-adjust:none;background-color:Highlight;color:HighlightText;}[data-scope='menu'][data-part='separator'] {forced-color-adjust:none;background-color:CanvasText;}\n  }"
};
function r3(e, t) {
	I(t, !0), l(e, n3);
	let n = (e) => {
		var n = D(), r = R(n);
		{
			let e = K(() => o() ?? ""), n = K(() => s() ? "true" : void 0), i = K(() => s() ? S(c()) : {});
			b(r, () => S4, (r, a) => {
				a(r, J({
					part: "trigger",
					class: "af-button ghost",
					get "aria-label"() {
						return B(e);
					},
					get "aria-disabled"() {
						return B(n);
					}
				}, () => B(i), {
					children: (e, n) => {
						var r = D(), i = R(r);
						fe(i, t, "default", {}, null), T(e, r);
					},
					$$slots: { default: !0 }
				}));
			});
		}
		T(e, n);
	}, r = O(t, "items", 23, () => []), o = O(t, "label", 7, ""), s = O(t, "disabled", 7, !1), c = O(t, "reason", 7, ""), u = t.$$host, d = _e(u), m = q(!1), h = q(null), _ = K(() => B(m) && !s());
	j(() => {
		s() && Y(m, !1);
	}), j(() => me(B(h), B(_), u));
	let y = K(() => !!s() && !!c()), x = !1;
	re(() => {
		B(y), x = u.shadowRoot?.activeElement?.getAttribute("part") === "trigger";
	}), j(() => {
		B(y), x && (x = !1, requestAnimationFrame(() => {
			let { activeElement: e, body: t } = u.ownerDocument;
			e && e !== t || u.shadowRoot?.querySelector("[part=\"trigger\"]")?.focus();
		}));
	});
	let S = (e) => e ? { "aria-description": e } : {}, ee = [
		"success",
		"warning",
		"info",
		"danger"
	], k = (e) => Array.isArray(e.items), te = K(() => (r() ?? []).flatMap((e) => k(e) ? e.items : [e])), A = (e) => e.find((e) => e.type === "radio" && e.checked)?.id, ne = K(() => (r() ?? []).filter((e) => !k(e) || e.items.length > 0)), M = (e, t) => {
		let n = e.tone && ee.includes(e.tone) ? e.tone : e.danger ? "danger" : void 0;
		return {
			value: e.id,
			disabled: e.disabled,
			part: "item",
			"data-danger": n === "danger" ? "" : void 0,
			"data-tone": n === "danger" ? void 0 : n,
			...e.disabled ? S(e.reason) : {},
			onclickcapture: e.disabled ? void 0 : () => t(e.id)
		};
	}, ie = q(null), P = !1;
	var L = {
		get items() {
			return r();
		},
		set items(e = []) {
			r(e), i();
		},
		get label() {
			return o();
		},
		set label(e = "") {
			o(e), i();
		},
		get disabled() {
			return s();
		},
		set disabled(e = !1) {
			s(e), i();
		},
		get reason() {
			return c();
		},
		set reason(e = "") {
			c(e), i();
		}
	}, z = e3(), H = R(z);
	vr(H, {});
	var oe = N(H, 2);
	return Sr(oe, {
		value: () => u.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return d;
				},
				children: (e, t) => {
					var r = t3(), i = V(r), o = (e) => {
						s() || Y(m, e, !0);
					};
					b(i, () => v4, (e, t) => {
						t(e, {
							get open() {
								return B(_);
							},
							set open(e) {
								o(e);
							},
							positioning: {
								strategy: "fixed",
								placement: "bottom-end"
							},
							onHighlightChange: (e) => function(e) {
								!P && e && requestAnimationFrame(() => {
									let t = [...B(ie)?.querySelectorAll("[data-part=\"item\"]") ?? []].find((t) => t.dataset.value === e) ?? null;
									mi({ getElement: () => t });
								});
							}(e.highlightedValue),
							onSelect: (e) => function(e) {
								let t = B(te).find((t) => t.id === e);
								t && !t.disabled && (t.type === "checkbox" ? he(u, "select", {
									id: t.id,
									checked: !t.checked
								}) : t.type === "radio" ? he(u, "select", {
									id: t.id,
									checked: !0
								}) : he(u, "select", { id: t.id }));
							}(e.value),
							onEscapeKeyDown: (e) => {
								aa(e) && e.defaultPrevented && Y(m, !1);
							},
							onRequestDismiss: (e) => {
								let t = e.detail?.targetLayer;
								t instanceof Node && ye(t, u) || e.preventDefault();
							},
							children: (e, t) => {
								var r = e3(), i = R(r), o = (e) => {
									var t = C4();
									f(t, 1, "lock svelte-j0sh25"), U(() => a(t, "text", c()));
									var r = V(t);
									n(r), p(t), T(e, t);
								}, s = (e) => {
									n(e);
								};
								w(i, (e) => {
									B(y) ? e(o) : e(s, -1);
								});
								var l = N(i, 2);
								b(l, () => Ey, (e, t) => {
									t(e, {
										popover: "manual",
										get ref() {
											return B(h);
										},
										set ref(e) {
											Y(h, e, !0);
										},
										children: (e, t) => {
											var n = D(), r = R(n);
											b(r, () => py, (e, t) => {
												t(e, {
													class: "af-overlay menu",
													get ref() {
														return B(ie);
													},
													set ref(e) {
														Y(ie, e, !0);
													},
													children: (e, t) => {
														bi(e, {
															tabStop: !1,
															children: (e, t) => {
																var n = D(), r = R(n);
																{
																	let e = (e, t = v) => {
																		let n = (e, t = v) => {
																			var n = D(), r = R(n);
																			b(r, () => Sy, (e, n) => {
																				n(e, {
																					part: "indicator",
																					children: (e, n) => {
																						var r = D(), i = R(r), a = (e) => {
																							var t = w4();
																							T(e, t);
																						}, o = (e) => {
																							var t = T4();
																							T(e, t);
																						};
																						w(i, (e) => {
																							t() === "checkbox" ? e(a) : e(o, -1);
																						}), T(e, r);
																					},
																					$$slots: { default: !0 }
																				});
																			}), T(e, n);
																		}, r = (e, r = v) => {
																			let i = K(() => M(r(), (e) => t()().setHighlightedValue(e)));
																			var a = D(), o = R(a), s = (e) => {
																				var t = D(), a = R(t);
																				b(a, () => dy, (e, t) => {
																					t(e, J(() => B(i), {
																						get checked() {
																							return !!r().checked;
																						},
																						set checked(e) {},
																						children: (e, t) => {
																							var i = E4(), a = R(i);
																							n(a, () => r().type);
																							var o = N(a, 1, !0);
																							U(() => E(o, r().label)), T(e, i);
																						},
																						$$slots: { default: !0 }
																					}));
																				}), T(e, t);
																			}, c = (e) => {
																				var t = D(), a = R(t);
																				b(a, () => r2, (e, t) => {
																					t(e, J(() => B(i), {
																						children: (e, t) => {
																							var i = E4(), a = R(i);
																							n(a, () => r().type);
																							var o = N(a, 1, !0);
																							U(() => E(o, r().label)), T(e, i);
																						},
																						$$slots: { default: !0 }
																					}));
																				}), T(e, t);
																			}, l = (e) => {
																				var t = D(), n = R(t);
																				b(n, () => wy, (e, t) => {
																					t(e, J(() => B(i), {
																						children: (e, t) => {
																							ae();
																							var n = ue();
																							U(() => E(n, r().label)), T(e, n);
																						},
																						$$slots: { default: !0 }
																					}));
																				}), T(e, t);
																			};
																			w(o, (e) => {
																				r().type === "checkbox" ? e(s) : r().type === "radio" ? e(c, 1) : e(l, -1);
																			}), T(e, a);
																		}, i = (e, t = v) => {
																			var n = D(), i = R(n), o = (e) => {
																				var n = C4();
																				U(() => a(n, "text", t().reason ?? "")), f(n, 1, "svelte-j0sh25");
																				var i = V(n);
																				r(i, t), p(n), T(e, n);
																			}, s = (e) => {
																				r(e, t);
																			};
																			w(i, (e) => {
																				t().disabled ? e(o) : e(s, -1);
																			}), T(e, n);
																		}, o = (e, t = v) => {
																			var n = e3(), r = R(n), a = (e) => {
																				var n = D(), r = R(n);
																				b(r, () => vy, (e, n) => {
																					n(e, {
																						part: "heading",
																						children: (e, n) => {
																							ae();
																							var r = ue();
																							U(() => E(r, t().heading)), T(e, r);
																						},
																						$$slots: { default: !0 }
																					});
																				}), T(e, n);
																			};
																			w(r, (e) => {
																				t().heading && e(a);
																			});
																			var o = N(r, 2);
																			C(o, 17, () => t().items, (e) => e.id, (e, t) => {
																				i(e, () => B(t));
																			}), T(e, n);
																		};
																		var s = D(), c = R(s);
																		C(c, 19, () => B(ne), (e) => k(e) ? `group:${e.id}` : `item:${e.id}`, (e, t, n) => {
																			var r = D(), a = R(r), s = (e) => {
																				var r = e3(), i = R(r), a = (e) => {
																					var t = D(), n = R(t);
																					b(n, () => b4, (e, t) => {
																						t(e, { part: "separator" });
																					}), T(e, t);
																				};
																				w(i, (e) => {
																					B(n) > 0 && e(a);
																				});
																				var s = N(i, 2), c = (e) => {
																					var n = D(), r = R(n), i = () => A(B(t).items);
																					{
																						let e = K(() => B(t).heading ? void 0 : null);
																						b(r, () => t2, (n, r) => {
																							r(n, {
																								part: "group",
																								get value() {
																									return i();
																								},
																								set value(e) {},
																								get "aria-labelledby"() {
																									return B(e);
																								},
																								children: (e, n) => {
																									o(e, () => B(t));
																								},
																								$$slots: { default: !0 }
																							});
																						});
																					}
																					T(e, n);
																				}, l = K(() => B(t).items.some((e) => e.type === "radio")), u = (e) => {
																					var n = D(), r = R(n);
																					{
																						let e = K(() => B(t).heading ? void 0 : null);
																						b(r, () => by, (n, r) => {
																							r(n, {
																								part: "group",
																								get "aria-labelledby"() {
																									return B(e);
																								},
																								children: (e, n) => {
																									o(e, () => B(t));
																								},
																								$$slots: { default: !0 }
																							});
																						});
																					}
																					T(e, n);
																				};
																				w(s, (e) => {
																					B(l) ? e(c) : e(u, -1);
																				}), T(e, r);
																			}, c = K(() => k(B(t))), l = (e) => {
																				var n = D(), r = R(n);
																				b(r, () => t2, (e, n) => {
																					n(e, {
																						class: "lone",
																						get value() {
																							return B(t).checked ? B(t).id : void 0;
																						},
																						set value(e) {},
																						"aria-labelledby": null,
																						children: (e, n) => {
																							i(e, () => B(t));
																						},
																						$$slots: { default: !0 }
																					});
																				}), T(e, n);
																			}, u = (e) => {
																				i(e, () => B(t));
																			};
																			w(a, (e) => {
																				B(c) ? e(s) : B(t).type === "radio" ? e(l, 1) : e(u, -1);
																			}), T(e, r);
																		}), T(e, s);
																	};
																	b(r, () => my, (t, n) => {
																		n(t, {
																			render: e,
																			$$slots: { render: !0 }
																		});
																	});
																}
																T(e, n);
															},
															$$slots: { default: !0 }
														});
													},
													$$slots: { default: !0 }
												});
											}), T(e, n);
										},
										$$slots: { default: !0 }
									});
								}), T(e, r);
							},
							$$slots: { default: !0 }
						});
					}), p(r), F("pointermove", r, () => P = !0, !0), F("keydown", r, () => P = !1, !0), T(e, r);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, z), g(L);
}
r(r3, {
	items: { type: "Array" },
	label: {
		attribute: "label",
		type: "String"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	reason: {
		attribute: "reason",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, ["default"], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/number-input/use-number-input-context.js
var [i3, a3] = wr({
	name: "NumberInputContext",
	hookName: "useNumberInputContext",
	providerName: "<NumberInputProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/number-input/number-input-control.svelte
o3 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function s3(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, o3), a = a3(), o = K(() => Q(a().getControlProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(s3, { ref: {} }, [], [], { mode: "open" });
var c3 = xn("numberInput").parts("root", "label", "input", "control", "valueText", "incrementTrigger", "decrementTrigger", "scrubber").build();
// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/cursor.mjs
function l3(e, t) {
	if (e && t.isActiveElement(e)) try {
		let { selectionStart: t, selectionEnd: n, value: r } = e;
		return t == null || n == null ? void 0 : {
			start: t,
			end: n,
			value: r
		};
	} catch {}
}
function u3(e, t, n) {
	let r = e.slice(0, n), i = e.slice(n), a = 0, o = Math.min(r.length, t.length);
	for (let e = 0; e < o && r[e] === t[e]; e++) a = e + 1;
	let s = 0, c = Math.min(i.length, t.length - a);
	for (let e = 0; e < c; e++) {
		let n = i.length - 1 - e, r = t.length - 1 - e;
		if (i[n] === t[r]) s = e + 1;
		else break;
	}
	if (r.length > 0 && a >= r.length) return a;
	if (s >= i.length) return t.length - s;
	if (a > 0) return a;
	if (s > 0) return t.length - s;
	if (n === 0 && a === 0 && s === 0) return t.length;
	if (e.length > 0) {
		let r = n / e.length;
		return Math.round(r * t.length);
	}
	return t.length;
}
// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/number-input.dom.mjs
var d3 = (e) => e.ids?.input ?? `number-input:${e.id}:input`, f3 = (e) => e.ids?.incrementTrigger ?? `number-input:${e.id}:inc`, p3 = (e) => e.ids?.decrementTrigger ?? `number-input:${e.id}:dec`, m3 = (e) => `number-input:${e.id}:cursor`, h3 = (e) => e.getById(d3(e)), g3 = (e) => e.getDoc().getElementById(m3(e)), _3 = (e, t) => {
	let n = null;
	return t === "increment" && (n = e.getById(f3(e))), t === "decrement" && (n = e.getById(p3(e))), n;
}, v3 = (e, t) => {
	if (!cn()) return x3(e, t), () => {
		g3(e)?.remove();
	};
}, y3 = (e) => {
	let t = e.getDoc(), n = t.documentElement, r = t.body;
	return r.style.pointerEvents = "none", n.style.userSelect = "none", n.style.cursor = "ew-resize", () => {
		r.style.pointerEvents = "", n.style.userSelect = "", n.style.cursor = "", n.style.length || n.removeAttribute("style"), r.style.length || r.removeAttribute("style");
	};
}, b3 = (e, t) => {
	let { point: n, isRtl: r, event: i } = t, a = e.getWin(), o = Si(i.movementX, a.devicePixelRatio), s = Si(i.movementY, a.devicePixelRatio), c = o > 0 ? "increment" : o < 0 ? "decrement" : null;
	r && c === "increment" && (c = "decrement"), r && c === "decrement" && (c = "increment");
	let l = {
		x: n.x + o,
		y: n.y + s
	}, u = a.innerWidth, d = Si(7.5, a.devicePixelRatio);
	return l.x = ui(l.x + d, u) - d, {
		hint: c,
		point: l
	};
}, x3 = (e, t) => {
	let n = e.getDoc(), r = n.createElement("div");
	r.className = "scrubber--cursor", r.id = m3(e), Object.assign(r.style, {
		width: "15px",
		height: "15px",
		position: "fixed",
		pointerEvents: "none",
		left: "0px",
		top: "0px",
		zIndex: yn,
		transform: t ? `translate3d(${t.x}px, ${t.y}px, 0px)` : void 0,
		willChange: "transform"
	}), r.innerHTML = "\n      <svg width=\"46\" height=\"15\" style=\"left: -15.5px; position: absolute; top: 0; filter: drop-shadow(rgba(0, 0, 0, 0.4) 0px 1px 1.1px);\">\n        <g transform=\"translate(2 3)\">\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\" style=\"stroke-width: 2px; stroke: white;\"></path>\n          <path fill-rule=\"evenodd\" d=\"M 15 4.5L 15 2L 11.5 5.5L 15 9L 15 6.5L 31 6.5L 31 9L 34.5 5.5L 31 2L 31 4.5Z\"></path>\n        </g>\n      </svg>", n.body.appendChild(r);
}, 
// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/number-input.translations.mjs
S3 = {
	incrementLabel: "increment value",
	decrementLabel: "decrease value"
}, 
// ../../node_modules/.pnpm/@internationalized+number@3.6.7/node_modules/@internationalized/number/dist/private/NumberFormatter.mjs
C3 = /* @__PURE__ */ new Map(), w3 = !1;
try {
	w3 = new Intl.NumberFormat("de-DE", { signDisplay: "exceptZero" }).resolvedOptions().signDisplay === "exceptZero";
} catch {}
var T3 = !1;
try {
	T3 = new Intl.NumberFormat("de-DE", {
		style: "unit",
		unit: "degree"
	}).resolvedOptions().style === "unit";
} catch {}
var E3 = { degree: { narrow: {
	default: "°",
	"ja-JP": " 度",
	"zh-TW": "度",
	"sl-SI": " °"
} } }, e6 = class {
	constructor(e, t = {}) {
		this.numberFormatter = t6(e, t), this.options = t;
	}
	format(e) {
		let t = "";
		if (t = !w3 && this.options.signDisplay != null ? function(e, t, n) {
			if (t === "auto") return e.format(n);
			if (t === "never") return e.format(Math.abs(n));
			{
				let r = !1;
				if (t === "always" ? r = n > 0 || Object.is(n, 0) : t === "exceptZero" && (Object.is(n, -0) || Object.is(n, 0) ? n = Math.abs(n) : r = n > 0), r) {
					let t = e.format(-n), r = e.format(n), i = t.replace(r, "").replace(/\u200e|\u061C/, "");
					return [...i].length !== 1 && console.warn("@react-aria/i18n polyfill for NumberFormat signDisplay: Unsupported case"), t.replace(r, "!!!").replace(i, "+").replace("!!!", r);
				}
				return e.format(n);
			}
		}(this.numberFormatter, this.options.signDisplay, e) : this.numberFormatter.format(e), this.options.style === "unit" && !T3) {
			let { unit: e, unitDisplay: n = "short", locale: r } = this.resolvedOptions();
			if (!e) return t;
			let i = E3[e]?.[n];
			t += i[r] || i.default;
		}
		return t;
	}
	formatToParts(e) {
		return this.numberFormatter.formatToParts(e);
	}
	formatRange(e, t) {
		if (typeof this.numberFormatter.formatRange == "function") return this.numberFormatter.formatRange(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		return `${this.format(e)} – ${this.format(t)}`;
	}
	formatRangeToParts(e, t) {
		if (typeof this.numberFormatter.formatRangeToParts == "function") return this.numberFormatter.formatRangeToParts(e, t);
		if (t < e) throw RangeError("End date must be >= start date");
		let n = this.numberFormatter.formatToParts(e), r = this.numberFormatter.formatToParts(t);
		return [
			...n.map((e) => ({
				...e,
				source: "startRange"
			})),
			{
				type: "literal",
				value: " – ",
				source: "shared"
			},
			...r.map((e) => ({
				...e,
				source: "endRange"
			}))
		];
	}
	resolvedOptions() {
		let e = this.numberFormatter.resolvedOptions();
		return !w3 && this.options.signDisplay != null && (e = {
			...e,
			signDisplay: this.options.signDisplay
		}), !T3 && this.options.style === "unit" && (e = {
			...e,
			style: "unit",
			unit: this.options.unit,
			unitDisplay: this.options.unitDisplay
		}), e;
	}
};
function t6(e, t = {}) {
	let { numberingSystem: n } = t;
	if (n && e.includes("-nu-") && (e.includes("-u-") || (e += "-u-"), e += `-nu-${n}`), t.style === "unit" && !T3) {
		let { unit: e, unitDisplay: n = "short" } = t;
		if (!e) throw Error("unit option must be provided with style: \"unit\"");
		if (!E3[e]?.[n]) throw Error(`Unsupported unit ${e} with unitDisplay = ${n}`);
		t = {
			...t,
			style: "decimal"
		};
	}
	let r = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
	if (C3.has(r)) return C3.get(r);
	let i = new Intl.NumberFormat(e, t);
	return C3.set(r, i), i;
}
// ../../node_modules/.pnpm/@internationalized+number@3.6.7/node_modules/@internationalized/number/dist/private/NumberParser.mjs
var n6 = /* @__PURE__ */ RegExp("^.*\\(.*\\).*$"), r6 = [
	"latn",
	"arab",
	"hanidec",
	"deva",
	"beng",
	"fullwide"
], i6 = class {
	constructor(e, t = {}) {
		this.locale = e, this.options = t;
	}
	parse(e) {
		return o6(this.locale, this.options, e).parse(e);
	}
	isValidPartialNumber(e, t, n) {
		return o6(this.locale, this.options, e).isValidPartialNumber(e, t, n);
	}
	getNumberingSystem(e) {
		return o6(this.locale, this.options, e).options.numberingSystem;
	}
}, a6 = /* @__PURE__ */ new Map();
function o6(e, t, n) {
	let r = s6(e, t);
	if (!e.includes("-nu-") && !r.isValidPartialNumber(n)) {
		for (let i of r6) if (i !== r.options.numberingSystem) {
			let r = s6(e + (e.includes("-u-") ? "-nu-" : "-u-nu-") + i, t);
			if (r.isValidPartialNumber(n)) return r;
		}
	}
	return r;
}
function s6(e, t) {
	let n = e + (t ? Object.entries(t).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : ""), r = a6.get(n);
	return r || (r = new c6(e, t), a6.set(n, r)), r;
}
var c6 = class {
	constructor(e, t = {}) {
		this.locale = e, t.roundingIncrement !== 1 && t.roundingIncrement != null && (t.maximumFractionDigits == null && t.minimumFractionDigits == null ? (t.maximumFractionDigits = 0, t.minimumFractionDigits = 0) : t.maximumFractionDigits == null ? t.maximumFractionDigits = t.minimumFractionDigits : t.minimumFractionDigits ??= t.maximumFractionDigits), this.formatter = new Intl.NumberFormat(e, t), this.options = this.formatter.resolvedOptions(), this.symbols = function(e, t, n, r) {
			let i = new Intl.NumberFormat(e, {
				...n,
				minimumSignificantDigits: 1,
				maximumSignificantDigits: 21,
				roundingIncrement: 1,
				roundingPriority: "auto",
				roundingMode: "halfExpand",
				useGrouping: !0
			}), a = i.formatToParts(-10000.111), o = i.formatToParts(10000.111), s = u6.map((e) => i.formatToParts(e)), c = s.map((e, t) => {
				let n = e.find((e) => e.type === "unit");
				return n && !e.some((e) => e.type === "integer" || e.type === "fraction") ? {
					unit: n.value,
					value: u6[t]
				} : null;
			}).filter((e) => !!e), l = a.find((e) => e.type === "minusSign")?.value ?? "-", u = o.find((e) => e.type === "plusSign")?.value;
			u || r?.signDisplay !== "exceptZero" && r?.signDisplay !== "always" || (u = "+");
			let d = new Intl.NumberFormat(e, {
				...n,
				minimumFractionDigits: 2,
				maximumFractionDigits: 2
			}).formatToParts(.001).find((e) => e.type === "decimal")?.value, f = a.find((e) => e.type === "group")?.value, p = a.filter((e) => !l6.has(e.type)).map((e) => f6(e.value)), m = s.flatMap((e) => e.filter((e) => !l6.has(e.type)).map((e) => f6(e.value))), h = [.../* @__PURE__ */ new Set([...p, ...m])].sort((e, t) => t.length - e.length), g = h.length === 0 ? /* @__PURE__ */ RegExp("\\p{White_Space}|\\p{Cf}", "gu") : RegExp(`${h.join("|")}|\\p{White_Space}|\\p{Cf}`, "gu"), _ = [...new Intl.NumberFormat(n.locale, { useGrouping: !1 }).format(9876543210)].reverse(), v = new Map(_.map((e, t) => [e, t])), y = RegExp(`[${_.join("")}]`, "g");
			return {
				minusSign: l,
				plusSign: u,
				decimal: d,
				group: f,
				literals: g,
				numeral: y,
				numerals: _,
				index: (e) => String(v.get(e)),
				noNumeralUnits: c
			};
		}(e, this.formatter, this.options, t), this.options.style === "percent" && ((this.options.minimumFractionDigits ?? 0) > 18 || (this.options.maximumFractionDigits ?? 0) > 18) && console.warn("NumberParser cannot handle percentages with greater than 18 decimal places, please reduce the number in your options.");
	}
	parse(e) {
		let t = this.formatter.resolvedOptions().useGrouping, n = this.sanitize(e);
		if (!t && this.symbols.group && n.includes(this.symbols.group)) return NaN;
		if (this.symbols.group && (n = n.replaceAll(this.symbols.group, "")), this.symbols.decimal && (n = n.replace(this.symbols.decimal, ".")), this.symbols.minusSign && (n = n.replace(this.symbols.minusSign, "-")), n = n.replace(this.symbols.numeral, this.symbols.index), this.options.style === "percent") {
			let e = n.indexOf("-");
			n = n.replace("-", ""), n = n.replace("+", "");
			let t = n.indexOf(".");
			t === -1 && (t = n.length), n = n.replace(".", ""), n = t - 2 == 0 ? `0.${n}` : t - 2 == -1 ? `0.0${n}` : t - 2 == -2 ? "0.00" : `${n.slice(0, t - 2)}.${n.slice(t - 2)}`, e > -1 && (n = `-${n}`);
		}
		let r = n ? +n : NaN;
		if (isNaN(r)) return NaN;
		if (this.options.style === "percent") {
			let e = {
				...this.options,
				style: "decimal",
				minimumFractionDigits: Math.min((this.options.minimumFractionDigits ?? 0) + 2, 20),
				maximumFractionDigits: Math.min((this.options.maximumFractionDigits ?? 0) + 2, 20)
			};
			return new i6(this.locale, e).parse(new e6(this.locale, e).format(r));
		}
		return this.options.currencySign === "accounting" && n6.test(e) && (r = -1 * r), r;
	}
	sanitize(e) {
		let t = this.formatter.resolvedOptions().useGrouping;
		return this.symbols.noNumeralUnits.length > 0 && this.symbols.noNumeralUnits.find((t) => t.unit === e) ? this.symbols.noNumeralUnits.find((t) => t.unit === e).value.toString() : (e = e.replace(this.symbols.literals, ""), this.symbols.minusSign && (e = e.replace("-", this.symbols.minusSign)), this.options.numberingSystem === "arab" && (this.symbols.decimal && (e = d6(e, ",", this.symbols.decimal), e = d6(e, "،", this.symbols.decimal)), this.symbols.group && t && (e = d6(e, ".", this.symbols.group))), this.symbols.group === "’" && e.includes("'") && t && (e = d6(e, "'", this.symbols.group)), this.symbols.group === "'" && e.includes("’") && t && (e = d6(e, "’", this.symbols.group)), this.options.locale === "fr-FR" && this.symbols.group && t && (e = d6(e, " ", this.symbols.group), e = d6(e, /\u00A0/g, this.symbols.group)), e);
	}
	isValidPartialNumber(e, t = -1e400, n = 1e400) {
		let r = this.formatter.resolvedOptions().useGrouping;
		return e = this.sanitize(e), this.symbols.minusSign && e.startsWith(this.symbols.minusSign) && t < 0 ? e = e.slice(this.symbols.minusSign.length) : this.symbols.plusSign && e.startsWith(this.symbols.plusSign) && n > 0 && (e = e.slice(this.symbols.plusSign.length)), this.symbols.decimal && e.indexOf(this.symbols.decimal) > -1 && this.options.maximumFractionDigits === 0 ? !1 : (this.symbols.group && r && (e = d6(e, this.symbols.group, "")), e = e.replace(this.symbols.numeral, ""), this.symbols.decimal && (e = e.replace(this.symbols.decimal, "")), e.length === 0);
	}
}, l6 = /* @__PURE__ */ new Set([
	"decimal",
	"fraction",
	"integer",
	"minusSign",
	"plusSign",
	"group"
]), u6 = [
	0,
	4,
	2,
	1,
	11,
	20,
	3,
	7,
	100,
	21,
	.1,
	1.1
];
function d6(e, t, n) {
	return e.replaceAll ? e.replaceAll(t, n) : e.split(t).join(n);
}
function f6(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/number-input.utils.mjs
var p6 = (e, t = {}) => new Intl.NumberFormat(e, t), m6 = (e, t = {}) => new i6(e, t), h6 = (e, t) => {
	let { prop: n, computed: r } = t;
	return n("formatOptions") ? e === "" ? NaN : r("parser").parse(e) : parseFloat(e);
}, g6 = (e, t) => {
	let { prop: n, computed: r } = t;
	return Number.isNaN(e) ? "" : n("formatOptions") ? r("formatter").format(e) : e.toString();
}, _6 = (e, t) => {
	let n = e !== void 0 && !Number.isNaN(e) ? e : 1;
	return t?.style === "percent" && (e === void 0 || Number.isNaN(e)) && (n = .01), n;
}, 
// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/number-input.machine.mjs
{ choose: v6, guards: y6, createMachine: b6 } = ot(), { not: x6, and: S6 } = y6, C6 = b6({
	props({ props: e }) {
		let t = _6(e.step, e.formatOptions);
		return {
			dir: "ltr",
			locale: "en-US",
			focusInputOnChange: !0,
			clampValueOnBlur: !e.allowOverflow,
			allowOverflow: !1,
			inputMode: "decimal",
			pattern: "-?[0-9]*(.[0-9]+)?",
			defaultValue: "",
			step: t,
			min: -(2 ** 53 - 1),
			max: 2 ** 53 - 1,
			spinOnPress: !0,
			...e,
			largeStep: e.largeStep ?? 10 * t,
			smallStep: e.smallStep ?? t / 10
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getComputed: n }) {
		return {
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				onChange(t) {
					let r = h6(t, {
						computed: n(),
						prop: e
					});
					e("onValueChange")?.({
						value: t,
						valueAsNumber: r
					});
				}
			})),
			hint: t(() => ({ defaultValue: null })),
			scrubberCursorPoint: t(() => ({
				defaultValue: null,
				hash(e) {
					return e ? `x:${e.x}, y:${e.y}` : "";
				}
			})),
			fieldsetDisabled: t(() => ({ defaultValue: !1 }))
		};
	},
	computed: {
		isRtl: ({ prop: e }) => e("dir") === "rtl",
		valueAsNumber: ({ context: e, computed: t, prop: n }) => h6(e.get("value"), {
			computed: t,
			prop: n
		}),
		formattedValue: ({ computed: e, prop: t }) => g6(e("valueAsNumber"), {
			computed: e,
			prop: t
		}),
		isAtMin: ({ computed: e, prop: t }) => Ci(e("valueAsNumber"), t("min")),
		isAtMax: ({ computed: e, prop: t }) => xi(e("valueAsNumber"), t("max")),
		isOutOfRange: ({ computed: e, prop: t }) => !pi(e("valueAsNumber"), t("min"), t("max")),
		isValueEmpty: ({ context: e }) => e.get("value") === "",
		isDisabled: ({ prop: e, context: t }) => !!e("disabled") || t.get("fieldsetDisabled"),
		canIncrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMax"),
		canDecrement: ({ prop: e, computed: t }) => e("allowOverflow") || !t("isAtMin"),
		valueText: ({ prop: e, context: t }) => nr(S3, e("translations")).valueText?.(t.get("value")),
		formatter: pc(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => p6(e, t)),
		parser: pc(({ prop: e }) => [e("locale"), e("formatOptions")], ([e, t]) => m6(e, t))
	},
	watch({ track: e, action: t, context: n, computed: r, prop: i }) {
		e([
			() => n.get("value"),
			() => i("locale"),
			() => JSON.stringify(i("formatOptions"))
		], () => {
			t(["syncInputElement"]);
		}), e([() => r("isOutOfRange")], () => {
			t(["invokeOnInvalid"]);
		}), e([() => n.hash("scrubberCursorPoint")], () => {
			t(["setVirtualCursorPosition"]);
		});
	},
	effects: ["trackFormControl"],
	on: {
		"VALUE.SET": { actions: ["setRawValue"] },
		"VALUE.CLEAR": { actions: ["clearValue"] },
		"VALUE.INCREMENT": { actions: ["increment"] },
		"VALUE.DECREMENT": { actions: ["decrement"] }
	},
	states: {
		idle: { on: {
			"TRIGGER.PRESS_DOWN": [{
				guard: "isTouchPointer",
				target: "before:spin",
				actions: ["setHint"]
			}, {
				target: "before:spin",
				actions: [
					"focusInput",
					"invokeOnFocus",
					"setHint"
				]
			}],
			"SCRUBBER.PRESS_DOWN": {
				target: "scrubbing",
				actions: [
					"focusInput",
					"invokeOnFocus",
					"setHint",
					"setCursorPoint"
				]
			},
			"INPUT.FOCUS": {
				target: "focused",
				actions: ["focusInput", "invokeOnFocus"]
			}
		} },
		focused: {
			tags: ["focus"],
			effects: ["attachWheelListener"],
			on: {
				"TRIGGER.PRESS_DOWN": [{
					guard: "isTouchPointer",
					target: "before:spin",
					actions: ["setHint"]
				}, {
					target: "before:spin",
					actions: ["focusInput", "setHint"]
				}],
				"SCRUBBER.PRESS_DOWN": {
					target: "scrubbing",
					actions: [
						"focusInput",
						"setHint",
						"setCursorPoint"
					]
				},
				"INPUT.ARROW_UP": { actions: ["increment"] },
				"INPUT.ARROW_DOWN": { actions: ["decrement"] },
				"INPUT.HOME": { actions: ["decrementToMin"] },
				"INPUT.END": { actions: ["incrementToMax"] },
				"INPUT.CHANGE": { actions: ["setValue", "setHint"] },
				"INPUT.BLUR": [
					{
						guard: S6("clampValueOnBlur", x6("isValueEmpty"), x6("isInRange")),
						target: "idle",
						actions: [
							"setClampedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnValueCommit"
						]
					},
					{
						guard: x6("isInRange"),
						target: "idle",
						actions: [
							"setFormattedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnInvalid",
							"invokeOnValueCommit"
						]
					},
					{
						target: "idle",
						actions: [
							"setFormattedValue",
							"clearHint",
							"invokeOnBlur",
							"invokeOnValueCommit"
						]
					}
				],
				"INPUT.ENTER": { actions: [
					"setFormattedValue",
					"clearHint",
					"invokeOnBlur",
					"invokeOnValueCommit"
				] }
			}
		},
		"before:spin": {
			tags: ["focus"],
			effects: ["trackButtonDisabled", "waitForChangeDelay"],
			entry: v6([{
				guard: "isIncrementHint",
				actions: ["increment"]
			}, {
				guard: "isDecrementHint",
				actions: ["decrement"]
			}]),
			on: {
				CHANGE_DELAY: {
					target: "spinning",
					guard: S6("isInRange", "spinOnPress")
				},
				"TRIGGER.PRESS_UP": [{
					guard: "isTouchPointer",
					target: "focused",
					actions: ["clearHint"]
				}, {
					target: "focused",
					actions: ["focusInput", "clearHint"]
				}]
			}
		},
		spinning: {
			tags: ["focus"],
			effects: ["trackButtonDisabled", "spinValue"],
			on: {
				SPIN: [{
					guard: "isIncrementHint",
					actions: ["increment"]
				}, {
					guard: "isDecrementHint",
					actions: ["decrement"]
				}],
				"TRIGGER.PRESS_UP": {
					target: "focused",
					actions: ["focusInput", "clearHint"]
				}
			}
		},
		scrubbing: {
			tags: ["focus"],
			effects: [
				"activatePointerLock",
				"trackMousemove",
				"setupVirtualCursor",
				"preventTextSelection"
			],
			on: {
				"SCRUBBER.POINTER_UP": {
					target: "focused",
					actions: ["focusInput", "clearCursorPoint"]
				},
				"SCRUBBER.POINTER_MOVE": [{
					guard: "isIncrementHint",
					actions: ["increment", "setCursorPoint"]
				}, {
					guard: "isDecrementHint",
					actions: ["decrement", "setCursorPoint"]
				}]
			}
		}
	},
	implementations: {
		guards: {
			clampValueOnBlur: ({ prop: e }) => e("clampValueOnBlur"),
			spinOnPress: ({ prop: e }) => !!e("spinOnPress"),
			isInRange: ({ computed: e }) => !e("isOutOfRange"),
			isValueEmpty: ({ computed: e }) => e("isValueEmpty"),
			isDecrementHint: ({ context: e, event: t }) => (t.hint ?? e.get("hint")) === "decrement",
			isIncrementHint: ({ context: e, event: t }) => (t.hint ?? e.get("hint")) === "increment",
			isTouchPointer: ({ event: e }) => e.pointerType === "touch"
		},
		effects: {
			waitForChangeDelay({ send: e }) {
				let t = setTimeout(() => {
					e({ type: "CHANGE_DELAY" });
				}, 300);
				return () => clearTimeout(t);
			},
			spinValue({ send: e }) {
				let t = setInterval(() => {
					e({ type: "SPIN" });
				}, 50);
				return () => clearInterval(t);
			},
			trackFormControl({ context: e, scope: t }) {
				return gc(h3(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						e.set("value", e.initial("value"));
					}
				});
			},
			setupVirtualCursor({ context: e, scope: t }) {
				return v3(t, e.get("scrubberCursorPoint"));
			},
			preventTextSelection({ scope: e }) {
				return y3(e);
			},
			trackButtonDisabled({ context: e, scope: t, send: n }) {
				return yc(_3(t, e.get("hint")), {
					attributes: ["disabled"],
					callback() {
						n({
							type: "TRIGGER.PRESS_UP",
							src: "attr"
						});
					}
				});
			},
			attachWheelListener({ scope: e, send: t, prop: n }) {
				let r = h3(e);
				if (r && e.isActiveElement(r) && n("allowMouseWheel")) return rr(r, "wheel", function(e) {
					e.preventDefault();
					let n = Math.sign(e.deltaY) * -1;
					n === 1 ? t({ type: "VALUE.INCREMENT" }) : n === -1 && t({ type: "VALUE.DECREMENT" });
				}, { passive: !1 });
			},
			activatePointerLock({ scope: e }) {
				if (!cn()) return (
				// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/pointer-lock.mjs
				function(e, t) {
					let n = e.body;
					if (!("pointerLockElement" in e || "mozPointerLockElement" in e)) return;
					try {
						n.requestPointerLock();
					} catch {}
					let r = [rr(e, "pointerlockchange", function() {}, !1), rr(e, "pointerlockerror", function(t) {
						e.pointerLockElement, console.error("PointerLock error occurred:", t), e.exitPointerLock();
					}, !1)];
					return () => {
						r.forEach((e) => e()), e.exitPointerLock();
					};
				})(e.getDoc());
			},
			trackMousemove({ scope: e, send: t, context: n, computed: r }) {
				let i = e.getDoc();
				return pt(rr(i, "mousemove", function(i) {
					let a = b3(e, {
						point: n.get("scrubberCursorPoint"),
						isRtl: r("isRtl"),
						event: i
					});
					a.hint && t({
						type: "SCRUBBER.POINTER_MOVE",
						hint: a.hint,
						point: a.point
					});
				}, !1), rr(i, "mouseup", function() {
					t({ type: "SCRUBBER.POINTER_UP" });
				}, !1));
			}
		},
		actions: {
			focusInput({ scope: e, prop: t }) {
				if (!t("focusInputOnChange")) return;
				let n = h3(e);
				e.isActiveElement(n) || ar(() => n?.focus({ preventScroll: !0 }));
			},
			increment({ context: e, event: t, prop: n, computed: r }) {
				let i = fi(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = _i(i, n("min"), n("max"))), e.set("value", g6(i, {
					computed: r,
					prop: n
				}));
			},
			decrement({ context: e, event: t, prop: n, computed: r }) {
				let i = gi(r("valueAsNumber"), t.step ?? n("step"));
				n("allowOverflow") || (i = _i(i, n("min"), n("max"))), e.set("value", g6(i, {
					computed: r,
					prop: n
				}));
			},
			setClampedValue({ context: e, prop: t, computed: n }) {
				let r = _i(n("valueAsNumber"), t("min"), t("max"));
				e.set("value", g6(r, {
					computed: n,
					prop: t
				}));
			},
			setRawValue({ context: e, event: t, prop: n, computed: r }) {
				let i = typeof t.value == "number" ? t.value : h6(t.value, {
					computed: r,
					prop: n
				});
				n("allowOverflow") || (i = _i(i, n("min"), n("max"))), e.set("value", g6(i, {
					computed: r,
					prop: n
				}));
			},
			setValue({ context: e, event: t }) {
				let n = t.target?.value ?? t.value;
				e.set("value", n);
			},
			clearValue({ context: e }) {
				e.set("value", "");
			},
			incrementToMax({ context: e, prop: t, computed: n }) {
				let r = g6(t("max"), {
					computed: n,
					prop: t
				});
				e.set("value", r);
			},
			decrementToMin({ context: e, prop: t, computed: n }) {
				let r = g6(t("min"), {
					computed: n,
					prop: t
				});
				e.set("value", r);
			},
			setHint({ context: e, event: t }) {
				e.set("hint", t.hint);
			},
			clearHint({ context: e }) {
				e.set("hint", null);
			},
			invokeOnFocus({ computed: e, prop: t }) {
				t("onFocusChange")?.({
					focused: !0,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnBlur({ computed: e, prop: t }) {
				t("onFocusChange")?.({
					focused: !1,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnInvalid({ computed: e, prop: t, event: n }) {
				if (n.type === "INPUT.CHANGE") return;
				let r = e("valueAsNumber") > t("max") ? "rangeOverflow" : "rangeUnderflow";
				t("onValueInvalid")?.({
					reason: r,
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			invokeOnValueCommit({ computed: e, prop: t }) {
				t("onValueCommit")?.({
					value: e("formattedValue"),
					valueAsNumber: e("valueAsNumber")
				});
			},
			syncInputElement({ context: e, event: t, computed: n, scope: r }) {
				let i = t.type.endsWith("CHANGE") ? e.get("value") : n("formattedValue"), a = h3(r), o = t.selection ?? l3(a, r);
				ar(() => {
					hc(a, i), function(e, t, n) {
						if (e && n.isActiveElement(e)) {
							if (t) try {
								let n = e.value, { start: r, end: i, value: a } = t;
								if (n === a) {
									e.setSelectionRange(r, i);
									return;
								}
								let o = u3(a, n, r), s = r === i ? o : u3(a, n, i), c = Math.max(0, Math.min(o, n.length)), l = Math.max(c, Math.min(s, n.length));
								e.setSelectionRange(c, l);
							} catch {
								let t = e.value.length;
								e.setSelectionRange(t, t);
							}
							else {
								let t = e.value.length;
								e.setSelectionRange(t, t);
							}
						}
					}(a, o, r);
				});
			},
			setFormattedValue({ context: e, computed: t, action: n }) {
				e.set("value", t("formattedValue")), n(["syncInputElement"]);
			},
			setCursorPoint({ context: e, event: t }) {
				e.set("scrubberCursorPoint", t.point);
			},
			clearCursorPoint({ context: e }) {
				e.set("scrubberCursorPoint", null);
			},
			setVirtualCursorPosition({ context: e, scope: t }) {
				let n = g3(t), r = e.get("scrubberCursorPoint");
				n && r && (n.style.transform = `translate3d(${r.x}px, ${r.y}px, 0px)`);
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/number-input/use-number-input.svelte.js
w6 = (e = {}) => {
	let t = or(), n = gr(), r = ft(), i = K(() => {
		let i = ri(e);
		return pr(i, ["id"]), {
			ids: {
				label: r?.()?.ids.label,
				input: r?.()?.ids.control
			},
			dir: n().dir,
			locale: n().locale,
			disabled: r?.()?.disabled,
			readOnly: r?.()?.readOnly,
			invalid: r?.()?.invalid,
			required: r?.()?.required,
			getRootNode: t().getRootNode,
			...i
		};
	}), a = fr(C6, () => B(i)), o = K(() => (
	// ../../node_modules/.pnpm/@zag-js+number-input@1.43.3/node_modules/@zag-js/number-input/dist/number-input.connect.mjs
	function(e, t) {
		let { state: n, send: r, prop: i, scope: a, computed: o } = e, s = n.hasTag("focus"), c = o("isDisabled"), l = !!i("readOnly"), u = !!i("required"), d = n.matches("scrubbing"), f = o("isValueEmpty"), p = i("invalid") === void 0 ? o("isOutOfRange") : !!i("invalid"), m = c || !o("canIncrement") || l, h = c || !o("canDecrement") || l, g = nr(S3, i("translations"));
		return {
			focused: s,
			invalid: p,
			empty: f,
			value: o("formattedValue"),
			valueAsNumber: o("valueAsNumber"),
			setValue(e) {
				r({
					type: "VALUE.SET",
					value: e
				});
			},
			clearValue() {
				r({ type: "VALUE.CLEAR" });
			},
			increment() {
				r({ type: "VALUE.INCREMENT" });
			},
			decrement() {
				r({ type: "VALUE.DECREMENT" });
			},
			setToMax() {
				r({
					type: "VALUE.SET",
					value: i("max")
				});
			},
			setToMin() {
				r({
					type: "VALUE.SET",
					value: i("min")
				});
			},
			focus() {
				h3(a)?.focus();
			},
			getRootProps() {
				return t.element({
					id: ((e) => e.ids?.root ?? `number-input:${e.id}`)(a),
					...c3.root.attrs,
					dir: i("dir"),
					"data-disabled": Z(c),
					"data-focus": Z(s),
					"data-invalid": Z(p),
					"data-scrubbing": Z(d)
				});
			},
			getLabelProps() {
				return t.label({
					...c3.label.attrs,
					dir: i("dir"),
					"data-disabled": Z(c),
					"data-focus": Z(s),
					"data-invalid": Z(p),
					"data-required": Z(u),
					"data-scrubbing": Z(d),
					id: ((e) => e.ids?.label ?? `number-input:${e.id}:label`)(a),
					htmlFor: d3(a),
					onClick() {
						ar(() => {
							mc(h3(a));
						});
					}
				});
			},
			getControlProps() {
				return t.element({
					...c3.control.attrs,
					dir: i("dir"),
					role: "group",
					"aria-disabled": c,
					"data-focus": Z(s),
					"data-disabled": Z(c),
					"data-invalid": Z(p),
					"data-scrubbing": Z(d),
					"aria-invalid": un(p)
				});
			},
			getValueTextProps() {
				return t.element({
					...c3.valueText.attrs,
					dir: i("dir"),
					"data-disabled": Z(c),
					"data-invalid": Z(p),
					"data-focus": Z(s),
					"data-scrubbing": Z(d)
				});
			},
			getInputProps() {
				return t.input({
					...c3.input.attrs,
					dir: i("dir"),
					name: i("name"),
					form: i("form"),
					id: d3(a),
					role: "spinbutton",
					defaultValue: o("formattedValue"),
					pattern: i("formatOptions") ? void 0 : i("pattern"),
					inputMode: i("inputMode"),
					"aria-invalid": un(p),
					"data-invalid": Z(p),
					disabled: c,
					"data-disabled": Z(c),
					readOnly: l,
					required: i("required"),
					autoComplete: "off",
					autoCorrect: "off",
					spellCheck: "false",
					type: "text",
					"aria-roledescription": "numberfield",
					"aria-valuemin": i("min"),
					"aria-valuemax": i("max"),
					"aria-valuenow": Number.isNaN(o("valueAsNumber")) ? void 0 : o("valueAsNumber"),
					"aria-valuetext": o("valueText"),
					"data-scrubbing": Z(d),
					onFocus() {
						r({ type: "INPUT.FOCUS" });
					},
					onBlur() {
						r({ type: "INPUT.BLUR" });
					},
					onInput(e) {
						let t = l3(e.currentTarget, a);
						r({
							type: "INPUT.CHANGE",
							target: e.currentTarget,
							hint: "set",
							selection: t
						});
					},
					onBeforeInput(e) {
						try {
							let { selectionStart: t, selectionEnd: n, value: r } = e.currentTarget, i = r.slice(0, t) + (e.data ?? "") + r.slice(n);
							o("parser").isValidPartialNumber(i) || e.preventDefault();
						} catch {}
					},
					onKeyDown(e) {
						if (e.defaultPrevented || l || pn(e)) return;
						let t = si(e, {
							step: i("step"),
							largeStep: i("largeStep"),
							smallStep: i("smallStep")
						});
						(0, {
							ArrowUp() {
								r({
									type: "INPUT.ARROW_UP",
									step: t
								}), e.preventDefault();
							},
							ArrowDown() {
								r({
									type: "INPUT.ARROW_DOWN",
									step: t
								}), e.preventDefault();
							},
							Home() {
								St(e) || (r({ type: "INPUT.HOME" }), e.preventDefault());
							},
							End() {
								St(e) || (r({ type: "INPUT.END" }), e.preventDefault());
							},
							Enter(e) {
								let t = l3(e.currentTarget, a);
								r({
									type: "INPUT.ENTER",
									selection: t
								});
							}
						}[e.key])?.(e);
					}
				});
			},
			getDecrementTriggerProps() {
				return t.button({
					...c3.decrementTrigger.attrs,
					dir: i("dir"),
					id: p3(a),
					disabled: h,
					"data-disabled": Z(h),
					"aria-label": g.decrementLabel,
					type: "button",
					tabIndex: -1,
					"aria-controls": d3(a),
					"data-scrubbing": Z(d),
					onPointerDown(e) {
						h || hn(e) && (r({
							type: "TRIGGER.PRESS_DOWN",
							hint: "decrement",
							pointerType: e.pointerType
						}), e.pointerType === "mouse" && e.preventDefault(), e.pointerType === "touch" && e.currentTarget?.focus({ preventScroll: !0 }));
					},
					onPointerUp(e) {
						r({
							type: "TRIGGER.PRESS_UP",
							hint: "decrement",
							pointerType: e.pointerType
						});
					},
					onPointerLeave() {
						h || r({
							type: "TRIGGER.PRESS_UP",
							hint: "decrement"
						});
					}
				});
			},
			getIncrementTriggerProps() {
				return t.button({
					...c3.incrementTrigger.attrs,
					dir: i("dir"),
					id: f3(a),
					disabled: m,
					"data-disabled": Z(m),
					"aria-label": g.incrementLabel,
					type: "button",
					tabIndex: -1,
					"aria-controls": d3(a),
					"data-scrubbing": Z(d),
					onPointerDown(e) {
						!m && hn(e) && (r({
							type: "TRIGGER.PRESS_DOWN",
							hint: "increment",
							pointerType: e.pointerType
						}), e.pointerType === "mouse" && e.preventDefault(), e.pointerType === "touch" && e.currentTarget?.focus({ preventScroll: !0 }));
					},
					onPointerUp(e) {
						r({
							type: "TRIGGER.PRESS_UP",
							hint: "increment",
							pointerType: e.pointerType
						});
					},
					onPointerLeave(e) {
						r({
							type: "TRIGGER.PRESS_UP",
							hint: "increment",
							pointerType: e.pointerType
						});
					}
				});
			},
			getScrubberProps() {
				return t.element({
					...c3.scrubber.attrs,
					dir: i("dir"),
					"data-disabled": Z(c),
					id: ((e) => e.ids?.scrubber ?? `number-input:${e.id}:scrubber`)(a),
					role: "presentation",
					"data-scrubbing": Z(d),
					onMouseDown(e) {
						if (c || !hn(e)) return;
						let t = ni(e), n = vn(e.currentTarget).devicePixelRatio;
						t.x -= Si(7.5, n), t.y -= Si(7.5, n), r({
							type: "SCRUBBER.PRESS_DOWN",
							point: t
						}), e.preventDefault(), ar(() => {
							mc(h3(a));
						});
					},
					style: { cursor: c ? void 0 : "ew-resize" }
				});
			}
		};
	})(a, En));
	return () => B(o);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/number-input/number-input-root-provider.svelte
T6 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"value"
]);
function E6(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = O(t, "value", 7), a = W(t, T6), o = K(() => Q(r()().getRootProps(), a));
	return i3(() => r()()), X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		},
		get value() {
			return r();
		},
		set value(e) {
			r(e), i();
		}
	});
}
r(E6, {
	ref: {},
	value: {}
}, [], [], { mode: "open" });
// src/kit/NumberInput.svelte
var eb = (e, t = v) => {
	var n = cb(), r = P(n);
	U(() => x(r, "d", t())), T(e, n);
}, tb = (e) => typeof e == "number" && Number.isFinite(e) ? e : null;
function nb(e) {
	try {
		return new Intl.NumberFormat("en", {
			style: "currency",
			currency: e
		}).resolvedOptions().maximumFractionDigits ?? 0;
	} catch {
		return null;
	}
}
function rb(e) {
	let [t = "", n] = String(e).split("e");
	return Math.max(0, (t.split(".")[1]?.length ?? 0) - Number(n ?? 0));
}
function ib(e, t) {
	if (!Number.isFinite(e)) return e;
	let [n = "", r] = String(e).split("e");
	return Number(`${n}e${Number(r ?? 0) + t}`);
}
function ab(e, t, n) {
	let r = new Intl.NumberFormat(t).formatToParts(1234.5), i = r.find((e) => e.type === "group")?.value, a = r.find((e) => e.type === "decimal")?.value ?? ".";
	if ([...e].some((e) => (e === "." || e === ",") && e !== i && e !== a)) return !0;
	let [o = "", ...s] = e.split(a);
	if (s.length > 1) return !0;
	if (!i) return !1;
	if (!n) return e.includes(i);
	if (s.some((e) => e.includes(i))) return !0;
	if (!o.includes(i)) return !1;
	let c = o.split(i).map((e) => e.replace(/[^0-9]/g, ""));
	return !/^[1-9][0-9]{0,2}$/.test(c[0] ?? "") || c.slice(1).some((e) => !/^[0-9]{3}$/.test(e));
}
var ob = {
	comma_dot: "en-US",
	dot_comma: "de-DE",
	space_comma: "fr-FR"
}, sb = {
	ArrowUp: [1, 1],
	ArrowDown: [-1, 1],
	PageUp: [1, 10],
	PageDown: [-1, 10]
}, cb = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path></path></svg>"), lb = n("<span id=\"af-described\" hidden=\"\"> </span>"), ub = n("<button type=\"button\" part=\"decrement\" class=\"af-button ghost icon xs svelte-gc58zb\" tabindex=\"-1\"><!></button> <button type=\"button\" part=\"increment\" class=\"af-button ghost icon xs svelte-gc58zb\" tabindex=\"-1\"><!></button>", 1), db = n("<input/> <!>", 1), fb = n("<!> <div class=\"af-kit\"><!> <!></div>", 1), pb = {
	hash: "svelte-gc58zb",
	code: ":host {display:inline-block;max-width:100%;vertical-align:middle;}[data-scope='number-input'][data-part='root'] {display:block;}[data-scope='number-input'][data-part='control'] {display:flex;align-items:center;box-sizing:border-box;width:100%;height:36px;padding:4px 12px;border:1px solid var(--k-input);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 30%, transparent) calc(var(--k-dark, 0) * 100%), transparent);box-shadow:0 1px 2px 0 rgb(0 0 0 / 0.05);font-size:16px;line-height:24px;transition:color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}\n  @media (min-width: 48rem) {[data-scope='number-input'][data-part='control'] {font-size:14px;line-height:20px;} }[data-scope='number-input'][data-part='control'][data-steppers] {padding-right:4px;}[data-scope='number-input'][data-part='control']:has(input:focus-visible) {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='number-input'][data-part='control']:has(input[aria-invalid='true']) {border-color:var(--k-danger);}[data-scope='number-input'][data-part='control']:has(input[aria-invalid='true']:focus-visible) {box-shadow:0 0 0 3px color-mix(in oklab, var(--k-danger) calc(20% + var(--k-dark, 0) * 20%), transparent), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='number-input'][data-part='control'][data-disabled] {opacity:0.5;cursor:not-allowed;}[data-scope='number-input'][data-part='input'] {flex:1;min-width:0;width:8em;height:100%;padding:0;border:0;outline:none;background:transparent;color:inherit;font:inherit;}[data-scope='number-input'][data-part='input']::placeholder {color:var(--k-muted);opacity:1;}[data-scope='number-input'][data-part='input']::selection {background:var(--k-primary);color:var(--k-primary-fg);}[data-scope='number-input'][data-part='input']:disabled {pointer-events:none;cursor:not-allowed;}.af-button.svelte-gc58zb {flex:none;}\n  @media (prefers-reduced-motion: reduce) {[data-scope='number-input'][data-part='control'] {transition:none;} }\n  @media (forced-colors: active) {[data-scope='number-input'][data-part='control']:has(input:focus-visible) {outline:2px solid;outline-offset:2px;}\n  }"
};
function mb(e, t) {
	let n = M();
	I(t, !0), l(e, pb);
	let r = O(t, "value", 7, null), a = O(t, "min", 7, null), o = O(t, "max", 7, null), s = O(t, "step", 7, null), c = O(t, "precision", 7, null), u = O(t, "fractional", 7, !1), d = O(t, "unscaled", 7, !1), f = O(t, "format", 7, "plain"), m = O(t, "currency", 7, "VND"), h = O(t, "steppers", 7, !1), _ = O(t, "placeholder", 7, null), v = O(t, "label", 7, null), y = O(t, "disabled", 7, !1), S = O(t, "locale", 7, null), C = O(t, "separators", 7, null), ee = O(t, "strings", 7, null), k = O(t, "name", 7, null), A = O(t, "required", 7, !1), F = O(t, "readonly", 7, !1), ae = O(t, "description", 7, null), L = O(t, "error", 7, null), z = O(t, "invalid", 7, !1), H = t.$$host, oe = _e(H), ce = `${n}-input`, le = K(() => sr(S(), ee() ?? void 0)), ue = K(() => st(S()) ? "vi-VN" : "en-GB"), W = K(() => C() && Object.hasOwn(ob, C()) ? ob[C()] : B(ue)), G = K(() => C() !== "none"), de = K(() => tb(r())), J = K(() => tb(a())), fe = K(() => tb(o())), pe = K(() => f() === "currency" || f() === "percent" ? f() : "decimal"), me = K(() => B(pe) === "percent" && !!d()), ge = K(() => tb(s()) !== null && s() > 0 ? s() : B(pe) === "percent" && !B(me) ? .01 : 1), ve = K(() => B(pe) === "percent" && !B(me) ? Number((B(ge) * 100).toFixed(10)) : B(ge)), ye = K(() => tb(c()) !== null && c() >= 0), be = K(() => !B(ye) && (!!u() || B(me))), xe = K(() => B(ye) ? Math.min(20, Math.floor(c())) : B(be) ? B(pe) === "percent" ? 18 : 20 : Number.isInteger(B(ve)) ? 0 : 2), Se = K(() => m() && nb(m()) !== null ? m().toUpperCase() : "VND"), Ce = K(() => ({
		...B(pe) === "currency" ? {
			style: B(pe),
			currency: B(Se),
			minimumFractionDigits: Math.min(nb(B(Se)) ?? 0, B(xe)),
			maximumFractionDigits: B(xe)
		} : {
			style: B(pe),
			maximumFractionDigits: B(xe)
		},
		useGrouping: B(G)
	})), we = K(() => new Intl.NumberFormat(B(W), B(Ce))), Te = (e) => B(we).format(B(me) ? ib(e, -2) : e), Ee = K(() => B(de) === null ? "" : Te(B(de))), et = K(() => Math.min(20, Math.max(B(xe) + (B(pe) === "percent" && !B(me) ? 2 : 0), rb(B(ge))))), tt = (e, t = B(et)) => Number(e.toFixed(t)), nt = q(null), ct = q(""), lt = K(() => C() === "space_comma" ? B(ct).replace(/(?<=[0-9])[ \u00a0](?=[0-9])/g, " ") : B(ct)), ut = q(!1), ft = q(!1), mt = "", ht = null;
	re(() => {
		let e = B(Ee);
		e !== ht && (ht = e, ne(() => {
			B(ft) && (Y(ft, !1), Y(ut, !1));
		})), B(ut) || (Y(ct, e, !0), B(nt) && B(nt).value !== e && (B(nt).value = e));
	});
	let gt = q(!1), _t = K(() => !!y() || B(gt)), vt = K(() => [ae(), L()].filter(Boolean).join(" ")), yt = w6(() => ({
		id: n,
		ids: { input: ce },
		getRootNode: () => H.shadowRoot,
		locale: B(W),
		dir: oe,
		value: B(lt),
		formatOptions: B(Ce),
		step: B(ge),
		min: B(J) ?? void 0,
		max: B(fe) ?? void 0,
		allowOverflow: !0,
		allowMouseWheel: !1,
		spinOnPress: !1,
		focusInputOnChange: !1,
		disabled: B(_t),
		readOnly: !!F(),
		invalid: !!z()
	}));
	j(() => {
		H.toggleAttribute("data-unparsed", B(ft));
	});
	let bt = K(() => B(ft) ? { badInput: !0 } : A() && B(de) === null ? { valueMissing: !0 } : B(de) !== null && B(J) !== null && B(de) < B(J) ? { rangeUnderflow: !0 } : B(de) !== null && B(fe) !== null && B(de) > B(fe) ? { rangeOverflow: !0 } : {}), xt = K(() => "badInput" in B(bt) ? at(rt(B(le), "badNumber"), { example: new Intl.NumberFormat(B(W), { useGrouping: B(G) }).format(1234.5) }) : "valueMissing" in B(bt) ? rt(B(le), "valueMissing") : "rangeUnderflow" in B(bt) ? at(rt(B(le), "numberUnderflow"), { min: Te(B(J)) }) : "rangeOverflow" in B(bt) ? at(rt(B(le), "numberOverflow"), { max: Te(B(fe)) }) : "");
	j(() => br(H, {
		name: k(),
		value: B(de) === null ? null : String(B(de)),
		validity: B(bt),
		message: B(xt),
		anchor: B(nt)
	})), dt(H, {
		reset() {
			let e = H.getAttribute("value"), t = e === null || e.trim() === "" ? null : tb(Number(e));
			t !== B(de) && he(H, "change", { value: t });
		},
		disabled(e) {
			Y(gt, e, !0);
		}
	});
	function St(e) {
		let t = B(ft);
		Y(ft, !1), (e !== B(de) || t) && he(H, "change", { value: e });
	}
	let Ct = () => {
		if (B(ct).trim() === "") return null;
		let e = yt().valueAsNumber;
		return B(me) ? ib(e, 2) : e;
	};
	function wt() {
		if (!B(ut)) return;
		if (ab(B(lt), B(W), B(G))) {
			B(ft) && B(ct) === mt || he(H, "unparsed", { text: B(ct) }), mt = B(ct), Y(ft, !0);
			return;
		}
		let e = Ct();
		Y(ut, !1), e === null || Number.isFinite(e) ? St(e === null ? null : tt(e)) : B(ft) && St(B(de));
	}
	function Tt(e, t = 1) {
		if (B(_t) || F()) return;
		let n = B(ut) && !ab(B(lt), B(W), B(G)) ? Ct() : B(de);
		Y(ut, !1);
		let r = n !== null && Number.isFinite(n) ? n : 0, i = tt(r + e * t * B(ge), B(be) ? Math.min(B(et), Math.max(rb(r), rb(B(ge)))) : B(et));
		B(J) !== null && (i = Math.max(i, B(J))), B(fe) !== null && (i = Math.min(i, B(fe))), St(i);
	}
	function Et(e) {
		if (e.target !== B(nt) || e.isComposing) return;
		let t = sb[e.key];
		e.key === "Enter" ? (e.preventDefault(), wt()) : t && (e.preventDefault(), Tt(...t));
	}
	let en = K(() => {
		let { onkeydown: e, onfocusout: t, oninput: n, ...r } = yt().getInputProps();
		return {
			...r,
			onfocusout(e) {
				B(ft) || t?.(e);
			},
			oninput(e) {
				Y(ct, e.currentTarget.value, !0), Y(ut, !0), n?.(e);
			}
		};
	}), tn = K(() => B(de) !== null && B(J) !== null && B(de) <= B(J)), nn = K(() => B(de) !== null && B(fe) !== null && B(de) >= B(fe));
	var rn = {
		get value() {
			return r();
		},
		set value(e = null) {
			r(e), i();
		},
		get min() {
			return a();
		},
		set min(e = null) {
			a(e), i();
		},
		get max() {
			return o();
		},
		set max(e = null) {
			o(e), i();
		},
		get step() {
			return s();
		},
		set step(e = null) {
			s(e), i();
		},
		get precision() {
			return c();
		},
		set precision(e = null) {
			c(e), i();
		},
		get fractional() {
			return u();
		},
		set fractional(e = !1) {
			u(e), i();
		},
		get unscaled() {
			return d();
		},
		set unscaled(e = !1) {
			d(e), i();
		},
		get format() {
			return f();
		},
		set format(e = "plain") {
			f(e), i();
		},
		get currency() {
			return m();
		},
		set currency(e = "VND") {
			m(e), i();
		},
		get steppers() {
			return h();
		},
		set steppers(e = !1) {
			h(e), i();
		},
		get placeholder() {
			return _();
		},
		set placeholder(e = null) {
			_(e), i();
		},
		get label() {
			return v();
		},
		set label(e = null) {
			v(e), i();
		},
		get disabled() {
			return y();
		},
		set disabled(e = !1) {
			y(e), i();
		},
		get locale() {
			return S();
		},
		set locale(e = null) {
			S(e), i();
		},
		get separators() {
			return C();
		},
		set separators(e = null) {
			C(e), i();
		},
		get strings() {
			return ee();
		},
		set strings(e = null) {
			ee(e), i();
		},
		get name() {
			return k();
		},
		set name(e = null) {
			k(e), i();
		},
		get required() {
			return A();
		},
		set required(e = !1) {
			A(e), i();
		},
		get readonly() {
			return F();
		},
		set readonly(e = !1) {
			F(e), i();
		},
		get description() {
			return ae();
		},
		set description(e = null) {
			ae(e), i();
		},
		get error() {
			return L();
		},
		set error(e = null) {
			L(e), i();
		},
		get invalid() {
			return z();
		},
		set invalid(e = !1) {
			z(e), i();
		}
	}, an = fb(), on = R(an);
	vr(on, {});
	var sn = N(on, 2), cn = V(sn), ln = (e) => {
		var t = lb(), n = P(t, !0);
		U(() => E(n, B(vt))), T(e, t);
	};
	w(cn, (e) => {
		B(vt) && e(ln);
	});
	var un = N(cn, 2);
	return b(un, () => E6, (e, t) => {
		t(e, {
			get value() {
				return yt;
			},
			children: (e, t) => {
				var n = D(), r = R(n);
				{
					let e = K(() => h() ? "" : void 0);
					b(r, () => s3, (t, n) => {
						n(t, {
							part: "control",
							get "data-steppers"() {
								return B(e);
							},
							onkeydowncapture: Et,
							children: (e, t) => {
								var n = db(), r = R(n);
								ie(r, () => ({
									...B(en),
									part: "input",
									value: B(ct),
									placeholder: _() || void 0,
									"aria-label": v() || _() || void 0,
									"aria-describedby": B(vt) ? "af-described" : void 0,
									"aria-invalid": z() || B(ft) ? "true" : void 0,
									"aria-required": A() ? "true" : void 0,
									"aria-valuenow": B(de) ?? void 0,
									"aria-valuemin": B(J) ?? void 0,
									"aria-valuemax": B(fe) ?? void 0,
									"aria-valuetext": B(ct) || void 0,
									onblur: wt
								}), void 0, void 0, void 0, "svelte-gc58zb", !0), te(r, (e) => Y(nt, e), () => B(nt));
								var i = N(r, 2), a = (e) => {
									var t = ub(), n = R(t);
									eb(V(n), () => "m6 9 6 6 6-6"), p(n);
									var r = N(n, 2);
									eb(V(r), () => "m18 15-6-6-6 6"), p(r), U(() => {
										x(n, "aria-label", B(le).decrease), x(n, "aria-controls", ce), n.disabled = B(_t) || !!F() || B(tn), x(r, "aria-label", B(le).increase), x(r, "aria-controls", ce), r.disabled = B(_t) || !!F() || B(nn);
									}), se("mousedown", n, (e) => e.preventDefault()), se("click", n, () => Tt(-1)), se("mousedown", r, (e) => e.preventDefault()), se("click", r, () => Tt(1)), T(e, t);
								};
								w(i, (e) => {
									h() && e(a);
								}), T(e, n);
							},
							$$slots: { default: !0 }
						});
					});
				}
				T(e, n);
			},
			$$slots: { default: !0 }
		});
	}), p(sn), T(e, an), g(rn);
}
z(["mousedown", "click"]), r(mb, {
	value: {
		attribute: "value",
		type: "Number"
	},
	min: {
		attribute: "min",
		type: "Number"
	},
	max: {
		attribute: "max",
		type: "Number"
	},
	step: {
		attribute: "step",
		type: "Number"
	},
	precision: {
		attribute: "precision",
		type: "Number"
	},
	fractional: {
		attribute: "fractional",
		type: "Boolean"
	},
	unscaled: {
		attribute: "unscaled",
		type: "Boolean"
	},
	format: {
		attribute: "format",
		type: "String"
	},
	currency: {
		attribute: "currency",
		type: "String"
	},
	steppers: {
		attribute: "steppers",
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
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	separators: {
		attribute: "separators",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, function(e) {
	let t = lt(e);
	return class extends t {
		attributeChangedCallback(e, t, n) {
			super.attributeChangedCallback(e, t, e === "value" && n !== null && n.trim() === "" ? null : n);
		}
	};
});
// src/kit/Pager.svelte
var hb = n("<span class=\"note svelte-1ygr0dr\"> </span>"), gb = n("<span class=\"af-spinner\" aria-hidden=\"true\"></span>"), _b = n("<button type=\"button\" part=\"more\" class=\"af-button ghost sm more svelte-1ygr0dr\"><!> </button>"), vb = n("<!> <!>", 1), yb = n("<div part=\"page-size\" class=\"size svelte-1ygr0dr\"><span class=\"note svelte-1ygr0dr\" aria-hidden=\"true\"> </span> <af-select></af-select></div>", 2), bb = n("<span part=\"range\" class=\"note svelte-1ygr0dr\"> </span>"), xb = n("<!> <!> <button type=\"button\" part=\"prev\" class=\"af-button sm step svelte-1ygr0dr\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 18-6-6 6-6\"></path></svg> </button> <button type=\"button\" part=\"next\" class=\"af-button sm step svelte-1ygr0dr\"> <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"></path></svg></button>", 1), Sb = n("<span> </span>"), Cb = n("<div class=\"af-kit row svelte-1ygr0dr\"><!></div> <div part=\"status\" role=\"status\" class=\"live svelte-1ygr0dr\"><!></div>", 1), wb = {
	hash: "svelte-1ygr0dr",
	code: ":host {display:block;}.row.svelte-1ygr0dr {display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;}.size.svelte-1ygr0dr {display:flex;align-items:center;gap:8px;}.note.svelte-1ygr0dr {font-size:12px;line-height:16px;color:var(--k-muted);white-space:nowrap;}.size.svelte-1ygr0dr af-select:where(.svelte-1ygr0dr) {width:76px;}button.af-button.sm.step.svelte-1ygr0dr {gap:4px;}button.af-button.sm.more.svelte-1ygr0dr {font-size:12px;line-height:16px;}.live.svelte-1ygr0dr {position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}"
};
function Tb(e, t) {
	I(t, !0), l(e, wb);
	let n = O(t, "mode", 7, "pages"), r = O(t, "hasPrev", 7, !1), o = O(t, "hasNext", 7, !1), s = O(t, "hasMore", 7, !1), c = O(t, "busy", 7, !1), u = O(t, "pageSize", 7, null), d = O(t, "pageSizes", 7, null), m = O(t, "rangeStart", 7, null), h = O(t, "rangeEnd", 7, null), _ = O(t, "total", 7, null), v = O(t, "shown", 7, null), y = O(t, "focusNew", 7, !1), b = O(t, "controls", 7, null), C = O(t, "locale", 7, null), D = O(t, "strings", 7, null), ee = t.$$host, k = K(() => sr(C(), D() ?? void 0)), A = (e) => {
		let t = typeof e == "string" && e.trim() !== "" ? Number(e) : e;
		return typeof t == "number" && Number.isFinite(t) ? t : null;
	}, M = K(() => new Intl.NumberFormat(st(C()) ? "vi-VN" : "en-GB")), re = (e) => B(M).format(e), ie = K(() => n() === "more"), F = K(() => A(m())), L = K(() => A(h())), z = K(() => A(_())), H = K(() => A(v())), oe = K(() => A(u())), ce = K(() => (d() ?? []).map(A).filter((e) => e !== null)), le = K(() => B(F) === null || B(L) === null ? "" : at(B(z) === null ? B(k).pageRangeOpen : B(k).pageRange, {
		start: re(B(F)),
		end: re(B(L)),
		total: B(z) === null ? "" : re(B(z))
	})), ue = K(() => B(H) === null ? "" : at(B(z) === null ? B(k).shownOnly : B(k).shownOf, {
		shown: re(B(H)),
		total: B(z) === null ? "" : re(B(z))
	})), W = K(() => B(ie) ? !!s() || B(H) !== null : !!r() || !!o() || B(le) !== ""), G = K(() => !r() || !!c()), de = K(() => !o() || !!c()), J = q(""), fe = q(0), pe = !1, me = 0, ge = !1, _e = !1, ve = q(null), ye = q(null);
	j(() => {
		B(H), s();
		let e = !!c();
		ne(() => {
			pe && (e && (ge = !0), _e || (_e = !0, queueMicrotask(be)));
		});
	});
	function be() {
		if (_e = !1, !pe) return;
		let e = B(H), t = !!s();
		e !== null && e > me ? (pe = !1, Y(J, at(B(k).moreLoaded, { count: re(e - me) }), !0), Y(fe, B(fe) + 1), Se(e - me)) : c() || !ge && t || (pe = !1, Se(0));
	}
	function Se(e) {
		let t = xe(), n = !t || t === document.body, r = !!B(ve)?.isConnected, i = r && t === B(ve), a = e > 0 ? function() {
			let e = Ce(b());
			if (!e || !we) return null;
			let t = [...e.children].find((e) => !we.has(e));
			return t instanceof HTMLElement || t instanceof SVGElement ? t : null;
		}() : null;
		(e > 0 && y() && b() && (i || n) || n && !r) && function(e) {
			e?.isConnected && (!e.hasAttribute("tabindex") && e.tabIndex < 0 && e.setAttribute("tabindex", "-1"), e.focus());
		}(a ?? B(ye));
	}
	function Ce(e) {
		if (!e) return null;
		let t = ee.getRootNode();
		return (typeof t.getElementById == "function" ? t : document).getElementById(e);
	}
	let we = null;
	function Te() {
		let e = Ce(b());
		for (let t of ee.shadowRoot?.querySelectorAll("button[part=\"prev\"], button[part=\"next\"], button[part=\"more\"]") ?? []) "ariaControlsElements" in t && (t.ariaControlsElements = e ? [e] : null);
	}
	j(() => {
		b(), B(W), B(ie), s(), Te();
	});
	function Ee(e, t) {
		Te(), e || (t === "more" && (we = new Set(Ce(b())?.children ?? []), pe = !0, me = B(H) ?? 0, ge = !1, Y(J, "")), he(ee, t, {}));
	}
	function et(e) {
		let t = A(e.detail?.value);
		t !== null && he(ee, "page-size-change", { pageSize: t });
	}
	var tt = {
		get mode() {
			return n();
		},
		set mode(e = "pages") {
			n(e), i();
		},
		get hasPrev() {
			return r();
		},
		set hasPrev(e = !1) {
			r(e), i();
		},
		get hasNext() {
			return o();
		},
		set hasNext(e = !1) {
			o(e), i();
		},
		get hasMore() {
			return s();
		},
		set hasMore(e = !1) {
			s(e), i();
		},
		get busy() {
			return c();
		},
		set busy(e = !1) {
			c(e), i();
		},
		get pageSize() {
			return u();
		},
		set pageSize(e = null) {
			u(e), i();
		},
		get pageSizes() {
			return d();
		},
		set pageSizes(e = null) {
			d(e), i();
		},
		get rangeStart() {
			return m();
		},
		set rangeStart(e = null) {
			m(e), i();
		},
		get rangeEnd() {
			return h();
		},
		set rangeEnd(e = null) {
			h(e), i();
		},
		get total() {
			return _();
		},
		set total(e = null) {
			_(e), i();
		},
		get shown() {
			return v();
		},
		set shown(e = null) {
			v(e), i();
		},
		get focusNew() {
			return y();
		},
		set focusNew(e = !1) {
			y(e), i();
		},
		get controls() {
			return b();
		},
		set controls(e = null) {
			b(e), i();
		},
		get locale() {
			return C();
		},
		set locale(e = null) {
			C(e), i();
		},
		get strings() {
			return D();
		},
		set strings(e = null) {
			D(e), i();
		}
	}, nt = vb(), rt = R(nt);
	vr(rt, {});
	var ct = N(rt, 2), lt = (e) => {
		var t = Cb(), n = R(t), r = V(n), i = (e) => {
			var t = vb(), n = R(t), r = (e) => {
				var t = hb(), n = P(t, !0);
				U(() => E(n, B(ue))), T(e, t);
			};
			w(n, (e) => {
				B(ue) && e(r);
			});
			var i = N(n, 2), a = (e) => {
				var t = _b(), n = V(t), r = (e) => {
					var t = gb();
					T(e, t);
				};
				w(n, (e) => {
					c() && e(r);
				});
				var i = N(n, 1, !0);
				p(t), te(t, (e) => Y(ve, e), () => B(ve)), U(() => {
					x(t, "aria-controls", b() || void 0), x(t, "aria-disabled", c() ? "true" : void 0), E(i, B(k).loadMore);
				}), se("click", t, () => Ee(!!c(), "more")), T(e, t);
			};
			w(i, (e) => {
				s() && e(a);
			}), T(e, t);
		}, o = (e) => {
			var t = xb(), n = R(t), r = (e) => {
				var t = yb(), n = V(t), r = P(n, !0), i = N(n, 2);
				a(i, "size", "sm"), U(() => a(i, "label", B(k).rowsPerPage)), U((e) => a(i, "value", e), [() => String(B(oe))]), U((e) => a(i, "options", e), [() => B(ce).map((e) => ({
					value: String(e),
					label: re(e)
				}))]), U(() => a(i, "locale", C() || void 0)), U(() => a(i, "strings", D() ?? void 0)), f(i, 1, "svelte-1ygr0dr"), p(t), U(() => E(r, B(k).rowsPerPage)), se("change", i, et), T(e, t);
			};
			w(n, (e) => {
				B(oe) !== null && B(ce).length > 0 && e(r);
			});
			var i = N(n, 2), o = (e) => {
				var t = bb(), n = P(t, !0);
				U(() => E(n, B(le))), T(e, t);
			};
			w(i, (e) => {
				B(le) && e(o);
			});
			var s = N(i, 2), c = N(V(s), 1, !0);
			p(s);
			var l = N(s, 2), u = V(l, !0);
			ae(), p(l), U(() => {
				x(s, "aria-controls", b() || void 0), x(s, "aria-disabled", B(G) ? "true" : void 0), E(c, B(k).previous), x(l, "aria-controls", b() || void 0), x(l, "aria-disabled", B(de) ? "true" : void 0), E(u, B(k).next);
			}), se("click", s, () => Ee(B(G), "prev")), se("click", l, () => Ee(B(de), "next")), T(e, t);
		};
		w(r, (e) => {
			B(ie) ? e(i) : e(o, -1);
		}), p(n);
		var l = N(n, 2), u = V(l);
		S(u, () => B(fe), (e) => {
			var t = Sb(), n = P(t, !0);
			U(() => E(n, B(J))), T(e, t);
		}), p(l), te(l, (e) => Y(ye, e), () => B(ye)), se("focusin", n, Te), T(e, t);
	};
	return w(ct, (e) => {
		B(W) && e(lt);
	}), T(e, nt), g(tt);
}
z([
	"focusin",
	"click",
	"change"
]), r(Tb, {
	mode: {
		attribute: "mode",
		type: "String"
	},
	hasPrev: {
		attribute: "has-prev",
		type: "Boolean"
	},
	hasNext: {
		attribute: "has-next",
		type: "Boolean"
	},
	hasMore: {
		attribute: "has-more",
		type: "Boolean"
	},
	busy: {
		attribute: "busy",
		type: "Boolean"
	},
	pageSize: {
		attribute: "page-size",
		type: "Number"
	},
	pageSizes: { type: "Array" },
	rangeStart: {
		attribute: "range-start",
		type: "Number"
	},
	rangeEnd: {
		attribute: "range-end",
		type: "Number"
	},
	total: {
		attribute: "total",
		type: "Number"
	},
	shown: {
		attribute: "shown",
		type: "Number"
	},
	focusNew: {
		attribute: "focus-new",
		type: "Boolean"
	},
	controls: {
		attribute: "controls",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
var Eb = n("<img alt=\"\"/>"), e8 = n("<span class=\"af-avatar sm\"><!></span>"), t8 = n("<span id=\"af-described\" hidden=\"\"> </span>"), n8 = n("<span class=\"af-chip secondary\" part=\"chip\"><!> <span> </span> <button type=\"button\" part=\"remove\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></span>"), r8 = n("<span class=\"lead svelte-akzd1x\"><!></span>"), i8 = n("<button type=\"button\" part=\"clear\" class=\"af-button ghost icon xs\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button>"), a8 = n("<!> <!> <!>", 1), o8 = n("<span class=\"detail\"> </span>"), s8 = n("<!> <span class=\"lines\"><span class=\"name\"> </span> <!></span>", 1), c8 = n("<div part=\"loading\"> </div>"), l8 = n("<button type=\"button\" part=\"load-more\"> </button>"), u8 = n("<!> <!>", 1), d8 = n("<div class=\"af-kit\"><!> <!></div>"), f8 = {
	hash: "svelte-akzd1x",
	code: ".lead.svelte-akzd1x {display:inline-flex;margin-right:8px;}"
};
function p8(e, t) {
	I(t, !0), l(e, f8);
	let n = (e, t = v) => {
		var n = e8(), r = V(n), i = (e) => {
			var n = Eb();
			U(() => x(n, "src", t().avatar)), T(e, n);
		}, a = (e) => {
			var n = ue();
			U((e) => E(n, e), [() => (
			// src/kit/PersonPicker.svelte
			function(e) {
				let t = e.trim().split(/\s+/).filter(Boolean).map((e) => Array.from(e)[0].toUpperCase());
				return t.length === 0 ? "" : t.length === 1 ? t[0] : t[0] + t[t.length - 1];
			})(t().name)]), T(e, n);
		}, o = K(() => oe(t().id)), s = (e) => {
			var t = ue("?");
			T(e, t);
		};
		w(r, (e) => {
			t().avatar ? e(i) : B(o) ? e(a, 1) : e(s, -1);
		}), p(n), T(e, n);
	}, r = O(t, "people", 23, () => []), a = O(t, "source", 7, null), o = O(t, "value", 7, null), s = O(t, "multiple", 7, !1), c = O(t, "placeholder", 7, null), u = O(t, "label", 7, null), d = O(t, "loading", 7, !1), f = O(t, "locale", 7, null), m = O(t, "disabled", 7, !1), h = O(t, "strings", 7, null), _ = O(t, "name", 7, null), y = O(t, "required", 7, !1), S = O(t, "readonly", 7, !1), ee = O(t, "description", 7, null), k = O(t, "error", 7, null), te = O(t, "invalid", 7, !1), A = t.$$host, ne = _e(A), M = K(() => sr(f(), h() ?? void 0)), re = K(() => {
		let e = /* @__PURE__ */ new Set();
		return (r() ?? []).filter((t) => !e.has(t.id) && !!e.add(t.id));
	}), ie = K(() => new Map(B(re).map((e) => [e.id, e]))), F = K(() => [...new Set(Array.isArray(o()) ? o() : o() ? [o()] : [])]), L = q(null), z = q(!1), H = ah((e) => e.id);
	oh(H, () => a(), () => B(F), () => {
		B(z) && H.now(B(L) ?? "");
	});
	let oe = (e) => a() ? H.named.get(e) : B(ie).get(e), ce = K(() => B(F).filter((e) => !oe(e)));
	function le(e) {
		let t = oe(e);
		return t ? t.name : d() || a() && H.pending(e) ? "…" : (a() ? H.answered(e) : B(re).length > 0) ? B(ce).length > 1 ? `${B(M).unknownPerson} ${B(ce).indexOf(e) + 1}` : B(M).unknownPerson : "";
	}
	let W = K(() => B(L) ?? (s() || !B(F)[0] || !a() && d() && !B(ie).has(B(F)[0]) ? "" : le(B(F)[0]))), G = K(() => a() ? H.items : B(re).filter((e) => bo(e.name, B(L) ?? "") || bo(e.email, B(L) ?? ""))), de = K(() => dc({
		items: B(G),
		itemToValue: (e) => e.id,
		itemToString: (e) => e.name
	})), J = K(() => !!a() && (!!d() || H.busy)), fe = q(null);
	j(() => me(B(fe), B(z), A));
	let ge = (e) => he(A, "change", { value: s() ? e : e[0] ?? null }), ve = q(!1), ye = K(() => !!m() || B(ve)), be = K(() => B(ye) || !!S()), Se = K(() => [ee(), k()].filter(Boolean).join(" ")), Ce = q(null);
	j(() => {
		B(Ce) && pe(A, B(Ce));
	});
	let we = -1e400, Te = -1e400;
	j(() => {
		let e = !!y() && B(F).length === 0;
		br(A, {
			name: _(),
			value: s() ? B(F) : B(F)[0] ?? null,
			validity: e ? { valueMissing: !0 } : {},
			message: e ? rt(B(M), "valueMissing") : "",
			anchor: B(Ce)
		});
	}), dt(A, {
		reset() {
			let e = A.getAttribute("value"), t = e ? [e] : [];
			(t.length !== B(F).length || t.some((e, t) => e !== B(F)[t])) && ge(t);
		},
		disabled(e) {
			Y(ve, e, !0);
		}
	});
	function Ee(e) {
		let t = e.target;
		t === B(Ce) || t.closest("button") || (e.preventDefault(), B(Ce)?.focus());
	}
	var et = {
		get people() {
			return r();
		},
		set people(e = []) {
			r(e), i();
		},
		get source() {
			return a();
		},
		set source(e = null) {
			a(e), i();
		},
		get value() {
			return o();
		},
		set value(e = null) {
			o(e), i();
		},
		get multiple() {
			return s();
		},
		set multiple(e = !1) {
			s(e), i();
		},
		get placeholder() {
			return c();
		},
		set placeholder(e = null) {
			c(e), i();
		},
		get label() {
			return u();
		},
		set label(e = null) {
			u(e), i();
		},
		get loading() {
			return d();
		},
		set loading(e = !1) {
			d(e), i();
		},
		get locale() {
			return f();
		},
		set locale(e = null) {
			f(e), i();
		},
		get disabled() {
			return m();
		},
		set disabled(e = !1) {
			m(e), i();
		},
		get strings() {
			return h();
		},
		set strings(e = null) {
			h(e), i();
		},
		get name() {
			return _();
		},
		set name(e = null) {
			_(e), i();
		},
		get required() {
			return y();
		},
		set required(e = !1) {
			y(e), i();
		},
		get readonly() {
			return S();
		},
		set readonly(e = !1) {
			S(e), i();
		},
		get description() {
			return ee();
		},
		set description(e = null) {
			ee(e), i();
		},
		get error() {
			return k();
		},
		set error(e = null) {
			k(e), i();
		},
		get invalid() {
			return te();
		},
		set invalid(e = !1) {
			te(e), i();
		}
	}, tt = a8(), nt = R(tt);
	vr(nt, {});
	var at = N(nt, 2);
	wm(at, {});
	var st = N(at, 2);
	return Sr(st, {
		value: () => A.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return ne;
				},
				children: (e, t) => {
					var r = d8(), i = V(r), o = (e) => {
						var t = t8(), n = P(t, !0);
						U(() => E(n, B(Se))), T(e, t);
					};
					w(i, (e) => {
						B(Se) && e(o);
					});
					var l = N(i, 2), d = () => B(F), f = () => B(W);
					{
						let e = K(() => !!s()), t = K(() => !!S()), r = K(() => !!te()), i = K(() => a() ? "none" : "autohighlight");
						b(l, () => Sm, (o, l) => {
							l(o, {
								get collection() {
									return B(de);
								},
								get multiple() {
									return B(e);
								},
								get disabled() {
									return B(ye);
								},
								get readOnly() {
									return B(t);
								},
								get invalid() {
									return B(r);
								},
								get inputBehavior() {
									return B(i);
								},
								selectionBehavior: "preserve",
								positioning: {
									strategy: "fixed",
									placement: "bottom-start"
								},
								onInteractOutside: (e) => {
									let t = e.detail.originalEvent.timeStamp;
									B(Ce) && xe() === B(Ce) && we >= t && Te >= we && e.preventDefault();
								},
								get scrollToIndexFn() {
									return mi;
								},
								get value() {
									return d();
								},
								set value(e) {},
								get inputValue() {
									return f();
								},
								set inputValue(e) {},
								onValueChange: (e) => {
									B(L) !== null && a() && B(z) && H.search(""), Y(L, null), ge(e.value);
								},
								onInputValueChange: (e) => {
									e.reason === "input-change" && (Y(L, e.inputValue, !0), he(A, "search", { query: e.inputValue }), a() && H.search(e.inputValue));
								},
								onOpenChange: (e) => {
									e.open ? a() && e.reason !== "input-change" && H.now(B(L) ?? "") : (Y(L, null), H.stop());
								},
								get open() {
									return B(z);
								},
								set open(e) {
									Y(z, e, !0);
								},
								children: (e, t) => {
									var r = u8(), i = R(r);
									b(i, () => ld, (e, t) => {
										t(e, {
											part: "control",
											onmousedown: Ee,
											children: (e, t) => {
												var r = a8(), i = R(r), a = (e) => {
													var t = D(), r = R(t);
													C(r, 16, () => B(F), (e) => e, (e, t) => {
														let r = K(() => oe(t) ?? {
															id: t,
															name: le(t)
														});
														var i = n8(), a = V(i);
														n(a, () => B(r));
														var o = N(a, 2), s = P(o, !0), c = N(o, 2);
														p(i), U(() => {
															E(s, B(r).name), x(c, "aria-label", `${B(M).remove ?? ""}: ${B(r).name ?? ""}`), c.disabled = B(be);
														}), se("click", c, () => ge(B(F).filter((e) => e !== t))), T(e, i);
													}), T(e, t);
												}, o = (e) => {
													let t = K(() => oe(B(F)[0]) ?? {
														id: B(F)[0],
														name: le(B(F)[0])
													});
													var r = r8(), i = V(r);
													n(i, () => B(t)), p(r), T(e, r);
												};
												w(i, (e) => {
													s() ? e(a) : B(F)[0] && e(o, 1);
												});
												var l = N(i, 2);
												{
													let e = K(() => c() ?? ""), t = K(() => u() || void 0), n = K(() => B(Se) ? "af-described" : void 0), r = K(() => y() ? "true" : void 0);
													b(l, () => dd, (i, a) => {
														a(i, {
															onfocusout: (e) => we = e.timeStamp,
															onfocusin: (e) => Te = e.timeStamp,
															part: "input",
															autocomplete: "off",
															spellcheck: "false",
															get placeholder() {
																return B(e);
															},
															get "aria-label"() {
																return B(t);
															},
															get "aria-describedby"() {
																return B(n);
															},
															get "aria-required"() {
																return B(r);
															},
															get ref() {
																return B(Ce);
															},
															set ref(e) {
																Y(Ce, e, !0);
															}
														});
													});
												}
												var d = N(l, 2), f = (e) => {
													var t = i8();
													U(() => x(t, "aria-label", B(M).clear)), se("click", t, () => ge([])), T(e, t);
												};
												w(d, (e) => {
													!s() && B(F)[0] && !B(be) && e(f);
												}), T(e, r);
											},
											$$slots: { default: !0 }
										});
									});
									var o = N(i, 2);
									b(o, () => yd, (e, t) => {
										t(e, {
											popover: "manual",
											get ref() {
												return B(fe);
											},
											set ref(e) {
												Y(fe, e, !0);
											},
											children: (e, t) => {
												var r = D(), i = R(r);
												b(i, () => al, (e, t) => {
													t(e, {
														class: "af-overlay people",
														part: "content",
														children: (e, t) => {
															bi(e, {
																tabStop: !1,
																children: (e, t) => {
																	var r = u8(), i = R(r);
																	C(i, 17, () => B(de).items, (e) => e.id, (e, t) => {
																		var r = D(), i = R(r);
																		b(i, () => _d, (e, r) => {
																			r(e, {
																				get item() {
																					return B(t);
																				},
																				part: "option",
																				children: (e, r) => {
																					var i = s8(), a = R(i);
																					n(a, () => B(t));
																					var o = N(a, 2), s = V(o), c = P(s, !0), l = N(s, 2), u = (e) => {
																						var n = o8(), r = P(n, !0);
																						U(() => E(r, B(t).email)), T(e, n);
																					};
																					w(l, (e) => {
																						B(t).email && e(u);
																					}), p(o), U(() => E(c, B(t).name)), T(e, i);
																				},
																				$$slots: { default: !0 }
																			});
																		}), T(e, r);
																	});
																	var o = N(i, 2), s = (e) => {
																		var t = c8(), n = P(t, !0);
																		U(() => E(n, B(M).loading)), T(e, t);
																	}, c = (e) => {
																		var t = u8(), n = R(t), r = (e) => {
																			var t = l8(), n = P(t, !0);
																			U(() => E(n, B(M).loadMore)), se("pointerdown", t, (e) => e.preventDefault()), se("click", t, () => H.more()), T(e, t);
																		};
																		w(n, (e) => {
																			a() && H.next && e(r);
																		});
																		var i = N(n, 2);
																		b(i, () => sd, (e, t) => {
																			t(e, {
																				part: "empty",
																				children: (e, t) => {
																					ae();
																					var n = ue();
																					U(() => E(n, B(M).noResults)), T(e, n);
																				},
																				$$slots: { default: !0 }
																			});
																		}), T(e, t);
																	};
																	w(o, (e) => {
																		B(J) ? e(s) : e(c, -1);
																	}), T(e, r);
																},
																$$slots: { default: !0 }
															});
														},
														$$slots: { default: !0 }
													});
												}), T(e, r);
											},
											$$slots: { default: !0 }
										});
									}), T(e, r);
								},
								$$slots: { default: !0 }
							});
						});
					}
					p(r), T(e, r);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, tt), g(et);
}
z(["click", "pointerdown"]), r(p8, {
	people: { type: "Array" },
	source: { type: "Object" },
	value: { attribute: "value" },
	multiple: {
		attribute: "multiple",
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
	loading: {
		attribute: "loading",
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, lt);
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/popover/popover-anchor.svelte
var m8 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function h8(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, m8), a = Ee(), o = K(() => Q(a().getAnchorProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(h8, { ref: {} }, [], [], { mode: "open" });
// src/kit/Popover.svelte
var g8 = n("<!> <!>", 1), _8 = n("<div class=\"af-kit\"><!></div>"), v8 = {
	hash: "svelte-1netzpl",
	code: "[data-scope='popover'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='popover'][data-part='anchor'] {display:inline-block;}[data-scope='popover'][data-part='content'] {min-width:min(18rem, calc(100vw - 32px));max-width:min(28rem, calc(100vw - 32px));padding:16px;outline:none;}\n  @media (forced-colors: active) {[data-scope='popover'][data-part='content']:focus-visible {outline:2px solid;outline-offset:2px;} }"
};
function y8(e, t) {
	I(t, !0), l(e, v8);
	let n = O(t, "open", 7, !1), r = O(t, "placement", 7, "bottom-start"), a = t.$$host, o = q(null), s = "outside";
	j(() => me(B(o), !!n(), a));
	let c = "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])", u = !1;
	j(() => {
		n() && (u = !1);
	});
	let d = () => a.shadowRoot?.querySelector("slot[name=\"anchor\"]");
	function f() {
		if (u) return null;
		let e = a.ownerDocument, t = !e.activeElement || e.activeElement === e.body, n = a.getRootNode().activeElement;
		if (!t && !(n && a.contains(n))) return null;
		for (let e of d()?.assignedElements() ?? []) {
			if (e.matches(c)) return e;
			let t = e.querySelector(c);
			if (t) return t;
		}
		return null;
	}
	var m = {
		get open() {
			return n();
		},
		set open(e = !1) {
			n(e), i();
		},
		get placement() {
			return r();
		},
		set placement(e = "bottom-start") {
			r(e), i();
		}
	}, h = g8(), _ = R(h);
	vr(_, {});
	var v = N(_, 2);
	return Sr(v, {
		value: () => a.shadowRoot,
		children: (e, i) => {
			var c = _8(), l = V(c);
			{
				let e = K(() => !!n()), i = K(() => ({
					strategy: "fixed",
					placement: r() || "bottom-start"
				}));
				b(l, () => et, (n, r) => {
					r(n, {
						get open() {
							return B(e);
						},
						closeOnEscape: !0,
						portalled: !1,
						get positioning() {
							return B(i);
						},
						finalFocusEl: f,
						onEscapeKeyDown: (e) => {
							Tv(a, e) ? e.preventDefault() : aa(e) && e.defaultPrevented ? he(a, "close", { reason: "escape" }) : s = "escape";
						},
						onInteractOutside: (e) => {
							let t = e.detail.target ?? null;
							(function(e) {
								let t = d()?.assignedElements() ?? [];
								for (let n = e; n; n = n.parentNode ?? (n instanceof ShadowRoot ? n.host : null)) if (t.includes(n)) return !0;
								return !1;
							})(t instanceof Node ? t : null) ? e.preventDefault() : (s = "outside", u = !0);
						},
						onOpenChange: (e) => {
							e.open || (he(a, "close", { reason: s }), s = "outside");
						},
						children: (e, n) => {
							var r = g8(), i = R(r);
							b(i, () => h8, (e, n) => {
								n(e, {
									part: "anchor",
									children: (e, n) => {
										var r = D(), i = R(r);
										fe(i, t, "anchor", {}, null), T(e, r);
									},
									$$slots: { default: !0 }
								});
							});
							var a = N(i, 2);
							b(a, () => we, (e, n) => {
								n(e, {
									popover: "manual",
									get ref() {
										return B(o);
									},
									set ref(e) {
										Y(o, e, !0);
									},
									children: (e, n) => {
										var r = D(), i = R(r);
										b(i, () => Se, (e, n) => {
											n(e, {
												class: "af-overlay popover",
												part: "content",
												children: (e, n) => {
													var r = D(), i = R(r);
													fe(i, t, "content", {}, null), T(e, r);
												},
												$$slots: { default: !0 }
											});
										}), T(e, r);
									},
									$$slots: { default: !0 }
								});
							}), T(e, r);
						},
						$$slots: { default: !0 }
					});
				});
			}
			p(c), T(e, c);
		},
		$$slots: { default: !0 }
	}), T(e, h), g(m);
}
r(y8, {
	open: {
		attribute: "open",
		type: "Boolean"
	},
	placement: {
		attribute: "placement",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, ["anchor", "content"], [], { mode: "open" });
// src/kit/run-stream.ts
var b8 = /* @__PURE__ */ new Set(["for_each"]), x8 = /* @__PURE__ */ new Set(["call_workflow", "agent"]), S8 = class {
	snapshot = {
		state: {
			runs: {},
			lagged: !1
		},
		follow: null,
		ended: null,
		refusal: null,
		parents: {},
		started: {}
	};
	listeners = /* @__PURE__ */ new Set();
	count = 0;
	constructor(e) {
		this.read(e);
	}
	subscribe(e) {
		return this.listeners.add(e), () => this.listeners.delete(e);
	}
	async read(e) {
		try {
			for await (let t of e) if (this.apply(t), this.snapshot.ended) return;
		} catch {}
		this.snapshot.ended || (this.snapshot = {
			...this.snapshot,
			ended: "ended"
		}, this.tell(null));
	}
	apply(e) {
		let t = this.snapshot, n = function(e, t) {
			let n = e ?? xo;
			switch (t.type) {
				case "follow.lagged": return So(n);
				case "follow.ended":
				case "follow.refused": return n;
			}
			let r = t, i = n.runs[r.run] ?? {
				run: r.run,
				status: "running",
				steps: {}
			};
			if (i.status !== "running") return n;
			let a = (e) => ({
				...n,
				runs: {
					...n.runs,
					[r.run]: e
				}
			});
			if (r.type === "run.done") return a({
				...i,
				root: i.root ?? r.root,
				status: r.status
			});
			let o = (
			// ../agentflow-sdk/dist/realtime/frames.js
			function(e, t) {
				return `${t ?? "-"}:${e}`;
			})(r.step, r.iteration), s = i.steps[o];
			if (s && r.attempt < s.attempt) return n;
			let c = !s || r.attempt > s.attempt, l;
			l = c ? {
				step: r.step,
				iteration: r.iteration,
				attempt: r.attempt,
				segment: r.segment,
				status: "running",
				node: s?.node,
				label: s?.label,
				reply: s?.reply ?? !1,
				streamed: s?.streamed ?? !1,
				text: "",
				textKnown: !0,
				seq: null
			} : r.segment > s.segment ? {
				...s,
				segment: r.segment,
				text: "",
				textKnown: !0
			} : { ...s };
			let u = r.seq;
			switch (u !== null && (l.seq === null ? r.type !== "step.started" && u > 1 && (l.textKnown = !1) : (l.streamed || r.type === "text.delta") && u !== l.seq + 1 && (l.textKnown = !1), l.seq = u), r.type) {
				case "step.started":
					l.status = "running", l.node = r.node, l.label = r.label, l.reply = r.reply, l.streamed = r.streamed;
					break;
				case "text.delta":
					l.streamed = !0, l.text += r.text;
					break;
				case "step.activity":
					l.activity = r.label ?? null;
					break;
				case "step.done":
					l.status = "done";
					break;
				case "step.abandoned": l.status = "stopped", l.text = "", l.textKnown = !0;
			}
			return a({
				...i,
				root: i.root ?? r.root,
				steps: {
					...i.steps,
					[o]: l
				}
			});
		}(t.state, e), { follow: r, ended: i, refusal: a, parents: o, started: s } = t;
		e.type === "follow.ended" ? i = "ended" : e.type === "follow.refused" ? (i = "refused", a = e.reason) : e.type !== "follow.lagged" && (r ??= e.follow), n !== t.state && ({parents: o, started: s} = this.place(n, t.state, r, o, s)), this.snapshot = {
			state: n,
			follow: r,
			ended: i,
			refusal: a,
			parents: o,
			started: s
		}, this.tell(e);
	}
	place(e, t, n, r, i) {
		let a;
		for (let [n, r] of Object.entries(e.runs)) if (r !== t.runs[n]) for (let [e, o] of Object.entries(r.steps)) {
			if (o.status !== "running") continue;
			let r = t.runs[n]?.steps[e];
			r && r.status === "running" && r.attempt === o.attempt || (a ??= { ...i }, a[`${n} ${e}`] = ++this.count);
		}
		let o = a ?? i, s;
		for (let [t, i] of Object.entries(e.runs)) {
			if (t === n || r[t] || Object.keys(i.steps).length === 0) continue;
			let a = C8(e, o, t);
			a && (s ??= { ...r }, s[t] = a);
		}
		return {
			parents: s ?? r,
			started: o
		};
	}
	tell(e) {
		for (let t of this.listeners) t(e);
	}
};
function C8(e, t, n) {
	let r = ex(e.runs[n]) === null ? x8 : b8, i = null, a = -1;
	for (let [o, s] of Object.entries(e.runs)) if (o !== n && s.status === "running") for (let [e, n] of Object.entries(s.steps)) {
		if (n.status !== "running" || !n.node || !r.has(n.node)) continue;
		let s = t[`${o} ${e}`] ?? 0;
		s > a && (i = `${o} ${e}`, a = s);
	}
	return i;
}
var w8 = /* @__PURE__ */ new WeakMap(), T8 = {
	en: {
		start: "Start",
		end: "End",
		human: "Human task",
		agent: "Agent",
		auto_number: "Auto number",
		decision: "Decision",
		email: "Send email",
		webhook: "Call webhook",
		document: "Generate document",
		for_each: "For each",
		group_files: "Group files",
		extract_text: "Doc Extractor",
		signature: "Signature",
		fork: "Fork",
		join: "Join",
		set_variable: "Set variable",
		entity_record: "Entity record",
		entity_relationship: "Relationship",
		integration: "Connected app",
		sql_query: "SQL query",
		call_workflow: "Call workflow",
		image: "Generate image",
		code: "Code",
		learn: "Learn",
		notify: "Notify",
		message: "Send a message"
	},
	vi: {
		start: "Bắt đầu",
		end: "Kết thúc",
		human: "Việc của người",
		agent: "Tác tử",
		auto_number: "Đánh số tự động",
		decision: "Rẽ nhánh",
		email: "Gửi email",
		webhook: "Gọi webhook",
		document: "Tạo tài liệu",
		for_each: "Lặp từng mục",
		group_files: "Gom tệp",
		extract_text: "Trích xuất tài liệu",
		signature: "Ký",
		fork: "Tách nhánh",
		join: "Gộp nhánh",
		set_variable: "Gán biến",
		entity_record: "Bản ghi",
		entity_relationship: "Quan hệ",
		integration: "Ứng dụng kết nối",
		sql_query: "Truy vấn SQL",
		call_workflow: "Gọi quy trình",
		image: "Tạo ảnh",
		code: "Mã",
		learn: "Học",
		notify: "Thông báo",
		message: "Gửi tin nhắn"
	}
};
function E8(e, t, n, r) {
	let { state: i, follow: a, parents: o } = e, s = new Map((t ?? []).map((e) => [e.id, e.title])), c = T8[st(r) ? "vi" : "en"], l = /* @__PURE__ */ new Map();
	for (let [e, t] of Object.entries(o)) l.set(t, [...l.get(t) ?? [], e]);
	let u = /* @__PURE__ */ new Set(), d = (e, t) => {
		u.add(e.run);
		let r = e.run === a;
		return {
			run: e.run,
			item: t,
			status: e.status,
			steps: Object.entries(e.steps).map(([t, a]) => {
				let o = `${e.run} ${t}`, u = a.status === "running" && e.status !== "running" ? e.status === "completed" ? "done" : "stopped" : a.status, f = (l.get(o) ?? []).map((e) => i.runs[e]).filter((e) => !!e), p = a.node === "for_each", m = f.map((e) => d(e, p ? ex(e) : null));
				p && m.sort((e, t) => (e.item ?? 0) - (t.item ?? 0));
				let h = p && m.length > 5 ? function(e) {
					let t = 0, n = 0, r = 0;
					for (let i of e) i.status === "running" ? n++ : i.status === "completed" ? t++ : r++;
					return {
						total: e.length,
						done: t,
						running: n,
						failed: r
					};
				}(m) : null;
				return {
					key: o,
					title: (r ? s.get(a.step) : void 0) || a.label || (a.node ? c[a.node] : void 0) || a.node || a.step,
					status: u,
					attempt: a.attempt,
					activity: u === "running" && a.activity !== void 0 ? a.activity ?? n.runStreamTool : null,
					text: a.streamed && a.textKnown && a.text ? a.text : null,
					runs: h ? [] : m,
					items: h
				};
			})
		};
	}, f = a ? i.runs[a] : void 0;
	return {
		root: f ? d(f, null) : null,
		loose: Object.values(i.runs).filter((e) => !u.has(e.run) && e.run !== a && Object.keys(e.steps).length > 0).map((e) => d(e, null)),
		outcome: f && f.status !== "running" ? f.status : null
	};
}
function ex(e) {
	for (let t of Object.values(e.steps)) if (t.iteration !== null) return t.iteration;
	return null;
}
function tx(e, t, n) {
	let r = [];
	for (let i of e.root?.steps ?? []) {
		if (i.status === "running") continue;
		let e = `${i.key} ${i.attempt} ${i.status}`;
		t.has(e) || (t.add(e), r.push(at(i.status === "done" ? n.runStreamStepDone : n.runStreamStepStopped, { step: i.title })));
	}
	return e.outcome && !t.has("run") && (t.add("run"), r.push(nx(e.outcome, n))), r;
}
function nx(e, t) {
	return e === "completed" ? t.runStreamCompleted : e === "failed" ? t.runStreamFailed : t.runStreamCancelled;
}
// src/kit/RunStream.svelte
var rx = n("<span class=\"af-spinner svelte-t6sqr5\"></span>"), ix = n("<span class=\"dot svelte-t6sqr5\"></span>"), ax = n("<div part=\"activity\" class=\"activity svelte-t6sqr5\"> </div>"), ox = n("<af-markdown></af-markdown>", 2), sx = n("<p part=\"items\" class=\"items svelte-t6sqr5\"><span class=\"count svelte-t6sqr5\"> </span> </p>"), cx = n("<div part=\"item\" class=\"item svelte-t6sqr5\"> </div>"), lx = n("<div part=\"child\" class=\"child svelte-t6sqr5\"><!> <!></div>"), ux = n("<li part=\"step\" class=\"step svelte-t6sqr5\"><span class=\"marker svelte-t6sqr5\" aria-hidden=\"true\"><!></span> <div class=\"body svelte-t6sqr5\"><div class=\"head svelte-t6sqr5\"><span part=\"title\" class=\"title svelte-t6sqr5\"> </span><span part=\"state\" class=\"state svelte-t6sqr5\"> </span></div> <!> <!> <!></div></li>"), dx = n("<ol class=\"steps svelte-t6sqr5\"></ol>"), fx = n("<p part=\"note\" class=\"note svelte-t6sqr5\"> </p>"), px = n("<p part=\"note\" class=\"note svelte-t6sqr5\"><span class=\"af-spinner\" aria-hidden=\"true\"></span> </p>"), mx = n("<div part=\"child\" class=\"child loose svelte-t6sqr5\"><!></div>"), hx = n("<p part=\"outcome\" class=\"outcome svelte-t6sqr5\"> </p>"), gx = n("<p class=\"svelte-t6sqr5\"> </p>"), _x = n("<!> <div class=\"af-kit run svelte-t6sqr5\"><!> <!> <!> <!> <div part=\"status\" role=\"status\" class=\"live svelte-t6sqr5\"><!></div></div>", 1), vx = {
	hash: "svelte-t6sqr5",
	code: ":host {display:block;min-width:0;}.run.svelte-t6sqr5 {min-width:0;font-size:13px;line-height:1.45;color:var(--k-fg);}.steps.svelte-t6sqr5 {margin:0;padding:0;list-style:none;}.step.svelte-t6sqr5 {position:relative;display:flex;gap:10px;padding-bottom:12px;min-width:0;}.step.svelte-t6sqr5:last-child {padding-bottom:0;}.step.svelte-t6sqr5:not(:last-child)::before {content:\"\";position:absolute;top:18px;bottom:0;inset-inline-start:7px;width:1px;background-color:var(--k-line);}.marker.svelte-t6sqr5 {display:grid;flex:none;place-items:center;width:16px;height:18px;color:var(--k-primary);}.marker.svelte-t6sqr5 .af-spinner:where(.svelte-t6sqr5) {width:14px;height:14px;}.dot.svelte-t6sqr5 {width:9px;height:9px;border-radius:calc(infinity * 1px);background-color:var(--k-muted);box-shadow:0 0 0 3px var(--k-surface);}.step[data-status=\"done\"].svelte-t6sqr5 > .marker:where(.svelte-t6sqr5) .dot:where(.svelte-t6sqr5) {background-color:var(--k-success);}.step[data-status=\"stopped\"].svelte-t6sqr5 > .marker:where(.svelte-t6sqr5) .dot:where(.svelte-t6sqr5) {background-color:var(--k-warning);}.body.svelte-t6sqr5 {flex:1 1 0%;min-width:0;}.head.svelte-t6sqr5 {display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;min-width:0;}.title.svelte-t6sqr5 {min-width:0;font-weight:500;overflow-wrap:anywhere;}.state.svelte-t6sqr5, .activity.svelte-t6sqr5, .items.svelte-t6sqr5, .item.svelte-t6sqr5, .note.svelte-t6sqr5 {color:var(--k-muted);font-size:11.5px;}.activity.svelte-t6sqr5 {margin-top:2px;overflow-wrap:anywhere;}.words.svelte-t6sqr5 {display:block;margin-top:6px;padding:8px 10px;border-radius:max(0px, calc(var(--k-radius) - 2px));min-width:0;background-color:color-mix(in oklab, var(--k-fg) 4%, var(--k-surface));overflow-wrap:anywhere;}.items.svelte-t6sqr5 {margin:6px 0 0;}.items.svelte-t6sqr5 .count:where(.svelte-t6sqr5) {color:var(--k-fg);font-weight:500;}.child.svelte-t6sqr5 {margin-top:8px;padding-inline-start:10px;border-inline-start:1px solid var(--k-line);min-width:0;}.child.loose.svelte-t6sqr5 {margin-top:12px;}.item.svelte-t6sqr5 {margin-bottom:4px;font-weight:500;}.note.svelte-t6sqr5 {display:flex;align-items:center;gap:8px;margin:0 0 8px;}.outcome.svelte-t6sqr5 {margin:12px 0 0;padding:6px 10px;border-radius:max(0px, calc(var(--k-radius) - 2px));font-weight:500;background-color:color-mix(in oklab, var(--k-muted) 10%, var(--k-surface));}.outcome[data-status=\"completed\"].svelte-t6sqr5 {background-color:color-mix(in oklab, var(--k-success) 12%, var(--k-surface));color:color-mix(in oklab, var(--k-success) 75%, var(--k-fg));}.outcome[data-status=\"failed\"].svelte-t6sqr5 {background-color:color-mix(in oklab, var(--k-danger) 10%, var(--k-surface));color:var(--k-danger);}.live.svelte-t6sqr5 {position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}.live.svelte-t6sqr5 p:where(.svelte-t6sqr5) {margin:0;}"
};
function yx(e, t) {
	I(t, !0), l(e, vx);
	let n = (e, t = v, r = v) => {
		var i = dx();
		C(i, 21, t, (e) => e.key, (e, t) => {
			var r = ux(), i = V(r), o = V(i), c = (e) => {
				var t = rx();
				T(e, t);
			}, l = (e) => {
				var t = ix();
				T(e, t);
			};
			w(o, (e) => {
				B(t).status === "running" ? e(c) : e(l, -1);
			}), p(i);
			var d = N(i, 2), h = V(d), g = V(h), _ = P(g, !0), v = N(g), y = P(v, !0);
			p(h);
			var b = N(h, 2), S = (e) => {
				var n = ax(), r = P(n, !0);
				U(() => E(r, B(t).activity)), T(e, n);
			};
			w(b, (e) => {
				B(t).activity && e(S);
			});
			var O = N(b, 2), ee = (e) => {
				var n = ox();
				a(n, "part", "words"), f(n, 1, "words svelte-t6sqr5"), U(() => a(n, "value", B(t).text)), U(() => a(n, "locale", s() || void 0)), U(() => a(n, "strings", u() ?? void 0)), T(e, n);
			};
			w(O, (e) => {
				B(t).text !== null && e(ee);
			});
			var te = N(O, 2), A = (e) => {
				var n = sx(), r = V(n), i = P(r, !0), a = N(r);
				p(n), U((e, t) => {
					E(i, e), E(a, ` ${t ?? ""}`);
				}, [() => at(B(m).runStreamItems, { count: B(t).items.total }), () => at(B(m).runStreamItemsState, B(t).items)]), T(e, n);
			}, ne = (e) => {
				var r = D(), i = R(r);
				C(i, 17, () => B(t).runs, (e) => e.run, (e, t) => {
					var r = lx(), i = V(r), a = (e) => {
						var n = cx(), r = P(n, !0);
						U((e) => E(r, e), [() => at(B(m).runStreamItem, { n: B(t).item + 1 })]), T(e, n);
					};
					w(i, (e) => {
						B(t).item !== null && e(a);
					});
					var o = N(i, 2);
					n(o, () => B(t).steps, () => void 0), p(r), U(() => x(r, "data-status", B(t).status)), T(e, r);
				}), T(e, r);
			};
			w(te, (e) => {
				B(t).items ? e(A) : e(ne, -1);
			}), p(d), p(r), U((e) => {
				x(r, "data-status", B(t).status), E(_, B(t).title), E(y, e);
			}, [() => k(B(t))]), T(e, r);
		}), p(i), U(() => x(i, "aria-label", r())), T(e, i);
	}, r = O(t, "source", 7, null), o = O(t, "steps", 7, null), s = O(t, "locale", 7, null), u = O(t, "strings", 7, null), d = t.$$host, m = K(() => sr(s(), u() ?? void 0)), h = q(null), _ = K(() => B(h) ? E8(B(h), Array.isArray(o()) ? o() : null, B(m), s()) : null), y = q([]), b = /* @__PURE__ */ new Set(), ee = q(0);
	j(() => {
		var e;
		let t = r();
		if (!t || typeof t[Symbol.asyncIterator] != "function") {
			Y(h, null);
			return;
		}
		let n = ((e = w8.get(t)) || (e = new S8(t), w8.set(t, e)), e), i = n.snapshot;
		b = /* @__PURE__ */ new Set(), ne(() => tx(E8(i, null, B(m), s()), b, B(m))), Y(y, []);
		let a = !!i.follow && i.state.runs[i.follow]?.status !== "running" && !!i.state.runs[i.follow], o = 0, c, l = () => {
			cancelAnimationFrame(o), clearTimeout(c), o = 0, c = void 0, Y(h, n.snapshot);
		}, u = n.subscribe((e) => {
			if (e?.type === "follow.ended" || e?.type === "follow.refused" || e?.type === "follow.lagged") {
				let t = e.type === "follow.refused" ? {
					state: "refused",
					reason: e.reason
				} : { state: e.type === "follow.ended" ? "ended" : "lagged" };
				he(d, "af-run-follow", t);
			}
			let t = n.snapshot, r = t.follow ? t.state.runs[t.follow] : void 0;
			!a && r && r.status !== "running" && (a = !0, he(d, "af-run-done", { status: r.status })), c ||= (o = requestAnimationFrame(l), setTimeout(l, 100));
		});
		return Y(h, i), () => {
			u(), cancelAnimationFrame(o), clearTimeout(c);
		};
	}), j(() => {
		let e = B(_);
		if (!e) return;
		let t = ne(() => tx(e, b, B(m)));
		t.length > 0 && (Y(y, t), ne(() => Y(ee, B(ee) + 1)));
	});
	let k = (e) => e.status === "running" ? B(m).runStreamRunning : e.status === "done" ? B(m).runStreamDone : B(m).runStreamStopped;
	var te = {
		get source() {
			return r();
		},
		set source(e = null) {
			r(e), i();
		},
		get steps() {
			return o();
		},
		set steps(e = null) {
			o(e), i();
		},
		get locale() {
			return s();
		},
		set locale(e = null) {
			s(e), i();
		},
		get strings() {
			return u();
		},
		set strings(e = null) {
			u(e), i();
		}
	}, A = _x(), M = R(A);
	vr(M, {});
	var re = N(M, 2), ie = V(re), F = (e) => {
		var t = fx(), n = P(t, !0);
		U(() => E(n, B(m).runStreamUnavailable)), T(e, t);
	}, ae = (e) => {
		var t = px(), n = N(V(t));
		p(t), U(() => E(n, ` ${B(m).runStreamWaiting ?? ""}`)), T(e, t);
	};
	w(ie, (e) => {
		B(h)?.ended === "refused" && !B(_)?.root ? e(F) : B(_) && !B(_).root && B(_).loose.length === 0 && !B(h)?.ended && e(ae, 1);
	});
	var L = N(ie, 2), z = (e) => {
		n(e, () => B(_).root.steps, () => B(m).runStream);
	};
	w(L, (e) => {
		B(_)?.root && B(_).root.steps.length > 0 && e(z);
	});
	var H = N(L, 2);
	C(H, 17, () => B(_)?.loose ?? [], (e) => e.run, (e, t) => {
		var r = mx(), i = V(r);
		n(i, () => B(t).steps, () => void 0), p(r), U(() => x(r, "data-status", B(t).status)), T(e, r);
	});
	var oe = N(H, 2), se = (e) => {
		var t = hx(), n = P(t, !0);
		U((e) => {
			x(t, "data-status", B(_).outcome), E(n, e);
		}, [() => nx(B(_).outcome, B(m))]), T(e, t);
	};
	w(oe, (e) => {
		B(_)?.outcome && e(se);
	});
	var ce = N(oe, 2), le = V(ce);
	return S(le, () => B(ee), (e) => {
		var t = D(), n = R(t);
		C(n, 17, () => B(y), c, (e, t) => {
			var n = gx(), r = P(n, !0);
			U(() => E(r, B(t))), T(e, n);
		}), T(e, t);
	}), p(ce), p(re), T(e, A), g(te);
}
r(yx, {
	source: { type: "Object" },
	steps: { type: "Array" },
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
// src/kit/ScrollArea.svelte
var bx = n("<!> <div class=\"af-kit svelte-cu6e0i\"><!></div>", 1), xx = {
	hash: "svelte-cu6e0i",
	code: ":host {display:block;min-height:0;}.af-kit.svelte-cu6e0i {display:flex;flex-direction:column;box-sizing:border-box;height:100%;max-height:inherit;color:inherit;font:inherit;}"
};
function Sx(e, t) {
	I(t, !0), l(e, xx);
	let n = O(t, "axis", 7, "vertical"), r = O(t, "label", 7, null), a = K(() => n() === "horizontal" || n() === "both" ? n() : "vertical");
	var o = {
		get axis() {
			return n();
		},
		set axis(e = "vertical") {
			n(e), i();
		},
		get label() {
			return r();
		},
		set label(e = null) {
			r(e), i();
		}
	}, s = bx(), c = R(s);
	vr(c, {});
	var u = N(c, 2), d = V(u);
	{
		let e = K(() => r() || null);
		bi(d, {
			get axis() {
				return B(a);
			},
			get label() {
				return B(e);
			},
			contentPart: !0,
			children: (e, n) => {
				var r = D(), i = R(r);
				fe(i, t, "default", {}, null), T(e, r);
			},
			$$slots: { default: !0 }
		});
	}
	return p(u), T(e, s), g(o);
}
r(Sx, {
	axis: {
		attribute: "axis",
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
	strings: { type: "Object" }
}, ["default"], [], { mode: "open" }, (e) => class extends e {
	get viewport() {
		return this.shadowRoot?.querySelector("[data-scope=\"scroll-area\"][data-part=\"viewport\"]") ?? null;
	}
});
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/use-select-context.js
var [Cx, wx] = wr({ name: "SelectContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-content.svelte
Tx = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function Ex(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, Tx), a = wx(), o = xa(), c = K(() => Q(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var u = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, d = D(), f = R(d), p = (e) => {
		X(e, J({ as: "div" }, () => B(c), {
			[s()]: l,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, m = K(() => !o().unmounted);
	return w(f, (e) => {
		B(m) && e(p);
	}), T(e, d), g(u);
}
r(Ex, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-indicator.svelte
var e5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function t5(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, e5), a = wx(), o = K(() => Q(a().getIndicatorProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(t5, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/use-select-item-context.js
var [n5, r5] = wr({ name: "SelectItemContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/use-select-item-props-context.js
[i5, a5] = wr({ name: "SelectItemPropsContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-item.svelte
o5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function s5(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, o5), a = wx(), s = K(() => _r()(r, ["item", "persistFocus"])), c = K(() => o(B(s), 2)), l = K(() => B(c)[0]), u = K(() => B(c)[1]), d = K(() => Q(a().getItemProps(B(l)), B(u)));
	return n5(() => a().getItemState(B(l))), i5(() => B(l)), X(e, J({ as: "div" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(s5, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-item-indicator.svelte
var c5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function l5(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, c5), a = wx(), o = a5(), s = K(() => Q(a().getItemIndicatorProps(o()), r));
	return X(e, J({ as: "div" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(l5, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-item-text.svelte
var u5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function d5(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, u5), a = wx(), o = a5(), s = K(() => Q(a().getItemTextProps(o()), r));
	return X(e, J({ as: "span" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(d5, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-positioner.svelte
var f5 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function p5(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, f5), a = wx(), o = xa(), s = K(() => Q(a().getPositionerProps(), r));
	var c = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => B(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, f = K(() => !o().unmounted);
	return w(u, (e) => {
		B(f) && e(d);
	}), T(e, l), g(c);
}
r(p5, { ref: {} }, [], [], { mode: "open" });
var m5 = xn("select").parts("label", "positioner", "trigger", "indicator", "clearTrigger", "item", "itemText", "itemIndicator", "itemGroup", "itemGroupLabel", "list", "content", "root", "control", "valueText").build(), 
// ../../node_modules/.pnpm/@zag-js+select@1.43.3/node_modules/@zag-js/select/dist/select.collection.mjs
h5 = (e) => new _s(e);
h5.empty = () => new _s({ items: [] });
// ../../node_modules/.pnpm/@zag-js+select@1.43.3/node_modules/@zag-js/select/dist/select.dom.mjs
var g5 = (e) => e.ids?.content ?? `select:${e.id}:content`, _5 = (e) => e.ids?.trigger ?? `select:${e.id}:trigger`, v5 = (e) => e.ids?.clearTrigger ?? `select:${e.id}:clear-trigger`, y5 = (e) => e.ids?.label ?? `select:${e.id}:label`, b5 = (e, t) => e.ids?.item?.(t) ?? `select:${e.id}:option:${t}`, x5 = (e) => e.ids?.hiddenSelect ?? `select:${e.id}:select`, S5 = (e) => e.ids?.positioner ?? `select:${e.id}:positioner`, C5 = (e, t) => e.ids?.itemGroupLabel?.(t) ?? `select:${e.id}:optgroup-label:${t}`, w5 = (e) => e.getById(x5(e)), T5 = (e) => e.getById(g5(e)), E5 = (e) => e.getById(_5(e)), e7 = (e) => e.getById(S5(e)), t7 = (e, t) => t == null ? null : e.getById(b5(e, t)), 
// ../../node_modules/.pnpm/@zag-js+select@1.43.3/node_modules/@zag-js/select/dist/select.connect.mjs
n7 = { clearTriggerLabel: "Clear value" }, r7 = (e) => e.multiple ? Array.from(e.selectedOptions, (e) => e.value) : e.value ? [e.value] : [], 
// ../../node_modules/.pnpm/@zag-js+select@1.43.3/node_modules/@zag-js/select/dist/select.machine.mjs
{ and: i7, not: a7, or: o7 } = it(), s7 = Sn({
	props({ props: e }) {
		return {
			loopFocus: !1,
			closeOnSelect: !e.multiple,
			composite: !0,
			defaultValue: [],
			...e,
			collection: e.collection ?? h5.empty(),
			positioning: {
				placement: "bottom-start",
				gutter: 8,
				...e.positioning
			}
		};
	},
	context({ prop: e, bindable: t, getContext: n }) {
		let r = e("value") ?? e("defaultValue") ?? [], i = e("collection").findMany(r);
		return {
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				isEqual: Ct,
				onChange(t) {
					let r = n(), i = e("collection"), a = Cs({
						values: t,
						collection: i,
						selectedItemMap: r.get("selectedItemMap")
					}), o = e("value") ?? t, s = o === t ? a : Cs({
						values: o,
						collection: i,
						selectedItemMap: a.nextSelectedItemMap
					});
					return r.set("selectedItemMap", s.nextSelectedItemMap), e("onValueChange")?.({
						value: t,
						items: a.selectedItems
					});
				}
			})),
			highlightedValue: t(() => ({
				defaultValue: e("defaultHighlightedValue") || null,
				value: e("highlightedValue"),
				onChange(t) {
					e("onHighlightChange")?.({
						highlightedValue: t,
						highlightedItem: e("collection").find(t),
						highlightedIndex: e("collection").indexOf(t)
					});
				}
			})),
			currentPlacement: t(() => ({ defaultValue: void 0 })),
			fieldsetDisabled: t(() => ({ defaultValue: !1 })),
			highlightedItem: t(() => ({ defaultValue: null })),
			selectedItemMap: t(() => ({ defaultValue: ws({
				selectedItems: i,
				collection: e("collection")
			}) }))
		};
	},
	refs() {
		return { typeahead: { ...tl.defaultOptions } };
	},
	computed: {
		hasSelectedItems: ({ context: e }) => e.get("value").length > 0,
		isTypingAhead: ({ refs: e }) => e.get("typeahead").keysSoFar !== "",
		isDisabled: ({ prop: e, context: t }) => !!e("disabled") || !!t.get("fieldsetDisabled"),
		isInteractive: ({ prop: e }) => !(e("disabled") || e("readOnly")),
		selectedItems: ({ context: e, prop: t }) => xs({
			values: e.get("value"),
			collection: t("collection"),
			selectedItemMap: e.get("selectedItemMap")
		}),
		valueAsString: ({ computed: e, prop: t }) => t("collection").stringifyItems(e("selectedItems"))
	},
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "idle";
	},
	entry: ["syncSelectElement"],
	watch({ context: e, prop: t, track: n, action: r }) {
		n([() => e.get("value").toString()], () => {
			r([
				"syncSelectedItems",
				"syncSelectElement",
				"dispatchChangeEvent"
			]);
		}), n([() => t("open")], () => {
			r(["toggleVisibility"]);
		}), n([() => e.get("highlightedValue")], () => {
			r(["syncHighlightedItem"]);
		}), n([() => t("collection").toString()], () => {
			r(["syncCollection"]);
		});
	},
	on: {
		"HIGHLIGHTED_VALUE.SET": { actions: ["setHighlightedItem"] },
		"HIGHLIGHTED_VALUE.CLEAR": { actions: ["clearHighlightedItem"] },
		"ITEM.SELECT": { actions: ["selectItem"] },
		"ITEM.CLEAR": { actions: ["clearItem"] },
		"VALUE.SET": { actions: ["setSelectedItems"] },
		"VALUE.CLEAR": { actions: ["clearSelectedItems"] },
		"CLEAR.CLICK": { actions: ["clearSelectedItems", "focusTriggerEl"] }
	},
	effects: ["trackFormControlState"],
	states: {
		idle: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": [{
					guard: "isTriggerClickEvent",
					target: "open",
					actions: ["setInitialFocus", "highlightFirstSelectedItem"]
				}, {
					target: "open",
					actions: ["setInitialFocus"]
				}],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"invokeOnOpen",
						"setInitialFocus",
						"highlightFirstSelectedItem"
					]
				}],
				"TRIGGER.FOCUS": { target: "focused" },
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitialFocus", "invokeOnOpen"]
				}]
			}
		},
		focused: {
			tags: ["closed"],
			on: {
				"CONTROLLED.OPEN": [
					{
						guard: "isTriggerClickEvent",
						target: "open",
						actions: ["setInitialFocus", "highlightFirstSelectedItem"]
					},
					{
						guard: "isTriggerArrowUpEvent",
						target: "open",
						actions: ["setInitialFocus", "highlightComputedLastItem"]
					},
					{
						guard: o7("isTriggerArrowDownEvent", "isTriggerEnterEvent"),
						target: "open",
						actions: ["setInitialFocus", "highlightComputedFirstItem"]
					},
					{
						target: "open",
						actions: ["setInitialFocus"]
					}
				],
				OPEN: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitialFocus", "invokeOnOpen"]
				}],
				"TRIGGER.BLUR": { target: "idle" },
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightFirstSelectedItem"
					]
				}],
				"TRIGGER.ENTER": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedFirstItem"
					]
				}],
				"TRIGGER.ARROW_UP": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedLastItem"
					]
				}],
				"TRIGGER.ARROW_DOWN": [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitialFocus",
						"invokeOnOpen",
						"highlightComputedFirstItem"
					]
				}],
				"TRIGGER.ARROW_LEFT": [{
					guard: i7(a7("multiple"), "hasSelectedItems"),
					actions: ["selectPreviousItem"]
				}, {
					guard: a7("multiple"),
					actions: ["selectLastItem"]
				}],
				"TRIGGER.ARROW_RIGHT": [{
					guard: i7(a7("multiple"), "hasSelectedItems"),
					actions: ["selectNextItem"]
				}, {
					guard: a7("multiple"),
					actions: ["selectFirstItem"]
				}],
				"TRIGGER.HOME": {
					guard: a7("multiple"),
					actions: ["selectFirstItem"]
				},
				"TRIGGER.END": {
					guard: a7("multiple"),
					actions: ["selectLastItem"]
				},
				"TRIGGER.TYPEAHEAD": {
					guard: a7("multiple"),
					actions: ["selectMatchingItem"]
				}
			}
		},
		open: {
			tags: ["open"],
			exit: ["scrollContentToTop"],
			effects: [
				"trackDismissableElement",
				"trackFocusVisible",
				"computePlacement",
				"scrollToHighlightedItem"
			],
			on: {
				"CONTROLLED.CLOSE": [{
					guard: "restoreFocus",
					target: "focused",
					actions: ["focusTriggerEl", "clearHighlightedItem"]
				}, {
					target: "idle",
					actions: ["clearHighlightedItem"]
				}],
				CLOSE: [
					{
						guard: "isOpenControlled",
						actions: ["invokeOnClose"]
					},
					{
						guard: "restoreFocus",
						target: "focused",
						actions: [
							"invokeOnClose",
							"focusTriggerEl",
							"clearHighlightedItem"
						]
					},
					{
						target: "idle",
						actions: ["invokeOnClose", "clearHighlightedItem"]
					}
				],
				"TRIGGER.CLICK": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "focused",
					actions: ["invokeOnClose", "clearHighlightedItem"]
				}],
				"ITEM.CLICK": [
					{
						guard: i7("closeOnSelect", "isOpenControlled"),
						actions: ["selectHighlightedItem", "invokeOnClose"]
					},
					{
						guard: "closeOnSelect",
						target: "focused",
						actions: [
							"selectHighlightedItem",
							"invokeOnClose",
							"focusTriggerEl",
							"clearHighlightedItem"
						]
					},
					{ actions: ["selectHighlightedItem"] }
				],
				"CONTENT.HOME": { actions: ["highlightFirstItem"] },
				"CONTENT.END": { actions: ["highlightLastItem"] },
				"CONTENT.ARROW_DOWN": [
					{
						guard: i7("hasHighlightedItem", "loop", "isLastItemHighlighted"),
						actions: ["highlightFirstItem"]
					},
					{
						guard: "hasHighlightedItem",
						actions: ["highlightNextItem"]
					},
					{ actions: ["highlightFirstItem"] }
				],
				"CONTENT.ARROW_UP": [
					{
						guard: i7("hasHighlightedItem", "loop", "isFirstItemHighlighted"),
						actions: ["highlightLastItem"]
					},
					{
						guard: "hasHighlightedItem",
						actions: ["highlightPreviousItem"]
					},
					{ actions: ["highlightLastItem"] }
				],
				"CONTENT.TYPEAHEAD": { actions: ["highlightMatchingItem"] },
				"ITEM.POINTER_MOVE": { actions: ["highlightItem"] },
				"ITEM.POINTER_LEAVE": { actions: ["clearHighlightedItem"] },
				"POSITIONING.SET": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: {
			loop: ({ prop: e }) => !!e("loopFocus"),
			multiple: ({ prop: e }) => !!e("multiple"),
			hasSelectedItems: ({ computed: e }) => !!e("hasSelectedItems"),
			hasHighlightedItem: ({ context: e }) => e.get("highlightedValue") != null,
			isFirstItemHighlighted: ({ context: e, prop: t }) => e.get("highlightedValue") === t("collection").firstValue,
			isLastItemHighlighted: ({ context: e, prop: t }) => e.get("highlightedValue") === t("collection").lastValue,
			closeOnSelect: ({ prop: e, event: t }) => !!(t.closeOnSelect ?? e("closeOnSelect")),
			restoreFocus: ({ event: e }) => c7(e),
			isOpenControlled: ({ prop: e }) => e("open") !== void 0,
			isTriggerClickEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.CLICK",
			isTriggerEnterEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ENTER",
			isTriggerArrowUpEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ARROW_UP",
			isTriggerArrowDownEvent: ({ event: e }) => e.previousEvent?.type === "TRIGGER.ARROW_DOWN"
		},
		effects: {
			trackFocusVisible({ scope: e }) {
				return nu({ root: e.getRootNode?.() });
			},
			trackFormControlState({ context: e, scope: t }) {
				return gc(w5(t), {
					onFieldsetDisabledChange(t) {
						e.set("fieldsetDisabled", t);
					},
					onFormReset() {
						let t = e.initial("value");
						e.set("value", t);
					}
				});
			},
			trackDismissableElement({ scope: e, send: t, prop: n }) {
				let r = () => T5(e), i = !0;
				return ua(r, {
					type: "listbox",
					defer: !0,
					exclude: [E5(e), e.getById(v5(e))],
					onFocusOutside: n("onFocusOutside"),
					onPointerDownOutside: n("onPointerDownOutside"),
					onInteractOutside(e) {
						n("onInteractOutside")?.(e), i = !(e.detail.focusable || e.detail.contextmenu);
					},
					onDismiss() {
						t({
							type: "CLOSE",
							src: "interact-outside",
							restoreFocus: i
						});
					}
				});
			},
			computePlacement({ context: e, prop: t, scope: n }) {
				let r = t("positioning");
				return e.set("currentPlacement", r.placement), Ce(() => E5(n), () => e7(n), {
					defer: !0,
					...r,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			scrollToHighlightedItem({ context: e, prop: t, scope: n }) {
				let r = (r) => {
					let i = e.get("highlightedValue");
					if (i == null || El() === "pointer") return;
					let a = T5(n), o = t("scrollToIndexFn");
					if (o) {
						let e = t("collection").indexOf(i);
						o?.({
							index: e,
							immediate: r,
							getElement: () => t7(n, i)
						});
					} else wc(t7(n, i), {
						rootEl: a,
						block: "nearest"
					});
				};
				return ar(() => {
					eu("virtual"), r(!0);
				}), yc(() => T5(n), {
					defer: !0,
					attributes: ["data-activedescendant"],
					callback() {
						r(!1);
					}
				});
			}
		},
		actions: {
			reposition({ context: e, prop: t, scope: n, event: r }) {
				Ce(E5(n), () => e7(n), {
					...t("positioning"),
					...r.options,
					defer: !0,
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			toggleVisibility({ send: e, prop: t, event: n }) {
				e({
					type: t("open") ? "CONTROLLED.OPEN" : "CONTROLLED.CLOSE",
					previousEvent: n
				});
			},
			highlightPreviousItem({ context: e, prop: t }) {
				let n = e.get("highlightedValue");
				if (n == null) return;
				let r = t("collection").getPreviousValue(n, 1, t("loopFocus"));
				r != null && e.set("highlightedValue", r);
			},
			highlightNextItem({ context: e, prop: t }) {
				let n = e.get("highlightedValue");
				if (n == null) return;
				let r = t("collection").getNextValue(n, 1, t("loopFocus"));
				r != null && e.set("highlightedValue", r);
			},
			highlightFirstItem({ context: e, prop: t }) {
				let n = t("collection").firstValue;
				e.set("highlightedValue", n);
			},
			highlightLastItem({ context: e, prop: t }) {
				let n = t("collection").lastValue;
				e.set("highlightedValue", n);
			},
			setInitialFocus({ scope: e }) {
				ar(() => {
					ha({ root: T5(e) })?.focus({ preventScroll: !0 });
				});
			},
			focusTriggerEl({ event: e, scope: t }) {
				c7(e) && ar(() => {
					E5(t)?.focus({ preventScroll: !0 });
				});
			},
			selectHighlightedItem({ context: e, prop: t, event: n }) {
				let r = n.value ?? e.get("highlightedValue");
				r != null && t("collection").has(r) && (t("onSelect")?.({ value: r }), r = t("deselectable") && !t("multiple") && e.get("value").includes(r) ? null : r, e.set("value", (e) => r == null ? [] : t("multiple") ? sn(e, r) : [r]));
			},
			highlightComputedFirstItem({ context: e, prop: t, computed: n }) {
				let r = t("collection"), i = n("hasSelectedItems") ? r.sort(e.get("value"))[0] : r.firstValue;
				e.set("highlightedValue", i);
			},
			highlightComputedLastItem({ context: e, prop: t, computed: n }) {
				let r = t("collection"), i = n("hasSelectedItems") ? r.sort(e.get("value"))[0] : r.lastValue;
				e.set("highlightedValue", i);
			},
			highlightFirstSelectedItem({ context: e, prop: t, computed: n }) {
				if (!n("hasSelectedItems")) return;
				let r = t("collection").sort(e.get("value"))[0];
				e.set("highlightedValue", r);
			},
			highlightItem({ context: e, event: t }) {
				e.set("highlightedValue", t.value);
			},
			highlightMatchingItem({ context: e, prop: t, event: n, refs: r }) {
				let i = t("collection").search(n.key, {
					state: r.get("typeahead"),
					currentValue: e.get("highlightedValue")
				});
				i != null && e.set("highlightedValue", i);
			},
			setHighlightedItem({ context: e, event: t }) {
				e.set("highlightedValue", t.value);
			},
			clearHighlightedItem({ context: e }) {
				e.set("highlightedValue", null);
			},
			selectItem({ context: e, prop: t, event: n }) {
				t("onSelect")?.({ value: n.value });
				let r = t("deselectable") && !t("multiple") && e.get("value").includes(n.value) ? null : n.value;
				e.set("value", (e) => r == null ? [] : t("multiple") ? sn(e, r) : [r]);
			},
			clearItem({ context: e, event: t }) {
				e.set("value", (e) => e.filter((e) => e !== t.value));
			},
			setSelectedItems({ context: e, event: t }) {
				e.set("value", t.value);
			},
			clearSelectedItems({ context: e }) {
				e.set("value", []);
			},
			selectPreviousItem({ context: e, prop: t }) {
				let [n] = e.get("value"), r = t("collection").getPreviousValue(n);
				r && e.set("value", [r]);
			},
			selectNextItem({ context: e, prop: t }) {
				let [n] = e.get("value"), r = t("collection").getNextValue(n);
				r && e.set("value", [r]);
			},
			selectFirstItem({ context: e, prop: t }) {
				let n = t("collection").firstValue;
				n && e.set("value", [n]);
			},
			selectLastItem({ context: e, prop: t }) {
				let n = t("collection").lastValue;
				n && e.set("value", [n]);
			},
			selectMatchingItem({ context: e, prop: t, event: n, refs: r }) {
				let i = t("collection").search(n.key, {
					state: r.get("typeahead"),
					currentValue: e.get("value")[0]
				});
				i != null && e.set("value", [i]);
			},
			scrollContentToTop({ prop: e, scope: t }) {
				if (e("scrollToIndexFn")) {
					let n = e("collection").firstValue;
					e("scrollToIndexFn")?.({
						index: 0,
						immediate: !0,
						getElement: () => t7(t, n)
					});
				} else T5(t)?.scrollTo(0, 0);
			},
			invokeOnOpen({ prop: e, context: t }) {
				e("onOpenChange")?.({
					open: !0,
					value: t.get("value")
				});
			},
			invokeOnClose({ prop: e, context: t }) {
				e("onOpenChange")?.({
					open: !1,
					value: t.get("value")
				});
			},
			syncSelectElement({ context: e, prop: t, scope: n }) {
				let r = w5(n);
				if (r) {
					if (e.get("value").length === 0 && !t("multiple")) r.selectedIndex = -1;
					else for (let t of r.options) t.selected = e.get("value").includes(t.value);
				}
			},
			syncCollection({ context: e, prop: t }) {
				let n = t("collection"), r = n.find(e.get("highlightedValue"));
				r && e.set("highlightedItem", r);
				let i = Cs({
					values: e.get("value"),
					collection: n,
					selectedItemMap: e.get("selectedItemMap")
				});
				e.set("selectedItemMap", i.nextSelectedItemMap);
			},
			syncSelectedItems({ context: e, prop: t }) {
				let n = Cs({
					values: e.get("value"),
					collection: t("collection"),
					selectedItemMap: e.get("selectedItemMap")
				});
				e.set("selectedItemMap", n.nextSelectedItemMap);
			},
			syncHighlightedItem({ context: e, prop: t }) {
				let n = t("collection"), r = e.get("highlightedValue"), i = r ? n.find(r) : null;
				e.set("highlightedItem", i);
			},
			dispatchChangeEvent({ scope: e }) {
				queueMicrotask(() => {
					let t = w5(e);
					if (!t) return;
					let n = new (e.getWin()).Event("change", {
						bubbles: !0,
						composed: !0
					});
					t.dispatchEvent((vc(n) || Object.defineProperty(n, _c, { value: !0 }), n));
				});
			}
		}
	}
});
function c7(e) {
	let t = e.restoreFocus ?? e.previousEvent?.restoreFocus;
	return t == null || !!t;
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/use-select.svelte.js
var l7 = (e) => {
	let t = gr(), n = or(), r = ft(), i = K(() => {
		let i = ri(e);
		return {
			ids: {
				label: r?.()?.ids?.label,
				hiddenSelect: r?.()?.ids?.control
			},
			disabled: r?.()?.disabled,
			readOnly: r?.()?.readOnly,
			invalid: r?.()?.invalid,
			required: r?.()?.required,
			dir: t().dir,
			getRootNode: n().getRootNode,
			...i
		};
	}), a = fr(s7, () => B(i)), o = K(() => function(e, t) {
		let { context: n, prop: r, scope: i, state: a, computed: o, send: s } = e, c = nr(n7, r("translations")), l = r("disabled") || n.get("fieldsetDisabled"), u = !!r("invalid"), d = !!r("required"), f = !!r("readOnly"), p = r("composite"), m = r("collection"), h = a.hasTag("open"), g = a.matches("focused"), _ = n.get("highlightedValue"), v = n.get("highlightedItem"), y = o("selectedItems"), b = n.get("currentPlacement"), x = b ? Te(b) : void 0, S = o("isTypingAhead"), C = o("isInteractive"), w = _ ? b5(i, _) : void 0;
		function T(e) {
			let t = m.getItemDisabled(e.item), r = m.getItemValue(e.item);
			return Tn(r, () => `[zag-js] No value found for item ${JSON.stringify(e.item)}`), {
				value: r,
				disabled: !!(l || t),
				highlighted: _ === r,
				selected: n.get("value").includes(r)
			};
		}
		let E = tt({
			...r("positioning"),
			placement: b
		});
		return {
			open: h,
			focused: g,
			empty: n.get("value").length === 0,
			highlightedItem: v,
			highlightedValue: _,
			selectedItems: y,
			hasSelectedItems: o("hasSelectedItems"),
			value: n.get("value"),
			valueAsString: o("valueAsString"),
			collection: m,
			multiple: !!r("multiple"),
			disabled: !!l,
			reposition(e = {}) {
				s({
					type: "POSITIONING.SET",
					options: e
				});
			},
			focus() {
				E5(i)?.focus({ preventScroll: !0 });
			},
			setOpen(e) {
				a.hasTag("open") !== e && s({ type: e ? "OPEN" : "CLOSE" });
			},
			selectValue(e) {
				s({
					type: "ITEM.SELECT",
					value: e
				});
			},
			setValue(e) {
				s({
					type: "VALUE.SET",
					value: e
				});
			},
			selectAll() {
				s({
					type: "VALUE.SET",
					value: m.getValues()
				});
			},
			setHighlightValue(e) {
				s({
					type: "HIGHLIGHTED_VALUE.SET",
					value: e
				});
			},
			clearHighlightValue() {
				s({ type: "HIGHLIGHTED_VALUE.CLEAR" });
			},
			clearValue(e) {
				s(e ? {
					type: "ITEM.CLEAR",
					value: e
				} : { type: "VALUE.CLEAR" });
			},
			getItemState: T,
			getRootProps() {
				return t.element({
					...m5.root.attrs,
					dir: r("dir"),
					id: ((e) => e.ids?.root ?? `select:${e.id}`)(i),
					"data-invalid": Z(u),
					"data-readonly": Z(f)
				});
			},
			getLabelProps() {
				return t.label({
					dir: r("dir"),
					id: y5(i),
					...m5.label.attrs,
					"data-disabled": Z(l),
					"data-invalid": Z(u),
					"data-readonly": Z(f),
					"data-required": Z(d),
					htmlFor: x5(i),
					onClick(e) {
						e.defaultPrevented || l || E5(i)?.focus({ preventScroll: !0 });
					}
				});
			},
			getControlProps() {
				return t.element({
					...m5.control.attrs,
					dir: r("dir"),
					id: ((e) => e.ids?.control ?? `select:${e.id}:control`)(i),
					"data-state": h ? "open" : "closed",
					"data-focus": Z(g),
					"data-disabled": Z(l),
					"data-invalid": Z(u)
				});
			},
			getValueTextProps() {
				return t.element({
					...m5.valueText.attrs,
					dir: r("dir"),
					"data-disabled": Z(l),
					"data-invalid": Z(u),
					"data-focus": Z(g)
				});
			},
			getTriggerProps() {
				return t.button({
					id: _5(i),
					disabled: l,
					dir: r("dir"),
					type: "button",
					role: "combobox",
					"aria-controls": g5(i),
					"aria-expanded": h,
					"aria-haspopup": "listbox",
					"data-state": h ? "open" : "closed",
					"aria-invalid": u,
					"aria-required": d,
					"aria-labelledby": y5(i),
					...m5.trigger.attrs,
					"data-disabled": Z(l),
					"data-invalid": Z(u),
					"data-readonly": Z(f),
					"data-placement": b,
					"data-side": x,
					"data-placeholder-shown": Z(!o("hasSelectedItems")),
					onClick(e) {
						C && (e.defaultPrevented || s({ type: "TRIGGER.CLICK" }));
					},
					onFocus() {
						s({ type: "TRIGGER.FOCUS" });
					},
					onBlur() {
						s({ type: "TRIGGER.BLUR" });
					},
					onKeyDown(e) {
						if (e.defaultPrevented || !C) return;
						let t = {
							ArrowUp() {
								s({ type: "TRIGGER.ARROW_UP" });
							},
							ArrowDown(e) {
								s({ type: e.altKey ? "OPEN" : "TRIGGER.ARROW_DOWN" });
							},
							ArrowLeft() {
								s({ type: "TRIGGER.ARROW_LEFT" });
							},
							ArrowRight() {
								s({ type: "TRIGGER.ARROW_RIGHT" });
							},
							Home() {
								s({ type: "TRIGGER.HOME" });
							},
							End() {
								s({ type: "TRIGGER.END" });
							},
							Enter() {
								s({ type: "TRIGGER.ENTER" });
							},
							Space(e) {
								s(S ? {
									type: "TRIGGER.TYPEAHEAD",
									key: e.key
								} : { type: "TRIGGER.ENTER" });
							}
						}[bn(e, {
							dir: r("dir"),
							orientation: "vertical"
						})];
						t ? (t(e), e.preventDefault()) : tl.isValidEvent(e) && (s({
							type: "TRIGGER.TYPEAHEAD",
							key: e.key
						}), e.preventDefault());
					}
				});
			},
			getIndicatorProps() {
				return t.element({
					...m5.indicator.attrs,
					dir: r("dir"),
					"aria-hidden": !0,
					"data-state": h ? "open" : "closed",
					"data-disabled": Z(l),
					"data-invalid": Z(u),
					"data-readonly": Z(f)
				});
			},
			getItemProps(e) {
				let n = T(e);
				return t.element({
					id: b5(i, n.value),
					role: "option",
					...m5.item.attrs,
					dir: r("dir"),
					"data-value": n.value,
					"aria-selected": n.selected,
					"data-state": n.selected ? "checked" : "unchecked",
					"data-highlighted": Z(n.highlighted),
					"data-disabled": Z(n.disabled),
					"aria-disabled": un(n.disabled),
					onPointerMove(e) {
						n.disabled || e.pointerType !== "mouse" || El() === "pointer" && n.value !== _ && s({
							type: "ITEM.POINTER_MOVE",
							value: n.value
						});
					},
					onClick(e) {
						e.defaultPrevented || n.disabled || s({
							type: "ITEM.CLICK",
							src: "pointerup",
							value: n.value
						});
					},
					onPointerLeave(t) {
						n.disabled || e.persistFocus || t.pointerType === "mouse" && El() === "pointer" && s({ type: "ITEM.POINTER_LEAVE" });
					}
				});
			},
			getItemTextProps(e) {
				let n = T(e);
				return t.element({
					...m5.itemText.attrs,
					"data-state": n.selected ? "checked" : "unchecked",
					"data-disabled": Z(n.disabled),
					"data-highlighted": Z(n.highlighted)
				});
			},
			getItemIndicatorProps(e) {
				let n = T(e);
				return t.element({
					"aria-hidden": !0,
					...m5.itemIndicator.attrs,
					"data-state": n.selected ? "checked" : "unchecked",
					hidden: !n.selected
				});
			},
			getItemGroupLabelProps(e) {
				let { htmlFor: n } = e;
				return t.element({
					...m5.itemGroupLabel.attrs,
					id: C5(i, n),
					dir: r("dir"),
					role: "presentation"
				});
			},
			getItemGroupProps(e) {
				let { id: n } = e;
				return t.element({
					...m5.itemGroup.attrs,
					"data-disabled": Z(l),
					id: ((e, t) => e.ids?.itemGroup?.(t) ?? `select:${e.id}:optgroup:${t}`)(i, n),
					"aria-labelledby": C5(i, n),
					role: "group",
					dir: r("dir")
				});
			},
			getClearTriggerProps() {
				return t.button({
					...m5.clearTrigger.attrs,
					id: v5(i),
					type: "button",
					"aria-label": c.clearTriggerLabel,
					"data-invalid": Z(u),
					disabled: l,
					hidden: !o("hasSelectedItems"),
					dir: r("dir"),
					onClick(e) {
						e.defaultPrevented || s({ type: "CLEAR.CLICK" });
					}
				});
			},
			getHiddenSelectProps() {
				let e = n.get("value"), a = r("multiple") ? e : e?.[0], o = (e) => {
					vc(ai(e)) || s({
						type: "VALUE.SET",
						value: r7(e.currentTarget)
					});
				};
				return t.select({
					name: r("name"),
					form: r("form"),
					disabled: l,
					multiple: r("multiple"),
					required: r("required"),
					"aria-hidden": !0,
					id: x5(i),
					defaultValue: a,
					style: ut,
					tabIndex: -1,
					autoComplete: r("autoComplete"),
					onChange: o,
					onInput: o,
					onFocus() {
						E5(i)?.focus({ preventScroll: !0 });
					},
					"aria-labelledby": y5(i)
				});
			},
			getPositionerProps() {
				return t.element({
					...m5.positioner.attrs,
					dir: r("dir"),
					id: S5(i),
					style: E.floating
				});
			},
			getContentProps() {
				return t.element({
					hidden: !h,
					dir: r("dir"),
					id: g5(i),
					role: p ? "listbox" : "dialog",
					...m5.content.attrs,
					"data-state": h ? "open" : "closed",
					"data-placement": b,
					"data-side": x,
					"data-activedescendant": w,
					"aria-activedescendant": p ? w : void 0,
					"aria-multiselectable": r("multiple") && p ? !0 : void 0,
					"aria-labelledby": y5(i),
					tabIndex: 0,
					onKeyDown(e) {
						if (!C || !Et(e.currentTarget, Cn(e))) return;
						if (e.key === "Tab" && !ma(e)) {
							e.preventDefault();
							return;
						}
						let t = {
							ArrowUp() {
								s({ type: "CONTENT.ARROW_UP" });
							},
							ArrowDown() {
								s({ type: "CONTENT.ARROW_DOWN" });
							},
							Home() {
								s({ type: "CONTENT.HOME" });
							},
							End() {
								s({ type: "CONTENT.END" });
							},
							Enter() {
								s({
									type: "ITEM.CLICK",
									src: "keydown.enter"
								});
							},
							Space(e) {
								S ? s({
									type: "CONTENT.TYPEAHEAD",
									key: e.key
								}) : t.Enter?.(e);
							}
						}, n = t[bn(e)];
						if (n) {
							n(e), e.preventDefault();
							return;
						}
						let r = Cn(e);
						Tt(r) || tl.isValidEvent(e) && (s({
							type: "CONTENT.TYPEAHEAD",
							key: e.key
						}), e.preventDefault());
					}
				});
			},
			getListProps() {
				return t.element({
					...m5.list.attrs,
					tabIndex: 0,
					role: p ? void 0 : "listbox",
					"aria-labelledby": _5(i),
					"aria-activedescendant": p ? void 0 : w,
					"aria-multiselectable": !p && r("multiple") ? !0 : void 0
				});
			}
		};
	}(a, En));
	return () => B(o);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-root-provider.svelte
u7 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function d7(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, u7), a = K(() => da(r)), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = _a(() => ({
		present: t.value().open,
		...B(c)
	})), d = K(() => Q(t.value().getRootProps(), B(l)));
	return Cx(() => t.value()), ya(u), X(e, J({ as: "div" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(d7, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/select/select-trigger.svelte
var f7 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function p7(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, f7), a = wx(), o = K(() => Q(a().getTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(p7, { ref: {} }, [], [], { mode: "open" });
// src/kit/Select.svelte
var m7 = (e, t = v, n = v) => {
	var r = D(), i = R(r);
	b(i, () => s5, (e, r) => {
		r(e, J({
			get item() {
				return t();
			},
			part: "option"
		}, n, {
			children: (e, n) => {
				var r = g7(), i = R(r);
				b(i, () => d5, (e, n) => {
					n(e, {
						children: (e, n) => {
							ae();
							var r = ue();
							U(() => E(r, t().label)), T(e, r);
						},
						$$slots: { default: !0 }
					});
				});
				var a = N(i, 2), o = V(a);
				b(o, () => l5, (e, t) => {
					t(e, {
						children: (e, t) => {
							var n = h7();
							T(e, n);
						},
						$$slots: { default: !0 }
					});
				}), p(a), T(e, r);
			},
			$$slots: { default: !0 }
		}));
	}), T(e, r);
}, h7 = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-1sa71xq\"><path d=\"M20 6 9 17l-5-5\"></path></svg>"), g7 = n("<!> <span class=\"check svelte-1sa71xq\"><!></span>", 1), _7 = n("<span id=\"af-described\" hidden=\"\"> </span>"), v7 = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-1sa71xq\"><path d=\"m6 9 6 6 6-6\"></path></svg>"), y7 = n("<span part=\"value\" class=\"svelte-1sa71xq\"> </span> <!>", 1), b7 = n("<af-tooltip><!></af-tooltip>", 2), x7 = n("<div part=\"empty\" class=\"svelte-1sa71xq\"> </div>"), S7 = n("<!> <!>", 1), C7 = n("<div class=\"af-kit\"><!> <!></div>"), w7 = {
	hash: "svelte-1sa71xq",
	code: ":host {display:inline-block;max-width:100%;vertical-align:middle;}af-tooltip.svelte-1sa71xq {display:block;}[part='value'].svelte-1sa71xq {flex:1 1 auto;min-width:0;overflow:hidden;text-align:start;text-overflow:ellipsis;white-space:nowrap;}.check.svelte-1sa71xq {position:absolute;right:8px;display:flex;align-items:center;justify-content:center;width:14px;height:14px;}svg.svelte-1sa71xq {flex:none;width:16px;height:16px;pointer-events:none;}[data-scope='select'][hidden] {display:none !important;}[data-scope='select'][data-part='trigger'] {display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;width:100%;height:36px;margin:0;padding:8px 12px;border:1px solid var(--k-input);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 30%, transparent) calc(var(--k-dark, 0) * 100%), transparent);box-shadow:0 1px 2px 0 rgb(0 0 0 / 0.05);color:inherit;font:inherit;font-size:14px;line-height:20px;white-space:nowrap;outline:none;cursor:default;transition:color 150ms cubic-bezier(0.4, 0, 0.2, 1), box-shadow 150ms cubic-bezier(0.4, 0, 0.2, 1);}[data-scope='select'][data-part='trigger'][data-size='sm'] {height:32px;}\n  @media (hover: hover) {[data-scope='select'][data-part='trigger']:hover:not(:disabled) {background-color:color-mix(in oklab, color-mix(in oklab, var(--k-input) 50%, transparent) calc(var(--k-dark, 0) * 100%), transparent);}\n  }[data-scope='select'][data-part='trigger'][data-placeholder] {color:var(--k-muted);}[data-scope='select'][data-part='trigger']:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='select'][data-part='trigger'][aria-invalid='true'] {border-color:var(--k-danger);}[data-scope='select'][data-part='trigger'][aria-invalid='true']:focus-visible {box-shadow:0 0 0 3px color-mix(in oklab, var(--k-danger) calc(20% + var(--k-dark, 0) * 20%), transparent), 0 1px 2px 0 rgb(0 0 0 / 0.05);}[data-scope='select'][data-part='trigger']:disabled {opacity:0.5;cursor:not-allowed;}[data-scope='select'][data-part='indicator'] {display:flex;color:var(--k-muted);opacity:0.5;}[data-scope='select'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='select'][data-part='content'] {box-sizing:border-box;display:flex;flex-direction:column;width:max-content;min-width:max(128px, 100%);max-width:var(--available-width, 100vw);max-height:var(--available-height, 300px);padding:4px;outline:none;}[data-scope='select'][data-part='item'] {position:relative;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;padding:6px 32px 6px 8px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 4px));outline:none;font-size:14px;line-height:20px;cursor:default;-webkit-user-select:none;user-select:none;}[data-scope='select'][data-part='item'][data-highlighted] {background-color:var(--k-accent);color:var(--k-accent-fg);}[data-scope='select'][data-part='item'][data-disabled] {opacity:0.5;}[data-scope='select'][data-part='item'] .check {color:var(--k-muted);}[part='empty'].svelte-1sa71xq {padding:24px 0;font-size:14px;line-height:20px;text-align:center;}\n  @media (prefers-reduced-motion: reduce) {[data-scope='select'][data-part='trigger'] {transition:none;} }\n  @media (forced-colors: active) {[data-scope='select'][data-part='trigger']:focus-visible {outline:2px solid;outline-offset:2px;}[data-scope='select'][data-part='item'][data-highlighted] {forced-color-adjust:none;background-color:Highlight;color:HighlightText;}\n  }"
};
function T7(e, t) {
	let n = M();
	I(t, !0), l(e, w7);
	let r = O(t, "options", 23, () => []), o = O(t, "value", 7, null), s = O(t, "multiple", 7, !1), c = O(t, "placeholder", 7, null), u = O(t, "label", 7, null), d = O(t, "disabled", 7, !1), m = O(t, "locale", 7, null), h = O(t, "strings", 7, null), _ = O(t, "name", 7, null), v = O(t, "required", 7, !1), y = O(t, "readonly", 7, !1), x = O(t, "description", 7, null), S = O(t, "error", 7, null), ee = O(t, "invalid", 7, !1), te = O(t, "size", 7, null), A = t.$$host, ne = _e(A), re = K(() => sr(m(), h() ?? void 0)), ie = K(() => {
		let e = /* @__PURE__ */ new Set();
		return (r() ?? []).filter((t) => !e.has(t.value) && !!e.add(t.value));
	}), F = K(() => new Map(B(ie).map((e) => [e.value, e]))), ae = K(() => [...new Set(Array.isArray(o()) ? o() : o() ? [o()] : [])]), L = K(() => B(ae).filter((e) => B(F).has(e)).map((e) => B(F).get(e).label).join(", ")), z = K(() => dc({
		items: B(ie),
		itemToValue: (e) => e.value,
		itemToString: (e) => e.label,
		isItemDisabled: (e) => !!e.disabled
	})), H = q(!1), oe = K(() => !!d() || B(H)), se = K(() => [x(), S()].filter(Boolean).join(" ")), ce = (e) => he(A, "change", { value: s() ? e : e[0] ?? null }), le = l7(() => ({
		id: n,
		dir: ne,
		getRootNode: () => A.shadowRoot,
		collection: B(z),
		multiple: !!s(),
		value: B(ae),
		disabled: B(oe),
		readOnly: !!y(),
		invalid: !!ee(),
		required: !!v(),
		positioning: {
			strategy: "fixed",
			placement: "bottom-start",
			sameWidth: !0
		},
		scrollToIndexFn: mi,
		onValueChange: (e) => ce(e.value)
	})), ue = q(null), W = q(null), G = q(null);
	function de(e) {
		B(oe) || y() || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.key.length === 1 && e.key !== " " && (e.preventDefault(), le().open || le().setOpen(!0), B(W)?.dispatchEvent(new KeyboardEvent("keydown", {
			key: e.key,
			bubbles: !0,
			composed: !1
		})));
	}
	j(() => me(B(ue), le().open, A)), j(() => k(A, "keydown", (e) => {
		e.key === "Escape" && aa(e) && e.defaultPrevented && le().open && le().setOpen(!1);
	})), j(() => {
		let e = !!v() && B(ae).length === 0;
		br(A, {
			name: _(),
			value: s() ? B(ae) : B(ae)[0] ?? null,
			validity: e ? { valueMissing: !0 } : {},
			message: e ? rt(B(re), "valueMissing") : "",
			anchor: B(G)
		});
	}), dt(A, {
		reset() {
			let e = A.getAttribute("value"), t = e ? [e] : [];
			(t.length !== B(ae).length || t.some((e, t) => e !== B(ae)[t])) && ce(t);
		},
		disabled(e) {
			Y(H, e, !0);
		}
	});
	let J = (e) => e ? { "aria-description": e } : {};
	var fe = {
		get options() {
			return r();
		},
		set options(e = []) {
			r(e), i();
		},
		get value() {
			return o();
		},
		set value(e = null) {
			o(e), i();
		},
		get multiple() {
			return s();
		},
		set multiple(e = !1) {
			s(e), i();
		},
		get placeholder() {
			return c();
		},
		set placeholder(e = null) {
			c(e), i();
		},
		get label() {
			return u();
		},
		set label(e = null) {
			u(e), i();
		},
		get disabled() {
			return d();
		},
		set disabled(e = !1) {
			d(e), i();
		},
		get locale() {
			return m();
		},
		set locale(e = null) {
			m(e), i();
		},
		get strings() {
			return h();
		},
		set strings(e = null) {
			h(e), i();
		},
		get name() {
			return _();
		},
		set name(e = null) {
			_(e), i();
		},
		get required() {
			return v();
		},
		set required(e = !1) {
			v(e), i();
		},
		get readonly() {
			return y();
		},
		set readonly(e = !1) {
			y(e), i();
		},
		get description() {
			return x();
		},
		set description(e = null) {
			x(e), i();
		},
		get error() {
			return S();
		},
		set error(e = null) {
			S(e), i();
		},
		get invalid() {
			return ee();
		},
		set invalid(e = !1) {
			ee(e), i();
		},
		get size() {
			return te();
		},
		set size(e = null) {
			te(e), i();
		}
	}, pe = S7(), ge = R(pe);
	vr(ge, {});
	var ve = N(ge, 2);
	return Sr(ve, {
		value: () => A.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return ne;
				},
				children: (e, t) => {
					var n = C7(), r = V(n), i = (e) => {
						var t = _7(), n = P(t, !0);
						U(() => E(n, B(se))), T(e, t);
					};
					w(r, (e) => {
						B(se) && e(i);
					});
					var o = N(r, 2);
					b(o, () => d7, (e, t) => {
						t(e, {
							get value() {
								return le;
							},
							children: (e, t) => {
								var n = S7(), r = R(n);
								{
									let e = K(() => u() || void 0), t = K(() => B(se) ? "af-described" : void 0), n = K(() => y() ? "true" : void 0), i = K(() => B(L) ? void 0 : ""), a = K(() => te() === "sm" ? "sm" : void 0);
									b(r, () => p7, (r, o) => {
										o(r, {
											part: "trigger",
											get "aria-label"() {
												return B(e);
											},
											"aria-labelledby": null,
											get "aria-describedby"() {
												return B(t);
											},
											get "aria-readonly"() {
												return B(n);
											},
											get "data-placeholder"() {
												return B(i);
											},
											get "data-size"() {
												return B(a);
											},
											onkeydowncapture: de,
											get ref() {
												return B(G);
											},
											set ref(e) {
												Y(G, e, !0);
											},
											children: (e, t) => {
												var n = y7(), r = R(n), i = P(r, !0), a = N(r, 2);
												b(a, () => t5, (e, t) => {
													t(e, {
														part: "indicator",
														children: (e, t) => {
															var n = v7();
															T(e, n);
														},
														$$slots: { default: !0 }
													});
												}), U(() => E(i, B(L) || c() || "")), T(e, n);
											},
											$$slots: { default: !0 }
										});
									});
								}
								var i = N(r, 2);
								b(i, () => p5, (e, t) => {
									t(e, {
										popover: "manual",
										get ref() {
											return B(ue);
										},
										set ref(e) {
											Y(ue, e, !0);
										},
										children: (e, t) => {
											var n = D(), r = R(n);
											{
												let e = K(() => u() || void 0);
												b(r, () => Ex, (t, n) => {
													n(t, {
														class: "af-overlay",
														part: "content",
														get "aria-label"() {
															return B(e);
														},
														"aria-labelledby": null,
														get ref() {
															return B(W);
														},
														set ref(e) {
															Y(W, e, !0);
														},
														children: (e, t) => {
															bi(e, {
																tabStop: !1,
																children: (e, t) => {
																	var n = S7(), r = R(n);
																	C(r, 17, () => B(z).items, (e) => e.value, (e, t) => {
																		var n = D(), r = R(n), i = (e) => {
																			var n = b7();
																			U(() => a(n, "text", B(t).reason ?? "")), f(n, 1, "svelte-1sa71xq");
																			var r = V(n);
																			{
																				let e = K(() => J(B(t).reason));
																				m7(r, () => B(t), () => B(e));
																			}
																			p(n), T(e, n);
																		}, o = (e) => {
																			m7(e, () => B(t), () => ({}));
																		};
																		w(r, (e) => {
																			B(t).disabled ? e(i) : e(o, -1);
																		}), T(e, n);
																	});
																	var i = N(r, 2), o = (e) => {
																		var t = x7(), n = P(t, !0);
																		U(() => E(n, B(re).noOptions)), T(e, t);
																	};
																	w(i, (e) => {
																		B(z).items.length === 0 && e(o);
																	}), T(e, n);
																},
																$$slots: { default: !0 }
															});
														},
														$$slots: { default: !0 }
													});
												});
											}
											T(e, n);
										},
										$$slots: { default: !0 }
									});
								}), T(e, n);
							},
							$$slots: { default: !0 }
						});
					}), p(n), T(e, n);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, pe), g(fe);
}
r(T7, {
	options: { type: "Array" },
	value: { attribute: "value" },
	multiple: {
		attribute: "multiple",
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
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	},
	size: {
		attribute: "size",
		type: "String"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, lt);
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/use-signature-pad-context.js
var [E7, e9] = wr({
	name: "SignaturePadContext",
	hookName: "useSignaturePadContext",
	providerName: "<SignaturePadProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/signature-pad-clear-trigger.svelte
t9 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function n9(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, t9), a = e9(), o = K(() => Q(a().getClearTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(n9, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/signature-pad-control.svelte
var r9 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function i9(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, r9), a = e9(), o = K(() => Q(a().getControlProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(i9, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/signature-pad-guide.svelte
var a9 = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function o9(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, a9), a = e9(), o = K(() => Q(a().getGuideProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(o9, { ref: {} }, [], [], { mode: "open" });
var s9 = xn("signature-pad").parts("root", "control", "segment", "segmentPath", "guide", "clearTrigger", "label").build(), c9 = (e) => e.ids?.control ?? `signature-control-${e.id}`, l9 = (e) => e.ids?.hiddenInput ?? `signature-input-${e.id}`, u9 = (e) => e.getById(c9(e)), d9 = (e, t) => (
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/data-url.mjs
function(e, t) {
	let { type: n, quality: r = .92, background: i, size: a } = t;
	if (!e) throw Error("[zag-js > getDataUrl]: Could not find the svg element");
	let o = vn(e), s = o.document, c = a ?? e.getBoundingClientRect(), l = e.cloneNode(!0);
	l.hasAttribute("viewBox") || l.setAttribute("viewBox", `0 0 ${c.width} ${c.height}`);
	let u = "<?xml version=\"1.0\" standalone=\"no\"?>\r\n" + new o.XMLSerializer().serializeToString(l), d = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(u);
	if (n === "image/svg+xml") return Promise.resolve(d).then((e) => (l.remove(), e));
	let f = o.devicePixelRatio || 1, p = s.createElement("canvas"), m = new o.Image();
	m.src = d, p.width = c.width * f, p.height = c.height * f;
	let h = p.getContext("2d");
	return (n === "image/jpeg" || i) && (h.fillStyle = i || "white", h.fillRect(0, 0, p.width, p.height)), new Promise((e) => {
		m.onload = () => {
			h?.drawImage(m, 0, 0, p.width, p.height), e(p.toDataURL(n, r)), l.remove();
		};
	});
})(((e) => to(u9(e), "[data-part=segment]"))(e), t), 
// ../../node_modules/.pnpm/@zag-js+signature-pad@1.43.3/node_modules/@zag-js/signature-pad/dist/signature-pad.connect.mjs
f9 = {
	control: "signature pad",
	clearTrigger: "clear signature"
}, 
// ../../node_modules/.pnpm/perfect-freehand@1.2.3/node_modules/perfect-freehand/dist/esm/index.mjs
{ PI: p9 } = Math, m9 = p9 + 1e-4, h9 = [1, 1];
function g9(e, t, n, r = (e) => e) {
	return e * r(.5 - t * (.5 - n));
}
var { min: _9 } = Math;
function v9(e, t, n) {
	let r = _9(1, t / n);
	return _9(1, e + (_9(1, 1 - r) - e) * (r * .275));
}
function y9(e, t) {
	return [e[0] + t[0], e[1] + t[1]];
}
function b9(e, t, n) {
	return e[0] = t[0] + n[0], e[1] = t[1] + n[1], e;
}
function x9(e, t) {
	return [e[0] - t[0], e[1] - t[1]];
}
function S9(e, t, n) {
	return e[0] = t[0] - n[0], e[1] = t[1] - n[1], e;
}
function C9(e, t) {
	return [e[0] * t, e[1] * t];
}
function w9(e, t, n) {
	return e[0] = t[0] * n, e[1] = t[1] * n, e;
}
function T9(e) {
	return [e[1], -e[0]];
}
function E9(e, t) {
	let n = t[0];
	return e[0] = t[1], e[1] = -n, e;
}
function eS(e, t) {
	return e[0] * t[0] + e[1] * t[1];
}
function tS(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}
function nS(e, t) {
	let n = e[0] - t[0], r = e[1] - t[1];
	return n * n + r * r;
}
function rS(e) {
	return function(e, t) {
		return [e[0] / t, e[1] / t];
	}(e, Math.hypot(e[0], e[1]));
}
function iS(e, t) {
	return Math.hypot(e[1] - t[1], e[0] - t[0]);
}
function aS(e, t, n) {
	let r = Math.sin(n), i = Math.cos(n), a = e[0] - t[0], o = e[1] - t[1], s = a * i - o * r, c = a * r + o * i;
	return [s + t[0], c + t[1]];
}
function oS(e, t, n, r) {
	let i = Math.sin(r), a = Math.cos(r), o = t[0] - n[0], s = t[1] - n[1], c = o * a - s * i, l = o * i + s * a;
	return e[0] = c + n[0], e[1] = l + n[1], e;
}
function sS(e, t, n) {
	return y9(e, C9(x9(t, e), n));
}
function cS(e, t, n, r) {
	let i = n[0] - t[0], a = n[1] - t[1];
	return e[0] = t[0] + i * r, e[1] = t[1] + a * r, e;
}
function lS(e, t, n) {
	return y9(e, C9(t, n));
}
var uS = [0, 0], dS = [0, 0], fS = [0, 0];
function pS(e, t) {
	let n = lS(e, rS(T9(x9(e, y9(e, [1, 1])))), -t), r = [], i = 1 / 13;
	for (let t = i; t <= 1; t += i) r.push(aS(n, e, m9 * 2 * t));
	return r;
}
function mS(e, t, n) {
	let r = [], i = 1 / n;
	for (let n = i; n <= 1; n += i) r.push(aS(t, e, m9 * n));
	return r;
}
function hS(e, t, n) {
	let r = x9(t, n), i = C9(r, .5), a = C9(r, .51);
	return [
		x9(e, i),
		x9(e, a),
		y9(e, a),
		y9(e, i)
	];
}
function gS(e, t, n, r) {
	let i = [], a = lS(e, t, n), o = 1 / r;
	for (let t = o; t < 1; t += o) i.push(aS(a, e, m9 * 3 * t));
	return i;
}
function _S(e, t, n) {
	return [
		y9(e, C9(t, n)),
		y9(e, C9(t, n * .99)),
		x9(e, C9(t, n * .99)),
		x9(e, C9(t, n))
	];
}
function vS(e, t, n) {
	return e === !1 || e === void 0 ? 0 : e === !0 ? Math.max(t, n) : e;
}
function yS(e, t = {}) {
	let { size: n = 16, smoothing: r = .5, thinning: i = .5, simulatePressure: a = !0, easing: o = (e) => e, start: s = {}, end: c = {}, last: l = !1 } = t, { cap: u = !0, easing: d = (e) => e * (2 - e) } = s, { cap: f = !0, easing: p = (e) => --e * e * e + 1 } = c;
	if (e.length === 0 || n <= 0) return [];
	let m = e[e.length - 1].runningLength, h = vS(s.taper, n, m), g = vS(c.taper, n, m), _ = (n * r) ** 2, v = [], y = [], b = function(e, t, n) {
		return e.slice(0, 10).reduce((e, r) => {
			let i = r.pressure;
			return t && (i = v9(e, r.distance, n)), (e + i) / 2;
		}, e[0].pressure);
	}(e, a, n), x = g9(n, i, e[e.length - 1].pressure, o), S, C = e[0].vector, w = e[0].point, T = w, E = w, D = T, O = !1;
	for (let t = 0; t < e.length; t++) {
		let { pressure: r } = e[t], { point: s, vector: c, distance: l, runningLength: u } = e[t], f = t === e.length - 1;
		if (!f && m - u < 3) continue;
		i ? (a && (r = v9(b, l, n)), x = g9(n, i, r, o)) : x = n / 2, S === void 0 && (S = x);
		let ee = u < h ? d(u / h) : 1, k = m - u < g ? p((m - u) / g) : 1;
		x = Math.max(.01, x * Math.min(ee, k));
		let te = (f ? e[t] : e[t + 1]).vector, A = f ? 1 : eS(c, te), ne = eS(c, C) < 0 && !O, j = A !== null && A < 0;
		if (ne || j) {
			E9(uS, C), w9(uS, uS, x);
			for (let e = 0; e <= 1; e += .07692307692307693) S9(dS, s, uS), oS(dS, dS, s, m9 * e), E = [dS[0], dS[1]], v.push(E), b9(fS, s, uS), oS(fS, fS, s, m9 * -e), D = [fS[0], fS[1]], y.push(D);
			w = E, T = D, j && (O = !0);
		} else O = !1, f ? (E9(uS, c), w9(uS, uS, x), v.push(x9(s, uS)), y.push(y9(s, uS))) : (cS(uS, te, c, A), E9(uS, uS), w9(uS, uS, x), S9(dS, s, uS), E = [dS[0], dS[1]], (t <= 1 || nS(w, E) > _) && (v.push(E), w = E), b9(fS, s, uS), D = [fS[0], fS[1]], (t <= 1 || nS(T, D) > _) && (y.push(D), T = D), b = r, C = c);
	}
	let ee = [e[0].point[0], e[0].point[1]], k = e.length > 1 ? [e[e.length - 1].point[0], e[e.length - 1].point[1]] : y9(e[0].point, [1, 1]), te = [], A = [];
	if (e.length === 1) {
		if (!(h || g) || l) return pS(ee, S || x);
	} else {
		h || g && e.length === 1 || (u ? te.push(...mS(ee, y[0], 13)) : te.push(...hS(ee, v[0], y[0])));
		let t = T9(function(e) {
			return [-e[0], -e[1]];
		}(e[e.length - 1].vector));
		g || h && e.length === 1 ? A.push(k) : f ? A.push(...gS(k, t, x, 29)) : A.push(..._S(k, t, x));
	}
	return v.concat(A, y.reverse(), te);
}
var bS = [0, 0];
function xS(e) {
	return e != null && e >= 0;
}
function SS(e, t = {}) {
	let { streamline: n = .5, size: r = 16, last: i = !1 } = t;
	if (e.length === 0) return [];
	let a = .15 + (1 - n) * .85, o = Array.isArray(e[0]) ? e : e.map(({ x: e, y: t, pressure: n = .5 }) => [
		e,
		t,
		n
	]);
	if (o.length === 2) {
		let e = o[1];
		o = o.slice(0, -1);
		for (let t = 1; t < 5; t++) o.push(sS(o[0], e, t / 4));
	}
	o.length === 1 && (o = [...o, [...y9(o[0], h9), ...o[0].slice(2)]]);
	let s = [{
		point: [o[0][0], o[0][1]],
		pressure: xS(o[0][2]) ? o[0][2] : .25,
		vector: [...h9],
		distance: 0,
		runningLength: 0
	}], c = !1, l = 0, u = s[0], d = o.length - 1;
	for (let e = 1; e < o.length; e++) {
		let t = i && e === d ? [o[e][0], o[e][1]] : sS(u.point, o[e], a);
		if (tS(u.point, t)) continue;
		let n = iS(t, u.point);
		if (l += n, e < d && !c) {
			if (l < r) continue;
			c = !0;
		}
		S9(bS, u.point, t), u = {
			point: t,
			pressure: xS(o[e][2]) ? o[e][2] : .5,
			vector: rS(bS),
			distance: n,
			runningLength: l
		}, s.push(u);
	}
	return s[0].vector = s[1]?.vector || [0, 0], s;
}
var CS = function(e, t = {}) {
	return yS(SS(e, t), t);
}, 
// ../../node_modules/.pnpm/@zag-js+signature-pad@1.43.3/node_modules/@zag-js/signature-pad/dist/get-svg-path.mjs
wS = (e, t) => (e + t) / 2;
function TS(e, t = !0) {
	let n = e.length;
	if (n < 4) return "";
	let r = e[0], i = e[1], a = e[2], o = `M${r[0].toFixed(2)},${r[1].toFixed(2)} Q${i[0].toFixed(2)},${i[1].toFixed(2)} ${wS(i[0], a[0]).toFixed(2)},${wS(i[1], a[1]).toFixed(2)} T`;
	for (let t = 2, a = n - 1; t < a; t++) r = e[t], i = e[t + 1], o += `${wS(r[0], i[0]).toFixed(2)},${wS(r[1], i[1]).toFixed(2)} `;
	return t && (o += "Z"), o;
}
// ../../node_modules/.pnpm/@zag-js+signature-pad@1.43.3/node_modules/@zag-js/signature-pad/dist/signature-pad.machine.mjs
var ES = Sn({
	props({ props: e }) {
		return {
			defaultPaths: [],
			...e,
			drawing: {
				size: 2,
				simulatePressure: !1,
				thinning: .7,
				smoothing: .4,
				streamline: .6,
				...e.drawing
			}
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t }) {
		return {
			paths: t(() => ({
				defaultValue: e("defaultPaths"),
				value: e("paths"),
				sync: !0,
				onChange(t) {
					e("onDraw")?.({
						paths: t,
						currentPath: null
					});
				}
			})),
			currentPoints: t(() => ({ defaultValue: [] })),
			currentPath: t(() => ({ defaultValue: null }))
		};
	},
	computed: {
		isInteractive: ({ prop: e }) => !(e("disabled") || e("readOnly")),
		isEmpty: ({ context: e }) => e.get("paths").length === 0
	},
	on: { CLEAR: { actions: [
		"clearPoints",
		"invokeOnDrawEnd",
		"focusCanvasEl"
	] } },
	states: {
		idle: { on: { POINTER_DOWN: {
			target: "drawing",
			actions: ["addPoint"]
		} } },
		drawing: {
			effects: ["trackPointerMove"],
			on: {
				POINTER_MOVE: { actions: ["addPoint", "invokeOnDraw"] },
				POINTER_UP: {
					target: "idle",
					actions: ["endStroke", "invokeOnDrawEnd"]
				}
			}
		}
	},
	implementations: {
		effects: { trackPointerMove({ scope: e, send: t }) {
			let n = e.getDoc();
			return hi(n, {
				onPointerMove({ event: n, point: r }) {
					let i = u9(e);
					if (!i) return;
					let { offset: a } = Sc(r, i);
					t({
						type: "POINTER_MOVE",
						point: a,
						pressure: n.pressure
					});
				},
				onPointerUp() {
					t({ type: "POINTER_UP" });
				}
			});
		} },
		actions: {
			addPoint({ context: e, event: t, prop: n }) {
				let r = [...e.get("currentPoints"), t.point];
				e.set("currentPoints", r);
				let i = CS(r, n("drawing"));
				e.set("currentPath", TS(i));
			},
			endStroke({ context: e }) {
				let t = [...e.get("paths"), e.get("currentPath")];
				e.set("paths", t), e.set("currentPoints", []), e.set("currentPath", null);
			},
			clearPoints({ context: e }) {
				e.set("currentPoints", []), e.set("paths", []), e.set("currentPath", null);
			},
			focusCanvasEl({ scope: e }) {
				queueMicrotask(() => {
					e.getActiveElement()?.focus({ preventScroll: !0 });
				});
			},
			invokeOnDraw({ context: e, prop: t }) {
				t("onDraw")?.({
					paths: e.get("paths"),
					currentPath: e.get("currentPath")
				});
			},
			invokeOnDrawEnd({ context: e, prop: t, scope: n, computed: r }) {
				t("onDrawEnd")?.({
					paths: [...e.get("paths")],
					getDataUrl(e, t = .92) {
						return r("isEmpty") ? Promise.resolve("") : d9(n, {
							type: e,
							quality: t
						});
					}
				});
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/use-signature-pad.svelte.js
eC = (e) => {
	let t = or(), n = gr(), r = ft(), i = K(() => {
		let i = ri(e);
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			ids: {
				label: r?.()?.ids.label,
				hiddenInput: r?.()?.ids.control
			},
			disabled: r?.()?.disabled,
			readOnly: r?.()?.readOnly,
			required: r?.()?.required,
			...i
		};
	}), a = fr(ES, () => B(i)), o = K(() => function(e, t) {
		let { state: n, send: r, prop: i, computed: a, context: o, scope: s } = e, c = n.matches("drawing"), l = a("isEmpty"), u = a("isInteractive"), d = !!i("disabled"), f = !!i("required"), p = nr(f9, i("translations"));
		return {
			empty: l,
			drawing: c,
			currentPath: o.get("currentPath"),
			paths: o.get("paths"),
			clear() {
				r({ type: "CLEAR" });
			},
			getDataUrl(e, t) {
				return a("isEmpty") ? Promise.resolve("") : d9(s, {
					type: e,
					quality: t
				});
			},
			getLabelProps() {
				return t.label({
					...s9.label.attrs,
					dir: i("dir"),
					id: ((e) => e.ids?.label ?? `signature-label-${e.id}`)(s),
					"data-disabled": Z(d),
					"data-required": Z(f),
					htmlFor: l9(s),
					onClick(e) {
						u && (e.defaultPrevented || u9(s)?.focus({ preventScroll: !0 }));
					}
				});
			},
			getRootProps() {
				return t.element({
					...s9.root.attrs,
					dir: i("dir"),
					"data-disabled": Z(d),
					id: ((e) => e.ids?.root ?? `signature-${e.id}`)(s)
				});
			},
			getControlProps() {
				return t.element({
					...s9.control.attrs,
					dir: i("dir"),
					tabIndex: d ? void 0 : 0,
					id: c9(s),
					role: "application",
					"aria-roledescription": "signature pad",
					"aria-label": p.control,
					"aria-disabled": d,
					"data-disabled": Z(d),
					onPointerDown(e) {
						if (!hn(e) || St(e) || !u || Cn(e)?.closest("[data-part=clear-trigger]")) return;
						e.currentTarget.setPointerCapture(e.pointerId);
						let t = {
							x: e.clientX,
							y: e.clientY
						}, n = u9(s);
						if (!n) return;
						let { offset: i } = Sc(t, n);
						r({
							type: "POINTER_DOWN",
							point: i,
							pressure: e.pressure
						});
					},
					onPointerUp(e) {
						u && e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId);
					},
					style: {
						position: "relative",
						touchAction: "none",
						userSelect: "none",
						WebkitUserSelect: "none"
					}
				});
			},
			getSegmentProps() {
				return t.svg({
					...s9.segment.attrs,
					style: {
						position: "absolute",
						top: 0,
						left: 0,
						width: "100%",
						height: "100%",
						pointerEvents: "none",
						fill: i("drawing").fill
					}
				});
			},
			getSegmentPathProps(e) {
				return t.path({
					...s9.segmentPath.attrs,
					d: e.path
				});
			},
			getGuideProps() {
				return t.element({
					...s9.guide.attrs,
					dir: i("dir"),
					"data-disabled": Z(d)
				});
			},
			getClearTriggerProps() {
				return t.button({
					...s9.clearTrigger.attrs,
					dir: i("dir"),
					type: "button",
					"aria-label": p.clearTrigger,
					hidden: !o.get("paths").length || c,
					disabled: d,
					onClick() {
						r({ type: "CLEAR" });
					}
				});
			},
			getHiddenInputProps(e) {
				return t.input({
					id: l9(s),
					type: "text",
					hidden: !0,
					disabled: d,
					required: i("required"),
					readOnly: !0,
					name: i("name"),
					value: e.value
				});
			}
		};
	}(a, En));
	return () => B(o);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/signature-pad-root-provider.svelte
tC = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"value"
]);
function nC(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = O(t, "value", 7), a = W(t, tC), o = K(() => Q(r()().getRootProps(), a));
	return E7(() => r()()), X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		},
		get value() {
			return r();
		},
		set value(e) {
			r(e), i();
		}
	});
}
r(nC, {
	ref: {},
	value: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/signature-pad/signature-pad-segment.svelte
var rC = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]), iC = t("<path></path>"), aC = n("<title>Signature</title> <!> <!>", 1);
function oC(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, rC), a = e9(), o = K(() => Q(a().getSegmentProps(), r)), s = K(() => a().currentPath);
	return X(e, J({ as: "svg" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		},
		children: (e, t) => {
			var n = aC(), r = N(R(n), 2);
			C(r, 17, () => a().paths, c, (e, t) => {
				var n = iC();
				ie(n, (e) => ({ ...e }), [() => a().getSegmentPathProps({ path: B(t) })]), T(e, n);
			});
			var i = N(r, 2), o = (e) => {
				var t = iC();
				ie(t, (e) => ({ ...e }), [() => a().getSegmentPathProps({ path: B(s) })]), T(e, t);
			};
			w(i, (e) => {
				B(s) && e(o);
			}), T(e, n);
		},
		$$slots: { default: !0 }
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(oC, { ref: {} }, [], [], { mode: "open" });
// src/kit/SignaturePad.svelte
var sC = /* @__PURE__ */ new WeakMap(), cC = n("<span id=\"af-described\" hidden=\"\"> </span>"), lC = n("<img part=\"image\" alt=\"\"/>"), uC = n("<div class=\"frame svelte-ejan91\"><!></div>"), dC = n("<!> <!> <!>", 1), fC = n("<!> <div class=\"footer svelte-ejan91\"><p part=\"hint\" id=\"af-hint\"> </p> <!></div>", 1), pC = n("<div class=\"af-kit signature svelte-ejan91\"><!> <!></div>"), mC = n("<!> <!>", 1), hC = {
	hash: "svelte-ejan91",
	code: ":host {display:block;}.signature.svelte-ejan91 {display:flex;flex-direction:column;height:100%;}.signature.svelte-ejan91 > .root {display:contents;}.frame.svelte-ejan91, [part~='control'] {position:relative;box-sizing:border-box;flex:1 1 290px;min-height:0;overflow:hidden;border:1px solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:#fff;outline:none;touch-action:none;}[part~='control'] {cursor:crosshair;}[part~='control']:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='control'][data-disabled] {opacity:0.5;cursor:not-allowed;}[part~='control'][aria-invalid='true'] {border-color:var(--k-danger);}[part~='image'] {position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:left top;pointer-events:none;}[part~='guide'] {position:absolute;right:24px;bottom:25%;left:24px;border-bottom:1px dashed #d4d4d4;pointer-events:none;}.footer.svelte-ejan91 {display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;}[part~='hint'] {margin:0;color:var(--k-muted);font-size:11px;}[part~='clear'] {flex:none;}\n  @media (forced-colors: active) {[part~='control']:focus-visible {outline:2px solid;outline-offset:2px;}\n  }"
};
function gC(e, t) {
	let n = M();
	I(t, !0), l(e, hC);
	let r = O(t, "value", 7, null), a = O(t, "label", 7, null), o = O(t, "disabled", 7, !1), s = O(t, "locale", 7, null), c = O(t, "strings", 7, null), u = O(t, "name", 7, null), d = O(t, "required", 7, !1), f = O(t, "readonly", 7, !1), m = O(t, "description", 7, null), h = O(t, "error", 7, null), _ = O(t, "invalid", 7, !1), v = t.$$host, y = K(() => sr(s(), c() ?? void 0)), S = K(() => a() || B(y).signaturePad), C = q(!1), ee = K(() => !!o() || B(C)), k = K(() => [m(), h()].filter(Boolean).join(" ")), te = q(null), A = q(null), ie = q(null);
	re(() => {
		r(), ne(() => Y(ie, null));
	});
	let F = 0, L;
	j(() => () => clearTimeout(L));
	let z = 0, H = eC(() => ({
		id: n,
		getRootNode: () => v.shadowRoot,
		disabled: B(ee),
		readOnly: !!f(),
		drawing: {
			size: 1.65,
			thinning: .5757575757575758,
			simulatePressure: !1,
			fill: "#0f172a"
		},
		translations: {
			control: B(S),
			clearTrigger: B(y).clear
		},
		onDrawEnd: (e) => {
			let t = ++F;
			if (clearTimeout(L), !e.paths.length) {
				if (Y(A, null), z) {
					z--;
					return;
				}
				Y(ie, r()), he(v, "change", { value: null });
				return;
			}
			let n = new Promise((t) => t(e.getDataUrl("image/png"))), i = new Promise((e, t) => {
				L = setTimeout(() => t(/* @__PURE__ */ Error("the export did not finish in 5000 ms")), 5e3);
			});
			Promise.race([n, i]).then((e) => {
				t === F && (clearTimeout(L), Y(A, e || null, !0), e && he(v, "change", { value: e }));
			}, (e) => {
				t === F && (clearTimeout(L), Y(A, null), console.warn("A signature could not be exported as an image; the pad reports no value.", { error: String(e) }));
			});
		}
	})), oe = K(() => H().paths.length > 0 || !!H().currentPath), se = K(() => !!r() && !B(oe) && r() !== B(ie)), ce = K(() => B(oe) ? B(A) : B(se) ? r() : null);
	sC.set(v, () => {
		f() || !B(oe) && !B(se) || H().clear();
	}), j(() => {
		let e = !!d() && !B(ce);
		br(v, {
			name: u(),
			value: B(ce),
			validity: e ? { valueMissing: !0 } : {},
			message: e ? rt(B(y), "valueMissing") : "",
			anchor: B(te)
		});
	}), dt(v, {
		reset() {
			let e = v.getAttribute("value") || null, t = B(ce);
			H().empty || (z++, H().clear()), Y(ie, null), t !== e && he(v, "change", { value: e });
		},
		disabled(e) {
			Y(C, e, !0);
		}
	});
	var le = {
		get value() {
			return r();
		},
		set value(e = null) {
			r(e), i();
		},
		get label() {
			return a();
		},
		set label(e = null) {
			a(e), i();
		},
		get disabled() {
			return o();
		},
		set disabled(e = !1) {
			o(e), i();
		},
		get locale() {
			return s();
		},
		set locale(e = null) {
			s(e), i();
		},
		get strings() {
			return c();
		},
		set strings(e = null) {
			c(e), i();
		},
		get name() {
			return u();
		},
		set name(e = null) {
			u(e), i();
		},
		get required() {
			return d();
		},
		set required(e = !1) {
			d(e), i();
		},
		get readonly() {
			return f();
		},
		set readonly(e = !1) {
			f(e), i();
		},
		get description() {
			return m();
		},
		set description(e = null) {
			m(e), i();
		},
		get error() {
			return h();
		},
		set error(e = null) {
			h(e), i();
		},
		get invalid() {
			return _();
		},
		set invalid(e = !1) {
			_(e), i();
		}
	}, W = mC(), G = R(W);
	vr(G, {});
	var de = N(G, 2);
	return Sr(de, {
		value: () => v.shadowRoot,
		children: (e, t) => {
			var n = pC(), i = V(n), a = (e) => {
				var t = cC(), n = P(t, !0);
				U(() => E(n, B(k))), T(e, t);
			};
			w(i, (e) => {
				B(k) && e(a);
			});
			var o = N(i, 2), s = (e) => {
				var t = uC(), n = V(t), i = (e) => {
					var t = lC();
					U(() => x(t, "src", r())), T(e, t);
				};
				w(n, (e) => {
					r() && e(i);
				}), p(t), U(() => {
					x(t, "role", r() ? "img" : void 0), x(t, "aria-label", r() ? B(S) : void 0);
				}), T(e, t);
			}, c = (e) => {
				var t = D(), n = R(t);
				b(n, () => nC, (e, t) => {
					t(e, {
						get value() {
							return H;
						},
						class: "root",
						children: (e, t) => {
							var n = fC(), i = R(n);
							{
								let e = K(() => B(k) ? "af-hint af-described" : "af-hint"), t = K(() => _() ? "true" : void 0);
								b(i, () => i9, (n, i) => {
									i(n, {
										part: "control",
										get "aria-describedby"() {
											return B(e);
										},
										get "aria-invalid"() {
											return B(t);
										},
										get ref() {
											return B(te);
										},
										set ref(e) {
											Y(te, e, !0);
										},
										children: (e, t) => {
											var n = dC(), i = R(n), a = (e) => {
												var t = lC();
												U(() => x(t, "src", r())), T(e, t);
											};
											w(i, (e) => {
												B(se) && e(a);
											});
											var o = N(i, 2);
											b(o, () => oC, (e, t) => {
												t(e, {
													part: "segment",
													"aria-hidden": "true"
												});
											});
											var s = N(o, 2);
											b(s, () => o9, (e, t) => {
												t(e, { part: "guide" });
											}), T(e, n);
										},
										$$slots: { default: !0 }
									});
								});
							}
							var a = N(i, 2), o = V(a), s = P(o, !0), c = N(o, 2);
							{
								let e = K(() => B(ee) || !B(oe) && !B(se));
								b(c, () => n9, (t, n) => {
									n(t, {
										part: "clear",
										class: "af-button ghost sm",
										hidden: !1,
										get disabled() {
											return B(e);
										},
										children: (e, t) => {
											ae();
											var n = ue();
											U(() => E(n, B(y).clear)), T(e, n);
										},
										$$slots: { default: !0 }
									});
								});
							}
							p(a), U(() => E(s, B(y).signHint)), T(e, n);
						},
						$$slots: { default: !0 }
					});
				}), T(e, t);
			};
			w(o, (e) => {
				f() ? e(s) : e(c, -1);
			}), p(n), T(e, n);
		},
		$$slots: { default: !0 }
	}), T(e, W), g(le);
}
r(gC, {
	value: {
		attribute: "value",
		type: "String"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], { mode: "open" }, (e) => class extends lt(e) {
	focus(e) {
		let t = this.shadowRoot?.querySelector("[part~=\"control\"]");
		t ? t.focus(e) : super.focus(e);
	}
	clear() {
		sC.get(this)?.();
	}
});
var _C = xn("splitter").parts("root", "panel", "resizeTrigger", "resizeTriggerIndicator").build(), 
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/splitter.dom.mjs
vC = (e) => e.ids?.root ?? `splitter:${e.id}`, yC = (e, t) => e.ids?.resizeTrigger?.(t) ?? `splitter:${e.id}:splitter:${t}`, bC = (e, t) => e.ids?.panel?.(t) ?? `splitter:${e.id}:panel:${t}`, xC = (e) => `splitter:${e.id}:global-cursor`, SC = (e) => e.getById(vC(e)), CC = (e, t) => t == null ? null : e.getById(yC(e, t)), wC = (e) => xr(e) && e.dataset.part === "panel" ? e.dataset.id : void 0, TC = (e) => {
	let t = e?.previousElementSibling ?? null;
	for (; t;) {
		let e = wC(t);
		if (e) return e;
		t = t.previousElementSibling;
	}
}, EC = (e) => {
	let t = e?.nextElementSibling ?? null;
	for (; t;) {
		let e = wC(t);
		if (e) return e;
		t = t.nextElementSibling;
	}
}, ew = (e, t) => {
	let [n, r] = t.split(":");
	if (n && r) return t;
	let i = CC(e, t), a = n || TC(i), o = r || EC(i);
	return a && o ? `${a}:${o}` : null;
}, tw = (e, t) => {
	let n = t ? "col-resize" : "row-resize";
	return e.isAtMin && (n = t ? "e-resize" : "s-resize"), e.isAtMax && (n = t ? "w-resize" : "n-resize"), n;
}, nw = (e) => oo(SC(e), `[role=separator]${ei(vC(e))}`), rw = (e) => e.getDoc().getElementById(xC(e)), iw = (e, t, n, r) => {
	let i = rw(e), a = `* { cursor: ${tw(t, n)} !important; }`;
	if (i) i.textContent = a;
	else {
		let t = e.getDoc().createElement("style");
		r && (t.nonce = r), t.id = xC(e), t.textContent = a, e.getDoc().head.appendChild(t);
	}
}, aw = (e) => {
	rw(e)?.remove();
};
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/aria.mjs
function ow({ size: e, panels: t, pivotIndices: n }) {
	let r = 0, i = 100, a = 0, o = 0, s = n[0];
	return Tn(s, () => "No pivot index found"), t.forEach((e, t) => {
		let { maxSize: n = 100, minSize: c = 0 } = e;
		t === s ? (r = c, i = n) : (a += c, o += n);
	}), {
		valueMax: Math.min(i, 100 - a),
		valueMin: Math.max(r, 100 - o),
		valueNow: e[s]
	};
}
function sw(e, t, n) {
	let [r, i] = n.split(":"), a = t.findIndex((e) => e.id === r), o = t.findIndex((e) => e.id === i);
	if (a === -1 || o === -1) return {
		beforeId: r || void 0,
		afterId: i || void 0,
		valueMax: void 0,
		valueMin: void 0,
		valueNow: void 0
	};
	let { valueMax: s, valueMin: c, valueNow: l } = ow({
		size: e,
		panels: t,
		pivotIndices: [a, o]
	});
	return {
		beforeId: r,
		afterId: i,
		valueMax: Math.round(s),
		valueMin: Math.round(c),
		valueNow: l == null ? void 0 : Math.round(l)
	};
}
function cw(e, t, n = 10) {
	return e.toFixed(n) === t.toFixed(n) ? 0 : e > t ? 1 : -1;
}
function lw(e, t, n = 10) {
	return e == null || t == null ? !1 : cw(e, t, n) === 0;
}
function uw(e, t, n) {
	if (e.length !== t.length) return !1;
	for (let r = 0; r < e.length; r++) if (!lw(e[r], t[r], n)) return !1;
	return !0;
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/size.mjs
var dw = /^(-?\d*\.?\d+)(%|px|em|rem|vw|vh)?$/, fw = /^(-?\d*\.?\d+)%$/;
function pw(e, t) {
	if (!e) return 0;
	let n = e.getBoundingClientRect();
	return t === "horizontal" ? n.width : n.height;
}
function mw(e, t, n) {
	if (e == null) return;
	if (typeof e == "number") return e;
	let r = e.trim().match(dw);
	if (!r) return;
	let i = Number.parseFloat(r[1]);
	if (!Number.isFinite(i)) return;
	let a = r[2];
	if (a == null || a === "%") return i;
	if (!t) return;
	let o = pw(t, n);
	if (o === 0) return;
	let s = function(e, t, n) {
		let r = n.ownerDocument.defaultView;
		if (r) switch (t) {
			case "px": return e;
			case "em": return e * Number.parseFloat(r.getComputedStyle(n).fontSize);
			case "rem": return e * Number.parseFloat(r.getComputedStyle(n.ownerDocument.documentElement).fontSize);
			case "vw": return e / 100 * r.innerWidth;
			case "vh": return e / 100 * r.innerHeight;
		}
	}(i, a, t);
	return s == null ? void 0 : s / o * 100;
}
function hw(e) {
	if (e == null) return;
	if (typeof e == "number") return `${e}%`;
	let t = e.trim();
	if (fw.test(t)) return t;
	let n = t.match(dw);
	if (!n) return;
	let r = Number.parseFloat(n[1]);
	if (!Number.isFinite(r)) return;
	let i = n[2];
	return i == null ? `${r}%` : `${r}${i}`;
}
function gw({ sizes: e, panels: t, rootEl: n, orientation: r }) {
	let i = Array(t.length), a = 100, o = 0;
	for (let s = 0; s < t.length; s++) {
		let t = mw(e?.[s], n, r);
		t != null && (o++, i[s] = t, a -= t);
	}
	for (let e = 0; e < t.length; e++) {
		if (i[e] != null) continue;
		let n = t.length - o, r = n > 0 ? a / n : 0;
		o++, i[e] = r, a -= r;
	}
	return i;
}
function _w(e, t, n) {
	return e.map((e) => ({
		...e,
		minSize: mw(e.minSize, t, n),
		maxSize: mw(e.maxSize, t, n),
		collapsedSize: mw(e.collapsedSize, t, n)
	}));
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/panel.mjs
function vw(e, t) {
	let n = e.find((e) => e.id === t);
	return Tn(n, () => `Panel data not found for id "${t}"`), n;
}
function yw(e, t) {
	return e.findIndex((e) => e === t || e.id === t.id);
}
function bw(e, t) {
	return e.findIndex((e) => e.id === t);
}
function xw(e, t, n) {
	let r = bw(e, t.id), i = r === e.length - 1 ? [r - 1, r] : [r, r + 1], a = n[r];
	return {
		...t,
		panelSize: a,
		pivotIndices: i
	};
}
function Sw(e) {
	return e.map((e) => e.id).sort().join(":");
}
function Cw({ size: e, defaultSize: t, dragState: n, resolvedSizes: r, panels: i, panelIndex: a, horizontal: o, collapsed: s = !1, precision: c = 3 }) {
	let l = r[a], u = e ?? t, d = i[a], f, p, m = 1, h = o ? "Width" : "Height", g = d ? hw(d.minSize) : void 0, _ = d ? hw(d.maxSize) : void 0, v = s ? hw(d?.collapsedSize ?? 0) : g, y = hw(u);
	return l == null ? y == null ? f = "1" : y.endsWith("%") ? f = Number.parseFloat(y).toPrecision(c) : (p = ww({
		basis: y,
		minSize: g,
		maxSize: _
	}), f = "0", m = 0) : f = i.length === 1 ? "1" : l.toPrecision(c), {
		flexBasis: p ?? 0,
		flexGrow: f,
		flexShrink: m,
		...v ? { [`min${h}`]: v } : {},
		..._ ? { [`max${h}`]: _ } : {},
		overflow: "hidden",
		pointerEvents: n === null ? void 0 : "none"
	};
}
function ww({ basis: e, minSize: t, maxSize: n }) {
	return `clamp(${t ?? "0%"}, ${e}, ${n ?? "100%"})`;
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/preserve-fixed-panel-sizes.mjs
function Tw({ panels: e, prevLayout: t, prevGroupSize: n, nextGroupSize: r }) {
	if (n <= 0 || r <= 0) return t;
	let i = [...t], a = [], o = 0, s = 0;
	if (e.forEach((e, c) => {
		if (e.resizeBehavior === "preserve-pixel-size") {
			let e = t[c] / 100 * n / r * 100;
			i[c] = e, o += e;
		} else a.push(c), s += t[c];
	}), a.length === 0) {
		let e = i.reduce((e, t) => e + t, 0);
		if (lw(e, 100)) return i;
		if (e <= 0) return t;
		let n = 100 / e;
		return i.map((e) => e * n);
	}
	let c = 100 - o;
	if (c <= 0) {
		let e = i.reduce((e, t) => e + t, 0);
		if (lw(e, 100)) return i;
		let t = 100 / Math.max(e, 1);
		return i.map((e) => e * t);
	}
	if (lw(s, 0)) {
		let e = c / a.length;
		return a.forEach((t) => {
			i[t] = e;
		}), i;
	}
	a.forEach((e) => {
		i[e] = t[e] / s * c;
	});
	let l = i.reduce((e, t) => e + t, 0);
	if (lw(l, 100)) return i;
	let u = 100 / l;
	return i.map((e) => e * u);
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/resize-panel.mjs
function Ew({ panels: e, index: t, size: n }) {
	let r = e[t];
	Tn(r, () => `Panel data not found for index ${t}`);
	let { collapsedSize: i = 0, collapsible: a, maxSize: o = 100, minSize: s = 0 } = r;
	if (cw(n, s) < 0) {
		if (a) {
			let e = (i + s) / 2;
			n = cw(n, e) < 0 ? i : s;
		} else n = s;
	}
	return n = Math.min(o, n), n = parseFloat(n.toFixed(10));
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/resize-by-delta.mjs
function eT(e) {
	let { delta: t, initialSize: n, panels: r, pivotIndices: i, prevSize: a, trigger: o } = e;
	if (lw(t, 0)) return n;
	let s = [...n], [c, l] = i;
	Tn(c, () => "Invalid first pivot index"), Tn(l, () => "Invalid second pivot index");
	let u = 0;
	if (o === "keyboard") {
		{
			let e = t < 0 ? l : c, i = r[e];
			Tn(i, () => `Panel data not found for index ${e}`);
			let { collapsedSize: a = 0, collapsible: o, minSize: s = 0 } = i;
			if (o) {
				let r = n[e];
				if (Tn(r, () => `Previous size not found for panel index ${e}`), lw(r, a)) {
					let e = s - r;
					cw(e, Math.abs(t)) > 0 && (t = t < 0 ? 0 - e : e);
				}
			}
		}
		{
			let e = t < 0 ? c : l, i = r[e];
			Tn(i, () => `No panel data found for index ${e}`);
			let { collapsedSize: a = 0, collapsible: o, minSize: s = 0 } = i;
			if (o) {
				let r = n[e];
				if (Tn(r, () => `Previous size not found for panel index ${e}`), lw(r, s)) {
					let e = r - a;
					cw(e, Math.abs(t)) > 0 && (t = t < 0 ? 0 - e : e);
				}
			}
		}
	}
	{
		let e = t < 0 ? 1 : -1, i = t < 0 ? l : c, a = 0;
		for (;;) {
			let t = n[i];
			Tn(t, () => `Previous size not found for panel index ${i}`);
			let o = Ew({
				panels: r,
				index: i,
				size: 100
			}) - t;
			if (a += o, (i += e) < 0 || i >= r.length) break;
		}
		let o = Math.min(Math.abs(t), Math.abs(a));
		t = t < 0 ? 0 - o : o;
	}
	{
		let e = t < 0 ? c : l;
		for (; e >= 0 && e < r.length;) {
			let i = Math.abs(t) - Math.abs(u), a = n[e];
			Tn(a, () => `Previous size not found for panel index ${e}`);
			let o = a - i, c = Ew({
				panels: r,
				index: e,
				size: o
			});
			if (!lw(a, c) && (u += a - c, s[e] = c, u.toPrecision(3).localeCompare(Math.abs(t).toPrecision(3), void 0, { numeric: !0 }) >= 0)) break;
			t < 0 ? e-- : e++;
		}
	}
	if (uw(a, s)) return a;
	{
		let e = t < 0 ? l : c, i = n[e];
		Tn(i, () => `Previous size not found for panel index ${e}`);
		let a = i + u, o = Ew({
			panels: r,
			index: e,
			size: a
		});
		if (s[e] = o, !lw(o, a)) {
			let e = a - o, n = t < 0 ? l : c;
			for (; n >= 0 && n < r.length;) {
				let i = s[n];
				Tn(i, () => `Previous size not found for panel index ${n}`);
				let a = i + e, o = Ew({
					panels: r,
					index: n,
					size: a
				});
				if (lw(i, o) || (e -= o - i, s[n] = o), lw(e, 0)) break;
				t > 0 ? n-- : n++;
			}
		}
	}
	return lw(s.reduce((e, t) => t + e, 0), 100) ? s : a;
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/utils/validate-sizes.mjs
function tT({ size: e, panels: t }) {
	let n = [...e], r = n.reduce((e, t) => e + t, 0);
	if (n.length !== t.length) throw Error(`Invalid ${t.length} panel size: ${n.map((e) => `${e}%`).join(", ")}`);
	if (!lw(r, 100) && n.length > 0) for (let e = 0; e < t.length; e++) {
		let t = n[e];
		Tn(t, () => `No size data found for index ${e}`);
		let i = 100 / r * t;
		n[e] = i;
	}
	let i = 0;
	for (let e = 0; e < t.length; e++) {
		let r = n[e];
		Tn(r, () => `No size data found for index ${e}`);
		let a = Ew({
			panels: t,
			index: e,
			size: r
		});
		r != a && (i += r - a, n[e] = a);
	}
	if (!lw(i, 0)) for (let e = 0; e < t.length; e++) {
		let r = n[e];
		Tn(r, () => `No size data found for index ${e}`);
		let a = r + i, o = Ew({
			panels: t,
			index: e,
			size: a
		});
		if (r !== o && (i -= o - r, n[e] = o, lw(i, 0))) break;
	}
	return n;
}
// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/splitter.machine.mjs
var nT = Sn({
	props({ props: e }) {
		return pr(e, ["panels"]), {
			orientation: "horizontal",
			defaultSize: [],
			dir: "ltr",
			...e,
			panels: e.panels.sort((e, t) => {
				let n = e.order, r = t.order;
				return n == null && r == null ? 0 : n == null ? -1 : r == null ? 1 : n - r;
			})
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getContext: n, getRefs: r }) {
		return {
			panels: t(() => ({ defaultValue: _w(e("panels"), null, e("orientation")) })),
			size: t(() => ({
				defaultValue: [],
				isEqual(e, t) {
					return t != null && uw(e, t);
				},
				onChange(t) {
					let i = n(), a = r();
					if (a.get("suppressOnResize")) return;
					let o = a.get("panelSizeBeforeCollapse"), s = Object.fromEntries(o.entries()), c = i.get("dragState")?.resizeTriggerId ?? null, l = Sw(e("panels"));
					e("onResize")?.({
						size: t,
						layout: l,
						resizeTriggerId: c,
						expandToSizes: s
					});
				}
			})),
			dragState: t(() => ({ defaultValue: null })),
			keyboardState: t(() => ({ defaultValue: null }))
		};
	},
	watch({ track: e, action: t, prop: n }) {
		e([
			() => function(e) {
				return e.map((e) => e.id).sort().map((t) => {
					let n = e.find((e) => e.id === t);
					return JSON.stringify(n);
				}).join(",");
			}(n("panels")),
			() => JSON.stringify(n("size") ?? []),
			() => JSON.stringify(n("defaultSize") ?? [])
		], () => {
			t(["syncSize"]);
		});
	},
	refs() {
		return {
			panelSizeBeforeCollapse: /* @__PURE__ */ new Map(),
			prevDelta: 0,
			panelIdToLastNotifiedSizeMap: /* @__PURE__ */ new Map(),
			initialSize: null,
			prevInitialLayout: null,
			prevGroupSize: null,
			lastRequestedSize: null,
			suppressOnResize: !1
		};
	},
	computed: { horizontal({ prop: e }) {
		return e("orientation") === "horizontal";
	} },
	on: {
		"SIZE.SET": { actions: ["setSize"] },
		"SIZE.RESET": { actions: ["resetSize"] },
		"PANEL.COLLAPSE": { actions: ["collapsePanel"] },
		"PANEL.EXPAND": { actions: ["expandPanel"] },
		"PANEL.RESIZE": { actions: ["resizePanel"] },
		"ROOT.RESIZE": { actions: ["syncSize"] }
	},
	entry: ["syncSize"],
	exit: ["clearGlobalCursor"],
	effects: ["trackResizeHandles", "trackRootResize"],
	states: {
		idle: {
			entry: ["clearDraggingState", "clearKeyboardState"],
			on: {
				POINTER_OVER: {
					target: "hover:temp",
					actions: ["setKeyboardState"]
				},
				FOCUS: {
					target: "focused",
					actions: ["setKeyboardState"]
				},
				POINTER_DOWN: {
					target: "dragging",
					actions: ["setDraggingState"]
				}
			}
		},
		"hover:temp": {
			effects: ["waitForHoverDelay"],
			on: {
				HOVER_DELAY: { target: "hover" },
				FOCUS: {
					target: "focused",
					actions: ["setKeyboardState"]
				},
				POINTER_DOWN: {
					target: "dragging",
					actions: ["setDraggingState"]
				},
				POINTER_LEAVE: { target: "idle" }
			}
		},
		hover: {
			tags: ["focus"],
			on: {
				FOCUS: {
					target: "focused",
					actions: ["setKeyboardState"]
				},
				POINTER_DOWN: {
					target: "dragging",
					actions: ["setDraggingState"]
				},
				POINTER_LEAVE: { target: "idle" }
			}
		},
		focused: {
			tags: ["focus"],
			on: {
				BLUR: { target: "idle" },
				ENTER: { actions: ["collapseOrExpandPanel"] },
				POINTER_DOWN: {
					target: "dragging",
					actions: ["setDraggingState"]
				},
				KEYBOARD_MOVE: { actions: [
					"invokeOnResizeStart",
					"setKeyboardValue",
					"invokeOnResizeEnd"
				] },
				"FOCUS.CYCLE": { actions: ["focusNextResizeTrigger"] }
			}
		},
		dragging: {
			tags: ["focus"],
			effects: ["trackPointerMove"],
			entry: ["invokeOnResizeStart"],
			on: {
				POINTER_MOVE: { actions: ["setPointerValue", "setGlobalCursor"] },
				POINTER_UP: [{
					guard: "isResizeTriggerFocused",
					target: "focused",
					actions: [
						"invokeOnResizeEnd",
						"setKeyboardState",
						"clearDraggingState",
						"clearGlobalCursor"
					]
				}, {
					target: "idle",
					actions: ["invokeOnResizeEnd", "clearGlobalCursor"]
				}]
			}
		}
	},
	implementations: {
		guards: { isResizeTriggerFocused({ context: e, scope: t }) {
			let n = e.get("dragState");
			return t.isActiveElement(CC(t, n?.resizeTriggerId));
		} },
		effects: {
			trackResizeHandles: ({ prop: e, scope: t, send: n }) => {
				let r = e("registry");
				if (!r) return;
				let i = [], a = () => {
					i.forEach((e) => e()), i = nw(t).map((i) => {
						let a = i.dataset.id;
						if (a) return r.register({
							id: yC(t, a),
							element: i,
							orientation: e("orientation"),
							onActivate(e) {
								n({
									type: "POINTER_DOWN",
									id: a,
									point: e
								});
							},
							onDeactivate() {
								n({ type: "POINTER_UP" });
							}
						});
					}).filter(Boolean);
				};
				a();
				let o = bc(SC(t), { callback: a });
				return () => {
					i.forEach((e) => e()), o?.();
				};
			},
			trackRootResize: ({ scope: e, send: t }) => {
				let n = SC(e);
				if (n) return Cc.observe(n, () => {
					t({ type: "ROOT.RESIZE" });
				});
			},
			waitForHoverDelay: ({ send: e }) => hs(() => {
				e({ type: "HOVER_DELAY" });
			}, 250),
			trackPointerMove: ({ scope: e, send: t }) => {
				let n = e.getDoc();
				return hi(n, {
					onPointerMove(e) {
						t({
							type: "POINTER_MOVE",
							point: e.point
						});
					},
					onPointerUp() {
						t({ type: "POINTER_UP" });
					}
				});
			}
		},
		actions: {
			setSize(e) {
				let { context: t, event: n, prop: r, scope: i } = e, a = n.size, o = t.get("size"), s = t.get("panels"), c = tT({
					size: gw({
						sizes: a,
						panels: r("panels"),
						rootEl: SC(i),
						orientation: r("orientation")
					}),
					panels: s
				});
				Ct(o, c) || rT(e, c);
			},
			resetSize(e) {
				let { refs: t, context: n, prop: r, scope: i } = e;
				rT(e, t.get("initialSize") ?? tT({
					size: gw({
						sizes: r("size") ?? r("defaultSize"),
						panels: r("panels"),
						rootEl: SC(i),
						orientation: r("orientation")
					}),
					panels: n.get("panels")
				}));
			},
			syncSize(e) {
				let { context: t, scope: n, prop: r, refs: i } = e, a = SC(n);
				if (!a) return;
				let o = r("orientation"), s = pw(a, o);
				if (s <= 0) return;
				let c = _w(r("panels"), a, r("orientation"));
				t.set("panels", c);
				let l = r("size") ?? r("defaultSize"), u = `${Sw(r("panels"))}:${JSON.stringify(r("size") ?? [])}:${JSON.stringify(r("defaultSize") ?? [])}`, d = i.get("prevGroupSize"), f = t.get("size"), p = gw({
					sizes: l,
					panels: r("panels"),
					rootEl: a,
					orientation: o
				}), m = tT({
					size: d != null && d !== s && f.length === c.length ? Tw({
						panels: c,
						prevLayout: f,
						prevGroupSize: d,
						nextGroupSize: s
					}) : p,
					panels: c
				});
				i.get("prevInitialLayout") !== u && (i.set("initialSize", m), i.set("prevInitialLayout", u));
				let h = t.get("size");
				Ct(h, m) || (i.set("suppressOnResize", r("size") != null || h.length === 0), t.set("size", m), i.set("suppressOnResize", !1)), i.set("prevGroupSize", s);
			},
			setDraggingState({ context: e, event: t, prop: n, scope: r }) {
				let i = n("orientation"), a = e.get("size"), o = t.id, s = ew(r, o);
				if (!s || !SC(r)) return;
				let c = CC(r, o);
				Tn(c, () => `Drag handle element not found for id "${o}"`);
				let l = i === "horizontal" ? t.point.x : t.point.y;
				e.set("dragState", {
					resizeTriggerId: t.id,
					resolvedResizeTriggerId: s,
					resizeTriggerRect: c.getBoundingClientRect(),
					initialCursorPosition: l,
					initialSize: a
				});
			},
			clearDraggingState({ context: e }) {
				e.set("dragState", null);
			},
			setKeyboardState({ context: e, event: t, scope: n }) {
				let r = t.id ?? e.get("dragState")?.resizeTriggerId;
				r != null && e.set("keyboardState", {
					resizeTriggerId: r,
					resolvedResizeTriggerId: ew(n, r)
				});
			},
			clearKeyboardState({ context: e }) {
				e.set("keyboardState", null);
			},
			collapsePanel(e) {
				let { context: t, event: n, refs: r } = e, i = t.get("size"), a = t.get("panels"), o = a.find((e) => e.id === n.id);
				if (Tn(o, () => `Panel data not found for id "${n.id}"`), o.collapsible) {
					let { collapsedSize: t = 0, panelSize: n, pivotIndices: s } = xw(a, o, i);
					if (Tn(n != null, () => `Panel size not found for panel "${o.id}"`), !lw(n, t)) {
						r.get("panelSizeBeforeCollapse").set(o.id, n);
						let c = eT({
							delta: yw(a, o) === a.length - 1 ? n - t : t - n,
							initialSize: i,
							panels: a,
							pivotIndices: s,
							prevSize: i,
							trigger: "imperative-api"
						});
						Ct(i, c) || rT(e, c);
					}
				}
			},
			expandPanel(e) {
				let { context: t, event: n, refs: r } = e, i = t.get("panels"), a = t.get("size"), o = i.find((e) => e.id === n.id);
				if (Tn(o, () => `Panel data not found for id "${n.id}"`), o.collapsible) {
					let { collapsedSize: t = 0, panelSize: s = 0, minSize: c = 0, pivotIndices: l } = xw(i, o, a), u = n.minSize ?? c;
					if (lw(s, t)) {
						let t = r.get("panelSizeBeforeCollapse").get(o.id), n = t != null && t >= u ? t : u, c = eT({
							delta: yw(i, o) === i.length - 1 ? s - n : n - s,
							initialSize: a,
							panels: i,
							pivotIndices: l,
							prevSize: a,
							trigger: "imperative-api"
						});
						Ct(a, c) || rT(e, c);
					}
				}
			},
			resizePanel(e) {
				let { context: t, event: n } = e, r = t.get("size"), i = t.get("panels"), a = vw(i, n.id), o = n.size, { panelSize: s, pivotIndices: c } = xw(i, a, r);
				Tn(s != null, () => `Panel size not found for panel "${a.id}"`);
				let l = eT({
					delta: yw(i, a) === i.length - 1 ? s - o : o - s,
					initialSize: r,
					panels: i,
					pivotIndices: c,
					prevSize: r,
					trigger: "imperative-api"
				});
				Ct(r, l) || rT(e, l);
			},
			setPointerValue(e) {
				let { context: t, event: n, prop: r, scope: i } = e, a = t.get("dragState");
				if (!a) return;
				let { resolvedResizeTriggerId: o, initialSize: s, initialCursorPosition: c } = a, l = t.get("panels"), u = SC(i);
				Tn(u, () => "Panel group element not found");
				let d = o.split(":").map((e) => l.findIndex((t) => t.id === e)), f = r("orientation") === "horizontal", p = f ? n.point.x : n.point.y, m = u.getBoundingClientRect(), h = f ? m.width : m.height, g = (p - c) / h * 100, _ = t.get("size"), v = eT({
					delta: g,
					initialSize: s ?? _,
					panels: l,
					pivotIndices: d,
					prevSize: _,
					trigger: "mouse-or-touch"
				});
				Ct(_, v) || rT(e, v);
			},
			setKeyboardValue(e) {
				let { context: t, event: n } = e, r = t.get("panels"), i = ew(e.scope, n.id);
				if (!i) return;
				let a = n.delta, o = i.split(":").map((e) => r.findIndex((t) => t.id === e)), s = t.get("size"), c = eT({
					delta: a,
					initialSize: s,
					panels: r,
					pivotIndices: o,
					prevSize: s,
					trigger: "keyboard"
				});
				Ct(s, c) || rT(e, c);
			},
			invokeOnResizeEnd({ context: e, prop: t, refs: n }) {
				queueMicrotask(() => {
					let r = e.get("dragState");
					t("onResizeEnd")?.({
						size: n.get("lastRequestedSize") ?? e.get("size"),
						resizeTriggerId: r?.resizeTriggerId ?? null
					});
				});
			},
			invokeOnResizeStart({ prop: e }) {
				queueMicrotask(() => {
					e("onResizeStart")?.();
				});
			},
			collapseOrExpandPanel(e) {
				let { context: t, refs: n } = e, r = t.get("panels"), i = t.get("size"), [a, o] = (t.get("keyboardState")?.resolvedResizeTriggerId)?.split(":") ?? [], s = r.findIndex((e) => e.id === a);
				if (s === -1) return;
				let c = r[s];
				Tn(c, () => `No panel data found for index ${s}`);
				let l = i[s], { collapsedSize: u = 0, collapsible: d, minSize: f = 0 } = c;
				if (l != null && d) {
					let t = [a, o].map((e) => r.findIndex((t) => t.id === e)), s = eT({
						delta: lw(l, u) ? f - u : u - l,
						initialSize: n.get("initialSize") ?? i,
						panels: r,
						pivotIndices: t,
						prevSize: i,
						trigger: "keyboard"
					});
					Ct(i, s) || rT(e, s);
				}
			},
			setGlobalCursor(e) {
				let { context: t, scope: n, prop: r } = e;
				if (r("registry")) return;
				let i = t.get("dragState");
				if (!i) return;
				let a = t.get("panels"), o = r("orientation") === "horizontal", [s] = i.resolvedResizeTriggerId.split(":"), c = a[a.findIndex((e) => e.id === s)], l = sw(t.get("size"), a, i.resolvedResizeTriggerId);
				iw(n, {
					isAtMin: lw(l.valueNow, l.valueMin) || lw(l.valueNow, c.collapsedSize),
					isAtMax: lw(l.valueNow, l.valueMax)
				}, o, r("nonce"));
			},
			clearGlobalCursor({ scope: e }) {
				aw(e);
			},
			focusNextResizeTrigger({ event: e, scope: t }) {
				let n = nw(t), r = n.findIndex((t) => t.dataset.id === e.id);
				(e.shiftKey ? en(n, r) : ln(n, r))?.focus();
			}
		}
	}
});
function rT(e, t) {
	let { refs: n, prop: r, context: i } = e, a = i.get("panels"), o = r("onCollapse"), s = r("onExpand"), c = r("onResize"), l = r("onResizeStart"), u = r("onResizeEnd"), d = n.get("panelIdToLastNotifiedSizeMap"), f = i.get("dragState"), p = i.get("keyboardState"), m = f === null && p === null;
	if (n.set("lastRequestedSize", t), m && l && queueMicrotask(() => {
		l();
	}), r("size") == null) i.set("size", t);
	else if (c) {
		let e = n.get("panelSizeBeforeCollapse"), i = Object.fromEntries(e.entries()), a = f?.resizeTriggerId ?? null;
		c({
			size: t,
			layout: Sw(r("panels")),
			resizeTriggerId: a,
			expandToSizes: i
		});
	}
	t.forEach((e, t) => {
		let n = a[t];
		Tn(n, () => `Panel data not found for index ${t}`);
		let { collapsedSize: r = 0, collapsible: i, id: c } = n, l = d.get(c);
		(l == null || e !== l) && (d.set(c, e), i && l != null && (o || s) && (lw(l, r) && !lw(e, r) && s?.({
			panelId: c,
			size: e
		}), !lw(l, r) && lw(e, r) && o?.({
			panelId: c,
			size: e
		})));
	}), m && u && queueMicrotask(() => {
		u({
			size: t,
			resizeTriggerId: null
		});
	});
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/use-splitter-context.js
var [iT, aT] = wr({
	name: "SplitterContext",
	hookName: "useSplitterContext",
	providerName: "<SplitterProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/splitter-panel.svelte
oT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sT(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, oT), a = K(() => _r()(r, ["id"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = aT(), d = K(() => Q(u().getPanelProps(B(c)), B(l)));
	return X(e, J({ as: "div" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(sT, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/use-splitter-resize-trigger-props-context.js
var [cT, lT] = wr({
	name: "SplitterResizeTriggerPropsContext",
	hookName: "useSplitterResizeTriggerPropsContext",
	providerName: "<SplitterResizeTriggerPropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/splitter-resize-trigger.svelte
uT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function dT(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, uT), a = K(() => _r()(r, ["disabled", "id"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = aT(), d = K(() => Q(u().getResizeTriggerProps(B(c)), B(l)));
	return cT(() => B(c)), X(e, J({ as: "button" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(dT, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/use-splitter.svelte.js
var fT = (e) => {
	let t = or(), n = gr(), r = K(() => {
		let r = ri(e);
		return pr(r, ["id"]), {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = fr(nT, () => B(r)), a = K(() => (
	// ../../node_modules/.pnpm/@zag-js+splitter@1.43.3/node_modules/@zag-js/splitter/dist/splitter.connect.mjs
	function(e, t) {
		let { state: n, send: r, prop: i, computed: a, context: o, scope: s } = e, c = a("horizontal"), l = n.matches("dragging"), u = i("registry"), d = i("orientation"), f = i("panels"), p = o.get("panels"), m = () => {
			let e = o.get("size");
			return e.length > 0 ? e : gw({
				sizes: i("size") ?? i("defaultSize"),
				panels: f,
				rootEl: null,
				orientation: d
			});
		}, h = (e) => {
			let t = f.findIndex((t) => t.id === e), n = i("size")?.[t], r = i("defaultSize")?.[t], a = o.get("dragState"), s = o.get("size"), l = p[t], u = s[t], d = !!l?.collapsible && u != null && lw(u, l.collapsedSize ?? 0);
			return Cw({
				size: n,
				defaultSize: r,
				dragState: a,
				resolvedSizes: s,
				panels: f,
				panelIndex: t,
				horizontal: c,
				collapsed: d
			});
		}, g = (e) => {
			let [t, n] = e.split(":");
			if (t && n) return e;
			if (t) {
				let n = f.findIndex((e) => e.id === t), r = f[n + 1];
				return r ? `${t}:${r.id}` : e;
			}
			if (n) {
				let t = f.findIndex((e) => e.id === n), r = f[t - 1];
				return r ? `${r.id}:${n}` : e;
			}
			return e;
		}, _ = (e) => {
			let { id: t, disabled: r } = e, i = o.get("dragState")?.resizeTriggerId === t;
			return {
				dragging: i,
				focused: i || n.matches("focused") && o.get("keyboardState")?.resizeTriggerId === t,
				disabled: !!r
			};
		};
		return {
			dragging: l,
			orientation: d,
			getPanels() {
				return f;
			},
			getPanelById(e) {
				return vw(f, e);
			},
			getItems() {
				return f.flatMap((e, t, n) => {
					let r = n[t + 1];
					return e && r ? [{
						type: "panel",
						id: e.id
					}, {
						type: "handle",
						id: `${e.id}:${r.id}`
					}] : [{
						type: "panel",
						id: e.id
					}];
				});
			},
			getSizes() {
				return m();
			},
			setSizes(e) {
				r({
					type: "SIZE.SET",
					size: e
				});
			},
			resetSizes() {
				r({ type: "SIZE.RESET" });
			},
			collapsePanel(e) {
				r({
					type: "PANEL.COLLAPSE",
					id: e
				});
			},
			expandPanel(e, t) {
				r({
					type: "PANEL.EXPAND",
					id: e,
					minSize: t
				});
			},
			resizePanel(e, t) {
				r({
					type: "PANEL.RESIZE",
					id: e,
					size: t
				});
			},
			getPanelSize(e) {
				let t = o.get("panels"), n = m(), r = vw(t, e), { panelSize: i } = xw(t, r, n);
				return Tn(i != null, () => `Panel size not found for panel "${r.id}"`), i;
			},
			isPanelCollapsed(e) {
				let t = o.get("panels"), n = m(), r = vw(t, e), { collapsedSize: i = 0, collapsible: a, panelSize: s } = xw(t, r, n);
				return Tn(s != null, () => `Panel size not found for panel "${r.id}"`), a === !0 && lw(s, i);
			},
			isPanelExpanded(e) {
				let t = o.get("panels"), n = m(), r = vw(t, e), { collapsedSize: i = 0, collapsible: a, panelSize: s } = xw(t, r, n);
				return Tn(s != null, () => `Panel size not found for panel "${r.id}"`), !a || cw(s, i) > 0;
			},
			getLayout() {
				return Sw(i("panels"));
			},
			getRootProps() {
				return t.element({
					..._C.root.attrs,
					"data-orientation": d,
					"data-dragging": Z(l),
					id: vC(s),
					dir: i("dir"),
					style: {
						display: "flex",
						flexDirection: c ? "row" : "column",
						height: "100%",
						width: "100%",
						overflow: "hidden"
					}
				});
			},
			getPanelProps(e) {
				let { id: n } = e;
				return t.element({
					..._C.panel.attrs,
					"data-orientation": d,
					"data-dragging": Z(l),
					dir: i("dir"),
					"data-id": n,
					"data-index": bw(i("panels"), n),
					id: bC(s, n),
					"data-ownedby": vC(s),
					style: h(n)
				});
			},
			getResizeTriggerState: _,
			getResizeTriggerIndicator(e) {
				let n = _(e);
				return t.element({
					..._C.resizeTriggerIndicator.attrs,
					"data-orientation": d,
					"data-focus": Z(n.focused),
					"data-dragging": Z(n.dragging),
					"data-disabled": Z(n.disabled),
					"data-ownedby": vC(s)
				});
			},
			getResizeTriggerProps(e) {
				let { id: n } = e, a = _(e), o = g(n), l = sw(m(), p, o);
				return t.element({
					..._C.resizeTrigger.attrs,
					dir: i("dir"),
					id: yC(s, n),
					role: "separator",
					"data-id": n,
					"data-ownedby": vC(s),
					tabIndex: a.disabled ? void 0 : 0,
					"aria-valuenow": l.valueNow,
					"aria-valuemin": l.valueMin,
					"aria-valuemax": l.valueMax,
					"data-orientation": d,
					"aria-orientation": d,
					"aria-controls": l.beforeId && l.afterId ? `${bC(s, l.beforeId)} ${bC(s, l.afterId)}` : void 0,
					"data-focus": Z(a.focused),
					"data-dragging": Z(a.dragging),
					"data-disabled": Z(a.disabled),
					style: {
						touchAction: "none",
						userSelect: "none",
						WebkitUserSelect: "none",
						flex: "0 0 auto",
						pointerEvents: a.disabled || a.dragging && !a.focused ? "none" : void 0,
						cursor: a.disabled || u ? void 0 : c ? "col-resize" : "row-resize",
						[c ? "minHeight" : "minWidth"]: "0"
					},
					onPointerDown(e) {
						if (!hn(e)) return;
						if (a.disabled) {
							e.preventDefault();
							return;
						}
						if (e.currentTarget.focus({
							preventScroll: !0,
							focusVisible: !1
						}), u) return;
						let t = ni(e);
						r({
							type: "POINTER_DOWN",
							id: n,
							point: t
						}), e.currentTarget.setPointerCapture(e.pointerId), e.preventDefault(), e.stopPropagation();
					},
					onPointerUp(e) {
						a.disabled || e.currentTarget.hasPointerCapture(e.pointerId) && e.currentTarget.releasePointerCapture(e.pointerId);
					},
					onPointerOver() {
						a.disabled || u || r({
							type: "POINTER_OVER",
							id: n
						});
					},
					onPointerLeave() {
						a.disabled || u || r({
							type: "POINTER_LEAVE",
							id: n
						});
					},
					onBlur() {
						a.disabled || r({ type: "BLUR" });
					},
					onFocus() {
						a.disabled || r({
							type: "FOCUS",
							id: n
						});
					},
					onKeyDown(e) {
						if (e.defaultPrevented || a.disabled) return;
						let t = i("keyboardResizeBy"), o = 0;
						o = e.shiftKey ? 10 : t ?? 1;
						let s = {
							Enter() {
								r({
									type: "ENTER",
									id: n
								});
							},
							ArrowUp() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: c ? 0 : -o
								});
							},
							ArrowDown() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: c ? 0 : o
								});
							},
							ArrowLeft() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: c ? -o : 0
								});
							},
							ArrowRight() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: c ? o : 0
								});
							},
							Home() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: -100
								});
							},
							End() {
								r({
									type: "KEYBOARD_MOVE",
									id: n,
									delta: 100
								});
							},
							F6() {
								r({
									type: "FOCUS.CYCLE",
									id: n,
									shiftKey: e.shiftKey
								});
							}
						}[bn(e, {
							dir: i("dir"),
							orientation: d
						})];
						s && (s(e), e.preventDefault());
					}
				});
			}
		};
	})(i, En));
	return () => B(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/splitter-root.svelte
pT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"size"
]);
function mT(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "size", 15), s = W(t, pT), c = K(() => (
	// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/splitter/splitter-split-props.svelte.js
	function(e) {
		return _r()(e, [
			"defaultSize",
			"id",
			"ids",
			"keyboardResizeBy",
			"nonce",
			"onCollapse",
			"onExpand",
			"onResize",
			"onResizeEnd",
			"onResizeStart",
			"orientation",
			"panels",
			"registry",
			"size"
		]);
	})(s)), l = K(() => o(B(c), 2)), u = K(() => B(l)[0]), d = K(() => B(l)[1]), f = K(() => ({
		...B(u),
		id: B(u).id ?? n,
		size: a(),
		onResize: (e) => {
			B(u).onResize?.(e), a(e.size);
		}
	})), p = fT(() => B(f)), m = K(() => Q(p().getRootProps(), B(d)));
	return iT(p), X(e, J({ as: "div" }, () => B(m), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get size() {
			return a();
		},
		set size(e) {
			a(e), i();
		}
	});
}
r(mT, {
	ref: {},
	size: {}
}, [], [], { mode: "open" });
// src/kit/Splitter.svelte
var hT = Symbol("af-splitter size set"), gT = n("<!> <!> <!>", 1), _T = n("<!> <!>", 1), vT = {
	hash: "svelte-125g2ht",
	code: ":host {display:flex;min-height:0;}[data-scope='splitter'][data-part='root'] {flex:1 1 auto;min-width:0;min-height:0;}[data-scope='splitter'][data-part='panel'] {min-width:0;min-height:0;overflow:hidden;}[data-scope='splitter'][data-part='resize-trigger'] {box-sizing:border-box;width:4px;margin:0;padding:0;border:0;border-radius:0;outline:none;appearance:none;background-color:var(--k-line);transition:background-color 150ms cubic-bezier(0.4, 0, 0.2, 1);}[data-scope='splitter'][data-part='resize-trigger'][data-orientation='vertical'] {width:auto;height:4px;}[data-scope='splitter'][data-part='resize-trigger'][data-dragging] {background-color:color-mix(in oklab, var(--k-primary) 40%, transparent);}\n  @media (hover: hover) {[data-scope='splitter'][data-part='resize-trigger']:hover {background-color:color-mix(in oklab, var(--k-primary) 40%, transparent);} }[data-scope='splitter'][data-part='resize-trigger']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[data-scope='splitter'][data-part='resize-trigger']:focus-visible, [data-scope='splitter'][data-part='resize-trigger'][data-dragging] {position:relative;z-index:1;}\n  @media (prefers-reduced-motion: reduce) {[data-scope='splitter'][data-part='resize-trigger'] {transition:none;} }\n  @media (forced-colors: active) {[data-scope='splitter'][data-part='resize-trigger'] {forced-color-adjust:none;background-color:CanvasText;}[data-scope='splitter'][data-part='resize-trigger'][data-dragging] {background-color:Highlight;}\n    @media (hover: hover) {[data-scope='splitter'][data-part='resize-trigger']:hover {background-color:Highlight;} }[data-scope='splitter'][data-part='resize-trigger']:focus-visible {outline:2px solid CanvasText;outline-offset:2px;}\n  }"
};
function yT(e, t) {
	I(t, !0), l(e, vT);
	let n = O(t, "size", 7, 50), r = O(t, "min", 7, 20), a = O(t, "max", 7, 80), o = O(t, "orientation", 7, "horizontal"), s = O(t, "label", 7, null), c = O(t, "locale", 7, null), u = O(t, "strings", 7, null), d = t.$$host, f = _e(d), p = K(() => sr(c(), u() ?? void 0)), m = (e, t) => {
		let n = typeof e == "string" && e.trim() !== "" ? Number(e) : e;
		return typeof n == "number" && Number.isFinite(n) ? n : t;
	}, h = K(() => Math.min(100, Math.max(0, m(r(), 20)))), _ = K(() => Math.min(100, Math.max(B(h), m(a(), 80)))), v = K(() => m(n(), 50)), y = (e) => Math.min(B(_), Math.max(B(h), e)), x = K(() => o() === "vertical"), S = K(() => [{
		id: "start",
		minSize: B(h),
		maxSize: B(_)
	}, { id: "end" }]), C = q(ee([50, 50])), w = 50, E = q(0);
	function k(e) {
		Y(C, [e, 100 - e], !0), w = e;
	}
	d[hT] = () => {
		Y(E, ne(() => B(E)) + 1);
	}, re(() => {
		let e = B(v);
		B(E), ne(() => k(y(e)));
	}), re(() => {
		B(h), B(_), ne(() => k(y(B(C)[0])));
	});
	function te() {
		let e = B(C)[0];
		Math.abs(e - w) < 1e-9 || (w = e, he(d, "size-change", { size: Math.round(e * 100) / 100 }));
	}
	var A = {
		get size() {
			return n();
		},
		set size(e = 50) {
			n(e), i();
		},
		get min() {
			return r();
		},
		set min(e = 20) {
			r(e), i();
		},
		get max() {
			return a();
		},
		set max(e = 80) {
			a(e), i();
		},
		get orientation() {
			return o();
		},
		set orientation(e = "horizontal") {
			o(e), i();
		},
		get label() {
			return s();
		},
		set label(e = null) {
			s(e), i();
		},
		get locale() {
			return c();
		},
		set locale(e = null) {
			c(e), i();
		},
		get strings() {
			return u();
		},
		set strings(e = null) {
			u(e), i();
		}
	}, j = _T(), M = R(j);
	vr(M, {});
	var ie = N(M, 2);
	return Sr(ie, {
		value: () => d.shadowRoot,
		children: (e, n) => {
			Tm(e, {
				get dir() {
					return f;
				},
				children: (e, n) => {
					var r = D(), i = R(r), a = () => B(C), o = (e) => {
						e && Y(C, e, !0);
					};
					{
						let e = K(() => B(x) ? "vertical" : "horizontal");
						b(i, () => mT, (n, r) => {
							r(n, {
								get orientation() {
									return B(e);
								},
								get panels() {
									return B(S);
								},
								keyboardResizeBy: 5,
								get size() {
									return a();
								},
								set size(e) {
									o(e);
								},
								onResizeEnd: te,
								children: (e, n) => {
									var r = gT(), i = R(r);
									b(i, () => sT, (e, n) => {
										n(e, {
											id: "start",
											part: "start",
											children: (e, n) => {
												var r = D(), i = R(r);
												fe(i, t, "start", {}, null), T(e, r);
											},
											$$slots: { default: !0 }
										});
									});
									var a = N(i, 2);
									{
										let e = K(() => s() || B(p).resizeHandle);
										b(a, () => dT, (t, n) => {
											n(t, {
												id: "start:end",
												part: "handle",
												class: "af-kit",
												type: "button",
												get "aria-label"() {
													return B(e);
												}
											});
										});
									}
									var o = N(a, 2);
									b(o, () => sT, (e, n) => {
										n(e, {
											id: "end",
											part: "end",
											children: (e, n) => {
												var r = D(), i = R(r);
												fe(i, t, "end", {}, null), T(e, r);
											},
											$$slots: { default: !0 }
										});
									}), T(e, r);
								},
								$$slots: { default: !0 }
							});
						});
					}
					T(e, r);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, j), g(A);
}
r(yT, {
	size: {
		attribute: "size",
		type: "Number"
	},
	min: {
		attribute: "min",
		type: "Number"
	},
	max: {
		attribute: "max",
		type: "Number"
	},
	orientation: {
		attribute: "orientation",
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
	strings: { type: "Object" }
}, ["start", "end"], [], { mode: "open" }, (e) => class extends e {
	get size() {
		return super.size;
	}
	set size(e) {
		super.size = e, this[hT]?.();
	}
	attributeChangedCallback(e, t, n) {
		super.attributeChangedCallback(e, t, n), e === "size" && this[hT]?.();
	}
});
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/use-tabs-context.js
var [bT, xT] = wr({
	name: "TabsContext",
	hookName: "useTabsContext",
	providerName: "<TabsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/tabs-content.svelte
ST = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function CT(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ST), a = K(() => _r()(r, ["value"])), c = K(() => o(B(a), 2)), l = K(() => B(c)[0]), u = K(() => B(c)[1]), d = xT(), f = pa(), p = K(() => ({
		...f(),
		present: d().value === B(l).value,
		immediate: !0
	})), m = _a(() => B(p)), h = K(() => Q(d().getContentProps(B(l)), B(u)));
	ya(m);
	function _(e) {
		m().setNode(e);
	}
	var v = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, y = D(), b = R(y), x = (e) => {
		X(e, J({ as: "div" }, () => B(h), {
			[s()]: _,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, S = K(() => !m().unmounted);
	return w(b, (e) => {
		B(S) && e(x);
	}), T(e, y), g(v);
}
r(CT, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/tabs-list.svelte
var wT = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function TT(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, wT), a = xT(), o = K(() => Q(a().getListProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(TT, { ref: {} }, [], [], { mode: "open" });
var ET = xn("tabs").parts("root", "list", "trigger", "content", "indicator").build(), 
// ../../node_modules/.pnpm/@zag-js+tabs@1.43.3/node_modules/@zag-js/tabs/dist/tabs.dom.mjs
eE = (e) => e.ids?.root ?? `tabs:${e.id}`, tE = (e) => e.ids?.list ?? `tabs:${e.id}:list`, nE = (e, t) => e.ids?.content?.(t) ?? `tabs:${e.id}:content-${t}`, rE = (e, t) => e.ids?.trigger?.(t) ?? `tabs:${e.id}:trigger-${t}`, iE = (e) => e.ids?.indicator ?? `tabs:${e.id}:indicator`, aE = (e) => e.getById(tE(e)), oE = (e, t) => t == null ? null : e.getById(rE(e, t)), sE = (e) => e.getById(iE(e)), cE = (e) => {
	let t = `[role=tab]${ei(tE(e))}:not([disabled])`;
	return oo(aE(e), t);
}, lE = (e) => ({
	x: e?.offsetLeft ?? 0,
	y: e?.offsetTop ?? 0,
	width: e?.offsetWidth ?? 0,
	height: e?.offsetHeight ?? 0
}), uE = (e) => e == null || e.width === 0 && e.height === 0 && e.x === 0 && e.y === 0, 
// ../../node_modules/.pnpm/@zag-js+tabs@1.43.3/node_modules/@zag-js/tabs/dist/tabs.machine.mjs
{ createMachine: dE } = ot(), fE = dE({
	props({ props: e }) {
		return {
			dir: "ltr",
			orientation: "horizontal",
			activationMode: "automatic",
			loopFocus: !0,
			composite: !0,
			navigate(e) {
				xc(e.node);
			},
			defaultValue: null,
			...e
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t }) {
		return {
			value: t(() => ({
				defaultValue: e("defaultValue"),
				value: e("value"),
				onChange(t) {
					e("onValueChange")?.({ value: t });
				}
			})),
			focusedValue: t(() => ({
				defaultValue: e("value") || e("defaultValue"),
				sync: !0,
				onChange(t) {
					e("onFocusChange")?.({ focusedValue: t });
				}
			})),
			ssr: t(() => ({ defaultValue: !0 })),
			indicatorRect: t(() => ({ defaultValue: null })),
			animateIndicator: t(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return {
			indicatorCleanup: null,
			prevValue: null
		};
	},
	watch({ context: e, prop: t, track: n, action: r }) {
		n([() => e.get("value")], () => {
			r([
				"syncIndicatorAnimation",
				"syncIndicatorRect",
				"syncTabIndex",
				"navigateIfNeeded"
			]);
		}), n([() => t("dir"), () => t("orientation")], () => {
			r(["syncIndicatorRect"]);
		});
	},
	on: {
		SET_VALUE: { actions: ["setValue"] },
		CLEAR_VALUE: { actions: ["clearValue"] },
		SET_INDICATOR_RECT: { actions: ["setIndicatorRect"] },
		SYNC_TAB_INDEX: { actions: ["syncTabIndex"] },
		INDICATOR_TRANSITION_END: { actions: ["clearIndicatorAnimation"] }
	},
	entry: [
		"syncPrevValue",
		"syncIndicatorRect",
		"syncTabIndex",
		"syncSsr"
	],
	exit: ["cleanupObserver"],
	states: {
		idle: { on: {
			TAB_FOCUS: {
				target: "focused",
				actions: ["setFocusedValue"]
			},
			TAB_CLICK: {
				target: "focused",
				actions: ["setFocusedValue", "setValue"]
			}
		} },
		focused: { on: {
			TAB_CLICK: { actions: ["setFocusedValue", "setValue"] },
			ARROW_PREV: [{
				guard: "selectOnFocus",
				actions: ["focusPrevTab", "selectFocusedTab"]
			}, { actions: ["focusPrevTab"] }],
			ARROW_NEXT: [{
				guard: "selectOnFocus",
				actions: ["focusNextTab", "selectFocusedTab"]
			}, { actions: ["focusNextTab"] }],
			HOME: [{
				guard: "selectOnFocus",
				actions: ["focusFirstTab", "selectFocusedTab"]
			}, { actions: ["focusFirstTab"] }],
			END: [{
				guard: "selectOnFocus",
				actions: ["focusLastTab", "selectFocusedTab"]
			}, { actions: ["focusLastTab"] }],
			TAB_FOCUS: { actions: ["setFocusedValue"] },
			TAB_BLUR: {
				target: "idle",
				actions: ["clearFocusedValue"]
			}
		} }
	},
	implementations: {
		guards: { selectOnFocus: ({ prop: e }) => e("activationMode") === "automatic" },
		actions: {
			selectFocusedTab({ context: e, prop: t }) {
				ar(() => {
					let n = e.get("focusedValue");
					if (!n) return;
					let r = t("deselectable") && e.get("value") === n ? null : n;
					e.set("value", r);
				});
			},
			setFocusedValue({ context: e, event: t, flush: n }) {
				t.value != null && n(() => {
					e.set("focusedValue", t.value);
				});
			},
			clearFocusedValue({ context: e }) {
				e.set("focusedValue", null);
			},
			setValue({ context: e, event: t, prop: n }) {
				let r = n("deselectable") && e.get("value") === e.get("focusedValue");
				e.set("value", r ? null : t.value);
			},
			clearValue({ context: e }) {
				e.set("value", null);
			},
			focusFirstTab({ scope: e }) {
				ar(() => {
					((e) => lr(cE(e)))(e)?.focus();
				});
			},
			focusLastTab({ scope: e }) {
				ar(() => {
					((e) => an(cE(e)))(e)?.focus();
				});
			},
			focusNextTab({ context: e, prop: t, scope: n, event: r }) {
				let i = r.value ?? e.get("focusedValue");
				if (!i) return;
				let a = ((e, t) => io(cE(e), rE(e, t.value), t.loopFocus))(n, {
					value: i,
					loopFocus: t("loopFocus")
				});
				ar(() => {
					t("composite") ? a?.focus() : a?.dataset.value != null && e.set("focusedValue", a.dataset.value);
				});
			},
			focusPrevTab({ context: e, prop: t, scope: n, event: r }) {
				let i = r.value ?? e.get("focusedValue");
				if (!i) return;
				let a = ((e, t) => Ta(cE(e), rE(e, t.value), t.loopFocus))(n, {
					value: i,
					loopFocus: t("loopFocus")
				});
				ar(() => {
					t("composite") ? a?.focus() : a?.dataset.value != null && e.set("focusedValue", a.dataset.value);
				});
			},
			syncTabIndex({ context: e, scope: t }) {
				ar(() => {
					let n = e.get("value");
					if (!n) return;
					let r = ((e, t) => e.getById(nE(e, t)))(t, n);
					r && (la(r).length > 0 ? r.removeAttribute("tabindex") : r.setAttribute("tabindex", "0"));
				});
			},
			cleanupObserver({ refs: e }) {
				let t = e.get("indicatorCleanup");
				t && t();
			},
			setIndicatorRect({ context: e, event: t, scope: n }) {
				let r = t.id ?? e.get("value");
				sE(n) && r && oE(n, r) && e.set("indicatorRect", lE(ro(cE(n), rE(n, r))));
			},
			syncSsr({ context: e }) {
				e.set("ssr", !1);
			},
			syncPrevValue({ context: e, refs: t }) {
				t.set("prevValue", e.get("value"));
			},
			syncIndicatorAnimation({ context: e, refs: t }) {
				let n = t.get("prevValue"), r = e.get("value"), i = n != null && r != null && n !== r;
				e.set("animateIndicator", i), t.set("prevValue", r);
			},
			clearIndicatorAnimation({ context: e }) {
				e.set("animateIndicator", !1);
			},
			syncIndicatorRect({ context: e, refs: t, scope: n }) {
				let r = t.get("indicatorCleanup");
				if (r && r(), !sE(n)) return;
				let i = () => {
					let t = oE(n, e.get("value"));
					if (!t) return;
					let r = lE(t);
					e.set("indicatorRect", (e) => Ct(e, r) ? e : r);
				};
				i();
				let a = cE(n), o = aE(n), s = pt(...a.map((e) => Cc.observe(e, i)), ...o ? [Cc.observe(o, i)] : []);
				t.set("indicatorCleanup", s);
			},
			navigateIfNeeded({ context: e, prop: t, scope: n }) {
				let r = e.get("value");
				if (!r) return;
				let i = oE(n, r);
				_n(i) && t("navigate")?.({
					value: r,
					node: i,
					href: i.href
				});
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/use-tabs.svelte.js
pE = (e) => {
	let t = or(), n = gr(), r = K(() => ({
		...ri(e),
		dir: n().dir,
		getRootNode: t().getRootNode
	})), i = fr(fE, () => B(r)), a = K(() => (
	// ../../node_modules/.pnpm/@zag-js+tabs@1.43.3/node_modules/@zag-js/tabs/dist/tabs.connect.mjs
	function(e, t) {
		let { state: n, send: r, context: i, prop: a, scope: o } = e, s = a("translations"), c = n.matches("focused"), l = a("orientation") === "vertical", u = a("orientation") === "horizontal", d = a("composite");
		function f(e) {
			return {
				selected: i.get("value") === e.value,
				focused: i.get("focusedValue") === e.value,
				disabled: !!e.disabled
			};
		}
		return {
			value: i.get("value"),
			focusedValue: i.get("focusedValue"),
			setValue(e) {
				r({
					type: "SET_VALUE",
					value: e
				});
			},
			clearValue() {
				r({ type: "CLEAR_VALUE" });
			},
			setIndicatorRect(e) {
				let t = rE(o, e);
				r({
					type: "SET_INDICATOR_RECT",
					id: t
				});
			},
			syncTabIndex() {
				r({ type: "SYNC_TAB_INDEX" });
			},
			selectNext(e) {
				r({
					type: "TAB_FOCUS",
					value: e,
					src: "selectNext"
				}), r({
					type: "ARROW_NEXT",
					src: "selectNext"
				});
			},
			selectPrev(e) {
				r({
					type: "TAB_FOCUS",
					value: e,
					src: "selectPrev"
				}), r({
					type: "ARROW_PREV",
					src: "selectPrev"
				});
			},
			focus() {
				let e = i.get("value");
				e && oE(o, e)?.focus();
			},
			getRootProps() {
				return t.element({
					...ET.root.attrs,
					id: eE(o),
					"data-orientation": a("orientation"),
					"data-focus": Z(c),
					dir: a("dir")
				});
			},
			getListProps() {
				return t.element({
					...ET.list.attrs,
					id: tE(o),
					role: "tablist",
					dir: a("dir"),
					"data-focus": Z(c),
					"aria-orientation": a("orientation"),
					"data-orientation": a("orientation"),
					"aria-label": s?.listLabel,
					onKeyDown(e) {
						if (e.defaultPrevented || pn(e) || !Et(e.currentTarget, Cn(e))) return;
						let t = {
							ArrowDown() {
								u || r({
									type: "ARROW_NEXT",
									key: "ArrowDown"
								});
							},
							ArrowUp() {
								u || r({
									type: "ARROW_PREV",
									key: "ArrowUp"
								});
							},
							ArrowLeft() {
								l || r({
									type: "ARROW_PREV",
									key: "ArrowLeft"
								});
							},
							ArrowRight() {
								l || r({
									type: "ARROW_NEXT",
									key: "ArrowRight"
								});
							},
							Home() {
								r({ type: "HOME" });
							},
							End() {
								r({ type: "END" });
							}
						}[bn(e, {
							dir: a("dir"),
							orientation: a("orientation")
						})];
						t && (e.preventDefault(), t(e));
					}
				});
			},
			getTriggerState: f,
			getTriggerProps(e) {
				let { value: n, disabled: s } = e, c = f(e);
				return t.button({
					...ET.trigger.attrs,
					role: "tab",
					type: "button",
					disabled: s,
					dir: a("dir"),
					"data-orientation": a("orientation"),
					"data-disabled": Z(s),
					"aria-disabled": s,
					"data-value": n,
					"aria-selected": c.selected,
					"data-selected": Z(c.selected),
					"data-focus": Z(c.focused),
					"aria-controls": c.selected ? nE(o, n) : void 0,
					"data-ownedby": tE(o),
					"data-ssr": Z(i.get("ssr")),
					id: rE(o, n),
					tabIndex: c.selected && d ? 0 : -1,
					onFocus() {
						r({
							type: "TAB_FOCUS",
							value: n
						});
					},
					onBlur(e) {
						e.relatedTarget?.getAttribute("role") !== "tab" && r({ type: "TAB_BLUR" });
					},
					onClick(e) {
						e.defaultPrevented || bt(e) || s || (cn() && e.currentTarget.focus(), r({
							type: "TAB_CLICK",
							value: n
						}));
					}
				});
			},
			getContentProps(e) {
				let { value: n } = e, r = i.get("value") === n;
				return t.element({
					...ET.content.attrs,
					dir: a("dir"),
					id: nE(o, n),
					tabIndex: d ? 0 : -1,
					"aria-labelledby": rE(o, n),
					role: "tabpanel",
					"data-ownedby": tE(o),
					"data-selected": Z(r),
					"data-orientation": a("orientation"),
					hidden: !r
				});
			},
			getIndicatorProps() {
				let e = i.get("indicatorRect"), n = i.get("animateIndicator");
				return t.element({
					id: iE(o),
					...ET.indicator.attrs,
					dir: a("dir"),
					"data-orientation": a("orientation"),
					hidden: uE(e),
					onTransitionEnd(e) {
						Cn(e) === e.currentTarget && r({ type: "INDICATOR_TRANSITION_END" });
					},
					style: {
						"--transition-property": "left, right, top, bottom, width, height",
						"--left": di(e?.x),
						"--top": di(e?.y),
						"--width": di(e?.width),
						"--height": di(e?.height),
						position: "absolute",
						willChange: n ? "var(--transition-property)" : "auto",
						transitionProperty: n ? "var(--transition-property)" : "none",
						transitionDuration: n ? "var(--transition-duration, 150ms)" : "0ms",
						transitionTimingFunction: "var(--transition-timing-function)",
						[u ? "left" : "top"]: u ? "var(--left)" : "var(--top)"
					}
				});
			}
		};
	})(i, En));
	return () => B(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/tabs-root.svelte
mE = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"value"
]);
function hE(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "value", 15), s = W(t, mE), c = K(() => fa(s)), l = K(() => o(B(c), 2)), u = K(() => B(l)[0]), d = K(() => B(l)[1]), f = K(() => {
		let e = {
			...B(d),
			value: a()
		};
		return _r()(e, [
			"value",
			"onValueChange",
			"onFocusChange",
			"orientation",
			"activationMode",
			"id",
			"ids",
			"loopFocus",
			"translations",
			"defaultValue",
			"composite",
			"deselectable",
			"navigate"
		]);
	}), p = K(() => o(B(f), 2)), m = K(() => B(p)[0]), h = K(() => B(p)[1]), _ = K(() => ({
		...B(m),
		id: B(m).id ?? n,
		value: a(),
		onValueChange(e) {
			B(m).onValueChange?.(e), a() !== void 0 && a(e.value);
		}
	})), v = pE(() => B(_)), y = K(() => Q(v().getRootProps(), B(h)));
	return bT(v), Sa(() => B(u)), X(e, J({ as: "div" }, () => B(y), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get value() {
			return a();
		},
		set value(e) {
			a(e), i();
		}
	});
}
r(hE, {
	ref: {},
	value: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tabs/tabs-trigger.svelte
var gE = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function _E(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, gE), a = K(() => _r()(r, ["value", "disabled"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = xT(), d = K(() => Q(u().getTriggerProps(B(c)), B(l)));
	return X(e, J({ as: "button" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(_E, { ref: {} }, [], [], { mode: "open" });
// src/kit/Tabs.svelte
var vE = n("<af-tooltip><!></af-tooltip>", 2), yE = n("<!> <!>", 1), bE = {
	hash: "svelte-j0chmq",
	code: ":host {display:block;}[data-scope='tabs'][data-part='root'] {display:flex;flex-direction:column;gap:8px;}[data-scope='tabs'][data-part='content'] {flex:1;outline:none;}[data-scope='tabs'][data-part='list'] {border:0 solid var(--k-line);}.af-tabs > af-tooltip {display:flex;flex:1 1 0%;align-self:stretch;}.af-tabs > af-tooltip::part(anchor) {display:flex;flex:1 1 0%;align-items:center;}.af-tabs.segmented > af-tooltip {flex:0 1 auto;}.af-tabs [role='tab'][aria-disabled='true']:disabled {cursor:default;}"
};
function xE(e, t) {
	I(t, !0), l(e, bE);
	let n = O(t, "items", 23, () => []), r = O(t, "value", 7, null), o = O(t, "label", 7, null), s = O(t, "variant", 7, "pill"), c = t.$$host, u = _e(c), f = K(() => s() === "line" || s() === "segmented" ? s() : "pill"), m = K(() => {
		let e = (n() ?? []).filter((e) => !e.disabled);
		return e.some((e) => e.value === r()) ? null : e[0]?.value ?? null;
	}), h = (e) => B(m) === null ? void 0 : e.value === B(m) ? 0 : -1, _ = (e) => e ? { "aria-description": e } : {};
	var v = {
		get items() {
			return n();
		},
		set items(e = []) {
			n(e), i();
		},
		get value() {
			return r();
		},
		set value(e = null) {
			r(e), i();
		},
		get label() {
			return o();
		},
		set label(e = null) {
			o(e), i();
		},
		get variant() {
			return s();
		},
		set variant(e = "pill") {
			s(e), i();
		}
	}, y = yE(), x = R(y);
	vr(x, {});
	var S = N(x, 2);
	return Sr(S, {
		value: () => c.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return u;
				},
				children: (e, t) => {
					var i = D(), s = R(i);
					b(s, () => hE, (e, t) => {
						t(e, {
							get value() {
								return r() ?? null;
							},
							set value(e) {},
							activationMode: "automatic",
							loopFocus: !0,
							onValueChange: (e) => {
								e.value != null && he(c, "tab-change", { value: e.value });
							},
							children: (e, t) => {
								var r = yE(), i = R(r);
								{
									let e = K(() => o() || void 0);
									b(i, () => TT, (t, r) => {
										r(t, {
											part: "list",
											get class() {
												return `af-kit af-tabs ${B(f) ?? ""}`;
											},
											get "aria-label"() {
												return B(e);
											},
											children: (e, t) => {
												var r = D(), i = R(r);
												C(i, 17, () => n() ?? [], (e) => e.value, (e, t) => {
													var n = D(), r = R(n), i = (e) => {
														var n = vE();
														U(() => a(n, "text", B(t).reason));
														var r = V(n);
														{
															let e = K(() => h(B(t))), n = K(() => _(B(t).reason));
															b(r, () => _E, (r, i) => {
																i(r, J({
																	get value() {
																		return B(t).value;
																	},
																	disabled: !0,
																	part: "tab",
																	get tabindex() {
																		return B(e);
																	}
																}, () => B(n), {
																	children: (e, n) => {
																		ae();
																		var r = ue();
																		U(() => E(r, B(t).label)), T(e, r);
																	},
																	$$slots: { default: !0 }
																}));
															});
														}
														p(n), T(e, n);
													}, o = (e) => {
														var n = D(), r = R(n);
														{
															let e = K(() => !!B(t).disabled), n = K(() => h(B(t)));
															b(r, () => _E, (r, i) => {
																i(r, {
																	get value() {
																		return B(t).value;
																	},
																	get disabled() {
																		return B(e);
																	},
																	part: "tab",
																	get tabindex() {
																		return B(n);
																	},
																	children: (e, n) => {
																		ae();
																		var r = ue();
																		U(() => E(r, B(t).label)), T(e, r);
																	},
																	$$slots: { default: !0 }
																});
															});
														}
														T(e, n);
													};
													w(r, (e) => {
														B(t).disabled && B(t).reason ? e(i) : e(o, -1);
													}), T(e, n);
												}), T(e, r);
											},
											$$slots: { default: !0 }
										});
									});
								}
								var s = N(i, 2);
								C(s, 17, () => n() ?? [], (e) => e.value, (e, t) => {
									var n = D(), r = R(n);
									b(r, () => CT, (e, n) => {
										n(e, {
											get value() {
												return B(t).value;
											},
											part: "panel",
											children: (e, n) => {
												var r = D(), i = R(r);
												d(i, () => "slot", !1, (e, n) => {
													ie(e, () => ({ name: B(t).value }));
												}), T(e, r);
											},
											$$slots: { default: !0 }
										});
									}), T(e, n);
								}), T(e, r);
							},
							$$slots: { default: !0 }
						});
					}), T(e, i);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, y), g(v);
}
r(xE, {
	items: { type: "Array" },
	value: {
		attribute: "value",
		type: "String"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	variant: {
		attribute: "variant",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
// src/kit/Tile.svelte
var SE = n("<div class=\"state svelte-18matrm\" part=\"state\"><p class=\"lead svelte-18matrm\"> </p></div>"), CE = n("<div class=\"frame svelte-18matrm\" part=\"frame\"><!></div>"), wE = n("<!> <div class=\"af-kit svelte-18matrm\"><!></div>", 1), TE = {
	hash: "svelte-18matrm",
	code: ":host {display:block;}.af-kit.svelte-18matrm {height:100%;}.frame.svelte-18matrm {display:flex;flex-direction:column;gap:8px;box-sizing:border-box;height:100%;min-width:0;padding:12px 16px;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-surface);font-size:14px;line-height:20px;}.state.svelte-18matrm {padding:16px 0;}.lead.svelte-18matrm {margin:0;font-weight:500;}"
};
function EE(e, t) {
	I(t, !0), l(e, TE);
	let n = O(t, "spec", 7, null), r = O(t, "result", 7, null), a = O(t, "fields", 7, null), o = O(t, "rows", 7, null), s = O(t, "columns", 7, null), c = O(t, "paging", 7, null), u = O(t, "table", 7, null), d = O(t, "drill", 7, !1), f = O(t, "locale", 7, null), m = O(t, "strings", 7, null), h = t.$$host, _ = K(() => sr(f(), m() ?? void 0)), v = K(() => n() ? sa(n(), a() ?? void 0) : ""), y = q(null), x = q(!1);
	j(() => {
		let e = !0;
		return import("./chunks/tile-view-VtGdkoMD.js").then((t) => {
			e && Y(y, t.default);
		}, () => {
			e && Y(x, !0);
		}), () => {
			e = !1;
		};
	});
	var S = {
		get spec() {
			return n();
		},
		set spec(e = null) {
			n(e), i();
		},
		get result() {
			return r();
		},
		set result(e = null) {
			r(e), i();
		},
		get fields() {
			return a();
		},
		set fields(e = null) {
			a(e), i();
		},
		get rows() {
			return o();
		},
		set rows(e = null) {
			o(e), i();
		},
		get columns() {
			return s();
		},
		set columns(e = null) {
			s(e), i();
		},
		get paging() {
			return c();
		},
		set paging(e = null) {
			c(e), i();
		},
		get table() {
			return u();
		},
		set table(e = null) {
			u(e), i();
		},
		get drill() {
			return d();
		},
		set drill(e = !1) {
			d(e), i();
		},
		get locale() {
			return f();
		},
		set locale(e = null) {
			f(e), i();
		},
		get strings() {
			return m();
		},
		set strings(e = null) {
			m(e), i();
		}
	}, C = wE(), ee = R(C);
	vr(ee, {});
	var k = N(ee, 2), te = V(k), A = (e) => {
		var t = D(), i = R(t);
		{
			let e = K(() => !!d());
			b(i, () => B(y), (t, i) => {
				i(t, {
					get spec() {
						return n();
					},
					get result() {
						return r();
					},
					get fields() {
						return a();
					},
					get rows() {
						return o();
					},
					get columns() {
						return s();
					},
					get paging() {
						return c();
					},
					get table() {
						return u();
					},
					get drill() {
						return B(e);
					},
					get text() {
						return B(_);
					},
					get locale() {
						return f();
					},
					get host() {
						return h;
					}
				});
			});
		}
		T(e, t);
	}, ne = (e) => {
		var t = CE(), n = V(t), r = (e) => {
			var t = SE(), n = V(t), r = P(n, !0);
			p(t), U(() => E(r, B(_).tileLoadFailed)), T(e, t);
		}, i = (e) => {
			ca(e, {
				get title() {
					return B(v);
				},
				get text() {
					return B(_);
				}
			});
		};
		w(n, (e) => {
			B(x) ? e(r) : e(i, -1);
		}), p(t), T(e, t);
	};
	return w(te, (e) => {
		B(y) ? e(A) : e(ne, -1);
	}), p(k), T(e, C), g(S);
}
r(EE, {
	spec: { type: "Object" },
	result: { type: "Object" },
	fields: { type: "Array" },
	rows: { type: "Array" },
	columns: { type: "Array" },
	paging: { type: "Object" },
	table: { type: "Boolean" },
	drill: {
		attribute: "drill",
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
var eD = xn("toast").parts("group", "root", "title", "description", "actionTrigger", "closeTrigger").build(), tD = (e, t) => e.getById(`toast-group:${t}`), nD = (e) => `toast:${e.id}`, rD = (e) => e.getById(nD(e)), iD = (e) => `toast:${e.id}:title`, aD = (e) => `toast:${e.id}:description`, oD = (e) => `toast${e.id}:close`, 
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast.utils.mjs
sD = {
	info: 5e3,
	error: 5e3,
	success: 2e3,
	loading: 1e400,
	warning: 5e3,
	DEFAULT: 5e3
};
function cD(e, t) {
	return e ?? sD[t] ?? sD.DEFAULT;
}
var 
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast-group.machine.mjs
{ guards: lD, createMachine: uD } = ot(), { and: dD } = lD, fD = uD({
	props({ props: e }) {
		return {
			dir: "ltr",
			id: ci(),
			...e,
			store: e.store
		};
	},
	initialState({ prop: e }) {
		return e("store").attrs.overlap ? "overlap" : "stack";
	},
	refs() {
		return {
			lastFocusedEl: null,
			isFocusWithin: !1,
			isPointerWithin: !1,
			ignoreMouseTimer: tr.create(),
			dismissableCleanup: void 0
		};
	},
	context({ bindable: e }) {
		return {
			toasts: e(() => ({
				defaultValue: [],
				sync: !0,
				hash: (e) => e.map((e) => e.id).join(",")
			})),
			heights: e(() => ({
				defaultValue: [],
				sync: !0
			}))
		};
	},
	computed: {
		count: ({ context: e }) => e.get("toasts").length,
		overlap: ({ prop: e }) => e("store").attrs.overlap,
		placement: ({ prop: e }) => e("store").attrs.placement
	},
	effects: [
		"subscribeToStore",
		"trackDocumentVisibility",
		"trackHotKeyPress"
	],
	watch({ track: e, context: t, action: n }) {
		e([() => t.hash("toasts")], () => {
			queueMicrotask(() => {
				n(["collapsedIfEmpty", "setDismissableBranch"]);
			});
		});
	},
	exit: [
		"clearDismissableBranch",
		"clearLastFocusedEl",
		"clearMouseEventTimer"
	],
	on: {
		"DOC.HOTKEY": { actions: ["focusRegionEl"] },
		"REGION.BLUR": [
			{
				guard: dD("isOverlapping", "isPointerOut"),
				target: "overlap",
				actions: [
					"collapseToasts",
					"resumeToasts",
					"restoreFocusIfPointerOut"
				]
			},
			{
				guard: "isPointerOut",
				target: "stack",
				actions: ["resumeToasts", "restoreFocusIfPointerOut"]
			},
			{ actions: ["clearFocusWithin"] }
		],
		"TOAST.REMOVE": { actions: [
			"removeToast",
			"removeHeight",
			"ignoreMouseEventsTemporarily"
		] },
		"TOAST.PAUSE": { actions: ["pauseToasts"] }
	},
	states: {
		stack: { on: {
			"REGION.POINTER_LEAVE": [{
				guard: "isOverlapping",
				target: "overlap",
				actions: [
					"clearPointerWithin",
					"resumeToasts",
					"collapseToasts"
				]
			}, { actions: ["clearPointerWithin", "resumeToasts"] }],
			"REGION.OVERLAP": {
				target: "overlap",
				actions: ["collapseToasts"]
			},
			"REGION.FOCUS": { actions: ["setLastFocusedEl", "pauseToasts"] },
			"REGION.POINTER_ENTER": { actions: ["setPointerWithin", "pauseToasts"] }
		} },
		overlap: { on: {
			"REGION.STACK": {
				target: "stack",
				actions: ["expandToasts"]
			},
			"REGION.POINTER_ENTER": {
				target: "stack",
				actions: [
					"setPointerWithin",
					"pauseToasts",
					"expandToasts"
				]
			},
			"REGION.FOCUS": {
				target: "stack",
				actions: [
					"setLastFocusedEl",
					"pauseToasts",
					"expandToasts"
				]
			}
		} }
	},
	implementations: {
		guards: {
			isOverlapping: ({ computed: e }) => e("overlap"),
			isPointerOut: ({ refs: e }) => !e.get("isPointerWithin")
		},
		effects: {
			subscribeToStore({ context: e, prop: t }) {
				let n = t("store");
				return e.set("toasts", n.getVisibleToasts()), n.subscribe((t) => {
					t.dismiss ? e.set("toasts", (e) => e.filter((e) => e.id !== t.id)) : e.set("toasts", (e) => {
						let n = e.findIndex((e) => e.id === t.id);
						return n === -1 ? [t, ...e] : [
							...e.slice(0, n),
							{
								...e[n],
								...t
							},
							...e.slice(n + 1)
						];
					});
				});
			},
			trackHotKeyPress({ prop: e, send: t }) {
				return rr(document, "keydown", (n) => {
					let { hotkey: r } = e("store").attrs;
					r.every((e) => n[e] || n.code === e) && t({ type: "DOC.HOTKEY" });
				}, { capture: !0 });
			},
			trackDocumentVisibility({ prop: e, send: t, scope: n }) {
				let { pauseOnPageIdle: r } = e("store").attrs;
				if (!r) return;
				let i = n.getDoc();
				return rr(i, "visibilitychange", () => {
					t({ type: i.visibilityState === "hidden" ? "PAUSE_ALL" : "RESUME_ALL" });
				});
			}
		},
		actions: {
			setDismissableBranch({ refs: e, context: t, computed: n, scope: r }) {
				let i = t.get("toasts"), a = n("placement"), o = i.length > 0;
				if (!o) {
					e.get("dismissableCleanup")?.();
					return;
				}
				if (o && e.get("dismissableCleanup")) return;
				let s = ga(() => tD(r, a), { defer: !0 });
				e.set("dismissableCleanup", s);
			},
			clearDismissableBranch({ refs: e }) {
				e.get("dismissableCleanup")?.();
			},
			focusRegionEl({ scope: e, computed: t }) {
				queueMicrotask(() => {
					tD(e, t("placement"))?.focus();
				});
			},
			pauseToasts({ prop: e }) {
				e("store").pause();
			},
			resumeToasts({ prop: e }) {
				e("store").resume();
			},
			expandToasts({ prop: e }) {
				e("store").expand();
			},
			collapseToasts({ prop: e }) {
				e("store").collapse();
			},
			removeToast({ prop: e, event: t }) {
				e("store").remove(t.id);
			},
			removeHeight({ event: e, context: t }) {
				e?.id != null && queueMicrotask(() => {
					t.set("heights", (t) => t.filter((t) => t.id !== e.id));
				});
			},
			collapsedIfEmpty({ send: e, computed: t }) {
				!t("overlap") || t("count") > 1 || e({ type: "REGION.OVERLAP" });
			},
			setLastFocusedEl({ refs: e, event: t }) {
				!e.get("isFocusWithin") && t.target && (e.set("isFocusWithin", !0), e.set("lastFocusedEl", t.target));
			},
			restoreFocusIfPointerOut({ refs: e }) {
				e.get("lastFocusedEl") && !e.get("isPointerWithin") && (e.get("lastFocusedEl")?.focus({ preventScroll: !0 }), e.set("lastFocusedEl", null), e.set("isFocusWithin", !1));
			},
			setPointerWithin({ refs: e }) {
				e.set("isPointerWithin", !0);
			},
			clearPointerWithin({ refs: e }) {
				e.set("isPointerWithin", !1), e.get("lastFocusedEl") && !e.get("isFocusWithin") && (e.get("lastFocusedEl")?.focus({ preventScroll: !0 }), e.set("lastFocusedEl", null));
			},
			clearFocusWithin({ refs: e }) {
				e.set("isFocusWithin", !1);
			},
			clearLastFocusedEl({ refs: e }) {
				e.get("lastFocusedEl") && (e.get("lastFocusedEl")?.focus({ preventScroll: !0 }), e.set("lastFocusedEl", null), e.set("isFocusWithin", !1));
			},
			ignoreMouseEventsTemporarily({ refs: e }) {
				e.get("ignoreMouseTimer").request();
			},
			clearMouseEventTimer({ refs: e }) {
				e.get("ignoreMouseTimer").cancel();
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast.connect.mjs
pD = { closeTriggerLabel: "Dismiss notification" }, 
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast.machine.mjs
{ not: mD } = it(), hD = Sn({
	props({ props: e }) {
		return pr(e, [
			"id",
			"type",
			"parent",
			"removeDelay"
		], "toast"), {
			closable: !0,
			...e,
			duration: cD(e.duration, e.type)
		};
	},
	initialState({ prop: e }) {
		return e("type") === "loading" || e("duration") === 1e400 ? "visible:persist" : "visible";
	},
	context({ prop: e, bindable: t }) {
		return {
			remainingTime: t(() => ({ defaultValue: cD(e("duration"), e("type")) })),
			createdAt: t(() => ({ defaultValue: Date.now() })),
			mounted: t(() => ({ defaultValue: !1 })),
			initialHeight: t(() => ({ defaultValue: 0 }))
		};
	},
	refs() {
		return {
			closeTimerStartTime: Date.now(),
			lastCloseStartTimerStartTime: 0
		};
	},
	computed: {
		zIndex: ({ prop: e }) => {
			let t = e("parent").context.get("toasts"), n = t.findIndex((t) => t.id === e("id"));
			return t.length - n;
		},
		height: ({ prop: e }) => e("parent").context.get("heights").find((t) => t.id === e("id"))?.height ?? 0,
		heightIndex: ({ prop: e }) => e("parent").context.get("heights").findIndex((t) => t.id === e("id")),
		frontmost: ({ prop: e }) => e("index") === 0,
		heightBefore: ({ prop: e }) => {
			let t = e("parent").context.get("heights"), n = t.findIndex((t) => t.id === e("id"));
			return t.reduce((e, t, r) => r >= n ? e : e + t.height, 0);
		},
		shouldPersist: ({ prop: e }) => e("type") === "loading" || e("duration") === 1e400
	},
	watch({ track: e, prop: t, send: n }) {
		e([() => t("message")], () => {
			let e = t("message");
			e && n({
				type: e,
				src: "programmatic"
			});
		}), e([() => t("type"), () => t("duration")], () => {
			n({ type: "UPDATE" });
		});
	},
	on: {
		UPDATE: [{
			guard: "shouldPersist",
			target: "visible:persist",
			actions: ["resetCloseTimer"]
		}, {
			target: "visible:updating",
			actions: ["resetCloseTimer"]
		}],
		MEASURE: { actions: ["measureHeight"] }
	},
	entry: [
		"setMounted",
		"measureHeight",
		"invokeOnVisible"
	],
	effects: ["trackHeight"],
	states: {
		"visible:updating": {
			tags: ["visible", "updating"],
			effects: ["waitForNextTick"],
			on: { SHOW: { target: "visible" } }
		},
		"visible:persist": {
			tags: ["visible", "paused"],
			on: {
				RESUME: {
					guard: mD("isLoadingType"),
					target: "visible",
					actions: ["setCloseTimer"]
				},
				DISMISS: { target: "dismissing" }
			}
		},
		visible: {
			tags: ["visible"],
			effects: ["waitForDuration"],
			on: {
				DISMISS: { target: "dismissing" },
				PAUSE: {
					target: "visible:persist",
					actions: ["syncRemainingTime"]
				}
			}
		},
		dismissing: {
			entry: ["invokeOnDismiss"],
			effects: ["waitForRemoveDelay"],
			on: { REMOVE: {
				target: "unmounted",
				actions: ["notifyParentToRemove"]
			} }
		},
		unmounted: { entry: ["invokeOnUnmount"] }
	},
	implementations: {
		effects: {
			waitForRemoveDelay({ prop: e, send: t }) {
				return hs(() => {
					t({
						type: "REMOVE",
						src: "timer"
					});
				}, e("removeDelay"));
			},
			waitForDuration({ send: e, context: t, computed: n }) {
				if (!n("shouldPersist")) return hs(() => {
					e({
						type: "DISMISS",
						src: "timer"
					});
				}, t.get("remainingTime"));
			},
			waitForNextTick({ send: e }) {
				return hs(() => {
					e({
						type: "SHOW",
						src: "timer"
					});
				}, 0);
			},
			trackHeight({ scope: e, prop: t }) {
				let n;
				return ar(() => {
					let r = rD(e);
					if (!r) return;
					let i = new (e.getWin()).MutationObserver(() => {
						let e = gD(r), n = {
							id: t("id"),
							height: e
						};
						_D(t("parent"), n);
					});
					i.observe(r, {
						childList: !0,
						subtree: !0,
						characterData: !0
					}), n = () => i.disconnect();
				}), () => n?.();
			}
		},
		guards: {
			isLoadingType: ({ prop: e }) => e("type") === "loading",
			shouldPersist: ({ computed: e }) => e("shouldPersist")
		},
		actions: {
			setMounted({ context: e }) {
				ar(() => {
					e.set("mounted", !0);
				});
			},
			measureHeight({ scope: e, prop: t, context: n }) {
				queueMicrotask(() => {
					let r = rD(e);
					if (!r) return;
					let i = gD(r);
					n.set("initialHeight", i);
					let a = {
						id: t("id"),
						height: i
					};
					_D(t("parent"), a);
				});
			},
			setCloseTimer({ refs: e }) {
				e.set("closeTimerStartTime", Date.now());
			},
			resetCloseTimer({ context: e, refs: t, prop: n }) {
				t.set("closeTimerStartTime", Date.now()), e.set("remainingTime", cD(n("duration"), n("type")));
			},
			syncRemainingTime({ context: e, refs: t }) {
				e.set("remainingTime", (e) => {
					let n = t.get("closeTimerStartTime"), r = Date.now() - n;
					return t.set("lastCloseStartTimerStartTime", Date.now()), e - r;
				});
			},
			notifyParentToRemove({ prop: e }) {
				e("parent").send({
					type: "TOAST.REMOVE",
					id: e("id")
				});
			},
			invokeOnDismiss({ prop: e, event: t }) {
				e("onStatusChange")?.({
					status: "dismissing",
					src: t.src
				});
			},
			invokeOnUnmount({ prop: e }) {
				e("onStatusChange")?.({ status: "unmounted" });
			},
			invokeOnVisible({ prop: e }) {
				e("onStatusChange")?.({ status: "visible" });
			}
		}
	}
});
function gD(e) {
	let t = e.style.height;
	e.style.height = "auto";
	let n = e.offsetHeight;
	return e.style.height = t, n;
}
function _D(e, t) {
	let { id: n, height: r } = t;
	e.context.set("heights", (e) => e.find((e) => e.id === n) ? e.map((e) => e.id === n ? {
		...e,
		height: r
	} : e) : [{
		id: n,
		height: r
	}, ...e]);
}
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast.store.mjs
var vD = (e, t) => ({
	...t,
	...er(e)
}), yD = {
	error: [1, 2],
	warning: [3, 6],
	loading: [4, 5],
	success: [5, 7],
	info: [6, 8]
}, bD = "info", xD = (e, t) => {
	let [n, r] = yD[e ?? bD];
	return t ? n : r;
}, SD = (e) => e.sort((e, t) => (e.priority ?? xD(e.type, !!e.action)) - (t.priority ?? xD(t.type, !!t.action)));
function CD(e = {}) {
	let t = vD(e, {
		placement: "bottom",
		overlap: !1,
		max: 24,
		gap: 16,
		offsets: "1rem",
		hotkey: ["altKey", "KeyT"],
		removeDelay: 200,
		pauseOnPageIdle: !0
	}), n = [], r = [], i = /* @__PURE__ */ new Set(), a = [], o = (e) => (n.push(e), () => {
		let t = n.indexOf(e);
		n.splice(t, 1);
	}), s = (e) => (n.forEach((t) => t(e)), e), c = (e) => {
		r.length >= t.max ? a.push(e) : (s(e), r.unshift(e));
	}, l = () => {
		for (a = SD(a); a.length > 0 && r.length < t.max;) {
			let e = a.shift();
			e && (s(e), r.unshift(e));
		}
	}, u = (e) => {
		let n = e.id ?? `toast:${ci()}`, a = r.find((e) => e.id === n);
		if (i.has(n) && i.delete(n), a) r = r.map((t) => t.id === n ? s({
			...t,
			...e,
			id: n
		}) : t);
		else {
			let r = {
				id: n,
				duration: t.duration,
				removeDelay: t.removeDelay,
				type: bD,
				...e,
				stacked: !t.overlap,
				gap: t.gap
			}, i = r.priority ?? xD(r.type, !!r.action);
			c({
				...r,
				priority: i
			});
		}
		return n;
	}, d = (e) => (i.add(e), e ? (n.forEach((t) => t({
		id: e,
		dismiss: !0
	})), r = r.filter((t) => t.id !== e), l()) : (r.forEach((e) => {
		n.forEach((t) => t({
			id: e.id,
			dismiss: !0
		}));
	}), r = [], a = []), e);
	return {
		attrs: t,
		subscribe: o,
		create: u,
		update: (e, t) => u({
			id: e,
			...t
		}),
		remove: d,
		dismiss: (e) => {
			r = e == null ? r.map((e) => s({
				...e,
				message: "DISMISS"
			})) : r.map((t) => t.id === e ? s({
				...t,
				message: "DISMISS"
			}) : t);
		},
		error: (e) => u({
			...e,
			type: "error"
		}),
		success: (e) => u({
			...e,
			type: "success"
		}),
		info: (e) => u({
			...e,
			type: "info"
		}),
		warning: (e) => u({
			...e,
			type: "warning"
		}),
		loading: (e) => u({
			...e,
			type: "loading"
		}),
		getVisibleToasts: () => r.filter((e) => !i.has(e.id)),
		getCount: () => r.length,
		promise: (e, t, n = {}) => {
			if (!t || !t.loading) {
				ti("[zag-js > toast] toaster.promise() requires at least a 'loading' option to be specified");
				return;
			}
			let r = u({
				...n,
				...t.loading,
				promise: e,
				type: "loading"
			}), i = !0, a, o = ri(e).then(async (e) => {
				if (a = ["resolve", e], wD(e) && !e.ok) {
					i = !1;
					let a = ri(t.error, `HTTP Error! status: ${e.status}`);
					u({
						...n,
						...a,
						id: r,
						type: "error"
					});
				} else if (t.success !== void 0) {
					i = !1;
					let a = ri(t.success, e);
					u({
						...n,
						...a,
						id: r,
						type: a.type ?? "success"
					});
				}
			}).catch(async (e) => {
				if (a = ["reject", e], t.error !== void 0) {
					i = !1;
					let a = ri(t.error, e);
					u({
						...n,
						...a,
						id: r,
						type: "error"
					});
				}
			}).finally(() => {
				i && d(r), t.finally?.();
			});
			return {
				id: r,
				unwrap: () => new Promise((e, t) => o.then(() => a[0] === "reject" ? t(a[1]) : e(a[1])).catch(t))
			};
		},
		pause: (e) => {
			r = e == null ? r.map((e) => s({
				...e,
				message: "PAUSE"
			})) : r.map((t) => t.id === e ? s({
				...t,
				message: "PAUSE"
			}) : t);
		},
		resume: (e) => {
			r = e == null ? r.map((e) => s({
				...e,
				message: "RESUME"
			})) : r.map((t) => t.id === e ? s({
				...t,
				message: "RESUME"
			}) : t);
		},
		isVisible: (e) => !i.has(e) && !!r.find((t) => t.id === e),
		isDismissed: (e) => i.has(e),
		expand: () => {
			r = r.map((e) => s({
				...e,
				stacked: !0
			}));
		},
		collapse: () => {
			r = r.map((e) => s({
				...e,
				stacked: !1
			}));
		}
	};
}
var wD = (e) => e && typeof e == "object" && "ok" in e && typeof e.ok == "boolean" && "status" in e && typeof e.status == "number", 
// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/index.mjs
TD = {
	connect: 
	// ../../node_modules/.pnpm/@zag-js+toast@1.43.3/node_modules/@zag-js/toast/dist/toast-group.connect.mjs
	function(e, t) {
		let { context: n, prop: r, send: i, refs: a, computed: o } = e;
		return {
			getCount() {
				return n.get("toasts").length;
			},
			getToasts() {
				return n.get("toasts");
			},
			getGroupProps(n = {}) {
				let { label: s = "Notifications" } = n, { hotkey: c } = r("store").attrs, l = c.join("+").replace(/Key/g, "").replace(/Digit/g, ""), u = o("placement"), [d, f = "center"] = u.split("-");
				return t.element({
					...eD.group.attrs,
					dir: r("dir"),
					tabIndex: -1,
					role: "region",
					"aria-label": `${s}, ${u} (${l})`,
					id: ((e) => `toast-group:${e}`)(u),
					"data-placement": u,
					"data-side": d,
					"data-align": f,
					"aria-live": "polite",
					"aria-relevant": "additions text",
					"aria-atomic": "false",
					style: function(e, t) {
						let { prop: n, computed: r, context: i } = e, { offsets: a, gap: o } = n("store").attrs, s = i.get("heights"), c = ((e) => typeof e == "string" ? {
							left: e,
							right: e,
							bottom: e,
							top: e
						} : e)(a), l = n("dir") === "rtl", u = t.replace("-start", l ? "-right" : "-left").replace("-end", l ? "-left" : "-right"), d = u.includes("right"), f = u.includes("left"), p = {
							position: "fixed",
							pointerEvents: r("count") > 0 ? void 0 : "none",
							display: "flex",
							flexDirection: "column",
							"--gap": `${o}px`,
							"--first-height": `${s[0]?.height || 0}px`,
							"--viewport-offset-left": c.left,
							"--viewport-offset-right": c.right,
							"--viewport-offset-top": c.top,
							"--viewport-offset-bottom": c.bottom,
							zIndex: yn
						}, m = "center";
						return d && (m = "flex-end"), f && (m = "flex-start"), p.alignItems = m, u.includes("top") && (p.top = `max(env(safe-area-inset-top, 0px), ${c.top})`), u.includes("bottom") && (p.bottom = `max(env(safe-area-inset-bottom, 0px), ${c.bottom})`), u.includes("left") || (p.insetInlineEnd = `calc(env(safe-area-inset-right, 0px) + ${c.right})`), u.includes("right") || (p.insetInlineStart = `calc(env(safe-area-inset-left, 0px) + ${c.left})`), p;
					}(e, u),
					onMouseEnter() {
						a.get("ignoreMouseTimer").isActive() || i({
							type: "REGION.POINTER_ENTER",
							placement: u
						});
					},
					onMouseMove() {
						a.get("ignoreMouseTimer").isActive() || i({
							type: "REGION.POINTER_ENTER",
							placement: u
						});
					},
					onMouseLeave() {
						a.get("ignoreMouseTimer").isActive() || i({
							type: "REGION.POINTER_LEAVE",
							placement: u
						});
					},
					onFocus(e) {
						i({
							type: "REGION.FOCUS",
							target: e.relatedTarget
						});
					},
					onBlur(e) {
						a.get("isFocusWithin") && !Et(e.currentTarget, e.relatedTarget) && queueMicrotask(() => i({ type: "REGION.BLUR" }));
					}
				});
			},
			subscribe(e) {
				return r("store").subscribe(() => e(n.get("toasts")));
			}
		};
	},
	machine: fD
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/create-toaster.js
ED = (e) => CD(e), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/use-toast-context.js
[eO, tO] = wr({
	name: "ToastContext",
	hookName: "useToastContext",
	providerName: "<ToastProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toast-action-trigger.svelte
nO = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function rO(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, nO), a = tO(), o = K(() => Q(a().getActionTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(rO, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toast-close-trigger.svelte
var iO = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function aO(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, iO), a = tO(), o = K(() => Q(a().getCloseTriggerProps(), r));
	return X(e, J({ as: "button" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(aO, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toast-description.svelte
var oO = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function sO(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, oO), a = tO(), o = K(() => Q(a().getDescriptionProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(sO, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toast-root.svelte
var cO = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]), lO = n("<div></div> <!> <div></div>", 1);
function uO(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, cO), a = tO(), o = K(() => Q(a().getRootProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		},
		children: (e, n) => {
			var r = lO(), i = R(r);
			ie(i, (e) => ({ ...e }), [() => a().getGhostBeforeProps()]);
			var o = N(i, 2);
			u(o, () => t.children ?? v);
			var s = N(o, 2);
			ie(s, (e) => ({ ...e }), [() => a().getGhostAfterProps()]), T(e, r);
		},
		$$slots: { default: !0 }
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toaster-item.svelte
function dO(e, t) {
	I(t, !0);
	let n = O(t, "children", 7), r = O(t, "value", 7), a = O(t, "parent", 7), o = O(t, "index", 7), s = or(), c = K(() => ({
		...r()(),
		parent: a(),
		index: o(),
		getRootNode: s().getRootNode
	})), l = fr(hD, () => B(c)), d = K(() => function(e, t) {
		let { state: n, send: r, prop: i, scope: a, context: o, computed: s } = e, c = nr(pD, i("translations")), l = n.hasTag("visible"), u = n.hasTag("paused"), d = o.get("mounted"), f = s("frontmost"), p = i("parent").computed("placement"), m = i("type"), h = i("stacked"), g = i("title"), _ = i("description"), v = i("action"), [y, b = "center"] = p.split("-");
		return {
			type: m,
			title: g,
			description: _,
			placement: p,
			visible: l,
			paused: u,
			closable: !!i("closable"),
			pause() {
				r({ type: "PAUSE" });
			},
			resume() {
				r({ type: "RESUME" });
			},
			dismiss() {
				r({
					type: "DISMISS",
					src: "programmatic"
				});
			},
			getRootProps() {
				return t.element({
					...eD.root.attrs,
					dir: i("dir"),
					id: nD(a),
					"data-state": l ? "open" : "closed",
					"data-type": m,
					"data-placement": p,
					"data-align": b,
					"data-side": y,
					"data-mounted": Z(d),
					"data-paused": Z(u),
					"data-first": Z(f),
					"data-sibling": Z(!f),
					"data-stack": Z(h),
					"data-overlap": Z(!h),
					role: "status",
					"aria-atomic": "true",
					"aria-describedby": _ ? aD(a) : void 0,
					"aria-labelledby": g ? iD(a) : void 0,
					tabIndex: 0,
					style: function(e, t) {
						let { prop: n, context: r, computed: i } = e, a = n("parent"), o = a.computed("placement"), { gap: s } = a.prop("store").attrs, [c] = o.split("-"), l = r.get("mounted"), u = r.get("remainingTime"), d = i("height"), f = i("frontmost"), p = !f, m = !n("stacked"), h = n("stacked"), g = n("type") === "loading" ? 2 ** 53 - 1 : u, _ = i("heightIndex") * s + i("heightBefore"), v = {
							position: "absolute",
							pointerEvents: "auto",
							"--opacity": "0",
							"--remove-delay": `${n("removeDelay")}ms`,
							"--duration": `${g}ms`,
							"--initial-height": `${d}px`,
							"--offset": `${_}px`,
							"--index": n("index"),
							"--z-index": i("zIndex"),
							"--lift-amount": "calc(var(--lift) * var(--gap))",
							"--y": "100%",
							"--x": "0"
						}, y = (e) => Object.assign(v, e);
						return c === "top" ? y({
							top: "0",
							"--sign": "-1",
							"--y": "-100%",
							"--lift": "1"
						}) : c === "bottom" && y({
							bottom: "0",
							"--sign": "1",
							"--y": "100%",
							"--lift": "-1"
						}), l && (y({
							"--y": "0",
							"--opacity": "1"
						}), h && y({
							"--y": "calc(var(--lift) * var(--offset))",
							"--height": "var(--initial-height)"
						})), t || y({
							"--opacity": "0",
							pointerEvents: "none"
						}), p && m && (y({
							"--base-scale": "var(--index) * 0.05 + 1",
							"--y": "calc(var(--lift-amount) * var(--index))",
							"--scale": "calc(-1 * var(--base-scale))",
							"--height": "var(--first-height)"
						}), t || y({ "--y": "calc(var(--sign) * 40%)" })), p && h && !t && y({ "--y": "calc(var(--lift) * var(--offset) + var(--lift) * -100%)" }), f && !t && y({ "--y": "calc(var(--lift) * -100%)" }), v;
					}(e, l),
					onKeyDown(e) {
						e.defaultPrevented || e.key == "Escape" && (r({
							type: "DISMISS",
							src: "keyboard"
						}), e.preventDefault());
					}
				});
			},
			getGhostBeforeProps() {
				return t.element({
					"data-ghost": "before",
					style: function(e, t) {
						let { computed: n } = e, r = {
							position: "absolute",
							inset: "0",
							scale: "1 2",
							pointerEvents: t ? "none" : "auto"
						};
						return n("frontmost") && !t && ((e) => Object.assign(r, e))({ height: "calc(var(--initial-height) + 80%)" }), r;
					}(e, l)
				});
			},
			getGhostAfterProps() {
				return t.element({
					"data-ghost": "after",
					style: {
						position: "absolute",
						left: "0",
						height: "calc(var(--gap) + 2px)",
						bottom: "100%",
						width: "100%"
					}
				});
			},
			getTitleProps() {
				return t.element({
					...eD.title.attrs,
					id: iD(a)
				});
			},
			getDescriptionProps() {
				return t.element({
					...eD.description.attrs,
					id: aD(a)
				});
			},
			getActionTriggerProps() {
				return t.button({
					...eD.actionTrigger.attrs,
					type: "button",
					onClick(e) {
						e.defaultPrevented || (v?.onClick?.(), r({
							type: "DISMISS",
							src: "user"
						}));
					}
				});
			},
			getCloseTriggerProps() {
				return t.button({
					id: oD(a),
					...eD.closeTrigger.attrs,
					type: "button",
					"aria-label": c?.closeTriggerLabel,
					onClick(e) {
						e.defaultPrevented || r({
							type: "DISMISS",
							src: "user"
						});
					}
				});
			}
		};
	}(l, En));
	eO(() => B(d));
	var f = {
		get children() {
			return n();
		},
		set children(e) {
			n(e), i();
		},
		get value() {
			return r();
		},
		set value(e) {
			r(e), i();
		},
		get parent() {
			return a();
		},
		set parent(e) {
			a(e), i();
		},
		get index() {
			return o();
		},
		set index(e) {
			o(e), i();
		}
	}, p = D(), m = R(p);
	return u(m, n, r), T(e, p), g(f);
}
r(uO, { ref: {} }, [], [], { mode: "open" }), r(dO, {
	children: {},
	value: {},
	parent: {},
	index: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/toast/toaster.svelte
var fO = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"toaster",
	"children"
]);
function pO(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "toaster", 7), o = O(t, "children", 7), s = W(t, fO), c = gr(), l = or(), d = K(() => ({
		store: a(),
		id: n,
		dir: c().dir,
		getRootNode: l().getRootNode
	})), f = fr(TD.machine, () => B(d)), p = K(() => TD.connect(f, En)), m = K(() => B(p).getToasts()), h = K(() => Q(B(p).getGroupProps(), s));
	return X(e, J({ as: "div" }, () => B(h), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		},
		children: (e, t) => {
			var n = D(), r = R(n);
			C(r, 19, () => B(m), (e) => e.id, (e, t, n, r) => {
				let i = K(() => () => B(t));
				dO(e, {
					value: B(i),
					get parent() {
						return f;
					},
					get index() {
						return B(n);
					},
					children: (e, t) => {
						var n = D(), r = R(n);
						u(r, o, () => B(i)), T(e, n);
					},
					$$slots: { default: !0 }
				});
			}), T(e, n);
		},
		$$slots: { default: !0 }
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get toaster() {
			return a();
		},
		set toaster(e) {
			a(e), i();
		},
		get children() {
			return o();
		},
		set children(e) {
			o(e), i();
		}
	});
}
r(pO, {
	ref: {},
	toaster: {},
	children: {}
}, [], [], { mode: "open" });
// src/kit/Toast.svelte
var mO = /* @__PURE__ */ new WeakMap();
function hO(e) {
	let t = mO.get(e);
	return t || mO.set(e, t = ED({
		placement: "bottom-end",
		overlap: !1,
		gap: 8,
		hotkey: ["af-kit-no-hotkey"]
	})), t;
}
var gO = n("<p> </p>"), _O = t("<path d=\"m15 9-6 6\"></path><path d=\"M2.586 16.726A2 2 0 0 1 2 15.312V8.688a2 2 0 0 1 .586-1.414l4.688-4.688A2 2 0 0 1 8.688 2h6.624a2 2 0 0 1 1.414.586l4.688 4.688A2 2 0 0 1 22 8.688v6.624a2 2 0 0 1-.586 1.414l-4.688 4.688a2 2 0 0 1-1.414.586H8.688a2 2 0 0 1-1.414-.586z\"></path><path d=\"m9 9 6 6\"></path>", 1), vO = t("<circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"m9 12 2 2 4-4\"></path>", 1), yO = t("<circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M12 16v-4\"></path><path d=\"M12 8h.01\"></path>", 1), bO = t("<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-e495ij\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg>"), xO = t("<svg part=\"icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-e495ij\"><!></svg><!><!><!>", 1), SO = n("<div class=\"af-kit svelte-e495ij\"><div class=\"live svelte-e495ij\" role=\"status\"></div> <div class=\"live svelte-e495ij\" role=\"alert\"></div> <div class=\"region svelte-e495ij\" popover=\"manual\"><!></div></div>"), CO = n("<!> <!>", 1), wO = {
	hash: "svelte-e495ij",
	code: ":host {display:contents;}.af-kit.svelte-e495ij {display:contents;}.live.svelte-e495ij {position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0;}.region[popover].svelte-e495ij {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;pointer-events:none;}[data-scope='toast'][data-part='root'] {--k-toast-tone: var(--k-info);--k-toast-bg: 6%;--k-toast-bg-dark: 0%;--k-toast-edge: 14%;--k-toast-edge-dark: 19%;--k-toast-ink: 100%;--k-toast-ink-dark: 100%;--k-toast-ground: color-mix(in oklab, color-mix(in oklab, var(--k-toast-tone) var(--k-toast-bg-dark), var(--k-bg)) calc(var(--k-dark, 0) * 100%),\n      color-mix(in oklab, var(--k-toast-tone) var(--k-toast-bg), var(--k-popover)));--k-toast-line: color-mix(in oklab, color-mix(in oklab, var(--k-toast-tone) var(--k-toast-edge-dark), var(--k-bg)) calc(var(--k-dark, 0) * 100%),\n      color-mix(in oklab, var(--k-toast-tone) var(--k-toast-edge), var(--k-popover)));--k-toast-text: color-mix(in oklab, color-mix(in oklab, var(--k-toast-tone) var(--k-toast-ink-dark), var(--k-fg)) calc(var(--k-dark, 0) * 100%),\n      color-mix(in oklab, var(--k-toast-tone) var(--k-toast-ink), var(--k-fg)));position:relative;display:flex;align-items:center;gap:6px;width:min(356px, calc(100vw - 32px));padding:16px;box-sizing:border-box;border-color:var(--k-toast-line);border-radius:var(--k-radius);background-color:var(--k-toast-ground);color:var(--k-toast-text);box-shadow:0 4px 12px rgb(0 0 0 / 0.1);outline:none;font-size:13px;line-height:1.5;translate:var(--x) var(--y);scale:var(--scale, 1);z-index:var(--z-index);opacity:var(--opacity);will-change:translate, opacity, scale;transition:translate 400ms cubic-bezier(0.21, 1.02, 0.73, 1), scale 400ms cubic-bezier(0.21, 1.02, 0.73, 1), opacity 400ms cubic-bezier(0.21, 1.02, 0.73, 1);}[data-scope='toast'][data-part='root'][data-state='closed'] {transition:translate 400ms cubic-bezier(0.06, 0.71, 0.55, 1), scale 400ms cubic-bezier(0.06, 0.71, 0.55, 1), opacity 200ms cubic-bezier(0.06, 0.71, 0.55, 1);}[data-scope='toast'][data-part='root']:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring), 0 4px 12px rgb(0 0 0 / 0.1);}[data-scope='toast'][data-part='root'][data-type='error'] {--k-toast-tone: var(--k-danger);--k-toast-bg: 7%;--k-toast-bg-dark: 5%;--k-toast-edge: 14%;--k-toast-edge-dark: 16%;--k-toast-ink: 100%;--k-toast-ink-dark: 56%;}[data-scope='toast'][data-part='root'][data-type='success'] {--k-toast-tone: var(--k-success);--k-toast-bg: 7%;--k-toast-bg-dark: 0%;--k-toast-edge: 22%;--k-toast-edge-dark: 16%;--k-toast-ink: 67%;--k-toast-ink-dark: 55%;}[part='icon'].svelte-e495ij {flex:none;width:16px;height:16px;margin-inline:-4px 5px;color:inherit;}[data-scope='toast'][data-part='description'] {flex:1;min-width:0;font-weight:500;overflow-wrap:anywhere;}[data-scope='toast'][data-part='action-trigger'] {display:flex;flex:none;align-items:center;height:24px;margin-left:auto;padding:0 8px;border:none;border-radius:4px;background-color:var(--k-popover-fg);color:var(--k-popover);outline:none;font:inherit;font-size:12px;font-weight:500;cursor:pointer;transition:opacity 400ms, box-shadow 200ms;}[data-scope='toast'][data-part='action-trigger']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[data-scope='toast'][data-part='close-trigger'] {position:absolute;top:0;left:0;z-index:1;display:flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:1px solid var(--k-toast-line);border-radius:50%;background-color:var(--k-toast-ground);color:var(--k-toast-text);transform:translate(-35%, -35%);outline:none;cursor:pointer;transition:opacity 100ms, background 200ms, border-color 200ms;}[data-scope='toast'][data-part='close-trigger'] svg.svelte-e495ij {width:12px;height:12px;pointer-events:none;}[data-scope='toast'][data-part='close-trigger']:focus-visible {border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}\n  @media (forced-colors: active) {[data-scope='toast'][data-part='root']:focus-visible, [data-scope='toast'][data-part='action-trigger']:focus-visible,\n    [data-scope='toast'][data-part='close-trigger']:focus-visible {outline:2px solid;outline-offset:2px;}\n  }\n  @media (prefers-reduced-motion: reduce) {[data-scope='toast'][data-part='root'], [data-scope='toast'][data-part='root'][data-state='closed'] {transition:none;}\n  }"
};
function TO(e, t) {
	I(t, !0), l(e, wO);
	let n = O(t, "locale", 7, null), r = O(t, "strings", 7, null), a = t.$$host, o = K(() => sr(n(), r() ?? void 0)), s = hO(a), c = q(null), u = q(0), d = q(ee([])), f = () => queueMicrotask(() => {
		let e = s.getVisibleToasts();
		Y(u, e.length, !0), Y(d, e.map((e) => ({
			id: e.id,
			error: e.type === "error",
			text: String(e.description ?? "")
		})), !0);
	});
	j(() => (f(), s.subscribe(f))), j(() => me(B(c), B(u) > 0, a));
	var m = {
		get locale() {
			return n();
		},
		set locale(e = null) {
			n(e), i();
		},
		get strings() {
			return r();
		},
		set strings(e = null) {
			r(e), i();
		}
	}, h = CO(), _ = R(h);
	vr(_, {});
	var y = N(_, 2);
	return Sr(y, {
		value: () => a.shadowRoot,
		children: (e, t) => {
			var n = SO(), r = V(n);
			C(r, 21, () => B(d).filter((e) => !e.error), (e) => e.id, (e, t) => {
				var n = gO(), r = P(n, !0);
				U(() => E(r, B(t).text)), T(e, n);
			}), p(r);
			var i = N(r, 2);
			C(i, 21, () => B(d).filter((e) => e.error), (e) => e.id, (e, t) => {
				var n = gO(), r = P(n, !0);
				U(() => E(r, B(t).text)), T(e, n);
			}), p(i);
			var l = N(i, 2);
			pO(V(l), {
				get toaster() {
					return s;
				},
				get "aria-label"() {
					return B(o).notifications;
				},
				"aria-live": "off",
				children: (e, t = v) => {
					let n = K(() => t()().meta?.action);
					var r = D(), i = R(r);
					b(i, () => uO, (e, r) => {
						r(e, {
							part: "toast",
							class: "af-overlay",
							"aria-live": "off",
							children: (e, r) => {
								var i = xO(), s = R(i), c = V(s), l = (e) => {
									var t = _O();
									ae(2), T(e, t);
								}, u = K(() => t()().type === "error"), d = (e) => {
									var t = vO();
									ae(), T(e, t);
								}, f = K(() => t()().type === "success"), m = (e) => {
									var t = yO();
									ae(2), T(e, t);
								};
								w(c, (e) => {
									B(u) ? e(l) : B(f) ? e(d, 1) : e(m, -1);
								}), p(s);
								var h = N(s);
								b(h, () => sO, (e, n) => {
									n(e, {
										part: "text",
										children: (e, n) => {
											ae();
											var r = ue();
											U((e) => E(r, e), [() => t()().description]), T(e, r);
										},
										$$slots: { default: !0 }
									});
								});
								var g = N(h), _ = (e) => {
									var r = D(), i = R(r);
									b(i, () => rO, (e, r) => {
										r(e, {
											part: "action",
											onclick: () => he(a, "action", {
												toast: t()().id,
												action: B(n).id
											}),
											children: (e, t) => {
												ae();
												var r = ue();
												U(() => E(r, B(n).label)), T(e, r);
											},
											$$slots: { default: !0 }
										});
									}), T(e, r);
								};
								w(g, (e) => {
									B(n) && e(_);
								});
								var v = N(g);
								b(v, () => aO, (e, t) => {
									t(e, {
										part: "close",
										get "aria-label"() {
											return B(o).close;
										},
										children: (e, t) => {
											var n = bO();
											T(e, n);
										},
										$$slots: { default: !0 }
									});
								}), T(e, i);
							},
							$$slots: { default: !0 }
						});
					}), T(e, r);
				},
				$$slots: { default: !0 }
			}), p(l), te(l, (e) => Y(c, e), () => B(c)), p(n), T(e, n);
		},
		$$slots: { default: !0 }
	}), T(e, h), g(m);
}
r(TO, {
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" }, (e) => class extends e {
	show(e) {
		return function(e, t) {
			return e.create({
				type: t.kind,
				description: t.text,
				duration: t.kind === "error" ? t.action ? 1e400 : 8e3 : 4e3,
				meta: { action: t.action ?? null }
			});
		}(hO(this), e);
	}
	dismiss(e) {
		hO(this).dismiss(e);
	}
});
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/use-tooltip-context.js
var [EO, ek] = wr({ name: "TooltipContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-arrow.svelte
tk = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function nk(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, tk), a = ek(), o = K(() => Q(a().getArrowProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(nk, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-arrow-tip.svelte
var rk = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ik(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, rk), a = ek(), o = K(() => Q(a().getArrowTipProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(ik, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-content.svelte
var ak = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ok(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ak), a = ek(), o = xa(), c = K(() => Q(a().getContentProps(), o().getPresenceProps(), r));
	function l(e) {
		o().setNode(e);
	}
	var u = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, d = D(), f = R(d), p = (e) => {
		X(e, J({ as: "div" }, () => B(c), {
			[s()]: l,
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, m = K(() => !o().unmounted);
	return w(f, (e) => {
		B(m) && e(p);
	}), T(e, d), g(u);
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-context.svelte
function sk(e, t) {
	I(t, !0);
	let n = O(t, "render", 7), r = ek();
	var a = {
		get render() {
			return n();
		},
		set render(e) {
			n(e), i();
		}
	}, o = D(), s = R(o);
	return u(s, () => n() ?? v, () => r), T(e, o), g(a);
}
r(ok, { ref: {} }, [], [], { mode: "open" }), r(sk, { render: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-positioner.svelte
var ck = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function lk(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, ck), a = ek(), o = xa(), s = K(() => Q(a().getPositionerProps(), r));
	var c = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, l = D(), u = R(l), d = (e) => {
		X(e, J({ as: "div" }, () => B(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, f = K(() => !o().unmounted);
	return w(u, (e) => {
		B(f) && e(d);
	}), T(e, l), g(c);
}
r(lk, { ref: {} }, [], [], { mode: "open" });
var uk = xn("tooltip").parts("trigger", "arrow", "arrowTip", "positioner", "content").build(), 
// ../../node_modules/.pnpm/@zag-js+tooltip@1.43.3/node_modules/@zag-js/tooltip/dist/tooltip.dom.mjs
dk = (e, t) => {
	let n = e.ids?.trigger;
	return n == null ? t ? `tooltip:${e.id}:trigger:${t}` : `tooltip:${e.id}:trigger` : yt(n) ? n(t) : n;
}, fk = (e) => e.ids?.content ?? `tooltip:${e.id}:content`, pk = (e) => e.ids?.arrow ?? `tooltip:${e.id}:arrow`, mk = (e) => e.ids?.positioner ?? `tooltip:${e.id}:popper`, hk = (e) => e.getById(mk(e)), gk = (e, t) => t == null ? e.getById(dk(e)) ?? oo(e.getRootNode(), `[data-scope="tooltip"][data-part="trigger"]${ei(e.id)}`)[0] : e.getById(dk(e, t)), 
// ../../node_modules/.pnpm/@zag-js+tooltip@1.43.3/node_modules/@zag-js/tooltip/dist/tooltip.store.mjs
_k = (
// ../../node_modules/.pnpm/@zag-js+utils@1.43.3/node_modules/@zag-js/utils/dist/store.mjs
function(e, t = Object.is) {
	let n = { ...e }, r = /* @__PURE__ */ new Set(), i = (e) => (r.add(e), () => r.delete(e)), a = () => {
		r.forEach((e) => e());
	};
	return {
		subscribe: i,
		get: (e) => n[e],
		set: (e, r) => {
			t(n[e], r) || (n[e] = r, a());
		},
		update: (e) => {
			let r = !1;
			for (let i in e) {
				let a = e[i];
				a !== void 0 && !t(n[i], a) && (n[i] = a, r = !0);
			}
			r && a();
		},
		snapshot: () => ({ ...n })
	};
})({
	id: null,
	prevId: null,
	instant: !1
}), 
// ../../node_modules/.pnpm/@zag-js+tooltip@1.43.3/node_modules/@zag-js/tooltip/dist/tooltip.machine.mjs
{ and: vk, not: yk } = it(), bk = Sn({
	initialState: ({ prop: e }) => e("open") || e("defaultOpen") ? "open" : "closed",
	props({ props: e }) {
		pr(e, ["id"]);
		let t = e.closeOnClick ?? !0, n = e.closeOnPointerDown ?? t;
		return {
			openDelay: 400,
			closeDelay: 150,
			closeOnEscape: !0,
			interactive: !1,
			closeOnScroll: !0,
			disabled: !1,
			...e,
			closeOnPointerDown: n,
			closeOnClick: t,
			positioning: {
				placement: "bottom",
				...e.positioning
			}
		};
	},
	effects: ["trackFocusVisible", "trackStore"],
	context: ({ bindable: e, prop: t, scope: n }) => ({
		currentPlacement: e(() => ({ defaultValue: void 0 })),
		hasPointerMoveOpened: e(() => ({ defaultValue: null })),
		triggerValue: e(() => ({
			defaultValue: t("defaultTriggerValue") ?? null,
			value: t("triggerValue"),
			onChange(e) {
				let r = t("onTriggerValueChange");
				r && r({
					value: e,
					triggerElement: gk(n, e)
				});
			}
		}))
	}),
	watch({ track: e, action: t, prop: n }) {
		e([() => n("disabled")], () => {
			t(["closeIfDisabled"]);
		}), e([() => n("open")], () => {
			t(["toggleVisibility"]);
		}), e([() => n("triggerValue")], () => {
			t(["repositionImmediate"]);
		});
	},
	on: { "triggerValue.set": { actions: ["setTriggerValue", "repositionImmediate"] } },
	states: {
		closed: {
			entry: ["clearGlobalId"],
			on: {
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}],
				"pointer.leave": { actions: ["clearPointerMoveOpened"] },
				"pointer.move": [{
					guard: vk("noVisibleTooltip", yk("hasPointerMoveOpened")),
					target: "opening",
					actions: ["setTriggerValue"]
				}, {
					guard: yk("hasPointerMoveOpened"),
					target: "open",
					actions: [
						"setPointerMoveOpened",
						"invokeOnOpen",
						"setTriggerValue"
					]
				}]
			}
		},
		opening: {
			effects: [
				"trackScroll",
				"trackPointerlockChange",
				"waitForOpenDelay"
			],
			on: {
				"after.openDelay": [{
					guard: "isOpenControlled",
					actions: ["setPointerMoveOpened", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setPointerMoveOpened", "invokeOnOpen"]
				}],
				"controlled.open": { target: "open" },
				"controlled.close": { target: "closed" },
				open: [{
					guard: "isOpenControlled",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setTriggerValue", "invokeOnOpen"]
				}],
				"pointer.leave": [{
					guard: "isOpenControlled",
					actions: [
						"clearPointerMoveOpened",
						"invokeOnClose",
						"toggleVisibility"
					]
				}, {
					target: "closed",
					actions: ["clearPointerMoveOpened", "invokeOnClose"]
				}],
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose", "toggleVisibility"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}]
			}
		},
		open: {
			effects: [
				"trackEscapeKey",
				"trackScroll",
				"trackPointerlockChange",
				"trackPositioning"
			],
			entry: ["setGlobalId"],
			on: {
				"controlled.close": { target: "closed" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"pointer.leave": [
					{
						guard: "isVisible",
						target: "closing",
						actions: ["clearPointerMoveOpened"]
					},
					{
						guard: "isOpenControlled",
						actions: ["clearPointerMoveOpened", "invokeOnClose"]
					},
					{
						target: "closed",
						actions: ["clearPointerMoveOpened", "invokeOnClose"]
					}
				],
				"content.pointer.leave": {
					guard: "isInteractive",
					target: "closing"
				},
				"positioning.set": { actions: ["reposition"] },
				"triggerValue.set": {
					target: "closing",
					actions: ["setTriggerValue", "immediateReopen"]
				}
			}
		},
		closing: {
			effects: ["trackPositioning", "waitForCloseDelay"],
			on: {
				"after.closeDelay": [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"controlled.close": { target: "closed" },
				"controlled.open": { target: "open" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closed",
					actions: ["invokeOnClose"]
				}],
				"pointer.move": [{
					guard: "isOpenControlled",
					actions: [
						"setPointerMoveOpened",
						"setTriggerValue",
						"invokeOnOpen",
						"toggleVisibility"
					]
				}, {
					target: "open",
					actions: [
						"setPointerMoveOpened",
						"setTriggerValue",
						"invokeOnOpen"
					]
				}],
				"triggerValue.set": {
					target: "open",
					actions: ["setTriggerValue", "repositionImmediate"]
				},
				reopen: { target: "open" },
				"content.pointer.move": {
					guard: "isInteractive",
					target: "open"
				},
				"positioning.set": { actions: ["reposition"] }
			}
		}
	},
	implementations: {
		guards: {
			noVisibleTooltip: () => _k.get("id") === null,
			isVisible: ({ prop: e }) => e("id") === _k.get("id"),
			isInteractive: ({ prop: e }) => !!e("interactive"),
			hasPointerMoveOpened: ({ context: e }) => !!e.get("hasPointerMoveOpened"),
			isOpenControlled: ({ prop: e }) => e("open") !== void 0
		},
		actions: {
			setGlobalId: ({ prop: e }) => {
				let t = _k.get("id"), n = t !== null && t !== e("id");
				_k.update({
					id: e("id"),
					prevId: n ? t : null,
					instant: n
				});
			},
			clearGlobalId: ({ prop: e }) => {
				e("id") === _k.get("id") && _k.update({
					id: null,
					prevId: null,
					instant: !1
				});
			},
			invokeOnOpen: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !0 });
			},
			invokeOnClose: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !1 });
			},
			closeIfDisabled: ({ prop: e, send: t }) => {
				e("disabled") && t({
					type: "close",
					src: "disabled.change"
				});
			},
			reposition: ({ context: e, event: t, prop: n, scope: r }) => {
				t.type === "positioning.set" && Ce(() => gk(r, e.get("triggerValue")), () => hk(r), {
					...n("positioning"),
					...t.options,
					listeners: !1,
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			repositionImmediate: ({ context: e, event: t, prop: n, scope: r }) => {
				let i = t.value ?? e.get("triggerValue");
				return Ce(() => gk(r, i), () => hk(r), {
					...n("positioning"),
					onComplete(t) {
						e.set("currentPlacement", t.placement);
					}
				});
			},
			toggleVisibility: ({ prop: e, event: t, send: n }) => {
				queueMicrotask(() => {
					n({
						type: e("open") ? "controlled.open" : "controlled.close",
						previousEvent: t
					});
				});
			},
			setPointerMoveOpened: ({ context: e, event: t }) => {
				let n = t.triggerId ?? t.previousEvent?.triggerId;
				e.set("hasPointerMoveOpened", n ?? null);
			},
			clearPointerMoveOpened: ({ context: e }) => {
				e.set("hasPointerMoveOpened", null);
			},
			setTriggerValue: ({ context: e, event: t }) => {
				t.value !== void 0 && e.set("triggerValue", t.value);
			},
			immediateReopen: ({ send: e }) => {
				queueMicrotask(() => {
					e({ type: "reopen" });
				});
			}
		},
		effects: {
			trackFocusVisible: ({ scope: e }) => nu({ root: e.getRootNode?.() }),
			trackPositioning: ({ context: e, prop: t, scope: n }) => (e.get("currentPlacement") || e.set("currentPlacement", t("positioning").placement), Ce(() => gk(n, e.get("triggerValue")), () => hk(n), {
				...t("positioning"),
				defer: !0,
				onComplete(t) {
					e.set("currentPlacement", t.placement);
				}
			})),
			trackPointerlockChange: ({ send: e, scope: t }) => {
				let n = t.getDoc();
				return rr(n, "pointerlockchange", () => e({
					type: "close",
					src: "pointerlock:change"
				}), !1);
			},
			trackScroll: ({ send: e, prop: t, scope: n, context: r }) => {
				if (!t("closeOnScroll")) return;
				let i = gk(n, r.get("triggerValue"));
				if (!i) return;
				let a = ba(i).map((t) => rr(t, "scroll", () => {
					e({
						type: "close",
						src: "scroll"
					});
				}, {
					passive: !0,
					capture: !0
				}));
				return () => {
					a.forEach((e) => e?.());
				};
			},
			trackStore: ({ prop: e, send: t }) => {
				let n;
				return queueMicrotask(() => {
					n = _k.subscribe(() => {
						_k.get("id") !== e("id") && t({
							type: "close",
							src: "id.change"
						});
					});
				}), () => n?.();
			},
			trackEscapeKey: ({ send: e, prop: t }) => t("closeOnEscape") ? rr(document, "keydown", (t) => {
				pn(t) || t.key === "Escape" && (t.stopPropagation(), e({
					type: "close",
					src: "keydown.escape"
				}));
			}, !0) : void 0,
			waitForOpenDelay: ({ send: e, prop: t, event: n }) => {
				let r = setTimeout(() => {
					e({
						type: "after.openDelay",
						previousEvent: n
					});
				}, t("openDelay"));
				return () => clearTimeout(r);
			},
			waitForCloseDelay: ({ send: e, prop: t, event: n }) => {
				let r = setTimeout(() => {
					e({
						type: "after.closeDelay",
						previousEvent: n
					});
				}, t("closeDelay"));
				return () => clearTimeout(r);
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/use-tooltip.svelte.js
xk = (e) => {
	let t = or(), n = gr(), r = K(() => {
		let r = ri(e);
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = fr(bk, () => B(r)), a = K(() => (
	// ../../node_modules/.pnpm/@zag-js+tooltip@1.43.3/node_modules/@zag-js/tooltip/dist/tooltip.connect.mjs
	function(e, t) {
		let { state: n, context: r, send: i, scope: a, prop: o, event: s } = e, c = o("id"), l = !!o("aria-label"), u = n.matches("open", "closing"), d = r.get("triggerValue"), f = r.get("currentPlacement"), p = f ? Te(f) : void 0, m = fk(a), h = o("disabled"), g = tt({
			...o("positioning"),
			placement: f
		});
		return {
			open: u,
			setOpen(e) {
				n.matches("open", "closing") !== e && i({ type: e ? "open" : "close" });
			},
			triggerValue: d,
			setTriggerValue(e) {
				i({
					type: "triggerValue.set",
					value: e ?? void 0
				});
			},
			reposition(e = {}) {
				i({
					type: "positioning.set",
					options: e
				});
			},
			getTriggerProps(e = {}) {
				let { value: n } = e, r = n != null && d === n, s = dk(a, n);
				return t.button({
					...uk.trigger.attrs,
					id: s,
					"data-ownedby": a.id,
					"data-value": n,
					"data-current": Z(r),
					dir: o("dir"),
					"data-expanded": Z(u),
					"data-state": u ? "open" : "closed",
					"aria-describedby": u ? m : void 0,
					onClick(e) {
						e.defaultPrevented || h || o("closeOnClick") && i({
							type: u && n != null && !r ? "triggerValue.set" : "close",
							src: "trigger.click",
							value: n,
							triggerId: s
						});
					},
					onFocus(e) {
						e.defaultPrevented || h || tu() && i({
							type: u && n != null && !r ? "triggerValue.set" : "open",
							src: "trigger.focus",
							value: n,
							triggerId: s
						});
					},
					onBlur(e) {
						e.defaultPrevented || h || c === _k.get("id") && ((e.relatedTarget ?? a.getDoc().activeElement)?.closest(ei(a.id)) ?? i({
							type: "close",
							src: "trigger.blur",
							value: n,
							triggerId: s
						}));
					},
					onPointerDown(e) {
						e.defaultPrevented || h || hn(e) && o("closeOnPointerDown") && c === _k.get("id") && i({
							type: "close",
							src: "trigger.pointerdown",
							value: n,
							triggerId: s
						});
					},
					onPointerMove(e) {
						e.defaultPrevented || h || e.pointerType !== "touch" && i({
							type: u && n != null && !r ? "triggerValue.set" : "pointer.move",
							value: n,
							triggerId: s
						});
					},
					onPointerOver(e) {
						e.defaultPrevented || h || e.pointerType !== "touch" && i({
							type: "pointer.move",
							value: n,
							triggerId: s
						});
					},
					onPointerLeave() {
						h || i({ type: "pointer.leave" });
					},
					onPointerCancel() {
						h || i({ type: "pointer.leave" });
					}
				});
			},
			getArrowProps() {
				return t.element({
					id: pk(a),
					...uk.arrow.attrs,
					dir: o("dir"),
					style: g.arrow
				});
			},
			getArrowTipProps() {
				return t.element({
					...uk.arrowTip.attrs,
					dir: o("dir"),
					style: g.arrowTip
				});
			},
			getPositionerProps() {
				return t.element({
					id: mk(a),
					...uk.positioner.attrs,
					dir: o("dir"),
					style: g.floating
				});
			},
			getContentProps() {
				let e = _k.get("id") === c, n = _k.get("prevId") === c, r = _k.get("instant") && (u && e || n);
				return t.element({
					...uk.content.attrs,
					dir: o("dir"),
					hidden: !u,
					"data-state": u ? "open" : "closed",
					"data-instant": Z(r),
					role: l ? void 0 : "tooltip",
					id: l ? void 0 : m,
					"data-placement": f,
					"data-side": p,
					onPointerEnter() {
						i({ type: "content.pointer.move" });
					},
					onPointerLeave() {
						i({ type: "content.pointer.leave" });
					},
					style: { pointerEvents: o("interactive") ? "auto" : "none" }
				});
			}
		};
	})(i, En));
	return () => B(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-root.svelte
Sk = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"open"
]);
function Ck(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "open", 15), a = W(t, Sk), s = K(() => da(a)), c = K(() => o(B(s), 2)), l = K(() => B(c)[0]), d = K(() => B(c)[1]), f = K(() => B(d).children), p = K(() => m(B(d), ["children"])), h = K(() => ({
		...B(p),
		id: n,
		onOpenChange(e) {
			B(p).onOpenChange?.(e), r() !== void 0 && r(e.open);
		}
	})), _ = xk(() => B(h)), y = K(() => ({
		...B(l),
		present: _().open
	})), b = _a(() => B(y));
	EO(_), ya(b);
	var x = {
		get open() {
			return r();
		},
		set open(e) {
			r(e), i();
		}
	}, S = D(), C = R(S);
	return u(C, () => B(f) ?? v), T(e, S), g(x);
}
r(Ck, { open: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tooltip/tooltip-trigger.svelte
var wk = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function Tk(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, wk), a = K(() => _r()(r, ["value"])), s = K(() => o(B(a), 2)), c = K(() => B(s)[0]), l = K(() => B(s)[1]), u = ek(), d = K(() => Q(u().getTriggerProps(B(c)), B(l)));
	return X(e, J({ as: "button" }, () => B(d), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(Tk, { ref: {} }, [], [], { mode: "open" });
// src/kit/Tooltip.svelte
var Ek = n("<span><!></span>"), eA = n("<!> <!>", 1), tA = {
	hash: "svelte-1cq81kb",
	code: ":host {display:inline-block;}[part='anchor'].svelte-1cq81kb {display:block;}[data-scope='tooltip'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='tooltip'][data-part='arrow'] {--arrow-size: 10px;--arrow-background: var(--k-fg);--arrow-offset: calc(var(--arrow-size-half) * -1 - 2px) !important;}[data-scope='tooltip'][data-part='arrow-tip'] {border-radius:2px;}[data-scope='tooltip'][data-part='content'] {width:fit-content;max-width:280px;padding:6px 12px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:var(--k-fg);color:var(--k-bg);box-shadow:none;font-size:12px;line-height:16px;text-wrap:balance;overflow-wrap:anywhere;}"
};
function nA(e, t) {
	I(t, !0), l(e, tA);
	let n = O(t, "text", 7, ""), r = t.$$host, a = q(!1), o = q(null), s = !1;
	j(() => me(B(o), B(a), r));
	let c = (e) => (t) => k(t, "keydown", (t) => {
		t.key === "Escape" && e().open && e().setOpen(!1);
	});
	function u(e) {
		let t = s;
		s = !1, t || e().setOpen(!0);
	}
	function d(e, t, n) {
		let i = t.relatedTarget;
		i && (r.contains(i) || n instanceof Node && n.contains(i)) || e().setOpen(!1);
	}
	var f = {
		get text() {
			return n();
		},
		set text(e = "") {
			n(e), i();
		}
	}, m = D(), h = R(m), y = (e) => {
		var i = eA(), l = R(i);
		vr(l, {});
		var f = N(l, 2);
		Sr(f, {
			value: () => r.shadowRoot,
			children: (e, r) => {
				var i = D(), l = R(i);
				b(l, () => Ck, (e, r) => {
					r(e, {
						openDelay: 300,
						closeDelay: 0,
						closeOnEscape: !1,
						positioning: {
							strategy: "fixed",
							gutter: 5
						},
						get open() {
							return B(a);
						},
						set open(e) {
							Y(a, e, !0);
						},
						children: (e, r) => {
							var i = eA(), a = R(i);
							{
								let e = (e, n = v) => {
									var r = D(), i = R(r);
									{
										let e = (e, r = v) => {
											var i = Ek();
											ie(i, (e) => ({
												part: "anchor",
												...e
											}), [() => r()()], void 0, void 0, "svelte-1cq81kb");
											var a = V(i);
											fe(a, t, "default", {}, null), p(i), _(i, () => c(n())), T(e, i);
										};
										b(i, () => Tk, (t, r) => {
											r(t, {
												onfocusin: () => u(n()),
												onfocusout: (e) => d(n(), e, e.currentTarget),
												onpointerdown: () => s = !0,
												onpointerleave: () => s = !1,
												asChild: e,
												$$slots: { asChild: !0 }
											});
										});
									}
									T(e, r);
								};
								b(a, () => sk, (t, n) => {
									n(t, {
										render: e,
										$$slots: { render: !0 }
									});
								});
							}
							var l = N(a, 2);
							b(l, () => lk, (e, t) => {
								t(e, {
									popover: "manual",
									class: "af-kit",
									get ref() {
										return B(o);
									},
									set ref(e) {
										Y(o, e, !0);
									},
									children: (e, t) => {
										var r = eA(), i = R(r);
										b(i, () => nk, (e, t) => {
											t(e, {
												part: "arrow",
												children: (e, t) => {
													var n = D(), r = R(n);
													b(r, () => ik, (e, t) => {
														t(e, {});
													}), T(e, n);
												},
												$$slots: { default: !0 }
											});
										});
										var a = N(i, 2);
										b(a, () => ok, (e, t) => {
											t(e, {
												class: "af-overlay tooltip",
												children: (e, t) => {
													ae();
													var r = ue();
													U(() => E(r, n())), T(e, r);
												},
												$$slots: { default: !0 }
											});
										}), T(e, r);
									},
									$$slots: { default: !0 }
								});
							}), T(e, i);
						},
						$$slots: { default: !0 }
					});
				}), T(e, i);
			},
			$$slots: { default: !0 }
		}), T(e, i);
	}, x = (e) => {
		var n = D(), r = R(n);
		fe(r, t, "default", {}, null), T(e, n);
	};
	return w(h, (e) => {
		n() ? e(y) : e(x, -1);
	}), T(e, m), g(f);
}
r(nA, {
	text: {
		attribute: "text",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, ["default"], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collapsible/use-collapsible-context.js
var [rA, iA] = wr({ name: "CollapsibleContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collapsible/collapsible-content.svelte
aA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function oA(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, aA), a = iA(), o = K(() => Q(a().getContentProps(), r));
	var s = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, c = D(), l = R(c), u = (e) => {
		X(e, J({ as: "div" }, () => B(o), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}, d = K(() => !a().isUnmounted);
	return w(l, (e) => {
		B(d) && e(u);
	}), T(e, c), g(s);
}
r(oA, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collapsible/split-collapsible-props.svelte.js
var sA = _r(), cA = (e) => sA(e, [
	"collapsedHeight",
	"collapsedWidth",
	"defaultOpen",
	"disabled",
	"id",
	"ids",
	"lazyMount",
	"onExitComplete",
	"onOpenChange",
	"open",
	"unmountOnExit"
]), lA = xn("collapsible").parts("root", "trigger", "content", "indicator").build(), 
// ../../node_modules/.pnpm/@zag-js+collapsible@1.43.3/node_modules/@zag-js/collapsible/dist/collapsible.dom.mjs
uA = (e) => e.ids?.root ?? `collapsible:${e.id}`, dA = (e) => e.ids?.content ?? `collapsible:${e.id}:content`, fA = (e) => e.ids?.trigger ?? `collapsible:${e.id}:trigger`, pA = (e) => e.getById(dA(e)), 
// ../../node_modules/.pnpm/@zag-js+collapsible@1.43.3/node_modules/@zag-js/collapsible/dist/collapsible.machine.mjs
mA = Sn({
	initialState({ prop: e }) {
		return e("open") || e("defaultOpen") ? "open" : "closed";
	},
	context({ bindable: e }) {
		return {
			size: e(() => ({
				defaultValue: {
					height: 0,
					width: 0
				},
				sync: !0
			})),
			initial: e(() => ({ defaultValue: !1 }))
		};
	},
	refs() {
		return {
			cleanup: void 0,
			stylesRef: void 0
		};
	},
	watch({ track: e, prop: t, action: n }) {
		e([() => t("open")], () => {
			n([
				"setInitial",
				"computeSize",
				"toggleVisibility"
			]);
		});
	},
	exit: ["cleanupNode"],
	states: {
		closed: {
			effects: ["trackTabbableElements"],
			on: {
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnOpen"
					]
				}]
			}
		},
		closing: {
			effects: ["trackExitAnimation"],
			on: {
				"controlled.close": { target: "closed" },
				"controlled.open": { target: "open" },
				open: [{
					guard: "isOpenControlled",
					actions: ["invokeOnOpen"]
				}, {
					target: "open",
					actions: ["setInitial", "invokeOnOpen"]
				}],
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnExitComplete"]
				}, {
					target: "closed",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnExitComplete"
					]
				}],
				"animation.end": {
					target: "closed",
					actions: ["invokeOnExitComplete", "clearInitial"]
				}
			}
		},
		open: {
			effects: ["trackEnterAnimation"],
			on: {
				"controlled.close": { target: "closing" },
				close: [{
					guard: "isOpenControlled",
					actions: ["invokeOnClose"]
				}, {
					target: "closing",
					actions: [
						"setInitial",
						"computeSize",
						"invokeOnClose"
					]
				}],
				"size.measure": { actions: ["measureSize"] },
				"animation.end": { actions: ["clearInitial"] }
			}
		}
	},
	implementations: {
		guards: { isOpenControlled: ({ prop: e }) => e("open") != null },
		effects: {
			trackEnterAnimation: ({ send: e, scope: t }) => {
				let n, r = ar(() => {
					let r = pA(t);
					if (!r) return;
					let i = Ea(r).animationName;
					if (!i || i === "none") {
						e({ type: "animation.end" });
						return;
					}
					let a = (t) => {
						Cn(t) === r && e({ type: "animation.end" });
					};
					r.addEventListener("animationend", a), n = () => {
						r.removeEventListener("animationend", a);
					};
				});
				return () => {
					r(), n?.();
				};
			},
			trackExitAnimation: ({ send: e, scope: t }) => {
				let n, r = ar(() => {
					let r = pA(t);
					if (!r) return;
					let i = Ea(r).animationName;
					if (!i || i === "none") {
						e({ type: "animation.end" });
						return;
					}
					let a = (t) => {
						Cn(t) === r && e({ type: "animation.end" });
					};
					r.addEventListener("animationend", a);
					let o = no(r, { animationFillMode: "forwards" });
					n = () => {
						r.removeEventListener("animationend", a), yr(() => o());
					};
				});
				return () => {
					r(), n?.();
				};
			},
			trackTabbableElements: ({ scope: e, prop: t }) => {
				if (!t("collapsedHeight") && !t("collapsedWidth")) return;
				let n = pA(e);
				if (!n) return;
				let r = () => {
					let e = Ca(n).map((e) => ao(e, "inert", ""));
					return () => {
						e.forEach((e) => e());
					};
				}, i = r(), a = bc(n, { callback() {
					i(), i = r();
				} });
				return () => {
					i(), a();
				};
			}
		},
		actions: {
			setInitial: ({ context: e, flush: t }) => {
				t(() => {
					e.set("initial", !0);
				});
			},
			clearInitial: ({ context: e }) => {
				e.set("initial", !1);
			},
			cleanupNode: ({ refs: e }) => {
				e.set("stylesRef", null);
			},
			measureSize: ({ context: e, scope: t }) => {
				let n = pA(t);
				if (!n) return;
				let { height: r, width: i } = n.getBoundingClientRect();
				e.set("size", {
					height: r,
					width: i
				});
			},
			computeSize: ({ refs: e, scope: t, context: n }) => {
				e.get("cleanup")?.();
				let r = ar(() => {
					let e = pA(t);
					if (!e) return;
					let r = e.hidden;
					e.style.animationName = "none", e.style.animationDuration = "0s", e.hidden = !1;
					let i = e.getBoundingClientRect();
					n.set("size", {
						height: i.height,
						width: i.width
					}), n.get("initial") && (e.style.animationName = "", e.style.animationDuration = ""), e.hidden = r;
				});
				e.set("cleanup", r);
			},
			invokeOnOpen: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !0 });
			},
			invokeOnClose: ({ prop: e }) => {
				e("onOpenChange")?.({ open: !1 });
			},
			invokeOnExitComplete: ({ prop: e }) => {
				e("onExitComplete")?.();
			},
			toggleVisibility: ({ prop: e, send: t }) => {
				t({ type: e("open") ? "controlled.open" : "controlled.close" });
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collapsible/use-collapsible.svelte.js
hA = (e) => {
	let t = or(), n = gr(), r = q(!1), i = K(() => {
		let { lazyMount: r, unmountOnExit: i, onExitComplete: a, ...o } = ri(e) || {};
		return {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...o
		};
	}), a = fr(mA, () => B(i)), o = K(() => (
	// ../../node_modules/.pnpm/@zag-js+collapsible@1.43.3/node_modules/@zag-js/collapsible/dist/collapsible.connect.mjs
	function(e, t) {
		let { state: n, send: r, context: i, scope: a, prop: o } = e, s = n.matches("open") || n.matches("closing"), c = n.matches("open"), l = n.matches("closed"), { width: u, height: d } = i.get("size"), f = !!o("disabled"), p = o("collapsedHeight"), m = o("collapsedWidth"), h = p != null, g = m != null, _ = h || g, v = !i.get("initial") && c;
		return {
			disabled: f,
			visible: s,
			open: c,
			measureSize() {
				r({ type: "size.measure" });
			},
			setOpen(e) {
				n.matches("open") !== e && r({ type: e ? "open" : "close" });
			},
			getRootProps() {
				return t.element({
					...lA.root.attrs,
					"data-state": c ? "open" : "closed",
					dir: o("dir"),
					id: uA(a)
				});
			},
			getContentProps() {
				return t.element({
					...lA.content.attrs,
					id: dA(a),
					"data-collapsible": "",
					"data-state": v ? void 0 : c ? "open" : "closed",
					"data-disabled": Z(f),
					"data-has-collapsed-size": Z(_),
					hidden: !s && !_,
					dir: o("dir"),
					style: {
						"--height": di(d),
						"--width": di(u),
						"--collapsed-height": di(p),
						"--collapsed-width": di(m),
						...l && h && {
							overflow: "hidden",
							minHeight: di(p),
							maxHeight: di(p)
						},
						...l && g && {
							overflow: "hidden",
							minWidth: di(m),
							maxWidth: di(m)
						}
					}
				});
			},
			getTriggerProps() {
				return t.element({
					...lA.trigger.attrs,
					id: fA(a),
					dir: o("dir"),
					type: "button",
					"data-state": c ? "open" : "closed",
					"data-disabled": Z(f),
					"aria-controls": dA(a),
					"aria-expanded": s || !1,
					onClick(e) {
						e.defaultPrevented || f || r({ type: c ? "close" : "open" });
					}
				});
			},
			getIndicatorProps() {
				return t.element({
					...lA.indicator.attrs,
					dir: o("dir"),
					"data-state": c ? "open" : "closed",
					"data-disabled": Z(f)
				});
			}
		};
	})(a, En)), s = K(() => ri(e));
	j(() => {
		B(o).visible && Y(r, !0);
	});
	let c = K(() => {
		let { lazyMount: e, unmountOnExit: t } = B(s) || {};
		return !B(o).visible && !B(r) && e || t && !B(o).visible && B(r);
	});
	return () => ({
		...B(o),
		isUnmounted: !!B(c)
	});
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/collapsible/collapsible-root.svelte
gA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"open"
]);
function _A(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "open", 15), s = W(t, gA), c = K(() => cA(s)), l = K(() => o(B(c), 2)), u = K(() => B(l)[0]), d = K(() => B(l)[1]), f = K(() => ({
		...B(u),
		id: B(u).id ?? n,
		open: a(),
		onOpenChange(e) {
			B(u).onOpenChange?.(e), a() !== void 0 && a(e.open);
		}
	})), p = hA(() => B(f)), m = K(() => Q(p().getRootProps(), B(d)));
	return rA(p), X(e, J({ as: "div" }, () => B(m), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get open() {
			return a();
		},
		set open(e) {
			a(e), i();
		}
	});
}
r(_A, {
	ref: {},
	open: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/use-tree-view-context.js
var [vA, yA] = wr({
	name: "TreeViewContext",
	hookName: "useTreeViewContext",
	providerName: "<TreeViewProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/use-tree-view-node-context.js
[bA, xA] = wr({
	name: "TreeViewNodeContext",
	hookName: "useTreeViewNodeContext",
	providerName: "<TreeViewNodeProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/use-tree-view-node-props-context.js
[SA, CA] = wr({
	name: "TreeViewNodePropsContext",
	hookName: "useTreeViewNodePropsContext",
	providerName: "<TreeViewNodePropsProvider />"
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-branch.svelte
wA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function TA(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, wA), a = yA(), o = CA(), s = xA(), c = pa(), l = K(() => Q(a().getBranchProps(o()), r)), u = K(() => a().getBranchContentProps(o()));
	var d = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, f = D(), p = R(f);
	{
		let e = K(() => s().expanded), t = K(() => ({ content: B(u).id })), r = K(c);
		b(p, () => _A, (i, a) => {
			a(i, J({
				get open() {
					return B(e);
				},
				get ids() {
					return B(t);
				}
			}, () => B(r), () => B(l), {
				get ref() {
					return n();
				},
				set ref(e) {
					n(e);
				}
			}));
		});
	}
	return T(e, f), g(d);
}
r(TA, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-branch-content.svelte
var EA = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ej(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, EA), a = yA(), s = CA(), c = K(() => a().getBranchContentProps(s())), l = K(_r), u = K(() => B(l)(B(c), ["hidden", "data-state"])), d = K(() => o(B(u), 2)), f = K(() => B(d)[1]), p = K(() => Q(B(f), r));
	var m = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	}, h = D(), _ = R(h);
	return b(_, () => oA, (e, t) => {
		t(e, J(() => B(p), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}), T(e, h), g(m);
}
r(ej, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-branch-control.svelte
var tj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function nj(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, tj), a = yA(), o = CA(), s = K(() => Q(a().getBranchControlProps(o()), r));
	return X(e, J({ as: "div" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(nj, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-branch-trigger.svelte
var rj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function ij(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, rj), a = yA(), o = CA(), s = K(() => Q(a().getBranchTriggerProps(o()), r));
	return X(e, J({ as: "button" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(ij, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-item.svelte
var aj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function oj(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, aj), a = yA(), o = CA(), s = K(() => Q(a().getItemProps(o()), r));
	return X(e, J({ as: "li" }, () => B(s), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-node-provider.svelte
function sj(e, t) {
	I(t, !0);
	let n = O(t, "node", 7), r = O(t, "indexPath", 7), a = O(t, "children", 7), o = yA(), s = K(() => ({
		node: n(),
		indexPath: r()
	})), c = K(() => o().getNodeState(B(s)));
	bA(() => B(c)), SA(() => B(s));
	var l = {
		get node() {
			return n();
		},
		set node(e) {
			n(e), i();
		},
		get indexPath() {
			return r();
		},
		set indexPath(e) {
			r(e), i();
		},
		get children() {
			return a();
		},
		set children(e) {
			a(e), i();
		}
	}, d = D(), f = R(d);
	return u(f, () => a() ?? v), T(e, d), g(l);
}
r(oj, { ref: {} }, [], [], { mode: "open" }), r(sj, {
	node: {},
	indexPath: {},
	children: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-split-props.js
var cj = _r(), lj = xn("tree-view").parts("branch", "branchContent", "branchControl", "branchIndentGuide", "branchIndicator", "branchText", "branchTrigger", "item", "itemIndicator", "itemText", "label", "nodeCheckbox", "nodeRenameInput", "root", "tree").build(), 
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/tree-view.collection.mjs
uj = (e) => new lc(e);
uj.empty = () => new lc({ rootNode: { children: [] } });
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/tree-view.dom.mjs
var dj = (e) => e.ids?.label ?? `tree:${e.id}:label`, fj = (e, t) => e.ids?.node?.(t) ?? `tree:${e.id}:node:${t}`, pj = (e) => e.ids?.tree ?? `tree:${e.id}:tree`, mj = (e, t) => {
	t != null && e.getById(fj(e, t))?.focus();
}, hj = (e, t) => `tree:${e.id}:rename-input:${t}`, gj = (e, t) => e.getById(hj(e, t));
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/utils/checked-state.mjs
function _j(e, t, n) {
	let r = e.getNodeValue(t);
	if (!e.isBranchNode(t)) return n.includes(r);
	let i = e.getDescendantValues(r), a = i.every((e) => n.includes(e)), o = i.some((e) => n.includes(e));
	return a ? !0 : o ? "indeterminate" : !1;
}
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/tree-view.connect.mjs
var vj = {
	treeLabel: "Tree View",
	renameInputLabel: "Rename tree item"
};
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/utils/expand-branch.mjs
function yj(e, t) {
	let { context: n, prop: r, refs: i } = e;
	if (!r("loadChildren")) {
		n.set("expandedValue", (e) => li(xt(e, ...t)));
		return;
	}
	let a = n.get("loadingStatus"), [o, s] = wt(t, (e) => a[e] === "loaded");
	if (o.length > 0 && n.set("expandedValue", (e) => li(xt(e, ...o))), s.length === 0) return;
	let c = r("collection"), [l, u] = wt(s, (e) => {
		let t = c.findNode(e);
		return c.getNodeChildren(t).length > 0;
	});
	if (l.length > 0 && n.set("expandedValue", (e) => li(xt(e, ...l))), u.length === 0) return;
	n.set("loadingStatus", (e) => ({
		...e,
		...u.reduce((e, t) => ({
			...e,
			[t]: "loading"
		}), {})
	}));
	let d = u.map((e) => {
		let t = c.getIndexPath(e);
		return {
			id: e,
			indexPath: t,
			valuePath: c.getValuePath(t),
			node: c.findNode(e)
		};
	}), f = i.get("pendingAborts"), p = r("loadChildren");
	Tn(p, () => "[zag-js/tree-view] `loadChildren` is required for async expansion");
	let m = d.map(({ id: e, indexPath: t, valuePath: n, node: r }) => {
		let i = f.get(e);
		i && (i.abort(), f.delete(e));
		let a = new AbortController();
		return f.set(e, a), p({
			valuePath: n,
			indexPath: t,
			node: r,
			signal: a.signal
		});
	});
	Promise.allSettled(m).then((e) => {
		let t = [], i = [], a = n.get("loadingStatus"), o = r("collection");
		e.forEach((e, n) => {
			let { id: r, indexPath: s, node: c, valuePath: l } = d[n];
			e.status === "fulfilled" ? (a[r] = "loaded", t.push(r), o = o.replace(s, {
				...c,
				children: e.value
			})) : (f.delete(r), Reflect.deleteProperty(a, r), i.push({
				node: c,
				error: e.reason,
				indexPath: s,
				valuePath: l
			}));
		}), n.set("loadingStatus", a), t.length && (n.set("expandedValue", (e) => li(xt(e, ...t))), r("onLoadChildrenComplete")?.({ collection: o })), i.length && r("onLoadChildrenError")?.({ nodes: i });
	});
}
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/utils/visit-skip.mjs
function bj(e) {
	let { prop: t, context: n } = e;
	return function({ indexPath: e }) {
		return t("collection").getValuePath(e).slice(0, -1).some((e) => !n.get("expandedValue").includes(e));
	};
}
// ../../node_modules/.pnpm/@zag-js+tree-view@1.43.3/node_modules/@zag-js/tree-view/dist/tree-view.machine.mjs
var { and: xj } = it(), Sj = Sn({
	props({ props: e }) {
		return {
			selectionMode: "single",
			collection: uj.empty(),
			typeahead: !0,
			expandOnClick: !0,
			defaultExpandedValue: [],
			defaultSelectedValue: [],
			...e
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getContext: n }) {
		return {
			expandedValue: t(() => ({
				defaultValue: e("defaultExpandedValue"),
				value: e("expandedValue"),
				isEqual: Ct,
				onChange(t) {
					let r = n().get("focusedValue");
					e("onExpandedChange")?.({
						expandedValue: t,
						focusedValue: r,
						get expandedNodes() {
							return e("collection").findNodes(t);
						}
					});
				}
			})),
			selectedValue: t(() => ({
				defaultValue: e("defaultSelectedValue"),
				value: e("selectedValue"),
				isEqual: Ct,
				onChange(t) {
					let r = n().get("focusedValue");
					e("onSelectionChange")?.({
						selectedValue: t,
						focusedValue: r,
						get selectedNodes() {
							return e("collection").findNodes(t);
						}
					});
				}
			})),
			focusedValue: t(() => ({
				defaultValue: e("defaultFocusedValue") || null,
				value: e("focusedValue"),
				onChange(t) {
					e("onFocusChange")?.({
						focusedValue: t,
						get focusedNode() {
							return t ? e("collection").findNode(t) : null;
						}
					});
				}
			})),
			loadingStatus: t(() => ({ defaultValue: {} })),
			checkedValue: t(() => ({
				defaultValue: e("defaultCheckedValue") || [],
				value: e("checkedValue"),
				isEqual: Ct,
				onChange(t) {
					e("onCheckedChange")?.({ checkedValue: t });
				}
			})),
			renamingValue: t(() => ({
				sync: !0,
				defaultValue: null
			}))
		};
	},
	refs() {
		return {
			typeaheadState: { ...tl.defaultOptions },
			pendingAborts: /* @__PURE__ */ new Map()
		};
	},
	computed: {
		isMultipleSelection: ({ prop: e }) => e("selectionMode") === "multiple",
		isTypingAhead: ({ refs: e }) => e.get("typeaheadState").keysSoFar.length > 0,
		visibleNodes: ({ prop: e, context: t }) => {
			let n = [];
			return e("collection").visit({
				skip: bj({
					prop: e,
					context: t
				}),
				onEnter: (e, t) => {
					n.push({
						node: e,
						indexPath: t
					});
				}
			}), n;
		}
	},
	on: {
		"EXPANDED.SET": { actions: ["setExpanded"] },
		"EXPANDED.CLEAR": { actions: ["clearExpanded"] },
		"EXPANDED.ALL": { actions: ["expandAllBranches"] },
		"BRANCH.EXPAND": { actions: ["expandBranches"] },
		"BRANCH.COLLAPSE": { actions: ["collapseBranches"] },
		"SELECTED.SET": { actions: ["setSelected"] },
		"SELECTED.ALL": [{
			guard: xj("isMultipleSelection", "moveFocus"),
			actions: ["selectAllNodes", "focusTreeLastNode"]
		}, {
			guard: "isMultipleSelection",
			actions: ["selectAllNodes"]
		}],
		"SELECTED.CLEAR": { actions: ["clearSelected"] },
		"NODE.SELECT": { actions: ["selectNode"] },
		"NODE.DESELECT": { actions: ["deselectNode"] },
		"CHECKED.TOGGLE": { actions: ["toggleChecked"] },
		"CHECKED.SET": { actions: ["setChecked"] },
		"CHECKED.CLEAR": { actions: ["clearChecked"] },
		"NODE.FOCUS": { actions: ["setFocusedNode"] },
		"NODE.ARROW_DOWN": [{
			guard: xj("isShiftKey", "isMultipleSelection"),
			actions: ["focusTreeNextNode", "extendSelectionToNextNode"]
		}, { actions: ["focusTreeNextNode"] }],
		"NODE.ARROW_UP": [{
			guard: xj("isShiftKey", "isMultipleSelection"),
			actions: ["focusTreePrevNode", "extendSelectionToPrevNode"]
		}, { actions: ["focusTreePrevNode"] }],
		"NODE.ARROW_LEFT": { actions: ["focusBranchNode"] },
		"BRANCH_NODE.ARROW_LEFT": [{
			guard: "isBranchExpanded",
			actions: ["collapseBranch"]
		}, { actions: ["focusBranchNode"] }],
		"BRANCH_NODE.ARROW_RIGHT": [{
			guard: xj("isBranchFocused", "isBranchExpanded"),
			actions: ["focusBranchFirstNode"]
		}, { actions: ["expandBranch"] }],
		"SIBLINGS.EXPAND": { actions: ["expandSiblingBranches"] },
		"NODE.HOME": [{
			guard: xj("isShiftKey", "isMultipleSelection"),
			actions: ["extendSelectionToFirstNode", "focusTreeFirstNode"]
		}, { actions: ["focusTreeFirstNode"] }],
		"NODE.END": [{
			guard: xj("isShiftKey", "isMultipleSelection"),
			actions: ["extendSelectionToLastNode", "focusTreeLastNode"]
		}, { actions: ["focusTreeLastNode"] }],
		"NODE.CLICK": [
			{
				guard: xj("isCtrlKey", "isMultipleSelection"),
				actions: ["toggleNodeSelection"]
			},
			{
				guard: xj("isShiftKey", "isMultipleSelection"),
				actions: ["extendSelectionToNode"]
			},
			{ actions: ["selectNode"] }
		],
		"BRANCH_NODE.CLICK": [
			{
				guard: xj("isCtrlKey", "isMultipleSelection"),
				actions: ["toggleNodeSelection"]
			},
			{
				guard: xj("isShiftKey", "isMultipleSelection"),
				actions: ["extendSelectionToNode"]
			},
			{
				guard: "expandOnClick",
				actions: ["selectNode", "toggleBranchNode"]
			},
			{ actions: ["selectNode"] }
		],
		"BRANCH_TOGGLE.CLICK": { actions: ["toggleBranchNode"] },
		"TREE.TYPEAHEAD": { actions: ["focusMatchedNode"] }
	},
	exit: ["clearPendingAborts"],
	states: {
		idle: { on: { "NODE.RENAME": {
			target: "renaming",
			actions: ["setRenamingValue"]
		} } },
		renaming: {
			entry: ["syncRenameInput", "focusRenameInput"],
			on: {
				"RENAME.SUBMIT": {
					guard: "isRenameLabelValid",
					target: "idle",
					actions: ["submitRenaming"]
				},
				"RENAME.CANCEL": {
					target: "idle",
					actions: ["cancelRenaming"]
				}
			}
		}
	},
	implementations: {
		guards: {
			isBranchFocused: ({ context: e, event: t }) => e.get("focusedValue") === t.id,
			isBranchExpanded: ({ context: e, event: t }) => e.get("expandedValue").includes(t.id),
			isShiftKey: ({ event: e }) => e.shiftKey,
			isCtrlKey: ({ event: e }) => e.ctrlKey,
			hasSelectedItems: ({ context: e }) => e.get("selectedValue").length > 0,
			isMultipleSelection: ({ prop: e }) => e("selectionMode") === "multiple",
			moveFocus: ({ event: e }) => !!e.moveFocus,
			expandOnClick: ({ prop: e }) => !!e("expandOnClick"),
			isRenameLabelValid: ({ event: e }) => e.label.trim() !== ""
		},
		actions: {
			selectNode({ context: e, event: t }) {
				let n = t.id || t.value;
				e.set("selectedValue", (e) => n == null ? e : !t.isTrusted && oi(n) ? e.concat(...n) : [oi(n) ? an(n) : n].filter(Boolean));
			},
			deselectNode({ context: e, event: t }) {
				let n = fn(t.id || t.value);
				e.set("selectedValue", (e) => nn(e, ...n));
			},
			setFocusedNode({ context: e, event: t }) {
				e.set("focusedValue", t.id);
			},
			clearFocusedNode({ context: e }) {
				e.set("focusedValue", null);
			},
			clearSelectedItem({ context: e }) {
				e.set("selectedValue", []);
			},
			toggleBranchNode({ context: e, event: t, action: n }) {
				n(e.get("expandedValue").includes(t.id) ? ["collapseBranch"] : ["expandBranch"]);
			},
			expandBranch(e) {
				let { event: t } = e;
				yj(e, [t.id]);
			},
			expandBranches(e) {
				let { context: t, event: n } = e, r = fn(n.value);
				yj(e, _t(r, t.get("expandedValue")));
			},
			collapseBranch({ context: e, event: t }) {
				e.set("expandedValue", (e) => nn(e, t.id));
			},
			collapseBranches(e) {
				let { context: t, event: n } = e, r = fn(n.value);
				t.set("expandedValue", (e) => nn(e, ...r));
			},
			setExpanded({ context: e, event: t }) {
				oi(t.value) && e.set("expandedValue", t.value);
			},
			clearExpanded({ context: e }) {
				e.set("expandedValue", []);
			},
			setSelected({ context: e, event: t }) {
				oi(t.value) && e.set("selectedValue", t.value);
			},
			clearSelected({ context: e }) {
				e.set("selectedValue", []);
			},
			focusTreeFirstNode(e) {
				let { prop: t, scope: n } = e, r = t("collection"), i = r.getFirstNode(void 0, { skip: bj(e) });
				if (!i) return;
				let a = r.getNodeValue(i);
				Cj(e, a) ? ar(() => mj(n, a)) : mj(n, a);
			},
			focusTreeLastNode(e) {
				let { prop: t, scope: n } = e, r = t("collection"), i = r.getLastNode(void 0, { skip: bj(e) }), a = r.getNodeValue(i);
				Cj(e, a) ? ar(() => mj(n, a)) : mj(n, a);
			},
			focusBranchFirstNode(e) {
				let { event: t, prop: n, scope: r } = e, i = n("collection"), a = i.findNode(t.id), o = i.getFirstNode(a, { skip: bj(e) });
				if (!o) return;
				let s = i.getNodeValue(o);
				Cj(e, s) ? ar(() => mj(r, s)) : mj(r, s);
			},
			focusTreeNextNode(e) {
				let { event: t, prop: n, scope: r } = e, i = n("collection"), a = i.getNextNode(t.id, { skip: bj(e) });
				if (!a) return;
				let o = i.getNodeValue(a);
				Cj(e, o) ? ar(() => mj(r, o)) : mj(r, o);
			},
			focusTreePrevNode(e) {
				let { event: t, prop: n, scope: r } = e, i = n("collection"), a = i.getPreviousNode(t.id, { skip: bj(e) });
				if (!a) return;
				let o = i.getNodeValue(a);
				Cj(e, o) ? ar(() => mj(r, o)) : mj(r, o);
			},
			focusBranchNode(e) {
				let { event: t, prop: n, scope: r } = e, i = n("collection"), a = i.getParentNode(t.id), o = a ? i.getNodeValue(a) : void 0;
				o && (Cj(e, o) ? ar(() => mj(r, o)) : mj(r, o));
			},
			selectAllNodes({ context: e, prop: t }) {
				e.set("selectedValue", t("collection").getValues());
			},
			focusMatchedNode(e) {
				let { context: t, prop: n, refs: r, event: i, scope: a, computed: o } = e, s = tl(o("visibleNodes").map(({ node: e }) => ({
					textContent: n("collection").stringifyNode(e),
					id: n("collection").getNodeValue(e)
				})), {
					state: r.get("typeaheadState"),
					activeId: t.get("focusedValue"),
					key: i.key
				});
				s?.id && (Cj(e, s.id) ? ar(() => mj(a, s.id)) : mj(a, s.id));
			},
			toggleNodeSelection({ context: e, event: t }) {
				let n = sn(e.get("selectedValue"), t.id);
				e.set("selectedValue", n);
			},
			expandAllBranches(e) {
				let { context: t, prop: n } = e, r = n("collection").getBranchValues();
				yj(e, _t(r, t.get("expandedValue")));
			},
			expandSiblingBranches(e) {
				let { context: t, event: n, prop: r } = e, i = r("collection"), a = i.getIndexPath(n.id);
				if (!a) return;
				let o = i.getSiblingNodes(a).map((e) => i.getNodeValue(e));
				yj(e, _t(o, t.get("expandedValue")));
			},
			extendSelectionToNode(e) {
				let { context: t, event: n, prop: r, computed: i } = e, a = r("collection"), o = lr(t.get("selectedValue")) || a.getNodeValue(a.getFirstNode()), s = n.id, c = [o, s], l = 0;
				i("visibleNodes").forEach(({ node: e }) => {
					let t = a.getNodeValue(e);
					l === 1 && c.push(t), (t === o || t === s) && l++;
				}), t.set("selectedValue", li(c));
			},
			extendSelectionToNextNode(e) {
				let { context: t, event: n, prop: r } = e, i = r("collection"), a = i.getNextNode(n.id, { skip: bj(e) });
				if (!a) return;
				let o = new Set(t.get("selectedValue")), s = i.getNodeValue(a);
				s != null && (o.has(n.id) && o.has(s) ? o.delete(n.id) : o.has(s) || o.add(s), t.set("selectedValue", Array.from(o)));
			},
			extendSelectionToPrevNode(e) {
				let { context: t, event: n, prop: r } = e, i = r("collection"), a = i.getPreviousNode(n.id, { skip: bj(e) });
				if (!a) return;
				let o = new Set(t.get("selectedValue")), s = i.getNodeValue(a);
				s != null && (o.has(n.id) && o.has(s) ? o.delete(n.id) : o.has(s) || o.add(s), t.set("selectedValue", Array.from(o)));
			},
			extendSelectionToFirstNode(e) {
				let { context: t, prop: n } = e, r = n("collection"), i = lr(t.get("selectedValue")), a = [];
				r.visit({
					skip: bj(e),
					onEnter: (e) => {
						let t = r.getNodeValue(e);
						if (a.push(t), t === i) return "stop";
					}
				}), t.set("selectedValue", a);
			},
			extendSelectionToLastNode(e) {
				let { context: t, prop: n } = e, r = n("collection"), i = lr(t.get("selectedValue")), a = [], o = !1;
				r.visit({
					skip: bj(e),
					onEnter: (e) => {
						let t = r.getNodeValue(e);
						t === i && (o = !0), o && a.push(t);
					}
				}), t.set("selectedValue", a);
			},
			clearPendingAborts({ refs: e }) {
				let t = e.get("pendingAborts");
				t.forEach((e) => e.abort()), t.clear();
			},
			toggleChecked({ context: e, event: t, prop: n }) {
				let r = n("collection");
				e.set("checkedValue", (e) => t.isBranch ? function(e, t, n) {
					let r = e.getDescendantValues(t), i = r.every((e) => n.includes(e));
					return li(i ? nn(n, ...r) : xt(n, ...r));
				}(r, t.value, e) : sn(e, t.value));
			},
			setChecked({ context: e, event: t }) {
				e.set("checkedValue", t.value);
			},
			clearChecked({ context: e }) {
				e.set("checkedValue", []);
			},
			setRenamingValue({ context: e, event: t, prop: n }) {
				e.set("renamingValue", t.value);
				let r = n("onRenameStart");
				if (r) {
					let e = n("collection"), i = e.getIndexPath(t.value);
					if (i) {
						let n = e.at(i);
						n && r({
							value: t.value,
							node: n,
							indexPath: i
						});
					}
				}
			},
			submitRenaming({ context: e, event: t, prop: n, scope: r }) {
				let i = e.get("renamingValue");
				if (!i) return;
				let a = n("collection").getIndexPath(i);
				if (!a) return;
				let o = t.label.trim(), s = n("onBeforeRename");
				s && !s({
					value: i,
					label: o,
					indexPath: a
				}) || n("onRenameComplete")?.({
					value: i,
					label: o,
					indexPath: a
				}), e.set("renamingValue", null), mj(r, i);
			},
			cancelRenaming({ context: e, scope: t }) {
				let n = e.get("renamingValue");
				e.set("renamingValue", null), n && mj(t, n);
			},
			syncRenameInput({ context: e, scope: t, prop: n }) {
				let r = e.get("renamingValue");
				if (!r) return;
				let i = n("collection"), a = i.findNode(r);
				if (!a) return;
				let o = i.stringifyNode(a);
				hc(gj(t, r), o);
			},
			focusRenameInput({ context: e, scope: t }) {
				let n = e.get("renamingValue");
				if (!n) return;
				let r = gj(t, n);
				r && (r.focus(), r.select());
			}
		}
	}
});
function Cj(e, t) {
	let { prop: n, scope: r, computed: i } = e, a = n("scrollToIndexFn");
	if (!a) return !1;
	let o = n("collection"), s = i("visibleNodes");
	for (let e = 0; e < s.length; e++) {
		let { node: n, indexPath: i } = s[e];
		if (o.getNodeValue(n) === t) return a({
			index: e,
			node: n,
			indexPath: i,
			getElement: () => r.getById(fj(r, t))
		}), !0;
	}
	return !1;
}
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/use-tree-view.svelte.js
var wj = (e) => {
	let t = or(), n = gr(), r = K(() => {
		let r = ri(e);
		return pr(r, ["id"]), {
			dir: n().dir,
			getRootNode: t().getRootNode,
			...r
		};
	}), i = fr(Sj, () => B(r)), a = K(() => function(e, t) {
		let { context: n, scope: r, computed: i, prop: a, send: o } = e, s = a("collection"), c = nr(vj, a("translations")), l = Array.from(n.get("expandedValue")), u = Array.from(n.get("selectedValue")), d = Array.from(n.get("checkedValue")), f = i("isTypingAhead"), p = n.get("focusedValue"), m = n.get("loadingStatus"), h = n.get("renamingValue"), g = s.getFirstNode(void 0, { skip: ({ indexPath: e }) => s.getValuePath(e).slice(0, -1).some((e) => !l.includes(e)) }), _ = g ? s.getNodeValue(g) : null;
		function v(e) {
			let { node: t, indexPath: n } = e, i = s.getNodeValue(t);
			return {
				id: fj(r, i),
				value: i,
				indexPath: n,
				valuePath: s.getValuePath(n),
				disabled: !!t.disabled,
				focused: p == null ? _ === i : p === i,
				selected: u.includes(i),
				expanded: l.includes(i),
				loading: m[i] === "loading",
				depth: n.length,
				isBranch: s.isBranchNode(t),
				renaming: h === i,
				get checked() {
					return _j(s, t, d);
				}
			};
		}
		return {
			collection: s,
			expandedValue: l,
			selectedValue: u,
			checkedValue: d,
			toggleChecked(e, t) {
				o({
					type: "CHECKED.TOGGLE",
					value: e,
					isBranch: t
				});
			},
			setChecked(e) {
				o({
					type: "CHECKED.SET",
					value: e
				});
			},
			clearChecked() {
				o({ type: "CHECKED.CLEAR" });
			},
			getCheckedMap() {
				return function(e, t) {
					let n = /* @__PURE__ */ new Map();
					return e.visit({ onEnter: (r) => {
						let i = e.getNodeValue(r), a = e.isBranchNode(r), o = _j(e, r, t);
						n.set(i, {
							type: a ? "branch" : "leaf",
							checked: o
						});
					} }), n;
				}(s, d);
			},
			expand(e) {
				o({
					type: e ? "BRANCH.EXPAND" : "EXPANDED.ALL",
					value: e
				});
			},
			collapse(e) {
				o({
					type: e ? "BRANCH.COLLAPSE" : "EXPANDED.CLEAR",
					value: e
				});
			},
			deselect(e) {
				o({
					type: e ? "NODE.DESELECT" : "SELECTED.CLEAR",
					value: e
				});
			},
			select(e) {
				o({
					type: e ? "NODE.SELECT" : "SELECTED.ALL",
					value: e,
					isTrusted: !1
				});
			},
			getVisibleNodes() {
				return i("visibleNodes");
			},
			focus(e) {
				mj(r, e);
			},
			selectParent(e) {
				let t = s.getParentNode(e);
				if (!t) return;
				let n = xt(u, s.getNodeValue(t));
				o({
					type: "SELECTED.SET",
					value: n,
					src: "select.parent"
				});
			},
			expandParent(e) {
				let t = s.getParentNode(e);
				if (!t) return;
				let n = xt(l, s.getNodeValue(t));
				o({
					type: "EXPANDED.SET",
					value: n,
					src: "expand.parent"
				});
			},
			setExpandedValue(e) {
				let t = li(e);
				o({
					type: "EXPANDED.SET",
					value: t
				});
			},
			setSelectedValue(e) {
				let t = li(e);
				o({
					type: "SELECTED.SET",
					value: t
				});
			},
			startRenaming(e) {
				o({
					type: "NODE.RENAME",
					value: e
				});
			},
			submitRenaming(e, t) {
				o({
					type: "RENAME.SUBMIT",
					value: e,
					label: t
				});
			},
			cancelRenaming() {
				o({ type: "RENAME.CANCEL" });
			},
			getRootProps() {
				return t.element({
					...lj.root.attrs,
					id: ((e) => e.ids?.root ?? `tree:${e.id}:root`)(r),
					dir: a("dir")
				});
			},
			getLabelProps() {
				return t.element({
					...lj.label.attrs,
					id: dj(r),
					dir: a("dir")
				});
			},
			getTreeProps() {
				return t.element({
					...lj.tree.attrs,
					id: pj(r),
					dir: a("dir"),
					role: "tree",
					"aria-label": c.treeLabel,
					"aria-labelledby": dj(r),
					"aria-multiselectable": a("selectionMode") === "multiple" || void 0,
					tabIndex: -1,
					onKeyDown(e) {
						if (e.defaultPrevented || pn(e)) return;
						let t = Cn(e);
						if (Tt(t)) return;
						let n = t?.closest("[data-part=branch-control], [data-part=item]");
						if (!n) return;
						let r = n.dataset.value;
						if (r == null) {
							console.warn("[zag-js/tree-view] Node id not found for node", n);
							return;
						}
						let i = n.matches("[data-part=branch-control]"), c = {
							ArrowDown(e) {
								St(e) || (e.preventDefault(), o({
									type: "NODE.ARROW_DOWN",
									id: r,
									shiftKey: e.shiftKey
								}));
							},
							ArrowUp(e) {
								St(e) || (e.preventDefault(), o({
									type: "NODE.ARROW_UP",
									id: r,
									shiftKey: e.shiftKey
								}));
							},
							ArrowLeft(e) {
								St(e) || n.dataset.disabled || (e.preventDefault(), o({
									type: i ? "BRANCH_NODE.ARROW_LEFT" : "NODE.ARROW_LEFT",
									id: r
								}));
							},
							ArrowRight(e) {
								i && !n.dataset.disabled && (e.preventDefault(), o({
									type: "BRANCH_NODE.ARROW_RIGHT",
									id: r
								}));
							},
							Home(e) {
								St(e) || (e.preventDefault(), o({
									type: "NODE.HOME",
									id: r,
									shiftKey: e.shiftKey
								}));
							},
							End(e) {
								St(e) || (e.preventDefault(), o({
									type: "NODE.END",
									id: r,
									shiftKey: e.shiftKey
								}));
							},
							Space(e) {
								n.dataset.disabled || (f ? o({
									type: "TREE.TYPEAHEAD",
									key: e.key
								}) : c.Enter?.(e));
							},
							Enter(e) {
								n.dataset.disabled || _n(t) && St(e) || (o({
									type: i ? "BRANCH_NODE.CLICK" : "NODE.CLICK",
									id: r,
									src: "keyboard"
								}), _n(t) || e.preventDefault());
							},
							"*"(e) {
								n.dataset.disabled || (e.preventDefault(), o({
									type: "SIBLINGS.EXPAND",
									id: r
								}));
							},
							a(e) {
								e.metaKey && !n.dataset.disabled && (e.preventDefault(), o({
									type: "SELECTED.ALL",
									moveFocus: !0
								}));
							},
							F2(e) {
								if (n.dataset.disabled) return;
								let t = a("canRename");
								if (!t) return;
								let i = s.getIndexPath(r);
								if (i) {
									let e = s.at(i);
									if (e && !t(e, i)) return;
								}
								e.preventDefault(), o({
									type: "NODE.RENAME",
									value: r
								});
							}
						}, l = c[bn(e, { dir: a("dir") })];
						l ? l(e) : tl.isValidEvent(e) && (o({
							type: "TREE.TYPEAHEAD",
							key: e.key,
							id: r
						}), e.preventDefault());
					}
				});
			},
			getNodeState: v,
			getItemProps(e) {
				let n = v(e);
				return t.element({
					...lj.item.attrs,
					id: n.id,
					dir: a("dir"),
					"data-ownedby": pj(r),
					"data-path": e.indexPath.join("/"),
					"data-value": n.value,
					tabIndex: n.focused ? 0 : -1,
					"data-focus": Z(n.focused),
					role: "treeitem",
					"aria-current": n.selected ? "true" : void 0,
					"aria-selected": n.disabled ? void 0 : n.selected,
					"data-selected": Z(n.selected),
					"aria-disabled": un(n.disabled),
					"data-disabled": Z(n.disabled),
					"data-renaming": Z(n.renaming),
					"data-checked": Z(n.checked === !0),
					"data-indeterminate": Z(n.checked === "indeterminate"),
					"aria-level": n.depth,
					"data-depth": n.depth,
					style: { "--depth": n.depth },
					onFocus(e) {
						e.stopPropagation(), o({
							type: "NODE.FOCUS",
							id: n.value
						});
					},
					onClick(e) {
						if (n.disabled || !hn(e) || _n(e.currentTarget) && St(e)) return;
						let t = e.metaKey || e.ctrlKey;
						o({
							type: "NODE.CLICK",
							id: n.value,
							shiftKey: e.shiftKey,
							ctrlKey: t
						}), e.stopPropagation(), _n(e.currentTarget) || e.preventDefault();
					}
				});
			},
			getItemTextProps(e) {
				let n = v(e);
				return t.element({
					...lj.itemText.attrs,
					"data-disabled": Z(n.disabled),
					"data-selected": Z(n.selected),
					"data-focus": Z(n.focused)
				});
			},
			getItemIndicatorProps(e) {
				let n = v(e);
				return t.element({
					...lj.itemIndicator.attrs,
					"aria-hidden": !0,
					"data-disabled": Z(n.disabled),
					"data-selected": Z(n.selected),
					"data-focus": Z(n.focused),
					hidden: !n.selected
				});
			},
			getBranchProps(e) {
				let n = v(e);
				return t.element({
					...lj.branch.attrs,
					"data-depth": n.depth,
					dir: a("dir"),
					"data-branch": n.value,
					role: "treeitem",
					"data-ownedby": pj(r),
					"data-value": n.value,
					"aria-level": n.depth,
					"aria-selected": n.disabled ? void 0 : n.selected,
					"data-path": e.indexPath.join("/"),
					"data-selected": Z(n.selected),
					"aria-expanded": n.expanded,
					"data-state": n.expanded ? "open" : "closed",
					"aria-disabled": un(n.disabled),
					"data-disabled": Z(n.disabled),
					"data-loading": Z(n.loading),
					"aria-busy": un(n.loading),
					style: { "--depth": n.depth }
				});
			},
			getBranchIndicatorProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchIndicator.attrs,
					"aria-hidden": !0,
					"data-state": n.expanded ? "open" : "closed",
					"data-disabled": Z(n.disabled),
					"data-selected": Z(n.selected),
					"data-focus": Z(n.focused),
					"data-loading": Z(n.loading)
				});
			},
			getBranchTriggerProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchTrigger.attrs,
					role: "button",
					dir: a("dir"),
					"data-disabled": Z(n.disabled),
					"data-state": n.expanded ? "open" : "closed",
					"data-value": n.value,
					"data-loading": Z(n.loading),
					disabled: n.loading,
					onClick(e) {
						n.disabled || n.loading || (o({
							type: "BRANCH_TOGGLE.CLICK",
							id: n.value
						}), e.stopPropagation());
					}
				});
			},
			getBranchControlProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchControl.attrs,
					role: "button",
					id: n.id,
					dir: a("dir"),
					tabIndex: n.focused ? 0 : -1,
					"data-path": e.indexPath.join("/"),
					"data-state": n.expanded ? "open" : "closed",
					"data-disabled": Z(n.disabled),
					"data-selected": Z(n.selected),
					"data-focus": Z(n.focused),
					"data-renaming": Z(n.renaming),
					"data-checked": Z(n.checked === !0),
					"data-indeterminate": Z(n.checked === "indeterminate"),
					"data-value": n.value,
					"data-depth": n.depth,
					"data-loading": Z(n.loading),
					"aria-busy": un(n.loading),
					onFocus(e) {
						o({
							type: "NODE.FOCUS",
							id: n.value
						}), e.stopPropagation();
					},
					onClick(e) {
						if (n.disabled || n.loading || !hn(e) || _n(e.currentTarget) && St(e)) return;
						let t = e.metaKey || e.ctrlKey;
						o({
							type: "BRANCH_NODE.CLICK",
							id: n.value,
							shiftKey: e.shiftKey,
							ctrlKey: t
						}), e.stopPropagation();
					}
				});
			},
			getBranchTextProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchText.attrs,
					dir: a("dir"),
					"data-disabled": Z(n.disabled),
					"data-state": n.expanded ? "open" : "closed",
					"data-loading": Z(n.loading)
				});
			},
			getBranchContentProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchContent.attrs,
					role: "group",
					dir: a("dir"),
					"data-state": n.expanded ? "open" : "closed",
					"data-depth": n.depth,
					"data-path": e.indexPath.join("/"),
					"data-value": n.value,
					hidden: !n.expanded
				});
			},
			getBranchIndentGuideProps(e) {
				let n = v(e);
				return t.element({
					...lj.branchIndentGuide.attrs,
					"data-depth": n.depth
				});
			},
			getNodeCheckboxProps(e) {
				let n = v(e), r = n.checked;
				return t.element({
					...lj.nodeCheckbox.attrs,
					tabIndex: -1,
					role: "checkbox",
					"data-state": r === !0 ? "checked" : r === !1 ? "unchecked" : "indeterminate",
					"aria-checked": r === !0 ? "true" : r === !1 ? "false" : "mixed",
					"data-disabled": Z(n.disabled),
					onClick(e) {
						e.defaultPrevented || n.disabled || hn(e) && (o({
							type: "CHECKED.TOGGLE",
							value: n.value,
							isBranch: n.isBranch
						}), e.stopPropagation(), e.currentTarget.closest("[role=treeitem]")?.focus({ preventScroll: !0 }));
					}
				});
			},
			getNodeRenameInputProps(e) {
				let n = v(e);
				return t.input({
					...lj.nodeRenameInput.attrs,
					id: hj(r, n.value),
					type: "text",
					"aria-label": c.renameInputLabel,
					hidden: !n.renaming,
					onKeyDown(e) {
						pn(e) || (e.key === "Escape" && (o({ type: "RENAME.CANCEL" }), e.preventDefault()), e.key === "Enter" && (o({
							type: "RENAME.SUBMIT",
							label: e.currentTarget.value
						}), e.preventDefault()), e.stopPropagation());
					},
					onBlur(e) {
						o({
							type: "RENAME.SUBMIT",
							label: e.currentTarget.value
						});
					}
				});
			}
		};
	}(i, En));
	return () => B(a);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-root.svelte
Tj = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"expandedValue",
	"selectedValue",
	"focusedValue",
	"checkedValue"
]);
function Ej(e, t) {
	let n = M();
	I(t, !0);
	let r = O(t, "ref", 15, null), a = O(t, "expandedValue", 15), s = O(t, "selectedValue", 15), c = O(t, "focusedValue", 15), l = O(t, "checkedValue", 15), u = W(t, Tj), d = K(() => fa(u)), f = K(() => o(B(d), 2)), p = K(() => B(f)[0]), m = K(() => B(f)[1]), h = K(() => function(e) {
		return cj(e, /* @__PURE__ */ "canRename.checkedValue.collection.defaultCheckedValue.defaultExpandedValue.defaultFocusedValue.defaultSelectedValue.expandedValue.expandOnClick.focusedValue.id.ids.loadChildren.onBeforeRename.onCheckedChange.onExpandedChange.onFocusChange.onLoadChildrenComplete.onLoadChildrenError.onRenameComplete.onRenameStart.onSelectionChange.selectedValue.selectionMode.translations.typeahead.scrollToIndexFn".split("."));
	}(B(m))), _ = K(() => o(B(h), 2)), v = K(() => B(_)[0]), y = K(() => B(_)[1]), b = K(() => ({
		...B(v),
		id: B(v).id ?? n,
		selectedValue: s(),
		expandedValue: a(),
		focusedValue: c(),
		checkedValue: l(),
		onExpandedChange: (e) => {
			B(v).onExpandedChange?.(e), a(e.expandedValue);
		},
		onFocusChange: (e) => {
			B(v).onFocusChange?.(e), c(e.focusedValue);
		},
		onSelectionChange: (e) => {
			B(v).onSelectionChange?.(e), s(e.selectedValue);
		},
		onCheckedChange: (e) => {
			B(v).onCheckedChange?.(e), l(e.checkedValue);
		}
	})), x = wj(() => B(b)), S = K(() => Q(x().getRootProps(), B(y)));
	return vA(x), Sa(() => B(p)), X(e, J({ as: "div" }, () => B(S), {
		get ref() {
			return r();
		},
		set ref(e) {
			r(e);
		}
	})), g({
		get ref() {
			return r();
		},
		set ref(e = null) {
			r(e), i();
		},
		get expandedValue() {
			return a();
		},
		set expandedValue(e) {
			a(e), i();
		},
		get selectedValue() {
			return s();
		},
		set selectedValue(e) {
			s(e), i();
		},
		get focusedValue() {
			return c();
		},
		set focusedValue(e) {
			c(e), i();
		},
		get checkedValue() {
			return l();
		},
		set checkedValue(e) {
			l(e), i();
		}
	});
}
r(Ej, {
	ref: {},
	expandedValue: {},
	selectedValue: {},
	focusedValue: {},
	checkedValue: {}
}, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/tree-view/tree-view-tree.svelte
var eM = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function tM(e, t) {
	I(t, !0);
	let n = O(t, "ref", 15, null), r = W(t, eM), a = yA(), o = K(() => Q(a().getTreeProps(), r));
	return X(e, J({ as: "div" }, () => B(o), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), g({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), i();
		}
	});
}
r(tM, { ref: {} }, [], [], { mode: "open" });
// src/kit/TreePicker.svelte
function nM(e, t) {
	return e.filter((e) => t.has(e.node.id)).map((e) => ({
		...e,
		children: nM(e.children, t)
	}));
}
var rM = t("<svg viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"></path></svg>"), iM = n("<span class=\"spacer svelte-wzhqq0\" aria-hidden=\"true\"></span>"), aM = t("<svg viewBox=\"0 0 24 24\" width=\"10\" height=\"10\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 6 9 17l-5-5\"></path></svg>"), oM = n("<span part=\"check\" aria-hidden=\"true\"><!></span>"), sM = n("<span part=\"ancestry\"> </span>"), cM = n("<code part=\"code\"> </code>"), lM = n("<span part=\"archived\"> </span>"), uM = n("<!> <!> <span class=\"label svelte-wzhqq0\"> </span> <!> <!> <!>", 1), dM = n("<af-tooltip><!></af-tooltip>", 2), fM = n("<!> <!>", 1), pM = n("<span id=\"af-described\" hidden=\"\"> </span>"), mM = n("<span class=\"af-chip secondary\" part=\"chip\"><span> </span> <button type=\"button\" part=\"remove\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></span>"), hM = n("<button type=\"button\" part=\"clear\" class=\"af-button ghost icon xs\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button>"), gM = n("<div part=\"control\" data-scope=\"combobox\" data-part=\"control\"><!> <input part=\"input\" data-scope=\"combobox\" data-part=\"input\" role=\"combobox\" aria-haspopup=\"tree\" aria-controls=\"af-tree\" autocomplete=\"off\" spellcheck=\"false\"/> <!></div>"), _M = n("<div part=\"loading\"> </div>"), vM = n("<button type=\"button\" part=\"load-more\"> </button>"), yM = n("<div part=\"empty\"> </div>"), bM = n("<div class=\"af-kit\"><!> <!></div>"), xM = n("<!> <!> <!>", 1), SM = {
	hash: "svelte-wzhqq0",
	code: ":host {display:inline-block;max-width:100%;vertical-align:middle;}af-tooltip.svelte-wzhqq0 {display:block;}[data-scope='popover'][data-part='anchor'] {display:block;}[data-scope='popover'][data-part='positioner'][popover] {inset:auto;margin:0;padding:0;border:0;background:transparent;overflow:visible;}[data-scope='popover'][data-part='content'] {display:flex;flex-direction:column;box-sizing:border-box;width:var(--reference-width, auto);max-height:256px;padding:6px;outline:none;}[data-scope='tree-view'][data-part='tree'], [data-scope='tree-view'][data-part='branch'], [data-scope='tree-view'][data-part='branch-content'] {display:flex;flex-direction:column;gap:2px;margin:0;padding:0;outline:none;}[data-scope='tree-view'][data-part='branch-content'][hidden] {display:none;}[part~='node'] {display:flex;box-sizing:border-box;align-items:center;gap:8px;height:32px;min-height:0;padding-right:8px;border:0 solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));font-size:12.5px;line-height:1.5;outline:none;cursor:pointer;-webkit-user-select:none;user-select:none;}\n  @media (hover: hover) {[part~='node']:hover {background-color:var(--k-muted-bg);} }[part~='node']:focus-visible {box-shadow:0 0 0 2px var(--k-focus-ring);}[part~='node'][data-selected]:not([aria-disabled='true']) {background-color:var(--k-accent);color:var(--k-accent-fg);font-weight:600;}[part~='node'][data-archived]:not([data-selected]) {font-style:italic;}[part~='node'][aria-disabled='true'] {color:color-mix(in oklab, var(--k-muted) 70%, transparent);cursor:not-allowed;}\n  @media (hover: hover) {[part~='node'][aria-disabled='true']:hover {background-color:transparent;} }[part~='toggle'] {display:grid;flex:none;place-items:center;width:16px;height:16px;padding:0;border:0;border-radius:0.25rem;background:transparent;color:var(--k-muted);cursor:pointer;}[part~='toggle'] svg {transition:transform 150ms cubic-bezier(0.4, 0, 0.2, 1);}[part~='toggle'][data-state='open'] svg {transform:rotate(90deg);}.spacer.svelte-wzhqq0 {flex:none;width:16px;height:16px;}[part~='check'] {display:grid;flex:none;box-sizing:border-box;place-items:center;width:14px;height:14px;border:1px solid var(--k-input);border-radius:4px;background-color:var(--k-surface);}[part~='check'][data-state='on'] {border-color:var(--k-primary);background-color:var(--k-primary);color:var(--k-primary-fg);}.label.svelte-wzhqq0 {overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}[part~='ancestry'] {min-width:0;overflow:hidden;color:var(--k-muted);font-size:11px;font-style:normal;font-weight:400;text-overflow:ellipsis;white-space:nowrap;}[part~='code'] {flex:none;margin-left:auto;color:var(--k-muted);font-family:var(--af-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);font-size:10.5px;font-style:normal;font-weight:400;}[part~='archived'] {display:inline-flex;flex:none;box-sizing:border-box;align-items:center;height:18px;margin-left:auto;padding:0 6px;border:1px solid var(--k-line);border-radius:calc(infinity * 1px);background-color:var(--k-muted-bg);color:var(--k-muted);font-size:10px;font-style:normal;font-weight:600;}[part~='code'] + [part~='archived'] {margin-left:0;}[part~='loading'], [part~='empty'] {padding:20px 12px;color:var(--k-muted);font-size:12px;line-height:1.5;text-align:center;}[part~='load-more'] {display:flex;box-sizing:border-box;align-items:center;width:100%;height:32px;margin:2px 0 0;padding:0 8px;border:0;border-radius:max(0px, calc(var(--k-radius) - 2px));background:transparent;color:inherit;font:inherit;font-size:12.5px;text-align:start;outline:none;cursor:pointer;}\n  @media (hover: hover) {[part~='load-more']:hover {background-color:var(--k-muted-bg);} }[part~='load-more']:focus-visible {box-shadow:0 0 0 2px var(--k-focus-ring);}\n  @media (prefers-reduced-motion: reduce) {[part~='toggle'] svg {transition:none;} }\n  @media (forced-colors: active) {[part~='node']:focus-visible, [part~='load-more']:focus-visible {outline:2px solid;outline-offset:-2px;}[part~='node'][data-selected]:not([aria-disabled='true']) {forced-color-adjust:none;background-color:Highlight;color:HighlightText;}\n  }"
};
function CM(e, t) {
	I(t, !0), l(e, SM);
	let n = (e, t = v) => {
		let n = K(() => t().node), r = K(() => B(W).includes(B(n).id));
		var i = uM(), a = R(i), o = (e) => {
			var t = D(), n = R(t);
			b(n, () => ij, (e, t) => {
				t(e, {
					part: "toggle",
					tabindex: -1,
					"aria-hidden": "true",
					children: (e, t) => {
						var n = rM();
						T(e, n);
					},
					$$slots: { default: !0 }
				});
			}), T(e, t);
		}, s = (e) => {
			var t = iM();
			T(e, t);
		};
		w(a, (e) => {
			t().children.length ? e(o) : e(s, -1);
		});
		var c = N(a, 2), l = (e) => {
			var t = oM(), n = V(t), i = (e) => {
				var t = aM();
				T(e, t);
			};
			w(n, (e) => {
				B(r) && e(i);
			}), p(t), U(() => x(t, "data-state", B(r) ? "on" : "off")), T(e, t);
		};
		w(c, (e) => {
			y() && e(l);
		});
		var u = N(c, 2), d = P(u, !0), f = N(u, 2), m = (e) => {
			var n = sM(), r = P(n, !0);
			U((e) => E(r, e), [() => t().ancestry.join(" › ")]), T(e, n);
		};
		w(f, (e) => {
			t().ancestry.length && e(m);
		});
		var h = N(f, 2), g = (e) => {
			var t = cM(), r = P(t, !0);
			U(() => E(r, B(n).code)), T(e, t);
		};
		w(h, (e) => {
			B(n).code && e(g);
		});
		var _ = N(h, 2), S = (e) => {
			var t = lM(), n = P(t, !0);
			U(() => E(n, B(ue).archived)), T(e, t);
		};
		w(_, (e) => {
			B(n).archived && e(S);
		}), U(() => E(d, B(n).label)), T(e, i);
	}, r = (e, t = v) => {
		var r = D(), i = R(r);
		{
			let e = K(() => 8 + t().depth * 18), r = K(() => t().node.archived ? "" : void 0), a = K(() => hn(t().node));
			b(i, () => nj, (i, o) => {
				o(i, J({
					part: "node",
					get style() {
						return `padding-left: ${B(e) ?? ""}px`;
					},
					get "data-archived"() {
						return B(r);
					}
				}, () => B(a), {
					onclick: () => cn(t().node.id),
					children: (e, r) => {
						n(e, t);
					},
					$$slots: { default: !0 }
				}));
			});
		}
		T(e, r);
	}, o = (e, t = v) => {
		var r = D(), i = R(r);
		{
			let e = K(() => 8 + t().depth * 18), r = K(() => t().node.archived ? "" : void 0), a = K(() => hn(t().node));
			b(i, () => oj, (i, o) => {
				o(i, J({
					part: "node",
					get style() {
						return `padding-left: ${B(e) ?? ""}px`;
					},
					get "data-archived"() {
						return B(r);
					}
				}, () => B(a), {
					onclick: () => cn(t().node.id),
					children: (e, r) => {
						n(e, t);
					},
					$$slots: { default: !0 }
				}));
			});
		}
		T(e, r);
	}, s = (e, t = v, n = v) => {
		var r = D(), i = R(r), o = (e) => {
			var r = dM();
			U((e) => a(r, "text", e), [() => Ct(t().node)]), f(r, 1, "svelte-wzhqq0");
			var i = V(r);
			u(i, n, t), p(r), T(e, r);
		}, s = K(() => St(t().node) && Ct(t().node)), c = (e) => {
			var r = D(), i = R(r);
			u(i, n, t), T(e, r);
		};
		w(i, (e) => {
			B(s) ? e(o) : e(c, -1);
		}), T(e, r);
	}, c = (e, t = v, n = v) => {
		var i = D(), a = R(i);
		b(a, () => sj, (e, i) => {
			i(e, {
				get node() {
					return t();
				},
				get indexPath() {
					return n();
				},
				children: (e, i) => {
					var a = D(), l = R(a), u = (e) => {
						var i = D(), a = R(i);
						b(a, () => TA, (e, i) => {
							i(e, {
								children: (e, i) => {
									var a = fM(), o = R(a);
									s(o, t, () => r);
									var l = N(o, 2);
									b(l, () => ej, (e, r) => {
										r(e, {
											children: (e, r) => {
												var i = D(), a = R(i);
												C(a, 19, () => t().children, (e) => e.node.id, (e, t, r) => {
													{
														let i = K(() => [...n(), B(r)]);
														c(e, () => B(t), () => B(i));
													}
												}), T(e, i);
											},
											$$slots: { default: !0 }
										});
									}), T(e, a);
								},
								$$slots: { default: !0 }
							});
						}), T(e, i);
					}, d = (e) => {
						s(e, t, () => o);
					};
					w(l, (e) => {
						t().children.length ? e(u) : e(d, -1);
					}), T(e, a);
				},
				$$slots: { default: !0 }
			});
		}), T(e, i);
	}, d = O(t, "nodes", 23, () => []), m = O(t, "source", 7, null), _ = O(t, "value", 7, null), y = O(t, "multiple", 7, !1), S = O(t, "max", 7, null), ee = O(t, "placeholder", 7, null), k = O(t, "label", 7, null), A = O(t, "loading", 7, !1), M = O(t, "disabled", 7, !1), re = O(t, "locale", 7, null), ie = O(t, "strings", 7, null), F = O(t, "name", 7, null), ae = O(t, "required", 7, !1), L = O(t, "readonly", 7, !1), z = O(t, "description", 7, null), H = O(t, "error", 7, null), oe = O(t, "invalid", 7, !1), ce = t.$$host, le = _e(ce), ue = K(() => sr(re(), ie() ?? void 0)), W = K(() => [...new Set(Array.isArray(_()) ? _() : _() ? [_()] : [])]), G = q(null), fe = q(!1), pe = ah((e) => e.id), ge = null, ve = q(null), ye = !1;
	function be() {
		ye && pe.busy || (ye = !0, ge = null, pe.now(""));
	}
	oh(pe, () => m(), () => B(W), () => {
		Y(ve, null), ye = !1, B(fe) && be();
	}), j(() => {
		let e = pe.next;
		B(fe) && m() && !pe.busy && (e === null ? ye && (ye = !1, Y(ve, pe.items.length ? pe.items : null)) : e !== ge && (ge = e, ne(() => pe.more())));
	});
	let xe = K(() => m() ? B(ve) ?? pe.items : d() ?? []), Ce = K(() => (
	// src/kit/picker/forest.ts
	function(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e) t.has(n.id) || t.set(n.id, n);
		let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
		for (let e of t.values()) e.parentId == null || !t.has(e.parentId) ? r.add(e.id) : n.has(e.parentId) ? n.get(e.parentId).push(e) : n.set(e.parentId, [e]);
		let i = /* @__PURE__ */ new Set(), a = (e) => {
			if (!i.has(e)) {
				i.add(e);
				for (let t of n.get(e) ?? []) a(t.id);
			}
		};
		for (let e of r) a(e);
		for (let e of t.keys()) {
			if (i.has(e)) continue;
			let n = /* @__PURE__ */ new Set(), o = e;
			for (; !n.has(o);) n.add(o), o = t.get(o).parentId;
			r.add(o), a(o);
		}
		let o = (e, t, i) => {
			let a = [...i, e.label];
			return {
				node: e,
				depth: t,
				children: (n.get(e.id) ?? []).filter((e) => !r.has(e.id)).map((e) => o(e, t + 1, a)),
				ancestry: i
			};
		};
		return [...t.values()].filter((e) => r.has(e.id)).map((e) => o(e, 0, []));
	})(B(xe))), Te = K(() => new Map(B(xe).map((e) => [e.id, e]))), Ee = K(() => (B(G) ?? "").trim()), tt = K(() => B(Ee) ? function(e, t) {
		let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), i = (e) => {
			let a = !1;
			for (let t of e.children) i(t) && (a = !0);
			a && r.add(e.node.id);
			let o = a || bo(e.node.label, t) || bo(e.node.code, t);
			return o && n.add(e.node.id), o;
		};
		for (let t of e) i(t);
		return {
			shown: n,
			open: r
		};
	}(B(Ce), B(Ee)) : null), nt = K(() => B(tt) ? nM(B(Ce), B(tt).shown) : B(Ce)), st = new rh(), ct = new rh(), lt = (e) => B(tt) ? ct.get(e.node.id) ?? B(tt).open.has(e.node.id) : st.get(e.node.id) ?? e.depth === 0, ut = K(() => {
		let e = [], t = (n) => {
			for (let r of n) r.children.length && (e.push(r), t(r.children));
		};
		return t(B(nt)), e;
	}), ft = K(() => B(ut).filter(lt).map((e) => e.node.id));
	function mt(e) {
		let t = new Set(e), n = B(tt) ? ct : st;
		for (let e of B(ut)) lt(e) !== t.has(e.node.id) && n.set(e.node.id, t.has(e.node.id));
	}
	let ht = K(() => fc({
		rootNode: {
			node: {
				id: "",
				parentId: null,
				label: ""
			},
			depth: -1,
			children: B(nt),
			ancestry: []
		},
		nodeToValue: (e) => e.node.id,
		nodeToString: (e) => e.node.label,
		nodeToChildren: (e) => e.children
	})), gt = (e) => m() ? pe.named.get(e) : B(Te).get(e), _t = K(() => B(W).filter((e) => !gt(e)));
	function vt(e) {
		let t = gt(e);
		return t ? t.label : A() || m() && pe.pending(e) ? "…" : (m() ? pe.answered(e) : B(xe).length > 0) ? B(_t).length > 1 ? `${B(ue).unknownOption} ${B(_t).indexOf(e) + 1}` : B(ue).unknownOption : "";
	}
	let yt = K(() => B(G) ?? (y() || !B(W)[0] ? "" : vt(B(W)[0]))), bt = K(() => !!A() || !!m() && pe.busy), xt = K(() => !!y() && S() != null && B(W).length >= S()), St = (e) => !!e.disabled || B(xt) && !B(W).includes(e.id), Ct = (e) => e.disabled ? e.reason ?? "" : B(xt) && !B(W).includes(e.id) ? at(B(ue).maxPicked, { max: S() }) : "", wt = (e) => he(ce, "change", { value: y() ? e : e[0] ?? null }), Tt = q(!1), Et = K(() => !!M() || B(Tt)), en = K(() => B(Et) || !!L()), tn = K(() => [z(), H()].filter(Boolean).join(" ")), nn = q(null), rn = q(null), an = q(null), on = q(null);
	j(() => me(B(on), B(fe), ce));
	function sn(e) {
		e === B(fe) || e && B(en) || (Y(fe, e, !0), e ? m() && be() : (Y(G, null), ct.clear(), pe.stop(), ye = !1));
	}
	function cn(e) {
		let t = B(Te).get(e);
		!t || B(en) || St(t) || (y() ? wt(B(W).includes(e) ? B(W).filter((t) => t !== e) : [...B(W), e]) : (B(W)[0] !== e && wt([e]), sn(!1), B(nn)?.focus()));
	}
	let ln = !1, un;
	function dn(e) {
		if (e.key === " " ? ln : e.key.length === 1 && e.key !== " " && e.key !== "*" && !e.ctrlKey && !e.metaKey) {
			ln = !0, clearTimeout(un), un = setTimeout(() => ln = !1, 350);
			return;
		}
		if (e.key !== "Enter" && e.key !== " ") return;
		let t = e.target.closest("[data-part=\"item\"], [data-part=\"branch-control\"]")?.dataset.value;
		t !== void 0 && (e.preventDefault(), cn(t));
	}
	function fn(e) {
		e.key !== "ArrowDown" || B(en) || (e.preventDefault(), B(fe) ? function() {
			let e = [...B(an)?.querySelectorAll("[data-part=\"item\"], [data-part=\"branch-control\"]") ?? []].filter((e) => !e.closest("[hidden]"));
			(e.find((e) => e.dataset.value === B(W)[0]) ?? e.find((e) => e.tabIndex === 0) ?? e[0])?.focus();
		}() : sn(!0));
	}
	function pn(e) {
		let t = e.currentTarget.value;
		Y(G, t, !0), ct.clear(), he(ce, "search", { query: t }), sn(!0);
	}
	j(() => () => clearTimeout(un)), j(() => {
		let e = !!ae() && B(W).length === 0;
		br(ce, {
			name: F(),
			value: y() ? B(W) : B(W)[0] ?? null,
			validity: e ? { valueMissing: !0 } : {},
			message: e ? rt(B(ue), "valueMissing") : "",
			anchor: B(nn)
		});
	}), dt(ce, {
		reset() {
			let e = ce.getAttribute("value"), t = e ? [e] : [];
			(t.length !== B(W).length || t.some((e, t) => e !== B(W)[t])) && wt(t);
		},
		disabled(e) {
			Y(Tt, e, !0);
		}
	});
	function mn(e) {
		let t = e.target;
		t === B(nn) || t.closest("button") || (e.preventDefault(), B(nn)?.focus());
	}
	let hn = (e) => {
		if (!St(e)) return {};
		let t = Ct(e);
		return t ? {
			"aria-disabled": "true",
			"aria-description": t
		} : { "aria-disabled": "true" };
	};
	var gn = {
		get nodes() {
			return d();
		},
		set nodes(e = []) {
			d(e), i();
		},
		get source() {
			return m();
		},
		set source(e = null) {
			m(e), i();
		},
		get value() {
			return _();
		},
		set value(e = null) {
			_(e), i();
		},
		get multiple() {
			return y();
		},
		set multiple(e = !1) {
			y(e), i();
		},
		get max() {
			return S();
		},
		set max(e = null) {
			S(e), i();
		},
		get placeholder() {
			return ee();
		},
		set placeholder(e = null) {
			ee(e), i();
		},
		get label() {
			return k();
		},
		set label(e = null) {
			k(e), i();
		},
		get loading() {
			return A();
		},
		set loading(e = !1) {
			A(e), i();
		},
		get disabled() {
			return M();
		},
		set disabled(e = !1) {
			M(e), i();
		},
		get locale() {
			return re();
		},
		set locale(e = null) {
			re(e), i();
		},
		get strings() {
			return ie();
		},
		set strings(e = null) {
			ie(e), i();
		},
		get name() {
			return F();
		},
		set name(e = null) {
			F(e), i();
		},
		get required() {
			return ae();
		},
		set required(e = !1) {
			ae(e), i();
		},
		get readonly() {
			return L();
		},
		set readonly(e = !1) {
			L(e), i();
		},
		get description() {
			return z();
		},
		set description(e = null) {
			z(e), i();
		},
		get error() {
			return H();
		},
		set error(e = null) {
			H(e), i();
		},
		get invalid() {
			return oe();
		},
		set invalid(e = !1) {
			oe(e), i();
		}
	}, _n = xM(), vn = R(_n);
	vr(vn, {});
	var yn = N(vn, 2);
	wm(yn, {});
	var bn = N(yn, 2);
	return Sr(bn, {
		value: () => ce.shadowRoot,
		children: (e, t) => {
			Tm(e, {
				get dir() {
					return le;
				},
				children: (e, t) => {
					var n = bM(), r = V(n), i = (e) => {
						var t = pM(), n = P(t, !0);
						U(() => E(n, B(tn))), T(e, t);
					};
					w(r, (e) => {
						B(tn) && e(i);
					});
					var a = N(r, 2);
					b(a, () => et, (e, t) => {
						t(e, {
							get open() {
								return B(fe);
							},
							autoFocus: !1,
							restoreFocus: !1,
							portalled: !1,
							positioning: {
								strategy: "fixed",
								placement: "bottom-start"
							},
							persistentElements: [() => B(rn)],
							onOpenChange: (e) => sn(e.open),
							onEscapeKeyDown: (e) => {
								B(nn)?.focus(), aa(e) && e.defaultPrevented && sn(!1);
							},
							children: (e, t) => {
								var n = fM(), r = R(n);
								b(r, () => h8, (e, t) => {
									t(e, {
										children: (e, t) => {
											var n = gM(), r = V(n), i = (e) => {
												var t = D(), n = R(t);
												C(n, 16, () => B(W), (e) => e, (e, t) => {
													let n = K(() => vt(t));
													var r = mM(), i = V(r), a = P(i, !0), o = N(i, 2);
													p(r), U(() => {
														E(a, B(n)), x(o, "aria-label", `${B(ue).remove ?? ""}: ${B(n) ?? ""}`), o.disabled = B(en);
													}), se("click", o, () => wt(B(W).filter((e) => e !== t))), T(e, r);
												}), T(e, t);
											};
											w(r, (e) => {
												y() && e(i);
											});
											var a = N(r, 2);
											de(a), te(a, (e) => Y(nn, e), () => B(nn));
											var o = N(a, 2), s = (e) => {
												var t = hM();
												U(() => x(t, "aria-label", B(ue).clear)), se("click", t, () => wt([])), T(e, t);
											};
											w(o, (e) => {
												!y() && B(W)[0] && !B(en) && e(s);
											}), p(n), te(n, (e) => Y(rn, e), () => B(rn)), U(() => {
												x(n, "data-disabled", B(Et) ? "" : void 0), x(a, "aria-expanded", B(fe)), x(a, "placeholder", ee() ?? ""), x(a, "aria-label", k() || void 0), x(a, "aria-describedby", B(tn) ? "af-described" : void 0), x(a, "aria-required", ae() ? "true" : void 0), x(a, "aria-invalid", oe() ? "true" : void 0), a.disabled = B(Et), a.readOnly = !!L(), h(a, B(yt));
											}), se("mousedown", n, mn), se("input", a, pn), se("keydown", a, fn), se("click", a, () => sn(!0)), T(e, n);
										},
										$$slots: { default: !0 }
									});
								});
								var i = N(r, 2);
								b(i, () => we, (e, t) => {
									t(e, {
										popover: "manual",
										get ref() {
											return B(on);
										},
										set ref(e) {
											Y(on, e, !0);
										},
										children: (e, t) => {
											var n = D(), r = R(n);
											b(r, () => Se, (e, t) => {
												t(e, {
													class: "af-overlay",
													part: "content",
													children: (e, t) => {
														bi(e, {
															tabStop: !1,
															children: (e, t) => {
																var n = fM(), r = R(n), i = () => B(W), a = () => B(ft), o = mt;
																{
																	let e = K(() => y() ? "multiple" : "single");
																	b(r, () => Ej, (t, n) => {
																		n(t, {
																			get collection() {
																				return B(ht);
																			},
																			ids: { tree: "af-tree" },
																			get selectionMode() {
																				return B(e);
																			},
																			expandOnClick: !1,
																			get selectedValue() {
																				return i();
																			},
																			set selectedValue(e) {},
																			get expandedValue() {
																				return a();
																			},
																			set expandedValue(e) {
																				o(e);
																			},
																			children: (e, t) => {
																				var n = D(), r = R(n);
																				{
																					let e = K(() => k() || ee() || void 0);
																					b(r, () => tM, (t, n) => {
																						n(t, {
																							part: "tree",
																							get "aria-label"() {
																								return B(e);
																							},
																							onkeydown: dn,
																							get ref() {
																								return B(an);
																							},
																							set ref(e) {
																								Y(an, e, !0);
																							},
																							children: (e, t) => {
																								var n = D(), r = R(n);
																								C(r, 19, () => B(nt), (e) => e.node.id, (e, t, n) => {
																									c(e, () => B(t), () => [B(n)]);
																								}), T(e, n);
																							},
																							$$slots: { default: !0 }
																						});
																					});
																				}
																				T(e, n);
																			},
																			$$slots: { default: !0 }
																		});
																	});
																}
																var s = N(r, 2), l = (e) => {
																	var t = _M(), n = P(t, !0);
																	U(() => E(n, B(ue).loading)), T(e, t);
																}, u = (e) => {
																	var t = vM(), n = P(t, !0);
																	U(() => E(n, B(ue).loadMore)), se("click", t, () => pe.more()), T(e, t);
																}, d = (e) => {
																	var t = yM(), n = P(t, !0);
																	U(() => E(n, B(Ee) ? B(ue).noMatches : B(ue).noNodes)), T(e, t);
																};
																w(s, (e) => {
																	B(bt) ? e(l) : m() && pe.next ? e(u, 1) : B(nt).length === 0 && e(d, 2);
																}), T(e, n);
															},
															$$slots: { default: !0 }
														});
													},
													$$slots: { default: !0 }
												});
											}), T(e, n);
										},
										$$slots: { default: !0 }
									});
								}), T(e, n);
							},
							$$slots: { default: !0 }
						});
					}), p(n), T(e, n);
				},
				$$slots: { default: !0 }
			});
		},
		$$slots: { default: !0 }
	}), T(e, _n), g(gn);
}
z([
	"mousedown",
	"click",
	"input",
	"keydown"
]), r(CM, {
	nodes: { type: "Array" },
	source: { type: "Object" },
	value: { attribute: "value" },
	multiple: {
		attribute: "multiple",
		type: "Boolean"
	},
	max: {
		attribute: "max",
		type: "Number"
	},
	placeholder: {
		attribute: "placeholder",
		type: "String"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	loading: {
		attribute: "loading",
		type: "Boolean"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], {
	mode: "open",
	delegatesFocus: !0
}, lt);
// src/kit/form/owned.ts
var wM = "data-af-owned", TM = (e) => e instanceof Element && e.hasAttribute("data-af-owned");
function EM(e, t, n) {
	let r = e.firstChild;
	for (let n of t) n === r ? r = n.nextSibling : e.insertBefore(n, r);
	let i = !0, a = e.lastChild;
	for (let e = n.length - 1; e >= 0; e--) {
		if (a !== n[e]) {
			i = !1;
			break;
		}
		a = a.previousSibling;
	}
	if (!i) for (let t of n) e.append(t);
}
function eN(e, t, n) {
	let r = [...t], i = [...n];
	EM(e, r, i);
	let a = new MutationObserver(() => EM(e, r, i));
	return a.observe(e, { childList: !0 }), () => a.disconnect();
}
function tN(e, t) {
	for (let [n, { attribute: r, type: i }] of Object.entries(t)) Object.defineProperty(e.prototype, n, {
		configurable: !0,
		enumerable: !0,
		get() {
			return i === "Boolean" ? this.hasAttribute(r) : this.getAttribute(r);
		},
		set(e) {
			(i === "Boolean" ? !e : e == null) ? this.removeAttribute(r) : this.setAttribute(r, i === "Boolean" ? "" : String(e));
		}
	});
}
// src/kit/form/field.ts
var nN = {
	label: {
		attribute: "label",
		type: "String"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		type: "Boolean"
	},
	edited: {
		attribute: "edited",
		type: "Boolean"
	},
	lockedReason: {
		attribute: "locked-reason",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	}
}, rN = 0, iN = (e) => e.constructor.kitVersion !== void 0, aN = (e) => e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement;
function oN(e, t) {
	let n = document.createElement(e);
	return n.className = t, n.setAttribute(wM, ""), n;
}
var sN = class extends HTMLElement {
	static observedAttributes = [
		"label",
		"description",
		"error",
		"invalid",
		"required",
		"readonly",
		"edited",
		"locked-reason",
		"name",
		"locale"
	];
	#e = null;
	#t = `af-field-${++rN}`;
	#n = oN("div", "af-field-row");
	#r = oN("label", "af-field-label");
	#i = oN("p", "af-field-description");
	#a = oN("p", "af-field-error");
	#o = Object.assign(document.createElement("span"), {
		className: "af-field-required",
		textContent: "*"
	});
	#s = document.createElement("af-tooltip");
	#c = Object.assign(document.createElement("button"), {
		type: "button",
		className: "af-button ghost icon xs af-field-lock",
		innerHTML: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"/><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"/></svg>"
	});
	#l = null;
	#u = null;
	#d = !1;
	#f = null;
	#p = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.#r.id = `${this.#t}-label`, this.#i.id = `${this.#t}-description`, this.#a.id = `${this.#t}-error`, this.#n.append(this.#r), this.#o.setAttribute("aria-hidden", "true"), this.#s.append(this.#c), this.#r.addEventListener("click", () => {
			let e = this.#f?.control;
			e && iN(e) && e.focus();
		});
	}
	get strings() {
		return this.#e;
	}
	set strings(e) {
		this.#e = e ?? null, this.#h();
	}
	get name() {
		let e = this.getAttribute("name");
		if (e !== null) return e;
		let t = this.control;
		return t?.getAttribute("name") ?? t?.querySelector("[name]")?.getAttribute("name") ?? null;
	}
	set name(e) {
		e == null ? this.removeAttribute("name") : this.setAttribute("name", String(e));
	}
	get control() {
		for (let e of this.children) if (!TM(e) && !e.hasAttribute("slot")) return e;
		return null;
	}
	connectedCallback() {
		this.#d = !0;
		for (let e of [
			...Object.keys(nN),
			"strings",
			"name"
		]) if (Object.prototype.hasOwnProperty.call(this, e)) {
			let t = this[e];
			delete this[e], this[e] = t;
		}
		this.#u = new MutationObserver(() => this.#m()), this.#u.observe(this, {
			childList: !0,
			attributes: !0,
			attributeFilter: ["class"]
		}), this.#h();
	}
	disconnectedCallback() {
		this.#d = !1, this.#u?.disconnect(), this.#u = null, this.#l?.stop(), this.#l = null;
	}
	attributeChangedCallback() {
		this.#h();
	}
	#m() {
		this.classList.contains("af-field") || this.classList.add("af-field"), this.#g();
	}
	#h() {
		if (!this.#d) return;
		this.classList.contains("af-field") || this.classList.add("af-field");
		let e = sr(this.locale, this.#e ?? void 0), t = this.lockedReason || null;
		this.#r.replaceChildren(this.label ?? ""), this.required && this.#r.append(this.#o), t ? (this.#s.setAttribute("text", t), this.#c.setAttribute("aria-label", e.locked), this.#s.parentNode !== this.#n && this.#n.append(this.#s)) : this.#s.remove();
		let n = this.description || null;
		if (this.#i.replaceChildren(n ?? ""), t) {
			let e = document.createElement("span");
			e.setAttribute("data-af-hidden", ""), e.textContent = n ? ` ${t}` : t, this.#i.append(e);
		}
		this.#i.toggleAttribute("data-af-hidden", !n && !!t), this.#a.textContent = this.error ?? "";
		let r = this.label || t || this.required ? [this.#n] : [], i = [...n || t ? [this.#i] : [], ...this.error ? [this.#a] : []];
		for (let e of [
			this.#n,
			this.#i,
			this.#a
		]) [...r, ...i].includes(e) || e.remove();
		let a = (e, t) => e.length === t.length && e.every((e, n) => e === t[n]);
		this.#l && a(this.#l.first, r) && a(this.#l.last, i) || (this.#l?.stop(), this.#l = {
			first: r,
			last: i,
			stop: eN(this, r, i)
		}), this.#g();
	}
	#g() {
		if (!this.#d) return;
		let e = this.control;
		if (this.#f && this.#f.control !== e && (this.#_(this.#f), this.#f = null), !e) {
			this.#r.removeAttribute("for");
			return;
		}
		let t = this.#f ?? {
			control: e,
			labelledBy: !1,
			required: !1,
			readOnly: !1,
			ariaReadonly: !1,
			ariaInvalid: !1,
			ariaRequired: !1,
			kit: {}
		};
		this.#f = t;
		let n = this.lockedReason || null, r = this.readonly || !!n, i = [...this.description || n ? [this.#i.id] : [], ...this.error ? [this.#a.id] : []], a = e.localName.includes("-") ? customElements.get(e.localName) : void 0;
		if (e.localName.includes("-") && !(a && e instanceof a)) {
			this.#p.has(e) || (this.#p.add(e), customElements.whenDefined(e.localName).then(() => this.#g()));
			return;
		}
		if (iN(e)) {
			this.#r.removeAttribute("for");
			let i = {
				label: this.label,
				description: [this.description, n].filter(Boolean).join(" ") || null,
				error: this.error,
				invalid: this.invalid || !!this.error || null,
				required: this.required || null,
				readonly: r || null
			};
			for (let n of Object.keys(i)) {
				let r = i[n];
				if (r !== null) {
					if (e[n] === r) continue;
					n in t.kit || (t.kit[n] = e[n]), e[n] = r;
				} else n in t.kit && (e[n] = t.kit[n], delete t.kit[n]);
			}
			return;
		}
		((e) => /^(radiogroup|group)$/.test(e.getAttribute("role") ?? ""))(e) ? (this.#r.removeAttribute("for"), e.setAttribute("aria-labelledby", this.#r.id), t.labelledBy = !0) : (e.id ||= `${this.#t}-control`, this.#r.htmlFor = e.id);
		let o = /* @__PURE__ */ new Set([this.#i.id, this.#a.id]), s = [...(e.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((e) => e && !o.has(e)), ...i];
		s.length ? e.setAttribute("aria-describedby", s.join(" ")) : e.removeAttribute("aria-describedby"), this.invalid || this.error ? e.getAttribute("aria-invalid") !== "true" && (e.setAttribute("aria-invalid", "true"), t.ariaInvalid = !0) : t.ariaInvalid &&= (e.removeAttribute("aria-invalid"), !1), this.required ? (e.getAttribute("aria-required") !== "true" && (e.setAttribute("aria-required", "true"), t.ariaRequired = !0), aN(e) && !e.required && (e.required = !0, t.required = !0)) : (t.ariaRequired && e.removeAttribute("aria-required"), t.required && aN(e) && (e.required = !1), t.ariaRequired = !1, t.required = !1), e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement ? r && !e.readOnly ? (e.readOnly = !0, t.readOnly = !0) : !r && t.readOnly && (e.readOnly = !1, t.readOnly = !1) : (e instanceof HTMLSelectElement || e.getAttribute("role") === "radiogroup") && (r && e.getAttribute("aria-readonly") !== "true" ? (e.setAttribute("aria-readonly", "true"), t.ariaReadonly = !0) : !r && t.ariaReadonly && (e.removeAttribute("aria-readonly"), t.ariaReadonly = !1));
	}
	#_(e) {
		let { control: t } = e;
		if (iN(t)) {
			for (let [n, r] of Object.entries(e.kit)) t[n] = r;
			return;
		}
		e.labelledBy && t.getAttribute("aria-labelledby") === this.#r.id && t.removeAttribute("aria-labelledby");
		let n = /* @__PURE__ */ new Set([this.#i.id, this.#a.id]), r = (t.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((e) => e && !n.has(e));
		r.length ? t.setAttribute("aria-describedby", r.join(" ")) : t.removeAttribute("aria-describedby"), e.ariaInvalid && t.removeAttribute("aria-invalid"), e.ariaRequired && t.removeAttribute("aria-required"), e.required && aN(t) && (t.required = !1), e.readOnly && (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) && (t.readOnly = !1), e.ariaReadonly && t.removeAttribute("aria-readonly");
	}
};
tN(sN, nN);
// src/kit/form/fieldset.ts
var cN = {
	heading: {
		attribute: "heading",
		type: "String"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	}
}, lN = 4, uN = 0, dN = (e) => {
	let t = Math.round(Number(e));
	return Number.isFinite(t) ? Math.max(1, Math.min(lN, t)) : 1;
};
function fN(e, t) {
	let n = e.getAttribute("data-span"), r = e.getAttribute("data-col");
	if (n === null && r === null) return null;
	let i = (e) => {
		let t = Math.trunc(Number(e ?? 1));
		return Number.isFinite(t) ? t : 1;
	}, a = Math.max(1, Math.min(t, i(n))), o = Math.max(1, Math.min(t, i(r)));
	return t > 1 ? `${Math.min(o, t - a + 1)} / span ${a}` : `span ${a} / span ${a}`;
}
var pN = class extends HTMLElement {
	static observedAttributes = [
		"heading",
		"description",
		"columns",
		"locale"
	];
	#e = null;
	#t = `af-fieldset-${++uN}`;
	#n = Object.assign(document.createElement("legend"), { className: "af-fieldset-legend" });
	#r = Object.assign(document.createElement("div"), { className: "af-fieldset-legend" });
	#i = Object.assign(document.createElement("p"), { className: "af-fieldset-description" });
	#a = null;
	#o = null;
	#s = null;
	#c = !1;
	#l = /* @__PURE__ */ new WeakSet();
	#u = !1;
	constructor() {
		super();
		for (let e of [
			this.#n,
			this.#r,
			this.#i
		]) e.setAttribute(wM, "");
		this.#r.id = `${this.#t}-heading`;
	}
	get strings() {
		return this.#e;
	}
	set strings(e) {
		this.#e = e ?? null;
	}
	get columns() {
		return dN(this.getAttribute("columns"));
	}
	set columns(e) {
		e == null ? this.removeAttribute("columns") : this.setAttribute("columns", String(e));
	}
	connectedCallback() {
		this.#c = !0;
		for (let e of [
			...Object.keys(cN),
			"strings",
			"columns"
		]) if (Object.prototype.hasOwnProperty.call(this, e)) {
			let t = this[e];
			delete this[e], this[e] = t;
		}
		this.#s = new MutationObserver((e) => {
			e.some((e) => e.target === this) ? this.#d() : this.#f();
		}), this.#d();
	}
	disconnectedCallback() {
		this.#c = !1, this.#s?.disconnect(), this.#s = null, this.#o?.stop(), this.#o = null, this.#a = null;
	}
	attributeChangedCallback() {
		this.#d();
	}
	#d() {
		if (!this.#c) return;
		this.classList.contains("af-fieldset") || this.classList.add("af-fieldset"), this.setAttribute("data-af-columns", String(this.columns));
		let e = null;
		for (let t of this.children) if (t instanceof HTMLFieldSetElement && !TM(t)) {
			e = t;
			break;
		}
		let t = e ?? this, n = e ? this.#n : this.#r;
		(e ? this.#r : this.#n).remove(), n.textContent = this.heading ?? "", this.#i.textContent = this.description ?? "";
		let r = [...this.heading ? [n] : [], ...this.description ? [this.#i] : []];
		for (let e of [n, this.#i]) r.includes(e) || e.remove();
		!e && this.heading ? (this.hasAttribute("role") || this.setAttribute("role", "group"), this.setAttribute("aria-labelledby", this.#r.id), this.#u = !0) : this.#u &&= (this.getAttribute("role") === "group" && this.removeAttribute("role"), this.removeAttribute("aria-labelledby"), !1);
		let i = this.#o;
		if ((!i || i.grid !== t || i.first.length !== r.length || i.first.some((e, t) => e !== r[t])) && (i?.stop(), this.#o = {
			grid: t,
			first: r,
			stop: eN(t, r, [])
		}), this.#a !== t) {
			if (this.#a) for (let e of this.#a.children) this.#p(e);
			this.#a = t, this.#s?.disconnect(), this.#s?.observe(this, { childList: !0 }), e ? this.#s?.observe(e, {
				childList: !0,
				attributes: !0,
				subtree: !0,
				attributeFilter: ["data-span", "data-col"]
			}) : this.#s?.observe(this, {
				childList: !0,
				attributes: !0,
				subtree: !0,
				attributeFilter: ["data-span", "data-col"]
			});
		}
		this.#f();
	}
	#f() {
		let e = this.#a;
		if (!e) return;
		let t = this.columns;
		for (let n of e.children) {
			if (TM(n) || !(n instanceof HTMLElement)) continue;
			let e = fN(n, t);
			e === null ? this.#p(n) : n.style.getPropertyValue("grid-column") !== e && (n.style.setProperty("grid-column", e), this.#l.add(n));
		}
	}
	#p(e) {
		e instanceof HTMLElement && this.#l.has(e) && (e.style.removeProperty("grid-column"), this.#l.delete(e));
	}
};
tN(pN, cN);
// src/kit/form/form.ts
var mN = {
	busy: {
		attribute: "busy",
		type: "Boolean"
	},
	dirty: {
		attribute: "dirty",
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	}
}, hN = "button:not([type]), [type=submit]", gN = (e) => e.replace(/^\//, "").replace(/\//g, ".");
function _N(e) {
	let t = e.control;
	if (!(t instanceof HTMLElement)) return;
	t.focus();
	let n = t.getRootNode().activeElement;
	(!n || n !== t && !t.contains(n)) && t.querySelector("input, select, textarea, button, [tabindex]:not([tabindex=\"-1\"])")?.focus();
}
var vN = class extends HTMLElement {
	static observedAttributes = [
		"busy",
		"dirty",
		"locale"
	];
	#e = null;
	#t = [];
	#n = !1;
	#r = !1;
	#i = null;
	#a = /* @__PURE__ */ new Map();
	#o = /* @__PURE__ */ new Set();
	#s = document.createElement("div");
	#c = null;
	#l = {
		unmatched: [],
		matched: []
	};
	#u = null;
	#d = Object.assign(document.createElement("div"), { className: "af-banner-title" });
	#f = !1;
	constructor() {
		super(), this.#s.className = "af-form-summary af-banner danger", this.#s.setAttribute(wM, ""), this.#s.setAttribute("role", "alert"), this.#s.tabIndex = -1, this.addEventListener("submit", this.#m);
	}
	get strings() {
		return this.#e;
	}
	set strings(e) {
		this.#e = e ?? null, this.#x();
	}
	get errors() {
		return this.#t;
	}
	set errors(e) {
		let t = Array.isArray(e) ? e : [], n = t.length === this.#t.length && t.every((e, t) => e.path === this.#t[t].path && e.message === this.#t[t].message);
		this.#t = t, this.#b(t.length > 0 && !n);
	}
	get #p() {
		for (let e of this.children) if (e instanceof HTMLFormElement && !TM(e)) return e;
		return null;
	}
	connectedCallback() {
		for (let e of [
			...Object.keys(mN),
			"strings",
			"errors"
		]) if (Object.prototype.hasOwnProperty.call(this, e)) {
			let t = this[e];
			delete this[e], this[e] = t;
		}
		this.#n = !0, this.#i = new MutationObserver(() => this.#_()), this.#i.observe(this, {
			childList: !0,
			subtree: !0
		}), this.#_(), this.#g(), this.#t.length && queueMicrotask(() => this.#b(!1));
	}
	disconnectedCallback() {
		this.#n = !1, this.#i?.disconnect(), this.#i = null, this.#c?.stop(), this.#c = null, this.#g();
	}
	attributeChangedCallback(e, t, n) {
		e === "busy" ? (t !== null && n === null && (this.#r = !1), this.#v()) : e === "dirty" ? this.#g() : e === "locale" && this.#x();
	}
	#m = (e) => {
		let t = this.#p;
		if (!t || e.target !== t || (e.preventDefault(), this.#r || this.busy)) return;
		this.#r = !0;
		let n = e.submitter ?? null, r;
		try {
			r = new FormData(t, n);
		} catch {
			r = new FormData(t);
		}
		he(this, "af-submit", {
			formData: r,
			submitter: n
		}), setTimeout(() => {
			this.busy || (this.#r = !1);
		}, 0);
	};
	#h = (e) => {
		e.preventDefault(), e.returnValue = "";
	};
	#g() {
		let e = this.#n && this.dirty;
		e !== this.#f && (this.#f = e, e ? window.addEventListener("beforeunload", this.#h) : window.removeEventListener("beforeunload", this.#h));
	}
	#_() {
		this.#n && (this.#c && this.#c.form !== this.#p && (this.#c.stop(), this.#c = null, this.#s.remove()), this.#v());
	}
	#v() {
		let e = this.#p, t = new Set(this.busy && this.#n && e ? e.querySelectorAll(hN) : []);
		for (let e of this.#o) t.has(e) || (e.getAttribute("aria-disabled") === "true" && e.removeAttribute("aria-disabled"), this.#o.delete(e));
		for (let e of t) e.getAttribute("aria-disabled") !== "true" && (e.setAttribute("aria-disabled", "true"), this.#o.add(e));
	}
	#y() {
		let e = this.#p;
		return e ? [...e.querySelectorAll("af-field")].filter((e) => e instanceof sN) : [];
	}
	#b(e) {
		if (!this.#n) return;
		let t = this.#p, n = this.#y(), r = /* @__PURE__ */ new Map();
		for (let { path: e, message: t } of this.#t) {
			let n = gN(String(e ?? ""));
			r.set(n, [...r.get(n) ?? [], String(t ?? "")]);
		}
		let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set();
		for (let e of n) {
			let t = e.name;
			t && r.has(t) && (a.add(t), i.set(e, r.get(t).join(" ")));
		}
		for (let [e, t] of this.#a) {
			let n = i.get(e);
			e.error === t.ours ? n === void 0 ? (e.error = t.before, this.#a.delete(e)) : n !== t.ours && (t.ours = n, e.error = n) : this.#a.delete(e);
		}
		for (let [e, t] of i) this.#a.has(e) || (this.#a.set(e, {
			ours: t,
			before: e.error
		}), e.error = t);
		let o = [...i.keys()], s = [...r].filter(([e]) => !a.has(e)).flatMap(([, e]) => e);
		this.#l = {
			unmatched: s,
			matched: o
		}, s.length && t ? (this.#x(), this.#c ||= {
			form: t,
			stop: eN(t, [this.#s], [])
		}) : (this.#c?.stop(), this.#c = null, this.#s.remove()), e && (this.#c ? this.#s.focus() : o[0] && _N(o[0]));
	}
	#x() {
		let { unmatched: e, matched: t } = this.#l;
		if (!e.length) return;
		let n = sr(this.locale, this.#e ?? void 0);
		this.#d.textContent !== n.formErrors && (this.#d.textContent = n.formErrors);
		let r = t.map((e) => ({
			field: e,
			label: e.label || e.name || ""
		})), i = this.#u;
		if (!(i !== null && i.unmatched.length === e.length && i.unmatched.every((t, n) => t === e[n]) && i.links.length === r.length && i.links.every((e, t) => e.field === r[t].field && e.label === r[t].label))) {
			let t = Object.assign(document.createElement("ul"), { className: "af-banner-description" });
			for (let n of e) t.append(Object.assign(document.createElement("li"), { textContent: n }));
			for (let { field: e, label: n } of r) {
				let r = Object.assign(document.createElement("a"), {
					href: "#",
					textContent: n
				});
				r.addEventListener("click", (t) => {
					t.preventDefault(), _N(e);
				});
				let i = document.createElement("li");
				i.append(r), t.append(i);
			}
			this.#u = {
				unmatched: e,
				links: r
			}, this.#s.replaceChildren(this.#d, t);
		}
	}
};
tN(vN, mN);
// src/kit/fonts.ts
var yN = Symbol.for("@reflexify/agentflow-elements/kit/fonts");
function bN(e) {
	return e.trim().replace(/^(["'])(.*)\1$/, "$2").trim().toLowerCase();
}
function xN(e, t) {
	console.warn("A font face did not load; text falls back to the module's font stack.", {
		family: e.family,
		url: e.url,
		error: String(t)
	});
}
function SN(e) {
	if (typeof document > "u" || !document.fonts || typeof FontFace > "u") return Promise.resolve();
	let { faces: t, ours: n } = function() {
		let e = globalThis;
		return e[yN] ??= {
			faces: /* @__PURE__ */ new Map(),
			ours: /* @__PURE__ */ new WeakSet()
		};
	}(), r = e.map((e) => {
		let r = function(e) {
			let t = Object.entries(e.descriptors ?? {}).sort(([e], [t]) => e.localeCompare(t));
			return JSON.stringify([
				e.family,
				e.url,
				t
			]);
		}(e), i = t.get(r);
		if (i) return i;
		let a = bN(e.family), o;
		for (let e of document.fonts) if (!n.has(e) && bN(e.family) === a) return Promise.resolve();
		try {
			let t = new FontFace(e.family, `url(${JSON.stringify(e.url)})`, e.descriptors);
			document.fonts.add(t), n.add(t), o = t.load().then(() => void 0, (t) => xN(e, t));
		} catch (t) {
			xN(e, t), o = Promise.resolve();
		}
		return t.set(r, o), o;
	});
	return Promise.all(r).then(() => void 0);
}
// src/kit/index.ts
var CN = {
	"af-dialog": ry,
	"af-confirm": na,
	"af-menu": r3,
	"af-popover": y8,
	"af-tooltip": nA,
	"af-toast": TO,
	"af-date": wv,
	"af-person-picker": p8,
	"af-number-input": mb,
	"af-select": T7,
	"af-combobox": bh,
	"af-rich-editor": nt,
	"af-tile": EE,
	"af-field": { element: sN },
	"af-fieldset": { element: pN },
	"af-form": { element: vN },
	"af-scroll-area": Sx,
	"af-tabs": xE,
	"af-splitter": yT,
	"af-pager": Tb,
	"af-copy-button": Eh,
	"af-markdown": oa,
	"af-tree-picker": CM,
	"af-bulk-bar": os,
	"af-file-upload": mt,
	"af-signature-pad": gC,
	"af-folder-source": ra,
	"af-activity-feed": e,
	"af-comment-thread": wi,
	"af-run-stream": yx
}, wN = Object.keys(CN);
for (let e of Object.values(CN)) Object.defineProperty(e.element, "kitVersion", { value: le });
function TN(e = customElements) {
	for (let [t, n] of Object.entries(CN)) {
		let r = e.get(t);
		if (!r) e.define(t, n.element);
		else if (r !== n.element) {
			let e = r.kitVersion;
			oe(e, le) && console.warn(`An older copy of the AgentFlow UI kit registered ${t} first; this page uses it, not this copy.`, {
				tag: t,
				registered: e ?? null,
				loaded: le
			});
		}
	}
}
TN();
export { ct as KIT_CSS, wN as KIT_TAGS, le as KIT_VERSION, ia as claimEscape, TN as defineKitElements, SN as loadFonts };
