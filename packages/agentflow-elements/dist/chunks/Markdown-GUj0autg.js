import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Ct as t, I, Mt as r, Ot as w, Q as a, R, W, X as c, Y as l, Z as u, _, dt as f, g, gt as m, ht as h, kt as p, mt as d, ot as v, pt as y, ut as b, wt as x, xt as S, yt as C } from "./version-DACXlq0M.js";
import { i, o } from "./text-nqJFThPf.js";
// src/kit/Markdown.svelte
var E = /* @__PURE__ */ e({ default: () => j }), D = a("<div part=\"content\" class=\"plain svelte-y87xpv\"> </div>"), O = a("<div part=\"content\" aria-busy=\"true\"></div>"), k = a("<!> <div class=\"af-kit\"><!></div>", 1), A = {
	hash: "svelte-y87xpv",
	code: ":host {display:block;}.plain.svelte-y87xpv {white-space:pre-wrap;overflow-wrap:anywhere;}"
};
function j(e, a) {
	p(a, !0), I(e, A);
	let g = _(a, "value", 7, null), E = _(a, "mentions", 7, null), j = _(a, "schemes", 7, null), M = _(a, "locale", 7, null), N = _(a, "strings", 7, null), P = a.$$host, F = x(() => i(M(), N() ?? void 0)), n = S(null), L = S(!1);
	f(() => {
		let e = !0;
		return import("./markdown-view-m2qqE3Nf.js").then((t) => {
			e && C(n, t.default);
		}, () => {
			e && C(L, !0);
		}), () => {
			e = !1;
		};
	});
	var T = {
		get value() {
			return g();
		},
		set value(e = null) {
			g(e), t();
		},
		get mentions() {
			return E();
		},
		set mentions(e = null) {
			E(e), t();
		},
		get schemes() {
			return j();
		},
		set schemes(e = null) {
			j(e), t();
		},
		get locale() {
			return M();
		},
		set locale(e = null) {
			M(e), t();
		},
		get strings() {
			return N();
		},
		set strings(e = null) {
			N(e), t();
		}
	}, z = k(), B = d(z);
	o(B, {});
	var V = m(B, 2), H = y(V), U = (e) => {
		var t = u(), I = d(t);
		R(I, () => v(n), (e, t) => {
			t(e, {
				get value() {
					return g();
				},
				get mentions() {
					return E();
				},
				get schemes() {
					return j();
				},
				get text() {
					return v(F);
				},
				get host() {
					return P;
				}
			});
		}), c(e, t);
	}, s = (e) => {
		var t = D(), I = h(t, !0);
		b(() => l(I, g() ?? "")), c(e, t);
	}, G = (e) => {
		var t = O();
		c(e, t);
	};
	return W(H, (e) => {
		v(n) ? e(U) : v(L) ? e(s, 1) : e(G, -1);
	}), r(V), c(e, z), w(T);
}
g(j, {
	value: {
		attribute: "value",
		type: "String"
	},
	mentions: { type: "Object" },
	schemes: { type: "Array" },
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
export { E as n, j as t };
