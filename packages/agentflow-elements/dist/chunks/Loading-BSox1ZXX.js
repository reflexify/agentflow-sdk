import { Ct as e, I as t, Mt as n, Ot as r, Q as i, W as a, X as o, Y as s, _, g, gt as u, ht as d, kt as f, mt as p, pt as m, ut as h } from "./version-DACXlq0M.js";
// ../agentflow-sdk/dist/figures/labels.js
function l(e) {
	let t = [];
	for (let n of e?.enum_values ?? []) typeof n == "string" ? t.push({ value: n }) : n && typeof n == "object" && typeof n.value == "string" && t.push(n);
	return t;
}
function c(e, t, n) {
	if (e.key === null || e.key === void 0) return { code: "empty" };
	if (e.key === "$restricted") return { code: "restricted" };
	if (e.key === "$other") return { code: "other" };
	if (e.label) return { text: e.label };
	if (t) {
		let n = l(t).find((t) => t.value === e.key);
		if (n?.label) return { text: n.label };
		if (t.type === "boolean") return { code: e.key === "true" ? "yes" : "no" };
	}
	return n ? { text: function(e, t) {
		let [n, r, i] = e.split("-");
		if (!n || !r || !i) return e;
		switch (t) {
			case "month": return `${n}-${r}`;
			case "quarter": return `${n} Q${Math.floor((Number(r) - 1) / 3) + 1}`;
			default: return e;
		}
	}(e.key, n) } : { text: e.key };
}
function v(e, t) {
	if (e.label) return e.label;
	let n = (e) => t?.find((t) => t.key === e)?.label ?? e;
	if (e.fn === "ratio" && e.ratio) return `${n(e.ratio.of)} / ${n(e.ratio.per)}`;
	if (!e.fn) return e.field ? n(e.field) : "";
	let r = e.fn === "percentile" && e.percentile ? `p${e.percentile.p}` : e.fn;
	return e.duration ? `${r} · ${n(e.duration.from)} → ${n(e.duration.to)}` : e.field ? `${r} · ${n(e.field)}` : r;
}
function y(e) {
	return e.find((e) => e.primary) ?? e[0];
}
function b(e, t) {
	if (e.label) return e.label;
	if (e.kind === "text" || e.kind === "list") return "";
	let n = y(e.query?.measures ?? []);
	return n ? v(n, t) : "";
}
function x(e, t) {
	if (!t) return e;
	let { id: n, ...r } = t, i = { ...r };
	return e.id !== void 0 && (i.id = e.id), e.color && (i.color = e.color), e.primary !== void 0 && (i.primary = e.primary), e.key !== void 0 && (i.key = e.key), e.entity_metric_id !== void 0 && (i.entity_metric_id = e.entity_metric_id), i;
}
// src/kit/tile/Loading.svelte
var S = i("<div class=\"head svelte-1tl74ap\" part=\"head\"><div class=\"title svelte-1tl74ap\" part=\"title\"> </div></div>"), C = i("<!> <div class=\"state svelte-1tl74ap\" part=\"state\" role=\"status\"><div class=\"af-skeleton svelte-1tl74ap\"></div> <span class=\"sr svelte-1tl74ap\"> </span></div>", 1), w = {
	hash: "svelte-1tl74ap",
	code: ".head.svelte-1tl74ap {display:flex;align-items:center;gap:8px;min-width:0;}.title.svelte-1tl74ap {flex:1 1 auto;min-width:0;overflow:hidden;font-size:13px;font-weight:600;line-height:18px;text-overflow:ellipsis;white-space:nowrap;}.state.svelte-1tl74ap {position:relative;padding:16px 0;}.state.svelte-1tl74ap .af-skeleton:where(.svelte-1tl74ap) {height:48px;}.sr.svelte-1tl74ap {position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}"
};
function T(i, g) {
	f(g, !0), t(i, w);
	let l = _(g, "title", 7), c = _(g, "text", 7);
	var v = {
		get title() {
			return l();
		},
		set title(t) {
			l(t), e();
		},
		get text() {
			return c();
		},
		set text(t) {
			c(t), e();
		}
	}, y = C(), b = p(y), x = (e) => {
		var t = S(), r = m(t), i = d(r, !0);
		n(t), h(() => s(i, l())), o(e, t);
	};
	a(b, (e) => {
		l() && e(x);
	});
	var T = u(b, 2), E = u(m(T), 2), D = d(E, !0);
	return n(T), h(() => s(D, c().tileLoading)), o(i, y), r(v);
}
g(T, {
	title: {},
	text: {}
}, [], [], { mode: "open" });
export { l as a, v as i, c as n, y as o, x as r, b as s, T as t };
