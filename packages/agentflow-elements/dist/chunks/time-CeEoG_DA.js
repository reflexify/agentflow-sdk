import { r } from "./text-nqJFThPf.js";
// src/kit/time.ts
var t = [
	["year", 31536e3],
	["month", 2592e3],
	["week", 604800],
	["day", 86400],
	["hour", 3600],
	["minute", 60]
];
function n(n) {
	let e = new Intl.RelativeTimeFormat(r(n) ? "vi" : "en", { numeric: "auto" }), i = new Intl.DateTimeFormat(r(n) ? "vi-VN" : "en-GB", {
		dateStyle: "medium",
		timeStyle: "short"
	});
	return {
		since(r, n) {
			let i = new Date(r).getTime();
			if (Number.isNaN(i)) return r;
			let a = Math.min(0, (i - n) / 1e3);
			for (let [r, n] of t) if (Math.abs(a) >= n) return e.format(Math.trunc(a / n), r);
			return e.format(Math.trunc(a), "second");
		},
		moment(r) {
			let t = new Date(r);
			return Number.isNaN(t.getTime()) ? void 0 : i.format(t);
		}
	};
}
export { n as t };
