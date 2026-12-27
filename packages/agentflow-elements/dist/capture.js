//#region src/capture/marks.ts
var e = {
	mouse: 9,
	touch: 20
}, t = {
	mouse: 10,
	touch: 16
}, n = 8, r = 6, i = .01, a = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), o = (e, t, n) => Math.hypot((e.x - t.x) * n.width, (e.y - t.y) * n.height);
function s(e, t) {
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
function c(n, r, i, a) {
	let s = a ? "touch" : "mouse", c = n.marks.find((e) => e.id === n.selected);
	if (c) {
		if (o(r, d(c, i), i) <= t[s]) return {
			on: "remove",
			id: c.id
		};
		let n = u(c).map((e) => o(r, e, i)), a = Math.min(...n);
		if (a <= e[s]) return {
			on: "handle",
			id: c.id,
			handle: n.indexOf(a)
		};
	}
	let f = [...n.marks].reverse().find((e) => l(e, r, i));
	return f ? {
		on: "body",
		id: f.id
	} : { on: "nothing" };
}
function l(e, t, r) {
	if (e.kind === "box") return t.x >= e.x && t.x <= e.x + e.w && t.y >= e.y && t.y <= e.y + e.h;
	let i = (e.x2 - e.x) * r.width, o = (e.y2 - e.y) * r.height, s = (t.x - e.x) * r.width, c = (t.y - e.y) * r.height, l = a((i * s + o * c) / (i * i + o * o || 1));
	return Math.hypot(s - l * i, c - l * o) <= n;
}
function u(e) {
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
function d(e, t) {
	let { x: n, y: r } = u(e)[1], i = 22 / t.width;
	return {
		x: n + i > .99 ? n - i : n + i,
		y: a(r - 12 / t.height, 10 / t.height)
	};
}
function f(e, t, n) {
	if (e.kind === "box") return g("box", e.id, u(e)[(t + 2) % 4], n);
	let r = a(n.x), i = a(n.y);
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
function p(e, t, n) {
	if (e.kind === "box") return {
		...e,
		x: a(e.x + t, 0, 1 - e.w),
		y: a(e.y + n, 0, 1 - e.h)
	};
	let r = a(t, -Math.min(e.x, e.x2), 1 - Math.max(e.x, e.x2)), i = a(n, -Math.min(e.y, e.y2), 1 - Math.max(e.y, e.y2));
	return {
		...e,
		x: e.x + r,
		y: e.y + i,
		x2: e.x2 + r,
		y2: e.y2 + i
	};
}
function m(e, t, n) {
	return e.kind === "arrow" ? {
		...e,
		x2: a(e.x2 + t),
		y2: a(e.y2 + n)
	} : {
		...e,
		w: a(e.w + t, Math.min(e.w, i), 1 - e.x),
		h: a(e.h + n, Math.min(e.h, i), 1 - e.y)
	};
}
function h(e, t) {
	if (e.kind === "arrow") return e;
	let n = Math.max(e.w, r / t.width), i = Math.max(e.h, r / t.height);
	return p({
		...e,
		w: n,
		h: i
	}, 0, 0);
}
function g(e, t, n, r) {
	let i = {
		x: a(n.x),
		y: a(n.y)
	}, o = {
		x: a(r.x),
		y: a(r.y)
	};
	return e === "arrow" ? {
		id: t,
		kind: e,
		x: i.x,
		y: i.y,
		x2: o.x,
		y2: o.y
	} : {
		id: t,
		kind: e,
		x: Math.min(i.x, o.x),
		y: Math.min(i.y, o.y),
		w: Math.abs(o.x - i.x),
		h: Math.abs(o.y - i.y)
	};
}
function _(e, t) {
	return e.kind === "box" ? Math.min(e.w * t.width, e.h * t.height) < 4.999999 : o(e, {
		x: e.x2,
		y: e.y2
	}, t) < 7.999999;
}
//#endregion
//#region src/capture/picture.ts
var v = 2560, y = 5242880, b = 5e3, x = 300, S = .85, C = .75, w = "#e5484d", T = {
	video: { displaySurface: "browser" },
	audio: !1,
	preferCurrentTab: !0,
	selfBrowserSurface: "include"
};
function E() {
	return typeof navigator.mediaDevices?.getDisplayMedia == "function";
}
async function D() {
	let e;
	try {
		e = await navigator.mediaDevices.getDisplayMedia(T);
		let t = document.createElement("video");
		return t.muted = !0, t.playsInline = !0, t.srcObject = e, await O(t), await new Promise((e) => setTimeout(e, x)), e.getVideoTracks()[0]?.readyState === "live" ? I(t, t.videoWidth, t.videoHeight) : null;
	} catch {
		return null;
	} finally {
		e?.getTracks().forEach((e) => e.stop());
	}
}
function O(e) {
	let t, n = k();
	return new Promise((n, r) => {
		t = setTimeout(() => r(/* @__PURE__ */ Error("No frame came")), b), typeof e.requestVideoFrameCallback == "function" ? e.requestVideoFrameCallback(() => n()) : e.addEventListener("loadeddata", () => n(), { once: !0 }), e.play().catch(r);
	}).finally(() => {
		clearTimeout(t), n();
	});
}
function k() {
	let e = document.createElement("div");
	e.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;z-index:2147483647;pointer-events:none", document.body.append(e);
	let t, n = !1, r = () => {
		n = !n, e.style.backgroundColor = `rgba(0, 0, 0, ${n ? .01 : .02})`, t = requestAnimationFrame(r);
	};
	return r(), () => {
		cancelAnimationFrame(t), e.remove();
	};
}
async function A(e) {
	return j(e, "#fff");
}
async function j(e, t) {
	let n;
	try {
		return n = await M(e), I(n, n.width, n.height, t);
	} catch {
		return null;
	} finally {
		n?.close();
	}
}
async function M(e) {
	try {
		return await createImageBitmap(e, { imageOrientation: "from-image" });
	} catch (t) {
		if (t instanceof TypeError) return createImageBitmap(e);
		throw t;
	}
}
var N = {
	"image/png": "png",
	"image/jpeg": "jpg",
	"image/webp": "webp"
}, P = (e) => Object.hasOwn(N, e);
async function F(e) {
	let t = P(e.type) ? e.type : "image/png", n = await j(e, t === "image/jpeg" ? "#fff" : null);
	if (!n) return null;
	try {
		let e = await W(n, t);
		return e.size > 5242880 && (e = await B(I(n, n.width, n.height), [], "image/jpeg")), P(e.type) ? {
			blob: e,
			extension: N[e.type]
		} : null;
	} catch {
		return null;
	}
}
function I(e, t, n, r = "#fff") {
	if (!t || !n) return null;
	let { canvas: i, context: a } = L(t, n, Math.min(1, v / Math.max(t, n)));
	return r && (a.fillStyle = r, a.fillRect(0, 0, i.width, i.height)), a.drawImage(e, 0, 0, i.width, i.height), i;
}
function L(e, t, n) {
	let r = document.createElement("canvas");
	r.width = Math.max(1, Math.round(e * n)), r.height = Math.max(1, Math.round(t * n));
	let i = r.getContext("2d");
	if (!i) throw Error("No 2D canvas");
	return i.imageSmoothingQuality = "high", {
		canvas: r,
		context: i
	};
}
function R(e, t, n) {
	let r = Math.max(0, Math.floor(e.x * t)), i = Math.max(0, Math.floor(e.y * n)), a = Math.min(t, Math.ceil((e.x + e.w) * t)), o = Math.min(n, Math.ceil((e.y + e.h) * n));
	return {
		x: r,
		y: i,
		w: a - r,
		h: o - i
	};
}
async function z(e, t) {
	return B(V(e, t, 1), t, "image/png");
}
async function B(e, t, n) {
	let r = await W(e, n);
	if (r.size <= 5242880) return r;
	let i = n === "image/jpeg" ? r : await W(e, "image/jpeg");
	for (let n = C; i.size > y; n *= C) i = await W(V(e, t, n), "image/jpeg");
	return i;
}
function V(e, t, n) {
	let { canvas: r, context: i } = L(e.width, e.height, n), { width: a, height: o } = r;
	i.drawImage(e, 0, 0, a, o), i.fillStyle = "#000";
	for (let e of t) {
		if (e.kind !== "box") continue;
		let { x: t, y: n, w: r, h: s } = R(e, a, o);
		i.fillRect(t, n, r, s);
	}
	for (let e of t) e.kind === "arrow" && U(i, e, a, o);
	return r;
}
function H(e, t, n) {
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
function U(e, t, n, r) {
	let { line: i, tail: a, tip: o, barbs: s } = H(t, n, r);
	e.strokeStyle = w, e.lineWidth = i, e.lineCap = "round", e.lineJoin = "round", e.beginPath(), e.moveTo(a.x, a.y), e.lineTo(o.x, o.y), e.moveTo(s[0].x, s[0].y), e.lineTo(o.x, o.y), e.lineTo(s[1].x, s[1].y), e.stroke();
}
function W(e, t) {
	return new Promise((n, r) => {
		e.toBlob((e) => e ? n(e) : r(/* @__PURE__ */ Error("The picture could not be encoded")), t, t === "image/png" ? void 0 : S);
	});
}
//#endregion
export { w as ARROW_COLOUR, y as MAX_BYTES, v as MAX_SIDE, H as arrowShape, E as canCapture, D as captureTab, f as dragHandle, g as drawn, s as edit, z as flatten, u as handles, c as hitTest, p as moveBy, R as pixelBox, A as readPicture, F as redraw, d as removeButton, m as resizeBy, h as settled, _ as tooSmall };
