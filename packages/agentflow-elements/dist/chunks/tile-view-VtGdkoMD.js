import { $ as e, Ct as l, H as D, I as L, M as i, Mt as a, Ot as o, P as s, Pt as c, Q as t, T as u, V as d, W as f, X as p, Y as m, Z as h, _ as g, _t as _, a as v, b as y, c as b, ct as x, d as S, dt as C, et as w, f as T, ft as E, g as n, gt as O, ht as k, i as A, it as j, j as M, jt as N, kt as P, l as F, mt as I, nt as r, o as R, ot as z, p as B, pt as V, rt as H, s as ee, tt as te, u as ne, ut as U, wt as W, xt as re, y as G, yt as K } from "./version-DACXlq0M.js";
import { c as ie, i as ae } from "./environment-BuDlWuTc.js";
import { n as q, t as oe } from "./text-nqJFThPf.js";
import { a as se, s as ce, t as le, u as ue } from "./mention-chip-Dg6UUHLZ.js";
import { r as de } from "./format-Dy2wSa3S.js";
import { t as fe } from "./mention-token-CfdyhakE.js";
import { a as pe, i as me, n as he, o as ge, r as _e, s as et, t as tt } from "./Loading-BSox1ZXX.js";
import { n as nt, t as rt } from "./prose-Dh-CBhSC.js";
// ../agentflow-sdk/dist/figures/notes.js
function it(e, t) {
	return e?.capped ? {
		kind: t === "lower" ? "at_least" : t === "upper" ? "at_most" : "sample",
		cap: e.cap ?? null
	} : null;
}
var at = [
	["unfiltered_by_dashboard_filter", "unfiltered"],
	["declined_dashboard_filter", "declined"],
	["emptied_by_filter_intersection", "emptied"],
	["targets_withheld", "targets_withheld"],
	["partial", "partial"]
], ot = {
	violet: "oklch(0.55 0.22 285)",
	sky: "oklch(0.60 0.15 245)",
	teal: "oklch(0.64 0.12 190)",
	emerald: "oklch(0.70 0.13 120)",
	amber: "oklch(0.66 0.15 55)",
	gray: "oklch(0.68 0.02 260)",
	indigo: "oklch(0.55 0.19 275)",
	rose: "oklch(0.64 0.20 15)",
	fuchsia: "oklch(0.63 0.24 320)"
}, st = /^#[0-9a-fA-F]{6}$/, ct = /* @__PURE__ */ new Set(["$other", "$restricted"]);
function lt(e) {
	return e ? st.test(e) ? { value: e } : Object.hasOwn(ot, e) ? { value: ot[e] } : null : null;
}
function ut(e, t) {
	let n = pe(t), r = n.length <= 8, i = /* @__PURE__ */ new Set();
	if (r) for (let [e, t] of n.entries()) lt(t.color) || i.add(e + 1);
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Set();
	for (let t of e) {
		if (a.has(t)) continue;
		if (t !== null && ct.has(t)) {
			a.set(t, { other: !0 });
			continue;
		}
		let e = t === null ? -1 : n.findIndex((e) => e.value === t);
		if (e < 0) continue;
		let i = lt(n[e].color);
		i ? a.set(t, i) : r && (a.set(t, { slot: e + 1 }), o.add(e + 1));
	}
	let s = (e) => {
		for (let t = 1; t <= 8; t++) if (!e(t)) return t;
		return null;
	};
	for (let t of e) {
		if (a.has(t)) continue;
		let e = s((e) => o.has(e) || i.has(e)) ?? s((e) => o.has(e));
		e === null ? a.set(t, { other: !0 }) : (a.set(t, { slot: e }), o.add(e));
	}
	return e.map((e) => a.get(e));
}
function dt(e, t) {
	let n = e?.measures;
	if (n) return t.key && n[t.key] !== void 0 ? n[t.key] : t.id ? n[t.id] : void 0;
}
// src/kit/tile/verdict.ts
var ft = {
	partitions: "ok",
	fans_out: "warning",
	overlaps: "info",
	not_applicable: "info"
}, 
// src/kit/tile/frame.ts
pt = [
	"bar",
	"column",
	"line",
	"pie",
	"donut"
], mt = (e) => e === "pie" || e === "donut", ht = [
	"share_of_total",
	"running_total",
	"rank",
	"expression"
], gt = (e) => e.kind === "chart" ? e.transform?.derive ?? null : null, _t = (e) => {
	let t = gt(e);
	return t === null || ht.includes(t.kind);
}, en = (e) => _t(e) ? gt(e) : null, tn = {
	unfiltered: "tileUnfiltered",
	declined: "tileDeclined",
	emptied: "tileEmptied",
	targets_withheld: "tileTargetsWithheld",
	partial: "tilePartial"
};
function nn(e, t) {
	return "query" in e ? e.query.measures.map((e) => _e(e, dt(t, e)?.metric)) : [];
}
function rn(e) {
	return e.key || e.id || "";
}
function an(e, t) {
	return "text" in e ? e.text : {
		empty: t.tileBucketEmpty,
		restricted: t.tileBucketRestricted,
		other: t.tileBucketOther,
		yes: t.tileYes,
		no: t.tileNo
	}[e.code];
}
function on(e, t) {
	return new Intl.NumberFormat(t).format(e);
}
function sn(e, t, n) {
	var r;
	return (r = [], e?.advisory === "unweighted_average" && r.push({ code: "unweighted_average" }), e?.skipped != null && e.skipped > 0 && r.push({
		code: "skipped",
		count: e.skipped
	}), r).map((e) => e.code === "skipped" ? q(t.tileSkipped, { count: on(e.count, n) }) : t.tileUnweightedAverage);
}
function cn(e, t, n, r, i, a = !1) {
	let o = n ?? void 0, s = e ? nn(e, t) : [], c = e ? et({
		kind: e.kind,
		label: e.label,
		query: { measures: s }
	}, o) : "", l = function(e, t, n, r) {
		if (!e) return { kind: "loading" };
		if (t?.outcome === "unavailable") return { kind: "unavailable" };
		if (t?.outcome === "failed") {
			let e = t.problem;
			return {
				kind: "failed",
				title: e ? e.title : n.tileFailed,
				detail: e?.detail ?? null
			};
		}
		if (e.kind === "text") return { kind: "text" };
		if (!t) return { kind: "loading" };
		if (e.kind === "number") return { kind: "number" };
		if (e.kind === "list") return r ? { kind: "list" } : { kind: "loading" };
		if (e.kind !== "chart") return { kind: "not-drawn" };
		let i = pt.find((t) => t === e.chart);
		return !i || !_t(e) ? { kind: "not-drawn" } : {
			kind: "chart",
			chart: i
		};
	}(e, t, r, a);
	if (!t || l.kind !== "number" && l.kind !== "chart" && l.kind !== "list") return {
		title: c,
		state: l,
		verdict: null,
		notes: []
	};
	let u = function(e, t) {
		return function(e) {
			return e ? at.filter(([t]) => e[t] === !0).map(([, e]) => e) : [];
		}(e.coverage).map((e) => t[tn[e]]);
	}(t, r);
	if (l.kind === "number" || l.kind === "list") return {
		title: c,
		state: l,
		verdict: null,
		notes: u
	};
	let d = ge(s), f = d ? dt(t, d) : void 0, p = it(t.population, f?.cap_bound), m = e ? en(e) : null;
	return {
		title: c,
		state: l,
		verdict: e ? function(e, t, n, r, i) {
			if (e.kind !== "chart") return null;
			let a = t.verdict;
			if (!a) return null;
			let o = function(e, t) {
				let n = e.query.measures, r = ge(n);
				return r && _e(r, dt(t, r)?.metric);
			}(e, t), s = o ? S(o, n ?? void 0) : void 0, c = (e) => o ? A(o, e, s, i) : String(e), l = (e) => ({
				kind: a.kind,
				tone: ft[a.kind],
				text: e
			});
			switch (a.kind) {
				case "partitions": {
					let t = !!e.stack_by;
					return typeof a.total == "number" ? l(q(t ? r.tileVerdictPartitionsStacked : r.tileVerdictPartitions, { total: c(a.total) })) : l(t ? r.tileVerdictPartitionsStackedNoTotal : r.tileVerdictPartitionsNoTotal);
				}
				case "fans_out": return l(q(r.tileVerdictFansOut, {
					bucketSum: c(a.bucket_sum),
					total: c(a.total),
					gap: c(Math.abs(a.gap))
				}));
				case "overlaps": return l(r.tileVerdictOverlaps);
				case "not_applicable": return l(r.tileVerdictNotApplicable);
				default: return null;
			}
		}(e, t, n, r, i) : null,
		notes: [
			...m ? [function(e, t, n) {
				switch (e.kind) {
					case "share_of_total": return t.some((e) => e.other === !0) ? `${n.tileDerivedShare} — ${n.tileDerivedShareRemainder}` : n.tileDerivedShare;
					case "running_total": return n.tileDerivedRunning;
					case "rank": return q(n.tileDerivedRank, {
						direction: e.direction === "asc" ? n.tileRankLowest : n.tileRankHighest,
						ties: e.ties === "dense" ? n.tileTiesDense : n.tileTiesCompetition
					});
					case "expression": return e.label?.trim() || n.tileFormula;
				}
			}(m, f?.buckets ?? [], r)] : [],
			...p ? [function(e, t, n) {
				if (e.cap === null) return t.tileCapIncomplete;
				let r = on(e.cap, n);
				return e.kind === "sample" ? q(t.tileCapSample, { cap: r }) : q(e.kind === "at_least" ? t.tileChartCapAtLeast : t.tileChartCapAtMost, { cap: r });
			}(p, r, i)] : [],
			...u,
			...sn(f, r, i)
		]
	};
}
// src/kit/tile/chart-model.ts
var ln = "—", un = (e, t, n = {}) => ({
	kind: e,
	label: t,
	series: null,
	bucket: null,
	detail: null,
	color: null,
	pattern: null,
	...n
});
function dn(e, t) {
	return e === "$restricted" ? "restricted" : e === "$other" || "other" in t ? "other" : null;
}
var fn = (e) => !e.filled && ((e) => typeof e == "number" && Number.isFinite(e) && e > 0)(e.values[0]), pn = {
	count: "tileUnitCount",
	ratio: "tileUnitRatio",
	percent: "tileUnitPercent",
	number: "tileUnitNumber",
	duration: "tileUnitDuration",
	rating: "tileUnitRating",
	date: "tileUnitDate"
}, mn = {
	minutes: "tileUnitMinutes",
	hours: "tileUnitHours",
	days: "tileUnitDays"
}, hn = () => ln, gn = (e) => `#${e}`;
function _n(e) {
	return e ? "slot" in e ? `var(--k-chart-${e.slot})` : "value" in e ? e.value : "" : "";
}
function er(e, t, n, r) {
	let i = e[0];
	if (!i) return {
		head: [],
		rows: []
	};
	let a = e.map((e) => e.series.flatMap((e, n) => t.has(n) ? [] : [n])), o = i.buckets.some((e) => e.target !== null), s = (e, t) => t === null ? ln : e.format(t), c = mt(i.type), l = [i.splitLabel, ...e.flatMap((e, t) => a[t].map((t) => e.series[t].label))];
	return c && l.push(n.tileShare), i.compared && l.push(n.tileEarlier, n.tileDifference), i.derive && l.push(i.derive.label), o && l.push(n.tileTarget), {
		head: l,
		rows: i.buckets.map((t, l) => {
			let u = [t.label, ...e.flatMap((e, t) => a[t].map((t) => s(e, e.buckets[l]?.values[t] ?? null)))];
			if (c && u.push(i.slices[l]?.share ?? ln), i.compared) {
				let e = i.stacked ? t.values.some((e) => e !== null) : t.values[0] !== null && t.values[0] !== void 0;
				u.push(s(i, t.previous), function(e, t, n, r) {
					return e.unmatched ? n.tileUnmatched : !t && e.previous !== null ? n.tileGone : t && e.previous === null ? n.tileNew : R(e.percentChange, r) ?? n.tileNoEarlier;
				}(t, e, n, r));
			}
			return i.derive && u.push(i.formatDerived(t.derived)), o && u.push(s(i, t.target)), u;
		})
	};
}
// src/kit/tile/Axes.svelte
var tr = e("<text class=\"unit svelte-1drwwxe\" dominant-baseline=\"central\"> </text>"), nr = e("<line class=\"svelte-1drwwxe\"></line><text text-anchor=\"middle\" class=\"svelte-1drwwxe\"> </text>", 1), rr = e("<line class=\"svelte-1drwwxe\"></line><text text-anchor=\"end\" dominant-baseline=\"central\" class=\"svelte-1drwwxe\"> </text>", 1), ir = e("<line class=\"svelte-1drwwxe\"></line>"), ar = e("<title> </title>"), or = e("<text text-anchor=\"end\" dominant-baseline=\"central\" class=\"svelte-1drwwxe\"><!> </text>"), sr = e("<text text-anchor=\"middle\" class=\"svelte-1drwwxe\"><!> </text>"), cr = e("<g class=\"axes\" aria-hidden=\"true\"><!><!><!><!></g>"), lr = {
	hash: "svelte-1drwwxe",
	code: "text.svelte-1drwwxe {font-size:11px;}line.svelte-1drwwxe {stroke-width:1;}"
};
function ur(e, t) {
	P(t, !0), L(e, lr);
	let n = g(t, "layout", 7), r = g(t, "horizontal", 7), i = g(t, "zero", 7, null), s = W(() => n().plot), c = W(() => i() ?? z(s).y + z(s).height);
	var _ = {
		get layout() {
			return n();
		},
		set layout(e) {
			n(e), l();
		},
		get horizontal() {
			return r();
		},
		set horizontal(e) {
			r(e), l();
		},
		get zero() {
			return i();
		},
		set zero(e = null) {
			i(e), l();
		}
	}, v = cr(), y = V(v), b = (e) => {
		var t = tr();
		M(t, "", {}, { fill: "var(--k-muted)" });
		var r = k(t, !0);
		U(() => {
			u(t, "x", n().unit.x), u(t, "y", n().unit.y), m(r, n().unit.text);
		}), p(e, t);
	};
	f(y, (e) => {
		n().unit && e(b);
	});
	var x = O(y);
	d(x, 17, () => n().valueTicks, D, (e, t) => {
		var n = h(), i = I(n), a = (e) => {
			var n = nr(), r = I(n);
			M(r, "", {}, { stroke: "var(--k-chart-grid)" });
			var i = O(r);
			M(i, "", {}, { fill: "var(--k-muted)" });
			var a = k(i, !0);
			U(() => {
				u(r, "x1", z(t).at), u(r, "y1", z(s).y), u(r, "x2", z(t).at), u(r, "y2", z(s).y + z(s).height), u(i, "x", z(t).at), u(i, "y", z(s).y + z(s).height + 16), m(a, z(t).label);
			}), p(e, n);
		}, o = (e) => {
			var n = rr(), r = I(n);
			M(r, "", {}, { stroke: "var(--k-chart-grid)" });
			var i = O(r);
			M(i, "", {}, { fill: "var(--k-muted)" });
			var a = k(i, !0);
			U(() => {
				u(r, "x1", z(s).x), u(r, "y1", z(t).at), u(r, "x2", z(s).x + z(s).width), u(r, "y2", z(t).at), u(i, "x", z(s).x - 8), u(i, "y", z(t).at), m(a, z(t).label);
			}), p(e, n);
		};
		f(i, (e) => {
			r() ? e(a) : e(o, -1);
		}), p(e, n);
	});
	var S = O(x), C = (e) => {
		var t = ir();
		M(t, "", {}, { stroke: "var(--k-chart-axis)" }), U(() => {
			u(t, "x1", z(c)), u(t, "y1", z(s).y), u(t, "x2", z(c)), u(t, "y2", z(s).y + z(s).height);
		}), p(e, t);
	}, w = (e) => {
		var t = ir();
		M(t, "", {}, { stroke: "var(--k-chart-axis)" }), U(() => {
			u(t, "x1", z(s).x), u(t, "y1", z(c)), u(t, "x2", z(s).x + z(s).width), u(t, "y2", z(c));
		}), p(e, t);
	};
	f(S, (e) => {
		r() ? e(C) : e(w, -1);
	});
	var T = O(S);
	return d(T, 17, () => n().categoryTicks, D, (e, t) => {
		var n = h(), i = I(n), o = (e) => {
			var n = or();
			M(n, "", {}, { fill: "var(--k-muted)" });
			var r = V(n), i = (e) => {
				var n = ar(), r = k(n, !0);
				U(() => m(r, z(t).full)), p(e, n);
			};
			f(r, (e) => {
				z(t).label !== z(t).full && e(i);
			});
			var o = O(r, 1, !0);
			a(n), U(() => {
				u(n, "x", z(s).x - 8), u(n, "y", z(t).at), m(o, z(t).label);
			}), p(e, n);
		}, c = (e) => {
			var n = sr();
			M(n, "", {}, { fill: "var(--k-muted)" });
			var r = V(n), i = (e) => {
				var n = ar(), r = k(n, !0);
				U(() => m(r, z(t).full)), p(e, n);
			};
			f(r, (e) => {
				z(t).label !== z(t).full && e(i);
			});
			var o = O(r, 1, !0);
			a(n), U(() => {
				u(n, "x", z(t).at), u(n, "y", z(s).y + z(s).height + 16), m(o, z(t).label);
			}), p(e, n);
		};
		f(i, (e) => {
			r() ? e(o) : e(c, -1);
		}), p(e, n);
	}), a(v), p(e, v), o(_);
}
n(ur, {
	layout: {},
	horizontal: {},
	zero: {}
}, [], [], { mode: "open" });
// src/kit/tile/Bars.svelte
var dr = e("<rect aria-hidden=\"true\" class=\"svelte-4g1uej\"></rect>"), fr = e("<rect class=\"svelte-4g1uej\"></rect>"), pr = e("<line data-kind=\"target\" aria-hidden=\"true\" stroke-width=\"2\" class=\"svelte-4g1uej\"></line>"), mr = e("<circle data-kind=\"running-dot\" aria-hidden=\"true\" r=\"4\" stroke-width=\"1.5\" class=\"svelte-4g1uej\"></circle>"), hr = e("<path data-kind=\"running\" aria-hidden=\"true\" stroke-width=\"1.5\" stroke-linejoin=\"round\" class=\"svelte-4g1uej\"></path><!>", 1), gr = e("<text class=\"figure svelte-4g1uej\" data-kind=\"label\"> </text>"), _r = e("<g aria-hidden=\"true\" class=\"svelte-4g1uej\"></g>"), ei = e("<!><!><!><!>", 1), ti = {
	hash: "svelte-4g1uej",
	code: ".figure.svelte-4g1uej {font-size:11px;}rect.svelte-4g1uej {transition:opacity 120ms;}[aria-hidden='true'].svelte-4g1uej {pointer-events:none;}[tabindex].svelte-4g1uej {outline:none;-webkit-tap-highlight-color:transparent;}[role='button'].svelte-4g1uej:not([aria-disabled='true']) {cursor:pointer;}[tabindex].svelte-4g1uej:focus-visible {outline:2px solid var(--k-primary);outline-offset:2px;}\n  @media (prefers-reduced-motion: reduce) {rect.svelte-4g1uej {transition:none;}\n  }"
};
function ni(e, t) {
	P(t, !0), L(e, ti);
	let n = g(t, "marks", 7), r = g(t, "targets", 7), i = g(t, "labels", 7), s = g(t, "running", 7), c = g(t, "ids", 7), _ = g(t, "opens", 7), v = g(t, "tab", 7), y = g(t, "emphasis", 7), b = g(t, "onkey", 7), x = g(t, "onopen", 7), S = (e) => e.pattern ? `url(#${c()[e.pattern]})` : e.fill || "var(--k-chart-other)", C = (e) => y() !== null && e.series !== y() ? Math.min(e.opacity, .25) : e.opacity;
	var w = {
		get marks() {
			return n();
		},
		set marks(e) {
			n(e), l();
		},
		get targets() {
			return r();
		},
		set targets(e) {
			r(e), l();
		},
		get labels() {
			return i();
		},
		set labels(e) {
			i(e), l();
		},
		get running() {
			return s();
		},
		set running(e) {
			s(e), l();
		},
		get ids() {
			return c();
		},
		set ids(e) {
			c(e), l();
		},
		get opens() {
			return _();
		},
		set opens(e) {
			_(e), l();
		},
		get tab() {
			return v();
		},
		set tab(e) {
			v(e), l();
		},
		get emphasis() {
			return y();
		},
		set emphasis(e) {
			y(e), l();
		},
		get onkey() {
			return b();
		},
		set onkey(e) {
			b(e), l();
		},
		get onopen() {
			return x();
		},
		set onopen(e) {
			x(e), l();
		}
	}, T = ei(), E = I(T);
	d(E, 17, n, (e) => `${e.bucket}:${e.series}:${e.kind}`, (e, t) => {
		var n = h(), r = I(n), i = (e) => {
			var n = dr();
			let r;
			U((e, i) => {
				u(n, "data-kind", z(t).kind), u(n, "data-bucket", z(t).bucket), u(n, "data-series", z(t).series), u(n, "x", z(t).x), u(n, "y", z(t).y), u(n, "width", z(t).width), u(n, "height", z(t).height), r = M(n, "", r, {
					fill: e,
					opacity: i
				});
			}, [() => S(z(t)), () => C(z(t))]), p(e, n);
		}, a = (e) => {
			var n = fr();
			let r;
			U((e, i, a) => {
				u(n, "role", _() ? "button" : "img"), u(n, "tabindex", v()?.bucket === z(t).bucket && v().series === z(t).series ? 0 : -1), u(n, "aria-label", z(t).summary), u(n, "aria-disabled", _() && !z(t).drill ? "true" : void 0), u(n, "data-kind", z(t).kind), u(n, "data-bucket", z(t).bucket), u(n, "data-series", z(t).series), u(n, "x", z(t).x), u(n, "y", z(t).y), u(n, "width", z(t).width), u(n, "height", z(t).height), u(n, "stroke-width", z(t).kind === "filled" ? 1 : void 0), u(n, "stroke-dasharray", z(t).kind === "filled" ? "3 2" : void 0), r = M(n, "", r, {
					fill: e,
					stroke: i,
					opacity: a
				});
			}, [
				() => z(t).kind === "filled" ? "none" : S(z(t)),
				() => z(t).kind === "filled" ? ((e) => e.pattern ? "var(--k-chart-hatch)" : e.fill || "var(--k-chart-hatch)")(z(t)) : void 0,
				() => C(z(t))
			]), H("click", n, (e) => x()(z(t), e)), j("auxclick", n, (e) => x()(z(t), e)), H("keydown", n, (e) => b()(e, z(t))), p(e, n);
		};
		f(r, (e) => {
			z(t).kind === "previous" ? e(i) : e(a, -1);
		}), p(e, n);
	});
	var D = O(E);
	d(D, 17, r, (e) => e.bucket, (e, t) => {
		var n = pr();
		M(n, "", {}, { stroke: "var(--k-fg)" }), U(() => {
			u(n, "data-bucket", z(t).bucket), u(n, "x1", z(t).x1), u(n, "y1", z(t).y1), u(n, "x2", z(t).x2), u(n, "y2", z(t).y2);
		}), p(e, n);
	});
	var A = O(D), N = (e) => {
		var t = hr(), n = I(t);
		M(n, "", {}, {
			fill: "none",
			stroke: "var(--k-fg)",
			opacity: .7
		});
		var r = O(n);
		d(r, 17, () => s().dots, (e) => e.bucket, (e, t) => {
			var n = mr();
			let r;
			U(() => {
				u(n, "data-bucket", z(t).bucket), u(n, "cx", z(t).cx), u(n, "cy", z(t).cy), r = M(n, "", r, {
					fill: z(t).hollow ? "var(--k-surface)" : "var(--k-fg)",
					stroke: "var(--k-fg)"
				});
			}), p(e, n);
		}), U(() => u(n, "d", s().d)), p(e, t);
	};
	f(A, (e) => {
		s() && e(N);
	});
	var F = O(A), R = (e) => {
		var t = _r();
		d(t, 21, i, (e) => e.bucket, (e, t) => {
			var n = gr();
			M(n, "", {}, { fill: "var(--k-fg)" });
			var r = k(n, !0);
			U(() => {
				u(n, "data-bucket", z(t).bucket), u(n, "x", z(t).x), u(n, "y", z(t).y), u(n, "text-anchor", z(t).anchor), u(n, "dominant-baseline", z(t).anchor === "start" ? "central" : void 0), m(r, z(t).text);
			}), p(e, n);
		}), a(t), p(e, t);
	};
	return f(F, (e) => {
		i().length > 0 && e(R);
	}), p(e, T), o(w);
}
r(["click", "keydown"]), n(ni, {
	marks: {},
	targets: {},
	labels: {},
	running: {},
	ids: {},
	opens: {},
	tab: {},
	emphasis: {},
	onkey: {},
	onopen: {}
}, [], [], { mode: "open" });
// src/kit/tile/Hatch.svelte
var ri = e("<defs><pattern width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\"><rect width=\"6\" height=\"6\"></rect><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" stroke-width=\"2\"></line></pattern><pattern width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(-45)\"><rect width=\"6\" height=\"6\"></rect><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" stroke-width=\"2\" stroke-dasharray=\"2 2\"></line></pattern></defs>");
function ii(e, t) {
	P(t, !0);
	let n = g(t, "ids", 7);
	var r = {
		get ids() {
			return n();
		},
		set ids(e) {
			n(e), l();
		}
	}, i = ri(), s = V(i), c = V(s);
	M(c, "", {}, { fill: "var(--k-chart-other)" });
	var d = O(c);
	M(d, "", {}, { stroke: "var(--k-chart-hatch)" }), a(s);
	var f = O(s), m = V(f);
	M(m, "", {}, { fill: "var(--k-chart-other)" });
	var h = O(m);
	return M(h, "", {}, { stroke: "var(--k-chart-hatch)" }), a(f), a(i), U(() => {
		u(s, "id", n().other), u(f, "id", n().restricted);
	}), p(e, i), o(r);
}
n(ii, { ids: {} }, [], [], { mode: "open" });
// src/kit/tile/interaction.ts
var ai = (e) => e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey, oi = (e) => e.type !== "auxclick" || e.button === 1;
function si(e) {
	e.button === 1 && e.preventDefault();
}
var ci = (e) => typeof e == "number" && Number.isFinite(e), li = (e, t) => e.series.flatMap((e, n) => t.has(n) ? [] : [n]);
function ui(e, t, n, r) {
	let i = e.buckets[n];
	return !i || !e.series[r] || t.has(r) ? !1 : mt(e.type) ? fn(i) : i.filled && e.type !== "line" ? li(e, t)[0] === r : ci(i.values[r]);
}
var di = (e) => e.startsWith("Arrow") || e === "Home" || e === "End";
function fi(e, t, n, r) {
	for (let i = e + t; i >= 0 && i < n; i += t) if (r(i)) return i;
	return null;
}
var pi = (e) => e === "ArrowUp" ? "ArrowLeft" : e === "ArrowDown" ? "ArrowRight" : e;
function mi(e, t, n) {
	if (e && ui(t, n, e.bucket, e.series)) return e;
	let r = e ?? {
		bucket: 0,
		series: 0
	}, i = null, a = [1e400, 1e400];
	for (let e = 0; e < t.buckets.length; e++) for (let o = 0; o < t.series.length; o++) {
		if (!ui(t, n, e, o)) continue;
		let s = [Math.abs(e - r.bucket), Math.abs(o - r.series)];
		(s[0] < a[0] || s[0] === a[0] && s[1] < a[1]) && (i = {
			bucket: e,
			series: o
		}, a = s);
	}
	return i;
}
var hi = (e, t, n) => n > 1 && e.size === n - 1 && !e.has(t), gi = (e) => JSON.stringify([e.measure, e.segment]);
function _i(e, t, n) {
	let r = e.buckets[t];
	if (!r || e.stacked || r.filled) return null;
	for (let t = 0; t < e.series.length; t++) if (!n.has(t) && r.drills[t]) return r.drills[t];
	return null;
}
var ea = 8, ta = 4, na = (e, t, n) => Math.min(Math.max(ta, e), Math.max(ta, n - t - ta)), 
// ../../node_modules/.pnpm/d3-path@3.1.1/node_modules/d3-path/dist/d3-path.mjs
ra = Math.PI, ia = 2 * ra, aa = 1e-6, oa = ia - aa;
function sa(e) {
	this._ += e[0];
	for (let t = 1, n = e.length; t < n; ++t) this._ += arguments[t] + e[t];
}
function ca(e, t, n, r) {
	return e === n && t === r;
}
var la = class {
	constructor(e) {
		this._x0 = this._y0 = this._x1 = this._y1 = null, this._ = "", this._append = e == null ? sa : function(e) {
			let t = Math.floor(e);
			if (!(t >= 0)) throw Error(`invalid digits: ${e}`);
			if (t > 15) return sa;
			let n = 10 ** t;
			return function(e) {
				this._ += e[0];
				for (let t = 1, r = e.length; t < r; ++t) this._ += Math.round(arguments[t] * n) / n + e[t];
			};
		}(e), this._equal = e == null ? ca : function(e) {
			let t = Math.floor(e);
			if (!(t <= 15)) return ca;
			let n = 10 ** t, r = function(e) {
				return Math.round(e * n);
			};
			return function(e, t, n, i) {
				return r(e) === r(n) && r(t) === r(i);
			};
		}(e);
	}
	moveTo(e, t) {
		this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}`;
	}
	closePath() {
		this._x1 !== null && (this._x1 = this._x0, this._y1 = this._y0, this._append`Z`);
	}
	lineTo(e, t) {
		this._append`L${this._x1 = +e},${this._y1 = +t}`;
	}
	quadraticCurveTo(e, t, n, r) {
		this._append`Q${+e},${+t},${this._x1 = +n},${this._y1 = +r}`;
	}
	bezierCurveTo(e, t, n, r, i, a) {
		this._append`C${+e},${+t},${+n},${+r},${this._x1 = +i},${this._y1 = +a}`;
	}
	arcTo(e, t, n, r, i) {
		if (e = +e, t = +t, n = +n, r = +r, (i = +i) < 0) throw Error(`negative radius: ${i}`);
		let a = this._x1, o = this._y1, s = n - e, c = r - t, l = a - e, u = o - t, d = l * l + u * u;
		if (this._x1 === null) this._append`M${this._x1 = e},${this._y1 = t}`;
		else if (d > aa) {
			if (!(Math.abs(u * s - c * l) > aa) || !i) this._append`L${this._x1 = e},${this._y1 = t}`;
			else {
				let f = n - a, p = r - o, m = s * s + c * c, h = f * f + p * p, g = Math.sqrt(m), _ = Math.sqrt(d), v = i * Math.tan((ra - Math.acos((m + d - h) / (2 * g * _))) / 2), y = v / _, b = v / g;
				Math.abs(y - 1) > aa && this._append`L${e + y * l},${t + y * u}`, this._append`A${i},${i},0,0,${+(u * f > l * p)},${this._x1 = e + b * s},${this._y1 = t + b * c}`;
			}
		}
	}
	arc(e, t, n, r, i, a) {
		if (e = +e, t = +t, n = +n, a = !!a, n < 0) throw Error(`negative radius: ${n}`);
		let o = n * Math.cos(r), s = n * Math.sin(r), c = e + o, l = t + s, u = 1 ^ a, d = a ? r - i : i - r;
		if (this._x1 === null ? this._append`M${c},${l}` : (Math.abs(this._x1 - c) > aa || Math.abs(this._y1 - l) > aa) && this._append`L${c},${l}`, n) {
			if (d < 0 && (d = d % ia + ia), d > oa) this._append`A${n},${n},0,1,${u},${e - o},${t - s}A${n},${n},0,1,${u},${this._x1 = c},${this._y1 = l}`;
			else if (d > aa) {
				let a = e + n * Math.cos(i), o = t + n * Math.sin(i);
				if (d >= ra && this._equal(c, l, a, o)) {
					d /= 2;
					let i = r + d;
					this._append`A${n},${n},0,${+(d >= ra)},${u},${e + n * Math.cos(i)},${t + n * Math.sin(i)}`;
				}
				this._append`A${n},${n},0,${+(d >= ra)},${u},${this._x1 = a},${this._y1 = o}`;
			}
		}
	}
	rect(e, t, n, r) {
		this._append`M${this._x0 = this._x1 = +e},${this._y0 = this._y1 = +t}h${n = +n}v${+r}h${-n}Z`;
	}
	toString() {
		return this._;
	}
};
la.prototype;
// ../../node_modules/.pnpm/d3-shape@3.2.1/node_modules/d3-shape/dist/d3-shape.mjs
function J(e) {
	return function() {
		return e;
	};
}
var ua = Math.abs, Y = Math.atan2, da = Math.cos, fa = Math.max, pa = Math.min, X = Math.sin, ma = Math.sqrt, Z = 1e-12, ha = Math.PI, ga = ha / 2, _a = 2 * ha;
function eo(e) {
	return e >= 1 ? ga : e <= -1 ? -ga : Math.asin(e);
}
function to(e) {
	let t = 3;
	return e.digits = function(n) {
		if (!arguments.length) return t;
		if (n == null) t = null;
		else {
			let e = Math.floor(n);
			if (!(e >= 0)) throw RangeError(`invalid digits: ${n}`);
			t = e;
		}
		return e;
	}, () => new la(t);
}
function no(e) {
	return e.innerRadius;
}
function ro(e) {
	return e.outerRadius;
}
function io(e) {
	return e.startAngle;
}
function ao(e) {
	return e.endAngle;
}
function oo(e) {
	return e && e.padAngle;
}
function so(e, t, n, r, i, a, o) {
	var s = e - n, c = t - r, l = (o ? a : -a) / ma(s * s + c * c), u = l * c, d = -l * s, f = e + u, p = t + d, m = n + u, h = r + d, g = (f + m) / 2, _ = (p + h) / 2, v = m - f, y = h - p, b = v * v + y * y, x = i - a, S = f * h - m * p, C = (y < 0 ? -1 : 1) * ma(fa(0, x * x * b - S * S)), w = (S * y - v * C) / b, T = (-S * v - y * C) / b, E = (S * y + v * C) / b, D = (-S * v + y * C) / b, O = w - g, k = T - _, A = E - g, j = D - _;
	return O * O + k * k > A * A + j * j && (w = E, T = D), {
		cx: w,
		cy: T,
		x01: -u,
		y01: -d,
		x11: w * (i / x - 1),
		y11: T * (i / x - 1)
	};
}
function co(e) {
	return typeof e == "object" && "length" in e ? e : Array.from(e);
}
function lo(e) {
	this._context = e;
}
function uo(e) {
	return new lo(e);
}
function fo(e) {
	return e[0];
}
function po(e) {
	return e[1];
}
function mo(e, t) {
	var n = J(!0), r = null, i = uo, a = null, o = to(s);
	function s(s) {
		var c, l = (s = co(s)).length, u, d = !1, f;
		for (r ?? (a = i(f = o())), c = 0; c <= l; ++c) !(c < l && n(u = s[c], c, s)) === d && ((d = !d) ? a.lineStart() : a.lineEnd()), d && a.point(+e(u, c, s), +t(u, c, s));
		if (f) return a = null, f + "" || null;
	}
	return e = typeof e == "function" ? e : e === void 0 ? fo : J(e), t = typeof t == "function" ? t : t === void 0 ? po : J(t), s.x = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : J(+t), s) : e;
	}, s.y = function(e) {
		return arguments.length ? (t = typeof e == "function" ? e : J(+e), s) : t;
	}, s.defined = function(e) {
		return arguments.length ? (n = typeof e == "function" ? e : J(!!e), s) : n;
	}, s.curve = function(e) {
		return arguments.length ? (i = e, r != null && (a = i(r)), s) : i;
	}, s.context = function(e) {
		return arguments.length ? (e == null ? r = a = null : a = i(r = e), s) : r;
	}, s;
}
function ho(e, t) {
	return t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function go(e) {
	return e;
}
function _o(e) {
	this._curve = e;
}
lo.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._point = 0;
	},
	lineEnd: function() {
		(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		switch (e = +e, t = +t, this._point) {
			case 0:
				this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
				break;
			case 1: this._point = 2;
			default: this._context.lineTo(e, t);
		}
	}
}, function(e) {
	function t(t) {
		return new _o(e(t));
	}
	return t._curve = e, t;
}(uo), _o.prototype = {
	areaStart: function() {
		this._curve.areaStart();
	},
	areaEnd: function() {
		this._curve.areaEnd();
	},
	lineStart: function() {
		this._curve.lineStart();
	},
	lineEnd: function() {
		this._curve.lineEnd();
	},
	point: function(e, t) {
		this._curve.point(t * Math.sin(e), t * -Math.cos(e));
	}
}, ma(3), ma(1 / 3) * 2;
var es = X(ha / 10) / X(7 * ha / 10);
function ts() {}
function ns(e, t, n) {
	e._context.bezierCurveTo((2 * e._x0 + e._x1) / 3, (2 * e._y0 + e._y1) / 3, (e._x0 + 2 * e._x1) / 3, (e._y0 + 2 * e._y1) / 3, (e._x0 + 4 * e._x1 + t) / 6, (e._y0 + 4 * e._y1 + n) / 6);
}
function rs(e) {
	this._context = e;
}
function is(e, t) {
	this._basis = new rs(e), this._beta = t;
}
function as(e, t, n) {
	e._context.bezierCurveTo(e._x1 + e._k * (e._x2 - e._x0), e._y1 + e._k * (e._y2 - e._y0), e._x2 + e._k * (e._x1 - t), e._y2 + e._k * (e._y1 - n), e._x2, e._y2);
}
function os(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function ss(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function cs(e, t) {
	this._context = e, this._k = (1 - t) / 6;
}
function ls(e, t, n) {
	var r = e._x1, i = e._y1, a = e._x2, o = e._y2;
	if (e._l01_a > Z) {
		var s = 2 * e._l01_2a + 3 * e._l01_a * e._l12_a + e._l12_2a, c = 3 * e._l01_a * (e._l01_a + e._l12_a);
		r = (r * s - e._x0 * e._l12_2a + e._x2 * e._l01_2a) / c, i = (i * s - e._y0 * e._l12_2a + e._y2 * e._l01_2a) / c;
	}
	if (e._l23_a > Z) {
		var l = 2 * e._l23_2a + 3 * e._l23_a * e._l12_a + e._l12_2a, u = 3 * e._l23_a * (e._l23_a + e._l12_a);
		a = (a * l + e._x1 * e._l23_2a - t * e._l12_2a) / u, o = (o * l + e._y1 * e._l23_2a - n * e._l12_2a) / u;
	}
	e._context.bezierCurveTo(r, i, a, o, e._x2, e._y2);
}
function us(e, t) {
	this._context = e, this._alpha = t;
}
function ds(e, t) {
	this._context = e, this._alpha = t;
}
function fs(e, t) {
	this._context = e, this._alpha = t;
}
function ps(e) {
	return e < 0 ? -1 : 1;
}
function ms(e, t, n) {
	var r = e._x1 - e._x0, i = t - e._x1, a = (e._y1 - e._y0) / (r || i < 0 && -0), o = (n - e._y1) / (i || r < 0 && -0), s = (a * i + o * r) / (r + i);
	return (ps(a) + ps(o)) * Math.min(Math.abs(a), Math.abs(o), .5 * Math.abs(s)) || 0;
}
function hs(e, t) {
	var n = e._x1 - e._x0;
	return n ? (3 * (e._y1 - e._y0) / n - t) / 2 : t;
}
function gs(e, t, n) {
	var r = e._x0, i = e._y0, a = e._x1, o = e._y1, s = (a - r) / 3;
	e._context.bezierCurveTo(r + s, i + s * t, a - s, o - s * n, a, o);
}
function _s(e) {
	this._context = e;
}
X(_a / 10) * es, -da(_a / 10) * es, ma(3), ma(3), ma(3) / 2, (1 / ma(12) / 2 + 1) * 3, rs.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._y0 = this._y1 = NaN, this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 3: ns(this, this._x1, this._y1);
			case 2: this._context.lineTo(this._x1, this._y1);
		}
		(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		switch (e = +e, t = +t, this._point) {
			case 0:
				this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
				break;
			case 1:
				this._point = 2;
				break;
			case 2: this._point = 3, this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6);
			default: ns(this, e, t);
		}
		this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t;
	}
}, is.prototype = {
	lineStart: function() {
		this._x = [], this._y = [], this._basis.lineStart();
	},
	lineEnd: function() {
		var e = this._x, t = this._y, n = e.length - 1;
		if (n > 0) for (var r = e[0], i = t[0], a = e[n] - r, o = t[n] - i, s = -1, c; ++s <= n;) c = s / n, this._basis.point(this._beta * e[s] + (1 - this._beta) * (r + c * a), this._beta * t[s] + (1 - this._beta) * (i + c * o));
		this._x = this._y = null, this._basis.lineEnd();
	},
	point: function(e, t) {
		this._x.push(+e), this._y.push(+t);
	}
}, (function e(t) {
	function n(e) {
		return t === 1 ? new rs(e) : new is(e, t);
	}
	return n.beta = function(t) {
		return e(+t);
	}, n;
})(.85), os.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x2, this._y2);
				break;
			case 3: as(this, this._x1, this._y1);
		}
		(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		switch (e = +e, t = +t, this._point) {
			case 0:
				this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
				break;
			case 1:
				this._point = 2, this._x1 = e, this._y1 = t;
				break;
			case 2: this._point = 3;
			default: as(this, e, t);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return new os(e, t);
	}
	return n.tension = function(t) {
		return e(+t);
	}, n;
})(0), ss.prototype = {
	areaStart: ts,
	areaEnd: ts,
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 1:
				this._context.moveTo(this._x3, this._y3), this._context.closePath();
				break;
			case 2:
				this._context.lineTo(this._x3, this._y3), this._context.closePath();
				break;
			case 3: this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
		}
	},
	point: function(e, t) {
		switch (e = +e, t = +t, this._point) {
			case 0:
				this._point = 1, this._x3 = e, this._y3 = t;
				break;
			case 1:
				this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
				break;
			case 2:
				this._point = 3, this._x5 = e, this._y5 = t;
				break;
			default: as(this, e, t);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return new ss(e, t);
	}
	return n.tension = function(t) {
		return e(+t);
	}, n;
})(0), cs.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._point = 0;
	},
	lineEnd: function() {
		(this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		switch (e = +e, t = +t, this._point) {
			case 0:
				this._point = 1;
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
				break;
			case 3: this._point = 4;
			default: as(this, e, t);
		}
		this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return new cs(e, t);
	}
	return n.tension = function(t) {
		return e(+t);
	}, n;
})(0), us.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x2, this._y2);
				break;
			case 3: this.point(this._x2, this._y2);
		}
		(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		if (e = +e, t = +t, this._point) {
			var n = this._x2 - e, r = this._y2 - t;
			this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
		}
		switch (this._point) {
			case 0:
				this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
				break;
			case 1:
				this._point = 2;
				break;
			case 2: this._point = 3;
			default: ls(this, e, t);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return t ? new us(e, t) : new os(e, 0);
	}
	return n.alpha = function(t) {
		return e(+t);
	}, n;
})(.5), ds.prototype = {
	areaStart: ts,
	areaEnd: ts,
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 = this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 1:
				this._context.moveTo(this._x3, this._y3), this._context.closePath();
				break;
			case 2:
				this._context.lineTo(this._x3, this._y3), this._context.closePath();
				break;
			case 3: this.point(this._x3, this._y3), this.point(this._x4, this._y4), this.point(this._x5, this._y5);
		}
	},
	point: function(e, t) {
		if (e = +e, t = +t, this._point) {
			var n = this._x2 - e, r = this._y2 - t;
			this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
		}
		switch (this._point) {
			case 0:
				this._point = 1, this._x3 = e, this._y3 = t;
				break;
			case 1:
				this._point = 2, this._context.moveTo(this._x4 = e, this._y4 = t);
				break;
			case 2:
				this._point = 3, this._x5 = e, this._y5 = t;
				break;
			default: ls(this, e, t);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return t ? new ds(e, t) : new ss(e, 0);
	}
	return n.alpha = function(t) {
		return e(+t);
	}, n;
})(.5), fs.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN, this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
	},
	lineEnd: function() {
		(this._line || this._line !== 0 && this._point === 3) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		if (e = +e, t = +t, this._point) {
			var n = this._x2 - e, r = this._y2 - t;
			this._l23_a = Math.sqrt(this._l23_2a = (n * n + r * r) ** +this._alpha);
		}
		switch (this._point) {
			case 0:
				this._point = 1;
				break;
			case 1:
				this._point = 2;
				break;
			case 2:
				this._point = 3, this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2);
				break;
			case 3: this._point = 4;
			default: ls(this, e, t);
		}
		this._l01_a = this._l12_a, this._l12_a = this._l23_a, this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a, this._x0 = this._x1, this._x1 = this._x2, this._x2 = e, this._y0 = this._y1, this._y1 = this._y2, this._y2 = t;
	}
}, (function e(t) {
	function n(e) {
		return t ? new fs(e, t) : new cs(e, 0);
	}
	return n.alpha = function(t) {
		return e(+t);
	}, n;
})(.5), _s.prototype = {
	areaStart: function() {
		this._line = 0;
	},
	areaEnd: function() {
		this._line = NaN;
	},
	lineStart: function() {
		this._x0 = this._x1 = this._y0 = this._y1 = this._t0 = NaN, this._point = 0;
	},
	lineEnd: function() {
		switch (this._point) {
			case 2:
				this._context.lineTo(this._x1, this._y1);
				break;
			case 3: gs(this, this._t0, hs(this, this._t0));
		}
		(this._line || this._line !== 0 && this._point === 1) && this._context.closePath(), this._line = 1 - this._line;
	},
	point: function(e, t) {
		var n = NaN;
		if (e = +e, t = +t, e !== this._x1 || t !== this._y1) {
			switch (this._point) {
				case 0:
					this._point = 1, this._line ? this._context.lineTo(e, t) : this._context.moveTo(e, t);
					break;
				case 1:
					this._point = 2;
					break;
				case 2:
					this._point = 3, gs(this, hs(this, n = ms(this, e, t)), n);
					break;
				default: gs(this, this._t0, n = ms(this, e, t));
			}
			this._x0 = this._x1, this._x1 = e, this._y0 = this._y1, this._y1 = t, this._t0 = n;
		}
	}
}, Object.create(_s.prototype).point = function(e, t) {
	_s.prototype.point.call(this, t, e);
};
function ec(e) {
	return new _s(e);
}
// ../../node_modules/.pnpm/d3-array@3.2.5/node_modules/d3-array/dist/d3-array.mjs
function tc(e, t) {
	return e == null || t == null ? NaN : e < t ? -1 : e > t ? 1 : e >= t ? 0 : NaN;
}
function nc(e, t) {
	return e == null || t == null ? NaN : t < e ? -1 : t > e ? 1 : t >= e ? 0 : NaN;
}
function rc(e) {
	let t, n, r;
	e.length === 2 ? (t = e === tc || e === nc ? e : ic, r = n = e) : (t = tc, n = (t, n) => tc(e(t), n), r = (t, n) => e(t) - n);
	function i(e, r, i = 0, a = e.length) {
		if (i < a) {
			if (t(r, r) !== 0) return a;
			do {
				let t = i + a >>> 1;
				n(e[t], r) < 0 ? i = t + 1 : a = t;
			} while (i < a);
		}
		return i;
	}
	return {
		left: i,
		center: function(e, t, n = 0, a = e.length) {
			let o = i(e, t, n, a - 1);
			return o > n && r(e[o - 1], t) > -r(e[o], t) ? o - 1 : o;
		},
		right: function(e, r, i = 0, a = e.length) {
			if (i < a) {
				if (t(r, r) !== 0) return a;
				do {
					let t = i + a >>> 1;
					n(e[t], r) <= 0 ? i = t + 1 : a = t;
				} while (i < a);
			}
			return i;
		}
	};
}
function ic() {
	return 0;
}
var ac = rc(tc), oc = ac.right;
ac.left, rc(function(e) {
	return e === null ? NaN : +e;
}).center;
var sc = class extends Map {
	constructor(e, t = dc) {
		if (super(), Object.defineProperties(this, {
			_intern: { value: /* @__PURE__ */ new Map() },
			_key: { value: t }
		}), e != null) for (let [t, n] of e) this.set(t, n);
	}
	get(e) {
		return super.get(cc(this, e));
	}
	has(e) {
		return super.has(cc(this, e));
	}
	set(e, t) {
		return super.set(lc(this, e), t);
	}
	delete(e) {
		return super.delete(uc(this, e));
	}
};
function cc({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : n;
}
function lc({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) ? e.get(r) : (e.set(r, n), n);
}
function uc({ _intern: e, _key: t }, n) {
	let r = t(n);
	return e.has(r) && (n = e.get(r), e.delete(r)), n;
}
function dc(e) {
	return typeof e == "object" && e ? e.valueOf() : e;
}
var fc = Math.sqrt(50), pc = Math.sqrt(10), mc = Math.sqrt(2);
function hc(e, t, n) {
	let r = (t - e) / Math.max(0, n), i = Math.floor(Math.log10(r)), a = r / 10 ** i, o = a >= fc ? 10 : a >= pc ? 5 : a >= mc ? 2 : 1, s, c, l;
	return i < 0 ? (l = 10 ** -i / o, s = Math.round(e * l), c = Math.round(t * l), s / l < e && ++s, c / l > t && --c, l = -l) : (l = 10 ** i * o, s = Math.round(e / l), c = Math.round(t / l), s * l < e && ++s, c * l > t && --c), c < s && .5 <= n && n < 2 ? hc(e, t, n * 2) : [
		s,
		c,
		l
	];
}
function gc(e, t, n) {
	return t = +t, e = +e, n = +n, hc(e, t, n)[2];
}
// ../../node_modules/.pnpm/d3-color@3.1.1/node_modules/d3-color/dist/d3-color.mjs
function _c(e, t, n) {
	e.prototype = t.prototype = n, n.constructor = e;
}
function el(e, t) {
	var n = Object.create(e.prototype);
	for (var r in t) n[r] = t[r];
	return n;
}
function tl() {}
var nl = .7, rl = 1 / nl, il = "\\s*([+-]?\\d+)\\s*", al = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*", ol = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*", sl = /^#([0-9a-f]{3,8})$/, cl = RegExp(`^rgb\\(${il},${il},${il}\\)$`), ll = RegExp(`^rgb\\(${ol},${ol},${ol}\\)$`), ul = RegExp(`^rgba\\(${il},${il},${il},${al}\\)$`), dl = RegExp(`^rgba\\(${ol},${ol},${ol},${al}\\)$`), fl = RegExp(`^hsl\\(${al},${ol},${ol}\\)$`), pl = RegExp(`^hsla\\(${al},${ol},${ol},${al}\\)$`), ml = {
	aliceblue: 0xf0f8ff,
	antiquewhite: 0xfaebd7,
	aqua: 65535,
	aquamarine: 8388564,
	azure: 0xf0ffff,
	beige: 0xf5f5dc,
	bisque: 0xffe4c4,
	black: 0,
	blanchedalmond: 0xffebcd,
	blue: 255,
	blueviolet: 9055202,
	brown: 0xa52a2a,
	burlywood: 0xdeb887,
	cadetblue: 6266528,
	chartreuse: 8388352,
	chocolate: 0xd2691e,
	coral: 0xff7f50,
	cornflowerblue: 6591981,
	cornsilk: 0xfff8dc,
	crimson: 0xdc143c,
	cyan: 65535,
	darkblue: 139,
	darkcyan: 35723,
	darkgoldenrod: 0xb8860b,
	darkgray: 0xa9a9a9,
	darkgreen: 25600,
	darkgrey: 0xa9a9a9,
	darkkhaki: 0xbdb76b,
	darkmagenta: 9109643,
	darkolivegreen: 5597999,
	darkorange: 0xff8c00,
	darkorchid: 0x9932cc,
	darkred: 9109504,
	darksalmon: 0xe9967a,
	darkseagreen: 9419919,
	darkslateblue: 4734347,
	darkslategray: 3100495,
	darkslategrey: 3100495,
	darkturquoise: 52945,
	darkviolet: 9699539,
	deeppink: 0xff1493,
	deepskyblue: 49151,
	dimgray: 6908265,
	dimgrey: 6908265,
	dodgerblue: 2003199,
	firebrick: 0xb22222,
	floralwhite: 0xfffaf0,
	forestgreen: 2263842,
	fuchsia: 0xff00ff,
	gainsboro: 0xdcdcdc,
	ghostwhite: 0xf8f8ff,
	gold: 0xffd700,
	goldenrod: 0xdaa520,
	gray: 8421504,
	green: 32768,
	greenyellow: 0xadff2f,
	grey: 8421504,
	honeydew: 0xf0fff0,
	hotpink: 0xff69b4,
	indianred: 0xcd5c5c,
	indigo: 4915330,
	ivory: 0xfffff0,
	khaki: 0xf0e68c,
	lavender: 0xe6e6fa,
	lavenderblush: 0xfff0f5,
	lawngreen: 8190976,
	lemonchiffon: 0xfffacd,
	lightblue: 0xadd8e6,
	lightcoral: 0xf08080,
	lightcyan: 0xe0ffff,
	lightgoldenrodyellow: 0xfafad2,
	lightgray: 0xd3d3d3,
	lightgreen: 9498256,
	lightgrey: 0xd3d3d3,
	lightpink: 0xffb6c1,
	lightsalmon: 0xffa07a,
	lightseagreen: 2142890,
	lightskyblue: 8900346,
	lightslategray: 7833753,
	lightslategrey: 7833753,
	lightsteelblue: 0xb0c4de,
	lightyellow: 0xffffe0,
	lime: 65280,
	limegreen: 3329330,
	linen: 0xfaf0e6,
	magenta: 0xff00ff,
	maroon: 8388608,
	mediumaquamarine: 6737322,
	mediumblue: 205,
	mediumorchid: 0xba55d3,
	mediumpurple: 9662683,
	mediumseagreen: 3978097,
	mediumslateblue: 8087790,
	mediumspringgreen: 64154,
	mediumturquoise: 4772300,
	mediumvioletred: 0xc71585,
	midnightblue: 1644912,
	mintcream: 0xf5fffa,
	mistyrose: 0xffe4e1,
	moccasin: 0xffe4b5,
	navajowhite: 0xffdead,
	navy: 128,
	oldlace: 0xfdf5e6,
	olive: 8421376,
	olivedrab: 7048739,
	orange: 0xffa500,
	orangered: 0xff4500,
	orchid: 0xda70d6,
	palegoldenrod: 0xeee8aa,
	palegreen: 0x98fb98,
	paleturquoise: 0xafeeee,
	palevioletred: 0xdb7093,
	papayawhip: 0xffefd5,
	peachpuff: 0xffdab9,
	peru: 0xcd853f,
	pink: 0xffc0cb,
	plum: 0xdda0dd,
	powderblue: 0xb0e0e6,
	purple: 8388736,
	rebeccapurple: 6697881,
	red: 0xff0000,
	rosybrown: 0xbc8f8f,
	royalblue: 4286945,
	saddlebrown: 9127187,
	salmon: 0xfa8072,
	sandybrown: 0xf4a460,
	seagreen: 3050327,
	seashell: 0xfff5ee,
	sienna: 0xa0522d,
	silver: 0xc0c0c0,
	skyblue: 8900331,
	slateblue: 6970061,
	slategray: 7372944,
	slategrey: 7372944,
	snow: 0xfffafa,
	springgreen: 65407,
	steelblue: 4620980,
	tan: 0xd2b48c,
	teal: 32896,
	thistle: 0xd8bfd8,
	tomato: 0xff6347,
	turquoise: 4251856,
	violet: 0xee82ee,
	wheat: 0xf5deb3,
	white: 0xffffff,
	whitesmoke: 0xf5f5f5,
	yellow: 0xffff00,
	yellowgreen: 0x9acd32
};
function hl() {
	return this.rgb().formatHex();
}
function gl() {
	return this.rgb().formatRgb();
}
function _l(e) {
	var t, n;
	return e = (e + "").trim().toLowerCase(), (t = sl.exec(e)) ? (n = t[1].length, t = parseInt(t[1], 16), n === 6 ? eu(t) : n === 3 ? new Q(t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, (t & 15) << 4 | t & 15, 1) : n === 8 ? tu(t >> 24 & 255, t >> 16 & 255, t >> 8 & 255, (t & 255) / 255) : n === 4 ? tu(t >> 12 & 15 | t >> 8 & 240, t >> 8 & 15 | t >> 4 & 240, t >> 4 & 15 | t & 240, ((t & 15) << 4 | t & 15) / 255) : null) : (t = cl.exec(e)) ? new Q(t[1], t[2], t[3], 1) : (t = ll.exec(e)) ? new Q(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, 1) : (t = ul.exec(e)) ? tu(t[1], t[2], t[3], t[4]) : (t = dl.exec(e)) ? tu(t[1] * 255 / 100, t[2] * 255 / 100, t[3] * 255 / 100, t[4]) : (t = fl.exec(e)) ? lu(t[1], t[2] / 100, t[3] / 100, 1) : (t = pl.exec(e)) ? lu(t[1], t[2] / 100, t[3] / 100, t[4]) : ml.hasOwnProperty(e) ? eu(ml[e]) : e === "transparent" ? new Q(NaN, NaN, NaN, 0) : null;
}
function eu(e) {
	return new Q(e >> 16 & 255, e >> 8 & 255, e & 255, 1);
}
function tu(e, t, n, r) {
	return r <= 0 && (e = t = n = NaN), new Q(e, t, n, r);
}
function nu(e) {
	return e instanceof tl || (e = _l(e)), e ? (e = e.rgb(), new Q(e.r, e.g, e.b, e.opacity)) : new Q();
}
function ru(e, t, n, r) {
	return arguments.length === 1 ? nu(e) : new Q(e, t, n, r ?? 1);
}
function Q(e, t, n, r) {
	this.r = +e, this.g = +t, this.b = +n, this.opacity = +r;
}
function iu() {
	return `#${cu(this.r)}${cu(this.g)}${cu(this.b)}`;
}
function au() {
	let e = ou(this.opacity);
	return `${e === 1 ? "rgb(" : "rgba("}${su(this.r)}, ${su(this.g)}, ${su(this.b)}${e === 1 ? ")" : `, ${e})`}`;
}
function ou(e) {
	return isNaN(e) ? 1 : Math.max(0, Math.min(1, e));
}
function su(e) {
	return Math.max(0, Math.min(255, Math.round(e) || 0));
}
function cu(e) {
	return ((e = su(e)) < 16 ? "0" : "") + e.toString(16);
}
function lu(e, t, n, r) {
	return r <= 0 ? e = t = n = NaN : n <= 0 || n >= 1 ? e = t = NaN : t <= 0 && (e = NaN), new du(e, t, n, r);
}
function uu(e) {
	if (e instanceof du) return new du(e.h, e.s, e.l, e.opacity);
	if (e instanceof tl || (e = _l(e)), !e) return new du();
	if (e instanceof du) return e;
	e = e.rgb();
	var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = Math.min(t, n, r), a = Math.max(t, n, r), o = NaN, s = a - i, c = (a + i) / 2;
	return s ? (o = t === a ? (n - r) / s + (n < r) * 6 : n === a ? (r - t) / s + 2 : (t - n) / s + 4, s /= c < .5 ? a + i : 2 - a - i, o *= 60) : s = c > 0 && c < 1 ? 0 : o, new du(o, s, c, e.opacity);
}
function du(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
_c(tl, _l, {
	copy(e) {
		return Object.assign(new this.constructor(), this, e);
	},
	displayable() {
		return this.rgb().displayable();
	},
	hex: hl,
	formatHex: hl,
	formatHex8: function() {
		return this.rgb().formatHex8();
	},
	formatHsl: function() {
		return uu(this).formatHsl();
	},
	formatRgb: gl,
	toString: gl
}), _c(Q, ru, el(tl, {
	brighter(e) {
		return e = e == null ? rl : rl ** +e, new Q(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? nl : nl ** +e, new Q(this.r * e, this.g * e, this.b * e, this.opacity);
	},
	rgb() {
		return this;
	},
	clamp() {
		return new Q(su(this.r), su(this.g), su(this.b), ou(this.opacity));
	},
	displayable() {
		return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
	},
	hex: iu,
	formatHex: iu,
	formatHex8: function() {
		return `#${cu(this.r)}${cu(this.g)}${cu(this.b)}${cu((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
	},
	formatRgb: au,
	toString: au
})), _c(du, function(e, t, n, r) {
	return arguments.length === 1 ? uu(e) : new du(e, t, n, r ?? 1);
}, el(tl, {
	brighter(e) {
		return e = e == null ? rl : rl ** +e, new du(this.h, this.s, this.l * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? nl : nl ** +e, new du(this.h, this.s, this.l * e, this.opacity);
	},
	rgb() {
		var e = this.h % 360 + (this.h < 0) * 360, t = isNaN(e) || isNaN(this.s) ? 0 : this.s, n = this.l, r = n + (n < .5 ? n : 1 - n) * t, i = 2 * n - r;
		return new Q(mu(e >= 240 ? e - 240 : e + 120, i, r), mu(e, i, r), mu(e < 120 ? e + 240 : e - 120, i, r), this.opacity);
	},
	clamp() {
		return new du(fu(this.h), pu(this.s), pu(this.l), ou(this.opacity));
	},
	displayable() {
		return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
	},
	formatHsl() {
		let e = ou(this.opacity);
		return `${e === 1 ? "hsl(" : "hsla("}${fu(this.h)}, ${pu(this.s) * 100}%, ${pu(this.l) * 100}%${e === 1 ? ")" : `, ${e})`}`;
	}
}));
function fu(e) {
	return (e = (e || 0) % 360) < 0 ? e + 360 : e;
}
function pu(e) {
	return Math.max(0, Math.min(1, e || 0));
}
function mu(e, t, n) {
	return (e < 60 ? t + (n - t) * e / 60 : e < 180 ? n : e < 240 ? t + (n - t) * (240 - e) / 60 : t) * 255;
}
var hu = Math.PI / 180, gu = 180 / Math.PI, _u = 18, ed = .96422, td = 1, nd = .82521, rd = 4 / 29, id = 6 / 29, ad = 3 * id * id, od = id * id * id;
function sd(e) {
	if (e instanceof cd) return new cd(e.l, e.a, e.b, e.opacity);
	if (e instanceof pd) return md(e);
	e instanceof Q || (e = nu(e));
	var t = fd(e.r), n = fd(e.g), r = fd(e.b), i = ld((.2225045 * t + .7168786 * n + .0606169 * r) / td), a, o;
	return t === n && n === r ? a = o = i : (a = ld((.4360747 * t + .3850649 * n + .1430804 * r) / ed), o = ld((.0139322 * t + .0971045 * n + .7141733 * r) / nd)), new cd(116 * i - 16, 500 * (a - i), 200 * (i - o), e.opacity);
}
function cd(e, t, n, r) {
	this.l = +e, this.a = +t, this.b = +n, this.opacity = +r;
}
function ld(e) {
	return e > od ? e ** (1 / 3) : e / ad + rd;
}
function ud(e) {
	return e > id ? e * e * e : ad * (e - rd);
}
function dd(e) {
	return 255 * (e <= .0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - .055);
}
function fd(e) {
	return (e /= 255) <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
}
function pd(e, t, n, r) {
	this.h = +e, this.c = +t, this.l = +n, this.opacity = +r;
}
function md(e) {
	if (isNaN(e.h)) return new cd(e.l, 0, 0, e.opacity);
	var t = e.h * hu;
	return new cd(e.l, Math.cos(t) * e.c, Math.sin(t) * e.c, e.opacity);
}
_c(cd, function(e, t, n, r) {
	return arguments.length === 1 ? sd(e) : new cd(e, t, n, r ?? 1);
}, el(tl, {
	brighter(e) {
		return new cd(this.l + _u * (e ?? 1), this.a, this.b, this.opacity);
	},
	darker(e) {
		return new cd(this.l - _u * (e ?? 1), this.a, this.b, this.opacity);
	},
	rgb() {
		var e = (this.l + 16) / 116, t = isNaN(this.a) ? e : e + this.a / 500, n = isNaN(this.b) ? e : e - this.b / 200;
		return t = ed * ud(t), e = td * ud(e), n = nd * ud(n), new Q(dd(3.1338561 * t - 1.6168667 * e - .4906146 * n), dd(-.9787684 * t + 1.9161415 * e + .033454 * n), dd(.0719453 * t - .2289914 * e + 1.4052427 * n), this.opacity);
	}
})), _c(pd, function(e, t, n, r) {
	return arguments.length === 1 ? function(e) {
		if (e instanceof pd) return new pd(e.h, e.c, e.l, e.opacity);
		if (e instanceof cd || (e = sd(e)), e.a === 0 && e.b === 0) return new pd(NaN, 0 < e.l && e.l < 100 ? 0 : NaN, e.l, e.opacity);
		var t = Math.atan2(e.b, e.a) * gu;
		return new pd(t < 0 ? t + 360 : t, Math.sqrt(e.a * e.a + e.b * e.b), e.l, e.opacity);
	}(e) : new pd(e, t, n, r ?? 1);
}, el(tl, {
	brighter(e) {
		return new pd(this.h, this.c, this.l + _u * (e ?? 1), this.opacity);
	},
	darker(e) {
		return new pd(this.h, this.c, this.l - _u * (e ?? 1), this.opacity);
	},
	rgb() {
		return md(this).rgb();
	}
}));
var hd = -.14861, gd = 1.78277, _d = -.29227, ef = -.90649, tf = 1.97294, nf = tf * ef, rf = tf * gd, af = gd * _d - ef * hd;
function of(e, t, n, r) {
	return arguments.length === 1 ? function(e) {
		if (e instanceof sf) return new sf(e.h, e.s, e.l, e.opacity);
		e instanceof Q || (e = nu(e));
		var t = e.r / 255, n = e.g / 255, r = e.b / 255, i = (af * r + nf * t - rf * n) / (af + nf - rf), a = r - i, o = (tf * (n - i) - _d * a) / ef, s = Math.sqrt(o * o + a * a) / (tf * i * (1 - i)), c = s ? Math.atan2(o, a) * gu - 120 : NaN;
		return new sf(c < 0 ? c + 360 : c, s, i, e.opacity);
	}(e) : new sf(e, t, n, r ?? 1);
}
function sf(e, t, n, r) {
	this.h = +e, this.s = +t, this.l = +n, this.opacity = +r;
}
_c(sf, of, el(tl, {
	brighter(e) {
		return e = e == null ? rl : rl ** +e, new sf(this.h, this.s, this.l * e, this.opacity);
	},
	darker(e) {
		return e = e == null ? nl : nl ** +e, new sf(this.h, this.s, this.l * e, this.opacity);
	},
	rgb() {
		var e = isNaN(this.h) ? 0 : (this.h + 120) * hu, t = +this.l, n = isNaN(this.s) ? 0 : this.s * t * (1 - t), r = Math.cos(e), i = Math.sin(e);
		return new Q(255 * (t + n * (hd * r + gd * i)), 255 * (t + n * (_d * r + ef * i)), 255 * (t + tf * r * n), this.opacity);
	}
}));
var cf = (e) => () => e;
function lf(e, t) {
	return function(n) {
		return e + n * t;
	};
}
function uf(e, t) {
	var n = t - e;
	return n ? lf(e, n) : cf(isNaN(e) ? t : e);
}
var df = (function e(t) {
	var n = function(e) {
		return (e = +e) == 1 ? uf : function(t, n) {
			return n - t ? function(e, t, n) {
				return e **= +n, t = t ** +n - e, n = 1 / n, function(r) {
					return (e + r * t) ** +n;
				};
			}(t, n, e) : cf(isNaN(t) ? n : t);
		};
	}(t);
	function r(e, t) {
		var r = n((e = ru(e)).r, (t = ru(t)).r), i = n(e.g, t.g), a = n(e.b, t.b), o = uf(e.opacity, t.opacity);
		return function(t) {
			return e.r = r(t), e.g = i(t), e.b = a(t), e.opacity = o(t), e + "";
		};
	}
	return r.gamma = e, r;
})(1);
function ff(e, t) {
	return e = +e, t = +t, function(n) {
		return e * (1 - n) + t * n;
	};
}
var pf = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g, mf = new RegExp(pf.source, "g");
function hf(e, t) {
	var n, r = typeof t, i;
	return t == null || r === "boolean" ? cf(t) : (r === "number" ? ff : r === "string" ? (i = _l(t)) ? (t = i, df) : function(e, t) {
		var n = pf.lastIndex = mf.lastIndex = 0, r, i, a, o = -1, s = [], c = [];
		for (e += "", t += ""; (r = pf.exec(e)) && (i = mf.exec(t));) (a = i.index) > n && (a = t.slice(n, a), s[o] ? s[o] += a : s[++o] = a), (r = r[0]) === (i = i[0]) ? s[o] ? s[o] += i : s[++o] = i : (s[++o] = null, c.push({
			i: o,
			x: ff(r, i)
		})), n = mf.lastIndex;
		return n < t.length && (a = t.slice(n), s[o] ? s[o] += a : s[++o] = a), s.length < 2 ? c[0] ? function(e) {
			return function(t) {
				return e(t) + "";
			};
		}(c[0].x) : function(e) {
			return function() {
				return e;
			};
		}(t) : (t = c.length, function(e) {
			for (var n = 0, r; n < t; ++n) s[(r = c[n]).i] = r.x(e);
			return s.join("");
		});
	} : t instanceof _l ? df : t instanceof Date ? function(e, t) {
		var n = /* @__PURE__ */ new Date();
		return e = +e, t = +t, function(r) {
			return n.setTime(e * (1 - r) + t * r), n;
		};
	} : (n = t, ArrayBuffer.isView(n) && !(n instanceof DataView) ? function(e, t) {
		t ||= [];
		var n = e ? Math.min(t.length, e.length) : 0, r = t.slice(), i;
		return function(a) {
			for (i = 0; i < n; ++i) r[i] = e[i] * (1 - a) + t[i] * a;
			return r;
		};
	} : Array.isArray(t) ? function(e, t) {
		for (var n = t ? t.length : 0, r = e ? Math.min(n, e.length) : 0, i = Array(r), a = Array(n), o = 0; o < r; ++o) i[o] = hf(e[o], t[o]);
		for (; o < n; ++o) a[o] = t[o];
		return function(e) {
			for (o = 0; o < r; ++o) a[o] = i[o](e);
			return a;
		};
	} : typeof t.valueOf != "function" && typeof t.toString != "function" || isNaN(t) ? function(e, t) {
		var n = {}, r = {}, i;
		for (i in typeof e == "object" && e || (e = {}), typeof t == "object" && t || (t = {}), t) i in e ? n[i] = hf(e[i], t[i]) : r[i] = t[i];
		return function(e) {
			for (i in n) r[i] = n[i](e);
			return r;
		};
	} : ff))(e, t);
}
function gf(e, t) {
	return e = +e, t = +t, function(n) {
		return Math.round(e * (1 - n) + t * n);
	};
}
var _f = 1e-12;
function ep(e) {
	return ((e = Math.exp(e)) + 1 / e) / 2;
}
function tp(e) {
	return (function t(n) {
		function r(t, r) {
			var i = e((t = of(t)).h, (r = of(r)).h), a = uf(t.s, r.s), o = uf(t.l, r.l), s = uf(t.opacity, r.opacity);
			return function(e) {
				return t.h = i(e), t.s = a(e), t.l = o(e ** +n), t.opacity = s(e), t + "";
			};
		}
		return n = +n, r.gamma = t, r;
	})(1);
}
(function e(t, n, r) {
	function i(e, i) {
		var a = e[0], o = e[1], s = e[2], c = i[0], l = i[1], u = i[2], d = c - a, f = l - o, p = d * d + f * f, m, h;
		if (p < _f) h = Math.log(u / s) / t, m = function(e) {
			return [
				a + e * d,
				o + e * f,
				s * Math.exp(t * e * h)
			];
		};
		else {
			var g = Math.sqrt(p), _ = (u * u - s * s + r * p) / (2 * s * n * g), v = (u * u - s * s - r * p) / (2 * u * n * g), y = Math.log(Math.sqrt(_ * _ + 1) - _);
			h = (Math.log(Math.sqrt(v * v + 1) - v) - y) / t, m = function(e) {
				var r = e * h, i = ep(y), c = s / (n * g) * (i * function(e) {
					return ((e = Math.exp(2 * e)) - 1) / (e + 1);
				}(t * r + y) - function(e) {
					return ((e = Math.exp(e)) - 1 / e) / 2;
				}(y));
				return [
					a + c * d,
					o + c * f,
					s * i / ep(t * r + y)
				];
			};
		}
		return m.duration = Math.abs(h) * 1e3 * t / Math.SQRT2, m;
	}
	return i.rho = function(t) {
		var n = Math.max(.001, +t), r = n * n;
		return e(n, r, r * r);
	}, i;
})(Math.SQRT2, 2, 4), tp(function(e, t) {
	var n = t - e;
	return n ? lf(e, n > 180 || n < -180 ? n - 360 * Math.round(n / 360) : n) : cf(isNaN(e) ? t : e);
}), tp(uf);
function np(e, t) {
	if (!isFinite(e) || e === 0) return null;
	var n = (e = t ? e.toExponential(t - 1) : e.toExponential()).indexOf("e"), r = e.slice(0, n);
	return [r.length > 1 ? r[0] + r.slice(2) : r, +e.slice(n + 1)];
}
function rp(e) {
	return (e = np(Math.abs(e))) ? e[1] : NaN;
}
var ip = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
function ap(e) {
	if (!(t = ip.exec(e))) throw Error("invalid format: " + e);
	var t;
	return new op({
		fill: t[1],
		align: t[2],
		sign: t[3],
		symbol: t[4],
		zero: t[5],
		width: t[6],
		comma: t[7],
		precision: t[8] && t[8].slice(1),
		trim: t[9],
		type: t[10]
	});
}
function op(e) {
	this.fill = e.fill === void 0 ? " " : e.fill + "", this.align = e.align === void 0 ? ">" : e.align + "", this.sign = e.sign === void 0 ? "-" : e.sign + "", this.symbol = e.symbol === void 0 ? "" : e.symbol + "", this.zero = !!e.zero, this.width = e.width === void 0 ? void 0 : +e.width, this.comma = !!e.comma, this.precision = e.precision === void 0 ? void 0 : +e.precision, this.trim = !!e.trim, this.type = e.type === void 0 ? "" : e.type + "";
}
ap.prototype = op.prototype, op.prototype.toString = function() {
	return this.fill + this.align + this.sign + this.symbol + (this.zero ? "0" : "") + (this.width === void 0 ? "" : Math.max(1, this.width | 0)) + (this.comma ? "," : "") + (this.precision === void 0 ? "" : "." + Math.max(0, this.precision | 0)) + (this.trim ? "~" : "") + this.type;
};
var sp;
function cp(e, t) {
	var n = np(e, t);
	if (!n) return e + "";
	var r = n[0], i = n[1];
	return i < 0 ? "0." + Array(-i).join("0") + r : r.length > i + 1 ? r.slice(0, i + 1) + "." + r.slice(i + 1) : r + Array(i - r.length + 2).join("0");
}
var lp = {
	"%": (e, t) => (e * 100).toFixed(t),
	b: (e) => Math.round(e).toString(2),
	c: (e) => e + "",
	d: 
	// ../../node_modules/.pnpm/d3-format@3.1.3/node_modules/d3-format/dist/d3-format.mjs
	function(e) {
		return Math.abs(e = Math.round(e)) >= 1e21 ? e.toLocaleString("en").replace(/,/g, "") : e.toString(10);
	},
	e: (e, t) => e.toExponential(t),
	f: (e, t) => e.toFixed(t),
	g: (e, t) => e.toPrecision(t),
	o: (e) => Math.round(e).toString(8),
	p: (e, t) => cp(e * 100, t),
	r: cp,
	s: function(e, t) {
		var n = np(e, t);
		if (!n) return sp = void 0, e.toPrecision(t);
		var r = n[0], i = n[1], a = i - (sp = Math.max(-8, Math.min(8, Math.floor(i / 3))) * 3) + 1, o = r.length;
		return a === o ? r : a > o ? r + Array(a - o + 1).join("0") : a > 0 ? r.slice(0, a) + "." + r.slice(a) : "0." + Array(1 - a).join("0") + np(e, Math.max(0, t + a - 1))[0];
	},
	X: (e) => Math.round(e).toString(16).toUpperCase(),
	x: (e) => Math.round(e).toString(16)
};
function up(e) {
	return e;
}
var dp = Array.prototype.map, fp = [
	"y",
	"z",
	"a",
	"f",
	"p",
	"n",
	"µ",
	"m",
	"",
	"k",
	"M",
	"G",
	"T",
	"P",
	"E",
	"Z",
	"Y"
], pp = function(e) {
	var t = e.grouping === void 0 || e.thousands === void 0 ? up : function(e, t) {
		return function(n, r) {
			for (var i = n.length, a = [], o = 0, s = e[0], c = 0; i > 0 && s > 0 && (c + s + 1 > r && (s = Math.max(1, r - c)), a.push(n.substring(i -= s, i + s)), !((c += s + 1) > r));) s = e[o = (o + 1) % e.length];
			return a.reverse().join(t);
		};
	}(dp.call(e.grouping, Number), e.thousands + ""), n = e.currency === void 0 ? "" : e.currency[0] + "", r = e.currency === void 0 ? "" : e.currency[1] + "", i = e.decimal === void 0 ? "." : e.decimal + "", a = e.numerals === void 0 ? up : function(e) {
		return function(t) {
			return t.replace(/[0-9]/g, function(t) {
				return e[+t];
			});
		};
	}(dp.call(e.numerals, String)), o = e.percent === void 0 ? "%" : e.percent + "", s = e.minus === void 0 ? "−" : e.minus + "", c = e.nan === void 0 ? "NaN" : e.nan + "";
	function l(e, l) {
		e = ap(e);
		var u = e.fill, d = e.align, f = e.sign, p = e.symbol, m = e.zero, h = e.width, g = e.comma, _ = e.precision, v = e.trim, y = e.type;
		y === "n" ? (g = !0, y = "g") : lp[y] || (_ === void 0 && (_ = 12), v = !0, y = "g"), (m || u === "0" && d === "=") && (m = !0, u = "0", d = "=");
		var b = (l && l.prefix !== void 0 ? l.prefix : "") + (p === "$" ? n : p === "#" && /[boxX]/.test(y) ? "0" + y.toLowerCase() : ""), x = (p === "$" ? r : /[%p]/.test(y) ? o : "") + (l && l.suffix !== void 0 ? l.suffix : ""), S = lp[y], C = /[defgprs%]/.test(y);
		function w(e) {
			var n = b, r = x, o, l, p;
			if (y === "c") r = S(e) + r, e = "";
			else {
				e = +e;
				var w = e < 0 || 1 / e < 0;
				if (e = isNaN(e) ? c : S(Math.abs(e), _), v && (e = function(e) {
					e: for (var t = e.length, n = 1, r = -1, i; n < t; ++n) switch (e[n]) {
						case ".":
							r = i = n;
							break;
						case "0":
							r === 0 && (r = n), i = n;
							break;
						default:
							if (!+e[n]) break e;
							r > 0 && (r = 0);
					}
					return r > 0 ? e.slice(0, r) + e.slice(i + 1) : e;
				}(e)), w && +e == 0 && f !== "+" && (w = !1), n = (w ? f === "(" ? f : s : f === "-" || f === "(" ? "" : f) + n, r = (y === "s" && !isNaN(e) && sp !== void 0 ? fp[8 + sp / 3] : "") + r + (w && f === "(" ? ")" : ""), C) {
					for (o = -1, l = e.length; ++o < l;) if (p = e.charCodeAt(o), 48 > p || p > 57) {
						r = (p === 46 ? i + e.slice(o + 1) : e.slice(o)) + r, e = e.slice(0, o);
						break;
					}
				}
			}
			g && !m && (e = t(e, 1e400));
			var T = n.length + e.length + r.length, E = T < h ? Array(h - T + 1).join(u) : "";
			switch (g && m && (e = t(E + e, E.length ? h - r.length : 1e400), E = ""), d) {
				case "<":
					e = n + e + r + E;
					break;
				case "=":
					e = n + E + e + r;
					break;
				case "^":
					e = E.slice(0, T = E.length >> 1) + n + e + r + E.slice(T);
					break;
				default: e = E + n + e + r;
			}
			return a(e);
		}
		return _ = _ === void 0 ? 6 : /[gprs]/.test(y) ? Math.max(1, Math.min(21, _)) : Math.max(0, Math.min(20, _)), w.toString = function() {
			return e + "";
		}, w;
	}
	return {
		format: l,
		formatPrefix: function(e, t) {
			var n = Math.max(-8, Math.min(8, Math.floor(rp(t) / 3))) * 3, r = 10 ** -n, i = l((e = ap(e), e.type = "f", e), { suffix: fp[8 + n / 3] });
			return function(e) {
				return i(r * e);
			};
		}
	};
}({
	thousands: ",",
	grouping: [3],
	currency: ["$", ""]
}), mp = pp.format, hp = pp.formatPrefix;
function gp(e) {
	return Math.max(0, -rp(Math.abs(e)));
}
function _p(e, t) {
	return Math.max(0, Math.max(-8, Math.min(8, Math.floor(rp(t) / 3))) * 3 - rp(Math.abs(e)));
}
function em(e, t) {
	return e = Math.abs(e), t = Math.abs(t) - e, Math.max(0, rp(t) - rp(e)) + 1;
}
// ../../node_modules/.pnpm/d3-scale@4.0.3/node_modules/d3-scale/dist/d3-scale.mjs
function tm(e, t) {
	switch (arguments.length) {
		case 0: break;
		case 1:
			this.range(e);
			break;
		default: this.range(t).domain(e);
	}
	return this;
}
var nm = Symbol("implicit");
function rm() {
	var e = new sc(), t = [], n = [], r = nm;
	function i(i) {
		let a = e.get(i);
		if (a === void 0) {
			if (r !== nm) return r;
			e.set(i, a = t.push(i) - 1);
		}
		return n[a % n.length];
	}
	return i.domain = function(n) {
		if (!arguments.length) return t.slice();
		t = [], e = new sc();
		for (let r of n) e.has(r) || e.set(r, t.push(r) - 1);
		return i;
	}, i.range = function(e) {
		return arguments.length ? (n = Array.from(e), i) : n.slice();
	}, i.unknown = function(e) {
		return arguments.length ? (r = e, i) : r;
	}, i.copy = function() {
		return rm(t, n).unknown(r);
	}, tm.apply(i, arguments), i;
}
function im() {
	var e = rm().unknown(void 0), t = e.domain, n = e.range, r = 0, i = 1, a, o, s = !1, c = 0, l = 0, u = .5;
	function d() {
		var e = t().length, d = i < r, f = d ? i : r, p = d ? r : i;
		a = (p - f) / Math.max(1, e - c + l * 2), s && (a = Math.floor(a)), f += (p - f - a * (e - c)) * u, o = a * (1 - c), s && (f = Math.round(f), o = Math.round(o));
		var m = function(e, t, n) {
			e = +e, t = +t, n = (i = arguments.length) < 2 ? (t = e, e = 0, 1) : i < 3 ? 1 : +n;
			for (var r = -1, i = Math.max(0, Math.ceil((t - e) / n)) | 0, a = Array(i); ++r < i;) a[r] = e + r * n;
			return a;
		}(e).map(function(e) {
			return f + a * e;
		});
		return n(d ? m.reverse() : m);
	}
	return delete e.unknown, e.domain = function(e) {
		return arguments.length ? (t(e), d()) : t();
	}, e.range = function(e) {
		return arguments.length ? ([r, i] = e, r = +r, i = +i, d()) : [r, i];
	}, e.rangeRound = function(e) {
		return [r, i] = e, r = +r, i = +i, s = !0, d();
	}, e.bandwidth = function() {
		return o;
	}, e.step = function() {
		return a;
	}, e.round = function(e) {
		return arguments.length ? (s = !!e, d()) : s;
	}, e.padding = function(e) {
		return arguments.length ? (c = Math.min(1, l = +e), d()) : c;
	}, e.paddingInner = function(e) {
		return arguments.length ? (c = Math.min(1, e), d()) : c;
	}, e.paddingOuter = function(e) {
		return arguments.length ? (l = +e, d()) : l;
	}, e.align = function(e) {
		return arguments.length ? (u = Math.max(0, Math.min(1, e)), d()) : u;
	}, e.copy = function() {
		return im(t(), [r, i]).round(s).paddingInner(c).paddingOuter(l).align(u);
	}, tm.apply(d(), arguments);
}
function am(e) {
	return +e;
}
var om = [0, 1];
function sm(e) {
	return e;
}
function cm(e, t) {
	return (t -= e = +e) ? function(n) {
		return (n - e) / t;
	} : function(e) {
		return function() {
			return e;
		};
	}(isNaN(t) ? NaN : .5);
}
function lm(e, t, n) {
	var r = e[0], i = e[1], a = t[0], o = t[1];
	return i < r ? (r = cm(i, r), a = n(o, a)) : (r = cm(r, i), a = n(a, o)), function(e) {
		return a(r(e));
	};
}
function um(e, t, n) {
	var r = Math.min(e.length, t.length) - 1, i = Array(r), a = Array(r), o = -1;
	for (e[r] < e[0] && (e = e.slice().reverse(), t = t.slice().reverse()); ++o < r;) i[o] = cm(e[o], e[o + 1]), a[o] = n(t[o], t[o + 1]);
	return function(t) {
		var n = oc(e, t, 1, r) - 1;
		return a[n](i[n](t));
	};
}
function dm() {
	var e = function() {
		var e = om, t = om, n = hf, r, i, a, o = sm, s, c, l;
		function u() {
			var n = Math.min(e.length, t.length);
			return o !== sm && (o = function(e, t) {
				var n;
				return e > t && (n = e, e = t, t = n), function(n) {
					return Math.max(e, Math.min(t, n));
				};
			}(e[0], e[n - 1])), s = n > 2 ? um : lm, c = l = null, d;
		}
		function d(i) {
			return i == null || isNaN(i = +i) ? a : (c ||= s(e.map(r), t, n))(r(o(i)));
		}
		return d.invert = function(n) {
			return o(i((l ||= s(t, e.map(r), ff))(n)));
		}, d.domain = function(t) {
			return arguments.length ? (e = Array.from(t, am), u()) : e.slice();
		}, d.range = function(e) {
			return arguments.length ? (t = Array.from(e), u()) : t.slice();
		}, d.rangeRound = function(e) {
			return t = Array.from(e), n = gf, u();
		}, d.clamp = function(e) {
			return arguments.length ? (o = e ? !0 : sm, u()) : o !== sm;
		}, d.interpolate = function(e) {
			return arguments.length ? (n = e, u()) : n;
		}, d.unknown = function(e) {
			return arguments.length ? (a = e, d) : a;
		}, function(e, t) {
			return r = e, i = t, u();
		};
	}()(sm, sm);
	return e.copy = function() {
		return function(e, t) {
			return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown());
		}(e, dm());
	}, tm.apply(e, arguments), function(e) {
		var t = e.domain;
		return e.ticks = function(e) {
			var n = t();
			return function(e, t, n) {
				if (t = +t, e = +e, !((n = +n) > 0)) return [];
				if (e === t) return [e];
				let r = t < e, [i, a, o] = r ? hc(t, e, n) : hc(e, t, n);
				if (!(a >= i)) return [];
				let s = a - i + 1, c = Array(s);
				if (r) {
					if (o < 0) for (let e = 0; e < s; ++e) c[e] = (a - e) / -o;
					else for (let e = 0; e < s; ++e) c[e] = (a - e) * o;
				} else if (o < 0) for (let e = 0; e < s; ++e) c[e] = (i + e) / -o;
				else for (let e = 0; e < s; ++e) c[e] = (i + e) * o;
				return c;
			}(n[0], n[n.length - 1], e ?? 10);
		}, e.tickFormat = function(e, n) {
			var r = t();
			return function(e, t, n, r) {
				var i = function(e, t, n) {
					t = +t, e = +e, n = +n;
					let r = t < e, i = r ? gc(t, e, n) : gc(e, t, n);
					return (r ? -1 : 1) * (i < 0 ? 1 / -i : i);
				}(e, t, n), a;
				switch ((r = ap(r ?? ",f")).type) {
					case "s":
						var o = Math.max(Math.abs(e), Math.abs(t));
						return r.precision == null && !isNaN(a = _p(i, o)) && (r.precision = a), hp(r, o);
					case "":
					case "e":
					case "g":
					case "p":
					case "r":
						r.precision == null && !isNaN(a = em(i, Math.max(Math.abs(e), Math.abs(t)))) && (r.precision = a - (r.type === "e"));
						break;
					case "f":
					case "%": r.precision == null && !isNaN(a = gp(i)) && (r.precision = a - (r.type === "%") * 2);
				}
				return mp(r);
			}(r[0], r[r.length - 1], e ?? 10, n);
		}, e.nice = function(n) {
			n ??= 10;
			var r = t(), i = 0, a = r.length - 1, o = r[i], s = r[a], c, l, u = 10;
			for (s < o && (l = o, o = s, s = l, l = i, i = a, a = l); u-- > 0;) {
				if ((l = gc(o, s, n)) === c) return r[i] = o, r[a] = s, t(r);
				if (l > 0) o = Math.floor(o / l) * l, s = Math.ceil(s / l) * l;
				else if (l < 0) o = Math.ceil(o * l) / l, s = Math.floor(s * l) / l;
				else break;
				c = l;
			}
			return e;
		}, e;
	}(e);
}
// src/kit/tile/layout.ts
var fm = 6.2, pm = 8, mm = 24, hm = 14, gm = 11, _m = 14, eh = 120, th = 3, nh = .35, rh = .4, ih = 8, ah = 4, oh = 14, sh = .7, ch = 12, lh = 8, uh = 20, $ = (e) => e != null && Number.isFinite(e), dh = (e, t, n) => Math.min(n, Math.max(t, e)), fh = (e) => [...e].length, ph = (e, t, n) => Math.min(n - t, Math.max(t, e)), mh = (e, t) => e.stacked ? t.size < e.series.length : !t.has(0), hh = (e, t) => e.compared && e.series.length > 0 && !t.has(0) && (e.type === "line" || !e.stacked);
function gh(e, t) {
	let n = Math.max(1, Math.floor(t / fm + 1e-9)), r = [...e];
	return r.length <= n ? e : `${r.slice(0, n - 1).join("")}…`;
}
function _h(e, t, n = null, r = null) {
	let [i, a] = function(e, t) {
		let n = e.type === "line", r = 1e400, i = -1e400, a = (e) => {
			$(e) && (e < r && (r = e), e > i && (i = e));
		};
		n || a(0);
		let o = e.series.map((e, t) => t).filter((e) => !t.has(e)), s = hh(e, t), c = e.derive?.kind === "running_total" && mh(e, t);
		for (let t of e.buckets) {
			if (e.stacked && !n) {
				let e = 0, n = 0;
				for (let r of o) {
					let i = t.values[r];
					$(i) && (i >= 0 ? e += i : n += i);
				}
				a(e), a(n);
			} else for (let e of o) a(t.values[e]);
			s && a(t.previous), a(t.target), c && a(t.derived);
		}
		if (!Number.isFinite(r)) return [0, 1];
		let [l, u] = dm().domain([r, i]).nice().domain();
		return l === 0 && u === 0 ? [0, 1] : [l, u];
	}(e, t), o = dm().domain([i, a]), s = r === null ? 1e400 : Math.max(2, Math.floor(r / uh));
	for (let t = 5;; t--) {
		let c = o.ticks(t);
		if (r !== null && i !== a && (c.length > s || c.length < 2)) {
			if (t > 1) continue;
			c = [i, a];
		}
		let l = c.map((t) => e.format(t)), u = Math.max(0, ...l.map(fh)), d = {
			lo: i,
			hi: a,
			ticks: c,
			labels: l,
			widest: u
		};
		if (!n || t <= 1 || c.length < 2 || Math.abs(c[1] - c[0]) / (a - i) * Math.max(0, n(u)) >= fm * u + lh) return d;
	}
}
var eg = (e) => dh(fm * e + _m, 56, eh), tg = (e) => pm + (e?.unitLabel ? hm : 0), ng = (e, t) => e?.unitLabel ? {
	x: t.x,
	y: gm,
	text: e.unitLabel
} : null, rg = (e) => Math.max(pm, Math.ceil(fm * e / 2)), ig = (e) => Math.min(fh(e[e.length - 1] ?? ""), Math.floor(106 / fm)), ag = (e, t) => im().domain(Array.from({ length: e }, (e, t) => t)).range(t).paddingInner(.2).paddingOuter(.1);
function og(e, t) {
	let n = t.step(), r = Math.min(fm * Math.max(0, ...e.map(fh)), 106), i = n > 0 ? Math.max(1, Math.ceil(r / n)) : Math.max(1, e.length), a = e.length > 0 ? function(e, t) {
		let n = e - 1, r = [];
		for (let e = 0; e <= n; e += t) r.push(e);
		return r[r.length - 1] !== n && (r.length > 1 && n - r[r.length - 1] < t && r.pop(), r.push(n)), r;
	}(e.length, i) : [], o = (e) => {
		let t = [i];
		return e > 0 && t.push(a[e] - a[e - 1]), e < a.length - 1 && t.push(a[e + 1] - a[e]), Math.min(...t) * n;
	};
	return a.map((n, r) => ({
		at: (t(n) ?? 0) + t.bandwidth() / 2,
		label: gh(e[n], o(r)),
		full: e[n]
	}));
}
function sg(e, t, n, r) {
	let i = e.step(), a = (i - e.bandwidth()) / 2;
	return Array.from({ length: t }, (t, o) => {
		let s = (e(o) ?? 0) - a;
		return r ? {
			x: n.x,
			y: s,
			width: n.width,
			height: i
		} : {
			x: s,
			y: n.y,
			width: i,
			height: n.height
		};
	});
}
var cg = mo().defined((e) => e !== null).x((e) => e[0]).y((e) => e[1]).digits(3);
function lg(e, t, n, r = oe.en, i) {
	let a = e.type === "bar", o = $(t.width) ? Math.max(0, t.width) : 0, s = $(t.height) ? Math.max(0, t.height) : 0, c = e.buckets.map((t, n) => e.ranks[n] ? `${e.ranks[n]} ${t.label}` : t.label), l = dh(fm * Math.max(0, ...c.map(fh)) + _m, 48, eh), u = function(e) {
		let t = 0;
		for (let n of e) n !== null && (t = Math.max(t, fh(n)));
		return t;
	}(e.beside), d = u > 0, f = d && a ? Math.min(eh, ah + Math.ceil(fm * u)) : 0, p = a || i?.categoryLabels !== !1, m = tg(i) + (d && !a ? oh : 0), h = Math.max(0, s - m - (p ? mm : pm)), { lo: g, hi: _, ticks: v, labels: y, widest: b } = _h(e, n, a ? (e) => o - l - Math.max(rg(e), f) : null, a ? null : h), x = a ? l : i?.valueGutter ?? eg(b), S = Math.max(rg(a ? b : ig(c)), f), C = {
		x,
		y: m,
		width: Math.max(0, o - x - S),
		height: h
	}, w = dm().domain([g, _]).range(a ? [C.x, C.x + C.width] : [C.y + C.height, C.y]), T = ag(e.buckets.length, a ? [C.y, C.y + C.height] : [C.x, C.x + C.width]), E = T.bandwidth(), D = w(0), O = !a && fm * u + ah > T.step() ? e.alone : e.beside, k = e.series.map((e, t) => t).filter((e) => !n.has(e)), A = [];
	if (e.stacked) A.push({
		series: -1,
		kind: "value"
	});
	else for (let t of k) A.push({
		series: t,
		kind: "value"
	}), t === 0 && hh(e, n) && A.push({
		series: 0,
		kind: "previous"
	});
	let j = im().domain(A.map((e, t) => t)).range([0, E]).paddingInner(.1), M = (e, t, n, r, i) => {
		let o = w(e), s = w(t), c = Math.max(1, i), l = n + r - (c - i) / 2, u = Math.min(o, s), d = Math.abs(s - o);
		return a ? {
			x: u,
			y: l,
			width: d,
			height: c
		} : {
			x: l,
			y: u,
			width: c,
			height: d
		};
	}, N = (e) => A.length === 1 ? {
		offset: 0,
		across: E
	} : {
		offset: j(e) ?? 0,
		across: j.bandwidth()
	}, P = (t, n, r) => `${t.label}, ${n}: ${e.format(r)}`, F = (t, n) => e.stacked ? n : t.restricted ? "restricted" : t.other ? "other" : n, I = mh(e, n), L = [], R = [], z = [];
	e.buckets.forEach((t, n) => {
		let i = T(n) ?? 0, s = L.length;
		if (t.filled && k.length > 0) {
			let o = e.series[k[0]], s = A.length > 1 && A.some((e) => e.kind === "previous") ? N(0) : {
				offset: 0,
				across: E
			}, c = a ? {
				x: D,
				y: i + s.offset,
				width: th,
				height: Math.max(1, s.across)
			} : {
				x: i + s.offset,
				y: D - th,
				width: Math.max(1, s.across),
				height: th
			};
			L.push({
				...c,
				series: k[0],
				bucket: n,
				kind: "filled",
				fill: _n(o.color),
				opacity: 1,
				pattern: null,
				drill: null,
				summary: `${t.label}, ${o.label}: ${r.tileFilled}`
			});
		}
		if (e.stacked) {
			let r = 0, a = 0, { offset: o, across: s } = N(0);
			if (!t.filled) for (let c of k) {
				let l = t.values[c];
				if (!$(l)) continue;
				let u = e.series[c], [d, f] = l >= 0 ? [r, r + l] : [a + l, a];
				l >= 0 ? r += l : a += l, L.push({
					...M(d, f, i, o, s),
					series: c,
					bucket: n,
					kind: "value",
					fill: _n(u.color),
					opacity: 1,
					pattern: u.pattern,
					drill: t.drills[c] ?? null,
					summary: P(t, u.label, l)
				});
			}
		} else A.forEach((a, o) => {
			let { offset: s, across: c } = N(o), l = e.series[a.series];
			if (a.kind === "previous") {
				let o = t.previous;
				if (!$(o)) return;
				let u = `${t.label}, ${l.label} (${r.tileEarlier}): ${e.format(o)}`;
				L.push({
					...M(Math.min(0, o), Math.max(0, o), i, s, c),
					series: a.series,
					bucket: n,
					kind: "previous",
					fill: _n(l.color),
					opacity: nh,
					pattern: F(t, l.pattern),
					drill: null,
					summary: u
				});
				return;
			}
			let u = t.values[a.series];
			$(u) && !t.filled && L.push({
				...M(Math.min(0, u), Math.max(0, u), i, s, c),
				series: a.series,
				bucket: n,
				kind: "value",
				fill: _n(l.color),
				opacity: 1,
				pattern: F(t, l.pattern),
				drill: t.drills[a.series] ?? null,
				summary: P(t, l.label, u)
			});
		});
		if ($(t.target)) {
			let e = w(t.target), r = i + E * .1, o = i + E * .9;
			R.push(a ? {
				bucket: n,
				x1: e,
				y1: r,
				x2: e,
				y2: o
			} : {
				bucket: n,
				x1: r,
				y1: e,
				x2: o,
				y2: e
			});
		}
		let c = O[n];
		if (c && I) {
			let t = D, r = i + E / 2;
			for (let n = s; n < L.length; n++) {
				let i = L[n];
				i.kind !== "previous" && (e.stacked || i.series === 0) && (t = a ? Math.max(t, i.x + i.width) : Math.min(t, i.y), e.stacked || (r = a ? i.y + i.height / 2 : i.x + i.width / 2));
			}
			z.push(a ? {
				bucket: n,
				x: t + ah,
				y: r,
				text: gh(c, o - (t + ah)),
				anchor: "start"
			} : {
				bucket: n,
				x: ph(r, fm * fh(c) / 2, o),
				y: t - ah,
				text: c,
				anchor: "middle"
			});
		}
	});
	let B = null;
	if (e.derive?.kind === "running_total" && I) {
		let t = (e) => (T(e) ?? 0) + E / 2, n = e.buckets.flatMap((e, n) => $(e.derived) ? [{
			bucket: n,
			cx: a ? w(e.derived) : t(n),
			cy: a ? t(n) : w(e.derived),
			hollow: e.filled
		}] : []);
		if (n.length > 0) {
			let t = Array.from({ length: e.buckets.length }, () => null);
			for (let e of n) t[e.bucket] = [e.cx, e.cy];
			B = {
				d: cg(t) ?? "",
				dots: n
			};
		}
	}
	let V = a ? c.map((e, t) => ({
		at: (T(t) ?? 0) + E / 2,
		label: gh(e, x - _m),
		full: e
	})) : p ? og(c, T) : [];
	return {
		plot: C,
		marks: L,
		targets: R,
		labels: z,
		running: B,
		valueTicks: v.map((e, t) => ({
			at: w(e),
			label: y[t],
			full: y[t]
		})),
		categoryTicks: V,
		zero: D,
		hits: sg(T, e.buckets.length, C, a),
		unit: ng(i, C)
	};
}
var ug = "var(--k-chart-other)", dg = (e) => Math.round(e * 1e3) / 1e3, fg = (e) => e.length >= 2 && e.length <= 4;
function pg(e, t, n, r = oe.en, i) {
	let a = $(t.width) ? Math.max(0, t.width) : 0, o = $(t.height) ? Math.max(0, t.height) : 0, s = i?.categoryLabels !== !1, c = tg(i), l = Math.max(0, o - c - (s ? mm : pm)), u = _h(e, n, null, l), d = e.buckets.map((e) => e.label), f = e.buckets.length, p = e.series.map((e, t) => t).filter((e) => !n.has(e)), m = (t, n) => {
		let r = e.buckets[t].values[n];
		return $(r) ? r : null;
	}, h = (e) => {
		for (let t = f - 1; t >= 0; t--) if (m(t, e) !== null) return t;
		return -1;
	}, g = !i && fg(p) ? p.filter((e) => h(e) >= 0) : [], _ = g.length > 0 ? dh(fm * Math.max(...g.map((t) => fh(e.series[t].label))) + ih, 0, eh) : 0, v = i?.valueGutter ?? eg(u.widest), y = Math.max(rg(ig(d)), _), b = {
		x: v,
		y: c,
		width: Math.max(0, a - v - y),
		height: l
	}, x = dm().domain([u.lo, u.hi]).range([b.y + b.height, b.y]), S = ag(f, [b.x, b.x + b.width]), C = e.buckets.map((e, t) => (S(t) ?? 0) + S.bandwidth() / 2), w = (t) => _n(e.series[t].color) || ug, T = Array.from({ length: f }, (e, t) => t), E = dh(S.bandwidth() * .4, 3, 24), D = (e, t, n = ec) => {
		let r = (t) => e[t] !== null && e[t] !== void 0, i = (e) => t && r(e) && !r(e - 1) && !r(e + 1), a = mo().defined((e) => r(e) && !i(e)).x((e) => C[e]).y((t) => x(e[t])).curve(n)(T), o = T.filter(i).map((t) => {
			let n = dg(x(e[t]));
			return `M${dg(C[t] - E)},${n}L${dg(C[t] + E)},${n}`;
		});
		return `${a ?? ""}${o.join("")}`;
	}, O = (e) => $(e) ? e : null, k = [];
	if (hh(e, n)) {
		let t = D(e.buckets.map((e) => O(e.previous)), !0);
		t && k.push({
			series: 0,
			kind: "previous",
			d: t,
			stroke: w(0),
			opacity: rh,
			dashed: !1
		});
	}
	let A = D(e.buckets.map((e) => O(e.target)), !0);
	A && k.push({
		series: -1,
		kind: "target",
		d: A,
		stroke: "var(--k-fg)",
		opacity: 1,
		dashed: !0
	});
	let j = [];
	for (let t of p) {
		let n = D(e.buckets.map((e, n) => m(n, t)), !1);
		n && k.push({
			series: t,
			kind: "value",
			d: n,
			stroke: w(t),
			opacity: 1,
			dashed: !1
		});
		let i = e.series[t];
		e.buckets.forEach((n, a) => {
			let o = m(a, t);
			o !== null && j.push({
				series: t,
				bucket: a,
				cx: C[a],
				cy: x(o),
				hollow: n.filled,
				stroke: w(t),
				drill: n.filled ? null : n.drills[t] ?? null,
				summary: `${n.label}, ${i.label}: ${n.filled ? r.tileFilled : e.format(o)}`
			});
		});
	}
	if (e.derive?.kind === "running_total" && mh(e, n)) {
		let t = D(e.buckets.map((e) => O(e.derived)), !0, uo);
		t && k.push({
			series: -1,
			kind: "running",
			d: t,
			stroke: "var(--k-fg)",
			opacity: sh,
			dashed: !1
		});
	}
	let M = g.map((t) => {
		let n = h(t);
		return {
			series: t,
			x: C[n] + ih,
			y: x(m(n, t)),
			text: gh(e.series[t].label, _ - ih)
		};
	}), N = [...M].sort((e, t) => e.y - t.y || e.series - t.series);
	for (let e = 1; e < N.length; e++) N[e].y = Math.max(N[e].y, N[e - 1].y + ch);
	let P = b.y + b.height;
	for (let e = N.length - 1; e >= 0; e--) N[e].y = Math.min(N[e].y, P), P = N[e].y - ch;
	return {
		plot: b,
		paths: k,
		dots: j,
		labels: M,
		valueTicks: u.ticks.map((e, t) => ({
			at: x(e),
			label: u.labels[t],
			full: u.labels[t]
		})),
		categoryTicks: s ? og(d, S) : [],
		bucketX: C,
		zero: u.lo < 0 && u.hi > 0 ? x(0) : null,
		hits: sg(S, f, b, !1),
		unit: ng(i, b)
	};
}
var mg = 8, hg = .55, gg = function() {
	var e = go, t = ho, n = null, r = J(0), i = J(_a), a = J(0);
	function o(o) {
		var s, c = (o = co(o)).length, l, u, d = 0, f = Array(c), p = Array(c), m = +r.apply(this, arguments), h = Math.min(_a, Math.max(-_a, i.apply(this, arguments) - m)), g, _ = Math.min(Math.abs(h) / c, a.apply(this, arguments)), v = _ * (h < 0 ? -1 : 1), y;
		for (s = 0; s < c; ++s) (y = p[f[s] = s] = +e(o[s], s, o)) > 0 && (d += y);
		for (t == null ? n != null && f.sort(function(e, t) {
			return n(o[e], o[t]);
		}) : f.sort(function(e, n) {
			return t(p[e], p[n]);
		}), s = 0, u = d ? (h - c * v) / d : 0; s < c; ++s, m = g) l = f[s], y = p[l], g = m + (y > 0 ? y * u : 0) + v, p[l] = {
			data: o[l],
			index: s,
			value: y,
			startAngle: m,
			endAngle: g,
			padAngle: _
		};
		return p;
	}
	return o.value = function(t) {
		return arguments.length ? (e = typeof t == "function" ? t : J(+t), o) : e;
	}, o.sortValues = function(e) {
		return arguments.length ? (t = e, n = null, o) : t;
	}, o.sort = function(e) {
		return arguments.length ? (n = e, t = null, o) : n;
	}, o.startAngle = function(e) {
		return arguments.length ? (r = typeof e == "function" ? e : J(+e), o) : r;
	}, o.endAngle = function(e) {
		return arguments.length ? (i = typeof e == "function" ? e : J(+e), o) : i;
	}, o.padAngle = function(e) {
		return arguments.length ? (a = typeof e == "function" ? e : J(+e), o) : a;
	}, o;
}().sort(null), 
// src/kit/tile/Lines.svelte
_g = e("<line part=\"zero\" aria-hidden=\"true\" stroke-width=\"1.5\" class=\"svelte-1klqngy\"></line>"), e_ = e("<path aria-hidden=\"true\" stroke-linejoin=\"round\" class=\"svelte-1klqngy\"></path>"), t_ = e("<circle data-kind=\"dot\" r=\"3.5\" stroke-width=\"2\" class=\"svelte-1klqngy\"></circle>"), n_ = e("<text class=\"name svelte-1klqngy\" dominant-baseline=\"central\"> </text>"), r_ = e("<!><!><!><g aria-hidden=\"true\" class=\"svelte-1klqngy\"></g>", 1), i_ = {
	hash: "svelte-1klqngy",
	code: ".name.svelte-1klqngy {font-size:11px;font-weight:500;}path.svelte-1klqngy, circle.svelte-1klqngy, .name.svelte-1klqngy {transition:opacity 120ms;}[aria-hidden='true'].svelte-1klqngy {pointer-events:none;}[tabindex].svelte-1klqngy {outline:none;-webkit-tap-highlight-color:transparent;}[role='button'].svelte-1klqngy:not([aria-disabled='true']) {cursor:pointer;}[tabindex].svelte-1klqngy:focus-visible {outline:2px solid var(--k-primary);outline-offset:2px;}\n  @media (prefers-reduced-motion: reduce) {path.svelte-1klqngy, circle.svelte-1klqngy, .name.svelte-1klqngy {transition:none;}\n  }"
};
function a_(e, t) {
	P(t, !0), L(e, i_);
	let n = g(t, "layout", 7), r = g(t, "opens", 7), i = g(t, "tab", 7), s = g(t, "emphasis", 7), c = g(t, "onkey", 7), h = g(t, "onopen", 7), _ = (e, t = 1) => s() !== null && e >= 0 && e !== s() ? Math.min(t, .25) : t;
	var v = {
		get layout() {
			return n();
		},
		set layout(e) {
			n(e), l();
		},
		get opens() {
			return r();
		},
		set opens(e) {
			r(e), l();
		},
		get tab() {
			return i();
		},
		set tab(e) {
			i(e), l();
		},
		get emphasis() {
			return s();
		},
		set emphasis(e) {
			s(e), l();
		},
		get onkey() {
			return c();
		},
		set onkey(e) {
			c(e), l();
		},
		get onopen() {
			return h();
		},
		set onopen(e) {
			h(e), l();
		}
	}, y = r_(), b = I(y), x = (e) => {
		var t = _g();
		M(t, "", {}, { stroke: "var(--k-chart-axis)" }), U(() => {
			u(t, "x1", n().plot.x), u(t, "y1", n().zero), u(t, "x2", n().plot.x + n().plot.width), u(t, "y2", n().zero);
		}), p(e, t);
	};
	f(b, (e) => {
		n().zero !== null && e(x);
	});
	var S = O(b);
	d(S, 17, () => n().paths, (e) => `${e.kind}:${e.series}`, (e, t) => {
		var n = e_();
		let r;
		U((e) => {
			u(n, "data-kind", z(t).kind), u(n, "data-series", z(t).series), u(n, "d", z(t).d), u(n, "stroke-width", z(t).kind === "target" || z(t).kind === "running" ? 1.5 : 2), u(n, "stroke-linecap", z(t).dashed ? "butt" : "round"), u(n, "stroke-dasharray", z(t).dashed ? "4 3" : void 0), r = M(n, "", r, {
				fill: "none",
				stroke: z(t).stroke,
				opacity: e
			});
		}, [() => _(z(t).series, z(t).opacity)]), p(e, n);
	});
	var C = O(S);
	d(C, 17, () => n().dots, (e) => `${e.series}:${e.bucket}`, (e, t) => {
		var n = t_();
		let a;
		U((e) => {
			u(n, "role", r() ? "button" : "img"), u(n, "tabindex", i()?.bucket === z(t).bucket && i().series === z(t).series ? 0 : -1), u(n, "aria-label", z(t).summary), u(n, "aria-disabled", r() && !z(t).drill ? "true" : void 0), u(n, "data-bucket", z(t).bucket), u(n, "data-series", z(t).series), u(n, "cx", z(t).cx), u(n, "cy", z(t).cy), a = M(n, "", a, {
				fill: z(t).hollow ? "var(--k-surface)" : z(t).stroke,
				stroke: z(t).stroke,
				opacity: e
			});
		}, [() => _(z(t).series)]), H("click", n, (e) => h()(z(t), e)), j("auxclick", n, (e) => h()(z(t), e)), H("keydown", n, (e) => c()(e, z(t))), p(e, n);
	});
	var w = O(C);
	return d(w, 21, () => n().labels, (e) => e.series, (e, t) => {
		var n = n_();
		let r;
		var i = k(n, !0);
		U((e) => {
			u(n, "x", z(t).x), u(n, "y", z(t).y), r = M(n, "", r, {
				fill: "var(--k-fg)",
				opacity: e
			}), m(i, z(t).text);
		}, [() => _(z(t).series)]), p(e, n);
	}), a(w), p(e, y), o(v);
}
r(["click", "keydown"]), n(a_, {
	layout: {},
	opens: {},
	tab: {},
	emphasis: {},
	onkey: {},
	onopen: {}
}, [], [], { mode: "open" });
// src/kit/tile/Pie.svelte
var o_ = e("<path part=\"slice\" data-kind=\"slice\" data-series=\"0\" stroke-width=\"2\" stroke-linejoin=\"round\" class=\"svelte-11o6kon\"></path>"), s_ = e("<g></g>"), c_ = {
	hash: "svelte-11o6kon",
	code: "path.svelte-11o6kon {outline:none;-webkit-tap-highlight-color:transparent;}path[role='button'].svelte-11o6kon:not([aria-disabled='true']) {cursor:pointer;}path.svelte-11o6kon:focus-visible {outline:2px solid var(--k-primary);outline-offset:2px;}"
};
function l_(e, t) {
	P(t, !0), L(e, c_);
	let n = g(t, "layout", 7), r = g(t, "ids", 7), i = g(t, "opens", 7), s = g(t, "tab", 7), c = g(t, "onkey", 7), f = g(t, "onopen", 7), m = (e) => ({
		bucket: e.bucket,
		series: 0,
		drill: e.drill
	});
	var h = {
		get layout() {
			return n();
		},
		set layout(e) {
			n(e), l();
		},
		get ids() {
			return r();
		},
		set ids(e) {
			r(e), l();
		},
		get opens() {
			return i();
		},
		set opens(e) {
			i(e), l();
		},
		get tab() {
			return s();
		},
		set tab(e) {
			s(e), l();
		},
		get onkey() {
			return c();
		},
		set onkey(e) {
			c(e), l();
		},
		get onopen() {
			return f();
		},
		set onopen(e) {
			f(e), l();
		}
	}, _ = s_();
	return d(_, 21, () => n().slices, (e) => e.bucket, (e, t) => {
		var n = o_();
		let a;
		U((e) => {
			u(n, "role", i() ? "button" : "img"), u(n, "tabindex", s()?.bucket === z(t).bucket ? 0 : -1), u(n, "aria-label", z(t).summary), u(n, "aria-disabled", i() && !z(t).drill ? "true" : void 0), u(n, "data-bucket", z(t).bucket), u(n, "d", z(t).d), a = M(n, "", a, {
				fill: e,
				stroke: "var(--k-surface)"
			});
		}, [() => ((e) => e.pattern ? `url(#${r()[e.pattern]})` : e.fill || "var(--k-chart-other)")(z(t))]), H("click", n, (e) => f()(m(z(t)), e)), j("auxclick", n, (e) => f()(m(z(t)), e)), H("keydown", n, (e) => c()(e, m(z(t)))), p(e, n);
	}), a(_), U(() => u(_, "transform", `translate(${n().cx ?? ""} ${n().cy ?? ""})`)), p(e, _), o(h);
}
r(["click", "keydown"]), n(l_, {
	layout: {},
	ids: {},
	opens: {},
	tab: {},
	onkey: {},
	onopen: {}
}, [], [], { mode: "open" });
// src/kit/tile/ChartPlot.svelte
var u_ = e("<rect class=\"strip svelte-1ycirdq\" aria-hidden=\"true\"></rect>"), d_ = e("<line class=\"crosshair svelte-1ycirdq\"></line>"), f_ = e("<!><!>", 1), p_ = t("<div class=\"panel svelte-1ycirdq\"><svg class=\"svelte-1ycirdq\"><!><!><g part=\"plot\" role=\"group\"><!><!></g></svg></div>"), m_ = {
	hash: "svelte-1ycirdq",
	code: ".panel.svelte-1ycirdq {position:relative;flex:1 1 0;min-width:0;min-height:0;}svg.svelte-1ycirdq {position:absolute;inset:0;display:block;width:100%;height:100%;}.strip.svelte-1ycirdq {fill:transparent;}.crosshair.svelte-1ycirdq {stroke-width:1;pointer-events:none;}"
};
function h_(e, t) {
	let n = w();
	P(t, !0), L(e, m_);
	let r = g(t, "model", 7), i = g(t, "size", 7), c = g(t, "options", 7), m = g(t, "hidden", 7), h = g(t, "emphasis", 7), _ = g(t, "active", 7), v = g(t, "text", 7), b = g(t, "label", 7), S = g(t, "host", 7), C = g(t, "ontip", 7), T = {
		other: `${n}-other`,
		restricted: `${n}-restricted`
	}, k = re(void 0), A = re(null), N = null, F = W(() => mt(r().type)), R = W(() => r().type === "bar" || r().type === "column" ? lg(r(), i(), m(), v(), c()) : null), B = W(() => r().type === "line" ? pg(r(), i(), m(), v(), c()) : null), ee = W(() => z(F) ? function(e, t) {
		let n = $(t.width) ? Math.max(0, t.width) : 0, r = $(t.height) ? Math.max(0, t.height) : 0, i = Math.max(0, Math.min(n, r) / 2 - mg), a = e.type === "donut" ? hg * i : 0, o = function() {
			var e = no, t = ro, n = J(0), r = null, i = io, a = ao, o = oo, s = null, c = to(l);
			function l() {
				var l, u, d = +e.apply(this, arguments), f = +t.apply(this, arguments), p = i.apply(this, arguments) - ga, m = a.apply(this, arguments) - ga, h = ua(m - p), g = m > p;
				if (s ||= l = c(), f < d && (u = f, f = d, d = u), !(f > Z)) s.moveTo(0, 0);
				else if (h > _a - Z) s.moveTo(f * da(p), f * X(p)), s.arc(0, 0, f, p, m, !g), d > Z && (s.moveTo(d * da(m), d * X(m)), s.arc(0, 0, d, m, p, g));
				else {
					var _ = p, v = m, y = p, b = m, x = h, S = h, C = o.apply(this, arguments) / 2, w = C > Z && (r ? +r.apply(this, arguments) : ma(d * d + f * f)), T = pa(ua(f - d) / 2, +n.apply(this, arguments)), E = T, D = T, O, k;
					if (w > Z) {
						var A = eo(w / d * X(C)), j = eo(w / f * X(C));
						(x -= A * 2) > Z ? (A *= g ? 1 : -1, y += A, b -= A) : (x = 0, y = b = (p + m) / 2), (S -= j * 2) > Z ? (j *= g ? 1 : -1, _ += j, v -= j) : (S = 0, _ = v = (p + m) / 2);
					}
					var M = f * da(_), N = f * X(_), P = d * da(b), F = d * X(b);
					if (T > Z) {
						var I = f * da(v), L = f * X(v), R = d * da(y), z = d * X(y), B;
						if (h < ha) {
							if (B = function(e, t, n, r, i, a, o, s) {
								var c = n - e, l = r - t, u = o - i, d = s - a, f = d * c - u * l;
								if (!(f * f < Z)) return f = (u * (t - a) - d * (e - i)) / f, [e + f * c, t + f * l];
							}(M, N, R, z, I, L, P, F)) {
								var V = M - B[0], H = N - B[1], ee = I - B[0], te = L - B[1], ne = 1 / X(function(e) {
									return e > 1 ? 0 : e < -1 ? ha : Math.acos(e);
								}((V * ee + H * te) / (ma(V * V + H * H) * ma(ee * ee + te * te))) / 2), U = ma(B[0] * B[0] + B[1] * B[1]);
								E = pa(T, (d - U) / (ne - 1)), D = pa(T, (f - U) / (ne + 1));
							} else E = D = 0;
						}
					}
					S > Z ? D > Z ? (O = so(R, z, M, N, f, D, g), k = so(I, L, P, F, f, D, g), s.moveTo(O.cx + O.x01, O.cy + O.y01), D < T ? s.arc(O.cx, O.cy, D, Y(O.y01, O.x01), Y(k.y01, k.x01), !g) : (s.arc(O.cx, O.cy, D, Y(O.y01, O.x01), Y(O.y11, O.x11), !g), s.arc(0, 0, f, Y(O.cy + O.y11, O.cx + O.x11), Y(k.cy + k.y11, k.cx + k.x11), !g), s.arc(k.cx, k.cy, D, Y(k.y11, k.x11), Y(k.y01, k.x01), !g))) : (s.moveTo(M, N), s.arc(0, 0, f, _, v, !g)) : s.moveTo(M, N), !(d > Z) || !(x > Z) ? s.lineTo(P, F) : E > Z ? (O = so(P, F, I, L, d, -E, g), k = so(M, N, R, z, d, -E, g), s.lineTo(O.cx + O.x01, O.cy + O.y01), E < T ? s.arc(O.cx, O.cy, E, Y(O.y01, O.x01), Y(k.y01, k.x01), !g) : (s.arc(O.cx, O.cy, E, Y(O.y01, O.x01), Y(O.y11, O.x11), !g), s.arc(0, 0, d, Y(O.cy + O.y11, O.cx + O.x11), Y(k.cy + k.y11, k.cx + k.x11), g), s.arc(k.cx, k.cy, E, Y(k.y11, k.x11), Y(k.y01, k.x01), !g))) : s.arc(0, 0, d, b, y, g);
				}
				if (s.closePath(), l) return s = null, l + "" || null;
			}
			return l.centroid = function() {
				var n = (+e.apply(this, arguments) + +t.apply(this, arguments)) / 2, r = (+i.apply(this, arguments) + +a.apply(this, arguments)) / 2 - ha / 2;
				return [da(r) * n, X(r) * n];
			}, l.innerRadius = function(t) {
				return arguments.length ? (e = typeof t == "function" ? t : J(+t), l) : e;
			}, l.outerRadius = function(e) {
				return arguments.length ? (t = typeof e == "function" ? e : J(+e), l) : t;
			}, l.cornerRadius = function(e) {
				return arguments.length ? (n = typeof e == "function" ? e : J(+e), l) : n;
			}, l.padRadius = function(e) {
				return arguments.length ? (r = e == null ? null : typeof e == "function" ? e : J(+e), l) : r;
			}, l.startAngle = function(e) {
				return arguments.length ? (i = typeof e == "function" ? e : J(+e), l) : i;
			}, l.endAngle = function(e) {
				return arguments.length ? (a = typeof e == "function" ? e : J(+e), l) : a;
			}, l.padAngle = function(e) {
				return arguments.length ? (o = typeof e == "function" ? e : J(+e), l) : o;
			}, l.context = function(e) {
				return arguments.length ? (s = e ?? null, l) : s;
			}, l;
		}().innerRadius(a).outerRadius(i), s = [];
		for (let t = 0; t < e.buckets.length; t++) fn(e.buckets[t]) && s.push(t);
		let c = gg(s.map((t) => e.buckets[t].values[0])).map((t, n) => {
			let r = s[n], i = e.buckets[r], a = e.slices[r];
			return {
				bucket: r,
				d: o(t) ?? "",
				fill: _n(a.color),
				pattern: a.pattern,
				drill: i.drills[0] ?? null,
				summary: `${i.label}: ${e.format(i.values[0])} (${a.share})`
			};
		});
		return {
			cx: n / 2,
			cy: r / 2,
			outer: i,
			inner: a,
			slices: c
		};
	}(r(), i()) : null), te = W(() => (z(B) ?? z(R))?.hits ?? []), ne = W(() => mi(z(A), r(), m())), G = W(() => r().drill.enabled), ie = W(() => r().unitLabel ? `${b() || r().splitLabel} · ${r().unitLabel}` : b() || r().splitLabel);
	E(() => {
		let e = r(), t = N;
		e !== t && (N = e, t && x(() => {
			K(A, t.type === e.type ? mi(z(A), e, m()) : null);
		}));
	});
	let q = "[data-bucket][tabindex]";
	function oe(e, t) {
		t instanceof MouseEvent && !oi(t) || e?.drill && ae(S(), "af-drill", {
			...e.drill,
			newTab: ai(t)
		});
	}
	function se(e, t) {
		let n = oi(t) ? _i(r(), e, m()) : null;
		n && ae(S(), "af-drill", {
			...n,
			newTab: ai(t)
		});
	}
	function ce(e) {
		let t = (e) => {
			z(G) && si(e);
		};
		return e.addEventListener("mousedown", t), () => e.removeEventListener("mousedown", t);
	}
	function le(e, t) {
		if (!e.altKey) {
			if (e.key === "Enter" || e.key === " ") e.preventDefault(), oe(t, e);
			else if (di(e.key) && !e.ctrlKey && !e.metaKey) {
				e.preventDefault();
				let n = {
					bucket: t.bucket,
					series: t.series
				}, i = function(e, t, n, r) {
					let i = n.type === "bar", [a, o] = i ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"], [s, c] = i ? ["ArrowLeft", "ArrowRight"] : n.stacked ? ["ArrowDown", "ArrowUp"] : ["ArrowUp", "ArrowDown"], l = n.buckets.length, u = (t) => ui(n, r, t, e.series), d = (t) => ui(n, r, e.bucket, t), f = (t) => t === null || t === e.bucket ? e : {
						bucket: t,
						series: e.series
					}, p = (t) => t === null || t === e.series ? e : {
						bucket: e.bucket,
						series: t
					};
					switch (mt(n.type) ? pi(t) : t) {
						case a: return f(fi(e.bucket, -1, l, u));
						case o: return f(fi(e.bucket, 1, l, u));
						case s: return p(fi(e.series, -1, n.series.length, d));
						case c: return p(fi(e.series, 1, n.series.length, d));
						case "Home": return f(fi(-1, 1, l, u));
						case "End": return f(fi(l, -1, l, u));
						default: return e;
					}
				}(n, e.key, r(), m());
				i !== n && z(k)?.querySelector(`${q}[data-bucket="${i.bucket}"][data-series="${i.series}"]`)?.focus();
			}
		}
	}
	var ue = {
		get model() {
			return r();
		},
		set model(e) {
			r(e), l();
		},
		get size() {
			return i();
		},
		set size(e) {
			i(e), l();
		},
		get options() {
			return c();
		},
		set options(e) {
			c(e), l();
		},
		get hidden() {
			return m();
		},
		set hidden(e) {
			m(e), l();
		},
		get emphasis() {
			return h();
		},
		set emphasis(e) {
			h(e), l();
		},
		get active() {
			return _();
		},
		set active(e) {
			_(e), l();
		},
		get text() {
			return v();
		},
		set text(e) {
			v(e), l();
		},
		get label() {
			return b();
		},
		set label(e) {
			b(e), l();
		},
		get host() {
			return S();
		},
		set host(e) {
			S(e), l();
		},
		get ontip() {
			return C();
		},
		set ontip(e) {
			C(e), l();
		}
	}, de = p_(), fe = V(de), pe = V(fe);
	ii(pe, { get ids() {
		return T;
	} });
	var me = O(pe), he = (e) => {
		ur(e, {
			get layout() {
				return z(B);
			},
			horizontal: !1
		});
	}, ge = (e) => {
		{
			let t = W(() => r().type === "bar");
			ur(e, {
				get layout() {
					return z(R);
				},
				get zero() {
					return z(R).zero;
				},
				get horizontal() {
					return z(t);
				}
			});
		}
	};
	f(me, (e) => {
		z(B) ? e(he) : z(R) && e(ge, 1);
	});
	var _e = O(me), et = V(_e);
	d(et, 17, () => z(te), D, (e, t, n) => {
		var r = u_();
		u(r, "data-bucket", n), U(() => {
			u(r, "x", z(t).x), u(r, "y", z(t).y), u(r, "width", z(t).width), u(r, "height", z(t).height);
		}), H("click", r, (e) => se(n, e)), j("auxclick", r, (e) => se(n, e)), p(e, r);
	});
	var tt = O(et), nt = (e) => {
		var t = f_(), n = I(t), r = (e) => {
			var t = d_();
			M(t, "", {}, { stroke: "var(--k-chart-axis)" }), U(() => {
				u(t, "x1", z(B).bucketX[_()]), u(t, "y1", z(B).plot.y), u(t, "x2", z(B).bucketX[_()]), u(t, "y2", z(B).plot.y + z(B).plot.height);
			}), p(e, t);
		};
		f(n, (e) => {
			_() !== null && e(r);
		}), a_(O(n), {
			get layout() {
				return z(B);
			},
			get opens() {
				return z(G);
			},
			get tab() {
				return z(ne);
			},
			get emphasis() {
				return h();
			},
			onkey: le,
			onopen: oe
		}), p(e, t);
	}, rt = (e) => {
		ni(e, {
			get marks() {
				return z(R).marks;
			},
			get targets() {
				return z(R).targets;
			},
			get labels() {
				return z(R).labels;
			},
			get running() {
				return z(R).running;
			},
			get ids() {
				return T;
			},
			get opens() {
				return z(G);
			},
			get tab() {
				return z(ne);
			},
			get emphasis() {
				return h();
			},
			onkey: le,
			onopen: oe
		});
	}, it = (e) => {
		l_(e, {
			get layout() {
				return z(ee);
			},
			get ids() {
				return T;
			},
			get opens() {
				return z(G);
			},
			get tab() {
				return z(ne);
			},
			onkey: le,
			onopen: oe
		});
	};
	return f(tt, (e) => {
		z(B) ? e(nt) : z(R) ? e(rt, 1) : z(ee) && e(it, 2);
	}), a(_e), y(_e, (e) => K(k, e), () => z(k)), s(_e, () => ce), a(fe), a(de), U(() => {
		u(fe, "viewBox", `0 0 ${i().width ?? ""} ${i().height ?? ""}`), u(_e, "aria-label", z(ie));
	}), H("pointerover", _e, function(e) {
		let t = e.target?.closest("[data-bucket]");
		if (!t) return;
		let n = Number(t.dataset.bucket);
		_() !== n && C()({
			bucket: n,
			anchor: function(e) {
				let t = (e) => {
					let t = e.getBoundingClientRect();
					return r().type === "bar" ? t.right : -t.top;
				}, n = null;
				for (let r of z(k)?.querySelectorAll(`${q}[data-bucket="${e}"]`) ?? []) (!n || t(r) > t(n)) && (n = r);
				return n;
			}(n) ?? t
		});
	}), j("pointerleave", _e, () => C()(null)), H("focusin", _e, function(e) {
		let t = ((e) => e.target?.closest(q) ?? null)(e);
		if (!t) return;
		let n = Number(t.dataset.bucket);
		K(A, {
			bucket: n,
			series: Number(t.dataset.series)
		}), C()({
			bucket: n,
			anchor: t
		});
	}), H("focusout", _e, function(e) {
		z(k) && e.relatedTarget instanceof Node && z(k).contains(e.relatedTarget) || C()(null);
	}), p(e, de), o(ue);
}
r([
	"pointerover",
	"focusin",
	"focusout",
	"click"
]), n(h_, {
	model: {},
	size: {},
	options: {},
	hidden: {},
	emphasis: {},
	active: {},
	text: {},
	label: {},
	host: {},
	ontip: {}
}, [], [], { mode: "open" });
// src/kit/tile/Swatch.svelte
var g_ = t("<span class=\"run svelte-1etllxt\"></span><span class=\"point svelte-1etllxt\"></span>", 1), __ = t("<span aria-hidden=\"true\"><!></span>"), e1 = {
	hash: "svelte-1etllxt",
	code: ".swatch.svelte-1etllxt {display:inline-block;flex:none;width:10px;height:10px;border-radius:2px;background:var(--tone);}.swatch.faint.svelte-1etllxt {opacity:0.4;}.box.other.svelte-1etllxt {background:repeating-linear-gradient(45deg, var(--k-chart-hatch) 0 2px, var(--k-chart-other) 2px 6px);}.box.restricted.svelte-1etllxt {background:repeating-linear-gradient(-45deg, var(--k-chart-hatch) 0 2px, var(--k-chart-other) 2px 6px);}.line.svelte-1etllxt {width:14px;height:2px;border-radius:1px;}\n  /* The running total as the chart draws it: a line at 0.7 with a dot on it. A target's rule has neither. */.ink.svelte-1etllxt {position:relative;width:14px;height:2px;border-radius:0;background:none;}.run.svelte-1etllxt {position:absolute;inset:0;border-radius:1px;background:var(--k-fg);opacity:0.7;}.point.svelte-1etllxt {position:absolute;top:50%;left:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:var(--k-fg);}.rule.svelte-1etllxt {width:14px;height:2px;border-radius:0;background:var(--k-fg);}.dashed.svelte-1etllxt {width:14px;height:0;border-top:2px dashed var(--k-fg);border-radius:0;background:none;}.outline.svelte-1etllxt {box-sizing:border-box;border:1px dashed var(--tone);background:none;}.hollow.svelte-1etllxt {box-sizing:border-box;width:8px;height:8px;border:2px solid var(--tone);border-radius:50%;background:none;}"
};
function t1(e, t) {
	P(t, !0), L(e, e1);
	let n = g(t, "color", 7, null), r = g(t, "pattern", 7, null), s = g(t, "shape", 7, "box"), c = g(t, "faint", 7, !1);
	var u = {
		get color() {
			return n();
		},
		set color(e = null) {
			n(e), l();
		},
		get pattern() {
			return r();
		},
		set pattern(e = null) {
			r(e), l();
		},
		get shape() {
			return s();
		},
		set shape(e = "box") {
			s(e), l();
		},
		get faint() {
			return c();
		},
		set faint(e = !1) {
			c(e), l();
		}
	}, d = __();
	let m, h;
	var _ = V(d), v = (e) => {
		var t = g_();
		N(), p(e, t);
	};
	return f(_, (e) => {
		s() === "ink" && e(v);
	}), a(d), U((e) => {
		m = i(d, 1, `swatch ${s() ?? ""}`, "svelte-1etllxt", m, {
			other: r() === "other",
			restricted: r() === "restricted",
			faint: c()
		}), h = M(d, "", h, { "--tone": e });
	}, [() => _n(n()) || "var(--k-chart-other)"]), p(e, d), o(u);
}
n(t1, {
	color: {},
	pattern: {},
	shape: {},
	faint: {}
}, [], [], { mode: "open" });
// src/kit/tile/ChartTooltip.svelte
var n1 = t("<div class=\"row svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"><!> </span><span class=\"value svelte-10zvhfs\"> </span></div>"), r1 = t("<div class=\"row svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"> </span><span class=\"value svelte-10zvhfs\"> </span></div>"), i1 = t("<div class=\"row muted svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"> </span><span class=\"value svelte-10zvhfs\"> </span></div>"), a1 = t("<div class=\"row muted svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"> </span><span class=\"value svelte-10zvhfs\"> </span></div> <div class=\"row muted svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"> </span><span class=\"value svelte-10zvhfs\"> </span></div>", 1), o1 = t("<div class=\"row strong svelte-10zvhfs\"><span class=\"name svelte-10zvhfs\"> </span><span class=\"value svelte-10zvhfs\"> </span></div>"), s1 = t("<div class=\"hint svelte-10zvhfs\"> </div>"), c1 = t("<div class=\"body af-overlay svelte-10zvhfs\"><div class=\"title svelte-10zvhfs\"> </div> <!> <!> <!> <!> <!> <!> <!></div>"), l1 = t("<div class=\"tip svelte-10zvhfs\" part=\"tooltip\" role=\"tooltip\" popover=\"manual\"><!></div>"), u1 = {
	hash: "svelte-10zvhfs",
	code: ".tip.svelte-10zvhfs {width:max-content;max-width:min(320px, calc(100vw - 8px));pointer-events:none;font-size:12px;line-height:18px;}.body.svelte-10zvhfs {padding:6px 10px;}.title.svelte-10zvhfs {margin-bottom:2px;font-weight:600;overflow-wrap:anywhere;}.row.svelte-10zvhfs {display:flex;align-items:center;justify-content:space-between;gap:16px;}.name.svelte-10zvhfs {display:inline-flex;align-items:center;gap:6px;min-width:0;overflow-wrap:anywhere;}.value.svelte-10zvhfs {font-variant-numeric:tabular-nums;text-align:end;white-space:nowrap;}.muted.svelte-10zvhfs {color:var(--k-muted);}.strong.svelte-10zvhfs {font-weight:600;}.hint.svelte-10zvhfs {margin-top:4px;padding-top:4px;border-top:1px solid var(--k-line);color:var(--k-muted);}"
};
function d1(e, t) {
	P(t, !0), L(e, u1);
	let n = g(t, "model", 7), r = g(t, "anchor", 7), i = g(t, "side", 7), s = g(t, "line", 7), c = g(t, "text", 7), u = g(t, "host", 7), h = re(void 0), v = re(_({
		left: 0,
		top: 0
	})), b = !1;
	C(() => () => {
		b && (u().dataset.raised = "false");
	}), C(() => {
		let e = z(h), t = n() !== null && !!r()?.isConnected;
		if (ie(e, t, u()), b = t && !!e?.isConnected, e && t && r()) {
			let t = {
				width: document.documentElement.clientWidth,
				height: document.documentElement.clientHeight
			};
			K(v, function(e, t, n, r) {
				let i, a;
				return r === "above" ? (i = e.left + e.width / 2 - t.width / 2, (a = e.top - ea - t.height) < ta && (a = e.top + e.height + ea)) : ((i = e.left + e.width + ea) + t.width > n.width - ta && (i = e.left - ea - t.width), a = e.top + e.height / 2 - t.height / 2), {
					left: na(i, t.width, n.width),
					top: na(a, t.height, n.height)
				};
			}(r().getBoundingClientRect(), {
				width: e.offsetWidth,
				height: e.offsetHeight
			}, t, i()), !0);
		}
	});
	var x = {
		get model() {
			return n();
		},
		set model(e) {
			n(e), l();
		},
		get anchor() {
			return r();
		},
		set anchor(e) {
			r(e), l();
		},
		get side() {
			return i();
		},
		set side(e) {
			i(e), l();
		},
		get line() {
			return s();
		},
		set line(e) {
			s(e), l();
		},
		get text() {
			return c();
		},
		set text(e) {
			c(e), l();
		},
		get host() {
			return u();
		},
		set host(e) {
			u(e), l();
		}
	}, S = l1();
	let w;
	var T = V(S), E = (e) => {
		var t = c1(), r = V(t), i = k(r, !0), o = O(r, 2);
		d(o, 17, () => n().rows, D, (e, t) => {
			var n = n1(), r = V(n), i = V(r);
			{
				let e = W(() => s() ? "line" : "box");
				t1(i, {
					get color() {
						return z(t).color;
					},
					get pattern() {
						return z(t).pattern;
					},
					get shape() {
						return z(e);
					}
				});
			}
			var o = O(i, 1, !0);
			a(r);
			var c = O(r), l = k(c, !0);
			a(n), U(() => {
				m(o, z(t).label), m(l, z(t).value);
			}), p(e, n);
		});
		var l = O(o, 2), u = (e) => {
			var t = r1(), r = V(t), i = k(r, !0), o = O(r), s = k(o, !0);
			a(t), U(() => {
				m(i, c().tileShare), m(s, n().share);
			}), p(e, t);
		};
		f(l, (e) => {
			n().share !== null && e(u);
		});
		var h = O(l, 2), g = (e) => {
			var t = i1(), r = V(t), i = k(r, !0), o = O(r), s = k(o, !0);
			a(t), U(() => {
				m(i, c().tileTarget), m(s, n().target);
			}), p(e, t);
		};
		f(h, (e) => {
			n().target !== null && e(g);
		});
		var _ = O(h, 2), v = (e) => {
			var t = i1(), r = V(t), i = k(r, !0), o = O(r), s = k(o, !0);
			a(t), U(() => {
				m(i, n().derived.label), m(s, n().derived.value);
			}), p(e, t);
		};
		f(_, (e) => {
			n().derived !== null && e(v);
		});
		var y = O(_, 2), b = (e) => {
			var t = a1(), r = I(t), i = V(r), o = k(i, !0), s = O(i), l = k(s, !0);
			a(r);
			var u = O(r, 2), d = V(u), f = k(d, !0), h = O(d), g = k(h, !0);
			a(u), U(() => {
				m(o, c().tileEarlier), m(l, n().earlier), m(f, c().tileDifference), m(g, n().change);
			}), p(e, t);
		};
		f(y, (e) => {
			n().earlier !== null && e(b);
		});
		var x = O(y, 2), S = (e) => {
			var t = o1(), r = V(t), i = k(r, !0), o = O(r), s = k(o, !0);
			a(t), U(() => {
				m(i, c().tileBarTotal), m(s, n().total);
			}), p(e, t);
		};
		f(x, (e) => {
			n().total !== null && e(S);
		});
		var C = O(x, 2), w = (e) => {
			var t = s1(), r = k(t, !0);
			U(() => m(r, n().hint)), p(e, t);
		};
		f(C, (e) => {
			n().hint && e(w);
		}), a(t), U(() => m(i, n().title)), p(e, t);
	};
	return f(T, (e) => {
		n() && e(E);
	}), a(S), y(S, (e) => K(h, e), () => z(h)), U(() => w = M(S, "", w, {
		left: `${z(v).left ?? ""}px`,
		top: `${z(v).top ?? ""}px`
	})), p(e, S), o(x);
}
n(d1, {
	model: {},
	anchor: {},
	side: {},
	line: {},
	text: {},
	host: {}
}, [], [], { mode: "open" });
// src/kit/tile/DataTable.svelte
var f1 = t("<caption class=\"sr svelte-1rlplzt\"> </caption>"), p1 = t("<th scope=\"col\" class=\"svelte-1rlplzt\"> </th>"), m1 = t("<th scope=\"row\" class=\"svelte-1rlplzt\"> </th>"), h1 = t("<td class=\"svelte-1rlplzt\"> </td>"), g1 = t("<tr class=\"svelte-1rlplzt\"></tr>"), _1 = t("<table part=\"table\" class=\"svelte-1rlplzt\"><!><thead><tr></tr></thead><tbody class=\"svelte-1rlplzt\"></tbody></table>"), e0 = t("<div class=\"box svelte-1rlplzt\"><!></div>"), t0 = {
	hash: "svelte-1rlplzt",
	code: ".box.svelte-1rlplzt {display:flex;flex:0 1 auto;flex-direction:column;min-height:0;max-width:100%;}.sr.svelte-1rlplzt {position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}table.svelte-1rlplzt {width:100%;border-collapse:collapse;font-size:12px;line-height:18px;font-variant-numeric:tabular-nums;}th.svelte-1rlplzt, td.svelte-1rlplzt {padding:4px 8px;border-bottom:1px solid var(--k-line);text-align:end;white-space:nowrap;}th.svelte-1rlplzt {color:var(--k-muted);font-weight:600;}tbody.svelte-1rlplzt th:where(.svelte-1rlplzt) {color:var(--k-fg);font-weight:400;}td.svelte-1rlplzt {color:var(--k-fg);}th.svelte-1rlplzt:first-child {text-align:start;}tbody.svelte-1rlplzt tr:where(.svelte-1rlplzt):last-child > :where(.svelte-1rlplzt) {border-bottom:0;}"
};
function n0(e, t) {
	P(t, !0), L(e, t0);
	let n = g(t, "head", 7), r = g(t, "rows", 7), i = g(t, "label", 7);
	var s = {
		get head() {
			return n();
		},
		set head(e) {
			n(e), l();
		},
		get rows() {
			return r();
		},
		set rows(e) {
			r(e), l();
		},
		get label() {
			return i();
		},
		set label(e) {
			i(e), l();
		}
	}, c = e0(), u = V(c);
	{
		let e = W(() => i() || null);
		ue(u, {
			axis: "both",
			get label() {
				return z(e);
			},
			children: (e, t) => {
				var o = _1(), s = V(o), c = (e) => {
					var t = f1(), n = k(t, !0);
					U(() => m(n, i())), p(e, t);
				};
				f(s, (e) => {
					i() && e(c);
				});
				var l = O(s), u = V(l);
				d(u, 21, n, D, (e, t) => {
					var n = p1(), r = k(n, !0);
					U(() => m(r, z(t))), p(e, n);
				}), a(u), a(l);
				var g = O(l);
				d(g, 21, r, D, (e, t) => {
					var n = g1();
					d(n, 21, () => z(t), D, (e, t, n) => {
						var r = h(), i = I(r), a = (e) => {
							var n = m1(), r = k(n, !0);
							U(() => m(r, z(t))), p(e, n);
						}, o = (e) => {
							var n = h1(), r = k(n, !0);
							U(() => m(r, z(t))), p(e, n);
						};
						f(i, (e) => {
							n === 0 ? e(a) : e(o, -1);
						}), p(e, r);
					}), a(n), p(e, n);
				}), a(g), a(o), p(e, o);
			},
			$$slots: { default: !0 }
		});
	}
	return a(c), p(e, c), o(s);
}
n(n0, {
	head: {},
	rows: {},
	label: {}
}, [], [], { mode: "open" });
// src/kit/tile/Legend.svelte
var r0 = t("<button type=\"button\" part=\"legend-item\"><!> </button>"), i0 = t("<span class=\"item slice svelte-1kw4d6\" part=\"legend-item\"><!> <span class=\"detail svelte-1kw4d6\"> </span></span>"), a0 = t("<span class=\"item plain svelte-1kw4d6\" part=\"legend-item\"><!> </span>"), o0 = t("<div class=\"legend svelte-1kw4d6\" part=\"legend\"></div>"), s0 = {
	hash: "svelte-1kw4d6",
	code: ".legend.svelte-1kw4d6 {display:flex;flex-wrap:wrap;gap:0 12px;font-size:12px;line-height:18px;}.item.svelte-1kw4d6 {display:inline-flex;align-items:center;gap:6px;min-height:24px;min-width:0;margin:0;padding:0 4px;border:0;border-radius:4px;background:none;color:var(--k-fg);font:inherit;}.plain.svelte-1kw4d6, .detail.svelte-1kw4d6 {color:var(--k-muted);}.detail.svelte-1kw4d6 {font-variant-numeric:tabular-nums;white-space:nowrap;}\n  /* A figure that does not fit beside its slice's name goes under it whole, not broken between its value and its share. */.slice.svelte-1kw4d6 {flex-wrap:wrap;}button.item.svelte-1kw4d6 {cursor:pointer;-webkit-tap-highlight-color:transparent;}\n  @media (hover: hover) {button.item.svelte-1kw4d6:hover {background:var(--k-hover);} }button.item.svelte-1kw4d6:focus-visible {outline:2px solid var(--k-primary);outline-offset:1px;}.off.svelte-1kw4d6 {color:var(--k-muted);}"
};
function c0(e, t) {
	P(t, !0), L(e, s0);
	let n = g(t, "model", 7), r = g(t, "items", 7), s = g(t, "plain", 7), c = g(t, "hidden", 7), _ = g(t, "text", 7), v = g(t, "onisolate", 7), y = g(t, "onemphasis", 7), b = W(() => n().type === "line"), x = W(() => n().series.length);
	function S(e) {
		switch (e.kind) {
			case "target": return { shape: z(b) ? "dashed" : "rule" };
			case "running": return { shape: "ink" };
			case "filled": return {
				shape: z(b) ? "hollow" : "outline",
				color: n().series[0]?.color ?? null
			};
			case "earlier": return {
				shape: z(b) ? "line" : "box",
				color: e.color,
				pattern: e.pattern,
				faint: !0
			};
			default: return {
				shape: z(b) ? "line" : "box",
				color: e.color,
				pattern: e.pattern,
				faint: e.series !== null && c().has(e.series)
			};
		}
	}
	var C = {
		get model() {
			return n();
		},
		set model(e) {
			n(e), l();
		},
		get items() {
			return r();
		},
		set items(e) {
			r(e), l();
		},
		get plain() {
			return s();
		},
		set plain(e) {
			s(e), l();
		},
		get hidden() {
			return c();
		},
		set hidden(e) {
			c(e), l();
		},
		get text() {
			return _();
		},
		set text(e) {
			_(e), l();
		},
		get onisolate() {
			return v();
		},
		set onisolate(e) {
			v(e), l();
		},
		get onemphasis() {
			return y();
		},
		set onemphasis(e) {
			y(e), l();
		}
	}, w = o0();
	return d(w, 21, r, D, (e, t) => {
		var n = h(), r = I(n), o = (e) => {
			let n = W(() => z(t).series), r = W(() => hi(c(), z(n), z(x)));
			var o = r0();
			let s;
			var l = V(o);
			{
				let e = W(() => S(z(t)));
				t1(l, G(() => z(e)));
			}
			var d = O(l, 1, !0);
			a(o), U((e, n) => {
				s = i(o, 1, "item svelte-1kw4d6", null, s, { off: e }), u(o, "aria-pressed", z(r)), u(o, "aria-label", n), u(o, "title", z(r) ? _().tileShowAll : void 0), m(d, z(t).label);
			}, [() => c().has(z(n)), () => q(_().tileIsolate, { series: z(t).label })]), H("click", o, () => v()(z(n))), j("pointerenter", o, () => y()(z(n))), j("pointerleave", o, () => y()(null)), j("focus", o, () => y()(z(n))), j("blur", o, () => y()(null)), p(e, o);
		}, l = (e) => {
			var n = i0(), r = V(n);
			{
				let e = W(() => S(z(t)));
				t1(r, G(() => z(e)));
			}
			var i = O(r), o = O(i), s = k(o, !0);
			a(n), U(() => {
				m(i, `${z(t).label ?? ""} `), m(s, z(t).detail);
			}), p(e, n);
		}, d = (e) => {
			var n = a0(), r = V(n), i = (e) => {
				{
					let n = W(() => S(z(t)));
					t1(e, G(() => z(n)));
				}
			};
			f(r, (e) => {
				z(t).kind !== "formula" && e(i);
			});
			var o = O(r, 1, !0);
			a(n), U(() => m(o, z(t).label)), p(e, n);
		};
		f(r, (e) => {
			!s() && z(t).kind === "series" && z(t).series !== null && z(x) > 1 ? e(o) : z(t).kind === "slice" ? e(l, 1) : e(d, -1);
		}), p(e, n);
	}), a(w), p(e, w), o(C);
}
r(["click"]), n(c0, {
	model: {},
	items: {},
	plain: {},
	hidden: {},
	text: {},
	onisolate: {},
	onemphasis: {}
}, [], [], { mode: "open" });
// src/kit/tile/ChartView.svelte
var l0 = t("<div class=\"state svelte-9uxzig\" part=\"state\"><p class=\"lead svelte-9uxzig\"> </p></div>"), u0 = t("<div class=\"chart svelte-9uxzig\"></div>"), d0 = t("<!> <!> <!>", 1), f0 = {
	hash: "svelte-9uxzig",
	code: ".state.svelte-9uxzig {position:relative;display:grid;gap:4px;padding:16px 0;}.state.svelte-9uxzig p:where(.svelte-9uxzig) {margin:0;}.lead.svelte-9uxzig {font-weight:500;}.chart.svelte-9uxzig {position:relative;display:flex;flex-grow:1;flex-shrink:1;flex-direction:column;min-width:0;}"
};
function p0(e, t) {
	P(t, !0), L(e, f0);
	let n = g(t, "panels", 7), r = g(t, "table", 7), i = g(t, "text", 7), s = g(t, "locale", 7), c = g(t, "label", 7), u = g(t, "host", 7), _ = /* @__PURE__ */ new Set(), v = re(void 0), b = re(null), S = re(_), w = re(null), T = re(null), D = null, A = W(() => n()[0]), j = W(() => n().length > 1), N = W(() => mt(z(A).type)), F = W(() => z(A).type === "bar"), B = W(() => z(j) ? z(F) ? Math.max(120, 28 * z(A).buckets.length + 40) : 160 : z(F) ? Math.max(160, 28 * z(A).buckets.length + 40) : 240), H = W(() => Math.max(64, z(F) ? 16 * z(A).buckets.length + 24 : 0)), ee = W(() => z(b) ? {
		width: z(b).width,
		height: Math.max(z(H), z(b).height / n().length)
	} : {
		width: 480,
		height: z(B)
	}), te = W(() => z(j) ? function(e, t) {
		let n = -1;
		for (let r of e) r.type !== "bar" && (n = Math.max(n, _h(r, t).widest));
		return n < 0 ? 0 : eg(n);
	}(n(), z(S)) : void 0), ne = W(() => n().map((e, t) => z(j) ? {
		valueGutter: z(te),
		categoryLabels: z(F) || t === n().length - 1,
		unitLabel: e.unitLabel
	} : void 0)), G = W(() => function(e) {
		let [t, ...n] = e;
		return !t || n.length === 0 ? t?.legend ?? [] : [...e.flatMap((e) => e.legend.filter((e) => e.kind === "series")), ...t.legend.filter((e) => e.kind !== "series")];
	}(n())), ie = W(() => r() ? er(n(), z(S), i(), s() ?? void 0) : null), ae = W(() => z(w) ? n()[z(w).panel] : void 0), oe = W(() => z(w) && z(ae) ? function(e, t, n, r, i, a) {
		let o = e.buckets[t], s = li(e, n);
		if (!o) return {
			title: "",
			rows: [],
			target: null,
			earlier: null,
			change: null,
			total: null,
			share: null,
			derived: null,
			hint: null
		};
		let c = mt(e.type) ? e.slices[t] : void 0, l = s.map((t) => {
			let n = e.series[t], i = o.values[t] ?? null, s = e.stacked ? n.pattern : o.restricted ? "restricted" : o.other ? "other" : n.pattern, l = i === null ? r.tileNoData : e.stacked ? `${e.format(i)} · ${on(o.counts[t] ?? 0, a)}` : e.format(i);
			return {
				label: n.label,
				value: l,
				color: c?.color ?? n.color,
				pattern: c ? c.pattern : s
			};
		}), u = null, d = null;
		if (e.compared || o.compared) {
			let t = e.stacked ? s.some((e) => o.values[e] != null) : o.values[0] != null;
			u = o.previous === null ? r.tileNew : e.format(o.previous), d = o.unmatched ? r.tileUnmatched : !t && o.previous !== null ? r.tileGone : R(o.percentChange, a) ?? r.tileNoEarlier;
		}
		let f = e.stacked ? s.map((e) => o.values[e]).filter(ci) : [], p = null, m = null;
		if (e.stacked) {
			let e = s.flatMap((e) => o.drills[e] ? [o.drills[e]] : []);
			e.length > 0 && (m = e.reduce((e, t) => e + t.count, 0));
		} else m = c ? o.drills[0]?.count ?? null : _i(e, t, n)?.count ?? null;
		return i.enabled && m !== null ? p = q(m === 1 ? r.tileOpenRecordsOne : r.tileOpenRecords, { count: on(m, a) }) : i.disabled && (p = r.tileDrillOff), {
			title: o.label,
			rows: l,
			target: ci(o.target) ? e.format(o.target) : null,
			earlier: u,
			change: d,
			total: f.length > 0 ? e.format(f.reduce((e, t) => e + t, 0)) : null,
			share: c ? c.share : null,
			derived: e.derive ? {
				label: e.derive.label,
				value: e.formatDerived(o.derived)
			} : null,
			hint: p
		};
	}(z(ae), z(w).bucket, z(S), i(), z(ae).drill, s() ?? void 0) : null);
	E(() => {
		let e = n(), t = D;
		e !== t && (D = e, t && x(() => {
			K(S, e.length > 1 ? _ : function(e, t, n) {
				let r = t.series.length, i = r > 1 && e.size === r - 1 ? t.series.findIndex((t, n) => !e.has(n)) : -1, a = i < 0 || n.series.length < 2 ? -1 : n.series.findIndex((e) => gi(e) === gi(t.series[i]));
				return a < 0 ? /* @__PURE__ */ new Set() : new Set(n.series.flatMap((e, t) => t === a ? [] : [t]));
			}(z(S), t[0], e[0])), K(w, null), K(T, null);
		}));
	}), E(() => {
		r() && K(w, null);
	}), C(() => {
		let e = z(v);
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver((e) => {
			let t = e[e.length - 1]?.contentRect;
			K(b, t && t.width > 0 ? {
				width: t.width,
				height: t.height
			} : null, !0);
		});
		return t.observe(e), () => t.disconnect();
	});
	var se = {
		get panels() {
			return n();
		},
		set panels(e) {
			n(e), l();
		},
		get table() {
			return r();
		},
		set table(e) {
			r(e), l();
		},
		get text() {
			return i();
		},
		set text(e) {
			i(e), l();
		},
		get locale() {
			return s();
		},
		set locale(e) {
			s(e), l();
		},
		get label() {
			return c();
		},
		set label(e) {
			c(e), l();
		},
		get host() {
			return u();
		},
		set host(e) {
			u(e), l();
		}
	}, ce = h(), le = I(ce), ue = (e) => {
		var t = l0(), n = V(t), r = k(n, !0);
		a(t), U(() => m(r, i().tileNoBuckets)), p(e, t);
	}, de = (e) => {
		var t = d0(), r = I(t), o = (e) => {
			{
				let t = W(() => c() || z(A).splitLabel);
				n0(e, {
					get head() {
						return z(ie).head;
					},
					get rows() {
						return z(ie).rows;
					},
					get label() {
						return z(t);
					}
				});
			}
		}, s = (e) => {
			var t = u0();
			let r;
			d(t, 23, n, (e, t) => `${n().length}:${t}`, (e, t, n) => {
				{
					let r = W(() => z(w)?.panel === z(n) ? z(w).bucket : null);
					h_(e, {
						get model() {
							return z(t);
						},
						get size() {
							return z(ee);
						},
						get options() {
							return z(ne)[z(n)];
						},
						get hidden() {
							return z(S);
						},
						get emphasis() {
							return z(T);
						},
						get active() {
							return z(r);
						},
						get text() {
							return i();
						},
						get label() {
							return c();
						},
						get host() {
							return u();
						},
						ontip: (e) => function(e, t) {
							t ? K(w, {
								panel: e,
								...t
							}) : z(w)?.panel === e && K(w, null);
						}(z(n), e)
					});
				}
			}), a(t), y(t, (e) => K(v, e), () => z(v)), U(() => r = M(t, "", r, {
				"flex-basis": `${z(B) * n().length}px`,
				"min-height": `${z(H) * n().length}px`
			})), p(e, t);
		};
		f(r, (e) => {
			z(ie) ? e(o) : e(s, -1);
		});
		var l = O(r, 2), m = (e) => {
			c0(e, {
				get model() {
					return z(A);
				},
				get items() {
					return z(G);
				},
				get plain() {
					return z(j);
				},
				get hidden() {
					return z(S);
				},
				get text() {
					return i();
				},
				onisolate: (e) => K(S, function(e, t, n) {
					return hi(e, t, n) ? /* @__PURE__ */ new Set() : new Set(Array.from({ length: n }, (e, t) => t).filter((e) => e !== t));
				}(z(S), e, z(A).series.length)),
				onemphasis: (e) => K(T, e, !0)
			});
		};
		f(l, (e) => {
			z(G).length > +!z(N) && e(m);
		});
		var h = O(l, 2);
		{
			let e = W(() => z(w)?.anchor ?? null), t = W(() => z(F) ? "beside" : "above"), n = W(() => z(A).type === "line");
			d1(h, {
				get model() {
					return z(oe);
				},
				get anchor() {
					return z(e);
				},
				get side() {
					return z(t);
				},
				get line() {
					return z(n);
				},
				get text() {
					return i();
				},
				get host() {
					return u();
				}
			});
		}
		p(e, t);
	};
	return f(le, (e) => {
		z(A).empty ? e(ue) : e(de, -1);
	}), p(e, ce), o(se);
}
n(p0, {
	panels: {},
	table: {},
	text: {},
	locale: {},
	label: {},
	host: {}
}, [], [], { mode: "open" });
var m0 = /\[((?:\\[\s\S]|[^\]\\[\r\n])*)\]\(mention:[^)]*\)/g, h0 = /^\d{4}-\d{2}-\d{2}T/, g0 = 8, _0 = /* @__PURE__ */ new Map([
	["approved", "emerald"],
	["active", "emerald"],
	["draft", "amber"],
	["pending", "amber"],
	["suspended", "rose"],
	["inactive", "rose"]
]), ev = /* @__PURE__ */ new Map();
function tv(e, t, n) {
	let r = `${e}|${t ?? ""}`, i = ev.get(r);
	return i || ev.set(r, i = n()), i;
}
var nv = (e) => tv("day", e, () => new Intl.DateTimeFormat(e, { dateStyle: "medium" })), rv = (e) => tv("moment", e, () => new Intl.DateTimeFormat(e, {
	dateStyle: "medium",
	timeStyle: "short"
})), iv = (e) => tv("digits", e, () => new Intl.NumberFormat(e, { maximumSignificantDigits: 15 })), av = (e) => tv("count", e, () => new Intl.NumberFormat(e)), ov = (e) => Array.isArray(e) ? e : [e];
function sv(e, t, n) {
	if (e == null) return "";
	if (typeof e == "string") return e;
	if (typeof e == "number") return iv(n).format(e);
	if (typeof e == "boolean") return e ? t.tileYes : t.tileNo;
	if (Array.isArray(e)) return e.map((e) => sv(e, t, n)).join(", ");
	let r = typeof e == "object" ? function(e) {
		try {
			return JSON.stringify(e) ?? String(e);
		} catch {
			return String(e);
		}
	}(e) : String(e);
	return r.length > 80 ? `${r.slice(0, 79)}…` : r;
}
var cv = (e) => e.includes("](mention:") ? e.replace(m0, (e, t) => t.replace(/\\([\s\S])/g, "$1")) : e;
function lv(e, t) {
	return e && Object.hasOwn(e, t) ? e[t] : void 0;
}
function uv(e, t, n, r) {
	return typeof e == "string" ? t?.get(e) ?? e : sv(e, n, r);
}
function dv(e, t) {
	let n = lv(t, e);
	return typeof n == "string" && n !== "" ? {
		label: n,
		resolved: !0
	} : {
		label: e,
		resolved: !1
	};
}
function fv(e, t, n, r) {
	return typeof e == "string" ? dv(e, t).label : sv(e, n, r);
}
function pv(e, t, n, r) {
	let i = ov(n), a = i[0];
	if (typeof a != "string") return null;
	let o = lv(e.file_labels, t), s = lv(o, a), c = lv(e.file_counts, t), l = typeof c == "number" && Number.isFinite(c) ? c : i.length, u = l > 1 ? l - 1 : 0;
	return typeof s == "string" && s !== "" ? {
		name: s,
		unavailable: !1,
		more: u
	} : o ? {
		name: r.tileFileUnavailable,
		unavailable: !0,
		more: u
	} : {
		name: a.length > g0 ? `${a.slice(0, g0)}…` : a,
		unavailable: !1,
		more: u
	};
}
function mv(e, t, n, r, i) {
	let a = pv(e, t, n, r);
	return a ? a.more > 0 ? `${a.name} +${a.more}` : a.name : sv(n, r, i);
}
function hv(e, t, n) {
	if (!e.includes("](mention:")) return null;
	let r = [], i = "", a = 0, o = (t) => {
		let n = cv(e.slice(a, t));
		n !== "" && (r.push({ text: n }), i += n);
	}, s = e.indexOf("@[");
	for (; s >= 0;) {
		let c = fe(e.slice(s));
		if (!c) {
			s = e.indexOf("@[", s + 1);
			continue;
		}
		o(s);
		let l = ce(c.ref, c.label, t.mentions, n);
		r.push({ mention: l }), i += `@${l.label}`, a = s + c.raw.length, s = e.indexOf("@[", a);
	}
	return r.length === 0 ? null : (o(e.length), {
		text: i,
		parts: r
	});
}
var gv = /\S/;
function _v(e, t) {
	let n = t.type === "multi_select" ? ov(e) : [e];
	if (!n.every((e) => typeof e == "string")) return null;
	let r = n.map((e) => ({
		label: t.labels?.get(e) ?? e,
		color: function(e, t) {
			let n = t.colors?.get(e);
			if (n) return n;
			let r = _0.get(e);
			return r ? ot[r] : null;
		}(e, t)
	})).filter((e) => gv.test(e.label));
	return r.length ? r : null;
}
function ey(e, t) {
	return !t || !Number.isFinite(e) ? null : {
		percent: Math.min(Math.max(e, 0), 100),
		color: t.find((t) => e >= t.at)?.color ?? null
	};
}
function ty(e, t, n) {
	let r = ov(n);
	if (!r.every((e) => typeof e == "string")) return null;
	let i = lv(e.ref_labels, t), a = r.map((e) => dv(e, i)).filter((e) => gv.test(e.label));
	return a.length ? a : null;
}
function ny(e, t, n, r, i) {
	let a = new Map((n ?? []).map((e) => [e.key, e])), o = t.map((e) => function(e, t) {
		let n = t ? ne(t) : void 0, r = null, i = null;
		if (t && (n === "enum" || n === "multi_select")) {
			r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
			for (let e of pe(t)) {
				e.label && r.set(e.value, e.label);
				let t = lt(e.color);
				t && i.set(e.value, t.value);
			}
		}
		return {
			key: e,
			field: t,
			type: n,
			labels: r,
			colors: i,
			bands: n === "number" ? function(e) {
				let t = e?.format_options;
				if (typeof t != "object" || !t || Array.isArray(t) || t.bar !== !0) return null;
				let n = t.bar_bands, r = [];
				if (Array.isArray(n)) for (let e of n) {
					if (typeof e != "object" || !e) continue;
					let { at: t, color: n } = e;
					typeof t == "number" && Number.isFinite(t) && r.push({
						at: t,
						color: lt(typeof n == "string" ? n : null)?.value ?? null
					});
				}
				return r;
			}(t) : null,
			rating: n === "number" && t?.format === "rating"
		};
	}(e.key, a.get(e.key))), s = /* @__PURE__ */ new Set(), c = [];
	return e.forEach((e, t) => {
		let n = typeof e.id == "string" ? e.id : "", a = n === "" ? `#${t}` : n;
		if (s.has(a)) return;
		s.add(a);
		let l = typeof e.entity_id == "string" ? e.entity_id : "";
		c.push({
			key: a,
			record: n,
			entity: l,
			cells: o.map((t) => function(e, t, n, r) {
				let i = function(e, t, n, r) {
					let { key: i, field: a, labels: o } = t, s = lv(e.body, i);
					if (s == null || s === "" || Array.isArray(s) && s.length === 0) return "";
					switch (t.type) {
						case "number": return typeof s == "number" ? v(s, a?.format, a?.format_options, r) : sv(s, n, r);
						case "boolean": return typeof s == "boolean" ? s ? n.tileYes : n.tileNo : sv(s, n, r);
						case "date": {
							let e = typeof s == "string" ? de(s.charAt(10) === "T" ? s.slice(0, 10) : s) : null;
							return e ? nv(r).format(e) : sv(s, n, r);
						}
						case "datetime": {
							let e = typeof s == "string" && h0.test(s) ? new Date(s) : null;
							return e && !Number.isNaN(e.getTime()) ? rv(r).format(e) : sv(s, n, r);
						}
						case "enum": return uv(s, o, n, r);
						case "multi_select": return ov(s).map((e) => uv(e, o, n, r)).join(", ");
						case "reference": return fv(s, lv(e.ref_labels, i), n, r);
						case "reference_list": {
							let t = lv(e.ref_labels, i);
							return ov(s).map((e) => fv(e, t, n, r)).join(", ");
						}
						case "file": return mv(e, i, s, n, r);
						case "list": return Array.isArray(s) ? q(s.length === 1 ? n.tileItemsOne : n.tileItems, { count: av(r).format(s.length) }) : sv(s, n, r);
						default: return typeof s == "string" ? hv(s, e, n)?.text ?? cv(s) : sv(s, n, r);
					}
				}(e, t, n, r);
				if (!gv.test(i)) return {
					kind: "text",
					text: "—"
				};
				let a = lv(e.body, t.key);
				switch (t.type) {
					case "enum":
					case "multi_select": {
						let e = _v(a, t);
						return e ? {
							kind: "options",
							text: i,
							options: e
						} : {
							kind: "text",
							text: i
						};
					}
					case "boolean": return typeof a == "boolean" ? {
						kind: "boolean",
						text: i,
						value: a
					} : {
						kind: "text",
						text: i
					};
					case "number": return typeof a == "number" ? {
						kind: "number",
						text: i,
						bar: t.rating ? null : ey(a, t.bands),
						rating: t.rating
					} : {
						kind: "text",
						text: i
					};
					case "reference":
					case "reference_list": {
						let n = ty(e, t.key, a);
						return n ? {
							kind: "refs",
							text: i,
							refs: n
						} : {
							kind: "text",
							text: i
						};
					}
					case "file": {
						let r = pv(e, t.key, a, n);
						return r ? {
							kind: "file",
							text: i,
							...r
						} : {
							kind: "text",
							text: i
						};
					}
					default: {
						let t = typeof a == "string" ? hv(a, e, n) : null;
						return t ? {
							kind: "rich",
							text: i,
							parts: t.parts
						} : {
							kind: "text",
							text: i
						};
					}
				}
			}(e, t, r, i))
		});
	}), {
		head: t.map((e) => e.label),
		rows: c
	};
}
// src/kit/tile/ListTable.svelte
var ry = t("<span part=\"badge\" class=\"af-chip svelte-17ihsrp\"> </span>"), iy = t("<span part=\"badge\" class=\"af-chip neutral svelte-17ihsrp\"> </span>"), ay = t("<span class=\"chips svelte-17ihsrp\"></span>"), oy = e("<svg class=\"mark check svelte-17ihsrp\" viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" role=\"img\"><path d=\"M3 8.5l3.2 3.2L13 4.5\"></path></svg>"), sy = t("<span class=\"mark none svelte-17ihsrp\" role=\"img\">—</span>"), cy = t("<span part=\"ref\"> </span>"), ly = t("<span class=\"more svelte-17ihsrp\"> </span>"), uy = t("<span class=\"chips svelte-17ihsrp\"><span part=\"file\"><svg class=\"icon clip svelte-17ihsrp\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48\"></path></svg> <span class=\"name\"> </span></span> <!></span>"), dy = t("<span class=\"af-avatar mention-avatar svelte-17ihsrp\" aria-hidden=\"true\"> </span>"), fy = e("<svg part=\"mention-icon\" class=\"icon svelte-17ihsrp\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path></path></svg>"), py = t("<span part=\"mention\" class=\"mention svelte-17ihsrp\"><!> <span class=\"label svelte-17ihsrp\"> </span></span>"), my = t("<span class=\"bar svelte-17ihsrp\"><span class=\"track svelte-17ihsrp\" aria-hidden=\"true\"><span class=\"fill svelte-17ihsrp\"></span></span> <span class=\"figure svelte-17ihsrp\"> </span></span>"), hy = t("<span class=\"rating svelte-17ihsrp\"> </span>"), gy = t("<caption class=\"sr svelte-17ihsrp\"> </caption>"), _y = t("<th scope=\"col\" class=\"svelte-17ihsrp\"> </th>"), e2 = t("<button type=\"button\" class=\"svelte-17ihsrp\"><!></button>"), t2 = t("<td class=\"svelte-17ihsrp\"><!></td>"), n2 = t("<tr class=\"svelte-17ihsrp\"></tr>"), r2 = t("<table part=\"list\"><!><thead><tr></tr></thead><tbody class=\"svelte-17ihsrp\"></tbody></table>"), i2 = t("<div class=\"ring svelte-17ihsrp\"><!></div>"), a2 = {
	hash: "svelte-17ihsrp",
	code: "\n  /* The region's focus ring is drawn over it by a box that does not scroll, inside the region's edge. Outside the edge, a\n     host that takes the frame's padding away, as a dashboard card does, leaves it no room, and the frame scrolls, so it\n     would be cut off; as the viewport's own outline, inset, the sticky header row paints over its top, isolated viewport or\n     not. Isolated, so the ring rises above nothing outside the tile. */.ring.svelte-17ihsrp {position:relative;isolation:isolate;display:flex;flex:1 1 auto;flex-direction:column;min-height:0;min-width:0;max-width:100%;}.ring.svelte-17ihsrp > [data-scope='scroll-area'][data-part='root'] > [data-part='viewport']:focus-visible {outline:none;box-shadow:none;}.ring.svelte-17ihsrp:has([data-scope='scroll-area'][data-part='viewport']:focus-visible)::after {content:'';position:absolute;inset:0;z-index:1;border:2px solid var(--k-primary);pointer-events:none;}.sr.svelte-17ihsrp {position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}table.svelte-17ihsrp {width:100%;border-collapse:collapse;font-size:12px;line-height:18px;}th.svelte-17ihsrp, td.svelte-17ihsrp {padding:4px 8px;border-bottom:1px solid var(--k-line);text-align:start;white-space:nowrap;}th.svelte-17ihsrp {position:sticky;top:0;border-bottom:0;background:var(--k-surface);box-shadow:inset 0 -1px 0 var(--k-line);color:var(--k-muted);font-weight:600;}td.svelte-17ihsrp {color:var(--k-fg);}tbody.svelte-17ihsrp tr:where(.svelte-17ihsrp):last-child > td:where(.svelte-17ihsrp) {border-bottom:0;}.open.svelte-17ihsrp tbody:where(.svelte-17ihsrp) tr[data-record]:where(.svelte-17ihsrp) {cursor:pointer;}\n  @media (hover: hover) {.open.svelte-17ihsrp tbody:where(.svelte-17ihsrp) tr[data-record]:where(.svelte-17ihsrp):hover {background:var(--k-hover);} }button.svelte-17ihsrp {margin:0;padding:0;border:0;border-radius:2px;background:none;color:inherit;font:inherit;text-align:start;cursor:pointer;-webkit-tap-highlight-color:transparent;}\n  @media (hover: hover) {button.svelte-17ihsrp:hover {text-decoration:underline;text-decoration-color:var(--k-muted);text-underline-offset:3px;} }button.svelte-17ihsrp:focus-visible {outline:2px solid var(--k-primary);outline-offset:2px;}.chips.svelte-17ihsrp {display:inline-flex;align-items:center;gap:4px;vertical-align:middle;}\n  /* A badge at the table's own density, so a row with one is no taller than a row with none. */.af-chip.svelte-17ihsrp {padding-block:0;}.mark.svelte-17ihsrp {display:inline-block;vertical-align:middle;}.check.svelte-17ihsrp {fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:var(--k-success);}.none.svelte-17ihsrp {color:var(--k-muted);}.bar.svelte-17ihsrp {display:flex;align-items:center;gap:8px;min-width:7.5rem;}.track.svelte-17ihsrp {flex:1 1 auto;height:5px;overflow:hidden;border-radius:999px;background:color-mix(in oklab, var(--k-fg) 12%, var(--k-surface));}.fill.svelte-17ihsrp {display:block;height:100%;border-radius:999px;background:color-mix(in oklab, var(--k-fg) 40%, var(--k-surface));}.figure.svelte-17ihsrp {flex:none;min-width:3.5rem;text-align:end;font-variant-numeric:tabular-nums;}.rating.svelte-17ihsrp {color:var(--k-warning);}\n  /* An id the server named no record for, and a file it named no file for, are chips in the muted ink. */.af-chip.raw.svelte-17ihsrp, .af-chip.unavailable.svelte-17ihsrp {--k-chip-fg: var(--k-muted);}.icon.svelte-17ihsrp {flex:none;width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;}.clip.svelte-17ihsrp {stroke-linecap:round;stroke-linejoin:round;}.more.svelte-17ihsrp {flex:none;color:var(--k-muted);font-size:11px;font-variant-numeric:tabular-nums;}\n  /* The chip the editor draws for a mention, at the table's density. */.mention.svelte-17ihsrp {display:inline-flex;align-items:center;gap:4px;padding:0 6px;border-radius:999px;vertical-align:middle;background:color-mix(in oklab, var(--k-primary) 12%, transparent);color:var(--k-fg);font-size:0.95em;}.mention[data-state='restricted'].svelte-17ihsrp, .mention[data-state='deleted'].svelte-17ihsrp {background:color-mix(in oklab, var(--k-fg) 7%, transparent);color:var(--k-muted);}.mention[data-state='deleted'].svelte-17ihsrp .label:where(.svelte-17ihsrp) {text-decoration:line-through;}.mention-avatar.svelte-17ihsrp {width:16px;height:16px;font-size:10px;line-height:16px;}"
};
function o2(e, t) {
	P(t, !0), L(e, a2);
	let n = (e, t = c) => {
		var n = h(), r = I(n), o = (e) => {
			var n = ay();
			d(n, 21, () => t().options, D, (e, t) => {
				var n = h(), r = I(n), i = (e) => {
					var n = ry();
					let r;
					var i = k(n, !0);
					U((e, a, o) => {
						r = M(n, "", r, {
							"background-color": e,
							color: a,
							"border-color": o
						}), m(i, z(t).label);
					}, [
						() => S(z(t).color, 14, "var(--k-surface)"),
						() => S(z(t).color, 70, "var(--k-fg)"),
						() => S(z(t).color, 35, "var(--k-surface)")
					]), p(e, n);
				}, a = (e) => {
					var n = iy(), r = k(n, !0);
					U(() => m(r, z(t).label)), p(e, n);
				};
				f(r, (e) => {
					z(t).color ? e(i) : e(a, -1);
				}), p(e, n);
			}), a(n), p(e, n);
		}, s = (e) => {
			var n = h(), r = I(n), i = (e) => {
				var n = oy();
				U(() => u(n, "aria-label", t().text)), p(e, n);
			}, a = (e) => {
				var n = sy();
				U(() => u(n, "aria-label", t().text)), p(e, n);
			};
			f(r, (e) => {
				t().value ? e(i) : e(a, -1);
			}), p(e, n);
		}, l = (e) => {
			var n = ay();
			d(n, 21, () => t().refs, D, (e, t) => {
				var n = cy();
				let r;
				var a = k(n, !0);
				U(() => {
					r = i(n, 1, "af-chip neutral svelte-17ihsrp", null, r, { raw: !z(t).resolved }), m(a, z(t).label);
				}), p(e, n);
			}), a(n), p(e, n);
		}, g = (e) => {
			var n = uy(), r = V(n);
			let o;
			var s = O(V(r), 2), c = k(s, !0);
			a(r);
			var l = O(r, 2), u = (e) => {
				var n = ly(), r = k(n);
				U(() => m(r, `+${t().more ?? ""}`)), p(e, n);
			};
			f(l, (e) => {
				t().more > 0 && e(u);
			}), a(n), U(() => {
				o = i(r, 1, "af-chip outline svelte-17ihsrp", null, o, { unavailable: t().unavailable }), m(c, t().name);
			}), p(e, n);
		}, _ = (e) => {
			var n = h(), r = I(n);
			d(r, 17, () => t().parts, D, (e, t) => {
				var n = h(), r = I(n), i = (e) => {
					var n = py(), r = V(n), i = (e) => {
						var n = dy(), r = k(n, !0);
						U((e) => m(r, e), [() => se(z(t).mention.label)]), p(e, n);
					}, o = (e) => {
						var t = fy(), n = k(t);
						U(() => u(n, "d", le)), p(e, t);
					};
					f(r, (e) => {
						z(t).mention.state !== "restricted" && z(t).mention.kind === "user" ? e(i) : z(t).mention.state !== "restricted" && z(t).mention.kind === "record" && e(o, 1);
					});
					var s = O(r, 2), c = k(s, !0);
					a(n), U(() => {
						u(n, "data-kind", z(t).mention.kind), u(n, "data-state", z(t).mention.state), m(c, z(t).mention.label);
					}), p(e, n);
				}, o = (e) => {
					var n = te();
					U(() => m(n, z(t).text)), p(e, n);
				};
				f(r, (e) => {
					"mention" in z(t) ? e(i) : e(o, -1);
				}), p(e, n);
			}), p(e, n);
		}, v = (e) => {
			var n = my(), r = V(n), i = V(r);
			let o;
			a(r);
			var s = O(r, 2), c = k(s, !0);
			a(n), U(() => {
				o = M(i, "", o, {
					width: `${t().bar.percent ?? ""}%`,
					"background-color": t().bar.color ?? void 0
				}), m(c, t().text);
			}), p(e, n);
		}, y = (e) => {
			var n = hy(), r = k(n, !0);
			U(() => m(r, t().text)), p(e, n);
		}, b = (e) => {
			var n = te();
			U(() => m(n, t().text)), p(e, n);
		};
		f(r, (e) => {
			t().kind === "options" ? e(o) : t().kind === "boolean" ? e(s, 1) : t().kind === "refs" ? e(l, 2) : t().kind === "file" ? e(g, 3) : t().kind === "rich" ? e(_, 4) : t().kind === "number" && t().bar ? e(v, 5) : t().kind === "number" && t().rating ? e(y, 6) : e(b, -1);
		}), p(e, n);
	}, r = g(t, "model", 7), _ = g(t, "drill", 7), v = g(t, "text", 7), y = g(t, "label", 7), b = g(t, "host", 7);
	function x(e) {
		let t = (e) => e.target instanceof Element ? e.target.closest("tr[data-record]") : null, n = (e) => {
			let n = oi(e) ? t(e) : null;
			n?.dataset.record && n.dataset.entity && ae(b(), "af-open-record", {
				record: n.dataset.record,
				entity: n.dataset.entity,
				newTab: ai(e)
			});
		}, r = (e) => {
			e.button === 1 && t(e) && e.preventDefault();
		};
		return e.addEventListener("click", n), e.addEventListener("auxclick", n), e.addEventListener("mousedown", r), () => {
			e.removeEventListener("click", n), e.removeEventListener("auxclick", n), e.removeEventListener("mousedown", r);
		};
	}
	let S = (e, t, n) => `color-mix(in oklab, ${e} ${t}%, ${n})`, C = W(() => q(v().tileOpenRecord, { label: r().head[0] ?? "" }));
	var w = {
		get model() {
			return r();
		},
		set model(e) {
			r(e), l();
		},
		get drill() {
			return _();
		},
		set drill(e) {
			_(e), l();
		},
		get text() {
			return v();
		},
		set text(e) {
			v(e), l();
		},
		get label() {
			return y();
		},
		set label(e) {
			y(e), l();
		},
		get host() {
			return b();
		},
		set host(e) {
			b(e), l();
		}
	}, T = i2(), E = V(T);
	{
		let e = W(() => y() || null);
		ue(E, {
			axis: "both",
			get label() {
				return z(e);
			},
			children: (e, t) => {
				var o = r2();
				let c;
				var l = V(o), h = (e) => {
					var t = gy(), n = k(t, !0);
					U(() => m(n, y())), p(e, t);
				};
				f(l, (e) => {
					y() && e(h);
				});
				var g = O(l), v = V(g);
				d(v, 21, () => r().head, D, (e, t) => {
					var n = _y(), r = k(n, !0);
					U(() => m(r, z(t))), p(e, n);
				}), a(v), a(g);
				var b = O(g);
				d(b, 21, () => r().rows, (e) => e.key, (e, t) => {
					let r = W(() => _() && z(t).record !== "" && z(t).entity !== "");
					var i = n2();
					d(i, 21, () => z(t).cells, D, (e, t, i) => {
						var o = t2(), s = V(o), c = (e) => {
							var r = e2(), i = V(r);
							n(i, () => z(t)), a(r), U(() => u(r, "aria-label", z(t).text === "—" ? z(C) : void 0)), p(e, r);
						}, l = (e) => {
							n(e, () => z(t));
						};
						f(s, (e) => {
							z(r) && i === 0 ? e(c) : e(l, -1);
						}), a(o), p(e, o);
					}), a(i), U(() => {
						u(i, "data-record", z(r) ? z(t).record : void 0), u(i, "data-entity", z(r) ? z(t).entity : void 0);
					}), p(e, i);
				}), a(b), s(b, () => _() ? x : void 0), a(o), U(() => c = i(o, 1, "svelte-17ihsrp", null, c, { open: _() })), p(e, o);
			},
			$$slots: { default: !0 }
		});
	}
	return a(T), p(e, T), o(w);
}
n(o2, {
	model: {},
	drill: {},
	text: {},
	label: {},
	host: {}
}, [], [], { mode: "open" });
// src/kit/tile/number.ts
var s2 = 3, 
// src/kit/tile/NumberFigure.svelte
c2 = t("<div class=\"label svelte-184f7i6\" part=\"label\"> </div>"), l2 = t("<button type=\"button\" part=\"value\"> </button>"), u2 = t("<div part=\"value\"> </div>"), d2 = t("<div class=\"goal svelte-184f7i6\" part=\"goal\"> </div>"), f2 = t("<div class=\"comparison svelte-184f7i6\" part=\"comparison\"> </div>"), p2 = t("<!> <!> <div class=\"meta svelte-184f7i6\" part=\"meta\"> </div> <!> <!>", 1), m2 = t("<div class=\"figure svelte-184f7i6\" part=\"secondary\"><!></div>"), h2 = t("<div class=\"secondaries svelte-184f7i6\"></div>"), g2 = t("<div class=\"figure svelte-184f7i6\" part=\"figure\"><!></div> <!>", 1), _2 = {
	hash: "svelte-184f7i6",
	code: ".figure.svelte-184f7i6 {display:grid;align-content:start;gap:2px;min-width:0;container-type:inline-size;}.label.svelte-184f7i6, .meta.svelte-184f7i6, .comparison.svelte-184f7i6 {color:var(--k-muted);font-size:12px;line-height:18px;overflow-wrap:anywhere;}.goal.svelte-184f7i6 {font-size:12px;line-height:18px;overflow-wrap:anywhere;}\n  /* 0.64 em is a tabular digit's width in the widest common sans faces. */.value.svelte-184f7i6 {--fit: calc(100cqi / (var(--chars, 1) * 0.64));max-width:100%;margin:0;padding:0;border:0;background:none;color:var(--k-fg);font:inherit;font-size:clamp(14px, var(--fit), 32px);font-weight:600;line-height:38px;font-variant-numeric:tabular-nums;text-align:start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.value.small.svelte-184f7i6 {font-size:clamp(12px, var(--fit), 20px);line-height:26px;}.value.muted.svelte-184f7i6 {color:var(--k-muted);}button.value.svelte-184f7i6 {justify-self:start;border-radius:4px;cursor:pointer;-webkit-tap-highlight-color:transparent;}\n  @media (hover: hover) {button.value.svelte-184f7i6:hover {text-decoration:underline;text-decoration-color:var(--k-muted);text-underline-offset:4px;} }button.value.svelte-184f7i6:focus-visible {outline:2px solid var(--k-primary);outline-offset:2px;}.secondaries.svelte-184f7i6 {display:grid;grid-template-columns:repeat(2, minmax(0, 1fr));gap:12px 16px;padding-top:12px;border-top:1px solid var(--k-line);}"
};
function e4(e, t) {
	P(t, !0), L(e, _2);
	let n = (e, t = c, n = c) => {
		var r = p2(), a = I(r), o = (e) => {
			var n = c2(), r = k(n, !0);
			U(() => m(r, t().label)), p(e, n);
		};
		f(a, (e) => {
			t().label && e(o);
		});
		var s = O(a, 2), l = (e) => {
			var r = l2();
			let a, o;
			var s = k(r, !0);
			U((e, c) => {
				a = i(r, 1, "value svelte-184f7i6", null, a, {
					muted: t().muted,
					small: n()
				}), u(r, "title", e), o = M(r, "", o, { "--chars": c }), m(s, t().value);
			}, [() => y(t()), () => [...t().value].length]), H("click", r, (e) => v(t(), e)), j("auxclick", r, (e) => v(t(), e)), H("mousedown", r, function(...e) {
				si?.apply(this, e);
			}), p(e, r);
		}, d = (e) => {
			var r = u2();
			let a, o;
			var s = k(r, !0);
			U((e, c) => {
				a = i(r, 1, "value svelte-184f7i6", null, a, {
					muted: t().muted,
					small: n()
				}), u(r, "title", e), o = M(r, "", o, { "--chars": c }), m(s, t().value);
			}, [() => y(t()), () => [...t().value].length]), p(e, r);
		};
		f(s, (e) => {
			t().drill ? e(l) : e(d, -1);
		});
		var h = O(s, 2), g = k(h, !0), _ = O(h, 2), b = (e) => {
			var n = d2(), r = k(n, !0);
			U(() => {
				u(n, "data-tone", t().goal.tone), m(r, t().goal.text);
			}), p(e, n);
		};
		f(_, (e) => {
			t().goal && e(b);
		});
		var x = O(_, 2), S = (e) => {
			var n = f2(), r = k(n, !0);
			U(() => m(r, t().comparison)), p(e, n);
		};
		f(x, (e) => {
			t().comparison && e(S);
		}), U((e) => m(g, e), [() => t().meta.join(" · ")]), p(e, r);
	}, r = g(t, "model", 7), s = g(t, "text", 7), h = g(t, "locale", 7), _ = g(t, "host", 7);
	function v(e, t) {
		e.drill && oi(t) && ae(_(), "af-drill", {
			...e.drill,
			newTab: ai(t)
		});
	}
	let y = (e) => e.drill ? `${e.value}
${function(e) {
		let t = e.drill?.count ?? 0;
		return q(t === 1 ? s().tileOpenRecordsOne : s().tileOpenRecords, { count: on(t, h() ?? void 0) });
	}(e)}` : e.value;
	var b = {
		get model() {
			return r();
		},
		set model(e) {
			r(e), l();
		},
		get text() {
			return s();
		},
		set text(e) {
			s(e), l();
		},
		get locale() {
			return h();
		},
		set locale(e) {
			h(e), l();
		},
		get host() {
			return _();
		},
		set host(e) {
			_(e), l();
		}
	}, x = g2(), S = I(x);
	n(V(S), () => r().primary, () => !1), a(S);
	var C = O(S, 2), w = (e) => {
		var t = h2();
		d(t, 21, () => r().secondaries, D, (e, t) => {
			var r = m2(), i = V(r);
			n(i, () => z(t), () => !0), a(r), p(e, r);
		}), a(t), p(e, t);
	};
	return f(C, (e) => {
		r().secondaries.length && e(w);
	}), p(e, x), o(b);
}
r(["click", "mousedown"]), n(e4, {
	model: {},
	text: {},
	locale: {},
	host: {}
}, [], [], { mode: "open" });
// src/kit/tile/Verdict.svelte
var t4 = e("<path d=\"M3 8.5 6.5 12 13 4.5\"></path>"), n4 = e("<path d=\"M8 2.5 14.5 13.5H1.5Z\"></path><path d=\"M8 6.5v3.2M8 11.8v.01\"></path>", 1), r4 = e("<circle cx=\"8\" cy=\"8\" r=\"6.25\"></circle><path d=\"M8 7.25V11.5M8 4.8v.01\"></path>", 1), i4 = t("<div class=\"verdict svelte-dr6ch4\" part=\"verdict\"><svg class=\"icon svelte-dr6ch4\" viewBox=\"0 0 16 16\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><!></svg> <span class=\"words svelte-dr6ch4\"> </span></div>"), a4 = {
	hash: "svelte-dr6ch4",
	code: ".verdict.svelte-dr6ch4 {display:flex;align-items:flex-start;gap:6px;min-width:0;color:var(--k-muted);font-size:12px;line-height:18px;}.verdict[data-tone='warning'].svelte-dr6ch4 {color:var(--k-fg);}.icon.svelte-dr6ch4 {flex:none;margin-top:2px;}.words.svelte-dr6ch4 {min-width:0;overflow-wrap:anywhere;}"
};
function o4(e, t) {
	P(t, !0), L(e, a4);
	let n = g(t, "model", 7);
	var r = {
		get model() {
			return n();
		},
		set model(e) {
			n(e), l();
		}
	}, i = i4(), s = V(i);
	let c;
	var d = V(s), h = (e) => {
		var t = t4();
		p(e, t);
	}, _ = (e) => {
		var t = n4();
		N(), p(e, t);
	}, v = (e) => {
		var t = r4();
		N(), p(e, t);
	};
	f(d, (e) => {
		n().kind === "partitions" ? e(h) : n().kind === "fans_out" ? e(_, 1) : e(v, -1);
	}), a(s);
	var y = O(s, 2), b = k(y, !0);
	return a(i), U(() => {
		u(i, "data-verdict", n().kind), u(i, "data-tone", n().tone), c = M(s, "", c, { color: n().tone === "warning" ? "var(--k-warning)" : void 0 }), m(b, n().text);
	}), p(e, i), o(r);
}
n(o4, { model: {} }, [], [], { mode: "open" });
// src/kit/tile/TileView.svelte
var s4 = t("<div class=\"title svelte-m2ey2a\" part=\"title\"> </div>"), c4 = t("<button type=\"button\" class=\"af-button secondary sm toggle svelte-m2ey2a\" part=\"table-toggle\"> </button>"), l4 = t("<div class=\"head svelte-m2ey2a\" part=\"head\"><!> <!></div>"), u4 = t("<div class=\"state svelte-m2ey2a\" part=\"state\"><p class=\"lead svelte-m2ey2a\"> </p> <p class=\"hint svelte-m2ey2a\"> </p></div>"), d4 = t("<p class=\"hint svelte-m2ey2a\"> </p>"), f4 = t("<div class=\"state svelte-m2ey2a\" part=\"state\"><p class=\"lead svelte-m2ey2a\"> </p> <!></div>"), p4 = t("<div class=\"doc\"><!></div>"), m4 = t("<div class=\"prose svelte-m2ey2a\" part=\"prose\"><!></div>"), h4 = t("<div class=\"state svelte-m2ey2a\" part=\"state\"><p class=\"lead svelte-m2ey2a\"> </p></div>"), g4 = t("<nav class=\"pager svelte-m2ey2a\" part=\"pager\"><button type=\"button\" class=\"af-button secondary sm\"> </button> <button type=\"button\" class=\"af-button secondary sm\"> </button></nav>"), _4 = t("<!> <!>", 1), e3 = t("<li> </li>"), t3 = t("<ul class=\"notes svelte-m2ey2a\" part=\"notes\"></ul>"), n3 = t("<div class=\"frame svelte-m2ey2a\" part=\"frame\"><!> <!> <!> <!></div>"), r3 = {
	hash: "svelte-m2ey2a",
	code: ".frame.svelte-m2ey2a {display:flex;flex-direction:column;gap:8px;box-sizing:border-box;height:100%;min-height:0;min-width:0;overflow:auto;padding:12px 16px;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-surface);font-size:14px;line-height:20px;scrollbar-width:thin;scrollbar-color:var(--k-line) transparent;}\n  /* The frame's last-resort scroll, for a host card shorter than the figure's floors, is the browser's own, drawn thin in the\n     kit's line colour: the kit's scroller on every tile cost WebKit about six seconds more to draw a page of forty tiles (9.0 s\n     against 3.0 s in the gallery), for a case a page rarely meets. It is the one exception test/kit/no-plain-scroll.test.ts names. */.frame.svelte-m2ey2a::-webkit-scrollbar {width:10px;height:10px;}.frame.svelte-m2ey2a::-webkit-scrollbar-thumb {border:1px solid transparent;border-radius:999px;background-clip:padding-box;background-color:var(--k-line);}.head.svelte-m2ey2a {display:flex;align-items:center;gap:8px;min-width:0;}.title.svelte-m2ey2a {flex:1 1 auto;min-width:0;overflow:hidden;font-size:13px;font-weight:600;line-height:18px;text-overflow:ellipsis;white-space:nowrap;}.toggle.svelte-m2ey2a {flex:none;margin-inline-start:auto;}.pager.svelte-m2ey2a {display:flex;flex:none;justify-content:flex-end;gap:8px;}.state.svelte-m2ey2a {position:relative;display:grid;gap:4px;padding:16px 0;}.state.svelte-m2ey2a p:where(.svelte-m2ey2a) {margin:0;}.lead.svelte-m2ey2a {font-weight:500;}.hint.svelte-m2ey2a {color:var(--k-muted);font-size:12px;line-height:18px;}.prose.svelte-m2ey2a {display:flex;flex:1 1 auto;flex-direction:column;min-height:0;overflow-wrap:anywhere;}.frame.svelte-m2ey2a [data-scope='scroll-area'][data-part='viewport']:focus-visible {outline:2px solid var(--k-primary);outline-offset:-2px;box-shadow:none;}.notes.svelte-m2ey2a {display:grid;gap:2px;margin:0;padding:8px 0 0;border-top:1px solid var(--k-line);list-style:none;color:var(--k-muted);font-size:12px;line-height:18px;}"
};
function i3(e, t) {
	P(t, !0), L(e, r3);
	let n = g(t, "spec", 7), r = g(t, "result", 7), i = g(t, "fields", 7), s = g(t, "rows", 7), c = g(t, "columns", 7), h = g(t, "paging", 7), _ = g(t, "table", 7), v = g(t, "drill", 7), y = g(t, "text", 7), x = g(t, "locale", 7), C = g(t, "host", 7), w = W(() => !!s() && !!c()), E = W(() => cn(n(), r(), i(), y(), x() ?? void 0, z(w))), j = W(() => n() && r() && z(E).state.kind === "number" ? function(e, t, n, r, i, a) {
		let o = n ?? void 0, s = nn(e, t), c = ge(s) ?? {}, l = (n, c) => {
			let l = dt(t, n), u = S(n, o), d = l?.value ?? null;
			return {
				measure: rn(n),
				label: s.length > 1 ? me(n, o) : null,
				value: A(n, d, u, i),
				muted: d === null,
				meta: [...l && d !== null ? function(e, t, n, r) {
					let i = it(t.population, e.cap_bound);
					if (i?.kind === "sample") return [i.cap === null ? n.tileCapIncomplete : q(n.tileCapSample, { cap: on(i.cap, r) })];
					let a = q(e.population === 1 ? n.tileRecordsOne : n.tileRecords, { count: on(e.population, r) });
					return i ? [a, i.kind === "at_least" ? n.tileCapAtLeast : n.tileCapAtMost] : [a];
				}(l, t, r, i) : [r.tileNoValue], ...sn(l, r, i)],
				goal: c ? function(e, t, n, r, i, a) {
					let o = e.kind === "number" || e.kind === "chart" ? e.transform?.target : null, s = n?.target ?? (o?.kind === "constant" ? o.value : null);
					if (s == null) return null;
					let c = q(i.tileGoal, { target: A(t, s, r, a) }), l = b(t, r, n?.value ?? null, s, a);
					if (!l) return {
						text: c,
						tone: "none"
					};
					if (l.met) return {
						text: `${c} · ${i.tileGoalMet}`,
						tone: "met"
					};
					let u = l.points ? q(i.tilePoints, { value: l.distance }) : l.distance;
					return {
						text: `${c} · ${q(l.short ? i.tileGoalShort : i.tileGoalOver, { distance: u })}`,
						tone: l.short ? "short" : "over"
					};
				}(e, n, l, u, r, i) : null,
				comparison: function(e, t, n, r, i) {
					let a = t?.comparison;
					if (!a) return null;
					let o = `${r.tileVsEarlier}: `;
					if (a.previous == null) return o + r.tileNoEarlier;
					let s = [A(e, a.previous, n, i)];
					if (a.difference != null) {
						let t = a.difference < 0 ? "−" : "+";
						s.push(t + A(e, Math.abs(a.difference), n, i));
					}
					let c = R(a.percent_change, i);
					return c !== null && s.push(c), o + s.join(" · ");
				}(n, l, u, r, i),
				drill: c ? function(e, t, n, r, i) {
					let a = (e.kind === "number" || e.kind === "chart") && e.drill_disabled === !0, o = t.population;
					return !i || a || t.outcome !== "ok" || !o?.drill ? null : {
						drill: o.drill,
						measure: rn(n),
						bucket: null,
						segment: null,
						label: me(n, r),
						count: o.count,
						other: !1
					};
				}(e, t, n, o, a) : null
			};
		};
		return {
			primary: l(c, !0),
			secondaries: s.filter((e) => e !== c).slice(0, s2).map((e) => l(e, !1))
		};
	}(n(), r(), i(), y(), x() ?? void 0, v()) : null), M = W(() => n() && r() && z(E).state.kind === "chart" ? function(e, t, n, r, i, a) {
		let o = function(e, t, n) {
			let r = n ?? void 0, i = e.kind === "chart" ? e : null, a = nn(e, t);
			return {
				result: t,
				known: r,
				chart: i,
				type: pt.find((e) => e === i?.chart) ?? "bar",
				measures: a,
				groups: i ? function(e, t) {
					let n = ge(e), r = n ? [n, ...e.filter((e) => e !== n)] : [], i = /* @__PURE__ */ new Map();
					for (let e of r) {
						let n = T(B(e, S(e, t))), r = i.get(n);
						r ? r.push(e) : i.set(n, [e]);
					}
					return [...i.values()];
				}(a, r) : [],
				derive: en(e)
			};
		}(e, t, n), s = mt(o.type) ? 1 : Math.max(1, o.groups.length);
		return Array.from({ length: s }, (e, t) => function(e, t, n, r, i, a) {
			let { result: o, known: s, chart: c, type: l, measures: u, groups: d } = e, f = mt(l), p = d[i] ?? [], m = f ? p.slice(0, 1) : p, h = m[0], g = d[0]?.[0], _ = g && dt(o, g)?.buckets || [], v = i === 0, y = v ? e.derive : null, b = c?.split_by, x = b && !b.via ? s?.find((e) => e.key === b.field) : void 0, C = c && a === 1 && (l === "bar" || l === "column") ? c.stack_by ?? null : null, w = C && !C.via ? s?.find((e) => e.key === C.field) : void 0, T = C !== null && h !== void 0, E;
			if (T) {
				let e = function(e) {
					let t = /* @__PURE__ */ new Set();
					for (let n of e) for (let e of n.segments ?? []) t.add(e.key);
					return [...[...t].filter((e) => e === null || !ct.has(e)), ...["$other", "$restricted"].filter((e) => t.has(e))];
				}(_), n = ut(e, w);
				E = e.map((e, r) => {
					let i = _.flatMap((e) => e.segments ?? []).find((t) => t.key === e);
					return {
						label: an(he(i ?? { key: e }, w, C.bucket), t),
						color: n[r],
						pattern: dn(e, n[r]),
						measure: rn(h),
						segment: e
					};
				});
			} else E = m.map((e) => {
				let t = function(e, t) {
					return lt(e.color) ?? (t >= 0 && t < 8 ? { slot: t + 1 } : { other: !0 });
				}(e, u.indexOf(e));
				return {
					label: me(e, s),
					color: t,
					pattern: dn(null, t),
					measure: rn(e),
					segment: null
				};
			});
			let D = T ? [] : m.map((e, t) => v && t === 0 ? null : function(e) {
				let t = /* @__PURE__ */ new Map();
				for (let n of e ?? []) t.has(n.key) || t.set(n.key, n);
				return t;
			}(dt(o, e)?.buckets)), O = r && o.outcome === "ok" && c?.drill_disabled !== !0, k = _.map((e) => {
				let n = an(he(e, x, b?.bucket), t), r = T ? E.map((t) => e.segments?.find((e) => e.key === t.segment)) : m.map((t, n) => v && n === 0 ? e : D[n].get(e.key)), i = r.map((t, r) => !O || !t?.drill ? null : {
					drill: t.drill,
					measure: E[r].measure,
					bucket: e.key,
					segment: T ? t.key : null,
					label: T ? `${n} · ${E[r].label}` : n,
					count: t.count,
					other: t.other === !0
				}), a = v ? e.comparison ?? null : null;
				return {
					key: e.key,
					label: n,
					other: e.other === !0,
					restricted: e.key === "$restricted",
					filled: e.filled === !0,
					unmatched: v && e.unmatched === !0,
					target: v ? e.target ?? null : null,
					previous: a?.previous ?? null,
					difference: a?.difference ?? null,
					percentChange: a?.percent_change ?? null,
					compared: a !== null,
					derived: y ? e.derived ?? null : null,
					total: y ? e.value ?? null : null,
					values: r.map((e) => e?.value ?? null),
					counts: r.map((e) => e?.count ?? 0),
					drills: i
				};
			}), A = k.some((e) => e.compared), j = h ?? {}, M = S(j, s), N = F(j, M, n), P = f ? function(e, t, n) {
				let r = ut(e.map((e) => e.key), t), i = function(e) {
					let t = 0;
					for (let n of e.buckets) fn(n) && (t += n.values[0]);
					return e.buckets.map((e) => fn(e) ? e.values[0] / t : null);
				}({ buckets: e }), a = e.reduce((e, t) => e + (fn(t) ? t.counts[0] ?? 0 : 0), 0);
				return e.map((e, t) => ({
					color: r[t],
					pattern: e.restricted ? "restricted" : e.other ? "other" : dn(e.key, r[t]),
					share: i[t] === null ? ln : ee(i[t], a, n)
				}));
			}(k, x, n) : [], I = function(e, t, n, r, i, a, o, s) {
				if (!e) return {
					derive: null,
					formatDerived: hn,
					beside: [],
					alone: []
				};
				let c, l, u = ln;
				switch (e.kind) {
					case "share_of_total": {
						let e = a.reduce((e, t) => e + (t.derived == null ? 0 : t.count), 0);
						c = (t) => ee(t, e, s), l = mt(t) ? o.tileDerivedShare : o.tileShare;
						break;
					}
					case "running_total":
						c = i, l = o.tileDerivedRunning;
						break;
					case "rank":
						c = gn, l = o.tileRank;
						break;
					case "expression": {
						let t = new Intl.NumberFormat(s, { maximumFractionDigits: 2 });
						c = (e) => t.format(e), l = e.label?.trim() || o.tileFormula, u = o.tileFormulaNoValue;
					}
				}
				let d = /* @__PURE__ */ new Map(), f = (e) => {
					let t = d.get(e);
					return t === void 0 && (t = e === null || !Number.isFinite(e) ? u : c(e), d.set(e, t)), t;
				}, p = (e.kind === "share_of_total" || e.kind === "expression" && n === 1) && (t === "bar" || t === "column");
				return {
					derive: {
						kind: e.kind,
						label: l
					},
					formatDerived: f,
					beside: p ? r.map((e) => e.derived === null ? null : `${i(e.total)} · ${f(e.derived)}`) : [],
					alone: p ? r.map((e) => e.derived === null ? null : f(e.derived)) : []
				};
			}(y, l, a, k, N, _, t, n), L = e.derive?.kind === "rank" && (l === "bar" || l === "column") ? _.map((e) => typeof e.derived == "number" && Number.isFinite(e.derived) ? gn(e.derived) : null) : [], R = [];
			return f ? k.forEach((e, t) => {
				if (!fn(e)) return;
				let n = P[t];
				R.push(un("slice", e.label, {
					bucket: t,
					detail: `${N(e.values[0])} · ${n.share}`,
					color: n.color,
					pattern: n.pattern
				}));
			}) : (E.forEach((e, t) => R.push(un("series", e.label, {
				series: t,
				color: e.color,
				pattern: e.pattern
			}))), A && !T && R.push(un("earlier", t.tileEarlier, {
				color: E[0]?.color ?? null,
				pattern: E[0]?.pattern ?? null
			})), k.some((e) => e.target !== null) && R.push(un("target", t.tileTarget)), I.derive?.kind === "running_total" && R.push(un("running", t.tileRunningTotal)), I.derive?.kind === "expression" && I.beside.length > 0 && R.push(un("formula", I.derive.label)), k.some((e) => e.filled) && R.push(un("filled", t.tileFilled))), {
				type: l,
				stacked: T,
				compared: A,
				series: E,
				buckets: k,
				slices: P,
				splitLabel: x?.label || b?.field || "",
				empty: k.length === 0 || o.population?.count === 0 || f && !k.some(fn),
				legend: R,
				drill: {
					enabled: O,
					disabled: r && c?.drill_disabled === !0
				},
				format: N,
				unitLabel: a > 1 && h ? function(e, t) {
					return e.kind === "currency" ? e.code : t[e.kind === "elapsed" ? mn[e.unit] : pn[e.kind]];
				}(B(h, M), t) : null,
				...I,
				ranks: L
			};
		}(o, r, i, a, t, s));
	}(n(), r(), i(), y(), x() ?? void 0, v()) : null), N = W(() => z(E).state.kind === "text" && n()?.kind === "text" ? n().body : null), te = W(() => z(N) === null ? null : rt(z(N))), ne = W(() => z(E).state.kind === "list" && !!c() && c().length === 0), G = W(() => z(E).state.kind === "list" && s() && c()?.length ? ny(s(), c(), i(), y(), x() ?? void 0) : null), ie = W(() => typeof _() == "boolean"), oe = re(!1), se = W(() => z(ie) ? _() === !0 : z(oe)), ce = W(() => !!z(M) && !z(M)[0].empty && !z(ie));
	function le(e) {
		h() && !h().busy && h()[e] && ae(C(), "af-page", { direction: e });
	}
	var de = {
		get spec() {
			return n();
		},
		set spec(e) {
			n(e), l();
		},
		get result() {
			return r();
		},
		set result(e) {
			r(e), l();
		},
		get fields() {
			return i();
		},
		set fields(e) {
			i(e), l();
		},
		get rows() {
			return s();
		},
		set rows(e) {
			s(e), l();
		},
		get columns() {
			return c();
		},
		set columns(e) {
			c(e), l();
		},
		get paging() {
			return h();
		},
		set paging(e) {
			h(e), l();
		},
		get table() {
			return _();
		},
		set table(e) {
			_(e), l();
		},
		get drill() {
			return v();
		},
		set drill(e) {
			v(e), l();
		},
		get text() {
			return y();
		},
		set text(e) {
			y(e), l();
		},
		get locale() {
			return x();
		},
		set locale(e) {
			x(e), l();
		},
		get host() {
			return C();
		},
		set host(e) {
			C(e), l();
		}
	}, fe = n3(), pe = V(fe), _e = (e) => {
		var t = l4(), n = V(t), r = (e) => {
			var t = s4(), n = k(t, !0);
			U(() => m(n, z(E).title)), p(e, t);
		};
		f(n, (e) => {
			z(E).title && e(r);
		});
		var i = O(n, 2), o = (e) => {
			var t = c4(), n = k(t, !0);
			U(() => m(n, z(se) ? y().tileShowChart : y().tileShowTable)), H("click", t, () => K(oe, !z(oe))), p(e, t);
		};
		f(i, (e) => {
			z(ce) && e(o);
		}), a(t), p(e, t);
	};
	f(pe, (e) => {
		z(E).state.kind !== "loading" && (z(E).title || z(ce)) && e(_e);
	});
	var et = O(pe, 2), at = (e) => {
		tt(e, {
			get title() {
				return z(E).title;
			},
			get text() {
				return y();
			}
		});
	}, ot = (e) => {
		var t = u4(), n = V(t), r = k(n, !0), i = O(n, 2), o = k(i, !0);
		a(t), U(() => {
			m(r, y().tileUnavailable), m(o, y().tileUnavailableHint);
		}), p(e, t);
	}, st = (e) => {
		var t = f4(), n = V(t), r = k(n, !0), i = O(n, 2), o = (e) => {
			var t = d4(), n = k(t, !0);
			U(() => m(n, z(E).state.detail)), p(e, t);
		};
		f(i, (e) => {
			z(E).state.detail && e(o);
		}), a(t), U(() => m(r, z(E).state.title)), p(e, t);
	}, ft = (e) => {
		var t = m4(), n = V(t);
		{
			let e = W(() => z(E).title || null);
			ue(n, {
				get label() {
					return z(e);
				},
				children: (e, t) => {
					var n = p4(), r = V(n);
					nt(r, { get blocks() {
						return z(te);
					} }), a(n), p(e, n);
				},
				$$slots: { default: !0 }
			});
		}
		a(t), p(e, t);
	}, ht = (e) => {
		var t = h4(), n = V(t), r = k(n, !0);
		a(t), U(() => m(r, y().tileListNoColumns)), p(e, t);
	}, gt = (e) => {
		var t = _4(), n = I(t), r = (e) => {
			o2(e, {
				get model() {
					return z(G);
				},
				get drill() {
					return v();
				},
				get text() {
					return y();
				},
				get label() {
					return z(E).title;
				},
				get host() {
					return C();
				}
			});
		}, i = (e) => {
			var t = h4(), n = V(t), r = k(n, !0);
			a(t), U(() => m(r, y().tileListEmpty)), p(e, t);
		};
		f(n, (e) => {
			z(G).rows.length ? e(r) : e(i, -1);
		});
		var o = O(n, 2), s = (e) => {
			var t = g4(), n = V(t), r = k(n, !0), i = O(n, 2), o = k(i, !0);
			a(t), U(() => {
				u(t, "aria-label", z(E).title || void 0), u(t, "aria-busy", h().busy ? "true" : void 0), n.disabled = !h().prev || !!h().busy, m(r, y().tilePrevious), i.disabled = !h().next || !!h().busy, m(o, y().tileNext);
			}), H("click", n, () => le("prev")), H("click", i, () => le("next")), p(e, t);
		};
		f(o, (e) => {
			h() && e(s);
		}), p(e, t);
	}, _t = (e) => {
		e4(e, {
			get model() {
				return z(j);
			},
			get text() {
				return y();
			},
			get locale() {
				return x();
			},
			get host() {
				return C();
			}
		});
	}, tn = (e) => {
		p0(e, {
			get panels() {
				return z(M);
			},
			get table() {
				return z(se);
			},
			get text() {
				return y();
			},
			get locale() {
				return x();
			},
			get label() {
				return z(E).title;
			},
			get host() {
				return C();
			}
		});
	}, _n = (e) => {
		var t = h4(), n = V(t), r = k(n, !0);
		a(t), U(() => m(r, y().tileNotDrawn)), p(e, t);
	};
	f(et, (e) => {
		z(E).state.kind === "loading" ? e(at) : z(E).state.kind === "unavailable" ? e(ot, 1) : z(E).state.kind === "failed" ? e(st, 2) : z(te) ? e(ft, 3) : z(ne) ? e(ht, 4) : z(G) ? e(gt, 5) : z(j) ? e(_t, 6) : z(M) ? e(tn, 7) : e(_n, -1);
	});
	var er = O(et, 2), tr = (e) => {
		o4(e, { get model() {
			return z(E).verdict;
		} });
	};
	f(er, (e) => {
		z(E).verdict && e(tr);
	});
	var nr = O(er, 2), rr = (e) => {
		var t = t3();
		d(t, 21, () => z(E).notes, D, (e, t) => {
			var n = e3(), r = k(n, !0);
			U(() => m(r, z(t))), p(e, n);
		}), a(t), p(e, t);
	};
	return f(nr, (e) => {
		z(E).notes.length && e(rr);
	}), a(fe), p(e, fe), o(de);
}
r(["click"]), n(i3, {
	spec: {},
	result: {},
	fields: {},
	rows: {},
	columns: {},
	paging: {},
	table: {},
	drill: {},
	text: {},
	locale: {},
	host: {}
}, [], [], { mode: "open" });
export { i3 as default };
