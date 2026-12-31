// src/kit/environment.ts
function e(e, t, n, r = {}) {
	return e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !1,
		cancelable: r.cancelable ?? !1
	}));
}
function t(e, t, n) {
	if (!e || !e.isConnected) return;
	n.dataset.raised = String(t);
	let r;
	try {
		r = e.matches(":popover-open");
	} catch {
		r = e.dataset.shown === "true";
	}
	t && !r ? (e.showPopover?.(), e.toggleAttribute("data-placing", !0), requestAnimationFrame(() => e.removeAttribute("data-placing"))) : !t && r && e.hidePopover?.();
}
function n() {
	let e = document.activeElement;
	for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
	return e instanceof HTMLElement ? e : null;
}
function r(e, t) {
	for (let n = t; n;) {
		if (n === e) return !0;
		let t = n.getRootNode();
		n = n.parentNode ?? (t instanceof ShadowRoot ? t.host : null);
	}
	return !1;
}
function i(e, t) {
	t.focus = (i) => {
		let a = n(), o = !!a && !r(e, a) && !r(a, e);
		i?.preventScroll && o || HTMLElement.prototype.focus.call(t, i);
	};
}
var a = [];
function o(e) {
	for (let t = a.length - 1; t >= 0; t--) {
		if (a[t].isConnected) return a[t] === e;
		a.splice(t, 1);
	}
	return !1;
}
function s(e) {
	let t = null;
	return (i, o) => {
		if (i) {
			if (o && !i.open) t = n(), i.showModal(), a.push(e);
			else if (!o && i.open) {
				i.close();
				let o = a.lastIndexOf(e);
				o >= 0 && a.splice(o, 1);
				let s = t;
				t = null;
				let c = n();
				s?.isConnected && (!c || c === document.body || r(e, c)) && s.focus({ preventScroll: !0 });
			}
		}
	};
}
function c(e, t) {
	for (let n = t; n;) {
		if (n === e) return !0;
		n = n instanceof Element && n.assignedSlot || n.parentNode || (n instanceof ShadowRoot ? n.host : null);
	}
	return !1;
}
function l(e) {
	for (let t = e; t; t = t.parentNode ?? (t instanceof ShadowRoot ? t.host : null)) {
		if (!(t instanceof Element) || !t.hasAttribute("dir")) continue;
		let e = t.getAttribute("dir").toLowerCase();
		if (e === "rtl" || e === "ltr") return e;
		break;
	}
	return getComputedStyle(e).direction === "rtl" ? "rtl" : "ltr";
}
export { i as a, t as c, e as i, r as l, l as n, o, c as r, s, n as t };
