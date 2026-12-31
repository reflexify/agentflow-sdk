// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/disclose-version.js
typeof window < "u" && ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add("5");
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/constants.js
var x = {}, S = Symbol("uninitialized"), it = "http://www.w3.org/1999/xhtml", en = "http://www.w3.org/2000/svg", i = "http://www.w3.org/1998/Math/MathML", a = "@attach", 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/shared/utils.js
o = Array.isArray, s = Array.prototype.indexOf, c = Array.prototype.includes, l = Array.from, u = Object.keys, d = Object.defineProperty, f = Object.getOwnPropertyDescriptor, p = Object.getOwnPropertyDescriptors, m = Object.prototype, h = Array.prototype, g = Object.getPrototypeOf, _ = Object.isExtensible;
function v(e) {
	return typeof e == "function";
}
var y = () => {};
function b() {
	var e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
}
function e(e, t) {
	if (Array.isArray(e)) return e;
	if (t === void 0 || !(Symbol.iterator in e)) return Array.from(e);
	let n = [];
	for (let r of e) if (n.push(r), n.length === t) break;
	return n;
}
function t(e, t) {
	var n = {};
	for (var r in e) t.includes(r) || (n[r] = e[r]);
	for (var i of Object.getOwnPropertySymbols(e)) Object.propertyIsEnumerable.call(e, i) && !t.includes(i) && (n[i] = e[i]);
	return n;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/constants.js
var ee = 1 << 24, C = 1024, w = 2048, te = 4096, ne = 8192, re = 16384, ie = 32768, ae = 1 << 25, oe = 65536, se = 1 << 19, ce = 1 << 20, T = 1 << 25, le = 1 << 21, ue = 1 << 22, de = 1 << 23, fe = Symbol("$state"), pe = Symbol("component"), me = Symbol("legacy props"), he = Symbol(""), ge = Symbol("attributes"), _e = Symbol("class"), et = Symbol("style"), tt = Symbol("text"), nt = Symbol("form reset"), rt = new class extends Error {
	name = "StaleReactionError";
	message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}(), n = !!globalThis.document?.contentType && /* @__PURE__ */ globalThis.document.contentType.includes("xml");
function at(e) {
	console.warn("https://svelte.dev/e/hydration_mismatch");
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/hydration.js
var E = !1;
function D(e) {
	E = e;
}
var O;
function k(e) {
	if (e === null) throw at(), x;
	return O = e;
}
function A() {
	return k(/* @__PURE__ */ B(O));
}
function ot(e) {
	if (E) {
		if (/* @__PURE__ */ B(O) !== null) throw at(), x;
		O = e;
	}
}
function st(e = 1) {
	if (E) {
		for (var t = e, n = O; t--;) n = /* @__PURE__ */ B(n);
		O = n;
	}
}
function ct(e = !0) {
	for (var t = 0, n = O;;) {
		if (n.nodeType === 8) {
			var r = n.data;
			if (r === "]") {
				if (t === 0) return n;
				--t;
			} else (r === "[" || r === "[!" || r[0] === "[" && !isNaN(Number(r.slice(1)))) && (t += 1);
		}
		var i = /* @__PURE__ */ B(n);
		e && n.remove(), n = i;
	}
}
function lt(e) {
	if (!e || e.nodeType !== 8) throw at(), x;
	return e.data;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/equality.js
function ut(e) {
	return e === this.v;
}
function dt(e, t) {
	return e == e ? e !== t || typeof e == "object" && !!e || typeof e == "function" : t == t;
}
function ft(e) {
	return !dt(e, this.v);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/shared/errors.js
function pt(e) {
	throw Error("https://svelte.dev/e/lifecycle_outside_component");
}
function mt() {
	throw Error("https://svelte.dev/e/effect_update_depth_exceeded");
}
function ht() {
	throw Error("https://svelte.dev/e/hydration_failed");
}
function gt(e, t) {
	return e === null && pt(t), e.c ??= new Map((
	// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/shared/context.js
	function(e) {
		let t = e.p;
		for (; t !== null && t.c === null;) t = t.p;
		return t?.c ?? null;
	})(e) || void 0);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/context.js
var j = null;
function _t(e) {
	j = e;
}
function r(e) {
	return gt(j, "getContext").get(e);
}
function tn(e, t) {
	return gt(j, "setContext").set(e, t), t;
}
function nn(e) {
	return gt(j, "hasContext").has(e);
}
function rn(e, t = !1, n) {
	j = {
		p: j,
		i: !1,
		c: null,
		e: null,
		s: e,
		x: null,
		r: q,
		l: null
	};
}
function an(e) {
	var t = j, n = t.e;
	if (n !== null) {
		t.e = null;
		for (var r of n) lo(r);
	}
	return e !== void 0 && (t.x = e), t.i = !0, j = t.p, on(e);
}
function on(e = {}) {
	return d(e, pe, { value: !0 }), e;
}
function sn() {
	return !0;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/task.js
var cn = [];
function ln() {
	var e = cn;
	cn = [], function(e) {
		for (var t = 0; t < e.length; t++) e[t]();
	}(e);
}
function M(e) {
	if (cn.length === 0 && !gr) {
		var t = cn;
		queueMicrotask(() => {
			t === cn && ln();
		});
	}
	cn.push(e);
}
function un() {
	for (; cn.length > 0;) ln();
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/status.js
var dn = ~(w | te | C);
function N(e, t) {
	e.f = e.f & dn | t;
}
function fn(e) {
	e.f & 512 || e.deps === null ? N(e, C) : N(e, te);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/utils.js
function pn(e, t, n) {
	e.f & 2048 ? t.add(e) : e.f & 4096 && n.add(e), N(e, C);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/misc.js
function mn(e, t) {
	if (t) {
		let t = document.body;
		e.autofocus = !0, M(() => {
			document.activeElement === t && e.focus();
		});
	}
}
function hn(e) {
	E && /* @__PURE__ */ z(e) !== null && _a(e);
}
var gn = !1;
function _n() {
	gn || (gn = !0, document.addEventListener("reset", (e) => {
		Promise.resolve().then(() => {
			if (!e.defaultPrevented) for (let t of e.target.elements) t[nt]?.();
		});
	}, { capture: !0 }));
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/bindings/shared.js
function er(e) {
	var t = W, n = q;
	K(null), J(null);
	try {
		return e();
	} finally {
		K(t), J(n);
	}
}
function tr(e, t, n, r = n) {
	e.addEventListener(t, () => er(n));
	let i = e[nt];
	e[nt] = i ? () => {
		i(), r(!0);
	} : () => r(!0), _n();
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/async.js
function nr(e, t, n, r) {
	let i = sn() ? ar : cr;
	var a = e.filter((e) => !e.settled), o = t.map(i);
	if (n.length === 0 && a.length === 0) {
		r(o);
		return;
	}
	var s = q, c = function() {
		var e = q, t = W, n = j, r = P;
		return function(i = !0) {
			J(e), K(t), _t(n), i && !(e.f & 16384) && (r?.activate(), r?.apply());
		};
	}(), l = a.length === 1 ? a[0].promise : a.length > 1 ? Promise.all(a.map((e) => e.promise)) : null;
	function u(e) {
		if (!(s.f & 16384)) {
			c();
			try {
				r([...o, ...e]);
			} catch (e) {
				io(e, s);
			}
			rr();
		}
	}
	var d = ir();
	if (n.length === 0) {
		l.then(() => u([])).finally(d);
		return;
	}
	function f() {
		Promise.all(n.map((e) => /* @__PURE__ */ function(e, t, n) {
			let r = q;
			r === null && (
			// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/errors.js
			function() {
				throw Error("https://svelte.dev/e/async_derived_orphan");
			})();
			var i = void 0, a = mi(S), o = !W, s = /* @__PURE__ */ new Set();
			return function(e) {
				return V(ue | se, e);
			}(() => {
				var t = q, n = b();
				i = n.promise;
				try {
					Promise.resolve(e()).then(n.resolve, (e) => {
						e !== rt && n.reject(e);
					}).finally(rr);
				} catch (e) {
					n.reject(e), rr();
				}
				var c = P;
				if (o) {
					if (t.f & 32768) var l = ir();
					if (r.b?.is_rendered()) c.async_deriveds.get(t)?.reject(or);
					else for (let e of s.values()) e.reject(or);
					s.add(n), c.async_deriveds.set(t, n);
				}
				let u = (e, t = void 0) => {
					l?.(), s.delete(n), t !== or && (c.activate(), t ? (a.f |= de, ta(a, t)) : (a.f & 8388608 && (a.f ^= de), ta(a, e)), c.deactivate());
				};
				n.promise.then(u, (e) => u(null, e || "unknown"));
			}), so(() => {
				for (let e of s) e.reject(or);
			}), new Promise((e) => {
				function t(n) {
					function r() {
						n === i ? e(a) : t(i);
					}
					n.then(r, r);
				}
				t(i);
			});
		}(e))).then(u).catch((e) => io(e, s)).finally(d);
	}
	l ? l.then(() => {
		c(), f(), rr();
	}) : f();
}
function rr(e = !0) {
	J(null), K(null), _t(null), e && P?.deactivate();
}
function ir() {
	var e = q, t = e.b, n = P, r = !!t?.is_rendered();
	return t?.update_pending_count(1, n), n.increment(r, e), () => {
		t?.update_pending_count(-1, n), n.decrement(r, e);
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ar(e) {
	var t = 2 | w;
	return q !== null && (q.f |= se), {
		ctx: j,
		deps: null,
		effects: null,
		equals: ut,
		f: t,
		fn: e,
		reactions: null,
		rv: 0,
		v: S,
		wv: 0,
		parent: q,
		ac: null
	};
}
var or = Symbol("obsolete");
/*#__NO_SIDE_EFFECTS__*/
function sr(e) {
	let t = /* @__PURE__ */ ar(e);
	return ms(t), t;
}
/*#__NO_SIDE_EFFECTS__*/
function cr(e) {
	let t = /* @__PURE__ */ ar(e);
	return t.equals = ft, t;
}
function lr(e) {
	var t = e.effects;
	if (t !== null) {
		e.effects = null;
		for (var n = 0; n < t.length; n += 1) U(t[n]);
	}
}
function ur(e) {
	var t, n = q, r = e.parent;
	if (!ds && r !== null && e.v !== S && r.f & 24576) return console.warn("https://svelte.dev/e/derived_inert"), e.v;
	J(r);
	try {
		lr(e), t = ic(e);
	} finally {
		J(n);
	}
	return t;
}
function dr(e) {
	var t = ur(e);
	!e.equals(t) && (e.wv = tc(), !P?.is_fork || e.deps === null) && (P === null ? e.v = t : (P.capture(e, t, !0), mr?.capture(e, t, !0)), e.deps === null) ? N(e, C) : ds || (F === null ? fn(e) : (oo() || P?.is_fork) && F.set(e, t));
}
function fr(e) {
	if (e.effects !== null) for (let t of e.effects) t.teardown && t.fn !== null && cc(t);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/batch.js
var pr = null, P = null, mr = null, F = null, hr = null, gr = !1, _r = !1, ei = null, ti = null, ni = 0, ri = 1, ii = class e {
	id = ri++;
	#e = !1;
	linked = !0;
	#t = null;
	#n = null;
	async_deriveds = /* @__PURE__ */ new Map();
	current = /* @__PURE__ */ new Map();
	previous = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = /* @__PURE__ */ new Set();
	#a = 0;
	#o = /* @__PURE__ */ new Map();
	#s = null;
	#c = [];
	#l = [];
	#u = /* @__PURE__ */ new Set();
	#d = /* @__PURE__ */ new Set();
	#f = /* @__PURE__ */ new Map();
	#p = /* @__PURE__ */ new Set();
	is_fork = !1;
	#m = !1;
	constructor() {
		pr === null ? pr = this : (pr.#n = this, this.#t = pr), pr = this;
	}
	#h() {
		if (this.is_fork) return !0;
		for (let n of this.#o.keys()) {
			for (var e = n, t = !1; e.parent !== null;) {
				if (this.#f.has(e)) {
					t = !0;
					break;
				}
				e = e.parent;
			}
			if (!t) return !0;
		}
		return !1;
	}
	skip_effect(e) {
		this.#f.has(e) || this.#f.set(e, {
			d: [],
			m: []
		}), this.#p.delete(e);
	}
	unskip_effect(e, t = (e) => this.schedule(e)) {
		var n = this.#f.get(e);
		if (n) {
			this.#f.delete(e);
			for (var r of n.d) N(r, w), t(r);
			for (r of n.m) N(r, te), t(r);
		}
		this.#p.add(e);
	}
	#g() {
		var e = [];
		for (let i of this.#c) if (!(i.f & 16384 || !(i.f & 6144))) {
			for (var t = i, n = !1; t.parent !== null;) {
				t = t.parent;
				var r = t.f;
				if (r & 96) {
					if (!(r & 1024)) {
						n = !0;
						break;
					}
					t.f ^= C;
				}
			}
			n || e.push(t);
		}
		return this.#c = [], e;
	}
	#_() {
		this.#e = !0;
		for (let e of this.#u) this.#d.delete(e), N(e, w), this.schedule(e);
		for (let e of this.#d) N(e, te), this.schedule(e);
		this.apply();
		for (var t = ei = [], n = [], r = ti = []; this.#c.length > 0;) {
			ni++ > 1e3 && (this.#S(), oi());
			for (let e of this.#g()) try {
				this.#v(e, t, n);
			} catch (t) {
				throw di(e), this.#h() || this.discard(), t;
			}
		}
		if (P = null, r.length > 0) {
			var i = e.ensure();
			for (let e of r) i.schedule(e);
		}
		if (ti = ei = null, this.#h()) {
			this.#x(n), this.#x(t);
			for (let [e, t] of this.#f) ui(e, t);
			r.length > 0 && P.#_();
			return;
		}
		let a = this.#y();
		if (a) this.#x(n), this.#x(t), a.#b(this);
		else {
			this.#u.clear(), this.#d.clear();
			for (let e of this.#r) e(this);
			this.#r.clear(), mr = this, ci(n), ci(t), mr = null, this.#s?.resolve();
			var o = P;
			if (this.#a === 0 && (this.#c.length === 0 || o !== null) && this.#S(), this.#c.length > 0) {
				if (o !== null) {
					for (let e of this.#c) o.#c.push(e);
					this.#c = [];
				} else o = this;
			}
			o !== null && (I.clear(), o.#_());
		}
	}
	#v(e, t, n) {
		e.f ^= C;
		for (var r = e.first; r !== null;) {
			var i = r.f, a = !!(i & 96);
			if (!(a && i & 1024 || i & 8192 || this.#f.has(r)) && r.fn !== null) {
				a ? r.f ^= C : i & 4 ? t.push(r) : nc(r) && (i & 16 && this.#d.add(r), cc(r));
				var o = r.first;
				if (o !== null) {
					r = o;
					continue;
				}
			}
			for (; r !== null;) {
				var s = r.next;
				if (s !== null) {
					r = s;
					break;
				}
				r = r.parent;
			}
		}
	}
	#y() {
		for (var e = this.#t; e !== null;) {
			if (!e.is_fork) {
				for (let [t, [, n]] of this.current) if (e.current.has(t) && !n) return e;
			}
			e = e.#t;
		}
		return null;
	}
	#b(e) {
		for (let [t, n] of e.current) !this.previous.has(t) && e.previous.has(t) && this.previous.set(t, e.previous.get(t)), this.current.set(t, n);
		for (let [t, n] of e.async_deriveds) {
			let e = this.async_deriveds.get(t);
			e && n.promise.then(e.resolve).catch(e.reject);
		}
		e.async_deriveds.clear(), this.transfer_effects(e.#u, e.#d);
		let t = (e) => {
			var n = e.reactions;
			if (n !== null && !(e.f & 2 && !(e.f & 6144))) for (let e of n) {
				var r = e.f;
				if (r & 2) t(e);
				else {
					var i = e;
					r & 4194320 && !this.async_deriveds.has(i) && (this.#d.delete(i), N(i, w), this.schedule(i));
				}
			}
		};
		for (let e of this.current.keys()) t(e);
		this.oncommit(() => e.discard()), e.#S(), P = this, this.#_();
	}
	#x(e) {
		for (var t = 0; t < e.length; t += 1) pn(e[t], this.#u, this.#d);
	}
	capture(e, t, n = !1) {
		e.v !== S && !this.previous.has(e) && this.previous.set(e, e.v), e.f & 8388608 || (this.current.set(e, [t, n]), F?.set(e, t)), this.is_fork || (e.v = t);
	}
	activate() {
		P = this;
	}
	deactivate() {
		F = P = null;
	}
	flush() {
		try {
			_r = !0, P = this, this.#_();
		} finally {
			ni = 0, ti = ei = hr = null, _r = !1, F = P = null, I.clear();
		}
	}
	discard() {
		for (let e of this.#i) e(this);
		this.#i.clear();
		for (let e of this.async_deriveds.values()) e.reject(or);
		this.#S(), this.#s?.resolve();
	}
	register_created_effect(e) {
		this.#l.push(e);
	}
	increment(e, t) {
		if (this.#a += 1, e) {
			let e = this.#o.get(t) ?? 0;
			this.#o.set(t, e + 1);
		}
	}
	decrement(e, t) {
		if (--this.#a, e) {
			let e = this.#o.get(t) ?? 0;
			e === 1 ? this.#o.delete(t) : this.#o.set(t, e - 1);
		}
		this.#m || (this.#m = !0, M(() => {
			this.#m = !1, this.linked && this.flush();
		}));
	}
	transfer_effects(e, t) {
		for (let t of e) this.#u.add(t);
		for (let e of t) this.#d.add(e);
		e.clear(), t.clear();
	}
	oncommit(e) {
		this.#r.add(e);
	}
	ondiscard(e) {
		this.#i.add(e);
	}
	settled() {
		return (this.#s ??= b()).promise;
	}
	static ensure() {
		if (P === null) {
			let t = P = new e();
			!_r && !gr && M(() => {
				t.#e || t.flush();
			});
		}
		return P;
	}
	apply() {
		F = null;
	}
	schedule(e) {
		hr = e, e.b?.is_pending && e.f & 16777228 && !(e.f & 32768) ? e.b.defer_effect(e) : this.#c.push(e);
	}
	#S() {
		if (this.linked) {
			var e = this.#t, t = this.#n;
			e === null || (e.#n = t), t === null ? pr = e : t.#t = e, this.linked = !1;
		}
	}
};
function ai(e) {
	var t = gr;
	gr = !0;
	try {
		var n;
		for (e && (P !== null && !P.is_fork && P.flush(), n = e());;) {
			if (un(), P === null) return n;
			P.flush();
		}
	} finally {
		gr = t;
	}
}
function oi() {
	try {
		mt();
	} catch (e) {
		io(e, hr);
	}
}
var si = null;
function ci(e) {
	var t = e.length;
	if (t !== 0) {
		for (var n = 0; n < t;) {
			var r = e[n++];
			if (!(r.f & 24576) && nc(r) && (si = /* @__PURE__ */ new Set(), cc(r), r.deps === null && r.first === null && r.nodes === null && r.teardown === null && r.ac === null && rs(r), si?.size > 0)) {
				I.clear();
				for (let e of si) {
					if (e.f & 24576) continue;
					let t = [e], n = e.parent;
					for (; n !== null;) si.has(n) && (si.delete(n), t.push(n)), n = n.parent;
					for (let e = t.length - 1; e >= 0; e--) {
						let n = t[e];
						n.f & 24576 || cc(n);
					}
				}
				si.clear();
			}
		}
		si = null;
	}
}
function li(e) {
	P.schedule(e);
}
function ui(e, t) {
	if (!(e.f & 32 && e.f & 1024)) {
		e.f & 2048 ? t.d.push(e) : e.f & 4096 && t.m.push(e), N(e, C);
		for (var n = e.first; n !== null;) ui(n, t), n = n.next;
	}
}
function di(e) {
	N(e, C);
	for (var t = e.first; t !== null;) di(t), t = t.next;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/sources.js
var fi = /* @__PURE__ */ new Set(), I = /* @__PURE__ */ new Map(), pi = !1;
function mi(e, t) {
	return {
		f: 0,
		v: e,
		reactions: null,
		equals: ut,
		rv: 0,
		wv: 0
	};
}
/*#__NO_SIDE_EFFECTS__*/
function hi(e, t) {
	let n = mi(e, t);
	return ms(n), n;
}
/*#__NO_SIDE_EFFECTS__*/
function gi(e, t = !1, n = !0) {
	let r = mi(e);
	return t || (r.equals = ft), r;
}
function L(e, t, n = !1) {
	return W !== null && (!G || W.f & 131072) && sn() && W.f & 4325394 && (ps === null || !ps.has(e)) && function() {
		throw Error("https://svelte.dev/e/state_unsafe_mutation");
	}(), ta(e, n ? aa(t) : t, ti);
}
var _i = null, ea = 0;
function ta(e, t, n = null) {
	if (!e.equals(t)) {
		ds ? I.set(e, t) : I.has(e) || I.set(e, e.v);
		var r = ii.ensure();
		r.capture(e, t), e.f & 2 && (e.f & 2048 && ur(e), F === null && fn(e)), e.wv = tc(), _i = null, ea = 0, ia(e, w, n), _i = null, sn() && q !== null && q.f & 1024 && !(q.f & 96) && (Z === null ? function(e) {
			Z = e;
		}([e]) : Z.push(e)), !r.is_fork && fi.size > 0 && !pi && function() {
			pi = !1;
			for (let e of fi) {
				e.f & 1024 && N(e, te);
				let t;
				try {
					t = nc(e);
				} catch {
					t = !0;
				}
				t && cc(e);
			}
			fi.clear();
		}();
	}
	return t;
}
function na(e, t = 1) {
	var n = Q(e), r = t === 1 ? n++ : n--;
	return L(e, n), r;
}
function ra(e) {
	L(e, e.v + 1);
}
function ia(e, t, n) {
	var r = e.reactions;
	if (r !== null) {
		var i = sn(), a = r.length;
		if ((ea += a) > 1e5 && _i === null && (_i = /* @__PURE__ */ new Set()), _i !== null) {
			if (_i.has(e)) return;
			_i.add(e);
		}
		for (var o = 0; o < a; o++) {
			var s = r[o], c = s.f;
			if (i || s !== q) {
				var l = (c & w) === 0;
				if (l && N(s, t), c & 131072) fi.add(s);
				else if (c & 2) {
					var u = s;
					F?.delete(u), ia(u, te, n);
				} else if (l) {
					var d = s;
					c & 16 && si !== null && si.add(d), n === null ? li(d) : n.push(d);
				}
			}
		}
	}
}
function aa(e) {
	if (typeof e != "object" || !e || fe in e || pe in e) return e;
	let t = g(e);
	if (t !== m && t !== h) return e;
	var n = /* @__PURE__ */ new Map(), r = o(e), i = /* @__PURE__ */ hi(0), a = null, s = _s, c = (e) => {
		if (_s === s) return e();
		var t = W, n = _s;
		K(null), ec(s);
		var r = e();
		return K(t), ec(n), r;
	};
	return r && n.set("length", /* @__PURE__ */ hi(e.length, a)), new Proxy(e, {
		defineProperty(e, t, r) {
			"value" in r && r.configurable !== !1 && r.enumerable !== !1 && r.writable !== !1 || function() {
				throw Error("https://svelte.dev/e/state_descriptors_fixed");
			}();
			var i = n.get(t);
			return i === void 0 ? c(() => {
				var e = /* @__PURE__ */ hi(r.value, a);
				return n.set(t, e), e;
			}) : L(i, r.value, !0), !0;
		},
		deleteProperty(e, t) {
			var r = n.get(t);
			if (r === void 0) {
				if (t in e) {
					let e = c(() => /* @__PURE__ */ hi(S, a));
					n.set(t, e), ra(i);
				}
			} else L(r, S), ra(i);
			return !0;
		},
		get(t, r, i) {
			if (r === fe) return e;
			var o = n.get(r), s = r in t;
			if (o === void 0 && (!s || f(t, r)?.writable) && (o = c(() => /* @__PURE__ */ hi(aa(s ? t[r] : S), a)), n.set(r, o)), o !== void 0) {
				var l = Q(o);
				return l === S ? void 0 : l;
			}
			return Reflect.get(t, r, i);
		},
		getOwnPropertyDescriptor(e, t) {
			this.has?.(e, t);
			var r = Reflect.getOwnPropertyDescriptor(e, t), i = n.get(t);
			if (i !== void 0) {
				var a = Q(i);
				if (a === S) return;
				if (r && "value" in r) r.value = a;
				else return {
					enumerable: !0,
					configurable: !0,
					value: a,
					writable: !0
				};
			}
			return r;
		},
		has(e, t) {
			if (t === fe) return !0;
			var r = n.get(t), i = r !== void 0 && r.v !== S || Reflect.has(e, t);
			return (r !== void 0 || q !== null && (!i || f(e, t)?.writable)) && (r === void 0 && (r = c(() => /* @__PURE__ */ hi(i ? aa(e[t]) : S, a)), n.set(t, r)), Q(r) === S) ? !1 : i;
		},
		set(e, t, o, s) {
			var l = n.get(t), u = t in e;
			if (r && t === "length") for (var d = o; d < l.v; d += 1) {
				var p = n.get(d + "");
				p === void 0 ? d in e && (p = c(() => /* @__PURE__ */ hi(S, a)), n.set(d + "", p)) : L(p, S);
			}
			if (l === void 0) (!u || f(e, t)?.writable) && (l = c(() => /* @__PURE__ */ hi(void 0, a)), L(l, aa(o)), n.set(t, l));
			else {
				u = l.v !== S;
				var m = c(() => aa(o));
				L(l, m);
			}
			var h = Reflect.getOwnPropertyDescriptor(e, t);
			if (h?.set && h.set.call(s, o), !u) {
				if (r && typeof t == "string") {
					var g = n.get("length"), _ = Number(t);
					Number.isInteger(_) && _ >= g.v && L(g, _ + 1);
				}
				ra(i);
			}
			return !0;
		},
		ownKeys(e) {
			Q(i);
			var t = Reflect.ownKeys(e).filter((e) => {
				var t = n.get(e);
				return t === void 0 || t.v !== S;
			});
			for (var [r, a] of n) a.v !== S && !(r in e) && t.push(r);
			return t;
		},
		setPrototypeOf() {
			throw Error("https://svelte.dev/e/state_prototype_fixed");
		}
	});
}
function oa(e) {
	try {
		if (typeof e == "object" && e && fe in e) return e[fe];
	} catch {}
	return e;
}
function sa(e, t) {
	return Object.is(oa(e), oa(t));
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/operations.js
var ca, la, ua, da;
function fa() {
	if (ca === void 0) {
		ca = window, la = /Firefox/.test(navigator.userAgent);
		var e = Element.prototype, t = Node.prototype, n = Text.prototype;
		ua = f(t, "firstChild").get, da = f(t, "nextSibling").get, _(e) && (e[_e] = void 0, e[ge] = null, e[et] = void 0, e.__e = void 0), _(n) && (n[tt] = void 0);
	}
}
function R(e = "") {
	return document.createTextNode(e);
}
/*@__NO_SIDE_EFFECTS__*/
function z(e) {
	return ua.call(e);
}
/*@__NO_SIDE_EFFECTS__*/
function B(e) {
	return da.call(e);
}
function pa(e, t) {
	if (!E) return /* @__PURE__ */ z(e);
	var n = /* @__PURE__ */ z(O);
	if (n === null) n = O.appendChild(R());
	else if (t && n.nodeType !== 3) {
		var r = R();
		return n?.before(r), k(r), r;
	}
	return t && no(n), k(n), n;
}
function ma(e, t = !1) {
	if (!E) {
		var n = /* @__PURE__ */ z(e);
		return n instanceof Comment && n.data === "" ? /* @__PURE__ */ B(n) : n;
	}
	if (t) {
		if (O?.nodeType !== 3) {
			var r = R();
			return O?.before(r), k(r), r;
		}
		no(O);
	}
	return O;
}
function ha(e, t = !1) {
	if (!E) return /* @__PURE__ */ z(e);
	var n = pa(e, t);
	return ot(e), n;
}
function ga(e, t = 1, n = !1) {
	let r = E ? O : e;
	for (var i; t--;) i = r, r = /* @__PURE__ */ B(r);
	if (!E) return r;
	if (n) {
		if (r?.nodeType !== 3) {
			var a = R();
			return r === null ? i?.after(a) : r.before(a), k(a), a;
		}
		no(r);
	}
	return k(r), r;
}
function _a(e) {
	e.textContent = "";
}
function eo() {
	return !1;
}
function to(e, t, n) {
	return t == null || t === "http://www.w3.org/1999/xhtml" ? n ? document.createElement(e, { is: n }) : document.createElement(e) : n ? document.createElementNS(t, e, { is: n }) : document.createElementNS(t, e);
}
function no(e) {
	if (e.nodeValue.length < 65536) return;
	let t = e.nextSibling;
	for (; t !== null && t.nodeType === 3;) t.remove(), e.nodeValue += t.nodeValue, t = e.nextSibling;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/error-handling.js
function ro(e) {
	var t = q;
	if (t === null) return W.f |= de, e;
	if (!(t.f & 32768) && !(t.f & 4)) throw e;
	io(e, t);
}
function io(e, t) {
	if (!(t !== null && t.f & 16384)) {
		for (; t !== null;) {
			if (t.f & 128 && !(t.f & 33570816)) {
				if (!(t.f & 32768)) throw e;
				try {
					t.b.error(e);
					return;
				} catch (t) {
					e = t;
				}
			}
			t = t.parent;
		}
		throw e;
	}
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/effects.js
function ao(e) {
	q === null && (W === null && function(e) {
		throw Error("https://svelte.dev/e/effect_orphan");
	}(e), function() {
		throw Error("https://svelte.dev/e/effect_in_unowned_derived");
	}()), ds && function(e) {
		throw Error("https://svelte.dev/e/effect_in_teardown");
	}(e);
}
function V(e, t) {
	var n = q;
	n !== null && n.f & 8192 && (e |= ne);
	var r = {
		ctx: j,
		deps: null,
		nodes: null,
		f: e | w | 512,
		first: null,
		fn: t,
		last: null,
		next: null,
		parent: n,
		b: n && n.b,
		prev: null,
		teardown: null,
		wv: 0,
		ac: null
	};
	P?.register_created_effect(r);
	var i = r;
	if (e & 4) ei === null ? ii.ensure().schedule(r) : ei.push(r);
	else if (t !== null) {
		try {
			cc(r);
		} catch (e) {
			throw U(r), e;
		}
		i.deps === null && i.teardown === null && i.nodes === null && i.first === i.last && !(i.f & 524288) && (i = i.first, e & 16 && e & 65536 && i !== null && (i.f |= oe));
	}
	if (i !== null && (i.parent = n, n !== null && function(e, t) {
		var n = t.last;
		n === null ? t.last = t.first = e : (n.next = e, e.prev = n, t.last = e);
	}(i, n), W !== null && W.f & 2 && !(e & 64))) {
		var a = W;
		(a.effects ??= []).push(i);
	}
	return r;
}
function oo() {
	return W !== null && !G;
}
function so(e) {
	let t = V(8, null);
	return N(t, C), t.teardown = e, t;
}
function co(e) {
	ao("$effect");
	var t = q.f;
	if (!W && t & 32 && j !== null && !j.i) {
		var n = j;
		(n.e ??= []).push(e);
	} else return lo(e);
}
function lo(e) {
	return V(4 | ce, e);
}
function uo(e) {
	return ao("$effect.pre"), V(8 | ce, e);
}
function fo(e) {
	return V(4, e);
}
function po(e, t = 0) {
	return V(8 | t, e);
}
function mo(e, t = [], n = [], r = []) {
	nr(r, t, n, (t) => {
		V(8, () => {
			e(...t.map(Q));
		});
	});
}
function ho(e, t = 0) {
	return V(16 | t, e);
}
function go(e, t = 0) {
	return V(ee | t, e);
}
function H(e) {
	return V(32 | se, e);
}
function _o(e) {
	var t = e.teardown;
	if (t !== null) {
		let n = ds, r = W;
		fs(!0), K(null);
		try {
			t.call(null);
		} catch (t) {
			io(t, e.parent);
		} finally {
			fs(n), K(r);
		}
	}
}
function es(e, t = !1) {
	var n = e.first;
	for (e.first = e.last = null; n !== null;) {
		let e = n.ac;
		e !== null && er(() => {
			e.abort(rt);
		});
		var r = n.next;
		n.f & 64 ? n.parent = null : U(n, t), n = r;
	}
}
function ts(e) {
	for (var t = e.first; t !== null;) {
		var n = t.next;
		t.f & 32 || U(t), t = n;
	}
}
function U(e, t = !0) {
	var n = !1;
	(t || e.f & 262144) && e.nodes !== null && e.nodes.end !== null && (ns(e.nodes.start, e.nodes.end), n = !0), e.f |= ae, es(e, t && !n), sc(e, 0);
	var r = e.nodes && e.nodes.t;
	if (r !== null) for (let e of r) e.stop();
	_o(e), e.f ^= ae, e.f |= re;
	var i = e.parent;
	i !== null && i.first !== null && rs(e), e.next = e.prev = e.teardown = e.ctx = e.deps = e.fn = e.nodes = e.ac = e.b = null;
}
function ns(e, t) {
	for (; e !== null;) {
		var n = e === t ? null : /* @__PURE__ */ B(e);
		e.remove(), e = n;
	}
}
function rs(e) {
	var t = e.parent, n = e.prev, r = e.next;
	n !== null && (n.next = r), r !== null && (r.prev = n), t !== null && (t.first === e && (t.first = r), t.last === e && (t.last = n));
}
function is(e, t, n = !0) {
	var r = [];
	e.f |= 256, as(e, r, !0);
	var i = () => {
		n && U(e), t && t();
	}, a = r.length;
	if (a > 0) {
		var o = () => --a || i();
		for (var s of r) s.out(o);
	} else i();
}
function as(e, t, n) {
	if (!(e.f & 8192)) {
		e.f ^= ne;
		var r = e.nodes && e.nodes.t;
		if (r !== null) for (let e of r) (e.is_global || n) && t.push(e);
		for (var i = e.first; i !== null;) {
			var a = i.next;
			if (!(i.f & 64)) {
				var o = !!(i.f & 65536) || !!(i.f & 32) && !!(e.f & 16);
				as(i, t, o ? n : !1);
			}
			i = a;
		}
	}
}
function os(e) {
	e.f &= -257, ss(e, !0);
}
function ss(e, t) {
	if (!(e.f & 256) && e.f & 8192) {
		e.f ^= ne, e.f & 1024 || (N(e, w), ii.ensure().schedule(e));
		for (var n = e.first; n !== null;) {
			var r = n.next, i = !!(n.f & 65536) || !!(n.f & 32);
			ss(n, i ? t : !1), n = r;
		}
		var a = e.nodes && e.nodes.t;
		if (a !== null) for (let e of a) (e.is_global || t) && e.in();
	}
}
function cs(e, t) {
	if (e.nodes) for (var n = e.nodes.start, r = e.nodes.end; n !== null;) {
		var i = n === r ? null : /* @__PURE__ */ B(n);
		t.append(n), n = i;
	}
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/legacy.js
var ls = null, 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/runtime.js
us = !1, ds = !1;
function fs(e) {
	ds = e;
}
var W = null, G = !1;
function K(e) {
	W = e;
}
var q = null;
function J(e) {
	q = e;
}
var ps = null;
function ms(e) {
	W !== null && (W.f & 2097152 || W.f & 2) && (ps ??= /* @__PURE__ */ new Set()).add(e);
}
var Y = null, X = 0, Z = null, hs = 1, gs = 0, _s = gs;
function ec(e) {
	_s = e;
}
function tc() {
	return ++hs;
}
function nc(e) {
	var t = e.f;
	if (t & 2048) return !0;
	if (t & 4096) {
		for (var n = e.deps, r = n.length, i = 0; i < r; i++) {
			var a = n[i];
			if (nc(a) && dr(a), a.wv > e.wv) return !0;
		}
		t & 512 && F === null && N(e, C);
	}
	return !1;
}
function rc(e, t, n = !0) {
	var r = e.reactions;
	if (r !== null && !(ps !== null && ps.has(e))) for (var i = 0; i < r.length; i++) {
		var a = r[i];
		a.f & 2 ? rc(a, t, !1) : t === a && (n ? N(a, w) : a.f & 1024 && N(a, te), li(a));
	}
}
function ic(e) {
	var t = Y, n = X, r = Z, i = W, a = ps, o = j, s = G, c = _s, l = e.f;
	Y = null, X = 0, Z = null, W = l & 96 ? null : e, ps = null, _t(e.ctx), G = !1, _s = ++gs, e.ac !== null && (er(() => {
		e.ac.abort(rt);
	}), e.ac = null);
	try {
		e.f |= le;
		var u = (0, e.fn)();
		e.f |= ie;
		var d = ac(e);
		if (sn() && Z !== null && !G && d !== null && !(e.f & 6146)) for (var f = 0; f < Z.length; f++) rc(Z[f], e);
		if (i !== null && i !== e) {
			if (gs++, i.deps !== null) for (let e = 0; e < n; e += 1) i.deps[e].rv = gs;
			if (t !== null) for (let e of t) e.rv = gs;
			Z !== null && (r === null ? r = Z : r.push(...Z));
		}
		return e.f & 8388608 && (e.f ^= de), u;
	} catch (t) {
		return ac(e), ro(t);
	} finally {
		e.f ^= le, Y = t, X = n, Z = r, W = i, ps = a, _t(o), G = s, _s = c;
	}
}
function ac(e) {
	var t = e.deps, n = P?.is_fork;
	if (Y !== null) {
		var r;
		if (n || sc(e, X), t !== null && X > 0) for (t.length = X + Y.length, r = 0; r < Y.length; r++) t[X + r] = Y[r];
		else e.deps = t = Y;
		if (oo() && e.f & 512) for (r = X; r < t.length; r++) (t[r].reactions ??= []).push(e);
	} else !n && t !== null && X < t.length && (sc(e, X), t.length = X);
	return t;
}
function oc(e, t) {
	let n = t.reactions;
	if (n !== null) {
		var r = s.call(n, e);
		if (r !== -1) {
			var i = n.length - 1;
			i === 0 ? n = t.reactions = null : (n[r] = n[i], n.pop());
		}
	}
	if (n === null && t.f & 2 && (Y === null || !c.call(Y, t))) {
		var a = t;
		a.f & 512 && (a.f ^= 512), a.v !== S && fn(a), a.ac !== null && er(() => {
			a.ac.abort(rt), a.ac = null, N(a, w);
		}), function(e) {
			if (e.effects !== null) for (let t of e.effects) (t.teardown || t.ac) && (t.teardown?.(), t.ac !== null && er(() => {
				t.ac.abort(rt), t.ac = null;
			}), t.fn !== null && (t.teardown = y), sc(t, 0), es(t));
		}(a), sc(a, 0);
	}
}
function sc(e, t) {
	var n = e.deps;
	if (n !== null) for (var r = t; r < n.length; r++) oc(e, n[r]);
}
function cc(e) {
	var t = e.f;
	if (!(t & 16384)) {
		N(e, C);
		var n = q, r = us;
		q = e, us = !(t & 96);
		try {
			t & 16777232 ? ts(e) : es(e), _o(e);
			var i = ic(e);
			e.teardown = typeof i == "function" ? i : null, e.wv = hs;
		} finally {
			us = r, q = n;
		}
	}
}
async function lc() {
	await Promise.resolve(), ai();
}
function Q(e) {
	var t = !!(e.f & 2);
	if (ls?.add(e), W !== null && !G && !(q !== null && q.f & 16384) && (ps === null || !ps.has(e))) {
		var n = W.deps;
		if (W.f & 2097152) e.rv < gs && (e.rv = gs, Y === null && n !== null && n[X] === e ? X++ : Y === null ? Y = [e] : Y.push(e));
		else {
			W.deps ??= [], c.call(W.deps, e) || W.deps.push(e);
			var r = e.reactions;
			r === null ? e.reactions = [W] : c.call(r, W) || r.push(W);
		}
	}
	if (ds && I.has(e)) return I.get(e);
	if (t) {
		var i = e;
		if (ds) {
			var a = i.v;
			return (!(i.f & 1024) && i.reactions !== null || dc(i)) && (a = ur(i)), I.set(i, a), a;
		}
		var o = !(i.f & 512) && !G && W !== null && (us || !!(W.f & 512)), s = (i.f & ie) === 0;
		nc(i) && (o && (i.f |= 512), dr(i)), o && !s && (fr(i), uc(i));
	}
	if (F?.has(e)) return F.get(e);
	if (e.f & 8388608) throw e.v;
	return e.v;
}
function uc(e) {
	if (e.f |= 512, e.deps !== null) for (let t of e.deps) (t.reactions ??= []).push(e), t.f & 2 && !(t.f & 512) && (fr(t), uc(t));
}
function dc(e) {
	if (e.v === S) return !0;
	if (e.deps === null) return !1;
	for (let t of e.deps) if (I.has(t) || t.f & 2 && dc(t)) return !0;
	return !1;
}
function fc(e) {
	var t = G;
	try {
		return G = !0, e();
	} finally {
		G = t;
	}
}
function pc(e, t = /* @__PURE__ */ new Set()) {
	if (typeof e == "object" && e && !(e instanceof EventTarget) && !t.has(e)) {
		t.add(e), e instanceof Date && e.getTime();
		for (let n in e) try {
			pc(e[n], t);
		} catch {}
		let n = g(e);
		if (n !== Object.prototype && n !== Array.prototype && n !== Map.prototype && n !== Set.prototype && n !== Date.prototype) {
			let t = p(n);
			for (let n in t) {
				let r = t[n].get;
				if (r) try {
					r.call(e);
				} catch {}
			}
		}
	}
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/events.js
var mc = Symbol("events"), hc = /* @__PURE__ */ new Set(), gc = /* @__PURE__ */ new Set();
function _c(e, t, n, r = {}) {
	function i(e) {
		if (r.capture || ol.call(t, e), !e.cancelBubble) return er(() => n?.call(this, e));
	}
	return e.startsWith("pointer") || e.startsWith("touch") || e === "wheel" ? (i.__removed = !1, M(() => {
		i.__removed || t.addEventListener(e, i, r);
	})) : t.addEventListener(e, i, r), i;
}
function el(e, t, n, r = {}) {
	var i = _c(t, e, n, r);
	return () => {
		i.__removed = !0, e.removeEventListener(t, i, r);
	};
}
function tl(e, t, n, r, i) {
	var a = {
		capture: r,
		passive: i
	}, o = _c(e, t, n, a);
	(t === document.body || t === window || t === document || t instanceof HTMLMediaElement) && so(() => {
		o.__removed = !0, t.removeEventListener(e, o, a);
	});
}
function nl(e, t, n) {
	(t[mc] ??= {})[e] = n;
}
function rl(e) {
	for (var t = 0; t < e.length; t++) hc.add(e[t]);
	for (var n of gc) n(e);
}
var il = null, al = !1;
function ol(e) {
	var t = this, n = t.ownerDocument, r = e.type, i = e.composedPath?.() || [], a = i[0] || e.target;
	il = e, al || (al = !0, setTimeout(() => {
		al = !1, il = null;
	}));
	var o = 0, s = il === e && e[mc];
	if (s) {
		var c = i.indexOf(s);
		if (c !== -1 && (t === document || t === window)) {
			e[mc] = t;
			return;
		}
		var l = i.indexOf(t);
		if (l === -1) return;
		c <= l && (o = c);
	}
	if ((a = i[o] || e.target) !== t) {
		d(e, "currentTarget", {
			configurable: !0,
			get() {
				return a || n;
			}
		});
		var u = W, f = q;
		K(null), J(null);
		try {
			for (var p, m = []; a !== null && a !== t;) {
				try {
					var h = a[mc]?.[r];
					h == null || a.disabled && e.target !== a || h.call(a, e);
				} catch (e) {
					p ? m.push(e) : p = e;
				}
				if (e.cancelBubble) break;
				o++, a = o < i.length ? i[o] : null;
			}
			if (p) {
				for (let e of m) queueMicrotask(() => {
					throw e;
				});
				throw p;
			}
		} finally {
			e[mc] = t, delete e.currentTarget, K(u), J(f);
		}
	}
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/reconciler.js
var sl = globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", { createHTML: (e) => e });
function cl(e) {
	var t, n = to("template");
	return n.innerHTML = (t = e.replaceAll("<!>", "<!---->"), sl?.createHTML(t) ?? t), n.content;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/template.js
function $(e, t) {
	var n = q;
	n.nodes === null && (n.nodes = {
		start: e,
		end: t,
		a: null,
		t: null
	});
}
/*#__NO_SIDE_EFFECTS__*/
function ll(e, t) {
	var n = !!(t & 1), r = !!(t & 2), i, a = !e.startsWith("<!>");
	return () => {
		if (E) return $(O, null), O;
		i === void 0 && (i = cl(a ? e : "<!>" + e), n || (i = /* @__PURE__ */ z(i)));
		var t = r || la ? document.importNode(i, !0) : i.cloneNode(!0);
		return n ? $(/* @__PURE__ */ z(t), t.lastChild) : $(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function ul(e, t, n = "svg") {
	var r = !e.startsWith("<!>"), i = !!(t & 1), a = `<${n}>${r ? e : "<!>" + e}</${n}>`, o;
	return () => {
		if (E) return $(O, null), O;
		if (!o) {
			var e = /* @__PURE__ */ z(cl(a));
			if (i) for (o = document.createDocumentFragment(); /* @__PURE__ */ z(e);) o.appendChild(/* @__PURE__ */ z(e));
			else o = /* @__PURE__ */ z(e);
		}
		var t = o.cloneNode(!0);
		return i ? $(/* @__PURE__ */ z(t), t.lastChild) : $(t, t), t;
	};
}
/*#__NO_SIDE_EFFECTS__*/
function dl(e, t) {
	return /* @__PURE__ */ ul(e, t, "svg");
}
function fl(e = "") {
	if (!E) {
		var t = R(e + "");
		return $(t, t), t;
	}
	var n = O;
	return n.nodeType === 3 ? no(n) : (n.before(n = R()), k(n)), $(n, n), n;
}
function pl() {
	if (E) return $(O, null), O;
	var e = document.createDocumentFragment(), t = document.createComment(""), n = R();
	return e.append(t, n), $(t, n), e;
}
function ml(e, t) {
	if (E) {
		var n = q;
		n.f & 32768 && n.nodes.end !== null || (n.nodes.end = O), A();
	} else e !== null && e.before(t);
}
function hl() {
	if (E && O && O.nodeType === 8 && O.textContent?.startsWith("$")) {
		let e = O.textContent.substring(1);
		return A(), e;
	}
	return (window.__svelte ??= {}).uid ??= 1, `c${window.__svelte.uid++}`;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/utils.js
function gl(e) {
	return e.endsWith("capture") && e !== "gotpointercapture" && e !== "lostpointercapture";
}
var _l = [
	"beforeinput",
	"click",
	"change",
	"dblclick",
	"contextmenu",
	"focusin",
	"focusout",
	"input",
	"keydown",
	"keyup",
	"mousedown",
	"mousemove",
	"mouseout",
	"mouseover",
	"mouseup",
	"pointerdown",
	"pointermove",
	"pointerout",
	"pointerover",
	"pointerup",
	"touchend",
	"touchmove",
	"touchstart"
];
function eu(e) {
	return _l.includes(e);
}
var tu = /* @__PURE__ */ "allowfullscreen.async.autofocus.autoplay.checked.controls.default.disabled.formnovalidate.indeterminate.inert.ismap.loop.multiple.muted.nomodule.novalidate.open.playsinline.readonly.required.reversed.seamless.selected.webkitdirectory.defer.disablepictureinpicture.disableremoteplayback".split("."), nu = {
	formnovalidate: "formNoValidate",
	ismap: "isMap",
	nomodule: "noModule",
	playsinline: "playsInline",
	readonly: "readOnly",
	defaultvalue: "defaultValue",
	defaultchecked: "defaultChecked",
	srcobject: "srcObject",
	novalidate: "noValidate",
	allowfullscreen: "allowFullscreen",
	disablepictureinpicture: "disablePictureInPicture",
	disableremoteplayback: "disableRemotePlayback"
};
function ru(e) {
	return e = e.toLowerCase(), nu[e] ?? e;
}
[...tu];
var iu = ["touchstart", "touchmove"];
function au(e) {
	return iu.includes(e);
}
var ou = [
	"textarea",
	"script",
	"style",
	"title"
], 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/boundary.js
su = oe | se, cu = class {
	parent;
	is_pending = !1;
	transform_error;
	#e;
	#t = E ? O : null;
	#n;
	#r;
	#i;
	#a = null;
	#o = null;
	#s = null;
	#c = null;
	#l = 0;
	#u = 0;
	#d = !1;
	#f = /* @__PURE__ */ new Set();
	#p = /* @__PURE__ */ new Set();
	#m = null;
	#h = (
	// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/reactivity/create-subscriber.js
	function(e) {
		let t = 0, n = mi(0), r;
		return () => {
			oo() && (Q(n), po(() => (t === 0 && (r = fc(() => e(() => ra(n)))), t += 1, () => {
				M(() => {
					--t === 0 && (r?.(), r = void 0, ra(n));
				});
			})));
		};
	})(() => (this.#m = mi(this.#l), () => {
		this.#m = null;
	}));
	constructor(e, t, n, r) {
		this.#e = e, this.#n = t, this.#r = (e) => {
			var t = q;
			t.b = this, t.f |= 128, n(e);
		}, this.parent = q.b, this.transform_error = r ?? this.parent?.transform_error ?? ((e) => e), this.#i = ho(() => {
			if (E) {
				let e = this.#t;
				A();
				let t = e.data === "[!";
				if (e.data.startsWith("[?")) {
					let t = JSON.parse(e.data.slice(2));
					this.#_(t);
				} else t ? this.#y() : this.#g();
			} else this.#b();
		}, su), E && (this.#e = O);
	}
	#g() {
		try {
			this.#a = H(() => this.#r(this.#e));
		} catch (e) {
			this.error(e);
		}
	}
	#_(e) {
		let t = this.#n.failed, { reset: n, invoke_onerror: r } = this.#v(e);
		M(r), t && (this.#s = H(() => {
			t(this.#e, () => e, () => n);
		}));
	}
	#v(e) {
		var t = !1, n = !1;
		let r = () => {
			t ? console.warn("https://svelte.dev/e/svelte_boundary_reset_noop") : (t = !0, n && function() {
				throw Error("https://svelte.dev/e/svelte_boundary_reset_onerror");
			}(), this.#s !== null && is(this.#s, () => {
				this.#s = null;
			}), this.#S(() => {
				this.#b();
			}));
		};
		return {
			reset: r,
			invoke_onerror: () => {
				try {
					n = !0, this.#n.onerror?.(e, r), n = !1;
				} catch (e) {
					io(e, this.#i && this.#i.parent);
				}
			}
		};
	}
	#y() {
		let e = this.#n.pending;
		e && (this.is_pending = !0, this.#o = H(() => e(this.#e)), M(() => {
			var e = this.#c = document.createDocumentFragment(), t = R(), n = !1;
			e.append(t), this.#a = this.#S(() => {
				try {
					return H(() => this.#r(t));
				} catch (e) {
					try {
						this.error(e), n = !0;
					} catch (e) {
						io(e, this.#i.parent);
					}
					return null;
				}
			}), this.#a === null ? (this.#c = null, n && this.#x(P)) : this.#u === 0 && (this.#e.before(e), this.#c = null, is(this.#o, () => {
				this.#o = null;
			}), this.#x(P));
		}));
	}
	#b() {
		try {
			if (this.is_pending = this.has_pending_snippet(), this.#u = 0, this.#l = 0, this.#a = H(() => {
				this.#r(this.#e);
			}), this.#u > 0) {
				var e = this.#c = document.createDocumentFragment();
				cs(this.#a, e);
				let t = this.#n.pending;
				this.#o = H(() => t(this.#e));
			} else this.#x(P);
		} catch (e) {
			this.error(e);
		}
	}
	#x(e) {
		this.is_pending = !1, e.transfer_effects(this.#f, this.#p);
	}
	defer_effect(e) {
		pn(e, this.#f, this.#p);
	}
	is_rendered() {
		return !this.is_pending && (!this.parent || this.parent.is_rendered());
	}
	has_pending_snippet() {
		return !!this.#n.pending;
	}
	#S(e) {
		var t = q, n = W, r = j;
		J(this.#i), K(this.#i), _t(this.#i.ctx);
		try {
			return ii.ensure(), e();
		} finally {
			J(t), K(n), _t(r);
		}
	}
	#C(e, t) {
		this.has_pending_snippet() ? (this.#u += e, this.#u === 0 && (this.#x(t), this.#o && is(this.#o, () => {
			this.#o = null;
		}), this.#c &&= (this.#e.before(this.#c), null))) : this.parent && this.parent.#C(e, t);
	}
	update_pending_count(e, t) {
		this.#C(e, t), this.#l += e, !this.#m || this.#d || (this.#d = !0, M(() => {
			this.#d = !1, this.#m && ta(this.#m, this.#l);
		}));
	}
	get_effect_pending() {
		return this.#h(), Q(this.#m);
	}
	error(e) {
		if (!this.#n.onerror && !this.#n.failed) throw e;
		P?.is_fork ? (this.#a && P.skip_effect(this.#a), this.#o && P.skip_effect(this.#o), this.#s && P.skip_effect(this.#s), P.oncommit(() => {
			this.#w(e);
		})) : this.#w(e);
	}
	#w(e) {
		this.#a &&= (U(this.#a), null), this.#o &&= (U(this.#o), null), this.#s &&= (U(this.#s), null), E && (k(this.#t), st(), k(ct()));
		let t = this.#n.failed, n = (e) => {
			let { reset: n, invoke_onerror: r } = this.#v(e);
			r(), t && (this.#s = this.#S(() => {
				try {
					return H(() => {
						var r = q;
						r.b = this, r.f |= 128, t(this.#e, () => e, () => n);
					});
				} catch (e) {
					return io(e, this.#i.parent), null;
				}
			}));
		};
		M(() => {
			var t;
			try {
				t = this.transform_error(e);
			} catch (e) {
				io(e, this.#i && this.#i.parent);
				return;
			}
			typeof t == "object" && t && typeof t.then == "function" ? t.then(n, (e) => io(e, this.#i && this.#i.parent)) : n(t);
		});
	}
};
function lu(e, t) {
	var n = t == null ? "" : typeof t == "object" ? `${t}` : t;
	n !== (e[tt] ??= e.nodeValue) && (e[tt] = n, e.nodeValue = `${n}`);
}
function uu(e, t) {
	return fu(e, t);
}
var du = /* @__PURE__ */ new Map();
function fu(e, { target: t, anchor: n, props: r = {}, events: i, context: a, intro: o = !0, transformError: s }) {
	fa();
	var c = void 0, u = function(e) {
		ii.ensure();
		let t = V(64 | se, e);
		return (e = {}) => new Promise((n) => {
			e.outro ? is(t, () => {
				U(t), n(void 0);
			}) : (U(t), n(void 0));
		});
	}(() => {
		var o = n ?? t.appendChild(R());
		(function(e, t, n, r) {
			new cu(e, t, n, r);
		})(o, { pending: () => {} }, (t) => {
			rn({});
			var n = j;
			if (a && (n.c = a), i && (r.$$events = i), E && $(t, null), c = e(t, r) || on(), E && (q.nodes.end = O, O === null || O.nodeType !== 8 || O.data !== "]")) throw at(), x;
			an();
		}, s);
		var u = /* @__PURE__ */ new Set(), d = (e) => {
			for (var n = 0; n < e.length; n++) {
				var r = e[n];
				if (!u.has(r)) {
					u.add(r);
					var i = au(r);
					for (let e of [t, document]) {
						var a = du.get(e);
						a === void 0 && (a = /* @__PURE__ */ new Map(), du.set(e, a));
						var o = a.get(r);
						o === void 0 ? (e.addEventListener(r, ol, { passive: i }), a.set(r, 1)) : a.set(r, o + 1);
					}
				}
			}
		};
		return d(l(hc)), gc.add(d), () => {
			for (var e of u) for (let n of [t, document]) {
				var r = du.get(n), i = r.get(e);
				--i == 0 ? (n.removeEventListener(e, ol), r.delete(e), r.size === 0 && du.delete(n)) : r.set(e, i);
			}
			gc.delete(d), o !== n && o.parentNode?.removeChild(o);
		};
	});
	return pu.set(c, u), c;
}
var pu = /* @__PURE__ */ new WeakMap(), 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/branches.js
mu = class {
	anchor;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Map();
	#n = /* @__PURE__ */ new Map();
	#r = /* @__PURE__ */ new Set();
	#i = !0;
	constructor(e, t = !0) {
		this.anchor = e, this.#i = t;
	}
	#a = (e) => {
		if (this.#e.has(e)) {
			var t = this.#e.get(e), n = this.#t.get(t);
			if (n) os(n), this.#r.delete(t);
			else {
				var r = this.#n.get(t);
				r && (os(r.effect), this.#t.set(t, r.effect), this.#n.delete(t), r.fragment.lastChild.remove(), this.anchor.before(r.fragment), n = r.effect);
			}
			for (let [t, n] of this.#e) {
				if (this.#e.delete(t), t === e) break;
				let r = this.#n.get(n);
				r && (U(r.effect), this.#n.delete(n));
			}
			for (let [e, r] of this.#t) {
				if (e === t || this.#r.has(e)) continue;
				let i = () => {
					if (Array.from(this.#e.values()).includes(e)) {
						var t = document.createDocumentFragment();
						cs(r, t), t.append(R()), this.#n.set(e, {
							effect: r,
							fragment: t
						});
					} else U(r);
					this.#r.delete(e), this.#t.delete(e);
				};
				this.#i || !n ? (this.#r.add(e), is(r, i, !1)) : i();
			}
		}
	};
	#o = (e) => {
		this.#e.delete(e);
		let t = Array.from(this.#e.values());
		for (let [e, n] of this.#n) t.includes(e) || (U(n.effect), this.#n.delete(e));
	};
	ensure(e, t) {
		var n = P, r = eo();
		if (t && !this.#t.has(e) && !this.#n.has(e)) {
			if (r) {
				var i = document.createDocumentFragment(), a = R();
				i.append(a), this.#n.set(e, {
					effect: H(() => t(a)),
					fragment: i
				});
			} else this.#t.set(e, H(() => t(this.anchor)));
		}
		if (this.#e.set(n, e), r) {
			for (let [t, r] of this.#t) t === e ? n.unskip_effect(r) : n.skip_effect(r);
			for (let [t, r] of this.#n) t === e ? n.unskip_effect(r.effect) : n.skip_effect(r.effect);
			n.oncommit(this.#a), n.ondiscard(this.#o);
		} else E && (this.anchor = O), this.#a(n);
	}
};
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/snippet.js
function hu(e, t, ...n) {
	var r = new mu(e);
	ho(() => {
		let e = t() ?? null;
		r.ensure(e, e && ((t) => e(t, ...n)));
	}, oe);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/index-client.js
function gu(e) {
	j === null && pt("onMount"), co(() => {
		let t = fc(e);
		if (typeof t == "function") return t;
	});
}
function _u(e) {
	j === null && pt("onDestroy"), gu(() => () => fc(e));
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/attachments/index.js
function ed() {
	return Symbol(a);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/if.js
function td(e, t, n = !1) {
	var r;
	E && (r = O, A());
	var i = new mu(e);
	function a(e, t) {
		if (E) {
			var n = lt(r);
			if (e !== parseInt(n.substring(1))) {
				var a = ct();
				k(a), i.anchor = a, D(!1), i.ensure(e, t), D(!0);
				return;
			}
		}
		i.ensure(e, t);
	}
	ho(() => {
		var e = !1;
		t((t, n = 0) => {
			e = !0, a(n, t);
		}), e || a(-1, null);
	}, n ? oe : 0);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/key.js
var nd = Symbol("NaN");
function rd(e, t, n) {
	E && A();
	var r = new mu(e), i = !sn();
	ho(() => {
		var e = t();
		e !== e && (e = nd), i && typeof e == "object" && e && (e = {}), r.ensure(e, n);
	});
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/each.js
function id(e, t) {
	return t;
}
function ad(e, t, n = !0) {
	var r;
	if (e.pending.size > 0) {
		r = /* @__PURE__ */ new Set();
		for (let t of e.pending.values()) for (let n of t) r.add(e.items.get(n).e);
	}
	for (var i = 0; i < t.length; i++) {
		var a = t[i];
		r?.has(a) ? (a.f |= T, cs(a, document.createDocumentFragment())) : U(t[i], n);
	}
}
var od;
function sd(e, t, n, r, i, a = null) {
	var s = e, c = /* @__PURE__ */ new Map();
	if (t & 4) {
		var u = e;
		s = E ? k(/* @__PURE__ */ z(u)) : u.appendChild(R());
	}
	E && A();
	var d = null, f = /* @__PURE__ */ cr(() => {
		var e = n();
		return o(e) ? e : e == null ? [] : l(e);
	}), p, m = /* @__PURE__ */ new Map(), h = !0;
	function g(e) {
		v.effect.f & 16384 || (v.pending.delete(e), v.fallback = d, function(e, t, n, r, i) {
			var a = !!(r & 8), o = t.length, s = e.items, c = cd(e.effect.first), u, d = null, f, p = [], m = [], h, g, _, v;
			if (a) for (v = 0; v < o; v += 1) h = t[v], g = i(h, v), (_ = s.get(g).e).f & 33554432 || (_.nodes?.a?.measure(), (f ??= /* @__PURE__ */ new Set()).add(_));
			for (v = 0; v < o; v += 1) {
				if (h = t[v], g = i(h, v), _ = s.get(g).e, e.outrogroups !== null) for (let t of e.outrogroups) t.pending.delete(_), t.done.delete(_);
				if (_.f & 8192 && (os(_), a && (_.nodes?.a?.unfix(), (f ??= /* @__PURE__ */ new Set()).delete(_))), _.f & 33554432) {
					if (_.f ^= T, _ === c) ud(_, null, n);
					else {
						var y = d ? d.next : c;
						_ === e.effect.last && (e.effect.last = _.prev), _.prev && (_.prev.next = _.next), _.next && (_.next.prev = _.prev), dd(e, d, _), dd(e, _, y), ud(_, y, n), d = _, p = [], m = [], c = cd(d.next);
						continue;
					}
				}
				if (_ !== c) {
					if (u !== void 0 && u.has(_)) {
						if (p.length < m.length) {
							var b = m[0], x;
							d = b.prev;
							var S = p[0], ee = p[p.length - 1];
							for (x = 0; x < p.length; x += 1) ud(p[x], b, n);
							for (x = 0; x < m.length; x += 1) u.delete(m[x]);
							dd(e, S.prev, ee.next), dd(e, d, S), dd(e, ee, b), c = b, d = ee, --v, p = [], m = [];
						} else u.delete(_), ud(_, c, n), dd(e, _.prev, _.next), dd(e, _, d === null ? e.effect.first : d.next), dd(e, d, _), d = _;
						continue;
					}
					for (p = [], m = []; c !== null && c !== _;) (u ??= /* @__PURE__ */ new Set()).add(c), m.push(c), c = cd(c.next);
					if (c === null) continue;
				}
				_.f & 33554432 || p.push(_), d = _, c = cd(_.next);
			}
			if (e.outrogroups !== null) {
				for (let t of e.outrogroups) t.pending.size === 0 && (ad(e, l(t.done)), e.outrogroups?.delete(t));
				e.outrogroups.size === 0 && (e.outrogroups = null);
			}
			if (c !== null || u !== void 0) {
				var C = [];
				if (u !== void 0) for (_ of u) _.f & 8192 || C.push(_);
				for (; c !== null;) !(c.f & 8192) && c !== e.fallback && C.push(c), c = cd(c.next);
				var w = C.length;
				if (w > 0) {
					var te = r & 4 && o === 0 ? n : null;
					if (a) {
						for (v = 0; v < w; v += 1) C[v].nodes?.a?.measure();
						for (v = 0; v < w; v += 1) C[v].nodes?.a?.fix();
					}
					(function(e, t, n) {
						for (var r = [], i = t.length, a, o = t.length, s = 0; s < i; s++) {
							let n = t[s];
							is(n, () => {
								if (a) {
									if (a.pending.delete(n), a.done.add(n), a.pending.size === 0) {
										var t = e.outrogroups;
										ad(e, l(a.done)), t.delete(a), t.size === 0 && (e.outrogroups = null);
									}
								} else --o;
							}, !1);
						}
						if (o === 0) {
							var c = r.length === 0 && n !== null && e.pending.size === 0;
							if (c) {
								var u = n, d = u.parentNode;
								_a(d), d.append(u), e.items.clear();
							}
							ad(e, t, !c);
						} else a = {
							pending: new Set(t),
							done: /* @__PURE__ */ new Set()
						}, (e.outrogroups ??= /* @__PURE__ */ new Set()).add(a);
					})(e, C, te);
				}
			}
			a && M(() => {
				if (f !== void 0) for (_ of f) _.nodes?.a?.apply();
			});
		}(v, p, s, t, r), d !== null && (p.length === 0 ? d.f & 33554432 ? (d.f ^= T, ud(d, null, s)) : os(d) : is(d, () => {
			d = null;
		})));
	}
	function _(e) {
		v.pending.delete(e);
	}
	var v = {
		effect: ho(() => {
			p = Q(f);
			var e = p.length;
			let o = !1;
			E && lt(s) === "[!" != (e === 0) && (s = ct(), k(s), D(!1), o = !0);
			for (var l = /* @__PURE__ */ new Set(), u = P, v = eo(), y = 0; y < e; y += 1) {
				E && O.nodeType === 8 && O.data === "]" && (s = O, o = !0, D(!1));
				var b = p[y], x = r(b, y), S = h ? null : c.get(x);
				S ? (S.v && ta(S.v, b), S.i && ta(S.i, y), v && u.unskip_effect(S.e)) : (S = ld(c, h ? s : od ??= R(), b, x, y, i, t, n), h || (S.e.f |= T), c.set(x, S)), l.add(x);
			}
			if (e === 0 && a && !d && (h ? d = H(() => a(s)) : (d = H(() => a(od ??= R())), d.f |= T)), e > l.size && function(e, t, n) {
				throw Error("https://svelte.dev/e/each_key_duplicate");
			}("", "", ""), E && e > 0 && k(ct()), !h) {
				if (m.set(u, l), v) {
					for (let [e, t] of c) l.has(e) || u.skip_effect(t.e);
					u.oncommit(g), u.ondiscard(_);
				} else g(u);
			}
			o && D(!0), Q(f);
		}),
		flags: t,
		items: c,
		pending: m,
		outrogroups: null,
		fallback: d
	};
	h = !1, E && (s = O);
}
function cd(e) {
	for (; e !== null && !(e.f & 32);) e = e.next;
	return e;
}
function ld(e, t, n, r, i, a, o, s) {
	var c = o & 1 ? o & 16 ? mi(n) : /* @__PURE__ */ gi(n, !1, !1) : null, l = o & 2 ? mi(i) : null;
	return {
		v: c,
		i: l,
		e: H(() => (a(t, c ?? n, l ?? i, s), () => {
			e.delete(r);
		}))
	};
}
function ud(e, t, n) {
	if (e.nodes) for (var r = e.nodes.start, i = e.nodes.end, a = t && !(t.f & 33554432) ? t.nodes.start : n; r !== null;) {
		var o = /* @__PURE__ */ B(r);
		if (a.before(r), r === i) return;
		r = o;
	}
}
function dd(e, t, n) {
	t === null ? e.effect.first = n : t.next = n, n === null ? e.effect.last = t : n.prev = t;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/html.js
function fd(e, t, n = !1, r = !1, a = !1, o = !1) {
	var s = e, c = "";
	if (n) {
		var l = e;
		E && (s = k(/* @__PURE__ */ z(l)));
	}
	mo(() => {
		var e = q;
		if (c === (c = t() ?? "")) E && A();
		else if (n && !E) e.nodes = null, l.innerHTML = c, c !== "" && $(/* @__PURE__ */ z(l), l.lastChild);
		else if (e.nodes !== null && (ns(e.nodes.start, e.nodes.end), e.nodes = null), c !== "") {
			if (E) {
				O.data;
				for (var o = A(), u = o; o !== null && (o.nodeType !== 8 || o.data !== "");) u = o, o = /* @__PURE__ */ B(o);
				if (o === null) throw at(), x;
				$(O, u), s = k(o);
			} else {
				var d = to(r ? "svg" : a ? "math" : "template", r ? en : a ? i : void 0);
				d.innerHTML = c;
				var f = r || a ? d : d.content;
				if ($(/* @__PURE__ */ z(f), f.lastChild), r || a) for (; /* @__PURE__ */ z(f);) s.before(/* @__PURE__ */ z(f));
				else s.before(f);
			}
		}
	});
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/slot.js
function pd(e, t, n, r, i) {
	if (E && A(), t.$$host?.$$shadowRoot) {
		let t = to("slot");
		if (n !== "default" && (t.name = n), ml(e, t), i !== null) {
			let e = R();
			t.append(e), i(e);
		}
	} else {
		var a = t.$$slots?.[n], o = !1;
		a === !0 && (a = t[n === "default" ? "children" : n], o = !0), a === void 0 ? i !== null && i(e) : a(e, o ? () => r : r);
	}
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/svelte-component.js
function md(e, t, n) {
	var r;
	E && (r = O, A());
	var i = new mu(e);
	ho(() => {
		var e = t() ?? null;
		if (E && lt(r) === "[" != (e !== null)) {
			var a = ct();
			k(a), i.anchor = a, D(!1), i.ensure(e, e && ((t) => n(t, e))), D(!0);
		} else i.ensure(e, e && ((t) => n(t, e)));
	}, oe);
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/blocks/svelte-element.js
function hd(e, t, n, r, i, a) {
	let o = E;
	E && A();
	var s = null;
	E && O.nodeType === 1 && (s = O, A());
	var c = E ? O : e, l = new mu(c, !1);
	ho(() => {
		let e = t() || null;
		var a = i ? i() : n || e === "svg" ? en : void 0;
		if (e === null) l.ensure(null, null);
		else return l.ensure(e, (t) => {
			if (e) {
				if (s = E ? s : to(e, a), $(s, s), r) {
					var n = null;
					E && function(e) {
						return ou.includes(e);
					}(e) && s.append(n = document.createComment(""));
					var i = E ? /* @__PURE__ */ z(s) : s.appendChild(R());
					E && (i === null ? D(!1) : k(i)), r(s, i), n?.remove();
				}
				q.nodes.end = s, t.before(s);
			}
			E && k(t);
		}), () => {};
	}, oe), so(() => {}), o && (D(!0), k(c));
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/css.js
function gd(e, t) {
	fo(() => {
		e = q?.parent?.nodes?.start ?? e;
		var n = e.getRootNode(), r = n.host ? n : n.head ?? n.ownerDocument.head;
		if (!r.querySelector("#" + t.hash)) {
			let e = to("style");
			e.id = t.hash, e.textContent = t.code, r.appendChild(e);
		}
	});
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/actions.js
function _d(e, t, n) {
	fo(() => {
		var r = fc(() => t(e, n?.()) || {});
		if (n && r?.update) {
			var i = !1, a = {};
			po(() => {
				var e = n();
				(function(e) {
					if (!(typeof e != "object" || !e || e instanceof EventTarget)) {
						if (fe in e) pc(e);
						else if (!Array.isArray(e)) for (let t in e) {
							let n = e[t];
							typeof n == "object" && n && fe in n && pc(n);
						}
					}
				})(e), i && dt(a, e) && (a = e, r.update(e));
			}), i = !0;
		}
		if (r?.destroy) return () => r.destroy();
	});
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/attachments.js
function ef(e, t) {
	var n = void 0, r;
	go(() => {
		n !== (n = t()) && (r &&= (U(r), null), n && (r = H(() => {
			fo(() => n(e));
		})));
	});
}
// ../../node_modules/.pnpm/clsx@2.1.1/node_modules/clsx/dist/clsx.mjs
function tf(e) {
	var t, n, r = "";
	if (typeof e == "string" || typeof e == "number") r += e;
	else if (typeof e == "object") {
		if (Array.isArray(e)) {
			var i = e.length;
			for (t = 0; t < i; t++) e[t] && (n = tf(e[t])) && (r && (r += " "), r += n);
		} else for (n in e) e[n] && (r && (r += " "), r += n);
	}
	return r;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/shared/attributes.js
function nf(e) {
	return typeof e == "object" ? function() {
		for (var e, t, n = 0, r = "", i = arguments.length; n < i; n++) (e = arguments[n]) && (t = tf(e)) && (r && (r += " "), r += t);
		return r;
	}(e) : e ?? "";
}
var rf = [..." 	\n\r\f\xA0\v﻿"];
function af(e, t = !1) {
	var n = t ? " !important;" : ";", r = "";
	for (var i of Object.keys(e)) {
		var a = e[i];
		a != null && a !== "" && (r += " " + i + ": " + a + n);
	}
	return r;
}
function of(e) {
	return e[0] !== "-" || e[1] !== "-" ? e.toLowerCase() : e;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/class.js
function sf(e, t, n, r, i, a) {
	var o = e[_e];
	if (E || o !== n || o === void 0) {
		var s = function(e, t, n) {
			var r = e == null ? "" : "" + e;
			if (t && (r = r ? r + " " + t : t), n) {
				for (var i of Object.keys(n)) if (n[i]) r = r ? r + " " + i : i;
				else if (r.length) for (var a = i.length, o = 0; (o = r.indexOf(i, o)) >= 0;) {
					var s = o + a;
					(o === 0 || rf.includes(r[o - 1])) && (s === r.length || rf.includes(r[s])) ? r = (o === 0 ? "" : r.substring(0, o)) + r.substring(s + 1) : o = s;
				}
			}
			return r === "" ? null : r;
		}(n, r, a);
		E && s === e.getAttribute("class") || (s == null ? e.removeAttribute("class") : t ? e.className = s : e.setAttribute("class", s)), e[_e] = n;
	} else if (a && i !== a) for (var c in a) {
		var l = !!a[c];
		(i == null || l !== !!i[c]) && e.classList.toggle(c, l);
	}
	return a;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/style.js
function cf(e, t = {}, n, r) {
	for (var i in n) {
		var a = n[i];
		t[i] !== a && (n[i] == null ? e.style.removeProperty(i) : e.style.setProperty(i, a, r));
	}
}
function lf(e, t, n, r) {
	var i = e[et];
	if (E || i !== t) {
		var a = function(e, t) {
			if (t) {
				var n = "", r, i;
				if (Array.isArray(t) ? (r = t[0], i = t[1]) : r = t, e) {
					e = String(e).replaceAll(/\/\*.*?\*\//g, "").trim();
					var a = !1, o = 0, s = !1, c = [];
					r && c.push(...Object.keys(r).map(of)), i && c.push(...Object.keys(i).map(of));
					var l = 0, u = -1;
					let t = e.length;
					for (var d = 0; d < t; d++) {
						var f = e[d];
						if (s ? f === "/" && e[d - 1] === "*" && (s = !1) : a ? a === f && (a = !1) : f === "/" && e[d + 1] === "*" ? s = !0 : f === "\"" || f === "'" ? a = f : f === "(" ? o++ : f === ")" && o--, !s && a === !1 && o === 0) {
							if (f === ":" && u === -1) u = d;
							else if (f === ";" || d === t - 1) {
								if (u !== -1) {
									var p = of(e.substring(l, u).trim());
									if (!c.includes(p)) {
										f !== ";" && d++;
										var m = e.substring(l, d).trim();
										n += " " + m + ";";
									}
								}
								l = d + 1, u = -1;
							}
						}
					}
				}
				return r && (n += af(r)), i && (n += af(i, !0)), (n = n.trim()) === "" ? null : n;
			}
			return e == null ? null : String(e);
		}(t, r);
		E && a === e.getAttribute("style") || (a == null ? e.removeAttribute("style") : e.style.cssText = a), e[et] = t;
	} else r && (Array.isArray(r) ? (cf(e, n?.[0], r[0]), cf(e, n?.[1], r[1], "important")) : cf(e, n, r));
	return r;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/bindings/select.js
function uf(e, t) {
	t ? e.hasAttribute("selected") || e.setAttribute("selected", "") : e.removeAttribute("selected");
}
function df(e, t) {
	var n = !("__defaultValue" in e);
	(n || e.__defaultValue !== t) && (e.__defaultValue = t, ff(e, !n || "__value" in e));
}
function ff(e, t) {
	var n = e.__defaultValue, r = e.multiple, i = r ? n ?? [] : null;
	if (!r || o(i)) {
		var a = e.selectedIndex, s = t && r ? new Set(e.selectedOptions) : null;
		for (var c of e.options) {
			var l = gf(c);
			uf(c, r ? i.includes(l) : sa(l, n));
		}
		if (t) {
			if (s !== null) for (c of e.options) {
				var u = s.has(c);
				c.selected !== u && (c.selected = u);
			}
			else e.selectedIndex !== a && (e.selectedIndex = a);
		}
	}
}
function pf(e, t, n = !1) {
	if (e.multiple) {
		if (t == null) return;
		if (!o(t)) return console.warn("https://svelte.dev/e/select_multiple_invalid_value"), void 0;
		for (var r of e.options) r.selected = t.includes(gf(r));
	} else {
		for (r of e.options) if (sa(gf(r), t)) {
			r.selected = !0;
			return;
		}
		n && t === void 0 || (e.selectedIndex = -1);
	}
}
function mf(e) {
	var t = new MutationObserver((t) => {
		t.every(_f) || ("__defaultValue" in e && ff(e, !1), "__value" in e && pf(e, e.__value));
	});
	t.observe(e, {
		childList: !0,
		subtree: !0,
		attributes: !0,
		attributeFilter: ["value"]
	}), so(() => {
		t.disconnect();
	});
}
function hf(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet(), i = !0;
	tr(e, "change", (t) => {
		var i = t ? "[selected]" : ":checked", a;
		if (e.multiple) a = [].map.call(e.querySelectorAll(i), gf);
		else {
			var o = e.querySelector(i) ?? e.querySelector("option:not([disabled])");
			a = o && gf(o);
		}
		n(a), e.__value = a, P !== null && r.add(P);
	}), fo(() => {
		var a = t();
		if (e === document.activeElement) {
			var o = P;
			if (r.has(o)) return;
		}
		if (pf(e, a, i), i && a === void 0) {
			var s = e.querySelector(":checked");
			s !== null && (a = gf(s), n(a));
		}
		e.__value = a, i = !1;
	});
}
function gf(e) {
	return "__value" in e ? e.__value : e.value;
}
function _f(e) {
	if (e.target.closest("selectedcontent") !== null) return !0;
	if (e.type === "childList") {
		var t = [...e.addedNodes, ...e.removedNodes];
		return t.length > 0 && t.every((e) => e.nodeName === "SELECTEDCONTENT");
	}
	return !1;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/attributes.js
var ep = Symbol("class"), tp = Symbol("style"), np = Symbol("is custom element"), rp = Symbol("is html"), ip = n ? "link" : "LINK", ap = n ? "input" : "INPUT", op = n ? "option" : "OPTION", sp = n ? "select" : "SELECT", cp = n ? "progress" : "PROGRESS";
function lp(e) {
	if (E) {
		var t = !1, n = () => {
			if (!t) {
				if (t = !0, e.hasAttribute("value")) {
					var n = e.value;
					fp(e, "value", null), e.value = n;
				}
				if (e.hasAttribute("checked")) {
					var r = e.checked;
					fp(e, "checked", null), e.checked = r;
				}
			}
		};
		e[nt] = n, M(n), _n();
	}
}
function up(e, t) {
	var n = gp(e);
	n.value !== (n.value = t ?? void 0) && (e.value !== t || t === 0 && e.nodeName === cp) && (e.value = t ?? "");
}
function dp(e, t) {
	var n = gp(e);
	n.checked !== (n.checked = t ?? void 0) && (e.checked = t);
}
function fp(e, t, n, r) {
	var i = gp(e);
	E && (i[t] = e.getAttribute(t), t === "src" || t === "srcset" || t === "href" && e.nodeName === ip) || i[t] !== (i[t] = n) && (t === "loading" && (e[he] = n), n == null ? e.removeAttribute(t) : typeof n != "string" && em(e).has(t) ? e[t] = n : e.setAttribute(t, n));
}
function pp(e, t, n) {
	var r = W, i = q;
	let a = E;
	E && D(!1), K(null), J(null);
	try {
		t !== "style" && (_p.has(e.getAttribute("is") || e.nodeName) || !customElements || customElements.get(e.getAttribute("is") || e.nodeName.toLowerCase()) ? em(e).has(t) : n && typeof n == "object") ? e[t] = n : fp(e, t, n == null ? n : String(n));
	} finally {
		K(r), J(i), a && D(!0);
	}
}
function mp(e, t, n, r, i = !1, a = !1) {
	E && i && e.nodeName === ap && ("defaultValue" in n || "defaultChecked" in n || lp(e));
	var o = gp(e), s = o[np], c = !o[rp];
	let l = E && s;
	l && D(!1);
	var u = t || {}, d = e.nodeName === op, f = e.nodeName === sp;
	for (var p in t) !(p in n) && p[0] + p[1] !== "$$" && (n[p] = null);
	n.class ? n.class = nf(n.class) : (r || n[ep]) && (n.class = null), n[tp] && (n.style ??= null);
	var m = em(e);
	if (e.nodeName === ap && "type" in n && ("value" in n || "__value" in n)) {
		var h = n.type;
		(h !== u.type || h === void 0 && e.hasAttribute("type")) && (u.type = h, fp(e, "type", h, a));
	}
	for (let i in n) {
		let l = n[i];
		if (d && i === "value" && l == null) e.value = e.__value = "", u[i] = l;
		else if (i === "class") sf(e, e.namespaceURI === "http://www.w3.org/1999/xhtml", l, r, t?.[ep], n[ep]), u[i] = l, u[ep] = n[ep];
		else if (i === "style") lf(e, l, t?.[tp], n[tp]), u[i] = l, u[tp] = n[tp];
		else {
			var g = u[i];
			if (l !== g || l === void 0 && e.hasAttribute(i)) {
				u[i] = l;
				var _ = i[0] + i[1];
				if (_ !== "$$") {
					if (_ === "on") {
						let t = {}, n = "$$" + i, r = i.slice(2);
						var v = eu(r);
						if (gl(r) && (r = r.slice(0, -7), t.capture = !0), !v && g) {
							if (l != null) continue;
							e.removeEventListener(r, u[n], t), u[n] = null;
						}
						v ? (nl(r, e, l), rl([r])) : l != null && (u[n] = _c(r, e, function(e) {
							u[i].call(this, e);
						}, t));
					} else if (i === "style") fp(e, i, l);
					else if (i === "autofocus") mn(e, !!l);
					else if (!s && (i === "__value" || i === "value" && l != null)) e.value = e.__value = l;
					else if (i === "selected" && d) uf(e, l);
					else {
						var y = i;
						c || (y = ru(y));
						var b = y === "defaultValue" || y === "defaultChecked";
						if (f && y === "defaultValue") continue;
						if (l == null && !s && !b) {
							if (o[i] = null, y === "value" || y === "checked") {
								let n = t === void 0;
								if (y === "value") {
									let t = e.defaultValue;
									e.removeAttribute(y), e.defaultValue = t, e.value = e.__value = n ? t : null;
								} else {
									let t = e.defaultChecked;
									e.removeAttribute(y), e.defaultChecked = t, e.checked = n ? t : !1;
								}
							} else e.removeAttribute(i);
						} else b || (s || typeof l != "string") && m.has(y) ? (e[y] = l, y in o && (o[y] = S)) : typeof l != "function" && fp(e, y, l, a);
					}
				}
			}
		}
	}
	return l && D(!0), u;
}
function hp(e, t, n = [], r = [], i = [], a, o = !1, s = !1) {
	nr(i, n, r, (n) => {
		var r = void 0, i = {}, c = e.nodeName === sp, l = !1;
		if (go(() => {
			var u = t(...n.map(Q)), d = mp(e, r, u, a, o, s);
			if (l && c) {
				var f = e;
				"defaultValue" in u && df(f, u.defaultValue), "value" in u && pf(f, u.value);
			}
			for (let e of Object.getOwnPropertySymbols(i)) u[e] || U(i[e]);
			for (let t of Object.getOwnPropertySymbols(u)) {
				var p = u[t];
				t.description !== "@attach" || r && p === r[t] || (i[t] && U(i[t]), i[t] = H(() => ef(e, () => p))), d[t] = p;
			}
			r = d;
		}), c) {
			var u = e;
			fo(() => {
				var e = r;
				"defaultValue" in e && df(u, e.defaultValue), pf(u, e.value, !0), mf(u);
			});
		}
		l = !0;
	});
}
function gp(e) {
	return e[ge] ??= {
		[np]: e.nodeName.includes("-"),
		[rp]: e.namespaceURI === it
	};
}
var _p = /* @__PURE__ */ new Map();
function em(e) {
	var t = e.getAttribute("is") || e.nodeName, n = _p.get(t);
	if (n) return n;
	_p.set(t, n = /* @__PURE__ */ new Set());
	for (var r, i = e, a = Element.prototype; a !== i;) {
		for (var o in r = p(i)) r[o].set && o !== "innerHTML" && o !== "textContent" && o !== "innerText" && n.add(o);
		i = g(i);
	}
	return n;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/bindings/input.js
function tm(e, t, n = t) {
	var r = /* @__PURE__ */ new WeakSet();
	tr(e, "input", async (i) => {
		var a = i ? e.defaultValue : e.value;
		if (a = rm(e) ? im(a) : a, n(a), P !== null && r.add(P), await lc(), a !== (a = t())) {
			var o = e.selectionStart, s = e.selectionEnd, c = e.value.length;
			if (e.value = a ?? "", s !== null) {
				var l = e.value.length;
				o === s && s === c && l > c ? (e.selectionStart = l, e.selectionEnd = l) : (e.selectionStart = o, e.selectionEnd = Math.min(s, l));
			}
		}
	}), (E && e.defaultValue !== e.value || fc(t) == null && e.value) && (n(rm(e) ? im(e.value) : e.value), P !== null && r.add(P)), po(() => {
		var n = t();
		if (e === document.activeElement) {
			var i = P;
			if (r.has(i)) return;
		}
		rm(e) && n === im(e.value) || (e.type !== "date" || n || e.value) && n !== e.value && (e.value = n ?? "");
	});
}
function nm(e, t, n = t) {
	tr(e, "change", (t) => {
		n(t ? e.defaultChecked : e.checked);
	}), (E && e.defaultChecked !== e.checked || fc(t) == null) && n(e.checked), po(() => {
		e.checked = !!t();
	});
}
function rm(e) {
	var t = e.type;
	return t === "number" || t === "range";
}
function im(e) {
	return e === "" ? null : +e;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/bindings/this.js
function am(e, t) {
	return e === t || e?.[fe] === t;
}
function om(e = on(), t, n, r) {
	var i = j.r, a = q;
	return fo(() => {
		var o, s;
		return po(() => {
			o = s, s = r?.() || [], fc(() => {
				am(n(...s), e) || (t(e, ...s), o && am(n(...o), e) && t(null, ...o));
			});
		}), () => {
			let r = a;
			for (; r !== i && r.parent !== null && r.parent.f & 33554432;) r = r.parent;
			let o = () => {
				s && am(n(...s), e) && t(null, ...s);
			}, c = r.teardown;
			r.teardown = () => {
				o(), c?.();
			};
		};
	}), e;
}
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/store.js
var sm = !1, 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/reactivity/props.js
cm = {
	get(e, t) {
		if (!e.exclude.has(t)) return e.props[t];
	},
	set(e, t) {
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		if (!e.exclude.has(t) && t in e.props) return {
			enumerable: !0,
			configurable: !0,
			value: e.props[t]
		};
	},
	has(e, t) {
		return !e.exclude.has(t) && t in e.props;
	},
	ownKeys(e) {
		return Reflect.ownKeys(e.props).filter((t) => !e.exclude.has(t));
	}
};
/*#__NO_SIDE_EFFECTS__*/
function lm(e, t, n) {
	return new Proxy({
		props: e,
		exclude: t
	}, cm);
}
var um = {
	get(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (v(r) && (r = r()), typeof r == "object" && r && t in r) return r[t];
		}
	},
	set(e, t, n) {
		let r = e.props.length;
		for (; r--;) {
			let i = e.props[r];
			v(i) && (i = i());
			let a = f(i, t);
			if (a && a.set) return a.set(n), !0;
		}
		return !1;
	},
	getOwnPropertyDescriptor(e, t) {
		let n = e.props.length;
		for (; n--;) {
			let r = e.props[n];
			if (v(r) && (r = r()), typeof r == "object" && r && t in r) {
				let e = f(r, t);
				return e && !e.configurable && (e.configurable = !0), e;
			}
		}
	},
	has(e, t) {
		if (t === fe || t === me) return !1;
		for (let n of e.props) if (v(n) && (n = n()), n != null && t in n) return !0;
		return !1;
	},
	ownKeys(e) {
		let t = [];
		for (let n of e.props) if (v(n) && (n = n()), n) {
			for (let e in n) t.includes(e) || t.push(e);
			for (let e of Object.getOwnPropertySymbols(n)) t.includes(e) || t.push(e);
		}
		return t;
	}
};
function dm(...e) {
	return new Proxy({ props: e }, um);
}
function fm(e, t, n, r) {
	var i = !!(n & 8), a = !!(n & 16), o = r, s = !0, c = void 0, l = () => a ? (c ??= /* @__PURE__ */ ar(r), Q(c)) : (s && (s = !1, o = a ? fc(r) : r), o);
	let u;
	if (i) {
		var d = fe in e || me in e;
		u = f(e, t)?.set ?? (d && t in e ? (n) => e[t] = n : void 0);
	}
	var p, m = !1;
	i ? [p, m] = function(e) {
		var t = sm;
		try {
			return sm = !1, [e(), sm];
		} finally {
			sm = t;
		}
	}(() => e[t]) : p = e[t], p === void 0 && r !== void 0 && (p = l(), u && (function(e) {
		throw Error("https://svelte.dev/e/props_invalid_value");
	}(t), u(p)));
	var h = () => {
		var n = e[t];
		return n === void 0 ? l() : (s = !0, n);
	};
	if (!(n & 4)) return h;
	if (u) {
		var g = e.$$legacy;
		return (function(e, t) {
			return arguments.length > 0 ? ((!t || g || m) && u(t ? h() : e), e) : h();
		});
	}
	var _ = !1, v = (n & 1 ? ar : cr)(() => (_ = !1, h()));
	i && Q(v);
	var y = q;
	return (function(e, t) {
		if (arguments.length > 0) {
			let n = t ? Q(v) : i ? aa(e) : e;
			return L(v, n), _ = !0, o !== void 0 && (o = n), e;
		}
		return ds && _ || y.f & 16384 ? v.v : Q(v);
	});
}
var pm = class {
	#e;
	#t;
	constructor(e) {
		var t = /* @__PURE__ */ new Map(), n = (e, n) => {
			var r = /* @__PURE__ */ gi(n, !1, !1);
			return t.set(e, r), r;
		};
		let r = new Proxy({
			...e.props || {},
			$$events: {}
		}, {
			get(e, r) {
				return Q(t.get(r) ?? n(r, Reflect.get(e, r)));
			},
			has(e, r) {
				return r === me || (Q(t.get(r) ?? n(r, Reflect.get(e, r))), Reflect.has(e, r));
			},
			set(e, r, i) {
				return L(t.get(r) ?? n(r, i), i), Reflect.set(e, r, i);
			}
		});
		this.#t = (e.hydrate ? function(e, t) {
			fa(), t.intro = t.intro ?? !1;
			let n = t.target, r = E, i = O;
			try {
				for (var a = /* @__PURE__ */ z(n); a && (a.nodeType !== 8 || a.data !== "[");) a = /* @__PURE__ */ B(a);
				if (!a) throw x;
				D(!0), k(a);
				let r = fu(e, {
					...t,
					anchor: a
				});
				return D(!1), r;
			} catch (r) {
				if (r instanceof Error && r.message.split("\n").some((e) => e.startsWith("https://svelte.dev/e/"))) throw r;
				return r !== x && console.warn("Failed to hydrate: ", r), t.recover === !1 && ht(), fa(), _a(n), D(!1), uu(e, t);
			} finally {
				D(r), k(i);
			}
		} : uu)(e.component, {
			target: e.target,
			anchor: e.anchor,
			props: r,
			context: e.context,
			intro: e.intro ?? !1,
			recover: e.recover,
			transformError: e.transformError
		}), e?.props?.$$host && e.sync !== !1 || ai(), this.#e = r.$$events;
		for (let e of Object.keys(this.#t)) e !== "$set" && e !== "$destroy" && e !== "$on" && d(this, e, {
			get() {
				return this.#t[e];
			},
			set(t) {
				this.#t[e] = t;
			},
			enumerable: !0
		});
		this.#t.$set = (e) => {
			Object.assign(r, e);
		}, this.#t.$destroy = () => {
			(function(e, t) {
				let n = pu.get(e);
				return n ? (pu.delete(e), n(t)) : Promise.resolve();
			})(this.#t);
		};
	}
	$set(e) {
		this.#t.$set(e);
	}
	$on(e, t) {
		this.#e[e] = this.#e[e] || [];
		let n = (...e) => t.call(this, ...e);
		return this.#e[e].push(n), () => {
			this.#e[e] = this.#e[e].filter((e) => e !== n);
		};
	}
	$destroy() {
		this.#t.$destroy();
	}
}, 
// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/internal/client/dom/elements/custom-element.js
mm;
typeof HTMLElement == "function" && (mm = class extends HTMLElement {
	$$ctor;
	$$s;
	$$c;
	$$cn = !1;
	$$d = {};
	$$r = !1;
	$$p_d = {};
	$$l = {};
	$$l_u = /* @__PURE__ */ new Map();
	$$me;
	$$shadowRoot = null;
	constructor(e, t, n) {
		super(), this.$$ctor = e, this.$$s = t, n && (this.$$shadowRoot = this.attachShadow(n));
	}
	addEventListener(e, t, n) {
		if (this.$$l[e] = this.$$l[e] || [], this.$$l[e].push(t), this.$$c) {
			let n = this.$$c.$on(e, t);
			this.$$l_u.set(t, n);
		}
		super.addEventListener(e, t, n);
	}
	removeEventListener(e, t, n) {
		if (super.removeEventListener(e, t, n), this.$$c) {
			let e = this.$$l_u.get(t);
			e && (e(), this.$$l_u.delete(t));
		}
	}
	async connectedCallback() {
		if (this.$$cn = !0, !this.$$c) {
			if (await Promise.resolve(), !this.$$cn || this.$$c) return;
			function e(e) {
				return (t) => {
					let n = to("slot");
					e !== "default" && (n.name = e), ml(t, n);
				};
			}
			let t = {}, n = function(e) {
				let t = {};
				return e.childNodes.forEach((e) => {
					t[e.slot || "default"] = !0;
				}), t;
			}(this);
			for (let r of this.$$s) r in n && (r === "default" && !this.$$d.children ? (this.$$d.children = e(r), t.default = !0) : t[r] = e(r));
			for (let e of this.attributes) {
				let t = this.$$g_p(e.name);
				t in this.$$d || (this.$$d[t] = hm(t, e.value, this.$$p_d, "toProp"));
			}
			for (let e in this.$$p_d) !(e in this.$$d) && this[e] !== void 0 && (this.$$d[e] = this[e], delete this[e]);
			this.$$c = (
			// ../../node_modules/.pnpm/svelte@5.57.1/node_modules/svelte/src/legacy/legacy-client.js
			function(e) {
				return new pm(e);
			})({
				component: this.$$ctor,
				target: this.$$shadowRoot || this,
				props: {
					...this.$$d,
					$$slots: t,
					$$host: this
				}
			}), this.$$me = function(e) {
				ii.ensure();
				let t = V(64 | se, e);
				return () => {
					U(t);
				};
			}(() => {
				po(() => {
					this.$$r = !0;
					for (let e of u(this.$$c)) {
						if (!this.$$p_d[e]?.reflect) continue;
						this.$$d[e] = this.$$c[e];
						let t = hm(e, this.$$d[e], this.$$p_d, "toAttribute");
						t == null ? this.removeAttribute(this.$$p_d[e].attribute || e) : this.setAttribute(this.$$p_d[e].attribute || e, t);
					}
					this.$$r = !1;
				});
			});
			for (let e in this.$$l) for (let t of this.$$l[e]) {
				let n = this.$$c.$on(e, t);
				this.$$l_u.set(t, n);
			}
			this.$$l = {};
		}
	}
	attributeChangedCallback(e, t, n) {
		this.$$r || (e = this.$$g_p(e), this.$$d[e] = hm(e, n, this.$$p_d, "toProp"), this.$$c?.$set({ [e]: this.$$d[e] }));
	}
	disconnectedCallback() {
		this.$$cn = !1, Promise.resolve().then(() => {
			!this.$$cn && this.$$c && (this.$$c.$destroy(), this.$$me(), this.$$c = void 0);
		});
	}
	$$g_p(e) {
		return u(this.$$p_d).find((t) => this.$$p_d[t].attribute === e || !this.$$p_d[t].attribute && t.toLowerCase() === e) || e;
	}
});
function hm(e, t, n, r) {
	let i = n[e]?.type;
	if (t = i === "Boolean" && typeof t != "boolean" ? t != null : t, !r || !n[e]) return t;
	if (r === "toAttribute") switch (i) {
		case "Object":
		case "Array": return t == null ? null : JSON.stringify(t);
		case "Boolean": return t ? "" : null;
		case "Number": return t ?? null;
		default: return t;
	}
	else switch (i) {
		case "Object":
		case "Array": return t && JSON.parse(t);
		case "Boolean": return t;
		case "Number": return t == null ? t : +t;
		default: return t;
	}
}
function gm(e, t, n, r, i, a) {
	let o = class extends mm {
		constructor() {
			super(e, n, i), this.$$p_d = t;
		}
		static get observedAttributes() {
			return u(t).map((e) => (t[e].attribute || e).toLowerCase());
		}
	};
	return u(t).forEach((e) => {
		d(o.prototype, e, {
			get() {
				return this.$$c && e in this.$$c ? this.$$c[e] : this.$$d[e];
			},
			set(n) {
				n = hm(e, n, t), this.$$d[e] = n;
				var r = this.$$c;
				r && (f(r, e)?.get ? r[e] = n : r.$set({ [e]: n }));
			}
		});
	}), r.forEach((e) => {
		d(o.prototype, e, { get() {
			return this.$$c?.[e];
		} });
	}), a && (o = a(o)), e.element = o, o;
}
// ../../node_modules/.pnpm/openapi-fetch@0.17.0/node_modules/openapi-fetch/dist/index.mjs
var _m = /\{[^{}]+\}/g, eh = () => typeof process == "object" && Number.parseInt(process?.versions?.node?.substring(0, 2)) >= 18 && process.versions.undici;
function th(e, t, n) {
	if (t == null) return "";
	if (typeof t == "object") throw Error("Deeply-nested arrays/objects aren’t supported. Provide your own `querySerializer()` to handle these.");
	return `${e}=${n?.allowReserved === !0 ? t : encodeURIComponent(t)}`;
}
function nh(e, t, n) {
	if (!t || typeof t != "object") return "";
	let r = [], i = {
		simple: ",",
		label: ".",
		matrix: ";"
	}[n.style] || "&";
	if (n.style !== "deepObject" && n.explode === !1) {
		for (let e in t) r.push(e, n.allowReserved === !0 ? t[e] : encodeURIComponent(t[e]));
		let i = r.join(",");
		switch (n.style) {
			case "form": return `${e}=${i}`;
			case "label": return `.${i}`;
			case "matrix": return `;${e}=${i}`;
			default: return i;
		}
	}
	for (let i in t) {
		let a = n.style === "deepObject" ? `${e}[${i}]` : i;
		r.push(th(a, t[i], n));
	}
	let a = r.join(i);
	return n.style === "label" || n.style === "matrix" ? `${i}${a}` : a;
}
function rh(e, t, n) {
	if (!Array.isArray(t)) return "";
	if (n.explode === !1) {
		let r = {
			form: ",",
			spaceDelimited: "%20",
			pipeDelimited: "|"
		}[n.style] || ",", i = (n.allowReserved === !0 ? t : t.map((e) => encodeURIComponent(e))).join(r);
		switch (n.style) {
			case "simple": return i;
			case "label": return `.${i}`;
			case "matrix": return `;${e}=${i}`;
			default: return `${e}=${i}`;
		}
	}
	let r = {
		simple: ",",
		label: ".",
		matrix: ";"
	}[n.style] || "&", i = [];
	for (let r of t) n.style === "simple" || n.style === "label" ? i.push(n.allowReserved === !0 ? r : encodeURIComponent(r)) : i.push(th(e, r, n));
	return n.style === "label" || n.style === "matrix" ? `${r}${i.join(r)}` : i.join(r);
}
function ih(e) {
	return function(t) {
		let n = [];
		if (t && typeof t == "object") for (let r in t) {
			let i = t[r];
			if (i != null) {
				if (Array.isArray(i)) {
					if (i.length === 0) continue;
					n.push(rh(r, i, {
						style: "form",
						explode: !0,
						...e?.array,
						allowReserved: e?.allowReserved || !1
					}));
				} else typeof i == "object" ? n.push(nh(r, i, {
					style: "deepObject",
					explode: !0,
					...e?.object,
					allowReserved: e?.allowReserved || !1
				})) : n.push(th(r, i, e));
			}
		}
		return n.join("&");
	};
}
function ah(e, t) {
	let n = e;
	for (let r of e.match(_m) ?? []) {
		let e = r.substring(1, r.length - 1), i = !1, a = "simple";
		if (e.endsWith("*") && (i = !0, e = e.substring(0, e.length - 1)), e.startsWith(".") ? (a = "label", e = e.substring(1)) : e.startsWith(";") && (a = "matrix", e = e.substring(1)), !t || t[e] === void 0 || t[e] === null) continue;
		let o = t[e];
		n = Array.isArray(o) ? n.replace(r, rh(e, o, {
			style: a,
			explode: i
		})) : typeof o == "object" ? n.replace(r, nh(e, o, {
			style: a,
			explode: i
		})) : a === "matrix" ? n.replace(r, `;${th(e, o)}`) : n.replace(r, a === "label" ? `.${encodeURIComponent(o)}` : encodeURIComponent(o));
	}
	return n;
}
function oh(e, t) {
	return e instanceof FormData ? e : t && (t.get instanceof Function ? t.get("Content-Type") ?? t.get("content-type") : t["Content-Type"] ?? t["content-type"]) === "application/x-www-form-urlencoded" ? new URLSearchParams(e).toString() : JSON.stringify(e);
}
function sh(...e) {
	let t = new Headers();
	for (let n of e) {
		if (!n || typeof n != "object") continue;
		let e = n instanceof Headers ? n.entries() : Object.entries(n);
		for (let [n, r] of e) if (r === null) t.delete(n);
		else if (Array.isArray(r)) for (let e of r) t.append(n, e);
		else r !== void 0 && t.set(n, r);
	}
	return t;
}
function ch(e) {
	return e.endsWith("/") ? e.substring(0, e.length - 1) : e;
}
// ../agentflow-sdk/dist/app/revision.js
var lh = class {
	#e = /* @__PURE__ */ new Set();
	observe(e) {
		if (e === null) return;
		let t = Number(e.trim());
		if (!(!Number.isSafeInteger(t) || t < 0)) for (let e of this.#e) e(t);
	}
	listen(e) {
		return this.#e.add(e), () => this.#e.delete(e);
	}
}, uh = /* @__PURE__ */ new WeakMap(), dh = (e, t) => uh.set(e, t), fh = (e) => uh.get(e), 
// ../agentflow-sdk/dist/generated/operations.js
ph = [
	{
		method: "POST",
		path: "/analytics/tiles/compute",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-catalog/submissions",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-catalog/submissions/{submission_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-catalog/withdrawals",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-deployments",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-deployments",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/app-deployments/{deployment_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-deployments/{deployment_id}/approve",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-deployments/{deployment_id}/cancel",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-deployments/{deployment_id}/plan",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-installations/{installation_id}/agents",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-installations/{installation_id}/arm",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-installations/{installation_id}/attention",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-installations/{installation_id}/conversation/writes/{write_id}/retry",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-installations/{installation_id}/objects",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app-installations/{installation_id}/retired",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-packages",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/app-packages/lint",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app/agents/activity",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app/chat-threads/{thread_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app/notification-preferences",
		idempotent: !1
	},
	{
		method: "PUT",
		path: "/app/notification-preferences",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/app/objects",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/attachments",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/attachments/{attachment_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/attachments/{attachment_id}/download",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/caller",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/dashboards",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/dashboards/{dashboard_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/dashboards/{dashboard_id}/compute",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/conversation/writes/{write_id}/retry",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/create-form",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/presence",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records",
		idempotent: !0
	},
	{
		method: "DELETE",
		path: "/entities/{entity_id}/records/{record_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}",
		idempotent: !1
	},
	{
		method: "PATCH",
		path: "/entities/{entity_id}/records/{record_id}",
		idempotent: !0
	},
	{
		method: "PUT",
		path: "/entities/{entity_id}/records/{record_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/activity",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/comments",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/comments",
		idempotent: !0
	},
	{
		method: "DELETE",
		path: "/entities/{entity_id}/records/{record_id}/comments/{comment_id}",
		idempotent: !1
	},
	{
		method: "PATCH",
		path: "/entities/{entity_id}/records/{record_id}/comments/{comment_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/document",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/document/retry",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/list-ops",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/mentioned-in",
		idempotent: !1
	},
	{
		method: "DELETE",
		path: "/entities/{entity_id}/records/{record_id}/presence",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/presence",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/provenance",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/relationships",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/runs",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/{record_id}/step",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/step/submit",
		idempotent: !0
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/work/assign",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/work/claim",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/work/reassign",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/{record_id}/work/release",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/batch-runs",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/batch-runs/{batch_run_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/entities/{entity_id}/records/batch-runs/{batch_run_id}/members",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/count",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/query",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/stats",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/entities/{entity_id}/records/totals",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/events",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/events/stream",
		idempotent: !1
	},
	{
		method: "PUT",
		path: "/field-access/entities/{entity_id}/secured",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/field-access/fields",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/field-access/profiles",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/field-access/profiles",
		idempotent: !1
	},
	{
		method: "DELETE",
		path: "/field-access/profiles/{profile_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/field-access/profiles/{profile_id}",
		idempotent: !1
	},
	{
		method: "PUT",
		path: "/field-access/profiles/{profile_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/groups",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/groups/{group_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/identities",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/instances",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/instances/{instance_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/instances/{instance_id}/authorization/resume",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/instances/{instance_id}/cancel",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/instances/{instance_id}/pause",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/instances/{instance_id}/resume",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/instances/{instance_id}/retry",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/instances/{instance_id}/stream",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/instances/{instance_id}/trace",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/instances/counts",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/me/units",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/mentions",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/mentions/people",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/notifications",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/notifications/{notification_id}/read",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/notifications/read-all",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/notifications/unread-count",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/platform",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/relationships",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/sandboxes",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes",
		idempotent: !1
	},
	{
		method: "DELETE",
		path: "/sandboxes/{sandbox_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/sandboxes/{sandbox_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/inbound",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/messages",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/messages-out",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/records",
		idempotent: !1
	},
	{
		method: "DELETE",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/records-out",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/records-out",
		idempotent: !1
	},
	{
		method: "PATCH",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/records-out",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/sandboxes/{sandbox_id}/connections/{connection_id}/sent",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/extend",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/role-app-permissions",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/service-principals/{service_principal_id}/credentials",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/sign-in-links",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/sandboxes/{sandbox_id}/triggers/{trigger_id}/fire",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/search",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/units",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/units/{unit_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/upload-sets",
		idempotent: !0
	},
	{
		method: "DELETE",
		path: "/upload-sets/{file_set_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/upload-sets/{file_set_id}/complete",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/upload-sets/{file_set_id}/files",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/upload-sets/{file_set_id}/files",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/users",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/users/{user_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/watched-folders",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/watched-folders/{file_set_id}/subfolders",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/webhook-event-types",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/webhook-subscriptions",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/webhook-subscriptions",
		idempotent: !0
	},
	{
		method: "DELETE",
		path: "/webhook-subscriptions/{subscription_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/webhook-subscriptions/{subscription_id}",
		idempotent: !1
	},
	{
		method: "PATCH",
		path: "/webhook-subscriptions/{subscription_id}",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/webhook-subscriptions/{subscription_id}/deliveries",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/webhook-subscriptions/{subscription_id}/deliveries/{delivery_id}",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/webhook-subscriptions/{subscription_id}/deliveries/{delivery_id}/redeliver",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/webhook-subscriptions/{subscription_id}/history",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/webhook-subscriptions/{subscription_id}/pause",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/webhook-subscriptions/{subscription_id}/resume",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/webhook-subscriptions/{subscription_id}/rotate-secret",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/work",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/workflow-versions/{version_id}/start-form",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/workflows/{workflow_id}/folder-preview",
		idempotent: !1
	},
	{
		method: "GET",
		path: "/workflows/{workflow_id}/input-contract",
		idempotent: !1
	},
	{
		method: "POST",
		path: "/workflows/{workflow_id}/instances",
		idempotent: !0
	},
	{
		method: "GET",
		path: "/workflows/startable",
		idempotent: !1
	}
], 
// ../agentflow-sdk/dist/operations.js
mh = "[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}", hh = ph.map((e) => ({
	op: e,
	re: RegExp("^" + e.path.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{[^}]+\}/g, mh) + "$")
})), 
// ../agentflow-sdk/dist/fetch.js
gh = /* @__PURE__ */ new Set([429, 503]), _h = /* @__PURE__ */ new Set([
	"GET",
	"HEAD",
	"OPTIONS"
]), eg = 1e3, tg = 30;
function ng(e) {
	let t = e.headers.get("retry-after")?.trim();
	if (!t) return eg;
	let n = Number(t);
	return Number.isFinite(n) && n >= 0 ? Math.min(n, tg) * 1e3 : eg;
}
// ../agentflow-sdk/dist/client.js
function rg(e) {
	let t = new lh(), n = function(e) {
		let { baseUrl: t = "", Request: n = globalThis.Request, fetch: r = globalThis.fetch, querySerializer: i, bodySerializer: a, pathSerializer: o, headers: s, requestInitExt: c = void 0, ...l } = { ...e };
		c = eh() ? c : void 0, t = ch(t);
		let u = [];
		async function d(e, d) {
			let { baseUrl: f, fetch: p = r, Request: m = n, headers: h, params: g = {}, parseAs: _ = "json", querySerializer: v, bodySerializer: y = a ?? oh, pathSerializer: b, body: x, middleware: S = [], ...ee } = d || {}, C = t;
			f && (C = ch(f) ?? t);
			let w = typeof i == "function" ? i : ih(i);
			v && (w = typeof v == "function" ? v : ih({
				...typeof i == "object" ? i : {},
				...v
			}));
			let te = b || o || ah, ne = x === void 0 ? void 0 : y(x, sh(s, h, g.header)), re = sh(ne === void 0 || ne instanceof FormData ? {} : { "Content-Type": "application/json" }, s, h, g.header), ie = [...u, ...S], ae = {
				redirect: "follow",
				...l,
				...ee,
				body: ne,
				headers: re
			}, oe, se, ce = new m(function(e, t) {
				let n = `${t.baseUrl}${e}`;
				t.params?.path && (n = t.pathSerializer(n, t.params.path));
				let r = t.querySerializer(t.params.query ?? {});
				return r.startsWith("?") && (r = r.substring(1)), r && (n += `?${r}`), n;
			}(e, {
				baseUrl: C,
				params: g,
				querySerializer: w,
				pathSerializer: te
			}), ae), T;
			for (let e in ee) e in ce || (ce[e] = ee[e]);
			if (ie.length) {
				oe = Math.random().toString(36).slice(2, 11), se = Object.freeze({
					baseUrl: C,
					fetch: p,
					parseAs: _,
					querySerializer: w,
					bodySerializer: y,
					pathSerializer: te
				});
				for (let t of ie) if (t && typeof t == "object" && typeof t.onRequest == "function") {
					let n = await t.onRequest({
						request: ce,
						schemaPath: e,
						params: g,
						options: se,
						id: oe
					});
					if (n) {
						if (n instanceof m) ce = n;
						else if (n instanceof Response) {
							T = n;
							break;
						} else throw Error("onRequest: must return new Request() or Response() when modifying the request");
					}
				}
			}
			if (!T) {
				try {
					T = await p(ce, c);
				} catch (t) {
					let n = t;
					if (ie.length) for (let t = ie.length - 1; t >= 0; t--) {
						let r = ie[t];
						if (r && typeof r == "object" && typeof r.onError == "function") {
							let t = await r.onError({
								request: ce,
								error: n,
								schemaPath: e,
								params: g,
								options: se,
								id: oe
							});
							if (t) {
								if (t instanceof Response) {
									n = void 0, T = t;
									break;
								}
								if (t instanceof Error) {
									n = t;
									continue;
								}
								throw Error("onError: must return new Response() or instance of Error");
							}
						}
					}
					if (n) throw n;
				}
				if (ie.length) for (let t = ie.length - 1; t >= 0; t--) {
					let n = ie[t];
					if (n && typeof n == "object" && typeof n.onResponse == "function") {
						let t = await n.onResponse({
							request: ce,
							response: T,
							schemaPath: e,
							params: g,
							options: se,
							id: oe
						});
						if (t) {
							if (!(t instanceof Response)) throw Error("onResponse: must return new Response() when modifying the response");
							T = t;
						}
					}
				}
			}
			let le = T.headers.get("Content-Length");
			if (T.status === 204 || ce.method === "HEAD" || le === "0" && !T.headers.get("Transfer-Encoding")?.includes("chunked")) return T.ok ? {
				data: void 0,
				response: T
			} : {
				error: void 0,
				response: T
			};
			if (T.ok) return {
				data: await (async () => {
					if (_ === "stream") return T.body;
					if (_ === "json" && !le) {
						let e = await T.text();
						return e ? JSON.parse(e) : void 0;
					}
					return await T[_]();
				})(),
				response: T
			};
			let ue = await T.text();
			try {
				ue = JSON.parse(ue);
			} catch {}
			return {
				error: ue,
				response: T
			};
		}
		return {
			request(e, t, n) {
				return d(t, {
					...n,
					method: e.toUpperCase()
				});
			},
			GET(e, t) {
				return d(e, {
					...t,
					method: "GET"
				});
			},
			PUT(e, t) {
				return d(e, {
					...t,
					method: "PUT"
				});
			},
			POST(e, t) {
				return d(e, {
					...t,
					method: "POST"
				});
			},
			DELETE(e, t) {
				return d(e, {
					...t,
					method: "DELETE"
				});
			},
			OPTIONS(e, t) {
				return d(e, {
					...t,
					method: "OPTIONS"
				});
			},
			HEAD(e, t) {
				return d(e, {
					...t,
					method: "HEAD"
				});
			},
			PATCH(e, t) {
				return d(e, {
					...t,
					method: "PATCH"
				});
			},
			TRACE(e, t) {
				return d(e, {
					...t,
					method: "TRACE"
				});
			},
			use(...e) {
				for (let t of e) if (t) {
					if (typeof t != "object" || !("onRequest" in t || "onResponse" in t || "onError" in t)) throw Error("Middleware must be an object with one of `onRequest()`, `onResponse() or `onError()`");
					u.push(t);
				}
			},
			eject(...e) {
				for (let t of e) {
					let e = u.indexOf(t);
					e !== -1 && u.splice(e, 1);
				}
			}
		};
	}({
		baseUrl: e.baseUrl,
		fetch: function(e) {
			let t = new URL(e.baseUrl), n = e.fetch;
			return async (r) => {
				let i = new URL(r.url).pathname.slice(t.pathname.replace(/\/$/, "").length), a = function(e, t) {
					let n = e.toUpperCase();
					return hh.find((e) => e.op.method === n && e.re.test(t))?.op;
				}(r.method, i), o = new Headers(r.headers);
				for (let [t, n] of Object.entries(await e.auth.headers())) o.set(t, n);
				a?.idempotent && !o.has("idempotency-key") && o.set("idempotency-key", crypto.randomUUID());
				let s = new Request(r, {
					headers: o,
					credentials: e.auth.credentials
				}), c = _h.has(s.method) || o.has("idempotency-key");
				for (let t = 0;; t++) {
					let r = await n(s.clone());
					if (!(gh.has(r.status) || r.status === 409 && (await r.clone().json().catch(() => ({})))?.type === "IDEMPOTENCY_KEY_IN_PROGRESS") || !c || t >= e.maxRetries) return e.onRevision?.(r.headers.get("agentflow-app-revision")), r;
					await new Promise((e) => setTimeout(e, ng(r)));
				}
			};
		}({
			baseUrl: e.baseUrl,
			auth: e.auth,
			fetch: e.fetch ?? globalThis.fetch,
			maxRetries: e.maxRetries ?? 3,
			onRevision: (e) => t.observe(e)
		})
	});
	return dh(n, t), n;
}
// ../agentflow-sdk/dist/figures/units.js
function ig(e) {
	return e === "count" || e === "count_distinct" || e === "count_filled" || e === "count_empty";
}
function ag(e) {
	return e.type === "formula" ? e.formula_result_type ?? e.type : e.type === "auto_number" ? e.auto_number_format == null ? "number" : "text" : e.type;
}
function og(e, t) {
	if (e.fn === "ratio") return { kind: "ratio" };
	if (e.duration) return {
		kind: "elapsed",
		unit: e.duration.unit
	};
	if (!e.fn) return { kind: "number" };
	if (ig(e.fn)) return { kind: "count" };
	if (!t) return { kind: "number" };
	let n = ag(t);
	if ((n === "date" || n === "datetime") && (e.fn === "min" || e.fn === "max")) return { kind: "date" };
	switch (t.format) {
		case "currency": {
			let e = t.format_options?.currency_code;
			return {
				kind: "currency",
				code: typeof e == "string" ? e : "XXX"
			};
		}
		case "percent": return { kind: "percent" };
		case "duration": return { kind: "duration" };
		case "rating": return { kind: "rating" };
		default: return { kind: "number" };
	}
}
function sg(e) {
	return e.kind === "currency" ? `currency:${e.code}` : e.kind === "elapsed" ? `elapsed:${e.unit}` : e.kind;
}
function cg(e, t) {
	let n = e.field ?? e.ratio?.of;
	return n ? t?.find((e) => e.key === n) : void 0;
}
// ../agentflow-sdk/dist/figures/format.js
var lg = {
	comma_dot: "en-US",
	dot_comma: "de-DE",
	space_comma: "fr-FR"
};
function ug(e) {
	let t = e?.format_options;
	return typeof t == "object" && t && !Array.isArray(t) ? t : {};
}
var dg = /* @__PURE__ */ new Map(), fg = 256;
function pg(e, t) {
	let n = JSON.stringify([e, t]), r = dg.get(n);
	return r || (r = new Intl.NumberFormat(e, t), dg.size >= fg && dg.clear(), dg.set(n, r)), r;
}
function mg(e, t = {}, n, r) {
	let i = e?.separators ?? "locale", a = { ...t };
	return i === "none" && (a.useGrouping = !1), e?.decimal_places == null ? r !== void 0 && r !== 0 && Math.abs(r) < 1 && (a.maximumSignificantDigits = 3) : (a.minimumFractionDigits = e.decimal_places, a.maximumFractionDigits = e.decimal_places), pg(lg[i] ?? n, a);
}
var hg = (e) => String(e).padStart(2, "0"), gg = (e) => String(e).padStart(4, "0");
function _g(e, t) {
	let n = e < 0 ? "-" : "", r = Math.abs(Math.round(e)), i = Math.floor(r / 3600), a = Math.floor(r % 3600 / 60), o = r % 60;
	if (t === "hh_mm") return `${n}${i}:${hg(a)}`;
	if (t === "hh_mm_ss") return `${n}${i}:${hg(a)}:${hg(o)}`;
	let s = [];
	return i && s.push(`${i}h`), a && s.push(`${a}m`), o && !i && s.push(`${o}s`), s.length === 0 && s.push("0s"), n + s.join(" ");
}
function e_(e, t, n, r) {
	if (!Number.isFinite(e)) return String(e);
	switch (t) {
		case "currency": try {
			return mg(n, {
				style: "currency",
				currency: n?.currency_code ?? "USD"
			}, r).format(e);
		} catch {
			return mg(n, {}, r).format(e);
		}
		case "percent": return `${mg(n, {}, r, e).format(e)}%`;
		case "duration": {
			let t = n?.duration_unit ?? "seconds";
			return _g(e * (t === "hours" ? 3600 : t === "minutes" ? 60 : 1), n?.duration_format ?? "human");
		}
		case "rating": {
			let t = Math.min(Math.max(Math.round(n?.rating_max ?? 5), 1), 10), r = Math.min(Math.max(Math.round(e), 0), t);
			return "★".repeat(r) + "☆".repeat(t - r);
		}
		default: return mg(n, {}, r, e).format(e);
	}
}
var t_ = {
	minutes: "minute",
	hours: "hour",
	days: "day"
}, n_ = /^(\d{4})-(\d{2})-(\d{2})$/;
function r_(e, t, n) {
	let r = (e.getTime() - t.getTime()) / 1e3, i = Math.abs(r);
	for (let [e, t] of [
		["year", 31536e3],
		["month", 2592e3],
		["week", 604800],
		["day", 86400],
		["hour", 3600],
		["minute", 60]
	]) if (i >= t) return n.format(Math.trunc(r / t), e);
	return n.format(Math.trunc(r), "second");
}
var i_ = new Date(Date.UTC(2026, 0, 1)), a_ = new Date(Date.UTC(2026, 6, 1)), o_ = () => i_.getTimezoneOffset() * 2048 + a_.getTimezoneOffset();
function s_(e, t, n, r) {
	return t == null ? "—" : l_(e, n, r)(t);
}
function c_(e, t, n) {
	let r = l_(e, t, n);
	return (e) => e == null ? "—" : r(e);
}
function l_(e, t, n) {
	if (e.fn === "ratio") {
		let e = ug(t);
		return (t) => e_(t, void 0, e, n);
	}
	let r = e.duration;
	if (r) return (e) => function(e, t, n) {
		let r = t_[t];
		return r ? pg(n, {
			style: "unit",
			unit: r,
			unitDisplay: "short",
			maximumFractionDigits: 2
		}).format(e) : e_(e, void 0, void 0, n);
	}(e, r.unit, n);
	if (!e.fn || !t || ig(e.fn)) return (e) => e_(e, void 0, void 0, n);
	let i = ag(t), a = ug(t);
	if ((i === "date" || i === "datetime") && (e.fn === "min" || e.fn === "max")) {
		let e = function(e, t, n, r, i) {
			let a = /* @__PURE__ */ new Map(), o = o_(), s = (e, t) => {
				let n = a.get(e);
				return n || (n = t(), a.set(e, n)), n;
			}, c = () => s("time", () => n.time_style === "12h" ? new Intl.DateTimeFormat(r ?? "en-US", {
				hour: "numeric",
				minute: "2-digit",
				hour12: !0
			}) : new Intl.DateTimeFormat(r ?? "en-GB", {
				hour: "2-digit",
				minute: "2-digit",
				hour12: !1
			})), l = () => s("long", () => new Intl.DateTimeFormat(r, {
				day: "numeric",
				month: "short",
				year: "numeric"
			})), u = () => s("month", () => new Intl.DateTimeFormat(r, {
				month: "short",
				year: "numeric"
			})), d = () => s("relative", () => new Intl.RelativeTimeFormat(r, { numeric: "auto" })), f = () => s("day", () => new Intl.DateTimeFormat(r ?? "en-GB", {
				day: "2-digit",
				month: "short",
				year: "numeric"
			}));
			return (n) => {
				let r = o_();
				r !== o && (o = r, a.clear());
				let s = function(e, t) {
					let n = e.trim(), r = n_.exec(n.slice(0, 10));
					if (!r || !(t || n.length === 10)) return new Date(e);
					let [i, a, o] = [
						Number(r[1]),
						Number(r[2]),
						Number(r[3])
					], s = new Date(i, a - 1, o);
					return s.setFullYear(i), s.getFullYear() === i && s.getMonth() === a - 1 && s.getDate() === o ? s : /* @__PURE__ */ new Date(NaN);
				}(n, i);
				if (Number.isNaN(s.getTime())) return n;
				let p = hg(s.getDate()), m = hg(s.getMonth() + 1), h = gg(s.getFullYear()), g;
				switch (t) {
					case "dd_mm_yyyy":
						g = `${p}/${m}/${h}`;
						break;
					case "mm_dd_yyyy":
						g = `${m}/${p}/${h}`;
						break;
					case "iso":
						g = `${h}-${m}-${p}`;
						break;
					case "long":
						g = l().format(s);
						break;
					case "month_year": return u().format(s);
					case "relative": return r_(s, /* @__PURE__ */ new Date(), d());
					default: {
						let t = f().format(s);
						return e ? `${t} · ${c().format(s)}` : t;
					}
				}
				return e ? `${g} ${c().format(s)}` : g;
			};
		}(i === "datetime", t.format, a, n, i === "date");
		return (t) => e(function(e, t) {
			let n = (/* @__PURE__ */ new Date(e * 1e3)).toISOString();
			return t === "datetime" ? n : n.slice(0, 10);
		}(t, i));
	}
	let o = t.format;
	return (e) => e_(e, o, a, n);
}
function u_(e, t) {
	return e == null || !Number.isFinite(e) ? null : pg(t, {
		style: "percent",
		maximumFractionDigits: 1,
		signDisplay: "exceptZero"
	}).format(e).replace("-", "−");
}
var d_ = 1e3;
function f_(e, t, n) {
	return e == null || !Number.isFinite(e) ? "—" : pg(n, {
		style: "percent",
		maximumFractionDigits: t != null && t < d_ ? 0 : 1
	}).format(e);
}
function p_(e, t, n, r, i) {
	if (n == null || r == null) return null;
	let a = n - r;
	return og(e, t).kind === "percent" ? {
		distance: e_(Math.abs(a), void 0, { decimal_places: 1 }, i),
		short: a < 0,
		met: a === 0,
		points: !0
	} : {
		distance: s_(e, Math.abs(a), t, i),
		short: a < 0,
		met: a === 0,
		points: !1
	};
}
// ../agentflow-sdk/dist/modules/tokens.js
var m_ = {
	"--af-warning": "oklch(0.666 0.179 58.318)",
	"--af-success": "oklch(0.596 0.145 163.225)",
	"--af-radius": "0.625rem",
	"--af-font-sans": "ui-sans-serif, system-ui, sans-serif",
	"--af-font-mono": "ui-monospace, SFMono-Regular, Menlo, monospace"
}, h_ = {
	light: {
		"--af-chart-1": "#2a78d6",
		"--af-chart-2": "#eb6834",
		"--af-chart-3": "#1baf7a",
		"--af-chart-4": "#eda100",
		"--af-chart-5": "#e87ba4",
		"--af-chart-6": "#008300",
		"--af-chart-7": "#6250d6",
		"--af-chart-8": "#e34948",
		"--af-chart-other": "#f0efec",
		"--af-chart-hatch": "#898781",
		"--af-chart-grid": "#e1e0d9",
		"--af-chart-axis": "#c3c2b7"
	},
	dark: {
		"--af-chart-1": "#3987e5",
		"--af-chart-2": "#d95926",
		"--af-chart-3": "#199e70",
		"--af-chart-4": "#c98500",
		"--af-chart-5": "#d55181",
		"--af-chart-6": "#008300",
		"--af-chart-7": "#9085e9",
		"--af-chart-8": "#e66767",
		"--af-chart-other": "#383835",
		"--af-chart-hatch": "#898781",
		"--af-chart-grid": "#2c2c2a",
		"--af-chart-axis": "#383835"
	}
};
({
	...m_,
	...h_.light
}), {
	...m_,
	...h_.dark
};
// src/version.ts
var g_ = "0.30.0";
function __(e, t) {
	if (typeof e != "string") return !0;
	let n = e.split(".").map((e) => Number.parseInt(e, 10) || 0), r = t.split(".").map((e) => Number.parseInt(e, 10) || 0);
	for (let e = 0; e < 3; e++) if ((n[e] ?? 0) !== (r[e] ?? 0)) return (n[e] ?? 0) < (r[e] ?? 0);
	return !1;
}
// src/kit/version.ts
var e1 = g_;
export { dl as $, mf as A, tn as At, fd as B, hp as C, ai as Ct, pp as D, nn as Dt, dp as E, r as Et, _d as F, e as Ft, ed as G, id as H, gd as I, hu as J, _u as K, hd as L, sf as M, ot as Mt, nf as N, t as Nt, up as O, an as Ot, ef as P, y as Pt, ll as Q, md as R, tm as S, na as St, fp as T, hn as Tt, rd as U, sd as V, td as W, ml as X, lu as Y, pl as Z, fm as _, aa as _t, e_ as a, el as at, om as b, mi as bt, p_ as c, fc as ct, cg as d, co as dt, hl as et, sg as f, uo as ft, gm as g, ga as gt, fh as h, ha as ht, s_ as i, tl as it, lf as j, st as jt, hf as k, rn as kt, c_ as l, _s as lt, rg as m, ma as mt, g_ as n, rl as nt, u_ as o, Q as ot, og as p, pa as pt, gu as q, __ as r, nl as rt, f_ as s, lc as st, e1 as t, fl as tt, ag as u, mo as ut, lm as v, ra as vt, lp as w, sr as wt, nm as x, hi as xt, dm as y, L as yt, pd as z };
