import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Ct as u, D, F as ee, H as i, I as a, M, Mt as s, Ot as c, Pt as l, Q as t, T, V, W, X, Y, Z, _, b as v, g as n, gt as b, ht as x, it as S, kt as C, mt as w, nt as r, ot as d, pt as E, rt as y, st as O, ut as k, wt as A, xt as j, yt as P } from "./version-DACXlq0M.js";
import { i as te, n as N, o, r as ne } from "./text-nqJFThPf.js";
import { i as F, l as re, t as ie } from "./environment-BuDlWuTc.js";
import { t as ae } from "./size-EMc0y87l.js";
import { t as oe } from "./time-CeEoG_DA.js";
// src/kit/CommentThread.svelte
var I = /* @__PURE__ */ e({ default: () => B }), se = (e) => {
	var t = R();
	X(e, t);
}, ce = (e, t = l) => {
	var n = z(), r = x(n, !0);
	k(() => Y(r, t())), X(e, n);
}, le = /* @__PURE__ */ new WeakMap(), L = "composer";
function ue(e, t) {
	let n = e.shadowRoot, r = null, i = () => n?.querySelector("[contenteditable=\"true\"]") ?? null, a = (e) => {
		let r = ie();
		if ((!r || r === document.body || re(t.owner, r)) && (e.focus(), t.end)) try {
			let t = n.getSelection?.() ?? document.getSelection();
			t?.selectAllChildren(e), t?.collapseToEnd();
		} catch {}
	}, M = i();
	return M ? a(M) : n && (r = new MutationObserver(() => {
		let e = i();
		e && (r?.disconnect(), a(e));
	})).observe(n, {
		childList: !0,
		subtree: !0
	}), { destroy: () => r?.disconnect() };
}
var R = t("<span class=\"af-spinner\" aria-hidden=\"true\"></span>"), z = t("<p part=\"error\" class=\"fault svelte-1hgxild\" role=\"alert\"> </p>"), de = t("<span class=\"hint svelte-1hgxild\"> </span>"), et = t("<af-file-upload></af-file-upload>", 2), tt = t("<span part=\"edited\" class=\"edited svelte-1hgxild\"> </span>"), nt = t("<div class=\"fields svelte-1hgxild\"><af-rich-editor></af-rich-editor> <!></div> <div class=\"bar svelte-1hgxild\"><!> <span class=\"buttons svelte-1hgxild\"><button type=\"button\" part=\"cancel\" class=\"af-button ghost sm\"> </button> <button type=\"button\" part=\"save\" class=\"af-button primary sm\"><!> </button></span></div>", 3), rt = t("<af-markdown></af-markdown>", 2), it = t("<span part=\"file\" class=\"af-file-chip\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48\"></path></svg> <button type=\"button\" class=\"af-file-chip-name\"> </button> <span class=\"size svelte-1hgxild\"> </span></span>"), at = t("<div class=\"files svelte-1hgxild\"></div>"), ot = t("<!> <!>", 1), st = t("<button type=\"button\" part=\"edit\" class=\"af-button ghost icon xs\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"></path><path d=\"m15 5 4 4\"></path></svg></button>"), ct = t("<button type=\"button\" part=\"delete\" class=\"af-button ghost icon xs\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h18\"></path><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"></path><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"></path></svg></button>"), lt = t("<div class=\"actions svelte-1hgxild\"><!> <!></div>"), ut = t("<li part=\"comment\" class=\"comment svelte-1hgxild\"><span class=\"af-avatar sm svelte-1hgxild\" aria-hidden=\"true\"> </span> <div class=\"main svelte-1hgxild\"><div class=\"head svelte-1hgxild\"><b part=\"author\" class=\"author svelte-1hgxild\"> </b> <time part=\"time\" class=\"when svelte-1hgxild\"> </time> <!></div> <!> <!></div> <!></li>"), dt = t("<div class=\"earlier svelte-1hgxild\"><button type=\"button\" part=\"earlier\" class=\"af-button ghost xs\"> </button></div>"), en = t("<ol class=\"list svelte-1hgxild\"></ol>"), tn = t("<p class=\"empty svelte-1hgxild\"> </p>"), nn = t("<p part=\"unnotified\" class=\"note svelte-1hgxild\"> </p>"), rn = t("<div part=\"closed\" class=\"closed svelte-1hgxild\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" class=\"svelte-1hgxild\"><rect width=\"18\" height=\"11\" x=\"3\" y=\"11\" rx=\"2\" ry=\"2\"></rect><path d=\"M7 11V7a5 5 0 0 1 10 0v4\"></path></svg> <div><b class=\"svelte-1hgxild\"> </b> <span> </span></div></div>"), an = t("<button type=\"button\" part=\"prompt\" class=\"prompt svelte-1hgxild\"> </button>"), on = t("<div class=\"fields svelte-1hgxild\"><af-rich-editor></af-rich-editor> <!></div> <div class=\"bar svelte-1hgxild\"><!> <button type=\"button\" part=\"send\" class=\"af-button primary sm\"><!> </button></div>", 3), sn = t("<div part=\"composer\" class=\"composer svelte-1hgxild\"><!> <!></div>"), cn = t("<af-confirm></af-confirm>", 2), ln = t("<!> <div class=\"af-kit thread svelte-1hgxild\"><!> <!> <div class=\"live svelte-1hgxild\" role=\"status\"><!></div> <!> <!> <!></div>", 1), un = {
	hash: "svelte-1hgxild",
	code: ":host {display:block;}.thread.svelte-1hgxild {display:flex;flex-direction:column;gap:12px;}.earlier.svelte-1hgxild {display:flex;}.list.svelte-1hgxild {display:flex;flex-direction:column;margin:0;padding:0;list-style:none;}.empty.svelte-1hgxild {margin:0;color:var(--k-muted);font-size:12.5px;}.comment.svelte-1hgxild {position:relative;display:flex;gap:12px;margin-inline:-8px;padding:8px;border-radius:8px;}.comment.svelte-1hgxild .af-avatar:where(.svelte-1hgxild) {margin-top:2px;}.main.svelte-1hgxild {flex:1 1 0%;min-width:0;}.head.svelte-1hgxild {display:flex;align-items:baseline;gap:8px;font-size:12px;line-height:1.5;}.author.svelte-1hgxild {min-width:0;overflow:hidden;font-weight:600;text-overflow:ellipsis;white-space:nowrap;}.when.svelte-1hgxild, .edited.svelte-1hgxild {flex:none;color:var(--k-muted);}.edited.svelte-1hgxild {font-style:italic;}.body.svelte-1hgxild {display:block;margin-top:2px;font-size:13px;line-height:1.6;overflow-wrap:anywhere;}.files.svelte-1hgxild {display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;}.files.svelte-1hgxild .size:where(.svelte-1hgxild) {flex:none;color:var(--k-muted);}.actions.svelte-1hgxild {position:absolute;top:4px;inset-inline-end:8px;display:flex;gap:2px;opacity:0;}.comment.svelte-1hgxild:focus-within .actions:where(.svelte-1hgxild) {opacity:1;}\n  @media (hover: hover) {.comment.svelte-1hgxild:hover .actions:where(.svelte-1hgxild) {opacity:1;} }\n  @media (hover: none) {.actions.svelte-1hgxild {opacity:1;} }.fields.svelte-1hgxild {display:flex;flex-direction:column;gap:8px;margin-top:6px;}.fields[inert].svelte-1hgxild {opacity:0.6;}af-rich-editor.svelte-1hgxild, af-file-upload.svelte-1hgxild, af-markdown.svelte-1hgxild {display:block;}.composer.svelte-1hgxild {display:flex;flex-direction:column;}.prompt.svelte-1hgxild {box-sizing:border-box;width:100%;min-height:36px;padding:0 12px;border:1px solid var(--k-line);border-radius:var(--k-radius);background:var(--k-surface);color:var(--k-muted);font:inherit;font-size:13px;text-align:start;cursor:text;}.prompt.svelte-1hgxild:focus-visible {outline:none;border-color:var(--k-focus-border);box-shadow:0 0 0 3px var(--k-focus-ring);}\n  @media (forced-colors: active) {.prompt.svelte-1hgxild:focus-visible {outline:2px solid;outline-offset:1px;} }.bar.svelte-1hgxild {display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:8px;}.hint.svelte-1hgxild {color:var(--k-muted);font-size:11px;}.buttons.svelte-1hgxild {display:flex;gap:8px;margin-inline-start:auto;}.fault.svelte-1hgxild {margin:6px 0 0;color:var(--k-danger);font-size:12.5px;}.live.svelte-1hgxild {display:contents;}.note.svelte-1hgxild {margin:0;color:var(--k-muted);font-size:11.5px;}.closed.svelte-1hgxild {display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border:1px solid var(--k-line);border-radius:12px;background:color-mix(in oklab, var(--k-muted-bg) 40%, transparent);color:var(--k-muted);font-size:12.5px;}.closed.svelte-1hgxild svg:where(.svelte-1hgxild) {flex:none;width:14px;height:14px;margin-top:3px;}.closed.svelte-1hgxild b:where(.svelte-1hgxild) {color:var(--k-fg);font-weight:500;}"
};
function B(e, t) {
	C(t, !0), a(e, un);
	let n = (e) => {
		var t = de(), n = x(t);
		k(() => Y(n, `${U() ? `${d(J).commentHintMention} · ` : ""}${d(J).commentHintSend ?? ""}`)), X(e, t);
	}, r = (e, t = l, n = l) => {
		var r = Z(), i = w(r), a = (e) => {
			var r = et();
			D(r, "multiple", !0), k(() => D(r, "items", n().files)), k(() => D(r, "label", d(J).commentAttach)), k(() => D(r, "locale", G() || void 0)), k(() => D(r, "strings", K() ?? void 0)), M(r, 1, "svelte-1hgxild"), S("files-add", r, (e) => function(e, t) {
				let n = t.detail?.files;
				if (typeof p() == "function" && Array.isArray(n)) for (let t of n) {
					let n = `upload-${++ti}`;
					ei(e, [...lr(e)?.files ?? [], {
						id: n,
						name: t.name,
						size: t.size,
						status: "uploading"
					}]), ni(e, n, t);
				}
			}(t(), e)), S("remove", r, (e) => function(e, t) {
				let n = t.detail?.id, r = lr(e);
				r && ei(e, r.files.filter((e) => e.id !== n));
			}(t(), e)), X(e, r);
		};
		W(i, (e) => {
			typeof p() == "function" && e(a);
		}), X(e, r);
	}, re = (e, t = l) => {
		let a = A(() => t().author?.name?.trim() || d(J).activityActorSomeone), c = A(() => d(g)[t().id]), u = A(() => t().files ?? []);
		var Z = ut(), _ = E(Z), v = x(_, !0), C = b(_, 2), O = E(C), j = E(O), te = x(j, !0), o = b(j, 2), ne = x(o, !0), F = b(o, 2), re = (e) => {
			var n = tt(), r = x(n);
			k((e) => {
				T(n, "title", e), Y(r, `· ${d(J).commentEdited ?? ""}`);
			}, [() => N(d(J).commentEditedAt, { when: d(er).moment(t().edited_at) ?? t().edited_at })]), X(e, n);
		};
		W(F, (e) => {
			t().edited_at && e(re);
		}), s(O);
		var ie = b(O, 2), ae = (e) => {
			var i = nt(), a = w(i), l = E(a);
			M(l, 1, "editor svelte-1hgxild"), k(() => D(l, "value", d(c).initial)), k(() => D(l, "mentionMap", t().mentions)), k(() => D(l, "mentions", U())), k(() => D(l, "label", d(J).commentEditLabel)), k(() => D(l, "locale", G() || void 0)), k(() => D(l, "strings", K() ?? void 0)), ee(l, (e, t) => ue?.(e, t), () => ({
				owner: q,
				end: !0
			}));
			var u = b(l, 2);
			r(u, () => t().id, () => d(c)), s(a);
			var V = b(a, 2), Z = E(V);
			n(Z);
			var _ = b(Z, 2), v = E(_), C = x(v, !0), O = b(v, 2), A = E(O), j = (e) => {
				se(e);
			};
			W(A, (e) => {
				f() && d($)?.id === t().id && e(j);
			});
			var te = b(A, 1, !0);
			s(O), s(_), s(V), k((e) => {
				a.inert = f() || void 0, T(v, "aria-disabled", f() ? "true" : void 0), Y(C, d(J).cancel), T(O, "aria-disabled", e), Y(te, d(J).commentSave);
			}, [() => f() || ur(d(c)) ? "true" : void 0]), y("change", l, (e) => ri(t().id, e)), S("keydown", l, (e) => ea(e, () => ci(t().id)), !0), y("click", v, () => function(e) {
				if (f()) return;
				let { [e]: t, ...n } = d(g);
				P(g, n), ai(`[data-comment-id="${CSS.escape(e)}"] [part~="edit"]`);
			}(t().id)), y("click", O, () => ci(t().id)), X(e, i);
		}, oe = (e) => {
			var n = ot(), r = w(n), a = (e) => {
				var n = rt();
				D(n, "part", "body"), M(n, 1, "body svelte-1hgxild"), k(() => D(n, "value", t().body)), k(() => D(n, "mentions", t().mentions)), k(() => D(n, "locale", G() || void 0)), k(() => D(n, "strings", K() ?? void 0)), X(e, n);
			}, c = A(() => t().body?.trim());
			W(r, (e) => {
				d(c) && e(a);
			});
			var l = b(r, 2), Z = (e) => {
				var n = at();
				V(n, 21, () => d(u), i, (e, n, r) => {
					var i = it(), a = b(E(i), 2), M = x(a, !0), c = b(a, 2), l = x(c, !0);
					s(i), k((e, t) => {
						T(a, "aria-label", e), Y(M, d(n).name), Y(l, t);
					}, [() => N(d(J).commentOpenFile, { name: d(n).name }), () => d(tr)(d(n).byte_size)]), y("click", a, () => di(t(), r)), X(e, i);
				}), s(n), X(e, n);
			};
			W(l, (e) => {
				d(u).length > 0 && e(Z);
			}), X(e, n);
		};
		W(ie, (e) => {
			d(c) ? e(ae) : e(oe, -1);
		});
		var I = b(ie, 2), le = (e) => {
			ce(e, H);
		};
		W(I, (e) => {
			d(ta)?.kind === "comment" && d(ta).id === t().id && e(le);
		}), s(C);
		var L = b(C, 2), R = (e) => {
			var n = lt(), r = E(n), i = (e) => {
				var n = st();
				k((e) => {
					T(n, "aria-label", e), T(n, "aria-disabled", f() ? "true" : void 0);
				}, [() => N(d(J).commentEditBy, { name: d(a) })]), y("click", n, () => function(e) {
					if (f() || d(g)[e.id]) return;
					let t = or(e.body ?? "", (e.files ?? []).map((e) => ({
						id: e.id,
						name: e.name,
						size: e.byte_size,
						status: "done"
					})));
					P(g, {
						...d(g),
						[e.id]: {
							...t,
							version: e.edited_at ?? e.created_at
						}
					});
				}(t())), X(e, n);
			};
			W(r, (e) => {
				t().can_edit && e(i);
			});
			var M = b(r, 2), c = (e) => {
				var n = ct();
				k((e) => {
					T(n, "aria-label", e), T(n, "aria-disabled", f() ? "true" : void 0);
				}, [() => N(d(J).commentDeleteBy, { name: d(a) })]), y("click", n, () => {
					f() || P(Q, t().id, !0);
				}), X(e, n);
			};
			W(M, (e) => {
				t().can_delete && e(c);
			}), s(n), X(e, n);
		};
		W(L, (e) => {
			!d(c) && (t().can_edit || t().can_delete) && e(R);
		}), s(Z), k((e, n, r, i) => {
			T(Z, "data-comment-id", t().id), T(_, "data-hue", e), Y(v, n), Y(te, d(a)), T(o, "datetime", t().created_at), T(o, "title", r), Y(ne, i);
		}, [
			() => function(e) {
				let t = 0;
				for (let n of e ?? "") t = t * 31 + n.charCodeAt(0) >>> 0;
				return t % 8;
			}(t().author?.id),
			() => t().author?.name?.trim() ? function(e) {
				let t = e.trim().split(/\s+/).filter(Boolean).map((e) => Array.from(e)[0].toUpperCase());
				return t.length === 0 ? "?" : t.length === 1 ? t[0] : t[0] + t[t.length - 1];
			}(t().author.name) : "?",
			() => d(er).moment(t().created_at),
			() => d(er).since(t().created_at, d(rr))
		]), X(e, Z);
	}, I = _(t, "comments", 7, null), R = _(t, "canComment", 7, !1), z = _(t, "closed", 7, !1), B = _(t, "hasEarlier", 7, !1), f = _(t, "busy", 7, !1), H = _(t, "error", 7, null), dn = _(t, "unnotified", 7, null), U = _(t, "mentions", 7, null), p = _(t, "upload", 7, null), G = _(t, "locale", 7, null), K = _(t, "strings", 7, null), q = t.$$host, J = A(() => te(G(), K() ?? void 0)), er = A(() => oe(G())), tr = A(() => ae(G())), nr = A(() => new Intl.ListFormat(ne(G()) ? "vi" : "en", {
		style: "long",
		type: "conjunction"
	})), h = A(() => {
		let e = /* @__PURE__ */ new Set();
		return (Array.isArray(I()) ? I() : []).filter((t) => t && typeof t == "object" && typeof t.id == "string" && !e.has(t.id) && !!e.add(t.id));
	}), rr = A(() => (d(h), Date.now())), ir = A(() => (Array.isArray(dn()) ? dn() : []).map((e) => e?.name?.trim() || d(J).activityActorSomeone)), ar = A(() => d(h).some((e) => e.can_delete)), or = (e = "", t = []) => ({
		initial: e,
		text: e,
		files: t
	}), sr = j(!1), m = j(or()), g = j({}), Q = j(null), $ = j(null), cr = j(null), lr = (e) => e === L ? d(m) : d(g)[e], ur = (e) => !!e?.files.some((e) => e.status === "uploading"), dr = (e) => e.files.filter((e) => e.status === "done").map((e) => e.id);
	function ei(e, t) {
		e === L ? P(m, {
			...d(m),
			files: t
		}) : d(g)[e] && P(g, {
			...d(g),
			[e]: {
				...d(g)[e],
				files: t
			}
		});
	}
	let ti = 0;
	async function ni(e, t, n) {
		let r = (n) => {
			let r = lr(e);
			r?.files.some((e) => e.id === t) && ei(e, r.files.map((e) => e.id === t ? n : e));
		};
		try {
			let e = await p()(n);
			if (!e || typeof e.id != "string" || !e.id) throw Error();
			r({
				id: e.id,
				name: n.name,
				size: n.size,
				status: "done"
			});
		} catch (e) {
			r({
				id: t,
				name: n.name,
				size: n.size,
				status: "failed",
				error: e instanceof Error && e.message ? e.message : null
			});
		}
	}
	function ri(e, t) {
		let n = t.detail?.value, r = lr(e);
		typeof n == "string" && r && (r.text = n, t.currentTarget.value = n);
	}
	function ii() {
		for (let e of q.shadowRoot?.querySelectorAll("af-rich-editor") ?? []) {
			let t = e.shadowRoot?.activeElement;
			t instanceof HTMLElement && t.blur();
		}
	}
	async function ai(e) {
		await O();
		let t = ie();
		t && t !== document.body || q.shadowRoot?.querySelector(e)?.focus();
	}
	function oi() {
		f() || P(sr, !0);
	}
	function si() {
		if (f()) return;
		ii();
		let e = d(m);
		if (ur(e)) return;
		let t = dr(e);
		!e.text.trim() && t.length === 0 ? d(cr)?.shadowRoot?.querySelector("[contenteditable=\"true\"]")?.focus() : (P($, { kind: "submit" }, !0), F(q, "af-comment-submit", {
			body: e.text,
			attachment_ids: t
		}));
	}
	function ci(e) {
		if (f()) return;
		ii();
		let t = d(g)[e];
		t && !ur(t) && (P($, {
			kind: "edit",
			id: e
		}, !0), F(q, "af-comment-edit", {
			id: e,
			body: t.text,
			attachment_ids: dr(t),
			version: t.version
		}));
	}
	function li() {
		let e = d(Q);
		P(Q, null), e && !f() && (P($, {
			kind: "delete",
			id: e
		}, !0), F(q, "af-comment-delete", { id: e }));
	}
	function ui() {
		F(q, "af-comment-earlier", {});
	}
	function di(e, t) {
		F(q, "af-comment-open-file", {
			files: (e.files ?? []).map((e) => ({
				file: e.id,
				filename: e.name
			})),
			start: t
		});
	}
	function ea(e, t) {
		e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing && (e.preventDefault(), e.stopPropagation(), t());
	}
	le.set(q, () => {
		let e = d($);
		if (P($, null), e?.kind === "submit") P(m, or()), P(sr, !1), ai("[part~=\"prompt\"]");
		else if (e?.kind === "edit" && e.id) {
			let { [e.id]: t, ...n } = d(g);
			P(g, n), ai(`[data-comment-id="${CSS.escape(e.id)}"] [part~="edit"]`);
		}
	});
	let ta = A(() => {
		if (!H()) return null;
		let e = d($);
		return e?.id && (e.kind === "edit" || e.kind === "delete") && d(h).some((t) => t.id === e.id) && (e.kind === "delete" || d(g)[e.id]) ? {
			kind: "comment",
			id: e.id
		} : (!e || e.kind === "submit") && d(sr) && R() && !z() ? { kind: "composer" } : { kind: "thread" };
	});
	var na = {
		get comments() {
			return I();
		},
		set comments(e = null) {
			I(e), u();
		},
		get canComment() {
			return R();
		},
		set canComment(e = !1) {
			R(e), u();
		},
		get closed() {
			return z();
		},
		set closed(e = !1) {
			z(e), u();
		},
		get hasEarlier() {
			return B();
		},
		set hasEarlier(e = !1) {
			B(e), u();
		},
		get busy() {
			return f();
		},
		set busy(e = !1) {
			f(e), u();
		},
		get error() {
			return H();
		},
		set error(e = null) {
			H(e), u();
		},
		get unnotified() {
			return dn();
		},
		set unnotified(e = null) {
			dn(e), u();
		},
		get mentions() {
			return U();
		},
		set mentions(e = null) {
			U(e), u();
		},
		get upload() {
			return p();
		},
		set upload(e = null) {
			p(e), u();
		},
		get locale() {
			return G();
		},
		set locale(e = null) {
			G(e), u();
		},
		get strings() {
			return K();
		},
		set strings(e = null) {
			K(e), u();
		}
	}, ra = ln(), ia = w(ra);
	o(ia, {});
	var aa = b(ia, 2), oa = E(aa), sa = (e) => {
		var t = dt(), n = E(t), r = x(n, !0);
		s(t), k(() => Y(r, d(J).commentEarlier)), y("click", n, ui), X(e, t);
	};
	W(oa, (e) => {
		B() && e(sa);
	});
	var ca = b(oa, 2), la = (e) => {
		var t = en();
		V(t, 21, () => d(h), (e) => e.id, (e, t) => {
			re(e, () => d(t));
		}), s(t), k(() => T(t, "aria-label", d(J).comments)), X(e, t);
	}, ua = (e) => {
		var t = tn(), n = x(t, !0);
		k(() => Y(n, d(J).commentsEmpty)), X(e, t);
	};
	W(ca, (e) => {
		d(h).length > 0 ? e(la) : e(ua, -1);
	});
	var da = b(ca, 2), eo = E(da), to = (e) => {
		var t = nn(), n = x(t, !0);
		k((e) => Y(n, e), [() => N(d(J).commentUnnotified, { names: d(nr).format(d(ir)) })]), X(e, t);
	};
	W(eo, (e) => {
		d(ir).length > 0 && e(to);
	}), s(da);
	var no = b(da, 2), ro = (e) => {
		var t = rn(), n = b(E(t), 2), r = E(n), i = x(r, !0), a = b(r, 1, !0);
		a.nodeValue = " ";
		var M = b(a), c = x(M, !0);
		s(n), s(t), k(() => {
			Y(i, d(J).commentClosed), Y(c, d(J).commentClosedHint);
		}), X(e, t);
	}, io = (e) => {
		var t = sn(), i = E(t), a = (e) => {
			var t = an(), n = x(t, !0);
			k(() => Y(n, d(J).commentPlaceholder)), y("click", t, oi), X(e, t);
		}, c = (e) => {
			var t = on(), i = w(t), a = E(i);
			M(a, 1, "editor svelte-1hgxild"), k(() => D(a, "value", d(m).initial)), k(() => D(a, "mentions", U())), k(() => D(a, "label", d(J).commentComposerLabel)), k(() => D(a, "locale", G() || void 0)), k(() => D(a, "strings", K() ?? void 0)), v(a, (e) => P(cr, e), () => d(cr)), ee(a, (e, t) => ue?.(e, t), () => ({
				owner: q,
				end: !1
			}));
			var c = b(a, 2);
			r(c, () => L, () => d(m)), s(i);
			var l = b(i, 2), u = E(l);
			n(u);
			var V = b(u, 2), Z = E(V), _ = (e) => {
				se(e);
			};
			W(Z, (e) => {
				f() && d($)?.kind === "submit" && e(_);
			});
			var x = b(Z, 1, !0);
			s(V), s(l), k((e) => {
				i.inert = f() || void 0, T(V, "aria-disabled", e), Y(x, d(J).commentSend);
			}, [() => f() || ur(d(m)) ? "true" : void 0]), y("change", a, (e) => ri(L, e)), S("keydown", a, (e) => ea(e, si), !0), y("click", V, si), X(e, t);
		};
		W(i, (e) => {
			d(sr) ? e(c, -1) : e(a);
		});
		var l = b(i, 2), u = (e) => {
			ce(e, H);
		};
		W(l, (e) => {
			d(ta)?.kind === "composer" && e(u);
		}), s(t), X(e, t);
	};
	W(no, (e) => {
		z() ? e(ro) : R() && e(io, 1);
	});
	var ao = b(no, 2), oo = (e) => {
		ce(e, H);
	};
	W(ao, (e) => {
		d(ta)?.kind === "thread" && e(oo);
	});
	var so = b(ao, 2), co = (e) => {
		var t = cn();
		k(() => D(t, "open", d(Q) !== null)), D(t, "danger", !0), k(() => D(t, "heading", d(J).commentDeleteTitle)), k(() => D(t, "message", d(J).commentDeleteBody)), k(() => D(t, "confirmLabel", d(J).commentDeleteConfirm)), k(() => D(t, "locale", G() || void 0)), k(() => D(t, "strings", K() ?? void 0)), S("confirm", t, li), S("cancel", t, () => P(Q, null)), X(e, t);
	};
	return W(so, (e) => {
		d(ar) && e(co);
	}), s(aa), k(() => T(aa, "aria-busy", f() ? "true" : void 0)), X(e, ra), c(na);
}
r(["change", "click"]), n(B, {
	comments: { type: "Array" },
	canComment: {
		attribute: "can-comment",
		type: "Boolean"
	},
	closed: {
		attribute: "closed",
		type: "Boolean"
	},
	hasEarlier: {
		attribute: "has-earlier",
		type: "Boolean"
	},
	busy: {
		attribute: "busy",
		type: "Boolean"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	unnotified: { type: "Array" },
	mentions: { type: "Object" },
	upload: { type: "Object" },
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" }, (e) => class extends e {
	settle() {
		le.get(this)?.();
	}
});
export { I as n, B as t };
