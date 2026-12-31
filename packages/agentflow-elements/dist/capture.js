// src/capture/marks.ts
var e = [
	1,
	1.5,
	2,
	3,
	4
], o = {
	ArrowLeft: [-.01, 0],
	ArrowRight: [.01, 0],
	ArrowUp: [0, -.01],
	ArrowDown: [0, .01]
}, b = {
	mouse: 9,
	touch: 20
}, x = {
	mouse: 10,
	touch: 16
}, i = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), a = (e, t, n) => Math.hypot((e.x - t.x) * n.width, (e.y - t.y) * n.height);
function t(e, t) {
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
function s(e, t, n, r) {
	let o = r ? "touch" : "mouse", s = e.marks.find((t) => t.id === e.selected);
	if (s) {
		if (a(t, l(s, n), n) <= x[o]) return {
			on: "remove",
			id: s.id
		};
		let e = c(s).map((e) => a(t, e, n)), r = Math.min(...e);
		if (r <= b[o]) return {
			on: "handle",
			id: s.id,
			handle: e.indexOf(r)
		};
	}
	let u = [...e.marks].reverse().find((e) => function(e, t, n) {
		if (e.kind === "box") return t.x >= e.x && t.x <= e.x + e.w && t.y >= e.y && t.y <= e.y + e.h;
		let r = (e.x2 - e.x) * n.width, a = (e.y2 - e.y) * n.height, o = (t.x - e.x) * n.width, s = (t.y - e.y) * n.height, c = i((r * o + a * s) / (r * r + a * a || 1));
		return Math.hypot(o - c * r, s - c * a) <= 8;
	}(e, t, n));
	return u ? {
		on: "body",
		id: u.id
	} : { on: "nothing" };
}
function c(e) {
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
function l(e, t) {
	let { x: n, y: r } = c(e)[1], a = 22 / t.width;
	return {
		x: n + a > .99 ? n - a : n + a,
		y: i(r - 12 / t.height, 10 / t.height)
	};
}
function u(e, t, n) {
	if (e.kind === "box") return m("box", e.id, c(e)[(t + 2) % 4], n);
	let r = i(n.x), a = i(n.y);
	return t === 0 ? {
		...e,
		x: r,
		y: a
	} : {
		...e,
		x2: r,
		y2: a
	};
}
function d(e, t, n) {
	if (e.kind === "box") return {
		...e,
		x: i(e.x + t, 0, 1 - e.w),
		y: i(e.y + n, 0, 1 - e.h)
	};
	let r = i(t, -Math.min(e.x, e.x2), 1 - Math.max(e.x, e.x2)), a = i(n, -Math.min(e.y, e.y2), 1 - Math.max(e.y, e.y2));
	return {
		...e,
		x: e.x + r,
		y: e.y + a,
		x2: e.x2 + r,
		y2: e.y2 + a
	};
}
function f(e, t, n) {
	return e.kind === "arrow" ? {
		...e,
		x2: i(e.x2 + t),
		y2: i(e.y2 + n)
	} : {
		...e,
		w: i(e.w + t, Math.min(e.w, .01), 1 - e.x),
		h: i(e.h + n, Math.min(e.h, .01), 1 - e.y)
	};
}
function p(e, t) {
	if (e.kind === "arrow") return e;
	let n = Math.max(e.w, 6 / t.width), r = Math.max(e.h, 6 / t.height);
	return d({
		...e,
		w: n,
		h: r
	}, 0, 0);
}
function m(e, t, n, r) {
	let a = {
		x: i(n.x),
		y: i(n.y)
	}, o = {
		x: i(r.x),
		y: i(r.y)
	};
	return e === "arrow" ? {
		id: t,
		kind: e,
		x: a.x,
		y: a.y,
		x2: o.x,
		y2: o.y
	} : {
		id: t,
		kind: e,
		x: Math.min(a.x, o.x),
		y: Math.min(a.y, o.y),
		w: Math.abs(o.x - a.x),
		h: Math.abs(o.y - a.y)
	};
}
function h(e, t) {
	return e.kind === "box" ? Math.min(e.w * t.width, e.h * t.height) < 4.999999 : a(e, {
		x: e.x2,
		y: e.y2
	}, t) < 7.999999;
}
var g = ({ marks: e, past: t }) => 1 + Math.max(0, ...[...t, e].flat().map((e) => e.id)), _ = (e) => [...e.filter(({ kind: e }) => e === "box"), ...e.filter(({ kind: e }) => e === "arrow")], v = (e) => c(e)[e.kind === "box" ? 2 : 1], y = (e, t) => JSON.stringify(e) === JSON.stringify(t), n = (e, t) => e === "box" ? {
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
function r(e, t, n, r, i) {
	let a = s({
		...e,
		marks: _(e.marks)
	}, n, r, i);
	if (a.on === "remove") return { remove: a.id };
	let o = a.on === "nothing" ? void 0 : e.marks.find(({ id: e }) => e === a.id);
	if (!o) {
		let r = g(e);
		return {
			start: null,
			moves: (e) => m(t, r, n, e),
			resizes: !0,
			mark: null
		};
	}
	return a.on === "handle" ? {
		start: o,
		moves: (e) => u(o, a.handle, e),
		resizes: !0,
		mark: null
	} : {
		start: o,
		moves: (e) => d(o, e.x - n.x, e.y - n.y),
		resizes: !1,
		mark: null
	};
}
function S({ start: e, mark: t, resizes: n }, r) {
	if (!e) return [!t || h(t, r) ? {
		type: "select",
		id: null
	} : {
		type: "add",
		mark: p(t, r)
	}];
	let i = t && n ? p(t, r) : t, a = {
		type: "select",
		id: e.id
	};
	return i && !y(e, i) ? [a, {
		type: "replace",
		mark: i
	}] : [a];
}
function C(e, t, n) {
	let r = e.marks.findIndex((t) => t.id === e.selected);
	if (t === "Tab") {
		let t = e.marks[r + (n ? -1 : 1)];
		return t ? {
			change: {
				type: "select",
				id: t.id
			},
			show: [c(t)]
		} : null;
	}
	let i = e.marks[r];
	if (!i) return null;
	if (t === "Delete" || t === "Backspace") return {
		change: {
			type: "remove",
			id: i.id
		},
		show: [c(i)]
	};
	let a = o[t];
	if (!a) return null;
	let s = (n ? f : d)(i, ...a);
	return {
		change: y(i, s) ? null : {
			type: "replace",
			mark: s
		},
		show: n ? [c(s), [v(s)]] : [c(s)]
	};
}
function ee({ marks: e, past: t }) {
	let n = t.at(-1) ?? e, r = (e, t) => e.find((e) => !t.some((t) => y(e, t)));
	return r(n, e) ?? r(e, n);
}
function w(e, t, n) {
	let r = s({
		...e,
		marks: _(e.marks)
	}, t, n, !1);
	return r.on === "nothing" ? "" : r.on === "handle" ? e.marks.find(({ id: e }) => e === r.id)?.kind === "box" ? r.handle % 2 ? "nesw-resize" : "nwse-resize" : "grab" : r.on === "remove" ? "pointer" : "move";
}
function T(e, t, n, r) {
	let i = e.marks.find(({ id: t }) => t === e.selected), a = i ? function(e) {
		let [t, n] = [c(e)[0], v(e)];
		return {
			x: (t.x + n.x) / 2,
			y: (t.y + n.y) / 2
		};
	}(i) : {
		x: (t.scrollLeft + t.clientWidth / 2) / n.offsetWidth,
		y: (t.scrollTop + t.clientHeight / 2) / n.offsetHeight
	};
	r(), t.scrollLeft = a.x * n.offsetWidth - t.clientWidth / 2, t.scrollTop = a.y * n.offsetHeight - t.clientHeight / 2;
}
function E(e, t, n) {
	let r = (e, t, n) => {
		let r = Math.min(...n) - 36, i = Math.max(...n) + 36;
		return r < e || i - r > t ? r : Math.max(e, i - t);
	}, { offsetWidth: i, offsetHeight: a } = n;
	t.scrollLeft = r(t.scrollLeft, t.clientWidth, e.map(({ x: e }) => e * i)), t.scrollTop = r(t.scrollTop, t.clientHeight, e.map(({ y: e }) => e * a));
}
// src/capture/picture.ts
var D = 2560, O = 5242880, k = 5e3, A = 250, j = 300, M = .85, N = .75, P = "#e5484d", F = {
	video: { displaySurface: "browser" },
	audio: !1,
	preferCurrentTab: !0,
	selfBrowserSurface: "include"
};
function I() {
	try {
		if (typeof CaptureController != "function" || !("setFocusBehavior" in CaptureController.prototype)) return F;
		let e = new CaptureController();
		return e.setFocusBehavior("no-focus-change"), {
			...F,
			controller: e
		};
	} catch {
		return F;
	}
}
function L() {
	let { featurePolicy: e } = document;
	return typeof navigator.mediaDevices?.getDisplayMedia == "function" && e?.allowsFeature("display-capture") !== !1;
}
async function R(e) {
	let t, n = document.createElement("video"), r = () => {
		t?.getTracks().forEach((e) => e.stop()), n.srcObject = null;
	};
	e?.addEventListener("abort", r);
	try {
		let r = I();
		return t = await navigator.mediaDevices.getDisplayMedia(r), e?.aborted || (n.muted = !0, n.playsInline = !0, n.srcObject = t, await z(n, r.controller ? t.getVideoTracks()[0] : void 0, e), await new Promise((e) => setTimeout(e, j)), t.getVideoTracks()[0]?.readyState !== "live") ? null : K(n, n.videoWidth, n.videoHeight);
	} catch {
		return null;
	} finally {
		e?.removeEventListener("abort", r), r();
	}
}
function z(e, t, n) {
	let r, i = function() {
		let e = document.createElement("div");
		e.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;z-index:2147483647;pointer-events:none", document.body.append(e);
		let t, n = !1, r = () => {
			n = !n, e.style.backgroundColor = `rgba(0, 0, 0, ${n ? .01 : .02})`, t = requestAnimationFrame(r);
		};
		return r(), () => {
			cancelAnimationFrame(t), e.remove();
		};
	}(), a = 30, o = A, s = () => {
		t?.applyConstraints({ frameRate: a = 59 - a }).catch(() => void 0), c = setTimeout(s, o *= 2);
	}, c = setTimeout(s, o);
	return new Promise((t, i) => {
		r = setTimeout(() => i(/* @__PURE__ */ Error("No frame came")), k), n?.addEventListener("abort", () => i(n.reason), { once: !0 }), typeof e.requestVideoFrameCallback == "function" ? e.requestVideoFrameCallback(() => t()) : e.addEventListener("loadeddata", () => t(), { once: !0 }), e.play().catch(i);
	}).finally(() => {
		clearTimeout(r), clearTimeout(c), i();
	});
}
async function B(e) {
	return V(e, "#fff");
}
async function V(e, t) {
	let n;
	try {
		return n = await H(e), K(n, n.width, n.height, t);
	} catch {
		return null;
	} finally {
		n?.close();
	}
}
async function H(e) {
	try {
		return await createImageBitmap(e, { imageOrientation: "from-image" });
	} catch (t) {
		if (t instanceof TypeError) return createImageBitmap(e);
		throw t;
	}
}
var U = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp"
}, W = (e) => Object.hasOwn(U, e);
async function G(e) {
	let t = W(e.type) ? e.type : "image/png", n = await V(e, t === "image/jpeg" ? "#fff" : null);
	if (!n) return null;
	try {
		let e = await $(n, t);
		return e.size > 5242880 && (e = await X(K(n, n.width, n.height), [], "image/jpeg")), W(e.type) ? {
			blob: e,
			extension: U[e.type]
		} : null;
	} catch {
		return null;
	}
}
function K(e, t, n, r = "#fff") {
	if (!t || !n) return null;
	let { canvas: i, context: a } = q(t, n, Math.min(1, D / Math.max(t, n)));
	return r && (a.fillStyle = r, a.fillRect(0, 0, i.width, i.height)), a.drawImage(e, 0, 0, i.width, i.height), i;
}
function q(e, t, n) {
	let r = document.createElement("canvas");
	r.width = Math.max(1, Math.round(e * n)), r.height = Math.max(1, Math.round(t * n));
	let i = r.getContext("2d");
	if (!i) throw Error("No 2D canvas");
	return i.imageSmoothingQuality = "high", {
		canvas: r,
		context: i
	};
}
function J(e, t, n) {
	let r = Math.max(0, Math.floor(e.x * t)), i = Math.max(0, Math.floor(e.y * n)), a = Math.min(t, Math.ceil((e.x + e.w) * t)), o = Math.min(n, Math.ceil((e.y + e.h) * n));
	return {
		x: r,
		y: i,
		w: a - r,
		h: o - i
	};
}
async function Y(e, t) {
	return X(Z(e, t, 1), t, "image/png");
}
async function X(e, t, n) {
	let r = await $(e, n);
	if (r.size <= 5242880) return r;
	let i = n === "image/jpeg" ? r : await $(e, "image/jpeg");
	for (let n = N; i.size > O; n *= N) i = await $(Z(e, t, n), "image/jpeg");
	return i;
}
function Z(e, t, n) {
	let { canvas: r, context: i } = q(e.width, e.height, n), { width: a, height: o } = r;
	i.drawImage(e, 0, 0, a, o), i.fillStyle = "#000";
	for (let e of t) {
		if (e.kind !== "box") continue;
		let { x: t, y: n, w: r, h: s } = J(e, a, o);
		i.fillRect(t, n, r, s);
	}
	for (let e of t) e.kind === "arrow" && ne(i, e, a, o);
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
function te(e, t, n) {
	let { line: r, tail: i, tip: a, barbs: o } = Q(e, t, n);
	return {
		line: r,
		d: `M${i.x} ${i.y}L${a.x} ${a.y}M${o[0].x} ${o[0].y}L${a.x} ${a.y}L${o[1].x} ${o[1].y}`
	};
}
function ne(e, t, n, r) {
	let { line: i, tail: a, tip: o, barbs: s } = Q(t, n, r);
	e.strokeStyle = P, e.lineWidth = i, e.lineCap = "round", e.lineJoin = "round", e.beginPath(), e.moveTo(a.x, a.y), e.lineTo(o.x, o.y), e.moveTo(s[0].x, s[0].y), e.lineTo(o.x, o.y), e.lineTo(s[1].x, s[1].y), e.stroke();
}
function $(e, t) {
	return new Promise((n, r) => {
		e.toBlob((e) => e ? n(e) : r(/* @__PURE__ */ Error("The picture could not be encoded")), t, t === "image/png" ? void 0 : M);
	});
}
export { P as ARROW_COLOUR, O as MAX_BYTES, D as MAX_SIDE, e as ZOOMS, te as arrowPath, L as canCapture, R as captureTab, w as cursorAt, u as dragHandle, m as drawn, t as edit, Y as flatten, c as handles, s as hitTest, d as moveBy, g as nextId, J as pixelBox, n as placed, r as press, C as pressKey, B as readPicture, G as redraw, S as released, l as removeButton, f as resizeBy, E as reveal, p as settled, _ as stacked, h as tooSmall, ee as undone, T as zoomAbout };
