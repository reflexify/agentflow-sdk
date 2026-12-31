import { At as f, C as ee, Ct as E, E as re, Et as i, H as a, I as o, L, M, Mt as l, Ot as N, P, Q as e, T, V, W, X, Y, Z, _, g as t, gt as b, ht as x, it as S, j, kt as w, mt as p, nt as n, ot as D, pt as O, rt as k, tt as A, ut as C, w as te } from "./version-DACXlq0M.js";
import { t as c } from "./mention-token-CfdyhakE.js";
import { u } from "./mention-chip-Dg6UUHLZ.js";
import { r as ne, t as r } from "./marked.esm-DgCUpcJ1.js";
// src/kit/prose/links.ts
var d = Symbol("prose-links"), ie = (e) => f(d, e), ae = () => i(d), 
// src/kit/prose/ProseInline.svelte
oe = e("<br/>"), se = e("<code class=\"svelte-3boxds\"> </code>"), ce = e("<a target=\"_blank\" rel=\"noreferrer noopener\" class=\"svelte-3boxds\"><!></a>"), le = e("<a target=\"_blank\" rel=\"noreferrer\" class=\"svelte-3boxds\"><!></a>"), ue = e("<button type=\"button\" class=\"mention\"></button>"), de = e("<strong class=\"svelte-3boxds\"><!></strong>"), et = e("<em><!></em>"), tt = e("<del><!></del>"), nt = {
	hash: "svelte-3boxds",
	code: "strong.svelte-3boxds {font-weight:600;}a.svelte-3boxds {color:var(--k-primary);text-decoration:underline;}a.svelte-3boxds:focus-visible {border-radius:2px;outline:2px solid var(--k-primary);outline-offset:1px;}code.svelte-3boxds {padding:0 0.25em;border-radius:0.25em;background:var(--k-hover);font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;font-size:0.92em;}"
};
function F(e, t) {
	w(t, !0), o(e, nt);
	let n = _(t, "runs", 7), r = ae();
	var i = {
		get runs() {
			return n();
		},
		set runs(e) {
			n(e), E();
		}
	}, L = Z(), M = p(L);
	return V(M, 17, n, a, (e, t) => {
		var n = Z(), i = p(n), a = (e) => {
			var n = A();
			C(() => Y(n, D(t).text)), X(e, n);
		}, o = (e) => {
			var t = oe();
			X(e, t);
		}, L = (e) => {
			var n = se(), r = x(n, !0);
			C(() => Y(r, D(t).text)), X(e, n);
		}, M = (e) => {
			var n = Z(), i = p(n), a = (e) => {
				var n = ce();
				F(O(n), { get runs() {
					return D(t).children;
				} }), l(n), C(() => T(n, "href", D(t).href)), k("click", n, (e) => r.activate(D(t).href, e)), S("auxclick", n, (e) => e.button === 1 && r.activate(D(t).href, e)), X(e, n);
			}, o = (e) => {
				var n = le();
				F(O(n), { get runs() {
					return D(t).children;
				} }), l(n), C(() => T(n, "href", D(t).href)), X(e, n);
			};
			W(i, (e) => {
				r ? e(a) : e(o, -1);
			}), X(e, n);
		}, N = (e) => {
			var n = Z(), i = p(n), a = (e) => {
				var n = ue();
				P(n, () => r.chip(D(t).ref, D(t).label)), k("click", n, (e) => r.activate(`mention:${D(t).ref}`, e)), X(e, n);
			}, o = (e) => {
				var n = A();
				C(() => Y(n, `@${D(t).label ?? ""}`)), X(e, n);
			};
			W(i, (e) => {
				r ? e(a) : e(o, -1);
			}), X(e, n);
		}, f = (e) => {
			var n = de();
			F(O(n), { get runs() {
				return D(t).children;
			} }), l(n), X(e, n);
		}, V = (e) => {
			var n = et();
			F(O(n), { get runs() {
				return D(t).children;
			} }), l(n), X(e, n);
		}, _ = (e) => {
			var n = tt();
			F(O(n), { get runs() {
				return D(t).children;
			} }), l(n), X(e, n);
		};
		W(i, (e) => {
			D(t).kind === "text" ? e(a) : D(t).kind === "break" ? e(o, 1) : D(t).kind === "code" ? e(L, 2) : D(t).kind === "link" ? e(M, 3) : D(t).kind === "mention" ? e(N, 4) : D(t).kind === "strong" ? e(f, 5) : D(t).kind === "em" ? e(V, 6) : e(_, -1);
		}), X(e, n);
	}), X(e, L), N(i);
}
n(["click"]), t(F, { runs: {} }, [], [], { mode: "open" });
// src/kit/prose/Prose.svelte
var rt = e("<p class=\"svelte-8827q7\"><!></p>"), I = e("<input type=\"checkbox\" disabled=\"\" class=\"svelte-8827q7\"/>"), s = e("<li><!><!></li>"), R = e("<blockquote class=\"svelte-8827q7\"><!></blockquote>"), it = e("<code class=\"svelte-8827q7\"> </code>"), at = e("<pre class=\"svelte-8827q7\"><!></pre>"), ot = e("<hr class=\"svelte-8827q7\"/>"), st = e("<div class=\"plain svelte-8827q7\"> </div>"), ct = e("<th scope=\"col\" class=\"svelte-8827q7\"><!></th>"), lt = e("<td class=\"svelte-8827q7\"><!></td>"), ut = e("<tr class=\"svelte-8827q7\"></tr>"), dt = e("<table class=\"svelte-8827q7\"><thead><tr></tr></thead><tbody class=\"svelte-8827q7\"></tbody></table>"), en = e("<div class=\"scroll svelte-8827q7\"><!></div>"), tn = {
	hash: "svelte-8827q7",
	code: "p.svelte-8827q7 {margin:4px 0;}h1.svelte-8827q7, h2.svelte-8827q7, h3.svelte-8827q7, h4.svelte-8827q7, h5.svelte-8827q7, h6.svelte-8827q7 {margin:0.5em 0 0.375em;font-weight:600;line-height:1.3;}h1.svelte-8827q7 {font-size:1.12em;}h2.svelte-8827q7 {font-size:1.04em;}h3.svelte-8827q7, h4.svelte-8827q7, h5.svelte-8827q7, h6.svelte-8827q7 {font-size:1em;}ul.svelte-8827q7, ol.svelte-8827q7 {margin:4px 0;padding-inline-start:1.25em;}ul.svelte-8827q7 {list-style:disc;}ol.svelte-8827q7 {list-style:decimal;}li.svelte-8827q7 {padding-inline-start:2px;}li.svelte-8827q7 + li:where(.svelte-8827q7) {margin-top:2px;}li.task.svelte-8827q7 {list-style:none;}li.svelte-8827q7 > p:first-child, blockquote.svelte-8827q7 > p:first-child {margin-top:0;}li.svelte-8827q7 > p:last-child, blockquote.svelte-8827q7 > p:last-child {margin-bottom:0;}li.task.svelte-8827q7 > p:first-of-type {display:inline;}input.svelte-8827q7 {margin:0 0.4em 0 0;vertical-align:-1px;}blockquote.svelte-8827q7 {margin:4px 0;padding-inline-start:0.5em;border-inline-start:2px solid var(--k-line);font-style:italic;}.plain.svelte-8827q7 {margin:4px 0;white-space:pre-wrap;}hr.svelte-8827q7 {margin:0.5em 0;border:0;border-top:1px solid var(--k-line);}\n  /* The code keeps its own line breaks; the scroller's boxes inside the pre do not add any. */pre.svelte-8827q7 {margin:6px 0;padding:0.5em;border-radius:4px;background:var(--k-hover);font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;font-size:0.88em;line-height:1.4;white-space:normal;}code.svelte-8827q7 {white-space:pre;}\n  /* The tile breaks a long word anywhere. A table keeps its words whole instead and scrolls, as one with a long cell would. */.scroll.svelte-8827q7 {max-width:100%;margin:8px 0;overflow-wrap:normal;}table.svelte-8827q7 {width:100%;border-collapse:collapse;font-size:0.92em;}th.svelte-8827q7, td.svelte-8827q7 {padding:0.375em 0.5em;border-bottom:1px solid var(--k-line);text-align:start;vertical-align:top;}th.svelte-8827q7 {font-weight:600;}tbody.svelte-8827q7 tr:where(.svelte-8827q7):last-child > :where(.svelte-8827q7) {border-bottom:0;}"
};
function z(e, t) {
	w(t, !0), o(e, tn);
	let n = _(t, "blocks", 7);
	var r = {
		get blocks() {
			return n();
		},
		set blocks(e) {
			n(e), E();
		}
	}, i = Z(), P = p(i);
	return V(P, 17, n, a, (e, t) => {
		var n = Z(), r = p(n), i = (e) => {
			var n = rt();
			F(O(n), { get runs() {
				return D(t).children;
			} }), l(n), X(e, n);
		}, o = (e) => {
			var n = Z(), r = p(n);
			L(r, () => `h${D(t).level}`, !1, (e, n) => {
				M(e, 0, "svelte-8827q7"), F(n, { get runs() {
					return D(t).children;
				} });
			}), X(e, n);
		}, N = (e) => {
			var n = Z(), r = p(n);
			L(r, () => D(t).ordered ? "ol" : "ul", !1, (e, n) => {
				ee(e, () => ({
					start: D(t).ordered ? D(t).start : void 0,
					class: ""
				}), void 0, void 0, void 0, "svelte-8827q7");
				var r = Z(), i = p(r);
				V(i, 17, () => D(t).items, a, (e, t) => {
					var n = s();
					let r;
					var i = O(n), a = (e) => {
						var n = I();
						te(n), C(() => re(n, D(t).checked)), X(e, n);
					};
					W(i, (e) => {
						D(t).checked !== null && e(a);
					}), z(b(i), { get blocks() {
						return D(t).children;
					} }), l(n), C(() => r = M(n, 1, "svelte-8827q7", null, r, { task: D(t).checked !== null })), X(e, n);
				}), X(n, r);
			}), X(e, n);
		}, P = (e) => {
			var n = R();
			z(O(n), { get blocks() {
				return D(t).children;
			} }), l(n), X(e, n);
		}, f = (e) => {
			var n = at(), r = O(n);
			u(r, {
				axis: "horizontal",
				children: (e, n) => {
					var r = it(), i = x(r, !0);
					C(() => Y(i, D(t).text)), X(e, r);
				},
				$$slots: { default: !0 }
			}), l(n), X(e, n);
		}, T = (e) => {
			var t = ot();
			X(e, t);
		}, _ = (e) => {
			var n = st(), r = x(n, !0);
			C(() => Y(r, D(t).text)), X(e, n);
		}, S = (e) => {
			var n = en(), r = O(n);
			u(r, {
				axis: "horizontal",
				children: (e, n) => {
					var r = dt(), i = O(r), o = O(i);
					V(o, 21, () => D(t).head, a, (e, n, r) => {
						var i = ct();
						let a;
						F(O(i), { get runs() {
							return D(n);
						} }), l(i), C(() => a = j(i, "", a, { "text-align": D(t).align[r] ?? void 0 })), X(e, i);
					}), l(o), l(i);
					var L = b(i);
					V(L, 21, () => D(t).rows, a, (e, n) => {
						var r = ut();
						V(r, 21, () => D(n), a, (e, n, r) => {
							var i = lt();
							let a;
							F(O(i), { get runs() {
								return D(n);
							} }), l(i), C(() => a = j(i, "", a, { "text-align": D(t).align[r] ?? void 0 })), X(e, i);
						}), l(r), X(e, r);
					}), l(L), l(r), X(e, r);
				},
				$$slots: { default: !0 }
			}), l(n), X(e, n);
		};
		W(r, (e) => {
			D(t).kind === "paragraph" ? e(i) : D(t).kind === "heading" ? e(o, 1) : D(t).kind === "list" ? e(N, 2) : D(t).kind === "quote" ? e(P, 3) : D(t).kind === "code" ? e(f, 4) : D(t).kind === "rule" ? e(T, 5) : D(t).kind === "plain" ? e(_, 6) : e(S, -1);
		}), X(e, n);
	}), X(e, i), N(r);
}
t(z, { blocks: {} }, [], [], { mode: "open" });
// src/kit/prose/prose.ts
var B = 24, m = 2e4, nn = 16e6, rn = 1, an = 16, on = 96, sn = 42, cn = 95, H = 126, ln = 91, un = 33, dn = 40, er = class extends ne {
	#e = 0;
	tableCells = 0;
	hasMentions = !1;
	inlineTokens(e, t = []) {
		let n = function(e) {
			let t = 0;
			for (let n = 0; n < e.length; n++) {
				let r = e.charCodeAt(n);
				r === sn || r === cn || r === H ? t += an : (r === ln || r === un || r === dn || r === on) && (t += rn);
			}
			return t * e.length;
		}(e);
		return this.#e + n > nn ? (t.push({
			type: "verbatim",
			raw: e,
			text: e
		}), t) : (this.#e += n, super.inlineTokens(e, t));
	}
}, tr = 2e3, nr = 1e4, rr = new r({
	gfm: !0,
	breaks: !0,
	extensions: [{
		name: "mention",
		level: "inline",
		start(e) {
			if (!this.lexer.hasMentions) return;
			let t = e.indexOf("@[");
			return t === -1 ? void 0 : t;
		},
		tokenizer(e) {
			let t = c(e);
			return t ? {
				type: "mention",
				raw: t.raw,
				text: `@${t.label}`,
				ref: t.ref,
				label: t.label
			} : void 0;
		}
	}],
	tokenizer: { table(e) {
		if (!function(e) {
			let t = e.indexOf("\n") + 1;
			if (t === 0) return !1;
			let n = e.indexOf("\n", t), r = n === -1 ? e.slice(t) : e.slice(t, n);
			return r.includes("|") || r.includes(":");
		}(e)) return;
		let t = this.rules.block.table.exec(e);
		if (!t || !this.rules.other.tableDelimiter.test(t[2])) return;
		let n = t[2].replace(this.rules.other.tableAlignChars, "").split("|").length;
		if (n === function(e) {
			let t = 0, n = 0, r = 0, i = 0;
			for (let a = 0; a < e.length; a++) {
				let o = e[a];
				o === "|" && i % 2 == 0 && (t === 0 && (n = a), t++, r = a + 1), i = o === "\\" ? i + 1 : 0;
			}
			let a = t + 1;
			return (t === 0 ? e : e.slice(0, n)).trim() === "" && a--, a > 0 && e.slice(r).trim() === "" && a--, a;
		}(t[1])) {
			let e = this.lexer, r = n * (function(e) {
				if (!e) return 0;
				let t = 0;
				for (let n = e.indexOf("\n"); n !== -1; n = e.indexOf("\n", n + 1)) t++;
				return e.endsWith("\n") ? t : t + 1;
			}(t[3]) + 1);
			if (r <= tr && e.tableCells + r <= nr) return e.tableCells += r, !1;
		}
		let r = t[0].trimEnd();
		return {
			type: "paragraph",
			raw: t[0],
			text: r,
			tokens: this.lexer.inline(r)
		};
	} }
}), U = (e) => e === " " || e === "	", h = (e) => e !== void 0 && e >= "0" && e <= "9";
function ir(e, t, n) {
	if (t >= n) return -1;
	let r = e[t];
	if (r === ">") return t;
	if (r === "-" || r === "*" || r === "+") return t + 1 >= n || U(e[t + 1]) ? t : -1;
	if (!h(r)) return -1;
	let i = t;
	for (; i < n && h(e[i]);) i++;
	let a = e[i], o = i < n && (a === "." || a === ")") && (i + 1 >= n || U(e[i + 1]));
	return i - t <= 9 && o ? i : -1;
}
function ar(e, t, n) {
	let r = "";
	for (let i = t; i < n; i++) {
		let t = e[i];
		if (!U(t)) {
			if (t !== "-" && t !== "*" || r && t !== r) return !1;
			r = t;
		}
	}
	return r !== "";
}
function or(e, t, n) {
	let r = t;
	for (let i = 1;; i++) {
		for (; r < n && U(e[r]);) r++;
		let a = ir(e, r, n);
		if (a === -1) return -1;
		if (i > B) return ar(e, t, n) ? -1 : a;
		r = a + 1;
	}
}
function sr(e) {
	let t = [], n = 0;
	for (let r = 0; r < e.length;) {
		let i = e.indexOf("\n", r), a = i === -1 ? e.length : i, o = or(e, r, a);
		o !== -1 && (t.push(e.slice(n, o), "\\"), n = o), r = a + 1;
	}
	return t.length === 0 ? e : (t.push(e.slice(n)), t.join(""));
}
var cr = /^(https?|ircs?|mailto|xmpp)$/i, lr = /^(javascript|vbscript|data):/i;
function ur(e, t) {
	let n = function(e) {
		let t = e.indexOf(":"), n = e.indexOf("/"), r = e.indexOf("?"), i = e.indexOf("#");
		return t === -1 || n !== -1 && t > n || r !== -1 && t > r || i !== -1 && t > i || cr.test(e.slice(0, t)) ? e : null;
	}(e);
	if (n !== null || t.length === 0 || lr.test(e)) return n;
	let r = e.toLowerCase();
	return t.some((e) => e.endsWith(":") && r.startsWith(e.toLowerCase())) ? e : null;
}
var dr = 1e3;
function G(e) {
	let t = e.indexOf("@[");
	if (t === -1) return e;
	let n = "", r = 0;
	for (; t !== -1;) {
		let i = c(e.slice(t, t + dr));
		i ? (n += `${e.slice(r, t)}@${i.label}`, r = t + i.raw.length, t = e.indexOf("@[", r)) : t = e.indexOf("@[", t + 2);
	}
	return n + e.slice(r);
}
var ei = /* @__PURE__ */ new Map([
	["amp", "&"],
	["lt", "<"],
	["gt", ">"],
	["quot", "\""],
	["apos", "'"],
	["nbsp", "\xA0"],
	["copy", "©"],
	["reg", "®"],
	["trade", "™"],
	["hellip", "…"],
	["mdash", "—"],
	["ndash", "–"],
	["lsquo", "‘"],
	["rsquo", "’"],
	["ldquo", "“"],
	["rdquo", "”"],
	["laquo", "«"],
	["raquo", "»"],
	["middot", "·"],
	["times", "×"],
	["deg", "°"],
	["euro", "€"]
]), ti = /&(?:#(\d{1,7})|#[xX]([0-9a-fA-F]{1,6})|([a-zA-Z]+));/g;
function K(e) {
	return e.includes("&") ? e.replace(ti, (e, t, n, r) => {
		if (r !== void 0) return ei.get(r) ?? e;
		let i = t === void 0 ? parseInt(n, 16) : Number(t);
		return i === 0 || i > 1114111 || i >= 55296 && i <= 57343 ? "�" : String.fromCodePoint(i);
	}) : e;
}
function q(e, t) {
	if (!t) return;
	let n = G(t), r = e.at(-1);
	r?.kind === "text" ? r.text += n : e.push({
		kind: "text",
		text: n
	});
}
function ni(e, t) {
	for (let n = 0;;) {
		let r = t.indexOf("\n", n);
		if (q(e, t.slice(n, r === -1 ? void 0 : r)), r === -1) return;
		e.push({ kind: "break" }), n = r + 1;
	}
}
var J = (e) => e.map((e) => e.raw).join("");
function y(e, t) {
	if (t > B) return J(e);
	let n = "";
	for (let r of e) r.type === "html" ? n += r.raw : r.tokens ? n += y(r.tokens, t + 1) : typeof r.text == "string" && (n += r.type === "text" ? K(r.text) : r.text);
	return n;
}
function g(e, t, n, r, i) {
	if (n > B) q(e, J(t));
	else for (let a of t) switch (a.type) {
		case "text": {
			let { text: t, tokens: o } = a;
			o ? g(e, o, n + 1, r, i) : q(e, K(t));
			break;
		}
		case "verbatim":
			ni(e, a.raw);
			break;
		case "escape":
			q(e, a.text);
			break;
		case "br":
			e.push({ kind: "break" });
			break;
		case "codespan":
			e.push({
				kind: "code",
				text: a.text
			});
			break;
		case "strong":
		case "em":
		case "del": {
			let t = [];
			g(t, a.tokens, n + 1, r, i), e.push({
				kind: a.type,
				children: t
			});
			break;
		}
		case "link": {
			let t = a, o = ur(K(t.href), i);
			if (o === null || o === "" || r) {
				g(e, t.tokens, n + 1, r, i);
				break;
			}
			let L = [];
			g(L, t.tokens, n + 1, !0, i), e.push({
				kind: "link",
				href: o,
				children: L
			});
			break;
		}
		case "image":
			q(e, y(a.tokens, n + 1));
			break;
		case "mention": {
			let { ref: t, label: n } = a;
			r ? q(e, `@${n}`) : e.push({
				kind: "mention",
				ref: t,
				label: n
			});
			break;
		}
		case "checkbox": break;
		default: q(e, a.raw);
	}
}
function v(e, t, n) {
	let r = [];
	return g(r, e, t, !1, n), r;
}
var ri = [
	1,
	2,
	3,
	4,
	5,
	6
];
function Q(e, t) {
	let n = G(t.trim());
	n && e.push({
		kind: "paragraph",
		children: [{
			kind: "text",
			text: n
		}]
	});
}
function $(e, t, n, r) {
	for (let i of t) switch (i.type) {
		case "space":
		case "def":
		case "checkbox": break;
		case "paragraph":
		case "text": {
			let { tokens: t, text: n } = i, a = [];
			t ? g(a, t, 0, !1, r) : q(a, n), a.length && e.push({
				kind: "paragraph",
				children: a
			});
			break;
		}
		case "heading": {
			let t = i;
			e.push({
				kind: "heading",
				level: ri[Math.min(Math.max(t.depth, 1), 6) - 1],
				children: v(t.tokens, 0, r)
			});
			break;
		}
		case "code":
			e.push({
				kind: "code",
				text: i.text
			});
			break;
		case "hr":
			e.push({ kind: "rule" });
			break;
		case "blockquote": {
			if (n >= B) {
				Q(e, i.raw);
				break;
			}
			let t = [];
			$(t, i.tokens, n + 1, r), e.push({
				kind: "quote",
				children: t
			});
			break;
		}
		case "list": {
			if (n >= B) {
				Q(e, i.raw);
				break;
			}
			let t = i;
			e.push({
				kind: "list",
				ordered: t.ordered,
				start: typeof t.start == "number" ? t.start : 1,
				items: t.items.map((e) => {
					let t = [];
					return $(t, e.tokens, n + 1, r), {
						checked: e.task ? e.checked === !0 : null,
						children: t
					};
				})
			});
			break;
		}
		case "table": {
			let t = i;
			e.push({
				kind: "table",
				align: t.align,
				head: t.header.map((e) => v(e.tokens, 0, r)),
				rows: t.rows.map((e) => e.map((e) => v(e.tokens, 0, r)))
			});
			break;
		}
		default: Q(e, i.raw);
	}
}
function ii(e, t = []) {
	let n = function(e) {
		if (e.length <= m) return e.length;
		let t = e.lastIndexOf("\n", m);
		return t > 0 ? t : m;
	}(e), r;
	try {
		let t = new er(rr.defaults), i = sr(e.slice(0, n));
		t.hasMentions = i.includes("@["), r = t.lex(i);
	} catch {
		return [{
			kind: "code",
			text: e
		}];
	}
	let i = [];
	if ($(i, r, 0, t), n < e.length) {
		let t = e.slice(n).replaceAll("\r\n", "\n").replace(/^\n+/, "").trimEnd();
		t && i.push({
			kind: "plain",
			text: G(t)
		});
	}
	return i;
}
export { z as n, ie as r, ii as t };
