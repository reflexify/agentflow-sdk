// src/kit/mention-token.ts
var e = [
	"record",
	"dashboard",
	"entity",
	"user"
], t = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, n = (e, t) => `@[${function(e) {
	let t = "";
	for (let n of e) t += n === "\\" || n === "[" || n === "]" ? `\\${n}` : n === "\n" || n === "\r" ? " " : n;
	return t;
}(t)}](mention:${e})`;
function r(n) {
	if (!n.startsWith("@[")) return null;
	let r = function(e) {
		let t = "";
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (r === "\\") {
				if ((n += 1) >= e.length) return null;
				let r = e[n];
				if (r === "\n" || r === "\r") return null;
				t += r;
			} else if (r === "]") return {
				label: t,
				end: n + 1
			};
			else if (r === "[" || r === "\n" || r === "\r") return null;
			else t += r;
		}
		return null;
	}(n.slice(2));
	if (!r) return null;
	let i = 2 + r.end;
	if (!n.startsWith("(mention:", i)) return null;
	let a = i + 9, o = n.indexOf(")", a);
	if (o < 0) return null;
	let s = function(n) {
		let [r = "", ...i] = n.split("/");
		return !e.includes(r) || i.length !== (r === "record" ? 2 : 1) || !i.every((e) => t.test(e)) ? null : [r, ...i.map((e) => e.toLowerCase())].join("/");
	}(n.slice(a, o));
	return s ? {
		raw: n.slice(0, o + 1),
		ref: s,
		label: r.label
	} : null;
}
export { n, r as t };
