//#region src/capture/marks.ts
var e = [
	1,
	1.5,
	2,
	3,
	4
], t = 36, n = .01, r = {
	ArrowLeft: [-.01, 0],
	ArrowRight: [n, 0],
	ArrowUp: [0, -.01],
	ArrowDown: [0, n]
}, i = {
	mouse: 9,
	touch: 20
}, a = {
	mouse: 10,
	touch: 16
}, o = 8, s = 6, c = .01, l = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), u = (e, t, n) => Math.hypot((e.x - t.x) * n.width, (e.y - t.y) * n.height);
function ee(e, t) {
	let n = [...e.past, e.marks];
	switch (t.type) {
		case "add": return {
			marks: [...e.marks, t.mark],
			selected: t.mark.id,
			past: n
		};
		case "replace": return {
			...e,
			marks: e.marks.map((e) => e.id === t.mark.id ? t.mark : e),
			past: n
		};
		case "remove": return {
			marks: e.marks.filter((e) => e.id !== t.id),
			selected: e.selected === t.id ? null : e.selected,
			past: n
		};
		case "select": return {
			...e,
			selected: t.id
		};
		case "undo": {
			let t = e.past.at(-1);
			return t ? {
				marks: t,
				selected: null,
				past: e.past.slice(0, -1)
			} : e;
		}
		case "reset": return {
			marks: [],
			selected: null,
			past: []
		};
	}
}
function d(e, t, n, r) {
	let o = r ? "touch" : "mouse", s = e.marks.find((t) => t.id === e.selected);
	if (s) {
		if (u(t, p(s, n), n) <= a[o]) return {
			on: "remove",
			id: s.id
		};
		let e = f(s).map((e) => u(t, e, n)), r = Math.min(...e);
		if (r <= i[o]) return {
			on: "handle",
			id: s.id,
			handle: e.indexOf(r)
		};
	}
	let c = [...e.marks].reverse().find((e) => te(e, t, n));
	return c ? {
		on: "body",
		id: c.id
	} : { on: "nothing" };
}
function te(e, t, n) {
	if (e.kind === "box") return t.x >= e.x && t.x <= e.x + e.w && t.y >= e.y && t.y <= e.y + e.h;
	let r = (e.x2 - e.x) * n.width, i = (e.y2 - e.y) * n.height, a = (t.x - e.x) * n.width, s = (t.y - e.y) * n.height, c = l((r * a + i * s) / (r * r + i * i || 1));
	return Math.hypot(a - c * r, s - c * i) <= o;
}
function f(e) {
	if (e.kind === "arrow") return [{
		x: e.x,
		y: e.y
	}, {
		x: e.x2,
		y: e.y2
	}];
	let t = e.x + e.w, n = e.y + e.h;
	return [
		{
			x: e.x,
			y: e.y
		},
		{
			x: t,
			y: e.y
		},
		{
			x: t,
			y: n
		},
		{
			x: e.x,
			y: n
		}
	];
}
function p(e, t) {
	let { x: n, y: r } = f(e)[1], i = 22 / t.width;
	return {
		x: n + i > .99 ? n - i : n + i,
		y: l(r - 12 / t.height, 10 / t.height)
	};
}
function m(e, t, n) {
	if (e.kind === "box") return v("box", e.id, f(e)[(t + 2) % 4], n);
	let r = l(n.x), i = l(n.y);
	return t === 0 ? {
		...e,
		x: r,
		y: i
	} : {
		...e,
		x2: r,
		y2: i
	};
}
function h(e, t, n) {
	if (e.kind === "box") return {
		...e,
		x: l(e.x + t, 0, 1 - e.w),
		y: l(e.y + n, 0, 1 - e.h)
	};
	let r = l(t, -Math.min(e.x, e.x2), 1 - Math.max(e.x, e.x2)), i = l(n, -Math.min(e.y, e.y2), 1 - Math.max(e.y, e.y2));
	return {
		...e,
		x: e.x + r,
		y: e.y + i,
		x2: e.x2 + r,
		y2: e.y2 + i
	};
}
function g(e, t, n) {
	return e.kind === "arrow" ? {
		...e,
		x2: l(e.x2 + t),
		y2: l(e.y2 + n)
	} : {
		...e,
		w: l(e.w + t, Math.min(e.w, c), 1 - e.x),
		h: l(e.h + n, Math.min(e.h, c), 1 - e.y)
	};
}
function _(e, t) {
	if (e.kind === "arrow") return e;
	let n = Math.max(e.w, s / t.width), r = Math.max(e.h, s / t.height);
	return h({
		...e,
		w: n,
		h: r
	}, 0, 0);
}
function v(e, t, n, r) {
	let i = {
		x: l(n.x),
		y: l(n.y)
	}, a = {
		x: l(r.x),
		y: l(r.y)
	};
	return e === "arrow" ? {
		id: t,
		kind: e,
		x: i.x,
		y: i.y,
		x2: a.x,
		y2: a.y
	} : {
		id: t,
		kind: e,
		x: Math.min(i.x, a.x),
		y: Math.min(i.y, a.y),
		w: Math.abs(a.x - i.x),
		h: Math.abs(a.y - i.y)
	};
}
function y(e, t) {
	return e.kind === "box" ? Math.min(e.w * t.width, e.h * t.height) < 4.999999 : u(e, {
		x: e.x2,
		y: e.y2
	}, t) < 7.999999;
}
var b = ({ marks: e, past: t }) => 1 + Math.max(0, ...[...t, e].flat().map((e) => e.id)), x = (e) => [...e.filter(({ kind: e }) => e === "box"), ...e.filter(({ kind: e }) => e === "arrow")], S = (e) => f(e)[e.kind === "box" ? 2 : 1];
function ne(e) {
	let [t, n] = [f(e)[0], S(e)];
	return {
		x: (t.x + n.x) / 2,
		y: (t.y + n.y) / 2
	};
}
var C = (e, t) => JSON.stringify(e) === JSON.stringify(t), w = (e, t) => e === "box" ? {
	id: t,
	kind: e,
	x: .4,
	y: .46,
	w: .2,
	h: .08
} : {
	id: t,
	kind: e,
	x: .6,
	y: .6,
	x2: .5,
	y2: .5
};
function T(e, t, n, r, i) {
	let a = d({
		...e,
		marks: x(e.marks)
	}, n, r, i);
	if (a.on === "remove") return { remove: a.id };
	let o = a.on === "nothing" ? void 0 : e.marks.find(({ id: e }) => e === a.id);
	if (!o) {
		let r = b(e);
		return {
			start: null,
			moves: (e) => v(t, r, n, e),
			resizes: !0,
			mark: null
		};
	}
	return a.on === "handle" ? {
		start: o,
		moves: (e) => m(o, a.handle, e),
		resizes: !0,
		mark: null
	} : {
		start: o,
		moves: (e) => h(o, e.x - n.x, e.y - n.y),
		resizes: !1,
		mark: null
	};
}
function E({ start: e, mark: t, resizes: n }, r) {
	if (!e) return [!t || y(t, r) ? {
		type: "select",
		id: null
	} : {
		type: "add",
		mark: _(t, r)
	}];
	let i = t && n ? _(t, r) : t, a = {
		type: "select",
		id: e.id
	};
	return i && !C(e, i) ? [a, {
		type: "replace",
		mark: i
	}] : [a];
}
function D(e, t, n) {
	let i = e.marks.findIndex((t) => t.id === e.selected);
	if (t === "Tab") {
		let t = e.marks[i + (n ? -1 : 1)];
		return t ? {
			change: {
				type: "select",
				id: t.id
			},
			show: [f(t)]
		} : null;
	}
	let a = e.marks[i];
	if (!a) return null;
	if (t === "Delete" || t === "Backspace") return {
		change: {
			type: "remove",
			id: a.id
		},
		show: [f(a)]
	};
	let o = r[t];
	if (!o) return null;
	let s = (n ? g : h)(a, ...o);
	return {
		change: C(a, s) ? null : {
			type: "replace",
			mark: s
		},
		show: n ? [f(s), [S(s)]] : [f(s)]
	};
}
function O({ marks: e, past: t }) {
	let n = t.at(-1) ?? e, r = (e, t) => e.find((e) => !t.some((t) => C(e, t)));
	return r(n, e) ?? r(e, n);
}
function k(e, t, n) {
	let r = d({
		...e,
		marks: x(e.marks)
	}, t, n, !1);
	return r.on === "nothing" ? "" : r.on === "handle" ? e.marks.find(({ id: e }) => e === r.id)?.kind === "box" ? r.handle % 2 ? "nesw-resize" : "nwse-resize" : "grab" : r.on === "remove" ? "pointer" : "move";
}
function re(e, t, n, r) {
	let i = e.marks.find(({ id: t }) => t === e.selected), a = i ? ne(i) : {
		x: (t.scrollLeft + t.clientWidth / 2) / n.offsetWidth,
		y: (t.scrollTop + t.clientHeight / 2) / n.offsetHeight
	};
	r(), t.scrollLeft = a.x * n.offsetWidth - t.clientWidth / 2, t.scrollTop = a.y * n.offsetHeight - t.clientHeight / 2;
}
function ie(e, n, r) {
	let i = (e, n, r) => {
		let i = Math.min(...r) - t, a = Math.max(...r) + t;
		return i < e || a - i > n ? i : Math.max(e, a - n);
	}, { offsetWidth: a, offsetHeight: o } = r;
	n.scrollLeft = i(n.scrollLeft, n.clientWidth, e.map(({ x: e }) => e * a)), n.scrollTop = i(n.scrollTop, n.clientHeight, e.map(({ y: e }) => e * o));
}
//#endregion
//#region src/capture/picture.ts
var A = 2560, j = 5242880, ae = 5e3, oe = 250, M = 300, N = .85, P = .75, F = "#e5484d", I = {
	video: { displaySurface: "browser" },
	audio: !1,
	preferCurrentTab: !0,
	selfBrowserSurface: "include"
};
function L() {
	try {
		if (typeof CaptureController != "function" || !("setFocusBehavior" in CaptureController.prototype)) return I;
		let e = new CaptureController();
		return e.setFocusBehavior("no-focus-change"), {
			...I,
			controller: e
		};
	} catch {
		return I;
	}
}
function R() {
	let { featurePolicy: e } = document;
	return typeof navigator.mediaDevices?.getDisplayMedia == "function" && e?.allowsFeature("display-capture") !== !1;
}
async function z(e) {
	let t, n = document.createElement("video"), r = () => {
		t?.getTracks().forEach((e) => e.stop()), n.srcObject = null;
	};
	e?.addEventListener("abort", r);
	try {
		let r = L();
		return t = await navigator.mediaDevices.getDisplayMedia(r), e?.aborted || (n.muted = !0, n.playsInline = !0, n.srcObject = t, await B(n, r.controller ? t.getVideoTracks()[0] : void 0, e), await new Promise((e) => setTimeout(e, M)), t.getVideoTracks()[0]?.readyState !== "live") ? null : q(n, n.videoWidth, n.videoHeight);
	} catch {
		return null;
	} finally {
		e?.removeEventListener("abort", r), r();
	}
}
function B(e, t, n) {
	let r, i = V(), a = 30, o = oe, s = () => {
		t?.applyConstraints({ frameRate: a = 59 - a }).catch(() => void 0), c = setTimeout(s, o *= 2);
	}, c = setTimeout(s, o);
	return new Promise((t, i) => {
		r = setTimeout(() => i(/* @__PURE__ */ Error("No frame came")), ae), n?.addEventListener("abort", () => i(n.reason), { once: !0 }), typeof e.requestVideoFrameCallback == "function" ? e.requestVideoFrameCallback(() => t()) : e.addEventListener("loadeddata", () => t(), { once: !0 }), e.play().catch(i);
	}).finally(() => {
		clearTimeout(r), clearTimeout(c), i();
	});
}
function V() {
	let e = document.createElement("div");
	e.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;z-index:2147483647;pointer-events:none", document.body.append(e);
	let t, n = !1, r = () => {
		n = !n, e.style.backgroundColor = `rgba(0, 0, 0, ${n ? .01 : .02})`, t = requestAnimationFrame(r);
	};
	return r(), () => {
		cancelAnimationFrame(t), e.remove();
	};
}
async function H(e) {
	return U(e, "#fff");
}
async function U(e, t) {
	let n;
	try {
		return n = await W(e), q(n, n.width, n.height, t);
	} catch {
		return null;
	} finally {
		n?.close();
	}
}
async function W(e) {
	try {
		return await createImageBitmap(e, { imageOrientation: "from-image" });
	} catch (t) {
		if (t instanceof TypeError) return createImageBitmap(e);
		throw t;
	}
}
var G = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp"
}, K = (e) => Object.hasOwn(G, e);
async function se(e) {
	let t = K(e.type) ? e.type : "image/png", n = await U(e, t === "image/jpeg" ? "#fff" : null);
	if (!n) return null;
	try {
		let e = await $(n, t);
		return e.size > 5242880 && (e = await X(q(n, n.width, n.height), [], "image/jpeg")), K(e.type) ? {
			blob: e,
			extension: G[e.type]
		} : null;
	} catch {
		return null;
	}
}
function q(e, t, n, r = "#fff") {
	if (!t || !n) return null;
	let { canvas: i, context: a } = J(t, n, Math.min(1, A / Math.max(t, n)));
	return r && (a.fillStyle = r, a.fillRect(0, 0, i.width, i.height)), a.drawImage(e, 0, 0, i.width, i.height), i;
}
function J(e, t, n) {
	let r = document.createElement("canvas");
	r.width = Math.max(1, Math.round(e * n)), r.height = Math.max(1, Math.round(t * n));
	let i = r.getContext("2d");
	if (!i) throw Error("No 2D canvas");
	return i.imageSmoothingQuality = "high", {
		canvas: r,
		context: i
	};
}
function Y(e, t, n) {
	let r = Math.max(0, Math.floor(e.x * t)), i = Math.max(0, Math.floor(e.y * n)), a = Math.min(t, Math.ceil((e.x + e.w) * t)), o = Math.min(n, Math.ceil((e.y + e.h) * n));
	return {
		x: r,
		y: i,
		w: a - r,
		h: o - i
	};
}
async function ce(e, t) {
	return X(Z(e, t, 1), t, "image/png");
}
async function X(e, t, n) {
	let r = await $(e, n);
	if (r.size <= 5242880) return r;
	let i = n === "image/jpeg" ? r : await $(e, "image/jpeg");
	for (let n = P; i.size > j; n *= P) i = await $(Z(e, t, n), "image/jpeg");
	return i;
}
function Z(e, t, n) {
	let { canvas: r, context: i } = J(e.width, e.height, n), { width: a, height: o } = r;
	i.drawImage(e, 0, 0, a, o), i.fillStyle = "#000";
	for (let e of t) {
		if (e.kind !== "box") continue;
		let { x: t, y: n, w: r, h: s } = Y(e, a, o);
		i.fillRect(t, n, r, s);
	}
	for (let e of t) e.kind === "arrow" && ue(i, e, a, o);
	return r;
}
function Q(e, t, n) {
	let r = Math.max(2, Math.max(t, n) / 200), i = r * 10 / 3, a = {
		x: e.x2 * t,
		y: e.y2 * n
	}, o = {
		x: e.x * t,
		y: e.y * n
	}, s = Math.atan2(a.y - o.y, a.x - o.x), c = (e) => ({
		x: a.x - i * Math.cos(s + e),
		y: a.y - i * Math.sin(s + e)
	});
	return {
		line: r,
		tail: o,
		tip: a,
		barbs: [c(.5), c(-.5)]
	};
}
function le(e, t, n) {
	let { line: r, tail: i, tip: a, barbs: o } = Q(e, t, n);
	return {
		line: r,
		d: `M${i.x} ${i.y}L${a.x} ${a.y}M${o[0].x} ${o[0].y}L${a.x} ${a.y}L${o[1].x} ${o[1].y}`
	};
}
function ue(e, t, n, r) {
	let { line: i, tail: a, tip: o, barbs: s } = Q(t, n, r);
	e.strokeStyle = F, e.lineWidth = i, e.lineCap = "round", e.lineJoin = "round", e.beginPath(), e.moveTo(a.x, a.y), e.lineTo(o.x, o.y), e.moveTo(s[0].x, s[0].y), e.lineTo(o.x, o.y), e.lineTo(s[1].x, s[1].y), e.stroke();
}
function $(e, t) {
	return new Promise((n, r) => {
		e.toBlob((e) => e ? n(e) : r(/* @__PURE__ */ Error("The picture could not be encoded")), t, t === "image/png" ? void 0 : N);
	});
}
//#endregion
export { F as ARROW_COLOUR, j as MAX_BYTES, A as MAX_SIDE, e as ZOOMS, le as arrowPath, R as canCapture, z as captureTab, k as cursorAt, m as dragHandle, v as drawn, ee as edit, ce as flatten, f as handles, d as hitTest, h as moveBy, b as nextId, Y as pixelBox, w as placed, T as press, D as pressKey, H as readPicture, se as redraw, E as released, p as removeButton, g as resizeBy, ie as reveal, _ as settled, x as stacked, y as tooSmall, O as undone, re as zoomAbout };
