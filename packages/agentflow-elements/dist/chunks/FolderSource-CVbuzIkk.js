import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { $ as t, Ct as u, E as ie, Ft as i, I as a, Mt as o, O as s, Ot as c, Pt as l, Q as n, T, V, W, X, Y, Z as ee, _, b, ct as te, dt as ne, et as re, g as r, gt as v, ht as y, it as ae, kt as oe, mt as se, nt as g, ot as x, pt as S, rt as C, st, ut as w, w as le, wt as d, xt as E, yt as D } from "./version-DACXlq0M.js";
import { i as ue, n as O, o as de, r as et } from "./text-nqJFThPf.js";
import { i as tt } from "./environment-BuDlWuTc.js";
// src/kit/FolderSource.svelte
var nt = /* @__PURE__ */ e({ default: () => N }), rt = (e) => {
	var t = M();
	X(e, t);
}, it = [
	"files",
	"computer",
	"watched"
], k = {
	NOT_IN_A_FOLDER: "folderReasonNotInAFolder",
	NOT_SETTLED: "folderReasonNotSettled",
	NO_MARKER: "folderReasonNoMarker",
	TOO_MANY_FILES: "folderReasonTooManyFiles",
	BELOW_MIN_ITEMS: "folderReasonBelowMinItems",
	ABOVE_MAX_ITEMS: "folderReasonAboveMaxItems",
	FILE_TOO_LARGE: "folderReasonFileTooLarge"
}, A = {
	UPLOAD_SET_INCOMPLETE: "folderReasonUploadSetIncomplete",
	FILE_SET_NO_READY_GROUPS: "folderReasonNoReadyGroups",
	UPLOAD_SET_ALREADY_LAUNCHED: "folderReasonAlreadyLaunched",
	FILE_SET_SLOT_HAS_OTHER_CONSUMERS: "folderReasonOtherConsumers",
	FILE_SET_MARKER_NEEDS_FOLDER_GRAIN: "folderReasonMarkerNeedsFolders",
	FILE_SET_IN_USE: "folderReasonInUse"
}, at = (e) => Object.hasOwn(k, e) ? k[e] : null, ot = (e) => e !== null && Object.hasOwn(A, e) ? A[e] : "folderRefused", j = 200, ce = /^(\.ds_store|thumbs\.db|desktop\.ini)$/i;
async function ct(e) {
	for (let t of e) {
		if (t.isFile) {
			if (!ce.test(t.name)) return !0;
			continue;
		}
		let e = t.createReader?.();
		if (!e) return !0;
		try {
			for (;;) {
				let t = await new Promise((t, n) => e.readEntries(t, n));
				if (!t.length) break;
				if (await ct(t)) return !0;
			}
		} catch {
			return !0;
		}
	}
	return !1;
}
var lt = (e, t) => t > 1 ? `${e.slice(0, 192)} +${t - 1}` : e.slice(0, j), M = t("<svg class=\"icon svelte-4wnjhj\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\"></path></svg>"), ut = n("<li part=\"folder\" class=\"af-list-row compact svelte-4wnjhj\"><button type=\"button\" part=\"choose\" class=\"svelte-4wnjhj\"><!> <span class=\"name svelte-4wnjhj\"> </span> <span class=\"meta svelte-4wnjhj\"> </span></button> <button type=\"button\" part=\"open\" class=\"af-button ghost icon xs svelte-4wnjhj\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 18 6-6-6-6\"></path></svg></button></li>"), dt = n("<label part=\"source\"><input type=\"radio\"/><span> </span></label>"), en = n("<p part=\"hint\" id=\"af-hint\" class=\"svelte-4wnjhj\"> </p>"), tn = n("<li><button type=\"button\" part=\"crumb\" class=\"svelte-4wnjhj\"> </button></li>"), nn = n("<li><button type=\"button\" part=\"crumb\" class=\"svelte-4wnjhj\"> </button></li> <!>", 1), rn = n("<ul part=\"list\" class=\"af-list svelte-4wnjhj\"><!></ul>"), an = n("<p class=\"loading svelte-4wnjhj\" role=\"status\"><span class=\"af-spinner\" aria-hidden=\"true\"></span> </p>"), on = n("<button type=\"button\" class=\"af-button link xs\"> </button>"), sn = n("<p class=\"failed svelte-4wnjhj\" role=\"alert\"><span> </span><!></p>"), cn = n("<p part=\"empty\" class=\"svelte-4wnjhj\"> </p>"), ln = n("<button type=\"button\" part=\"more\" class=\"af-button secondary xs\"> </button>"), un = n("<div class=\"browser svelte-4wnjhj\"><nav part=\"path\" class=\"af-breadcrumb\"><ol><li><button type=\"button\" part=\"crumb\" class=\"svelte-4wnjhj\"> </button></li> <!></ol></nav> <!> <!></div>"), dn = n("<input type=\"file\" webkitdirectory=\"\" hidden=\"\" tabindex=\"-1\"/>"), er = n("<input type=\"file\" multiple=\"\" hidden=\"\" tabindex=\"-1\"/>"), tr = n("<button type=\"button\" part=\"dropzone\" class=\"svelte-4wnjhj\"><svg class=\"glyph svelte-4wnjhj\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12\"></path><path d=\"m17 8-5-5-5 5\"></path><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path></svg> <span class=\"lead svelte-4wnjhj\"> <span part=\"trigger\" class=\"svelte-4wnjhj\"> </span></span></button> <!>", 1), nr = n("<progress part=\"progress\" class=\"af-progress svelte-4wnjhj\"></progress>"), rr = n("<div class=\"upload svelte-4wnjhj\"><!> <span class=\"progress-text svelte-4wnjhj\" aria-hidden=\"true\"> </span> <button type=\"button\" part=\"cancel\" class=\"af-button ghost xs\"> </button></div>"), ir = n("<button type=\"button\" part=\"retry\" class=\"af-button secondary xs\"> </button>"), ar = n("<p part=\"chosen\" class=\"svelte-4wnjhj\"><!><span class=\"name svelte-4wnjhj\"> </span></p>"), or = n("<div part=\"refusal\" class=\"af-banner danger\" role=\"alert\"><div class=\"af-banner-title\"> </div> <div class=\"af-banner-description\"> </div></div>"), sr = n("<div part=\"count\" class=\"svelte-4wnjhj\"><dt class=\"svelte-4wnjhj\"> </dt> <dd class=\"svelte-4wnjhj\"> </dd></div>"), cr = n("<dl class=\"counts svelte-4wnjhj\"></dl>"), lr = n("<p part=\"sample\" class=\"svelte-4wnjhj\"><span class=\"label svelte-4wnjhj\"> </span> <span class=\"keys\"> </span></p>"), ur = n("<li part=\"reason\" class=\"svelte-4wnjhj\"><span> </span> <span class=\"count svelte-4wnjhj\"> </span></li>"), dr = n("<ul class=\"reasons svelte-4wnjhj\"></ul>"), ei = n("<p class=\"refused svelte-4wnjhj\"> </p>"), ti = n("<section part=\"preview\" class=\"svelte-4wnjhj\"><!> <!> <!> <!> <!></section>"), ni = n("<!> <div class=\"af-kit source svelte-4wnjhj\"><div part=\"sources\" class=\"af-segmented svelte-4wnjhj\" role=\"radiogroup\"></div> <!> <!> <!> <div class=\"status svelte-4wnjhj\"><div part=\"notice\" role=\"status\" aria-live=\"polite\" class=\"svelte-4wnjhj\"> </div> <!></div> <!> <!></div>", 1), ri = {
	hash: "svelte-4wnjhj",
	code: ":host {display:block;}.source.svelte-4wnjhj {display:flex;flex-direction:column;align-items:stretch;gap:8px;font-size:12px;line-height:1.5;--fs-edge: color-mix(in oklab, var(--k-fg) calc(15% + var(--k-dark, 0) * 6%), var(--k-surface));--fs-soft: color-mix(in oklab, var(--k-muted) calc(60% + var(--k-dark, 0) * 25%), var(--k-surface));}[part~='sources'].svelte-4wnjhj {align-self:flex-start;}[part~='hint'].svelte-4wnjhj {margin:0;color:var(--k-muted);font-size:11.5px;}[part~='dropzone'].svelte-4wnjhj {display:flex;box-sizing:border-box;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:100%;padding:16px 12px;border:2px dashed var(--fs-edge);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, var(--k-muted-bg) 40%, transparent);color:var(--k-fg);font:inherit;text-align:center;outline:none;cursor:pointer;transition-property:color, background-color, border-color, box-shadow;transition-duration:150ms;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);}\n  @media (hover: hover) {[part~='dropzone'].svelte-4wnjhj:hover {border-color:var(--fs-soft);} }[part~='dropzone'][data-dragging].svelte-4wnjhj {border-color:color-mix(in oklab, var(--k-primary) 60%, var(--k-surface));background-color:color-mix(in oklab, var(--k-primary) 4%, transparent);}[part~='dropzone'].svelte-4wnjhj:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='dropzone'][aria-disabled='true'].svelte-4wnjhj {opacity:0.5;cursor:not-allowed;}.glyph.svelte-4wnjhj {flex:none;color:var(--fs-soft);}[part~='trigger'].svelte-4wnjhj {color:var(--k-primary);font-weight:500;}\n  @media (hover: hover) {[part~='dropzone'].svelte-4wnjhj:not([aria-disabled='true']):hover [part~='trigger']:where(.svelte-4wnjhj) {text-decoration-line:underline;} }[part~='dropzone'].svelte-4wnjhj > :where(.svelte-4wnjhj) {pointer-events:none;}.browser.svelte-4wnjhj {display:flex;flex-direction:column;align-items:flex-start;gap:6px;}[part~='crumb'].svelte-4wnjhj {padding:0;border:0;border-radius:2px;background:none;color:var(--k-muted);font:inherit;outline:none;cursor:pointer;}[part~='crumb'][aria-current].svelte-4wnjhj {color:var(--k-fg);}\n  @media (hover: hover) {[part~='crumb'].svelte-4wnjhj:hover {color:var(--k-fg);} }[part~='crumb'].svelte-4wnjhj:disabled {cursor:not-allowed;}[part~='crumb'].svelte-4wnjhj:disabled:not([aria-current]) {color:var(--k-muted);}[part~='crumb'].svelte-4wnjhj:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='list'].svelte-4wnjhj {box-sizing:border-box;align-self:stretch;max-height:224px;overflow:auto;scrollbar-width:thin;scrollbar-color:var(--k-line) transparent;border:1px solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:var(--k-surface);}[part~='folder'].svelte-4wnjhj {padding-block:2px;padding-inline:4px;gap:4px;}[part~='folder'][data-chosen].svelte-4wnjhj {background-color:color-mix(in oklab, var(--k-primary) 6%, var(--k-surface));}[part~='choose'].svelte-4wnjhj {display:flex;flex:1 1 0%;align-items:center;gap:8px;min-width:0;min-height:28px;padding:2px 8px;border:0;border-radius:4px;background:none;color:var(--k-fg);font:inherit;text-align:start;outline:none;cursor:pointer;}[part~='choose'].svelte-4wnjhj:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='choose'][aria-pressed='true'].svelte-4wnjhj .name:where(.svelte-4wnjhj) {color:var(--k-primary);font-weight:500;}[part~='choose'].svelte-4wnjhj:disabled {opacity:0.5;cursor:not-allowed;}.icon.svelte-4wnjhj {flex:none;width:14px;height:14px;color:var(--k-muted);}.name.svelte-4wnjhj {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}.meta.svelte-4wnjhj {flex:none;margin-inline-start:auto;color:var(--k-muted);font-size:10.5px;font-variant-numeric:tabular-nums;}.loading.svelte-4wnjhj, .failed.svelte-4wnjhj, [part~='empty'].svelte-4wnjhj {margin:0;color:var(--k-muted);font-size:11.5px;}.loading.svelte-4wnjhj {display:flex;align-items:center;gap:6px;}.failed.svelte-4wnjhj {color:var(--k-danger);}[part~='empty'].svelte-4wnjhj {font-style:italic;}.upload.svelte-4wnjhj {display:flex;align-items:center;gap:8px;}.upload.svelte-4wnjhj [part~='progress']:where(.svelte-4wnjhj) {flex:1 1 0%;min-width:0;}.progress-text.svelte-4wnjhj {flex:none;color:var(--k-muted);font-size:11.5px;font-variant-numeric:tabular-nums;}.status.svelte-4wnjhj {display:flex;position:relative;align-items:center;gap:8px;}.status.svelte-4wnjhj:has([part~='notice']:where(.svelte-4wnjhj):empty), .status.svelte-4wnjhj:has([part~='notice'][data-spoken]:where(.svelte-4wnjhj)) {margin-top:-8px;}[part~='notice'][data-spoken].svelte-4wnjhj {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}[part~='notice'].svelte-4wnjhj {color:var(--k-muted);font-size:11.5px;}[part~='notice'][data-tone='danger'].svelte-4wnjhj {color:var(--k-danger);}[part~='chosen'].svelte-4wnjhj {display:flex;align-items:center;gap:6px;margin:0;color:var(--k-fg);font-weight:500;}[part~='preview'].svelte-4wnjhj {display:flex;box-sizing:border-box;flex-direction:column;gap:8px;padding:10px 12px;border:1px solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:var(--k-surface);}.counts.svelte-4wnjhj {display:flex;flex-wrap:wrap;gap:4px 24px;margin:0;}[part~='count'].svelte-4wnjhj {display:flex;align-items:baseline;gap:6px;}[part~='count'].svelte-4wnjhj dt:where(.svelte-4wnjhj) {color:var(--k-muted);font-size:10.5px;font-weight:500;letter-spacing:0.05em;text-transform:uppercase;}[part~='count'].svelte-4wnjhj dd:where(.svelte-4wnjhj) {margin:0;color:var(--k-fg);font-size:13.5px;font-weight:500;font-variant-numeric:tabular-nums;}[part~='sample'].svelte-4wnjhj {margin:0;color:var(--k-fg);overflow-wrap:anywhere;}.label.svelte-4wnjhj {color:var(--k-muted);}.reasons.svelte-4wnjhj {margin:0;padding:6px 0 0;border-top:1px solid var(--k-line);list-style:none;}[part~='reason'].svelte-4wnjhj {display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-block:2px;color:var(--k-fg);}.count.svelte-4wnjhj {flex:none;color:var(--k-muted);font-variant-numeric:tabular-nums;}.refused.svelte-4wnjhj {margin:0;color:var(--k-warning);}\n  @media (prefers-reduced-motion: reduce) {[part~='dropzone'].svelte-4wnjhj {transition:none;} }\n  @media (forced-colors: active) {[part~='dropzone'].svelte-4wnjhj:focus-visible, [part~='crumb'].svelte-4wnjhj:focus-visible, [part~='choose'].svelte-4wnjhj:focus-visible {outline:2px solid;outline-offset:2px;}[part~='folder'][data-chosen].svelte-4wnjhj {forced-color-adjust:none;background-color:Highlight;}[part~='folder'][data-chosen].svelte-4wnjhj [part~='choose']:where(.svelte-4wnjhj) {color:HighlightText;}\n  }"
};
function N(e, t) {
	let n = re();
	oe(t, !0), a(e, ri);
	let r = (e, t = l, n = l, r = l, i = l, a = l) => {
		var s = ut(), c = S(s), u = S(c);
		rt(u);
		var V = v(u, 2), W = y(V, !0), ee = v(V, 2), _ = y(ee, !0);
		o(c);
		var b = v(c, 2);
		o(s), w((e, i) => {
			T(s, "data-chosen", r() ? "" : void 0), T(c, "aria-pressed", r()), c.disabled = x(m), Y(W, t()), Y(_, n()), T(b, "aria-label", e), T(b, "title", i), b.disabled = x(m);
		}, [() => O(x(F).folderOpen, { name: t() }), () => O(x(F).folderOpen, { name: t() })]), C("click", c, function(...e) {
			i()?.apply(this, e);
		}), C("click", b, function(...e) {
			a()?.apply(this, e);
		}), X(e, s);
	}, g = _(t, "sources", 7, null), nt = _(t, "workflow", 7, null), k = _(t, "version", 7, null), A = _(t, "field", 7, null), j = _(t, "folder", 7, null), M = _(t, "resumeSet", 7, null), N = _(t, "offer", 7, null), ii = _(t, "disabled", 7, !1), ai = _(t, "locale", 7, null), oi = _(t, "strings", 7, null), P = t.$$host, F = d(() => ue(ai(), oi() ?? void 0)), si = d(() => new Intl.NumberFormat(et(ai()) ? "vi-VN" : "en-GB")), I = (e) => x(si).format(e), ci = d(() => {
		let e = it.filter((e) => N()?.includes(e));
		return e.length ? e : it;
	}), li = E(null), L = d(() => {
		if (x(li) && x(ci).includes(x(li))) return x(li);
		let e = j()?.grain === "file" ? "files" : "computer";
		return x(ci).includes(e) ? e : x(ci)[0];
	}), ui = d(() => ({
		files: x(F).folderFromFiles,
		computer: x(F).folderFromComputer,
		watched: x(F).folderFromWatched
	})), R = E(null), di = E(null), z = E(""), B = E(null), f = E([]), H = E(!1), U = E(null), p = E(!1), G = E(""), K = E(""), ea = E(""), ta = E(""), na = 0, ra = 0, ia = E(!1), q = 0, aa = null, oa = null, J = null, sa = !1, h = E([]), m = d(() => !!ii() || x(H)), ca = !1;
	function la() {
		let e = x(H) || x(p);
		e !== ca && (ca = e, tt(P, "af-folder-busy", { busy: e }));
	}
	ne(la);
	let ua = d(() => !!M() && !x(h).includes(M()) && x(L) !== "watched" && !x(H) && !x(R)), da = d(() => j()?.grain === "folder" ? j().depth > 1 ? O(x(F).folderGrainDeep, { depth: j().depth }) : x(F).folderGrainFolder : j()?.grain === "file" ? x(F).folderGrainFile : ""), eo = d(() => [x(da), x(ua) ? x(F).folderResumeHint : ""].filter(Boolean).join(" ")), to = d(() => x(U) ? O(x(F).folderUploadProgress, {
		stored: I(x(U).stored),
		total: I(x(U).total)
	}) : x(F).folderUploadStarting), no = d(() => x(K) ? x(F)[x(K)] : x(G) === "upload" ? x(F).folderUploadFailed : x(G) === "preview" ? x(F).folderPreviewFailed : x(ea) || (x(p) ? x(F).folderChecking : x(ta))), ro = d(() => !x(G) && !x(ea) && !x(p) && !!x(ta)), io = d(() => x(f).length ? O(x(f).length === 1 ? x(F).folderRefusedFilesOne : x(F).folderRefusedFiles, { count: I(x(f).length) }) : "");
	function ao() {
		na += 1, D(ea, ""), D(ta, "");
	}
	async function Z(e, t = !1) {
		ao();
		let n = na;
		await st(), n === na && D(t ? ta : ea, e, !0);
	}
	function oo() {
		return g() || Z(x(F).folderNoSources), !!g();
	}
	function so() {
		aa?.abort(), aa = null, q += 1, D(H, !1), D(p, !1), D(U, null), D(G, ""), D(K, ""), ao(), D(B, null), D(f, []), D(z, ""), D(R, null), x(di) && (D(di, null), tt(P, "af-folder-change", {
			value: null,
			preview: null
		}));
	}
	async function co(e, t = "") {
		let n = ++q;
		D(G, ""), D(K, ""), ao(), D(p, !0), la();
		let r = null;
		if (g() && nt() && A()) try {
			r = await g().preview(nt(), A(), e, k() || void 0);
		} catch (e) {
			if (n !== q) return;
			D(G, "preview"), D(K, lo("preview", e), !0);
		}
		if (n !== q || (D(p, !1), D(di, e), D(B, r), tt(P, "af-folder-change", {
			value: e,
			preview: r
		}), x(G))) return;
		let i = [
			t,
			r && !r.refusal ? `${x(F).folderPreview}: ${x(rl).map(([e, t]) => `${e} ${I(t)}`).join(", ")}.` : "",
			x(io)
		].filter(Boolean).join(" ");
		i && Z(i, !0);
	}
	function lo(e, t) {
		var n = typeof t == "object" && t ? t : {}, r = typeof n.status == "number" ? n.status : null;
		let { status: i, code: a, message: o, refused: s } = {
			status: r,
			code: typeof n.code == "string" && n.code !== "" ? n.code : null,
			message: [n.detail, n.message].find((e) => typeof e == "string" && e !== "") ?? String(t),
			refused: r !== null && r >= 400 && r < 500 && r !== 408 && r !== 429
		};
		return tt(P, "af-folder-error", {
			during: e,
			status: i,
			code: a,
			message: o
		}), s ? ot(a) : "";
	}
	let uo = ["[part~=\"dropzone\"]", "[part~=\"source\"] input:checked"];
	async function es(e) {
		await st();
		for (let t of e) {
			let e = P.shadowRoot?.querySelector(t);
			if (e) return e.focus();
		}
	}
	let ts = () => !!P.shadowRoot?.activeElement?.matches("[part~=\"cancel\"]");
	async function ns(e) {
		if (!g()) return;
		so(), oa = e;
		let t = q, n = aa = new AbortController(), r = J ?? (M() && !x(h).includes(M()) ? M() : void 0);
		sa = !1, D(H, !0), la(), D(z, e.name, !0), ra = 0, Z(x(F).folderUploadStarting, !0);
		let i = {
			name: e.name,
			resumeSetId: r,
			signal: n.signal,
			onSetCreated: (e) => {
				t === q && (J = e, sa = !0, tt(P, "af-folder-upload-started", { setId: e }));
			},
			onProgress: ({ stored: e, total: n }) => {
				if (t !== q) return;
				D(U, {
					stored: e,
					total: n
				}), tt(P, "af-folder-progress", {
					stored: e,
					total: n
				});
				let r = Math.floor(e * 4 / Math.max(n, 1));
				r !== ra && (ra = r, Z(x(to), !0));
			}
		};
		try {
			let n = e.kind === "uploadFolder" ? await g().uploadFolder(e.payload, i) : await g().uploadFiles(e.payload, i);
			if (t !== q) return;
			ts() && es(uo), J = null, D(h, [...x(h), n.value.$fileSet]), oa = null, D(H, !1), D(U, null), D(f, n.refused), D(R, n.value), await co(n.value, x(F).folderUploadDone);
		} catch (e) {
			if (t !== q) return;
			let n = ts();
			D(H, !1), D(U, null), D(G, "upload");
			let i = lo("upload", e);
			if (i) {
				D(K, i, !0), oa = null, D(z, "");
				let e = J;
				J = null;
				let t = [e, r].filter((e) => !!e && !x(h).includes(e));
				t.length && D(h, [...x(h), ...new Set(t)]), e && g().deleteSet(e).catch(() => void 0);
			}
			n && es(["[part~=\"retry\"]", ...uo]);
		}
	}
	function rs() {
		sa && (J = null), so(), es(uo);
	}
	function is() {
		x(G) === "upload" && oa ? ns(oa) : x(G) === "preview" && x(R) && co(x(R)), es([
			"[part~=\"cancel\"]",
			"[part~=\"choose\"][aria-pressed=\"true\"]",
			...uo
		]);
	}
	ne(() => () => {
		q += 1, aa?.abort();
	}), ne(() => {
		nt(), A(), k(), te(() => {
			x(R) && !x(H) && co(x(R));
		});
	});
	let as = E(null);
	function os() {
		!x(m) && oo() && x(as)?.click();
	}
	function ss(e) {
		let t = e.currentTarget, n = Array.from(t.files ?? []);
		t.value = "", !x(m) && oo() && (x(L) === "computer" ? n.some((e) => !ce.test(e.name)) ? ns({
			kind: "uploadFolder",
			payload: n,
			name: lt(n[0].webkitRelativePath.split("/")[0] || n[0].name, 1)
		}) : Z(x(F).folderEmpty) : n.length && ns({
			kind: "uploadFiles",
			payload: n,
			name: lt(n[0].name, n.length)
		}));
	}
	async function cs(e, t) {
		let n = q, r = await ct(e);
		n !== q || x(m) || (r ? ns({
			kind: "uploadFolder",
			payload: e,
			name: t
		}) : Z(x(F).folderEmpty));
	}
	function ls(e) {
		e.preventDefault(), D(ia, !x(m));
	}
	function us(e) {
		if (e.preventDefault(), D(ia, !1), x(m) || !oo()) return;
		let t = Array.from(e.dataTransfer?.items ?? []).filter((e) => e.kind === "file"), n = t.map((e) => e.webkitGetAsEntry?.() ?? null), r = n.filter((e) => e?.isDirectory);
		if (x(L) === "computer") {
			r.length ? cs(n.filter((e) => e !== null), lt(r[0].name, r.length)) : Z(x(F).folderNeedsFolder);
			return;
		}
		let i = t.map((e) => e.getAsFile()).filter((e) => e !== null);
		r.length || !i.length ? Z(x(F).folderNeedsFiles) : ns({
			kind: "uploadFiles",
			payload: i,
			name: lt(i[0].name, i.length)
		});
	}
	let ds = E(null), Q = E(null), $ = E([]), ec = E(null), tc = E(!1), nc = E(!1), rc = E(""), ic = 0, ac = d(() => x(Q)?.trail.at(-1)?.path), oc = d(() => !x(tc) && !x(nc) && (x(Q) ? x($).length === 0 : x(ds)?.length === 0));
	async function sc(e) {
		if (!g()) return;
		let t = ++ic, n = e ? x(ec) : null;
		D(tc, !0), D(nc, !1), D(rc, "");
		try {
			if (x(Q)) {
				let r = await g().subfolders(x(Q).set.id, x(ac), n);
				if (t !== ic) return;
				D($, e ? [...x($), ...r.items] : r.items), D(ec, r.next_cursor, !0);
			} else {
				let e = await g().watched();
				if (t !== ic) return;
				D(ds, e);
			}
		} catch (e) {
			if (t !== ic) return;
			D(nc, !0), D(rc, lo("list", e), !0);
		}
		D(tc, !1);
	}
	ne(() => {
		x(L) === "watched" && g() && te(() => {
			x(ds) || x(tc) || x(nc) || sc(!1);
		});
	});
	async function cc(e) {
		await st();
		let t = P.shadowRoot;
		(t?.querySelectorAll("[part~=\"choose\"]")[e] ?? t?.querySelector("[part~=\"crumb\"][aria-current]"))?.focus();
	}
	async function lc(e) {
		D(Q, e), D($, []), D(ec, null), e || !x(ds) ? await sc(!1) : (ic += 1, D(tc, !1), D(nc, !1), D(rc, "")), await cc(0);
	}
	async function uc() {
		let e = x($).length;
		await sc(!0), await cc(e);
	}
	function dc(e, t) {
		so();
		let n = t.at(-1)?.path, r = n === void 0 ? { $fileSet: e.id } : {
			$fileSet: e.id,
			path: n
		};
		D(R, r), D(z, [e.name, ...t.map((e) => e.name)].join(" / "), !0), co(r);
	}
	let el = (e, t) => x(R)?.$fileSet === e && x(R).path === t, tl = (e) => O(e === 1 ? x(F).folderFileCountOne : x(F).folderFileCount, { count: I(e) }), nl = d(() => x(B)?.grain ?? j()?.grain ?? null), rl = d(() => {
		if (!x(B)) return [];
		let e = x(nl) === "folder" ? [[x(F).folderGroups, x(B).group_count], [x(F).folderItems, x(B).item_count]] : [[x(F).folderItems, x(B).group_count]];
		return x(B).excluded_count > 0 && e.push([x(F).folderLeftOut, x(B).excluded_count]), e;
	}), il = d(() => {
		if (!x(B)) return [];
		let e = { ...x(B).excluded_by_reason };
		return x(B).loose_file_count > 0 && (e.NOT_IN_A_FOLDER = x(B).loose_file_count), Object.entries(e).filter(([, e]) => e > 0).map(([e, t]) => ({
			code: e,
			count: t,
			label: at(e) ? x(F)[at(e)] : O(x(F).folderReasonOther, { code: e })
		}));
	}), al = d(() => x(B)?.refusal ? x(F)[ot(x(B).refusal.code)] : "");
	var ol = {
		get sources() {
			return g();
		},
		set sources(e = null) {
			g(e), u();
		},
		get workflow() {
			return nt();
		},
		set workflow(e = null) {
			nt(e), u();
		},
		get version() {
			return k();
		},
		set version(e = null) {
			k(e), u();
		},
		get field() {
			return A();
		},
		set field(e = null) {
			A(e), u();
		},
		get folder() {
			return j();
		},
		set folder(e = null) {
			j(e), u();
		},
		get resumeSet() {
			return M();
		},
		set resumeSet(e = null) {
			M(e), u();
		},
		get offer() {
			return N();
		},
		set offer(e = null) {
			N(e), u();
		},
		get disabled() {
			return ii();
		},
		set disabled(e = !1) {
			ii(e), u();
		},
		get locale() {
			return ai();
		},
		set locale(e = null) {
			ai(e), u();
		},
		get strings() {
			return oi();
		},
		set strings(e = null) {
			oi(e), u();
		}
	}, sl = ni(), cl = se(sl);
	de(cl, {});
	var ll = v(cl, 2), ul = S(ll);
	V(ul, 20, () => x(ci), (e) => e, (e, t) => {
		var r = dt(), i = S(r);
		le(i);
		var a = v(i), c = y(a, !0);
		o(r), w(() => {
			T(i, "name", `${n}-source`), s(i, t), ie(i, x(L) === t), i.disabled = x(m), Y(c, x(ui)[t]);
		}), C("change", i, () => {
			D(li, t, !0), ao();
		}), X(e, r);
	}), o(ul);
	var dl = v(ul, 2), eu = (e) => {
		var t = en(), n = y(t, !0);
		w(() => Y(n, x(eo))), X(e, t);
	};
	W(dl, (e) => {
		x(eo) && e(eu);
	});
	var tu = v(dl, 2), nu = (e) => {
		var t = un(), n = S(t), i = S(n), a = S(i), s = S(a), c = y(s, !0);
		o(a);
		var l = v(a, 2), u = (e) => {
			let t = d(() => x(Q));
			var n = nn(), r = se(n), i = S(r), a = y(i, !0);
			o(r);
			var s = v(r, 2);
			V(s, 19, () => x(t).trail, (e) => e.path, (e, n, r) => {
				var i = tn(), a = S(i), s = y(a, !0);
				o(i), w(() => {
					a.disabled = x(m), T(a, "aria-current", x(r) === x(t).trail.length - 1 ? "location" : void 0), Y(s, x(n).name);
				}), C("click", a, () => lc({
					set: x(t).set,
					trail: x(t).trail.slice(0, x(r) + 1)
				})), X(e, i);
			}), w(() => {
				i.disabled = x(m), T(i, "aria-current", x(t).trail.length ? void 0 : "location"), Y(a, x(t).set.name);
			}), C("click", i, () => lc({
				set: x(t).set,
				trail: []
			})), X(e, n);
		};
		W(l, (e) => {
			x(Q) && e(u);
		}), o(i), o(n);
		var _ = v(n, 2), b = (e) => {
			var t = rn(), n = S(t), i = (e) => {
				let t = d(() => x(Q));
				var n = ee(), i = se(n);
				V(i, 17, () => x($), (e) => e.path, (e, n) => {
					{
						let i = d(() => x(n).settled_count < x(n).file_count ? O(x(F).folderFilesReady, {
							ready: I(x(n).settled_count),
							count: I(x(n).file_count)
						}) : tl(x(n).file_count)), a = d(() => el(x(t).set.id, x(n).path));
						r(e, () => x(n).name, () => x(i), () => x(a), () => () => dc(x(t).set, [...x(t).trail, x(n)]), () => () => lc({
							set: x(t).set,
							trail: [...x(t).trail, x(n)]
						}));
					}
				}), X(e, n);
			}, a = (e) => {
				var t = ee(), n = se(t);
				V(n, 17, () => x(ds) ?? [], (e) => e.id, (e, t) => {
					{
						let n = d(() => tl(x(t).entry_count)), i = d(() => el(x(t).id));
						r(e, () => x(t).name, () => x(n), () => x(i), () => () => dc(x(t), []), () => () => lc({
							set: x(t),
							trail: []
						}));
					}
				}), X(e, t);
			};
			W(n, (e) => {
				x(Q) ? e(i) : e(a, -1);
			}), o(t), X(e, t);
		};
		W(_, (e) => {
			(x(Q) ? x($).length : x(ds)?.length) && e(b);
		});
		var te = v(_, 2), ne = (e) => {
			var t = an(), n = v(S(t));
			o(t), w(() => Y(n, ` ${x(F).loading ?? ""}`)), X(e, t);
		}, re = (e) => {
			var t = sn(), n = S(t), r = y(n, !0), i = v(n), a = (e) => {
				var t = on(), n = y(t, !0);
				w(() => {
					t.disabled = x(m), Y(n, x(F).folderRetry);
				}), C("click", t, () => sc(!1)), X(e, t);
			};
			W(i, (e) => {
				x(rc) || e(a);
			}), o(t), w(() => Y(r, x(rc) ? x(F)[x(rc)] : x(F).folderLoadFailed)), X(e, t);
		}, ie = (e) => {
			var t = cn(), n = y(t, !0);
			w(() => Y(n, x(F).folderNoSources)), X(e, t);
		}, ae = (e) => {
			var t = cn(), n = y(t, !0);
			w(() => Y(n, x(Q) ? x(F).folderNoSubfolders : x(F).folderWatchedEmpty)), X(e, t);
		}, oe = (e) => {
			var t = ln(), n = y(t, !0);
			w(() => {
				t.disabled = x(m), Y(n, x(F).loadMore);
			}), C("click", t, uc), X(e, t);
		};
		W(te, (e) => {
			x(tc) ? e(ne) : x(nc) ? e(re, 1) : g() ? x(oc) ? e(ae, 3) : x(Q) && x(ec) && e(oe, 4) : e(ie, 2);
		}), o(t), w(() => {
			T(n, "aria-label", x(F).folderWatchedRoot), s.disabled = x(m), T(s, "aria-current", x(Q) ? void 0 : "location"), Y(c, x(F).folderWatchedRoot);
		}), C("click", s, () => lc(null)), X(e, t);
	}, ru = (e) => {
		var t = tr(), n = se(t), r = v(S(n), 2), i = S(r), a = v(i), s = y(a, !0);
		o(r), o(n);
		var c = v(n, 2), l = (e) => {
			var t = dn();
			b(t, (e) => D(as, e), () => x(as)), C("change", t, ss), X(e, t);
		}, u = (e) => {
			var t = er();
			b(t, (e) => D(as, e), () => x(as)), C("change", t, ss), X(e, t);
		};
		W(c, (e) => {
			x(L) === "computer" ? e(l) : e(u, -1);
		}), w(() => {
			T(n, "aria-describedby", x(eo) ? "af-hint" : void 0), T(n, "aria-disabled", x(m) ? "true" : void 0), T(n, "data-dragging", x(ia) ? "" : void 0), Y(i, `${(x(L) === "computer" ? x(F).folderDrop : x(F).dropFiles) ?? ""} `), Y(s, x(L) === "computer" ? x(F).folderBrowse : x(F).browse);
		}), C("click", n, os), ae("dragenter", n, ls), ae("dragover", n, ls), ae("dragleave", n, () => D(ia, !1)), ae("drop", n, us), X(e, t);
	};
	W(tu, (e) => {
		x(L) === "watched" ? e(nu) : e(ru, -1);
	});
	var iu = v(tu, 2), au = (e) => {
		var t = rr(), n = S(t), r = (e) => {
			var t = nr();
			w((e) => {
				T(t, "max", e), s(t, x(U).stored), T(t, "aria-label", x(F).uploading), T(t, "aria-valuetext", x(to));
			}, [() => Math.max(x(U).total, 1)]), X(e, t);
		}, i = (e) => {
			var t = nr();
			w(() => {
				T(t, "aria-label", x(F).uploading), T(t, "aria-valuetext", x(to));
			}), X(e, t);
		};
		W(n, (e) => {
			x(U) ? e(r) : e(i, -1);
		});
		var a = v(n, 2), c = y(a, !0), l = v(a, 2), u = y(l, !0);
		o(t), w(() => {
			Y(c, x(to)), Y(u, x(F).cancel);
		}), C("click", l, rs), X(e, t);
	};
	W(iu, (e) => {
		x(H) && e(au);
	});
	var ou = v(iu, 2), su = S(ou), cu = y(su, !0), lu = v(su, 2), uu = (e) => {
		var t = ir(), n = y(t, !0);
		w(() => {
			t.disabled = !!ii(), Y(n, x(F).folderRetry);
		}), C("click", t, is), X(e, t);
	};
	W(lu, (e) => {
		x(G) && !x(K) && e(uu);
	}), o(ou);
	var du = v(ou, 2), ed = (e) => {
		var t = ar(), n = S(t);
		rt(n);
		var r = v(n), i = y(r, !0);
		o(t), w(() => Y(i, x(z))), X(e, t);
	};
	W(du, (e) => {
		x(z) && e(ed);
	});
	var td = v(du, 2), nd = (e) => {
		var t = ti(), n = S(t), r = (e) => {
			var t = or(), n = S(t), r = y(n, !0), i = v(n, 2), a = y(i, !0);
			o(t), w(() => {
				Y(r, x(F).folderRefusal), Y(a, x(al));
			}), X(e, t);
		};
		W(n, (e) => {
			x(B)?.refusal && e(r);
		});
		var a = v(n, 2), s = (e) => {
			var t = cr();
			V(t, 21, () => x(rl), ([e, t]) => e, (e, t) => {
				var n = d(() => i(x(t), 2)), r = sr(), a = S(r), s = y(a, !0), c = v(a, 2), l = y(c, !0);
				o(r), w((e) => {
					Y(s, x(n)[0]), Y(l, e);
				}, [() => I(x(n)[1])]), X(e, r);
			}), o(t), X(e, t);
		};
		W(a, (e) => {
			x(rl).length && e(s);
		});
		var c = v(a, 2), l = (e) => {
			var t = lr(), n = S(t), r = y(n, !0), i = v(n, 2), a = y(i, !0);
			o(t), w((e) => {
				Y(r, x(F).folderSample), Y(a, e);
			}, [() => x(B).sample_keys.join(", ")]), X(e, t);
		};
		W(c, (e) => {
			x(B)?.sample_keys.length && e(l);
		});
		var u = v(c, 2), ee = (e) => {
			var t = dr();
			V(t, 21, () => x(il), (e) => e.code, (e, t) => {
				var n = ur(), r = S(n), i = y(r, !0), a = v(r, 2), s = y(a, !0);
				o(n), w((e) => {
					T(n, "data-code", x(t).code), Y(i, x(t).label), Y(s, e);
				}, [() => I(x(t).count)]), X(e, n);
			}), o(t), w(() => T(t, "aria-label", x(F).folderLeftOut)), X(e, t);
		};
		W(u, (e) => {
			x(il).length && e(ee);
		});
		var _ = v(u, 2), b = (e) => {
			var t = ei(), n = y(t, !0);
			w(() => Y(n, x(io))), X(e, t);
		};
		W(_, (e) => {
			x(f).length && e(b);
		}), o(t), w(() => T(t, "aria-label", x(F).folderPreview)), X(e, t);
	};
	return W(td, (e) => {
		x(di) && (x(B) || x(f).length) && e(nd);
	}), o(ll), w(() => {
		T(ul, "aria-label", x(F).folderSource), T(su, "data-tone", x(G) || x(ea) ? "danger" : void 0), T(su, "data-spoken", x(ro) ? "" : void 0), Y(cu, x(no));
	}), X(e, sl), c(ol);
}
g(["click", "change"]), r(N, {
	sources: { type: "Object" },
	workflow: {
		attribute: "workflow",
		type: "String"
	},
	version: {
		attribute: "version",
		type: "String"
	},
	field: {
		attribute: "field",
		type: "String"
	},
	folder: { type: "Object" },
	resumeSet: {
		attribute: "resume-set",
		type: "String"
	},
	offer: { type: "Array" },
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
export { nt as n, N as t };
