import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { $ as t, Ct as c, Ft as O, I as i, Mt as a, Ot as o, Pt as s, Q as n, R as l, T as u, V as B, W as f, X as p, Y, Z, _ as g, dt as _, et as ee, g as r, gt as A, ht as R, j as te, jt as x, kt as S, mt as C, nt as w, ot as T, pt as E, rt as ne, st as re, tt as ie, ut as D, v, wt as k, xt as ae, y, yt as j } from "./version-DACXlq0M.js";
import { a as oe, i as se, n as ce, o as le, t as M } from "./text-nqJFThPf.js";
import { i as ue } from "./environment-BuDlWuTc.js";
import { I, Mt as P, V as F, a as N, at as L, b, c as z, d, et as V, ft as H, g as de, h, ht as et, i as tt, l as nt, n as rt, o as it, pt as at, r as ot, s as W, u as G, ut as K, vt as st } from "./use-locale-context-DAVljmS8.js";
import { t as ct } from "./size-EMc0y87l.js";
// src/kit/form/associate.ts
var q = /* @__PURE__ */ new WeakMap(), J = /* @__PURE__ */ new WeakMap(), lt = /* @__PURE__ */ new WeakMap();
function ut(e) {
	return class extends e {
		static formAssociated = !0;
		internals;
		constructor() {
			super(), this.internals = this.attachInternals(), q.set(this, this.internals);
		}
		get form() {
			return this.internals.form ?? null;
		}
		get validity() {
			return this.internals.validity;
		}
		get validationMessage() {
			return this.internals.validationMessage;
		}
		get willValidate() {
			return this.internals.willValidate;
		}
		checkValidity() {
			return this.internals.checkValidity();
		}
		reportValidity() {
			return this.internals.reportValidity();
		}
		focus(e) {
			let t = this.shadowRoot?.querySelector("[part~=\"input\"]");
			t ? HTMLElement.prototype.focus.call(t, e) : super.focus(e);
		}
		formResetCallback() {
			J.get(this)?.reset();
		}
		formDisabledCallback(e) {
			lt.set(this, e), J.get(this)?.disabled(e);
		}
	};
}
function dt(e, t) {
	let n = q.get(e);
	if (!n || typeof n.setFormValue != "function") return;
	let { name: r, value: i } = t;
	if (Array.isArray(i)) {
		if (r) {
			let e = new FormData();
			for (let t of i) e.append(r, t);
			n.setFormValue(e);
		} else n.setFormValue(null);
	} else n.setFormValue(i);
	Object.values(t.validity).some(Boolean) ? n.setValidity(t.validity, t.message || M.en.valueMissing, t.anchor ?? void 0) : n.setValidity({});
}
function en(e, t) {
	J.set(e, t), lt.get(e) && t.disabled(!0);
}
// ../../node_modules/.pnpm/@zag-js+dom-query@1.43.3/node_modules/@zag-js/dom-query/dist/visually-hidden.mjs
var tn = {
	border: "0",
	clip: "rect(0 0 0 0)",
	height: "1px",
	margin: "-1px",
	overflow: "hidden",
	padding: "0",
	position: "absolute",
	width: "1px",
	whiteSpace: "nowrap",
	wordWrap: "normal"
}, 
// ../../node_modules/.pnpm/@zag-js+i18n-utils@1.43.3/node_modules/@zag-js/i18n-utils/dist/format-number.mjs
nn = (
// ../../node_modules/.pnpm/@zag-js+i18n-utils@1.43.3/node_modules/@zag-js/i18n-utils/dist/cache.mjs
function(e) {
	let t = /* @__PURE__ */ new Map();
	return function(n, r) {
		let i = n + (r ? Object.entries(r).sort((e, t) => e[0] < t[0] ? -1 : 1).join() : "");
		if (t.has(i)) return t.get(i);
		let a = new e(n, r);
		return t.set(i, a), a;
	};
})(Intl.NumberFormat);
function rn(e, t, n = {}) {
	return nn(t, n).format(e);
}
// ../../node_modules/.pnpm/@zag-js+i18n-utils@1.43.3/node_modules/@zag-js/i18n-utils/dist/format-bytes.mjs
var an = [
	"",
	"kilo",
	"mega",
	"giga",
	"tera"
], on = [
	"",
	"kilo",
	"mega",
	"giga",
	"tera",
	"peta"
], sn = (e, t = "en-US", n = {}) => {
	if (Number.isNaN(e)) return "";
	if (e === 0) return "0 B";
	let { unitSystem: r = "decimal", precision: i = 3, unit: a = "byte", unitDisplay: o = "short" } = n, s = r === "binary" ? 1024 : 1e3, c = a === "bit" ? an : on, l = e < 0, u = Math.abs(e), B = 0;
	for (; u >= s && B < c.length - 1;) u /= s, B++;
	let f = parseFloat(u.toPrecision(i));
	return rn(l ? -f : f, t, {
		style: "unit",
		unit: c[B] + a,
		unitDisplay: o
	});
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/field/use-field-context.js
[cn, ln] = W({
	name: "FieldContext",
	strict: !1
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/file-upload/use-file-upload-context.js
[un, dn] = W({ name: "FileUploadContext" }), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/file-upload/file-upload-dropzone.svelte
er = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function tr(e, t) {
	S(t, !0);
	let n = g(t, "ref", 15, null), r = v(t, er), i = dn(), a = k(() => it()(r, ["disableClick"])), s = k(() => O(T(a), 2)), l = k(() => T(s)[0]), u = k(() => T(s)[1]), B = k(() => G(i().getDropzoneProps(T(l)), T(u)));
	return z(e, y({ as: "div" }, () => T(B), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), o({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), c();
		}
	});
}
r(tr, { ref: {} }, [], [], { mode: "open" });
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/file-upload/file-upload-hidden-input.svelte
var nr = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref"
]);
function rr(e, t) {
	S(t, !0);
	let n = g(t, "ref", 15, null), r = v(t, nr), i = dn(), a = ln(), s = k(() => G(i().getHiddenInputProps(), r));
	var l = {
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), c();
		}
	};
	{
		let t = k(() => a?.()?.ariaDescribedby);
		z(e, y({
			as: "input",
			get "aria-describedby"() {
				return T(t);
			}
		}, () => T(s), {
			get ref() {
				return n();
			},
			set ref(e) {
				n(e);
			}
		}));
	}
	return o(l);
}
r(rr, { ref: {} }, [], [], { mode: "open" });
var m = N("file-upload").parts("root", "dropzone", "item", "itemDeleteTrigger", "itemGroup", "itemName", "itemPreview", "itemPreviewImage", "itemSizeText", "label", "trigger", "clearTrigger").build(), ir = (e) => e.isDirectory, ar = (e) => e.isFile, or = (e, t) => (Object.defineProperty(e, "relativePath", { value: t ? `${t}/${e.name}` : e.name }), e), sr = (e, t) => Promise.all(Array.from(e).filter((e) => e.kind === "file").map((e) => {
	let n = typeof e.getAsEntry == "function" ? e.getAsEntry() : typeof e.webkitGetAsEntry == "function" ? e.webkitGetAsEntry() : null;
	if (!n) return null;
	if (ir(n) && t) return cr(n.createReader(), `${n.name}`);
	if (ar(n) && typeof e.getAsFile == "function") {
		let t = e.getAsFile();
		return Promise.resolve(t ? or(t, "") : null);
	}
	if (ar(n)) return new Promise((e) => {
		n.file((t) => {
			e(or(t, ""));
		});
	});
}).filter((e) => e)), cr = (e, t = "") => new Promise((n) => {
	let r = [], i = () => {
		e.readEntries((e) => {
			if (e.length === 0) {
				n(Promise.all(r).then((e) => e.flat()));
				return;
			}
			let a = e.map((e) => {
				if (!e) return null;
				if (ir(e)) return cr(e.createReader(), `${t}${e.name}`);
				if (ar(e)) return new Promise((n) => {
					e.file((e) => {
						n(or(e, t));
					});
				});
			}).filter((e) => e);
			r.push(Promise.all(a)), i();
		});
	};
	i();
}), lr = (e) => e === "audio/*" || e === "video/*" || e === "image/*" || e === "text/*" || /\w+\/[-+.\w]+/g.test(e) || function(e) {
	return /^.*\.[\w]+$/.test(e);
}(e), 
// ../../node_modules/.pnpm/@zag-js+file-utils@1.43.3/node_modules/@zag-js/file-utils/dist/is-file-equal.mjs
X = (e, t) => e.name === t.name && e.size === t.size && e.type === t.type, 
// ../../node_modules/.pnpm/@zag-js+file-utils@1.43.3/node_modules/@zag-js/file-utils/dist/is-valid-file-size.mjs
U = (e) => e != null, ur = new Map("3g2_video/3gpp2[3gp,3gpp_video/3gpp[3mf_model/3mf[7z_application/x-7z-compressed[aac_audio/aac[ac_application/pkix-attr-cert[adp_audio/adpcm[adts_audio/aac[ai_application/postscript[aml_application/automationml-aml+xml[amlx_application/automationml-amlx+zip[amr_audio/amr[apk_application/vnd.android.package-archive[apng_image/apng[appcache,manifest_text/cache-manifest[appinstaller_application/appinstaller[appx_application/appx[appxbundle_application/appxbundle[asc_application/pgp-keys[atom_application/atom+xml[atomcat_application/atomcat+xml[atomdeleted_application/atomdeleted+xml[atomsvc_application/atomsvc+xml[au,snd_audio/basic[avi_video/x-msvideo[avci_image/avci[avcs_image/avcs[avif_image/avif[aw_application/applixware[bdoc_application/bdoc[bin,bpk,buffer,deb,deploy,dist,distz,dll,dmg,dms,dump,elc,exe,img,iso,lrf,mar,msi,msm,msp,pkg,so_application/octet-stream[bmp,dib_image/bmp[btf,btif_image/prs.btif[bz2_application/x-bzip2[c_text/x-c[ccxml_application/ccxml+xml[cdfx_application/cdfx+xml[cdmia_application/cdmi-capability[cdmic_application/cdmi-container[cdmid_application/cdmi-domain[cdmio_application/cdmi-object[cdmiq_application/cdmi-queue[cer_application/pkix-cert[cgm_image/cgm[cjs_application/node[class_application/java-vm[coffee,litcoffee_text/coffeescript[conf,def,in,ini,list,log,text,txt_text/plain[cpp,cxx,cc_text/x-c++src[cpl_application/cpl+xml[cpt_application/mac-compactpro[crl_application/pkix-crl[css_text/css[csv_text/csv[cu_application/cu-seeme[cwl_application/cwl[cww_application/prs.cww[davmount_application/davmount+xml[dbk_application/docbook+xml[doc_application/msword[docx_application/vnd.openxmlformats-officedocument.wordprocessingml.document[dsc_text/prs.lines.tag[dssc_application/dssc+der[dtd_application/xml-dtd[dwd_application/atsc-dwd+xml[ear,jar,war_application/java-archive[ecma_application/ecmascript[emf_image/emf[eml,mime_message/rfc822[emma_application/emma+xml[emotionml_application/emotionml+xml[eot_application/vnd.ms-fontobject[eps,ps_application/postscript[epub_application/epub+zip[exi_application/exi[exp_application/express[exr_image/aces[ez_application/andrew-inset[fdf_application/fdf[fdt_application/fdt+xml[fits_image/fits[flac_audio/flac[flv_video/x-flv[g3_image/g3fax[geojson_application/geo+json[gif_image/gif[glb_model/gltf-binary[gltf_model/gltf+json[gml_application/gml+xml[go_text/x-go[gpx_application/gpx+xml[gz_application/gzip[h_text/x-h[h261_video/h261[h263_video/h263[h264_video/h264[heic_image/heic[heics_image/heic-sequence[heif_image/heif[heifs_image/heif-sequence[htm,html,shtml_text/html[ico_image/x-icon[icns_image/x-icns[ics,ifb_text/calendar[iges,igs_model/iges[ink,inkml_application/inkml+xml[ipa_application/octet-stream[java_text/x-java-source[jp2,jpg2_image/jp2[jpeg,jpe,jpg_image/jpeg[jpf,jpx_image/jpx[jpm,jpgm_image/jpm[jpgv_video/jpeg[jph_image/jph[js,mjs_text/javascript[json_application/json[json5_application/json5[jsonld_application/ld+json[jsx_text/jsx[jxl_image/jxl[jxr_image/jxr[ktx_image/ktx[ktx2_image/ktx2[less_text/less[m1v,m2v,mpe,mpeg,mpg_video/mpeg[m4a_audio/mp4[m4v_video/x-m4v[md,markdown_text/markdown[mid,midi,kar,rmi_audio/midi[mkv_video/x-matroska[mp2,mp2a,mp3,mpga,m3a,m2a_audio/mpeg[mp4,mp4v,mpg4_video/mp4[mp4a_audio/mp4[mp4s,m4p_application/mp4[odp_application/vnd.oasis.opendocument.presentation[oda_application/oda[ods_application/vnd.oasis.opendocument.spreadsheet[odt_application/vnd.oasis.opendocument.text[oga,ogg,opus,spx_audio/ogg[ogv_video/ogg[ogx_application/ogg[otf_font/otf[p12,pfx_application/x-pkcs12[pdf_application/pdf[pem_application/x-pem-file[php_text/x-php[png_image/png[ppt_application/vnd.ms-powerpoint[pptx_application/vnd.openxmlformats-officedocument.presentationml.presentation[pskcxml_application/pskc+xml[psd_image/vnd.adobe.photoshop[py_text/x-python[qt,mov_video/quicktime[rar_application/vnd.rar[rdf_application/rdf+xml[rtf_text/rtf[sass_text/x-sass[scss_text/x-scss[sgm,sgml_text/sgml[sh_application/x-sh[svg,svgz_image/svg+xml[swf_application/x-shockwave-flash[tar_application/x-tar[tif,tiff_image/tiff[toml_application/toml[ts_video/mp2t[tsx_text/tsx[tsv_text/tab-separated-values[ttc_font/collection[ttf_font/ttf[vtt_text/vtt[wasm_application/wasm[wav_audio/wav[weba_audio/webm[webm_video/webm[webmanifest_application/manifest+json[webp_image/webp[wma_audio/x-ms-wma[wmv_video/x-ms-wmv[woff_font/woff[woff2_font/woff2[xls_application/vnd.ms-excel[xlsx_application/vnd.openxmlformats-officedocument.spreadsheetml.sheet[xml_application/xml[xz_application/x-xz[yaml,yml_text/yaml[zip_application/zip".split("[").flatMap((e) => {
	let [t, n] = e.split("_");
	return t.split(",").map((e) => [e, n]);
})), 
// ../../node_modules/.pnpm/@zag-js+file-upload@1.43.3/node_modules/@zag-js/file-upload/dist/file-upload.dom.mjs
dr = (e) => e.ids?.root ?? `file:${e.id}`, ei = (e) => e.ids?.dropzone ?? `file:${e.id}:dropzone`, ti = (e) => e.ids?.hiddenInput ?? `file:${e.id}:input`, Q = (e) => et(`${e.name}-${e.size}`), ni = (e) => e.getById(ti(e)), ri = (e) => e.getById(ei(e));
// ../../node_modules/.pnpm/@zag-js+file-upload@1.43.3/node_modules/@zag-js/file-upload/dist/file-upload.utils.mjs
function ii(e) {
	let t = b(e);
	return e.dataTransfer ? e.dataTransfer.types.some((e) => e === "Files" || e === "application/x-moz-file") : !!t && "files" in t;
}
function ai(e, t, n = [], r = []) {
	let { prop: i, computed: a } = e, o = [], s = [], c = {
		acceptedFiles: n,
		rejectedFiles: r
	};
	return t.forEach((e) => {
		let [t, r] = function(e, t) {
			let n = e.type === "application/x-moz-file" || (
			// ../../node_modules/.pnpm/@zag-js+file-utils@1.43.3/node_modules/@zag-js/file-utils/dist/is-valid-file-type.mjs
			function(e, t) {
				if (e && t) {
					let n = Array.isArray(t) ? t : typeof t == "string" ? t.split(",") : [];
					if (n.length === 0) return !0;
					let r = e.name || "", i = (e.type || (
					// ../../node_modules/.pnpm/@zag-js+file-utils@1.43.3/node_modules/@zag-js/file-utils/dist/get-file-mime-type.mjs
					function(e) {
						let t = e.split(".").pop();
						return t && ur.get(t) || null;
					})(r) || "").toLowerCase(), a = i.replace(/\/.*$/, "");
					return n.some((e) => {
						let t = e.trim().toLowerCase();
						return t.charAt(0) === "." ? r.toLowerCase().endsWith(t) : t.endsWith("/*") ? a === t.replace(/\/.*$/, "") : i === t;
					});
				}
				return !0;
			})(e, t);
			return [n, n ? null : "FILE_INVALID_TYPE"];
		}(e, a("acceptAttr")), [l, u] = function(e, t, n) {
			if (U(e.size)) {
				if (U(t) && U(n)) {
					if (e.size > n) return [!1, "FILE_TOO_LARGE"];
					if (e.size < t) return [!1, "FILE_TOO_SMALL"];
				} else if (U(t) && e.size < t) return [!1, "FILE_TOO_SMALL"];
				else if (U(n) && e.size > n) return [!1, "FILE_TOO_LARGE"];
			}
			return [!0, null];
		}(e, i("minFileSize"), i("maxFileSize")), B = n.some((t) => X(t, e)) || o.some((t) => X(t, e)), f = i("validate")?.(e, c), p = !f || f.length === 0;
		if (t && l && p && !B) o.push(e);
		else {
			let t = [r, u];
			B && t.push("FILE_EXISTS"), p || t.push(...f ?? []), s.push({
				file: e,
				errors: t.filter(Boolean)
			});
		}
	}), function(e, t, n) {
		let { prop: r, computed: i } = e;
		return !i("multiple") && t > 1 ? !1 : !i("multiple") && t + n.length === 2 || !(t + n.length > r("maxFiles"));
	}(e, o.length, n) || (o.forEach((e) => {
		s.push({
			file: e,
			errors: ["TOO_MANY_FILES"]
		});
	}), o.splice(0)), {
		acceptedFiles: o,
		rejectedFiles: s
	};
}
// ../../node_modules/.pnpm/@zag-js+file-upload@1.43.3/node_modules/@zag-js/file-upload/dist/file-upload.connect.mjs
var oi = {
	dropzone: "dropzone",
	itemPreview: (e) => `preview of ${e.name}`,
	deleteFile: (e) => `delete file ${e.name}`
}, $ = "accepted", si = "button, a[href], input:not([type='file']), select, textarea, [tabindex], [contenteditable]";
function ci(e, t) {
	if (!e || e.getAttribute("type") === "file") return !1;
	let n = e.closest(si);
	return n != t && I(t, n);
}
// ../../node_modules/.pnpm/@zag-js+file-upload@1.43.3/node_modules/@zag-js/file-upload/dist/file-upload.machine.mjs
var li = L({
	props({ props: e }) {
		return {
			minFileSize: 0,
			maxFileSize: 1e400,
			maxFiles: 1,
			allowDrop: !0,
			preventDocumentDrop: !0,
			defaultAcceptedFiles: [],
			...e
		};
	},
	initialState() {
		return "idle";
	},
	context({ prop: e, bindable: t, getContext: n }) {
		return {
			acceptedFiles: t(() => ({
				defaultValue: e("defaultAcceptedFiles"),
				value: e("acceptedFiles"),
				isEqual: (e, t) => e.length === t?.length && e.every((e, n) => X(e, t[n])),
				hash(e) {
					return e.map((e) => `${e.name}-${e.size}`).join(",");
				},
				onChange(t) {
					let r = n();
					e("onFileAccept")?.({ files: t }), e("onFileChange")?.({
						acceptedFiles: t,
						rejectedFiles: r.get("rejectedFiles")
					});
				}
			})),
			rejectedFiles: t(() => ({
				defaultValue: [],
				isEqual: (e, t) => e.length === t?.length && e.every((e, n) => X(e.file, t[n].file)),
				onChange(t) {
					let r = n();
					e("onFileReject")?.({ files: t }), e("onFileChange")?.({
						acceptedFiles: r.get("acceptedFiles"),
						rejectedFiles: t
					});
				}
			})),
			transforming: t(() => ({ defaultValue: !1 }))
		};
	},
	computed: {
		acceptAttr: ({ prop: e }) => function(e) {
			if (e != null) return typeof e == "string" ? e : Array.isArray(e) ? e.filter(lr).join(",") : Object.entries(e).reduce((e, [t, n]) => [
				...e,
				t,
				...n
			], []).filter(lr).join(",");
		}(e("accept")),
		multiple: ({ prop: e }) => e("maxFiles") > 1
	},
	watch({ track: e, context: t, action: n }) {
		e([() => t.hash("acceptedFiles")], () => {
			n(["syncInputElement"]);
		});
	},
	on: {
		"FILES.SET": { actions: ["setFiles"] },
		"FILE.SELECT": { actions: ["setEventFiles"] },
		"FILE.DELETE": { actions: ["removeFile"] },
		"FILES.CLEAR": { actions: ["clearFiles"] },
		"REJECTED_FILES.CLEAR": { actions: ["clearRejectedFiles"] }
	},
	effects: ["preventDocumentDrop"],
	states: {
		idle: { on: {
			OPEN: { actions: ["openFilePicker"] },
			"DROPZONE.CLICK": { actions: ["openFilePicker"] },
			"DROPZONE.FOCUS": { target: "focused" },
			"DROPZONE.DRAG_OVER": { target: "dragging" }
		} },
		focused: { on: {
			"DROPZONE.BLUR": { target: "idle" },
			OPEN: { actions: ["openFilePicker"] },
			"DROPZONE.CLICK": { actions: ["openFilePicker"] },
			"DROPZONE.DRAG_OVER": { target: "dragging" }
		} },
		dragging: { on: {
			"DROPZONE.DROP": {
				target: "idle",
				actions: ["setEventFiles"]
			},
			"DROPZONE.DRAG_LEAVE": { target: "idle" }
		} }
	},
	implementations: {
		effects: { preventDocumentDrop({ prop: e, scope: t }) {
			if (!e("preventDocumentDrop") || !e("allowDrop") || e("disabled")) return;
			let n = t.getDoc();
			return at(de(n, "dragover", (e) => {
				e?.preventDefault();
			}, !1), de(n, "drop", (e) => {
				I(((e) => e.getById(dr(e)))(t), b(e)) || e.preventDefault();
			}, !1));
		} },
		actions: {
			syncInputElement({ scope: e, context: t }) {
				queueMicrotask(() => {
					let n = ni(e);
					if (!n) return;
					{
						let e = t.get("acceptedFiles"), r = F(n);
						try {
							if ("DataTransfer" in r) {
								let t = new r.DataTransfer();
								e.forEach((e) => {
									t.items.add(e);
								}), n.files = t.files;
							}
						} catch {}
					}
					let r = e.getWin();
					n.dispatchEvent(new r.Event("change", { bubbles: !0 }));
				});
			},
			openFilePicker({ scope: e }) {
				h(() => {
					ni(e)?.click();
				});
			},
			setFiles(e) {
				let { computed: t, context: n, event: r } = e, { acceptedFiles: i, rejectedFiles: a } = ai(e, r.files);
				n.set("acceptedFiles", t("multiple") ? i : i.length > 0 ? [i[0]] : []), n.set("rejectedFiles", a);
			},
			setEventFiles(e) {
				let { computed: t, context: n, event: r, prop: i } = e, a = n.get("acceptedFiles"), o = n.get("rejectedFiles"), { acceptedFiles: s, rejectedFiles: c } = ai(e, r.files, a, o), l = (e) => {
					t("multiple") ? (n.set("acceptedFiles", (t) => [...t, ...e]), n.set("rejectedFiles", c)) : e.length ? (n.set("acceptedFiles", [e[0]]), n.set("rejectedFiles", c)) : c.length && (n.set("acceptedFiles", n.get("acceptedFiles")), n.set("rejectedFiles", c));
				}, u = i("transformFiles");
				u ? (n.set("transforming", !0), u(s).then(l).catch((e) => {
					K(`[zag-js/file-upload] error transforming files
${e}`);
				}).finally(() => {
					n.set("transforming", !1);
				})) : l(s);
			},
			removeFile({ context: e, event: t }) {
				if (t.itemType === "rejected") {
					let n = e.get("rejectedFiles").filter((e) => !X(e.file, t.file));
					e.set("rejectedFiles", n);
				} else {
					let n = e.get("acceptedFiles").filter((e) => !X(e, t.file));
					e.set("acceptedFiles", n);
				}
			},
			clearRejectedFiles({ context: e }) {
				e.set("rejectedFiles", []);
			},
			clearFiles({ context: e }) {
				e.set("acceptedFiles", []), e.set("rejectedFiles", []);
			}
		}
	}
}), 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/file-upload/use-file-upload.svelte.js
ui = (e) => {
	let t = tt(), n = rt(), r = ln(), i = k(() => {
		let i = st(e);
		return {
			ids: {
				label: r?.()?.ids.label,
				hiddenInput: r?.()?.ids.control
			},
			dir: n().dir,
			locale: n().locale,
			disabled: r?.()?.disabled,
			invalid: r?.()?.invalid,
			required: r?.()?.required,
			getRootNode: t().getRootNode,
			...i
		};
	}), a = nt(li, () => T(i)), o = k(() => function(e, t) {
		let { state: n, send: r, prop: i, computed: a, scope: o, context: s } = e, c = !!i("disabled"), l = !!i("readOnly"), u = !!i("required"), B = i("allowDrop"), f = H(oi, i("translations")), p = n.matches("dragging"), Y = n.matches("focused") && !c, Z = s.get("acceptedFiles"), g = i("maxFiles");
		return {
			dragging: p,
			focused: Y,
			disabled: c,
			readOnly: l,
			transforming: s.get("transforming"),
			maxFilesReached: Z.length >= g,
			remainingFiles: Math.max(0, g - Z.length),
			openFilePicker() {
				c || l || r({ type: "OPEN" });
			},
			deleteFile(e, t = $) {
				c || l || r({
					type: "FILE.DELETE",
					file: e,
					itemType: t
				});
			},
			acceptedFiles: Z,
			rejectedFiles: s.get("rejectedFiles"),
			setFiles(e) {
				c || l || r({
					type: "FILES.SET",
					files: e,
					count: e.length
				});
			},
			clearRejectedFiles() {
				c || l || r({ type: "REJECTED_FILES.CLEAR" });
			},
			clearFiles() {
				c || l || r({ type: "FILES.CLEAR" });
			},
			getFileSize(e) {
				return sn(e.size, i("locale"));
			},
			createFileUrl(e, t) {
				let n = o.getWin(), r = n.URL.createObjectURL(e);
				return t(r), () => n.URL.revokeObjectURL(r);
			},
			setClipboardFiles(e) {
				if (c || l) return !1;
				let t = Array.from(e?.items ?? []).reduce((e, t) => {
					if (t.kind !== "file") return e;
					let n = t.getAsFile();
					return n ? [...e, n] : e;
				}, []);
				return t.length ? (r({
					type: "FILE.SELECT",
					files: t
				}), !0) : !1;
			},
			getRootProps() {
				return t.element({
					...m.root.attrs,
					dir: i("dir"),
					id: dr(o),
					"data-disabled": V(c),
					"data-readonly": V(l),
					"data-dragging": V(p)
				});
			},
			getDropzoneProps(e = {}) {
				return t.element({
					...m.dropzone.attrs,
					dir: i("dir"),
					id: ei(o),
					tabIndex: c || l || e.disableClick ? void 0 : 0,
					role: e.disableClick ? "application" : "button",
					"aria-label": f.dropzone,
					"aria-disabled": c || l || void 0,
					"data-invalid": V(i("invalid")),
					"data-disabled": V(c),
					"data-readonly": V(l),
					"data-dragging": V(p),
					onKeyDown(t) {
						if (c || l || t.defaultPrevented) return;
						let n = b(t);
						I(t.currentTarget, n) && (ci(n, t.currentTarget) || e.disableClick || (t.key === "Enter" || t.key === " ") && r({
							type: "DROPZONE.CLICK",
							src: "keydown"
						}));
					},
					onClick(t) {
						if (c || l || t.defaultPrevented || e.disableClick) return;
						let n = b(t);
						I(t.currentTarget, n) && (ci(n, t.currentTarget) || (t.currentTarget.localName === "label" && t.preventDefault(), r({ type: "DROPZONE.CLICK" })));
					},
					onDragOver(e) {
						if (c || l || !B) return;
						e.preventDefault(), e.stopPropagation();
						try {
							e.dataTransfer.dropEffect = "copy";
						} catch {}
						if (!ii(e)) return;
						let t = e.dataTransfer.items.length;
						r({
							type: "DROPZONE.DRAG_OVER",
							count: t
						});
					},
					onDragLeave(e) {
						c || l || B && (I(e.currentTarget, e.relatedTarget) || r({ type: "DROPZONE.DRAG_LEAVE" }));
					},
					onDrop(e) {
						c || l || (B && (e.preventDefault(), e.stopPropagation()), ii(e) && sr(e.dataTransfer.items, i("directory")).then((e) => {
							r({
								type: "DROPZONE.DROP",
								files: P(e)
							});
						}));
					},
					onFocus() {
						c || l || r({ type: "DROPZONE.FOCUS" });
					},
					onBlur() {
						c || l || r({ type: "DROPZONE.BLUR" });
					}
				});
			},
			getTriggerProps() {
				return t.button({
					...m.trigger.attrs,
					dir: i("dir"),
					id: ((e) => e.ids?.trigger ?? `file:${e.id}:trigger`)(o),
					disabled: c || l,
					"data-disabled": V(c),
					"data-readonly": V(l),
					"data-invalid": V(i("invalid")),
					type: "button",
					onClick(e) {
						c || l || (I(ri(o), e.currentTarget) && e.stopPropagation(), r({ type: "OPEN" }));
					}
				});
			},
			getHiddenInputProps() {
				return t.input({
					id: ti(o),
					tabIndex: -1,
					disabled: c || l,
					type: "file",
					required: i("required"),
					capture: i("capture"),
					name: i("name"),
					accept: a("acceptAttr"),
					webkitdirectory: i("directory") ? "" : void 0,
					multiple: a("multiple") || i("maxFiles") > 1,
					"aria-hidden": !0,
					onClick(e) {
						e.stopPropagation(), e.currentTarget.value = "";
					},
					onInput(e) {
						if (c || l) return;
						let { files: t } = e.currentTarget;
						r({
							type: "FILE.SELECT",
							files: t ? Array.from(t) : []
						});
					},
					style: tn
				});
			},
			getItemGroupProps(e = {}) {
				let { type: n = $ } = e;
				return t.element({
					...m.itemGroup.attrs,
					dir: i("dir"),
					"data-disabled": V(c),
					"data-type": n
				});
			},
			getItemProps(e) {
				let { file: n, type: r = $ } = e;
				return t.element({
					...m.item.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.item?.(t) ?? `file:${e.id}:item:${t}`)(o, Q(n)),
					"data-disabled": V(c),
					"data-type": r
				});
			},
			getItemNameProps(e) {
				let { file: n, type: r = $ } = e;
				return t.element({
					...m.itemName.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.itemName?.(t) ?? `file:${e.id}:item-name:${t}`)(o, Q(n)),
					"data-disabled": V(c),
					"data-type": r
				});
			},
			getItemSizeTextProps(e) {
				let { file: n, type: r = $ } = e;
				return t.element({
					...m.itemSizeText.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.itemSizeText?.(t) ?? `file:${e.id}:item-size:${t}`)(o, Q(n)),
					"data-disabled": V(c),
					"data-type": r
				});
			},
			getItemPreviewProps(e) {
				let { file: n, type: r = $ } = e;
				return t.element({
					...m.itemPreview.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.itemPreview?.(t) ?? `file:${e.id}:item-preview:${t}`)(o, Q(n)),
					"data-disabled": V(c),
					"data-type": r
				});
			},
			getItemPreviewImageProps(e) {
				let { file: n, url: r, type: i = $ } = e;
				if (!n.type.startsWith("image/")) throw Error("Preview Image is only supported for image files");
				return t.img({
					...m.itemPreviewImage.attrs,
					alt: f.itemPreview?.(n),
					src: r,
					"data-disabled": V(c),
					"data-type": i
				});
			},
			getItemDeleteTriggerProps(e) {
				let { file: n, type: a = $ } = e;
				return t.button({
					...m.itemDeleteTrigger.attrs,
					dir: i("dir"),
					id: ((e, t) => e.ids?.itemDeleteTrigger?.(t) ?? `file:${e.id}:item-delete:${t}`)(o, Q(n)),
					type: "button",
					disabled: c || l,
					"data-disabled": V(c),
					"data-readonly": V(l),
					"data-type": a,
					"aria-label": f.deleteFile?.(n),
					onClick() {
						c || l || r({
							type: "FILE.DELETE",
							file: n,
							itemType: a
						});
					}
				});
			},
			getLabelProps() {
				return t.label({
					...m.label.attrs,
					dir: i("dir"),
					id: ((e) => e.ids?.label ?? `file:${e.id}:label`)(o),
					htmlFor: ti(o),
					"data-disabled": V(c),
					"data-invalid": V(i("invalid")),
					"data-required": V(u)
				});
			},
			getClearTriggerProps() {
				return t.button({
					...m.clearTrigger.attrs,
					dir: i("dir"),
					type: "button",
					disabled: c || l,
					hidden: Z.length === 0,
					"data-disabled": V(c),
					"data-readonly": V(l),
					onClick(e) {
						e.defaultPrevented || c || l || r({ type: "FILES.CLEAR" });
					}
				});
			}
		};
	}(a, d));
	return () => T(o);
}, 
// ../../node_modules/.pnpm/@ark-ui+svelte@5.24.2_svelte@5.57.1/node_modules/@ark-ui/svelte/dist/components/file-upload/file-upload-root-provider.svelte
di = /* @__PURE__ */ new Set([
	"$$slots",
	"$$events",
	"$$legacy",
	"$$host",
	"ref",
	"value"
]);
function ea(e, t) {
	S(t, !0);
	let n = g(t, "ref", 15, null), r = g(t, "value", 7), i = v(t, di), a = k(() => G(r()().getRootProps(), i));
	return un(() => r()()), z(e, y({ as: "div" }, () => T(a), {
		get ref() {
			return n();
		},
		set ref(e) {
			n(e);
		}
	})), o({
		get ref() {
			return n();
		},
		set ref(e = null) {
			n(e), c();
		},
		get value() {
			return r();
		},
		set value(e) {
			r(e), c();
		}
	});
}
r(ea, {
	ref: {},
	value: {}
}, [], [], { mode: "open" });
// src/kit/FileUpload.svelte
var ta = /* @__PURE__ */ e({ default: () => is }), na = (e, t = s) => {
	var n = la(), r = E(n), i = (e) => {
		var t = oa();
		x(2), p(e, t);
	}, o = (e) => {
		var n = ca(), r = A(C(n), 2), i = (e) => {
			var t = sa();
			x(2), p(e, t);
		};
		f(r, (e) => {
			t() === "text" && e(i);
		}), p(e, n);
	};
	f(r, (e) => {
		t() === "image" ? e(i) : e(o, -1);
	}), a(n), p(e, n);
}, ra = [], ia = 5e3;
function aa(e) {
	let t = e.split(".").pop()?.toLowerCase() ?? "";
	return [
		"pdf",
		"doc",
		"docx",
		"txt"
	].includes(t) ? "text" : [
		"jpg",
		"jpeg",
		"png",
		"gif",
		"webp"
	].includes(t) ? "image" : "file";
}
var oa = t("<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" ry=\"2\"></rect><circle cx=\"9\" cy=\"9\" r=\"2\"></circle><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"></path>", 1), sa = t("<path d=\"M10 9H8\"></path><path d=\"M16 13H8\"></path><path d=\"M16 17H8\"></path>", 1), ca = t("<path d=\"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z\"></path><path d=\"M14 2v4a2 2 0 0 0 2 2h4\"></path><!>", 1), la = t("<svg part=\"icon\" viewBox=\"0 0 24 24\" width=\"14\" height=\"14\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><!></svg>"), ua = n("<span id=\"af-described\" hidden=\"\"> </span>"), da = n("<span id=\"af-lead\" hidden=\"\"> </span>"), eo = n("<svg class=\"glyph svelte-19e4ssx\" viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12\"></path><path d=\"m17 8-5-5-5 5\"></path><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"></path></svg> <span class=\"lead svelte-19e4ssx\"> <span part=\"trigger\"> </span><!></span> <span part=\"hint\" id=\"af-hint\"> </span>", 1), to = n("<a class=\"thumb svelte-19e4ssx\" target=\"_blank\" rel=\"noopener\" tabindex=\"-1\" aria-hidden=\"true\"><img part=\"preview\" alt=\"\"/></a>"), no = n("<img part=\"preview\" alt=\"\"/>"), ro = n("<a part=\"name\" class=\"name svelte-19e4ssx\" target=\"_blank\" rel=\"noopener\"> </a>"), io = n("<span part=\"name\" class=\"name svelte-19e4ssx\"> </span>"), ao = n("<span part=\"size\"> </span>"), oo = n("<div part=\"progress\" role=\"progressbar\" aria-valuemin=\"0\" aria-valuemax=\"100\"><div class=\"fill svelte-19e4ssx\"></div></div>"), so = n("<span part=\"status\"> </span>"), co = n("<button type=\"button\" part=\"remove\"><svg viewBox=\"0 0 24 24\" width=\"12\" height=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6h18\"></path><path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\"></path><path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\"></path><line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\"></line><line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\"></line></svg></button>"), lo = n("<li part=\"item\"><!> <!> <!> <!> <!></li>"), uo = n("<ul part=\"list\"></ul>"), es = n("<p class=\"none svelte-19e4ssx\"> </p>"), ts = n("<div class=\"af-kit upload svelte-19e4ssx\"><!> <!> <!> <div part=\"notice\" role=\"status\" aria-live=\"polite\"><!></div> <!></div>"), ns = n("<!> <!>", 1), rs = {
	hash: "svelte-19e4ssx",
	code: ":host {display:block;}.upload.svelte-19e4ssx {display:flex;flex-direction:column;gap:8px;font-size:12px;line-height:1.5;--fu-edge: color-mix(in oklab, var(--k-fg) calc(15% + var(--k-dark, 0) * 6%), var(--k-surface));--fu-soft: color-mix(in oklab, var(--k-muted) calc(60% + var(--k-dark, 0) * 25%), var(--k-surface));}.upload.svelte-19e4ssx > .root {display:contents;}[part~='dropzone'] {display:flex;box-sizing:border-box;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:16px 12px;border:2px dashed var(--fu-edge);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:color-mix(in oklab, var(--k-muted-bg) 40%, transparent);text-align:center;outline:none;cursor:pointer;transition-property:color, background-color, border-color, box-shadow;transition-duration:150ms;transition-timing-function:cubic-bezier(0.4, 0, 0.2, 1);}\n  @media (hover: hover) {[part~='dropzone']:hover {border-color:var(--fu-soft);} }[part~='dropzone'][data-dragging] {border-color:color-mix(in oklab, var(--k-primary) 60%, var(--k-surface));background-color:color-mix(in oklab, var(--k-primary) 4%, transparent);}[part~='dropzone'][data-invalid] {border-color:var(--k-danger);}[part~='dropzone']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='dropzone'][data-disabled] {opacity:0.5;cursor:not-allowed;}.glyph.svelte-19e4ssx {flex:none;color:var(--fu-soft);}.lead.svelte-19e4ssx {color:var(--k-fg);}[part~='trigger'] {margin-left:4px;color:var(--k-primary);font-weight:500;}\n  @media (hover: hover) {[part~='dropzone']:not([data-disabled]) [part~='trigger']:hover {text-decoration-line:underline;} }[part~='hint'] {color:var(--k-muted);font-size:10px;}[part~='notice'] {color:var(--k-danger);font-size:11.5px;}[part~='notice']:empty {margin-top:-8px;}[part~='list'] {box-sizing:border-box;margin:0;padding:0;border:1px solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:var(--k-surface);list-style:none;}[part~='item'] {display:flex;box-sizing:border-box;align-items:center;gap:8px;padding:8px 12px;}[part~='item'] + [part~='item'] {border-top:1px solid var(--k-line);}[part~='icon'] {flex:none;width:14px;height:14px;color:var(--k-muted);}.thumb.svelte-19e4ssx {display:block;flex:none;}[part~='preview'] {display:block;box-sizing:border-box;flex:none;width:32px;height:32px;border:1px solid var(--k-line);border-radius:0.25rem;background-color:var(--k-surface);object-fit:cover;}.name.svelte-19e4ssx {flex:1 1 0%;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}a.name.svelte-19e4ssx {color:var(--k-primary);font-weight:500;text-decoration-line:none;border-radius:2px;outline:none;}\n  @media (hover: hover) {a.name.svelte-19e4ssx:hover {text-decoration-line:underline;} }a.name.svelte-19e4ssx:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='size'] {flex:none;color:var(--fu-soft);font-size:10px;}[part~='progress'] {position:relative;flex:none;width:64px;height:6px;overflow:hidden;border-radius:calc(infinity * 1px);background-color:color-mix(in oklab, var(--k-primary) 20%, transparent);}.fill.svelte-19e4ssx {width:100%;height:100%;background-color:var(--k-primary);transition:transform 150ms cubic-bezier(0.4, 0, 0.2, 1);}[part~='status'] {flex:none;color:var(--k-danger);font-size:10px;}[part~='remove'] {display:flex;box-sizing:border-box;flex:none;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:0.25rem;background:none;color:var(--fu-soft);outline:none;cursor:pointer;}\n  @media (hover: hover) {[part~='remove']:not(:disabled):hover {background-color:color-mix(in oklab, var(--k-danger) 6%, var(--k-surface));color:var(--k-danger);} }[part~='remove']:focus-visible {box-shadow:0 0 0 3px var(--k-focus-ring);}[part~='remove']:disabled {opacity:0.5;cursor:not-allowed;}.none.svelte-19e4ssx {box-sizing:border-box;margin:0;padding:8px 12px;border:1px solid var(--k-line);border-radius:max(0px, calc(var(--k-radius) - 2px));background-color:var(--k-surface);color:var(--fu-soft);font-size:11.5px;font-style:italic;}\n  @media (prefers-reduced-motion: reduce) {[part~='dropzone'], .fill.svelte-19e4ssx {transition:none;} }\n  @media (forced-colors: active) {[part~='dropzone']:focus-visible, a.name.svelte-19e4ssx:focus-visible, [part~='remove']:focus-visible {outline:2px solid;outline-offset:2px;}\n  }"
};
function is(e, t) {
	let n = ee();
	S(t, !0), i(e, rs);
	let r = g(t, "items", 23, () => []), s = g(t, "accept", 7, null), O = g(t, "multiple", 7, !1), x = g(t, "replace", 7, !1), w = g(t, "label", 7, null), v = g(t, "maxFiles", 7, null), y = g(t, "disabled", 7, !1), M = g(t, "locale", 7, null), I = g(t, "strings", 7, null), P = g(t, "name", 7, null), F = g(t, "required", 7, !1), N = g(t, "readonly", 7, !1), L = g(t, "description", 7, null), b = g(t, "error", 7, null), z = g(t, "invalid", 7, !1), d = t.$$host, V = k(() => se(M(), I() ?? void 0)), H = k(() => r() ?? []), de = k(() => v() != null && Number(v()) >= 1), h = k(() => T(de) ? Math.floor(Number(v())) : O() ? 1e400 : 1), et = k(() => T(h) > 1 ? T(V).dropFiles : T(V).dropFile), tt = k(() => !!x() && T(h) === 1), nt = k(() => `${T(et)} ${T(V).browse}`), rt = ae(!1), it = k(() => !!y() || T(rt)), at = k(() => [L(), b()].filter(Boolean).join(" ")), W = ae(null), G = ae(null), K = ae(""), st;
	async function q(e) {
		clearTimeout(st), T(K) === e && (j(K, ""), await re()), j(K, e, !0), st = setTimeout(() => j(K, ""), ia);
	}
	_(() => () => clearTimeout(st));
	let J = null;
	function lt() {
		return J || (J = {
			accepted: [],
			rejected: []
		}, queueMicrotask(ut)), J;
	}
	function ut() {
		let { accepted: e, rejected: t } = J;
		if (J = null, T(G) && (T(G).value = ""), t.length && tn().clearRejectedFiles(), (T(de) && !T(tt) ? T(H).filter((e) => e.status !== "failed").length : 0) + (e.length + t.filter((e) => !e.errors.includes("FILE_EXISTS")).length) > T(h)) {
			q(T(h) === 1 ? T(V).oneFileOnly : ce(T(V).fileCountRefused, { max: T(h) }));
			return;
		}
		let n = t.find((e) => e.errors.includes("FILE_INVALID_TYPE"));
		if (n) {
			q(ce(T(V).fileTypeRefused, { name: n.file.name }));
			return;
		}
		let r = t.find((e) => e.errors.includes("FILE_EXISTS"));
		r && q(ce(T(V).fileDuplicate, { name: r.file.name })), e.length && ue(d, "files-add", { files: e });
	}
	let tn = ui(() => ({
		id: n,
		getRootNode: () => d.shadowRoot,
		accept: s() || void 0,
		maxFiles: T(h),
		disabled: T(it),
		readOnly: !!N(),
		invalid: !!z(),
		acceptedFiles: ra,
		preventDocumentDrop: !1,
		translations: { dropzone: w() || T(nt) },
		onFileAccept: (e) => {
			e.files.length && lt().accepted.push(...e.files);
		},
		onFileReject: (e) => {
			e.files.length && lt().rejected.push(...e.files);
		}
	}));
	_(() => {
		let e = T(W);
		if (!e || !(T(it) || N())) return;
		let t = (e) => e.preventDefault();
		return e.addEventListener("dragover", t), e.addEventListener("drop", t), () => {
			e.removeEventListener("dragover", t), e.removeEventListener("drop", t);
		};
	});
	let nn = k(() => ct(M())), rn = (e) => Math.min(100, Math.max(0, Number(e.progress) || 0));
	_(() => {
		let e = T(H).filter((e) => e.status === "done").map((e) => e.id), t = !!F() && e.length === 0;
		dt(d, {
			name: P(),
			value: e,
			validity: t ? { valueMissing: !0 } : {},
			message: t ? oe(T(V), "valueMissing") : "",
			anchor: T(W)
		});
	}), en(d, {
		reset() {},
		disabled(e) {
			j(rt, e, !0);
		}
	});
	var an = {
		get items() {
			return r();
		},
		set items(e = []) {
			r(e), c();
		},
		get accept() {
			return s();
		},
		set accept(e = null) {
			s(e), c();
		},
		get multiple() {
			return O();
		},
		set multiple(e = !1) {
			O(e), c();
		},
		get replace() {
			return x();
		},
		set replace(e = !1) {
			x(e), c();
		},
		get label() {
			return w();
		},
		set label(e = null) {
			w(e), c();
		},
		get maxFiles() {
			return v();
		},
		set maxFiles(e = null) {
			v(e), c();
		},
		get disabled() {
			return y();
		},
		set disabled(e = !1) {
			y(e), c();
		},
		get locale() {
			return M();
		},
		set locale(e = null) {
			M(e), c();
		},
		get strings() {
			return I();
		},
		set strings(e = null) {
			I(e), c();
		},
		get name() {
			return P();
		},
		set name(e = null) {
			P(e), c();
		},
		get required() {
			return F();
		},
		set required(e = !1) {
			F(e), c();
		},
		get readonly() {
			return N();
		},
		set readonly(e = !1) {
			N(e), c();
		},
		get description() {
			return L();
		},
		set description(e = null) {
			L(e), c();
		},
		get error() {
			return b();
		},
		set error(e = null) {
			b(e), c();
		},
		get invalid() {
			return z();
		},
		set invalid(e = !1) {
			z(e), c();
		}
	}, on = ns(), sn = C(on);
	le(sn, {});
	var cn = A(sn, 2);
	return ot(cn, {
		value: () => d.shadowRoot,
		children: (e, t) => {
			var n = ts(), r = E(n), i = (e) => {
				var t = ua(), n = R(t, !0);
				D(() => Y(n, T(at))), p(e, t);
			};
			f(r, (e) => {
				T(at) && e(i);
			});
			var o = A(r, 2), s = (e) => {
				var t = da(), n = R(t, !0);
				D(() => Y(n, T(nt))), p(e, t);
			};
			f(o, (e) => {
				w() && e(s);
			});
			var c = A(o, 2);
			l(c, () => ea, (e, t) => {
				t(e, {
					get value() {
						return tn;
					},
					class: "root",
					children: (e, t) => {
						var n = Z(), r = C(n), i = (e) => {
							var t = Z(), n = C(t);
							{
								let e = k(() => [
									w() ? "af-lead" : "",
									"af-hint",
									T(at) ? "af-described" : ""
								].filter(Boolean).join(" "));
								l(n, () => tr, (t, n) => {
									n(t, {
										part: "dropzone",
										get "aria-describedby"() {
											return T(e);
										},
										get ref() {
											return T(W);
										},
										set ref(e) {
											j(W, e, !0);
										},
										children: (e, t) => {
											var n = eo(), r = A(C(n), 2), i = E(r, !0), o = A(i), s = R(o, !0), c = A(o);
											l(c, () => rr, (e, t) => {
												t(e, {
													get ref() {
														return T(G);
													},
													set ref(e) {
														j(G, e, !0);
													}
												});
											}), a(r);
											var u = A(r, 2), B = R(u, !0);
											D(() => {
												Y(i, T(et)), Y(s, T(V).browse), Y(B, T(h) > 1 ? T(V).multipleAllowed : T(V).oneFileOnly);
											}), p(e, n);
										},
										$$slots: { default: !0 }
									});
								});
							}
							p(e, t);
						};
						f(r, (e) => {
							N() || e(i);
						}), p(e, n);
					},
					$$slots: { default: !0 }
				});
			});
			var g = A(c, 2), _ = E(g), ee = (e) => {
				var t = ie();
				D(() => Y(t, T(K))), p(e, t);
			};
			f(_, (e) => {
				T(K) && e(ee);
			}), a(g);
			var O = A(g, 2), x = (e) => {
				var t = uo();
				B(t, 21, () => T(H), (e) => e.id, (e, t) => {
					let n = k(() => T(nn)(T(t).size));
					var r = lo(), i = E(r), o = (e) => {
						var n = Z(), r = C(n), i = (e) => {
							var n = to(), r = R(n);
							D(() => {
								u(n, "href", T(t).href), u(r, "src", T(t).preview);
							}), p(e, n);
						}, a = (e) => {
							var n = no();
							D(() => u(n, "src", T(t).preview)), p(e, n);
						};
						f(r, (e) => {
							T(t).href ? e(i) : e(a, -1);
						}), p(e, n);
					}, s = (e) => {
						{
							let n = k(() => aa(T(t).name));
							na(e, () => T(n));
						}
					};
					f(i, (e) => {
						T(t).preview ? e(o) : e(s, -1);
					});
					var c = A(i, 2), l = (e) => {
						var n = ro(), r = R(n, !0);
						D(() => {
							u(n, "href", T(t).href), Y(r, T(t).name);
						}), p(e, n);
					}, B = (e) => {
						var n = io(), r = R(n, !0);
						D(() => Y(r, T(t).name)), p(e, n);
					};
					f(c, (e) => {
						T(t).href ? e(l) : e(B, -1);
					});
					var g = A(c, 2), _ = (e) => {
						var t = ao(), r = R(t, !0);
						D(() => Y(r, T(n))), p(e, t);
					};
					f(g, (e) => {
						T(n) && e(_);
					});
					var ee = A(g, 2), O = (e) => {
						var n = oo(), r = R(n);
						D((e, t) => {
							u(n, "aria-valuenow", e), u(n, "aria-label", T(V).uploading), te(r, `transform: translateX(-${t ?? ""}%)`);
						}, [() => rn(T(t)), () => 100 - rn(T(t))]), p(e, n);
					}, x = (e) => {
						var n = so(), r = R(n, !0);
						D(() => {
							u(n, "title", T(t).error || void 0), Y(r, T(V).uploadFailed);
						}), p(e, n);
					};
					f(ee, (e) => {
						T(t).status === "uploading" ? e(O) : T(t).status === "failed" && e(x, 1);
					});
					var S = A(ee, 2), w = (e) => {
						var n = co();
						D(() => {
							u(n, "aria-label", `${T(V).removeFile ?? ""}: ${T(t).name ?? ""}`), n.disabled = T(it) || T(t).status === "uploading";
						}), ne("click", n, () => ue(d, "remove", { id: T(t).id })), p(e, n);
					};
					f(S, (e) => {
						N() || e(w);
					}), a(r), D(() => u(r, "data-status", T(t).status)), p(e, r);
				}), a(t), p(e, t);
			}, S = (e) => {
				var t = es(), n = R(t, !0);
				D(() => Y(n, T(V).noFiles)), p(e, t);
			};
			f(O, (e) => {
				T(H).length ? e(x) : N() && e(S, 1);
			}), a(n), p(e, n);
		},
		$$slots: { default: !0 }
	}), p(e, on), o(an);
}
w(["click"]), r(is, {
	items: { type: "Array" },
	accept: {
		attribute: "accept",
		type: "String"
	},
	multiple: {
		attribute: "multiple",
		type: "Boolean"
	},
	replace: {
		attribute: "replace",
		type: "Boolean"
	},
	label: {
		attribute: "label",
		type: "String"
	},
	maxFiles: {
		attribute: "max-files",
		type: "Number"
	},
	disabled: {
		attribute: "disabled",
		reflect: !0,
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" },
	name: {
		attribute: "name",
		reflect: !0,
		type: "String"
	},
	required: {
		attribute: "required",
		type: "Boolean"
	},
	readonly: {
		attribute: "readonly",
		reflect: !0,
		type: "Boolean"
	},
	description: {
		attribute: "description",
		type: "String"
	},
	error: {
		attribute: "error",
		type: "String"
	},
	invalid: {
		attribute: "invalid",
		type: "Boolean"
	}
}, [], [], { mode: "open" }, (e) => class extends ut(e) {
	focus(e) {
		let t = this.shadowRoot?.querySelector("[part~=\"dropzone\"]");
		t ? t.focus(e) : super.focus(e);
	}
});
export { ut as a, tn as i, ta as n, en as o, ln as r, dt as s, is as t };
