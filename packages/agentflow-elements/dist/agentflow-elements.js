import { A as s, Ct as S, D as k, I as ne, M as i, Mt as a, Ot as o, Q as e, S as c, St as l, T as u, U as d, V as f, W as p, X as m, Y as h, Z as g, _, _t as v, b as y, ct as b, dt as x, g as t, gt as C, h as w, ht as T, it as ee, k as E, kt as te, m as D, mt as O, n, nt as r, ot as A, pt as j, r as M, rt as N, st as P, t as F, tt as re, ut as I, w as L, wt as R, x as z, xt as B, yt as V, z as H } from "./chunks/version-DACXlq0M.js";
import { n as U, t as W } from "./chunks/format-Dy2wSa3S.js";
// ../agentflow-sdk/dist/errors.js
var ie = class extends Error {
	status;
	code;
	detail;
	requestId;
	fieldErrors;
	constructor(e, t, n, r, i) {
		super(n ? `${t}: ${n}` : t), this.status = e, this.code = t, this.detail = n, this.requestId = r, this.fieldErrors = i, this.name = "AgentFlowError";
	}
};
async function G(e) {
	let { data: t, error: n, response: r } = await e;
	if (r.ok && n === void 0) return t;
	let i = n ?? {};
	throw new ie(r.status, i.type ?? `HTTP_${r.status}`, i.detail, i.request_id, i.field_errors ?? void 0);
}
// ../agentflow-sdk/dist/app/version.js
var K = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+[0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*)?$/;
function q(e) {
	let t = typeof e == "string" ? K.exec(e) : null, n = t ? [
		Number(t[1]),
		Number(t[2]),
		Number(t[3])
	] : [];
	if (!t || !n.every(Number.isSafeInteger)) throw TypeError(`not a version: ${e}`);
	return {
		core: n,
		pre: t[4] ? t[4].split(".") : []
	};
}
var J = /^\d+$/;
function ae(e, t) {
	let n = J.test(e), r = J.test(t);
	return n && r ? Math.sign(Number(e) - Number(t)) : n ? -1 : r ? 1 : e < t ? -1 : +(e > t);
}
function oe(e, t) {
	let n = q(e), r = q(t);
	for (let e = 0; e < 3; e++) if (n.core[e] !== r.core[e]) return n.core[e] < r.core[e] ? -1 : 1;
	if (n.pre.length === 0 || r.pre.length === 0) return Math.sign(r.pre.length - n.pre.length);
	for (let e = 0; e < Math.min(n.pre.length, r.pre.length); e++) {
		let t = ae(n.pre[e], r.pre[e]);
		if (t !== 0) return t;
	}
	return Math.sign(n.pre.length - r.pre.length);
}
var Y = [
	"own",
	"bound",
	"exported"
], X = /* @__PURE__ */ new WeakMap();
function se(e, t = {}) {
	let n = X.get(e);
	return n || (n = function(e, t) {
		let n = null, r = !1, i = null, a = -1, o = 0, s = /* @__PURE__ */ new Set(), c = (e) => void e.catch(() => {});
		function l(t = !1) {
			if (i) return i;
			let u = (async () => {
				await Promise.resolve();
				try {
					let t = await G(e.GET("/app/objects"));
					o = Date.now();
					let i = null;
					if (t.revision >= (n?.revision ?? -1) && (t.revision !== n?.revision && (i = t), n = t), r = a > (n?.revision ?? -1), i) for (let e of [...s]) try {
						e(i);
					} catch (e) {
						console.error("getAppObjects: a subscriber threw", e);
					}
					return n ?? t;
				} finally {
					i = null, !t && r && s.size > 0 && c(l(!0));
				}
			})();
			return i = u, u;
		}
		w(e)?.listen((e) => {
			a = Math.max(a, e), n && e > n.revision && (r = !0, s.size > 0 && c(l()));
		});
		let u = () => {
			globalThis.document?.visibilityState === "visible" && Date.now() - o >= t && c(l());
		};
		function d(e, t) {
			if (!n) throw Error("getAppObjects: call load() first");
			let r = n.objects.filter((t) => t.logical_key === e);
			if (t?.source) return r.find((e) => e.source === t.source) ?? null;
			for (let e of Y) {
				let t = r.find((t) => t.source === e);
				if (t) return t;
			}
			return null;
		}
		return {
			get current() {
				return n;
			},
			load: () => n && !r ? Promise.resolve(n) : l(),
			async refresh() {
				return i && await i.catch(() => {}), l();
			},
			find: d,
			id(e, t) {
				let n = d(e, t);
				return n && n.state !== "off" ? n.id : null;
			},
			satisfies(e, t, n) {
				oe(t, t);
				let r = d(e, n);
				if (!r || r.state === "off" || r.contract_version == null) return !1;
				try {
					return oe(r.contract_version, t) >= 0;
				} catch {
					return !1;
				}
			},
			subscribe(e) {
				return s.add(e), s.size === 1 && t > 0 && globalThis.document?.addEventListener("visibilitychange", u), () => {
					s.delete(e), s.size === 0 && globalThis.document?.removeEventListener("visibilitychange", u);
				};
			}
		};
	}(e, t.recheckAfterMs ?? 3e4), X.set(e, n)), n;
}
// ../agentflow-sdk/dist/actions.js
function ce(e, t) {
	let n = {}, r = [], i = [];
	for (let a of e.input_map ?? []) {
		if (a.to === "subject" || !a.to.startsWith("params.")) continue;
		let e = a.to.slice(7);
		if (a.from === "default") {
			i.push(e);
			continue;
		}
		let o = a.from === "record.id" ? t.id : a.from.startsWith("record.") ? t.body[a.from.slice(7)] : void 0;
		o !== void 0 && (n[e] = o, r.push(e));
	}
	return {
		subject: {
			kind: "record",
			record_id: t.id
		},
		params: n,
		contextKeys: r,
		defaultKeys: i
	};
}
function le(e, t, n = []) {
	let r = e.form_definition_id ? new Set(n) : /* @__PURE__ */ new Set([...t, ...n]);
	return e.params_slots.map((e) => e.key).filter((e) => !r.has(e));
}
// ../agentflow-sdk/dist/paginate.js
async function* Z(e) {
	let t = /* @__PURE__ */ new Set(), n;
	do {
		let r = await e(n);
		if (yield* r.items, (n = r.next_cursor ?? void 0) !== void 0 && t.has(n)) break;
		n !== void 0 && t.add(n);
	} while (n);
}
async function ue(e) {
	let t = e.createReader(), n = [];
	for (;;) {
		let e = await new Promise((e, n) => t.readEntries(e, n));
		if (e.length === 0) return n;
		n.push(...e);
	}
}
async function Q(e, t, n) {
	if (e.isFile) return [{
		path: t,
		file: await n(() => new Promise((t, n) => e.file(t, n)))
	}];
	let r = await n(() => ue(e));
	return (await Promise.all(r.map((e) => Q(e, t ? `${t}/${e.name}` : e.name, n)))).flat();
}
var de = /* @__PURE__ */ new Set([
	".ds_store",
	"thumbs.db",
	"desktop.ini"
]), et = (e) => de.has(e.slice(e.lastIndexOf("/") + 1).toLowerCase());
async function tt(e) {
	let t = function(e) {
		let t = 0, n = null, r = [];
		return async (i) => {
			t < e ? t++ : await new Promise((e) => r.push(e));
			try {
				if (n) throw n.error;
				return await i();
			} catch (e) {
				throw n ??= { error: e }, e;
			} finally {
				let e = r.shift();
				e ? e() : t--;
			}
		};
	}(8);
	return (await Promise.all(e.map(async (n) => {
		if ("isDirectory" in n) return Q(n, e.length === 1 && n.isDirectory ? "" : n.name, t);
		let r = n.webkitRelativePath.indexOf("/");
		return [{
			path: r < 0 ? n.name : n.webkitRelativePath.slice(r + 1),
			file: n
		}];
	}))).flat().filter(({ path: e }) => !et(e));
}
// ../agentflow-sdk/dist/activity/index.js
async function nt(e, t) {
	let n = {};
	return t.kinds && t.kinds.length > 0 && (n.kinds = t.kinds.join(",")), t.cursor && (n.cursor = t.cursor), t.limit !== void 0 && (n.limit = t.limit), G(e.GET("/entities/{entity_id}/records/{record_id}/activity", { params: {
		path: {
			entity_id: t.entity_id,
			record_id: t.record_id
		},
		query: n
	} }));
}
// ../agentflow-sdk/dist/comments/index.js
async function rt(e, t) {
	let n = {};
	return t.cursor && (n.cursor = t.cursor), t.before && (n.before = t.before), t.limit !== void 0 && (n.limit = t.limit), G(e.GET("/entities/{entity_id}/records/{record_id}/comments", { params: {
		path: {
			entity_id: t.entity_id,
			record_id: t.record_id
		},
		query: n
	} }));
}
async function it(e, t) {
	let n = { body: t.body };
	return t.attachment_ids && (n.attachment_ids = t.attachment_ids), G(e.POST("/entities/{entity_id}/records/{record_id}/comments", {
		params: {
			path: {
				entity_id: t.entity_id,
				record_id: t.record_id
			},
			header: { "Idempotency-Key": t.idempotency_key }
		},
		body: n
	}));
}
async function at(e, t) {
	let n = {};
	return t.body !== void 0 && (n.body = t.body), t.attachment_ids !== void 0 && (n.attachment_ids = t.attachment_ids), G(e.PATCH("/entities/{entity_id}/records/{record_id}/comments/{comment_id}", {
		params: {
			path: {
				entity_id: t.entity_id,
				record_id: t.record_id,
				comment_id: t.comment.id
			},
			header: { "If-Match": t.comment.edited_at ?? t.comment.created_at }
		},
		body: n
	}));
}
async function ot(e, t) {
	await G(e.DELETE("/entities/{entity_id}/records/{record_id}/comments/{comment_id}", { params: { path: {
		entity_id: t.entity_id,
		record_id: t.record_id,
		comment_id: t.comment_id
	} } }));
}
// ../agentflow-sdk/dist/mentions/index.js
var st = {
	recent: "Recently mentioned",
	people: "People",
	you: "You",
	willBeNotified: "Will be notified",
	matchedBy: (e) => `Matched by ${e}`,
	more: (e, t) => `${e} more in ${t}`,
	results: (e, t) => `${t} · ${e} results`,
	searchIn: "Search in"
}, ct = {
	recent: "Nhắc gần đây",
	people: "Người",
	you: "Bạn",
	willBeNotified: "Sẽ nhận thông báo",
	matchedBy: (e) => `Khớp theo ${e}`,
	more: (e, t) => `Xem thêm ${e} trong ${t}`,
	results: (e, t) => `${t} · ${e} kết quả`,
	searchIn: "Tìm trong"
};
async function lt(e, t) {
	let n = { entity_id: t.entity_id };
	return t.record_id && (n.record_id = t.record_id), t.parent_record_id && (n.parent_record_id = t.parent_record_id), t.q && (n.q = t.q), t.group && (n.group = t.group), t.limit !== void 0 && (n.limit = t.limit), ut(await G(e.GET("/mentions", { params: { query: n } })), t);
}
function ut(e, t = {}) {
	let n = {
		...st,
		...t.copy
	}, r = function(e, t) {
		let n = (e.unsearched ?? []).map((e) => ({
			group: e.key,
			label: e.label
		}));
		return n.length > 0 ? {
			title: t.searchIn,
			scopes: n
		} : void 0;
	}(e, n);
	return {
		groups: e.groups.map((e) => {
			let r = e.key !== "people" && e.key !== "recent", i = e.key === "people" ? t.peopleTitle ?? n.people : e.key === "recent" ? n.recent : t.group === e.key && e.total != null ? n.results(e.total, e.label) : e.label, a = e.items.map((e) => e.kind === "user" ? {
				kind: "user",
				ref: `user/${e.id}`,
				label: e.name,
				meta: e.is_self ? n.you : e.will_be_notified ? n.willBeNotified : e.email ?? null,
				self: e.is_self
			} : {
				kind: "record",
				ref: `record/${e.entity_id}/${e.id}`,
				label: e.label,
				entity_label: e.entity_label,
				meta: e.matched_field ? n.matchedBy(e.matched_field) : null
			}), o = r && e.more ? {
				count: e.more,
				group: e.key,
				label: n.more(e.more, e.label)
			} : null;
			return {
				key: e.key,
				title: i,
				items: a,
				more: o
			};
		}),
		...r ? { unsearched: r } : {}
	};
}
function dt(e, t) {
	return (n, r) => lt(e, {
		...t,
		q: n,
		group: r
	});
}
// src/base-path.ts
var en = "/agentflow", tn = /^\/(?!\/)/;
function nn(e) {
	return e == null ? en : tn.test(e) && function(e) {
		try {
			return new URL(e, location.origin).origin === location.origin;
		} catch {
			return !1;
		}
	}(e) ? e.replace(/\/+$/, "") : (console.warn(`agentflow: base-path ${JSON.stringify(e)} is not a path on this origin; using ${en}.`), en);
}
// src/context.ts
var rn = "context-request", an = "agentflow-provider-ready", on = "agentflow", sn = "agentflow-task";
function cn(e, t, n) {
	let r, i = () => {
		let i = Object.assign(new Event(rn, {
			bubbles: !0,
			composed: !0
		}), {
			context: t,
			subscribe: !0,
			callback: (e, t) => {
				r = t, n(e);
			}
		});
		e.dispatchEvent(i);
	}, a = () => {
		r || i();
	};
	return window.addEventListener(an, a), i(), () => {
		window.removeEventListener(an, a), r?.();
	};
}
function ln(e) {
	typeof reportError == "function" ? reportError(e) : console.error(e);
}
function un(e, t, n) {
	try {
		e(t, n);
	} catch (e) {
		ln(e);
	}
}
function dn(e, t, n) {
	let r = n, i = /* @__PURE__ */ new Set(), a = (e) => {
		if (!function(e, t) {
			return e.context === t && typeof e.callback == "function";
		}(e, t)) return;
		e.stopPropagation();
		let n = e.callback;
		e.subscribe && i.add(n), un(n, r, () => i.delete(n));
	};
	return e.addEventListener(rn, a), window.dispatchEvent(new Event(an)), {
		set(e) {
			r = e;
			for (let e of [...i]) un(e, r, () => i.delete(e));
		},
		dispose() {
			e.removeEventListener(rn, a), i.clear();
		}
	};
}
var er = /* @__PURE__ */ new Set([
	"APP_NOT_ASSIGNED",
	"APP_NOT_INSTALLED",
	"USER_NOT_PROJECTED"
]), tr = (e) => typeof e == "object" && !!e && typeof e.path == "string" && typeof e.message == "string";
function nr(e) {
	if (typeof e == "object" && e && typeof e.status == "number" && typeof e.code == "string") {
		if (e.status === 401) return { type: "signed-out" };
		if (e.status === 403 && er.has(e.code)) return {
			type: "access-lost",
			code: e.code
		};
		let t = {
			code: e.code,
			status: e.status
		};
		return typeof e.detail == "string" && (t.detail = e.detail), typeof e.requestId == "string" && (t.requestId = e.requestId), Array.isArray(e.fieldErrors) && (t.fieldErrors = e.fieldErrors.filter(tr).map(({ path: e, message: t }) => ({
			path: e,
			message: t
		}))), {
			type: "other",
			problem: t
		};
	}
	return {
		type: "other",
		problem: {
			code: "NETWORK_ERROR",
			status: 0,
			detail: e instanceof Error ? e.message : String(e)
		}
	};
}
var rr = {
	en: {
		"common.loading": "Loading…",
		"common.load_more": "Load more",
		"common.error": "Something went wrong ({code}).",
		"common.request_id": "Request id: {id}",
		"common.yes": "Yes",
		"common.no": "No",
		"common.cancel": "Cancel",
		"inbox.empty": "No tasks to show.",
		"inbox.column.task": "Task",
		"inbox.column.workflow": "Workflow",
		"inbox.column.status": "Status",
		"inbox.column.due": "Due",
		"task.claim": "Claim",
		"task.release": "Release",
		"task.submit": "Submit",
		"task.sign": "Sign",
		"task.claimed_by": "Claimed by {name}",
		"task.claimed_by_someone": "Someone else is working on this task.",
		"task.withheld": "Only the people this task is assigned to can see its form.",
		"task.done": "This task is complete.",
		"task.cancelled": "This task was withdrawn.",
		"task.signed_waiting": "This task is signed and waiting on the workflow's owner to finish it.",
		"task.no_actions": "There is no decision you can make on this task right now.",
		"task.sign_elsewhere": "Signing this task isn't available here. Open it in AgentFlow to sign.",
		"task.sign_in_dialog": "You fill in this form and sign it in AgentFlow's signing dialog, which also offers this task's other decisions.",
		"task.select_elsewhere": "Choosing records for this task isn't available here. Open it in AgentFlow to choose them.",
		"task.fields_locked": "The record this task is about was chosen from something this workflow may not read, so the fields that would change it are shown read-only and left out when you submit.",
		"form.required": "Required",
		"form.unsupported": "This field can't be edited here.",
		"form.unsupported_required": "This form has a required field that can't be edited here.",
		"form.uploading": "Wait for the upload to finish.",
		"form.folder_unavailable": "The folder picker couldn't be loaded. Reload the page to try again.",
		"form.folder_retry": "Try again",
		"records.search": "Search",
		"records.create": "New record",
		"records.save": "Create",
		"records.empty": "No records.",
		notInstalled: "This app has no {key}.",
		"start.choose": "Choose a workflow",
		"start.name": "Case name",
		"start.submit": "Start",
		"start.not_startable": "This workflow can't be started here.",
		"start.started": "Started.",
		"start.running": "Working…",
		"start.completed": "Done.",
		"start.failed": "Something went wrong.",
		"start.rolled_back": "Nothing was saved. {step} failed: {message}",
		"start.paused": "Submitted — now in progress.",
		"start.blocked": "Authorization blocked. An administrator needs to resume this run.",
		"start.action_unavailable": "This action isn't available on this record. Reload and try again.",
		"activity.unavailable": "The activity couldn't be shown. Reload the page to try again.",
		"comments.unavailable": "The comments couldn't be shown. Reload the page to try again.",
		"comments.changed": "This comment changed since you started editing. Your text is kept. Saving again replaces the newer version, which the editor does not show; Cancel to see it, which discards your text.",
		"status.open": "Open",
		"status.claimed": "Claimed",
		"status.submitted": "Submitted",
		"status.cancelled": "Cancelled"
	},
	vi: {
		"common.loading": "Đang tải…",
		"common.load_more": "Tải thêm",
		"common.error": "Đã có lỗi xảy ra ({code}).",
		"common.request_id": "Mã yêu cầu: {id}",
		"common.yes": "Có",
		"common.no": "Không",
		"common.cancel": "Hủy",
		"inbox.empty": "Không có công việc nào.",
		"inbox.column.task": "Công việc",
		"inbox.column.workflow": "Quy trình",
		"inbox.column.status": "Trạng thái",
		"inbox.column.due": "Hạn",
		"task.claim": "Nhận việc",
		"task.release": "Trả lại",
		"task.submit": "Gửi",
		"task.sign": "Ký",
		"task.claimed_by": "Đã được {name} nhận",
		"task.claimed_by_someone": "Người khác đang xử lý công việc này.",
		"task.withheld": "Chỉ những người được giao công việc này mới xem được biểu mẫu.",
		"task.done": "Công việc đã hoàn tất.",
		"task.cancelled": "Công việc này đã bị rút lại.",
		"task.signed_waiting": "Công việc này đã được ký và đang chờ chủ sở hữu quy trình hoàn tất.",
		"task.no_actions": "Hiện bạn không có quyết định nào để thực hiện cho công việc này.",
		"task.sign_elsewhere": "Không thể ký công việc này ở đây. Hãy mở công việc trong AgentFlow để ký.",
		"task.sign_in_dialog": "Bạn điền biểu mẫu này và ký trong hộp thoại ký của AgentFlow, nơi cũng có các quyết định khác của công việc này.",
		"task.select_elsewhere": "Không thể chọn bản ghi cho công việc này ở đây. Hãy mở công việc trong AgentFlow để chọn.",
		"task.fields_locked": "Bản ghi mà công việc này nói đến được chọn từ dữ liệu quy trình này không được đọc, nên các trường sẽ thay đổi bản ghi đó chỉ được xem và không được gửi đi khi bạn gửi.",
		"form.required": "Bắt buộc",
		"form.unsupported": "Không thể nhập trường này ở đây.",
		"form.unsupported_required": "Biểu mẫu có trường bắt buộc không nhập được ở đây.",
		"form.uploading": "Hãy chờ tải lên xong.",
		"form.folder_unavailable": "Không tải được phần chọn thư mục. Hãy tải lại trang để thử lại.",
		"form.folder_retry": "Thử lại",
		"records.search": "Tìm kiếm",
		"records.create": "Thêm bản ghi",
		"records.save": "Tạo",
		"records.empty": "Không có bản ghi nào.",
		notInstalled: "Ứng dụng này không có {key}.",
		"start.choose": "Chọn quy trình",
		"start.name": "Tên hồ sơ",
		"start.submit": "Bắt đầu",
		"start.not_startable": "Không thể bắt đầu quy trình này ở đây.",
		"start.started": "Đã bắt đầu.",
		"start.running": "Đang xử lý…",
		"start.completed": "Hoàn tất.",
		"start.failed": "Đã xảy ra lỗi.",
		"start.rolled_back": "Không có gì được lưu. {step} bị lỗi: {message}",
		"start.paused": "Đã gửi — đang xử lý.",
		"start.blocked": "Bị chặn do phân quyền. Quản trị viên cần tiếp tục lượt chạy này.",
		"start.action_unavailable": "Hành động này không khả dụng với bản ghi này. Hãy tải lại và thử lại.",
		"activity.unavailable": "Không thể hiển thị hoạt động. Hãy tải lại trang để thử lại.",
		"comments.unavailable": "Không thể hiển thị bình luận. Hãy tải lại trang để thử lại.",
		"comments.changed": "Bình luận này đã thay đổi kể từ khi bạn bắt đầu sửa. Nội dung bạn nhập vẫn được giữ. Lưu lại sẽ thay thế phiên bản mới hơn mà trình soạn thảo không hiển thị; chọn Hủy để xem phiên bản đó, nội dung bạn nhập sẽ bị bỏ.",
		"status.open": "Mới",
		"status.claimed": "Đã nhận",
		"status.submitted": "Đã gửi",
		"status.cancelled": "Đã hủy"
	}
}, 
// src/props.ts
ir = /* @__PURE__ */ new Set();
function ar(e, t) {
	typeof t == "string" && !ir.has(e) && (ir.add(e), console.warn(`agentflow: \`${e}\` is a property, not an attribute; set it from JavaScript.`));
}
function or(e, t) {
	if (typeof e == "object" && e && !Array.isArray(e)) return e;
	ar(t, e);
}
function $(e) {
	let t = e == null ? NaN : Math.trunc(Number(e));
	return Number.isNaN(t) ? 25 : Math.min(200, Math.max(1, t));
}
// src/elements/Provider.svelte
function sr(e, t) {
	te(t, !0);
	let n = _(t, "basePath", 7, en), r = _(t, "locale", 7, void 0), i = _(t, "strings", 23, () => ({})), a = _(t, "fetchImpl", 7, void 0), s = _(t, "signing", 7, void 0), c = _(t, "tasks", 7, void 0), l = _(t, "realtime", 7, void 0), u = _(t, "files", 7, void 0), d = _(t, "client", 7, void 0), f = t.$$host, p = B("loading"), h = B(null), v = b(() => function(e, t) {
		if (typeof e == "object" && e && typeof e.GET == "function") return e;
		e != null && (typeof e == "string" ? ar(t, e) : ir.has(t) || (ir.add(t), console.warn(`agentflow: \`${t}\` is not an AgentFlow client; ignoring it.`)));
	}(d(), "client") ?? D({
		baseUrl: `${location.origin}${nn(n())}/api`,
		auth: {
			async headers() {
				return {};
			},
			credentials: "same-origin"
		},
		fetch: function(e, t) {
			if (typeof e == "function") return e;
			ar(t, e);
		}(a(), "fetchImpl") ?? globalThis.fetch.bind(globalThis)
	})), y = !1, C = (e, t) => {
		y || f.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	};
	function w(e) {
		y || (V(p, e, !0), f.dataset.state = e);
	}
	f.dataset.state = "loading";
	function T(e, t) {
		let n = nr(e);
		return n.type === "signed-out" ? (A(p) !== "signed-out" && (w("signed-out"), C("signed-out", {})), null) : n.type === "access-lost" ? (A(p) !== "access-lost" && (w("access-lost"), C("access-lost", { code: n.code })), null) : (t && w("error"), C("request-failed", {
			code: n.problem.code,
			status: n.problem.status,
			detail: n.problem.detail,
			requestId: n.problem.requestId
		}), n.problem);
	}
	function ee(e) {
		return e?.name === "AppKeyMissing" && typeof e.kind == "string" && typeof e.key == "string" ? {
			code: "APP_KEY_MISSING",
			status: 0,
			detail: A(k).t("notInstalled", { key: `${e.kind}:${e.key}` })
		} : T(e, !1);
	}
	let E = R(() => function(e, t) {
		return e === "en" || e === "vi" ? e : t?.toLowerCase().startsWith("vi") ? "vi" : "en";
	}(r(), typeof navigator > "u" ? void 0 : navigator.language)), k = R(() => ({
		state: A(p),
		caller: A(h),
		client: v,
		signing: or(s(), "signing") ?? null,
		tasks: or(c(), "tasks") ?? null,
		realtime: or(l(), "realtime") ?? null,
		files: or(u(), "files") ?? null,
		locale: A(E),
		t: function(e, t) {
			return (n, r) => (t[n] ?? rr[e][n] ?? n).replace(/\{(\w+)\}/g, (e, t) => r && t in r ? String(r[t]) : e);
		}(A(E), or(i(), "strings") ?? {}),
		report: ee
	})), ne = dn(f, on, b(() => A(k)));
	x(() => ne.set(A(k))), x(() => () => {
		y = !0, ne.dispose();
	}), (async () => {
		try {
			let e = await G(v.GET("/caller"));
			V(h, e, !0), w("ready"), C("session-ready", { caller: e });
		} catch (e) {
			T(e, !0);
		}
	})();
	var j = {
		get basePath() {
			return n();
		},
		set basePath(e = en) {
			n(e), S();
		},
		get locale() {
			return r();
		},
		set locale(e = void 0) {
			r(e), S();
		},
		get strings() {
			return i();
		},
		set strings(e = {}) {
			i(e), S();
		},
		get fetchImpl() {
			return a();
		},
		set fetchImpl(e = void 0) {
			a(e), S();
		},
		get signing() {
			return s();
		},
		set signing(e = void 0) {
			s(e), S();
		},
		get tasks() {
			return c();
		},
		set tasks(e = void 0) {
			c(e), S();
		},
		get realtime() {
			return l();
		},
		set realtime(e = void 0) {
			l(e), S();
		},
		get files() {
			return u();
		},
		set files(e = void 0) {
			u(e), S();
		},
		get client() {
			return d();
		},
		set client(e = void 0) {
			d(e), S();
		}
	}, M = g(), N = O(M);
	return H(N, t, "default", {}, null), m(e, M), o(j);
}
t(sr, {
	basePath: {
		attribute: "base-path",
		type: "String"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: {},
	fetchImpl: {},
	signing: {},
	tasks: {},
	realtime: {},
	files: {},
	client: {}
}, ["default"], [], { mode: "open" });
// src/define.ts
var cr = /* @__PURE__ */ new WeakSet();
function lr(e, t, n, r, i) {
	let a = t[n];
	M(a, r) && !cr.has(t) && (cr.add(t), console.warn(`An older copy of the AgentFlow ${i} registered ${e} first; this page uses it, not this copy.`, {
		tag: e,
		registered: a ?? null,
		loaded: r
	}));
}
function ur(e, t, n, r, i) {
	for (let [a, o] of Object.entries(t)) {
		let t = e.get(a);
		t ? t !== o.element && lr(a, t, n, r, i) : e.define(a, o.element);
	}
}
// src/kit-tag.ts
async function dr(e, t, n = customElements) {
	let r = n.get(e);
	if (r) return lr(e, r, "kitVersion", F, "UI kit");
	let i = (await t()).default;
	Object.defineProperty(i.element, "kitVersion", { value: F }), ur(n, { [e]: i }, "kitVersion", F, "UI kit");
}
// src/activity-feed.ts
var ei = "af-activity-feed";
function ti(e = customElements) {
	return dr(ei, () => import("./chunks/ActivityFeed-C85WDX2g.js").then((e) => e.n), e);
}
function ni({ realtime: e, matches: t, reload: n, win: r = window }) {
	let i, a = () => {
		i === void 0 && (i = setTimeout(() => {
			i = void 0, n();
		}, 250));
	}, o = () => {
		e && e.status() !== "polling" || n();
	}, s = e?.onEvent((e) => {
		t(e) && a();
	}), c = e?.onRefetch(a);
	return r.addEventListener("focus", o), () => {
		s?.(), c?.(), r.removeEventListener("focus", o), i !== void 0 && clearTimeout(i), i = void 0;
	};
}
// src/use-agentflow.svelte.ts
function ri(e) {
	let t = B(null);
	return x(() => cn(e, on, (e) => V(t, e))), { get current() {
		return A(t);
	} };
}
// src/elements/RecordActivity.svelte
var ii = /* @__PURE__ */ new WeakMap(), ai = e("<br/> ", 1), oi = e("<p part=\"error\" class=\"error svelte-st2tvt\" role=\"alert\"><!> <!></p>"), si = e("<p part=\"error\" class=\"error svelte-st2tvt\" role=\"alert\"> </p>"), ci = e("<p class=\"muted svelte-st2tvt\" role=\"status\"> </p>"), li = e("<af-activity-feed></af-activity-feed>", 2), ui = e("<!> <!>", 1), di = {
	hash: "svelte-st2tvt",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}.muted.svelte-st2tvt {color:var(--agentflow-muted, #667085);}.error.svelte-st2tvt {color:var(--agentflow-danger, #b42318);}"
};
function ea(e, t) {
	te(t, !0), ne(e, di);
	let n = _(t, "entity", 7, void 0), r = _(t, "record", 7, void 0), i = _(t, "kinds", 7, void 0), s = t.$$host, c = ri(s), l = R(() => c.current?.state === "ready"), u = R(() => c.current?.realtime ?? null), d = R(() => (i() ?? "").split(",").map((e) => e.trim()).filter(Boolean)), f = R(() => A(d).join(",")), v = B([]), y = B(null), w = B({}), E = B(!1), D = B(!1), M = B(null), N = B(customElements.get(ei) !== void 0), P = B(!1), F = 0, L = 0, z = /* @__PURE__ */ new Set(), H = /* @__PURE__ */ new Set(), U = (e) => new Set(e.flatMap((e) => e.instance_id ? [e.instance_id] : [])), W = R(() => A(d).length === 0 || A(d).includes("run")), ie = (e) => {
		let t = /* @__PURE__ */ new Set();
		return e.filter((e) => !t.has(e.id) && !!t.add(e.id));
	};
	function K(e, t) {
		let n = Date.parse(e.occurred_at), r = Date.parse(t.occurred_at);
		return n !== r && !Number.isNaN(n) && !Number.isNaN(r) ? r - n : e.occurred_at === t.occurred_at ? e.id < t.id ? 1 : e.id > t.id ? -1 : 0 : e.occurred_at < t.occurred_at ? 1 : -1;
	}
	function q(e, t) {
		let n = [...e];
		for (let e of t) {
			let t = n.findIndex((t) => K(e, t) < 0);
			n.splice(t === -1 ? n.length : t, 0, e);
		}
		return n;
	}
	async function J(e) {
		let t = c.current;
		if (t) try {
			let r = await G(t.client.GET("/entities/{entity_id}", { params: { path: { entity_id: e } } }));
			n() === e && V(w, Object.fromEntries((r.fields ?? []).map((e) => [e.key, e.label])));
		} catch (e) {
			t.report(e);
		}
	}
	async function ae(e, t) {
		let i = c.current, a = e, o = [...a.items];
		for (let e = 1; i && n() && r() && o.length === 0 && a.next_cursor !== null && e < 5; e++) {
			if (a = await nt(i.client, {
				entity_id: n(),
				record_id: r(),
				kinds: A(d),
				cursor: a.next_cursor,
				limit: 25
			}), !t()) return null;
			o.push(...a.items);
		}
		return {
			items: o,
			next_cursor: a.next_cursor
		};
	}
	async function oe() {
		let e = c.current;
		if (!e || !A(l) || !n() || !r()) return;
		let t = F, i = [...z];
		z.clear();
		try {
			let a = await nt(e.client, {
				entity_id: n(),
				record_id: r(),
				kinds: A(d),
				limit: 25
			});
			if (t !== F || (A(v).length === 0 && (a = await ae(a, () => t === F)), !a)) return;
			let o = ie(a.items), s = new Set(A(v).map((e) => e.id)), c = o.filter((e) => !s.has(e.id));
			A(v).length === 0 ? (V(v, o), V(y, a.next_cursor, !0)) : a.next_cursor !== null && c.length === o.length && o.length > 0 ? (V(v, o), V(y, a.next_cursor, !0), L++, V(D, !1)) : V(v, q(A(v), c)), V(M, null);
			let l = U(A(v));
			H.size > 500 && H.clear();
			for (let e of i) l.has(e) || H.add(e);
		} catch (n) {
			let r = e.report(n);
			t === F && V(M, r, !0);
		} finally {
			t === F && V(E, !0);
		}
	}
	let Y = null;
	function X() {
		if (Y && Y.at === F) return Y.again = !0, Y.done;
		let e = {
			at: F,
			again: !1,
			done: Promise.resolve()
		};
		return e.done = (async () => {
			do
				e.again = !1, await oe();
			while (e.again && e.at === F);
		})().finally(() => {
			Y === e && (Y = null);
		}), Y = e, e.done;
	}
	async function se() {
		let e = c.current, t = A(y);
		if (!e || !t || A(D) || !n() || !r()) return;
		let i = F, a = L;
		V(D, !0);
		try {
			let o = () => i === F && a === L, s = await nt(e.client, {
				entity_id: n(),
				record_id: r(),
				kinds: A(d),
				cursor: t,
				limit: 25
			});
			if (!o()) return;
			let c = await ae(s, o);
			if (!c) return;
			V(v, ie([...A(v), ...c.items])), V(y, c.next_cursor, !0), V(M, null);
		} catch (t) {
			let n = e.report(t);
			i === F && a === L && V(M, n, !0);
		} finally {
			i === F && a === L && V(D, !1);
		}
	}
	ii.set(s, () => X()), x(() => {
		n(), r(), A(f), F++, V(v, []), V(y, null), V(E, !1), V(D, !1), V(M, null), z.clear(), H.clear();
	}), x(() => {
		if (n(), V(w, {}), !A(l) || !n()) return;
		let e = n();
		b(() => J(e));
	}), x(() => {
		A(l) && n() && r() && (A(f), b(() => X()));
	}), x(() => {
		if (!A(l) || !n() || !r()) return;
		let e = {
			entity_id: n(),
			record_id: r()
		}, t = A(u);
		return b(() => ni({
			realtime: t,
			matches: (t) => {
				if (function(e, t, n) {
					let { kind: r, id: i } = e.subject;
					return r === "record" || r === "work" ? i === t.record_id : r === "instance" && n.has(i);
				}(t, e, U(A(v)))) return !0;
				let { kind: n, id: r } = t.subject;
				return n !== "instance" || !A(W) || H.has(r) ? !1 : (z.add(r), !0);
			},
			reload: () => void X()
		}));
	}), x(() => {
		A(N) || ti().then(() => V(N, !0), (e) => {
			V(P, !0), c.current?.report(e);
		});
	}), x(() => () => {
		ii.delete(s);
	});
	var ce = {
		get entity() {
			return n();
		},
		set entity(e = void 0) {
			n(e), S();
		},
		get record() {
			return r();
		},
		set record(e = void 0) {
			r(e), S();
		},
		get kinds() {
			return i();
		},
		set kinds(e = void 0) {
			i(e), S();
		}
	}, le = g(), Z = O(le), ue = (e) => {
		let t = R(() => c.current.t);
		var n = ui(), r = O(n), i = (e) => {
			var n = oi(), r = j(n), i = (e) => {
				var t = re();
				I(() => h(t, A(M).detail)), m(e, t);
			}, o = (e) => {
				var n = re();
				I((e) => h(n, e), [() => A(t)("common.error", { code: A(M).code })]), m(e, n);
			};
			p(r, (e) => {
				A(M).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
			});
			var s = C(r, 2), c = (e) => {
				var n = ai(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(M).requestId })]), m(e, n);
			};
			p(s, (e) => {
				A(M).requestId && e(c);
			}), a(n), m(e, n);
		};
		p(r, (e) => {
			A(M) && e(i);
		});
		var o = C(r, 2), s = (e) => {
			var n = si(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("activity.unavailable")]), m(e, n);
		}, l = (e) => {
			var n = ci(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
		}, u = (e) => {
			var t = li();
			k(t, "part", "feed"), I(() => k(t, "events", A(v))), I(() => k(t, "fields", A(w))), I(() => k(t, "hasMore", A(y) !== null)), I(() => k(t, "loading", !A(E) || A(D))), I(() => k(t, "locale", c.current.locale)), ee("af-activity-more", t, se), m(e, t);
		};
		p(o, (e) => {
			A(P) ? e(s) : A(N) ? (A(v).length > 0 || !A(M)) && e(u, 2) : e(l, 1);
		}), m(e, n);
	};
	return p(Z, (e) => {
		c.current && A(l) && n() && r() && e(ue);
	}), m(e, le), o(ce);
}
t(ea, {
	entity: {
		attribute: "entity",
		type: "String"
	},
	record: {
		attribute: "record",
		type: "String"
	},
	kinds: {
		attribute: "kinds",
		type: "String"
	}
}, [], [], { mode: "open" }, (e) => class extends e {
	reload() {
		return ii.get(this)?.() ?? Promise.resolve();
	}
});
// src/comment-thread.ts
var ta = "af-comment-thread", na = [
	ta,
	"af-markdown",
	"af-rich-editor",
	"af-file-upload",
	"af-confirm"
], ra = (e = customElements) => na.every((t) => e.get(t) !== void 0);
async function ia(e = customElements) {
	await Promise.all([
		dr(ta, () => import("./chunks/CommentThread-BiMXsHs0.js").then((e) => e.n), e),
		dr("af-markdown", () => import("./chunks/Markdown-GUj0autg.js").then((e) => e.n), e),
		dr("af-rich-editor", () => import("./chunks/RichEditor-Dj-53WEO.js").then((e) => e.n), e),
		dr("af-file-upload", () => import("./chunks/FileUpload-WmxnhjtL.js").then((e) => e.n), e),
		dr("af-confirm", () => import("./chunks/Confirm-C3WWg5DI.js").then((e) => e.n), e)
	]);
}
// src/elements/RecordComments.svelte
var aa = /* @__PURE__ */ new WeakMap(), oa = e("<br/> ", 1), sa = e("<p part=\"error\" class=\"error svelte-1o2ifv8\" role=\"alert\"><!> <!></p>"), ca = e("<p part=\"error\" class=\"error svelte-1o2ifv8\" role=\"alert\"> </p>"), la = e("<p class=\"muted svelte-1o2ifv8\" role=\"status\"> </p>"), ua = e("<af-comment-thread></af-comment-thread>", 2), da = e("<!> <!>", 1), eo = {
	hash: "svelte-1o2ifv8",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}.muted.svelte-1o2ifv8 {color:var(--agentflow-muted, #667085);}.error.svelte-1o2ifv8 {color:var(--agentflow-danger, #b42318);}"
};
function to(e, t) {
	te(t, !0), ne(e, eo);
	let n = _(t, "entity", 7, void 0), r = _(t, "record", 7, void 0), i = /* @__PURE__ */ new Set([
		403,
		404,
		409
	]), s = t.$$host, c = ri(s), l = R(() => c.current?.state === "ready"), u = R(() => c.current?.realtime ?? null), f = B([]), w = B(null), E = B(!1), D = B(!1), M = B(!1), N = B(!1), P = B(!1), F = B(null), L = B(!1), z = B(null), H = B([]), U = B(null), W = B(v(ra())), ie = B(!1), K = 0, q = 0, J = null, ae = /* @__PURE__ */ new Map(), oe = (e) => {
		let t = /* @__PURE__ */ new Set();
		return e.filter((e) => !t.has(e.id) && !!t.add(e.id));
	};
	async function Y() {
		let e = c.current;
		if (!e || !A(l) || !n() || !r()) return;
		let t = K;
		try {
			let i = await rt(e.client, {
				entity_id: n(),
				record_id: r(),
				limit: 25
			});
			if (t !== K) return;
			let a = oe(i.items), o = i.prev_cursor ?? null;
			V(E, i.can_comment, !0), V(D, i.closed, !0);
			let s = A(f).length === 0 || o === null ? -1 : A(f).findIndex((e) => a.some((t) => t.id === e.id));
			A(f).length === 0 ? (V(f, a), V(w, o, !0)) : s === -1 ? (V(f, a), V(w, o, !0), q++, V(P, !1)) : V(f, [...A(f).slice(0, s), ...a]), V(N, !0), V(F, null);
		} catch (n) {
			let r = e.report(n);
			t === K && V(F, r, !0);
		} finally {
			t === K && V(M, !0);
		}
	}
	let X = null;
	function se() {
		if (X && X.at === K) return X.again = !0, X.done;
		let e = {
			at: K,
			again: !1,
			done: Promise.resolve()
		};
		return e.done = (async () => {
			do
				e.again = !1, await Y();
			while (e.again && e.at === K);
		})().finally(() => {
			X === e && (X = null);
		}), X = e, e.done;
	}
	async function ce() {
		let e = c.current, t = A(w);
		if (!e || !t || A(P) || !n() || !r()) return;
		let i = K, a = q;
		V(P, !0);
		try {
			let o = await rt(e.client, {
				entity_id: n(),
				record_id: r(),
				before: t,
				limit: 25
			});
			if (i !== K || a !== q) return;
			let s = new Set(A(f).map((e) => e.id));
			V(f, [...o.items.filter((e) => !s.has(e.id)), ...A(f)]), V(w, o.prev_cursor ?? null, !0), V(F, null);
		} catch (t) {
			let n = e.report(t);
			i === K && a === q && V(F, n, !0);
		} finally {
			i === K && a === q && V(P, !1);
		}
	}
	function le(e, t) {
		if (t !== K) return;
		V(L, !1);
		let n = c.current;
		V(z, n && e ? n.t("common.error", { code: e.code }) : null, !0), e && i.has(e.status) && se();
	}
	function Z() {
		let e = c.current;
		return !e || !A(l) || !n() || !r() || A(L) ? null : (V(L, !0), V(z, null), V(H, []), {
			ctx: e,
			target: {
				entity_id: n(),
				record_id: r()
			},
			at: K,
			thread: A(U)
		});
	}
	function ue(e) {
		V(L, !1), e.thread?.settle(), se();
	}
	async function Q(e) {
		let { body: t, attachment_ids: n } = e.detail, r = Z();
		if (!r) return;
		let i = n ?? [], a = i.join(",");
		J && J.body === t && J.files === a || (J = {
			key: crypto.randomUUID(),
			body: t,
			files: a
		});
		try {
			let e = await it(r.ctx.client, {
				...r.target,
				body: t,
				...i.length > 0 ? { attachment_ids: i } : {},
				idempotency_key: J.key
			});
			if (r.at !== K) return;
			J = null, A(f).some((t) => t.id === e.comment.id) || V(f, [...A(f), e.comment]), V(H, e.unnotified ?? []), ue(r);
		} catch (e) {
			le(r.ctx.report(e), r.at);
		}
	}
	async function de(e) {
		let { id: t, body: n, attachment_ids: r, version: i } = e.detail, a = A(f).find((e) => e.id === t);
		if (!a) return;
		let o = Z();
		if (!o) return;
		let s = i ?? a.edited_at ?? a.created_at, c = ae.get(t), l = c && c.from === s ? c.to : s;
		try {
			let e = await at(o.ctx.client, {
				...o.target,
				comment: {
					...a,
					edited_at: l
				},
				body: n,
				attachment_ids: r ?? []
			});
			if (o.at !== K) return;
			ae.delete(t), V(f, A(f).map((n) => n.id === t ? e.comment : n)), V(H, e.unnotified ?? []), ue(o);
		} catch (e) {
			let n = o.ctx.report(e);
			if (n?.code === "STALE_VERSION") {
				if (await se(), o.at !== K) return;
				let e = A(f).find((e) => e.id === t);
				e && ae.set(t, {
					from: s,
					to: e.edited_at ?? e.created_at
				}), V(L, !1), V(z, o.ctx.t("comments.changed"), !0);
			} else le(n, o.at);
		}
	}
	async function et(e) {
		let { id: t } = e.detail, n = Z();
		if (n) try {
			if (await ot(n.ctx.client, {
				...n.target,
				comment_id: t
			}), n.at !== K) return;
			V(f, A(f).filter((e) => e.id !== t)), ue(n);
		} catch (e) {
			le(n.ctx.report(e), n.at);
		}
	}
	function tt(e) {
		let t = c.current, n = e.detail, r = Array.isArray(n?.files) ? n.files : [];
		if (!t || r.length === 0) return;
		let i = n.start ?? 0;
		if (t.files) try {
			t.files.preview(r, { start: i }).catch((e) => t.report(e));
		} catch (e) {
			t.report(e);
		}
		else window.open((
		// src/attachment-url.ts
		function(e, t) {
			let n = "";
			return e.GET("/attachments/{attachment_id}/download", {
				params: { path: { attachment_id: t } },
				fetch: (e) => (n = e.url, Promise.resolve(new Response(null, { status: 204 })))
			}), n;
		})(t.client, (r[i] ?? r[0]).file), "_blank", "noopener");
	}
	let nt = R(() => {
		let e = c.current;
		return !e || !n() || !r() ? null : dt(e.client, {
			entity_id: n(),
			record_id: r(),
			...e.locale === "vi" ? { copy: ct } : {}
		});
	}), st = R(() => {
		let e = c.current;
		if (!e || !n() || !r()) return null;
		let t = {
			entity: n(),
			record: r()
		};
		return async (n) => {
			let r = new FormData();
			r.append("entity_id", t.entity), r.append("record_id", t.record), r.append("comment", "true"), r.append("file", n);
			try {
				return { id: (await G(e.client.POST("/attachments", { body: r }))).id };
			} catch (t) {
				throw e.report(t), t;
			}
		};
	});
	aa.set(s, () => se()), x(() => {
		n(), r(), K++, V(f, []), V(w, null), V(E, !1), V(D, !1), V(M, !1), V(N, !1), V(P, !1), V(F, null), V(L, !1), V(z, null), V(H, []), J = null, ae.clear();
	}), x(() => {
		A(l) && n() && r() && b(() => se());
	}), x(() => {
		if (!A(l) || !n() || !r()) return;
		let e = {
			entity_id: n(),
			record_id: r()
		}, t = A(u);
		return b(() => ni({
			realtime: t,
			matches: (t) => function(e, t) {
				return e.type.startsWith("comment.") && e.subject.kind === "record" && e.subject.id === t.record_id;
			}(t, e),
			reload: () => void se()
		}));
	}), x(() => {
		A(W) || ia().then(() => V(W, !0), (e) => {
			V(ie, !0), c.current?.report(e);
		});
	}), x(() => () => {
		aa.delete(s);
	});
	var lt = {
		get entity() {
			return n();
		},
		set entity(e = void 0) {
			n(e), S();
		},
		get record() {
			return r();
		},
		set record(e = void 0) {
			r(e), S();
		}
	}, ut = g(), en = O(ut), tn = (e) => {
		let t = R(() => c.current.t);
		var i = da(), o = O(i), s = (e) => {
			var n = sa(), r = j(n), i = (e) => {
				var t = re();
				I(() => h(t, A(F).detail)), m(e, t);
			}, o = (e) => {
				var n = re();
				I((e) => h(n, e), [() => A(t)("common.error", { code: A(F).code })]), m(e, n);
			};
			p(r, (e) => {
				A(F).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
			});
			var s = C(r, 2), c = (e) => {
				var n = oa(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(F).requestId })]), m(e, n);
			};
			p(s, (e) => {
				A(F).requestId && e(c);
			}), a(n), m(e, n);
		};
		p(o, (e) => {
			A(F) && e(s);
		});
		var l = C(o, 2), u = (e) => {
			var n = ca(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("comments.unavailable")]), m(e, n);
		}, _ = (e) => {
			var n = la(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
		}, v = (e) => {
			var t = g(), i = O(t);
			d(i, () => `${n()}/${r()}`, (e) => {
				var t = ua();
				k(t, "part", "thread"), I(() => k(t, "comments", A(f))), I(() => k(t, "canComment", A(E))), I(() => k(t, "closed", A(D))), I(() => k(t, "hasEarlier", A(w) !== null)), I(() => k(t, "busy", A(L))), I(() => k(t, "error", A(z))), I(() => k(t, "unnotified", A(H))), I(() => k(t, "mentions", A(nt))), I(() => k(t, "upload", A(st))), I(() => k(t, "locale", c.current.locale)), y(t, (e) => V(U, e), () => A(U)), ee("af-comment-submit", t, Q), ee("af-comment-edit", t, de), ee("af-comment-delete", t, et), ee("af-comment-earlier", t, ce), ee("af-comment-open-file", t, tt), m(e, t);
			}), m(e, t);
		};
		p(l, (e) => {
			A(ie) ? e(u) : !A(W) || !A(M) ? e(_, 1) : A(N) && e(v, 2);
		}), m(e, i);
	};
	return p(en, (e) => {
		c.current && A(l) && n() && r() && e(tn);
	}), m(e, ut), o(lt);
}
t(to, {
	entity: {
		attribute: "entity",
		type: "String"
	},
	record: {
		attribute: "record",
		type: "String"
	}
}, [], [], { mode: "open" }, (e) => class extends e {
	reload() {
		return aa.get(this)?.() ?? Promise.resolve();
	}
});
// src/FieldList.svelte
var no = e("<span class=\"req svelte-olgbsr\">*</span>"), ro = e("<input part=\"input\" type=\"checkbox\" class=\"svelte-olgbsr\"/>"), io = e("<option> </option>"), ao = e("<select part=\"input\" class=\"svelte-olgbsr\"><option>—</option><!></select>"), oo = e("<button part=\"field-retry\" type=\"button\" class=\"svelte-olgbsr\"> </button>"), so = e("<p part=\"field-error\" class=\"error svelte-olgbsr\" role=\"alert\"> </p> <!>", 1), co = e("<p part=\"notice\" class=\"muted svelte-olgbsr\" role=\"status\"> </p>"), lo = e("<af-folder-source></af-folder-source>", 2), uo = e("<p part=\"notice\" class=\"muted svelte-olgbsr\"> </p>"), es = e("<input part=\"input\" class=\"svelte-olgbsr\"/>"), ts = e("<p class=\"muted svelte-olgbsr\"> </p>"), ns = e("<p part=\"field-error\" class=\"error svelte-olgbsr\" role=\"alert\"> </p>"), rs = e("<div part=\"field\" class=\"field svelte-olgbsr\"><label part=\"label\" class=\"svelte-olgbsr\"> <!></label> <!> <!> <!></div>"), is = {
	hash: "svelte-olgbsr",
	code: ".field.svelte-olgbsr {display:grid;gap:4px;margin-block-end:var(--agentflow-gap, 12px);}label.svelte-olgbsr {font-weight:600;}.req.svelte-olgbsr {color:var(--agentflow-danger, #b42318);}.muted.svelte-olgbsr {color:var(--agentflow-muted, #667085);margin:0;font-size:0.9em;}.error.svelte-olgbsr {color:var(--agentflow-danger, #b42318);margin:0;}input.svelte-olgbsr, select.svelte-olgbsr {font:inherit;padding:6px 8px;border:1px solid var(--agentflow-border, #d0d5dd);border-radius:var(--agentflow-radius, 6px);}\n  /* Marked unavailable while its retry loads, but still focusable: a disabled button would drop focus. */[part='field-retry'][aria-disabled='true'].svelte-olgbsr {opacity:0.6;cursor:progress;}"
};
function as(e, t) {
	te(t, !0), ne(e, is);
	let n = _(t, "fields", 7), r = _(t, "values", 31, () => v({})), i = _(t, "errors", 23, () => ({})), l = _(t, "disabled", 7, !1), y = _(t, "t", 7), b = _(t, "folders", 7, null), x = _(t, "foldersReady", 7, !0), w = _(t, "foldersFailed", 7, !1), D = _(t, "foldersRetrying", 7, !1), M = _(t, "onFolderRetry", 7), P = _(t, "uploading", 31, () => v({})), F = _(t, "refusing", 31, () => v({})), re = {
		text: "text",
		email: "email",
		date: "date",
		datetime: "datetime-local",
		number: "number",
		integer: "number"
	};
	var R = {
		get fields() {
			return n();
		},
		set fields(e) {
			n(e), S();
		},
		get values() {
			return r();
		},
		set values(e = {}) {
			r(e), S();
		},
		get errors() {
			return i();
		},
		set errors(e = {}) {
			i(e), S();
		},
		get disabled() {
			return l();
		},
		set disabled(e = !1) {
			l(e), S();
		},
		get t() {
			return y();
		},
		set t(e) {
			y(e), S();
		},
		get folders() {
			return b();
		},
		set folders(e = null) {
			b(e), S();
		},
		get foldersReady() {
			return x();
		},
		set foldersReady(e = !0) {
			x(e), S();
		},
		get foldersFailed() {
			return w();
		},
		set foldersFailed(e = !1) {
			w(e), S();
		},
		get foldersRetrying() {
			return D();
		},
		set foldersRetrying(e = !1) {
			D(e), S();
		},
		get onFolderRetry() {
			return M();
		},
		set onFolderRetry(e) {
			M(e), S();
		},
		get uploading() {
			return P();
		},
		set uploading(e = {}) {
			P(e), S();
		},
		get refusing() {
			return F();
		},
		set refusing(e = {}) {
			F(e), S();
		}
	}, B = g(), V = O(B);
	return f(V, 17, n, (e) => e.key, (e, t) => {
		var n = rs(), o = j(n), _ = j(o, !0), v = C(_), S = (e) => {
			var t = no();
			I((e) => u(t, "title", e), [() => y()("form.required")]), m(e, t);
		};
		p(v, (e) => {
			A(t).required && e(S);
		}), a(o);
		var te = C(o, 2), ne = (e) => {
			var n = ro();
			L(n), I(() => {
				u(n, "id", `f-${A(t).key}`), n.disabled = l() || A(t).locked;
			}), z(n, () => r()[A(t).key], (e) => r(r()[A(t).key] = e, !0)), m(e, n);
		}, R = (e) => {
			var n = ao(), i = j(n);
			i.value = i.__value = "";
			var o = C(i);
			f(o, 17, () => A(t).options ?? [], (e) => e.value, (e, t) => {
				var n = io(), r = T(n, !0), i = {};
				I(() => {
					h(r, A(t).label), i !== (i = A(t).value) && (n.value = (n.__value = i) ?? "");
				}), m(e, n);
			}), a(n), s(n), I(() => {
				u(n, "id", `f-${A(t).key}`), n.disabled = l() || A(t).locked;
			}), E(n, () => r()[A(t).key], (e) => r(r()[A(t).key] = e, !0)), m(e, n);
		}, B = (e) => {
			var n = so(), r = O(n), i = T(r, !0), a = C(r, 2), o = (e) => {
				var n = oo(), r = T(n, !0);
				I((e) => {
					u(n, "data-field", A(t).key), u(n, "aria-disabled", D() ? "true" : "false"), h(r, e);
				}, [() => y()("form.folder_retry")]), N("click", n, function(...e) {
					M()?.apply(this, e);
				}), m(e, n);
			};
			p(a, (e) => {
				M() && e(o);
			}), I((e) => h(i, e), [() => y()("form.folder_unavailable")]), m(e, n);
		}, V = (e) => {
			var t = co(), n = T(t, !0);
			I((e) => h(n, e), [() => y()("common.loading")]), m(e, t);
		}, H = (e) => {
			var n = g(), i = O(n);
			d(i, () => b().round, (e) => {
				var n = lo();
				k(n, "part", "folder-source"), I(() => k(n, "id", `f-${A(t).key}`)), k(n, "role", "group"), I(() => k(n, "aria-labelledby", `l-${A(t).key}`)), I(() => k(n, "resumeSet", b().resumeSets?.[A(t).key] ?? null)), I(() => k(n, "sources", b().sources)), I(() => k(n, "workflow", b().workflow)), I(() => k(n, "field", A(t).key)), I(() => k(n, "folder", A(t).folder)), I(() => k(n, "locale", b().locale)), I(() => k(n, "disabled", l())), ee("af-folder-upload-started", n, (e) => b().uploadStarted(A(t).key, e.detail.setId)), ee("af-folder-busy", n, (e) => P(P()[A(t).key] = e.detail.busy, !0)), ee("af-folder-change", n, (e) => {
					r(r()[A(t).key] = e.detail.value, !0), F(F()[A(t).key] = !!e.detail.preview?.refusal, !0);
				}), m(e, n);
			}), m(e, n);
		}, U = (e) => {
			var t = uo(), n = T(t, !0);
			I((e) => h(n, e), [() => y()("form.unsupported")]), m(e, t);
		}, W = (e) => {
			var n = es();
			L(n), I(() => {
				u(n, "id", `f-${A(t).key}`), u(n, "type", re[A(t).kind]), u(n, "step", A(t).kind === "integer" ? "1" : A(t).kind === "number" ? "any" : void 0), n.disabled = l() || A(t).locked;
			}), c(n, () => r()[A(t).key], (e) => r(r()[A(t).key] = e, !0)), m(e, n);
		};
		p(te, (e) => {
			A(t).kind === "boolean" ? e(ne) : A(t).kind === "choice" ? e(R, 1) : A(t).kind === "folder" && b() && (w() || D()) ? e(B, 2) : A(t).kind === "folder" && b() && !x() ? e(V, 3) : A(t).kind === "folder" && b() ? e(H, 4) : A(t).kind === "unsupported" || A(t).kind === "folder" ? e(U, 5) : e(W, -1);
		});
		var ie = C(te, 2), G = (e) => {
			var n = ts(), r = T(n, !0);
			I(() => h(r, A(t).description)), m(e, n);
		};
		p(ie, (e) => {
			A(t).description && e(G);
		});
		var K = C(ie, 2), q = (e) => {
			var t = uo(), n = T(t, !0);
			I((e) => h(n, e), [() => y()("form.uploading")]), m(e, t);
		}, J = (e) => {
			var n = ns(), r = T(n, !0);
			I(() => h(r, i()[A(t).key])), m(e, n);
		};
		p(K, (e) => {
			P()[A(t).key] ? e(q) : i()[A(t).key] && e(J, 1);
		}), a(n), I(() => {
			u(o, "id", `l-${A(t).key}`), u(o, "for", A(t).kind === "folder" ? void 0 : `f-${A(t).key}`), h(_, A(t).label);
		}), m(e, n);
	}), m(e, B), o(R);
}
r(["click"]), t(as, {
	fields: {},
	values: {},
	errors: {},
	disabled: {},
	t: {},
	folders: {},
	foldersReady: {},
	foldersFailed: {},
	foldersRetrying: {},
	onFolderRetry: {},
	uploading: {},
	refusing: {}
}, [], [], { mode: "open" });
// src/app-keys.ts
var os = class extends Error {
	kind;
	key;
	constructor(e, t) {
		super(`${e}:${t} is not installed`), this.kind = e, this.key = t, this.name = "AppKeyMissing";
	}
};
async function ss(e, t, n) {
	let r = se(e);
	await r.load();
	let i = r.id(`${t}:${n}`);
	if (i === null) throw new os(t, n);
	return i;
}
// src/form.ts
var cs = (e) => typeof e == "object" && !!e && !Array.isArray(e);
function ls(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.has(n.value) || t.set(n.value, n.label);
	return {
		kind: "choice",
		options: [...t].map(([e, t]) => ({
			value: e,
			label: t
		}))
	};
}
function us(e) {
	return cs(e) && e.type === "array" && cs(e.items) && e.items.type === "string" && e.items.format === "attachment";
}
function ds(e) {
	return cs(e) && cs(e.properties) && Object.values(e.properties).some(us);
}
var ec = /^#\/properties\/([^/]+)$/;
function tc(e, t = []) {
	if (!cs(e)) return t;
	if (e.type === "Control" && typeof e.scope == "string") {
		let n = ec.exec(e.scope)?.[1];
		n !== void 0 && t.push(n);
	}
	if (Array.isArray(e.elements)) for (let n of e.elements) tc(n, t);
	return t;
}
function nc(e, t, n = []) {
	if (!cs(e) || !cs(e.properties)) return [];
	let r = e.properties, i = new Set(Array.isArray(e.required) ? e.required : []), a = (e) => typeof e == "string" && Object.hasOwn(r, e), o = Array.isArray(e["x-order"]) ? e["x-order"].filter(a) : [], s = new Map(n.flatMap((e) => e.folder ? [[e.key, e.folder]] : []));
	return [.../* @__PURE__ */ new Set([
		...tc(t).filter(a),
		...o,
		...Object.keys(r)
	])].map((e) => {
		let t = cs(r[e]) ? r[e] : {}, n = us(t) ? s.get(e) : void 0, a = {
			key: e,
			label: typeof t.title == "string" ? t.title : e,
			required: i.has(e),
			...n ? {
				kind: "folder",
				folder: n
			} : function(e) {
				if (Array.isArray(e.oneOf)) {
					let t = e.oneOf.filter((e) => !(cs(e) && e.const === null)), n = [];
					for (let e of t) {
						if (!cs(e) || typeof e.const != "string") return { kind: "unsupported" };
						n.push({
							value: e.const,
							label: typeof e.title == "string" ? e.title : e.const
						});
					}
					return n.length > 0 ? ls(n) : { kind: "unsupported" };
				}
				if (Array.isArray(e.enum)) {
					if (!e.enum.every((e) => typeof e == "string" || e === null)) return { kind: "unsupported" };
					let t = e.enum.filter((e) => typeof e == "string");
					return t.length > 0 ? ls(t.map((e) => ({
						value: e,
						label: e
					}))) : { kind: "unsupported" };
				}
				let t = function(e) {
					let t = e.type;
					if (typeof t == "string") return t;
					if (Array.isArray(t)) return t.find((e) => e !== "null");
				}(e);
				if (t === "string") switch (e.format) {
					case void 0: return { kind: "text" };
					case "date": return { kind: "date" };
					case "date-time": return { kind: "datetime" };
					case "email": return { kind: "email" };
					default: return { kind: "unsupported" };
				}
				return t === "number" ? { kind: "number" } : t === "integer" ? { kind: "integer" } : t === "boolean" ? { kind: "boolean" } : { kind: "unsupported" };
			}(t)
		};
		return typeof t.description == "string" && (a.description = t.description), a;
	});
}
function rc(e) {
	return e.flatMap((e) => e.folder ? [{
		key: e.key,
		label: e.title || e.key,
		kind: "folder",
		required: e.required === !0,
		folder: e.folder
	}] : []);
}
var ic = (e) => String(e).padStart(2, "0");
function ac(e) {
	let t = new Date(e);
	return Number.isNaN(t.getTime()) ? "" : `${t.getFullYear()}-${ic(t.getMonth() + 1)}-${ic(t.getDate())}T${ic(t.getHours())}:${ic(t.getMinutes())}`;
}
function oc(e, t) {
	let n = cs(t) ? t : {}, r = {};
	for (let t of e) {
		let e = n[t.key];
		t.kind === "boolean" ? r[t.key] = e === !0 : t.kind === "datetime" ? r[t.key] = typeof e == "string" ? ac(e) : "" : t.kind === "unsupported" ? r[t.key] = e : t.kind === "folder" ? r[t.key] = null : r[t.key] = e ?? "";
	}
	return r;
}
var sc = (e) => e == null || e === "";
function cc(e, t) {
	let n = {};
	for (let r of e) {
		if (r.locked) continue;
		let e = t[r.key];
		r.kind === "boolean" ? n[r.key] = e === !0 : sc(e) || (r.kind === "number" || r.kind === "integer" ? n[r.key] = Number(e) : r.kind === "datetime" ? n[r.key] = new Date(String(e)).toISOString() : n[r.key] = e);
	}
	return n;
}
function lc(e, t) {
	return e.filter((e) => e.required && e.kind !== "boolean" && e.kind !== "unsupported" && sc(t[e.key])).map((e) => e.key);
}
function uc(e, t = !1) {
	return e.filter((e) => e.required && (e.kind === "unsupported" || t && e.kind === "folder"));
}
function dc(e) {
	let t = {};
	for (let n of e ?? []) {
		let e = n.path.replace(/^\//, "").split("/")[0] ?? "";
		t[e] ??= n.message;
	}
	return t;
}
// src/elements/RecordTable.svelte
var el = e("<form part=\"search\" role=\"search\"><input type=\"search\" class=\"svelte-1xcrvv6\"/></form>"), tl = e("<button part=\"create-button\" type=\"button\" class=\"svelte-1xcrvv6\"> </button>"), nl = e("<div part=\"toolbar\" class=\"svelte-1xcrvv6\"><!> <!></div>"), rl = e("<p part=\"notice\" class=\"error svelte-1xcrvv6\"> </p>"), il = e("<form part=\"form\"><!> <!> <div part=\"actions\" class=\"svelte-1xcrvv6\"><button part=\"button\" type=\"button\" class=\"secondary svelte-1xcrvv6\"> </button> <button part=\"button\" type=\"button\" class=\"svelte-1xcrvv6\"> </button></div></form>"), al = e("<br/> ", 1), ol = e("<p part=\"error\" class=\"error svelte-1xcrvv6\" role=\"alert\"><!> <!></p>"), sl = e("<p part=\"empty\" class=\"muted svelte-1xcrvv6\"> </p>"), cl = e("<th class=\"svelte-1xcrvv6\"> </th>"), ll = e("<td part=\"cell\" class=\"svelte-1xcrvv6\"> </td>"), ul = e("<tr part=\"row\" tabindex=\"0\" class=\"svelte-1xcrvv6\"></tr>"), dl = e("<table part=\"table\" class=\"svelte-1xcrvv6\"><thead><tr></tr></thead><tbody></tbody></table>"), eu = e("<p class=\"muted svelte-1xcrvv6\"> </p>"), tu = e("<button part=\"load-more\" type=\"button\" class=\"svelte-1xcrvv6\"> </button>"), nu = e("<!> <!> <!> <!> <!> <!>", 1), ru = {
	hash: "svelte-1xcrvv6",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}[part='toolbar'].svelte-1xcrvv6 {display:flex;gap:8px;justify-content:space-between;margin-block-end:var(--agentflow-gap, 12px);}input[type='search'].svelte-1xcrvv6 {font:inherit;padding:6px 8px;border:1px solid var(--agentflow-border, #d0d5dd);border-radius:var(--agentflow-radius, 6px);}table.svelte-1xcrvv6 {width:100%;border-collapse:collapse;}th.svelte-1xcrvv6, td.svelte-1xcrvv6 {text-align:start;padding:8px;border-block-end:1px solid var(--agentflow-border, #eaecf0);}tr[part='row'].svelte-1xcrvv6 {cursor:pointer;}tr[part='row'].svelte-1xcrvv6:hover, tr[part='row'].svelte-1xcrvv6:focus {background:color-mix(in srgb, var(--agentflow-accent, #1570ef) 8%, transparent);}.muted.svelte-1xcrvv6 {color:var(--agentflow-muted, #667085);}.error.svelte-1xcrvv6 {color:var(--agentflow-danger, #b42318);}[part='actions'].svelte-1xcrvv6 {display:flex;gap:8px;}button.svelte-1xcrvv6 {font:inherit;padding:6px 14px;cursor:pointer;border-radius:var(--agentflow-radius, 6px);border:1px solid var(--agentflow-accent, #1570ef);background:var(--agentflow-accent, #1570ef);color:var(--agentflow-accent-text, #fff);}button.secondary.svelte-1xcrvv6, [part='load-more'].svelte-1xcrvv6 {background:transparent;color:var(--agentflow-accent, #1570ef);}button.svelte-1xcrvv6:disabled {opacity:0.5;cursor:default;}"
};
function iu(e, t) {
	te(t, !0), ne(e, ru);
	let n = _(t, "entityId", 7), r = _(t, "entityKey", 7), i = _(t, "columns", 7), s = _(t, "pageSize", 7), l = _(t, "filter", 7), d = t.$$host, y = ri(d), w = R(() => y.current?.state === "ready"), E = B(null), D = R(() => n() || A(E)), k = R(() => or(l(), "filter")), M = R(() => A(k) ? JSON.stringify(A(k)) : ""), P = R(() => $(s())), F = B(null), z = B(v([])), H = B(null), U = B(""), ie = B(!1), K = B(!1), q = B(null), J = B(null), ae = B(!1), oe = B(!1), Y = B(v({})), X = B(v({})), se = R(() => uc(A(J) ?? [])), ce = R(() => {
		if (!A(F)) return [];
		let e = i()?.split(",").map((e) => e.trim()).filter(Boolean);
		return e?.length ? e.map((e) => A(F).fields.find((t) => t.key === e)).filter((e) => !!e) : A(F).fields.filter((e) => !e.system).slice(0, 5);
	}), le = (e, t) => d.dispatchEvent(new CustomEvent(e, {
		detail: t,
		bubbles: !0,
		composed: !0
	})), Z = 0, ue = 0;
	async function Q(e) {
		let t = y.current;
		if (!t) return;
		let n = Z, r;
		try {
			r = await G(t.client.GET("/entities/{entity_id}", { params: { path: { entity_id: e } } }));
		} catch (e) {
			let r = t.report(e);
			n === Z && V(q, r, !0);
			return;
		}
		if (n === Z && (V(F, r, !0), r.effective_capabilities?.write)) try {
			let r = await G(t.client.GET("/entities/{entity_id}/create-form", { params: { path: { entity_id: e } } }));
			n === Z && V(J, nc(r.schema_json, r.ui_schema_json), !0);
		} catch (e) {
			let r = e?.status;
			if (r === 403 || r === 404) return;
			let i = t.report(e);
			n === Z && V(q, i, !0);
		}
	}
	async function de(e) {
		let t = y.current, n = A(D);
		if (!t || !n || !A(F)) return;
		let r = ++ue;
		V(K, !0), V(q, null), e || V(H, null);
		try {
			let i = { entity_id: n }, a = A(k) ? await G(t.client.POST("/entities/{entity_id}/records/query", {
				params: { path: i },
				body: {
					filter: A(k),
					limit: A(P),
					cursor: e
				}
			})) : await G(t.client.GET("/entities/{entity_id}/records", { params: {
				path: i,
				query: {
					limit: A(P),
					cursor: e,
					q: A(U) || void 0
				}
			} }));
			if (r !== ue) return;
			V(z, e ? [...A(z), ...a.items] : a.items, !0), V(H, a.next_cursor, !0), V(ie, !0);
		} catch (n) {
			let i = t.report(n);
			r === ue && (V(q, i, !0), e || V(z, [], !0));
		} finally {
			r === ue && V(K, !1);
		}
	}
	function et() {
		V(Y, oc(A(J) ?? [], {}), !0), V(X, {}, !0), V(ae, !0);
	}
	async function tt() {
		let e = y.current, t = A(D);
		if (!e || !t || !A(J) || A(oe) || A(se).length > 0) return;
		let n = lc(A(J), A(Y));
		if (n.length > 0) {
			V(X, Object.fromEntries(n.map((t) => [t, e.t("form.required")])), !0);
			return;
		}
		let r = Z, i;
		V(oe, !0), V(q, null), V(X, {}, !0);
		try {
			i = await G(e.client.POST("/entities/{entity_id}/records", {
				params: { path: { entity_id: t } },
				body: { form_payload: cc(A(J), A(Y)) }
			}));
		} catch (t) {
			let n = e.report(t);
			if (r !== Z) return;
			V(oe, !1), V(X, dc(n?.fieldErrors), !0), V(q, n, !0);
			return;
		}
		le("record-created", { recordId: i.id }), r === Z && (V(oe, !1), V(ae, !1), await de());
	}
	x(() => {
		n(), r(), V(E, null);
	}), x(() => {
		A(D), r(), Z++, ue++, V(F, null), V(J, null), V(U, ""), V(ae, !1), V(oe, !1), V(z, [], !0), V(H, null), V(ie, !1), V(K, !1), V(q, null);
	}), x(() => {
		if (!A(w) || n() || !r()) return;
		let e = r();
		b(async () => {
			let t = y.current;
			if (!t) return;
			let n = Z;
			try {
				let r = await ss(t.client, "entity", e);
				n === Z && V(E, r, !0);
			} catch (e) {
				let r = t.report(e);
				n === Z && V(q, r, !0);
			}
		});
	}), x(() => {
		if (!A(w) || !A(D)) return;
		let e = A(D);
		b(() => Q(e));
	}), x(() => {
		A(w) && A(F) && (A(M), A(P), b(() => de()));
	});
	var nt = {
		get entityId() {
			return n();
		},
		set entityId(e) {
			n(e), S();
		},
		get entityKey() {
			return r();
		},
		set entityKey(e) {
			r(e), S();
		},
		get columns() {
			return i();
		},
		set columns(e) {
			i(e), S();
		},
		get pageSize() {
			return s();
		},
		set pageSize(e) {
			s(e), S();
		},
		get filter() {
			return l();
		},
		set filter(e) {
			l(e), S();
		}
	}, rt = g(), it = O(rt), at = (e) => {
		let t = R(() => y.current.t);
		var n = nu(), r = O(n), i = (e) => {
			var n = nl(), r = j(n), i = (e) => {
				var n = el(), r = j(n);
				L(r), a(n), I((e, t) => {
					u(r, "placeholder", e), u(r, "aria-label", t);
				}, [() => A(t)("records.search"), () => A(t)("records.search")]), ee("submit", n, (e) => {
					e.preventDefault(), de();
				}), c(r, () => A(U), (e) => V(U, e)), m(e, n);
			};
			p(r, (e) => {
				A(k) || e(i);
			});
			var o = C(r, 2), s = (e) => {
				var n = tl(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("records.create")]), N("click", n, et), m(e, n);
			};
			p(o, (e) => {
				A(J) && !A(ae) && e(s);
			}), a(n), m(e, n);
		};
		p(r, (e) => {
			A(F) && e(i);
		});
		var o = C(r, 2), s = (e) => {
			var n = il(), r = j(n);
			as(r, {
				get fields() {
					return A(J);
				},
				get errors() {
					return A(X);
				},
				get disabled() {
					return A(oe);
				},
				get t() {
					return A(t);
				},
				get values() {
					return A(Y);
				},
				set values(e) {
					V(Y, e, !0);
				}
			});
			var i = C(r, 2), o = (e) => {
				var n = rl(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("form.unsupported_required")]), m(e, n);
			};
			p(i, (e) => {
				A(se).length > 0 && e(o);
			});
			var s = C(i, 2), c = j(s), l = T(c, !0), u = C(c, 2), d = T(u, !0);
			a(s), a(n), I((e, t) => {
				h(l, e), u.disabled = A(oe) || A(se).length > 0, h(d, t);
			}, [() => A(t)("common.cancel"), () => A(t)("records.save")]), ee("submit", n, (e) => e.preventDefault()), N("click", c, () => V(ae, !1)), N("click", u, tt), m(e, n);
		};
		p(o, (e) => {
			A(ae) && A(J) && e(s);
		});
		var l = C(o, 2), d = (e) => {
			var n = ol(), r = j(n), i = (e) => {
				var t = re();
				I(() => h(t, A(q).detail)), m(e, t);
			}, o = (e) => {
				var n = re();
				I((e) => h(n, e), [() => A(t)("common.error", { code: A(q).code })]), m(e, n);
			};
			p(r, (e) => {
				A(q).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
			});
			var s = C(r, 2), c = (e) => {
				var n = al(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(q).requestId })]), m(e, n);
			};
			p(s, (e) => {
				A(q).requestId && e(c);
			}), a(n), m(e, n);
		};
		p(l, (e) => {
			A(q) && e(d);
		});
		var g = C(l, 2), _ = (e) => {
			var n = sl(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("records.empty")]), m(e, n);
		}, v = (e) => {
			var n = dl(), r = j(n), i = j(r);
			f(i, 21, () => A(ce), (e) => e.key, (e, t) => {
				var n = cl(), r = T(n, !0);
				I(() => h(r, A(t).label)), m(e, n);
			}), a(i), a(r);
			var o = C(r);
			f(o, 21, () => A(z), (e) => e.id, (e, n) => {
				var r = ul();
				f(r, 21, () => A(ce), (e) => e.key, (e, r) => {
					var i = ll(), a = T(i, !0);
					I((e) => h(a, e), [() => W(A(n).body[A(r).key], y.current.locale, A(t))]), m(e, i);
				}), a(r), N("click", r, () => le("record-select", { recordId: A(n).id })), N("keydown", r, (e) => e.key === "Enter" && le("record-select", { recordId: A(n).id })), m(e, r);
			}), a(o), a(n), m(e, n);
		};
		p(g, (e) => {
			A(ie) && !A(K) && A(z).length === 0 && !A(q) ? e(_) : A(z).length > 0 && e(v, 1);
		});
		var b = C(g, 2), x = (e) => {
			var n = eu(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
		};
		p(b, (e) => {
			A(K) && e(x);
		});
		var S = C(b, 2), w = (e) => {
			var n = tu(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.load_more")]), N("click", n, () => de(A(H) ?? void 0)), m(e, n);
		};
		p(S, (e) => {
			A(H) && !A(K) && e(w);
		}), m(e, n);
	};
	return p(it, (e) => {
		y.current && A(w) && e(at);
	}), m(e, rt), o(nt);
}
r(["click", "keydown"]), t(iu, {
	entityId: {
		attribute: "entity-id",
		type: "String"
	},
	entityKey: {
		attribute: "entity-key",
		type: "String"
	},
	columns: {
		attribute: "columns",
		type: "String"
	},
	pageSize: {
		attribute: "page-size",
		type: "Number"
	},
	filter: {}
}, [], [], { mode: "open" });
// src/folder-source.ts
var au = "af-folder-source";
function ou(e = customElements) {
	return dr(au, () => import("./chunks/FolderSource-CVbuzIkk.js").then((e) => e.n), e);
}
// src/elements/StartForm.svelte
var su = e("<br/> ", 1), cu = e("<p part=\"error\" class=\"error svelte-1o3y7sj\" role=\"alert\"><!> <!></p>"), lu = e("<p part=\"error\" class=\"error svelte-1o3y7sj\" role=\"alert\"> </p>"), uu = e("<option> </option>"), du = e("<label part=\"picker\" class=\"svelte-1o3y7sj\"> <select class=\"svelte-1o3y7sj\"><option>—</option><!></select></label>"), ed = e("<p class=\"muted svelte-1o3y7sj\"> </p>"), td = e("<p part=\"notice\" class=\"muted svelte-1o3y7sj\" role=\"status\"> </p>"), nd = e("<p part=\"notice\"><!></p>"), rd = e("<p part=\"notice\" class=\"error svelte-1o3y7sj\" role=\"alert\"> </p>"), id = e("<p class=\"run svelte-1o3y7sj\"> </p>"), ad = e("<p part=\"notice\" class=\"error svelte-1o3y7sj\"> </p>"), od = e("<form part=\"form\"><!> <!> <!> <div part=\"actions\"><button part=\"button\" type=\"button\" class=\"svelte-1o3y7sj\"> </button></div></form>"), sd = e("<!> <!> <!> <!> <!> <!> <!>", 1), cd = {
	hash: "svelte-1o3y7sj",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}[part='picker'].svelte-1o3y7sj {display:grid;gap:4px;margin-block-end:var(--agentflow-gap, 12px);font-weight:600;}select.svelte-1o3y7sj {font:inherit;padding:6px 8px;border:1px solid var(--agentflow-border, #d0d5dd);border-radius:var(--agentflow-radius, 6px);}.run.svelte-1o3y7sj {margin-block:0 var(--agentflow-gap, 12px);font-weight:600;}.muted.svelte-1o3y7sj {color:var(--agentflow-muted, #667085);}.error.svelte-1o3y7sj {color:var(--agentflow-danger, #b42318);}button.svelte-1o3y7sj {font:inherit;padding:6px 14px;cursor:pointer;border-radius:var(--agentflow-radius, 6px);border:1px solid var(--agentflow-accent, #1570ef);background:var(--agentflow-accent, #1570ef);color:var(--agentflow-accent-text, #fff);}button.svelte-1o3y7sj:disabled {opacity:0.5;cursor:default;}"
};
function ld(e, t) {
	te(t, !0), ne(e, cd);
	let n = _(t, "workflowId", 7), r = _(t, "workflowKey", 7), c = _(t, "entity", 7), d = _(t, "record", 7), y = _(t, "action", 7), w = _(t, "subjectEntity", 7), D = _(t, "subjectRecord", 7), k = _(t, "resumeSets", 7), M = "__name", F = /* @__PURE__ */ new Set([
		"failed",
		"rolled_back",
		"blocked"
	]), L = {
		completed: "start.completed",
		failed: "start.failed",
		rolled_back: "start.rolled_back",
		paused: "start.paused",
		blocked: "start.blocked",
		started: "start.started"
	};
	function z(e) {
		if (e.auth_blocked) return { outcome: "blocked" };
		if (e.status === "completed") return {
			outcome: "completed",
			detail: e.outcome_label
		};
		if (e.status === "failed" && e.last_rollback) {
			let { node_label: t, node_id: n, message: r } = e.last_rollback;
			return {
				outcome: "rolled_back",
				step: t || n,
				detail: r
			};
		}
		return e.status === "failed" || e.status === "cancelled" ? {
			outcome: "failed",
			detail: e.error_message
		} : e.status === "paused" ? { outcome: "paused" } : null;
	}
	let H = t.$$host, U = ri(H), W = R(() => U.current?.state === "ready"), K = B(null), q = R(() => n() || A(K)), J = R(() => !!c() || !!d() || !!y()), ae = R(() => !!n() || !!r() || A(J)), oe = B(null), Y = B(null), X = R(() => A(oe) ?? A(Y)), se = B(v([])), ue = B(""), Q = B(!1), de = B(null), et = B(null), nt = B(!1), rt = B(v([])), it = B(v({})), at = B(v({})), ot = B(null), st = B(!1), ct = B(null), lt = B(!1), ut = B(!1), dt = B(0), en = B(v({})), tn = B(v({})), nn = B([]);
	x(() => {
		k(), V(nn, []);
	});
	let rn = null, an = R(() => {
		let e = U.current;
		if (!e || !A(de) || !A(rt).some((e) => e.kind === "folder")) return null;
		let t = or(k(), "resumeSets"), n = t && Object.fromEntries(Object.entries(t).filter(([, e]) => !A(nn).includes(e)));
		return {
			sources: ((e) => (rn?.client === e ? rn : rn = {
				client: e,
				sources: function(e) {
					async function t(t) {
						await G(e.DELETE("/upload-sets/{file_set_id}", { params: { path: { file_set_id: t } } }));
					}
					async function n(n, r, i) {
						let a = [];
						try {
							let t = Z((t) => G(e.GET("/upload-sets/{file_set_id}/files", {
								params: {
									path: { file_set_id: n },
									query: {
										cursor: t,
										limit: 200
									}
								},
								signal: i
							})));
							for await (let e of t) a.push(e);
						} catch (e) {
							if (e instanceof ie && e.status === 404) return null;
							throw e;
						}
						return a.length === r.size && a.every((e) => r.get(e.path)?.size === e.byte_size) ? a : (await t(n).catch((e) => {
							if (!(e instanceof ie)) throw e;
						}), null);
					}
					async function r(r, i) {
						let { signal: a } = i;
						a?.throwIfAborted();
						let o = new Map(r.map(({ path: e, file: t }) => [e, t])), s = i.resumeSetId ? await n(i.resumeSetId, o, a) : null, c, l, u, d;
						if (s) c = i.resumeSetId, l = s.flatMap((e) => e.refused_reason ? [{
							path: e.path,
							reason: e.refused_reason
						}] : []), u = s.filter((e) => e.stored).length, d = s.filter((e) => !e.stored && !e.refused_reason).map((e) => e.path);
						else {
							let t = r.map(({ path: e, file: t }) => ({
								path: e,
								byte_size: t.size
							})), n = await G(e.POST("/upload-sets", {
								body: {
									name: i.name,
									files: t
								},
								signal: a
							}));
							c = n.id, l = n.refused, u = 0;
							let o = new Set(l.map((e) => e.path));
							d = t.map((e) => e.path).filter((e) => !o.has(e));
						}
						let f = u + d.length;
						try {
							s || i.onSetCreated?.(c), i.onProgress?.({
								stored: u,
								total: f
							});
							let t = 0, n = !1, r = (await Promise.allSettled(Array.from({ length: 4 }, async () => {
								for (; !n && !a?.aborted && t < d.length;) {
									let r = d[t++], s = new FormData();
									s.append("path", r), s.append("file", o.get(r));
									try {
										await G(e.POST("/upload-sets/{file_set_id}/files", {
											params: { path: { file_set_id: c } },
											body: s,
											signal: a
										}));
									} catch (e) {
										throw n = !0, e;
									}
									u += 1, i.onProgress?.({
										stored: u,
										total: f
									});
								}
							}))).find((e) => e.status === "rejected");
							if (r) throw r.reason;
							a?.throwIfAborted(), await G(e.POST("/upload-sets/{file_set_id}/complete", {
								params: { path: { file_set_id: c } },
								signal: a
							}));
						} catch (e) {
							throw !s && a?.aborted && await t(c).catch(() => void 0), e;
						}
						return {
							value: (
							// ../agentflow-sdk/dist/folders.js
							function(e, t) {
								return { $fileSet: e };
							})(c),
							refused: l
						};
					}
					return {
						async watched() {
							return (await G(e.GET("/watched-folders"))).items;
						},
						subfolders(t, n, r) {
							return G(e.GET("/watched-folders/{file_set_id}/subfolders", { params: {
								path: { file_set_id: t },
								query: {
									path: n,
									cursor: r ?? void 0
								}
							} }));
						},
						preview(t, n, r, i) {
							return G(e.POST("/workflows/{workflow_id}/folder-preview", {
								params: { path: { workflow_id: t } },
								body: {
									field: n,
									file_set_id: r.$fileSet,
									path: r.path,
									version_id: i
								}
							}));
						},
						async uploadFolder(e, t) {
							return r(await tt(e), t);
						},
						async uploadFiles(e, t) {
							return r(function(e) {
								let t = new Set(e.map((e) => e.name)), n = /* @__PURE__ */ new Set();
								return e.map((e) => {
									let r = e.name;
									if (n.has(r)) {
										let e = r.lastIndexOf("."), [n, i] = e > 0 ? [r.slice(0, e), r.slice(e)] : [r, ""];
										for (let e = 2; t.has(r); e++) r = `${n} (${e})${i}`;
										t.add(r);
									}
									return n.add(r), {
										path: `files/${r}`,
										file: e
									};
								});
							}(e), t);
						},
						deleteSet: t
					};
				}(e)
			}).sources)(e.client),
			workflow: A(de).id,
			locale: e.locale,
			round: A(dt),
			resumeSets: n,
			uploadStarted: ni
		};
	}), on = B(customElements.get(au) !== void 0), sn = B(!1), cn = B(0), ln = B(!1), un = R(() => A(an) !== null);
	x(() => {
		if (A(cn), !A(un)) return;
		V(sn, !1);
		let e = !0;
		return ou().then(async () => {
			if (!e) return;
			let n = t.$$host.shadowRoot?.activeElement, r = n?.matches("[part=\"field-retry\"]") ? n.getAttribute("data-field") : null;
			V(on, !0), V(ln, !1), r !== null && (await P(), dn(`f-${r}`, () => e));
		}, (t) => {
			e && (V(sn, !0), V(ln, !1), U.current?.report(t));
		}), () => {
			e = !1;
		};
	});
	let dn = async (e, n) => {
		let r = t.$$host.shadowRoot;
		for (let i = 0; i < 30 && n(); i++) {
			if (r?.activeElement || document.activeElement && document.activeElement !== document.body && document.activeElement !== t.$$host) return;
			let n = r?.getElementById(e)?.shadowRoot?.querySelector("input[type=\"radio\"]:checked:not([disabled]), button:not([disabled]):not([aria-disabled=\"true\"])");
			if (n) return n.focus();
			await new Promise((e) => requestAnimationFrame(e));
		}
	}, er = () => {
		A(ln) || (V(ln, !0), l(cn));
	}, tr = R(() => A(un) && !A(on) && !A(sn)), rr = R(() => uc(A(rt), A(un) && (A(sn) || A(ln)))), ir = R(() => Object.values(A(en)).some(Boolean) || Object.values(A(tn)).some(Boolean) || A(tr)), ar = (e, t) => H.dispatchEvent(new CustomEvent(e, {
		detail: t,
		bubbles: !0,
		composed: !0
	})), $ = 0, sr = null;
	function cr() {
		let e = sr;
		e && (sr = null, clearTimeout(e.timer), e.announce("started"));
	}
	function lr() {
		$++, cr(), V(de, null), V(et, null), V(nt, !1), V(rt, [], !0), V(it, {}, !0), V(en, {}, !0), V(tn, {}, !0), V(at, {}, !0), V(ot, null), V(st, !1), V(ct, null), V(lt, !1), V(ut, !1);
	}
	async function ur(e) {
		let t = U.current;
		if (!t) return;
		let n = $;
		V(ut, !0);
		let r = [];
		try {
			for await (let e of Z((e) => G(t.client.GET("/workflows/startable", { params: { query: e ? {
				limit: 100,
				cursor: e
			} : { limit: 100 } } })))) r.push(e);
		} catch (e) {
			let r = t.report(e);
			n === $ && (V(ot, r, !0), V(ut, !1));
			return;
		}
		if (n !== $ || (V(ut, !1), V(se, r, !0), !e)) return;
		let i = r.find((t) => t.id === e);
		i ? await ti(i) : V(Q, !0);
	}
	let dr = (e) => A(et) ? oc(A(rt), A(et).params) : {
		...oc(A(rt), {}),
		[M]: e.name
	};
	async function ei(e, t, n) {
		let r = U.current;
		if (!r) return;
		let i = $;
		V(ut, !0);
		try {
			let a = await ss(r.client, "entity", e), [o, s] = await Promise.all([G(r.client.GET("/entities/{entity_id}", { params: { path: { entity_id: a } } })), G(r.client.GET("/entities/{entity_id}/records/{record_id}", { params: { path: {
				entity_id: a,
				record_id: t
			} } }))]);
			if (i !== $) return;
			let c = o.actions.find((e) => e.key === n);
			if (!c) {
				V(ut, !1), V(nt, !0);
				return;
			}
			let l = await G(r.client.GET("/workflows/{workflow_id}/input-contract", { params: { path: { workflow_id: c.workflow_id } } }));
			if (i !== $) return;
			if (!l.version_id) {
				V(ut, !1), V(Q, !0);
				return;
			}
			let u = ce(c, s), d = new Set(le(l, u.contextKeys, u.defaultKeys)), f = l.params_slots.filter((e) => u.params[e.key] == null), p = rc(f);
			if (d.size > 0 && l.form_definition_id) {
				let e = await G(r.client.GET("/workflow-versions/{version_id}/start-form", { params: { path: { version_id: l.version_id } } }));
				if (i !== $) return;
				p = nc(e.form_definition?.schema_json, e.form_definition?.ui_schema_json, f);
			}
			let m = p.filter((e) => d.has(e.key)), h = o.browser_config?.display_field, g = h ? s.body[h] : void 0, _ = typeof g == "string" && g.trim() || typeof g == "number" ? String(g) : s.id;
			V(ut, !1), V(rt, m, !0), V(et, {
				subject: u.subject,
				params: u.params,
				context: {
					entity_id: a,
					action_id: c.id,
					record_id: s.id
				},
				sync: c.mode === "sync"
			}, !0), V(it, oc(m, u.params), !0), V(de, {
				id: c.workflow_id,
				name: `${c.label} · ${_}`,
				version_id: l.version_id
			}, !0);
		} catch (e) {
			let t = r.report(e);
			if (i !== $) return;
			V(ot, t, !0), V(ut, !1);
		}
	}
	async function ti(e) {
		let t = U.current;
		if (!t || (lr(), !e)) return;
		let n = $;
		V(ut, !0);
		let r, i = [];
		try {
			r = await G(t.client.GET("/workflow-versions/{version_id}/start-form", { params: { path: { version_id: e.version_id } } })), n === $ && (!r.form_definition || ds(r.form_definition.schema_json)) && (i = (await G(t.client.GET("/workflows/{workflow_id}/input-contract", { params: { path: { workflow_id: e.id } } }))).params_slots);
		} catch (e) {
			let r = t.report(e);
			n === $ && (V(ot, r, !0), V(ut, !1));
			return;
		}
		if (n !== $) return;
		V(ut, !1);
		let a = {
			key: M,
			label: t.t("start.name"),
			kind: "text",
			required: !0
		}, o = r.form_definition;
		V(rt, [a, ...o ? nc(o.schema_json, o.ui_schema_json, i) : rc(i)], !0), V(it, dr(e), !0), V(de, e, !0);
	}
	let ni = (e, t) => ar("af-folder-upload-started", {
		setId: t,
		field: e
	});
	function ii(e) {
		V(ue, e, !0), ti(A(se).find((t) => t.id === e) ?? null);
	}
	async function ai() {
		let e = U.current, t = A(de);
		if (!e || !t || A(st) || A(ir) || A(rr).length > 0) return;
		V(ct, null);
		let n = A(et), r = n ? t.name : String(A(it)[M] ?? "").trim(), i = lc(A(rt), n ? A(it) : {
			...A(it),
			[M]: r
		});
		if (i.length > 0) {
			V(at, Object.fromEntries(i.map((t) => [t, e.t("form.required")])), !0);
			return;
		}
		let a = $;
		V(st, !0), V(ot, null), V(at, {}, !0);
		let o;
		try {
			o = await G(e.client.POST("/workflows/{workflow_id}/instances", {
				params: { path: { workflow_id: t.id } },
				body: n ? {
					name: r,
					subject: n.subject,
					params: {
						...Object.fromEntries(Object.entries(n.params).filter(([e]) => !A(rt).some((t) => t.key === e))),
						...cc(A(rt), A(it))
					},
					version_id: t.version_id,
					action_context: n.context,
					...n.sync ? { wait_ms: 5e3 } : {}
				} : {
					name: r,
					version_id: t.version_id,
					input_payload: cc(A(rt).filter((e) => e.key !== M), A(it)),
					...D() ? { subject: {
						kind: "record",
						record_id: D()
					} } : {}
				}
			}));
		} catch (t) {
			let n = e.report(t);
			if (a !== $) return;
			if (V(st, !1), n?.code === "ACTION_NOT_VISIBLE") {
				V(de, null), V(nt, !0);
				return;
			}
			V(at, dc(n?.fieldErrors), !0), V(ot, n, !0);
			return;
		}
		let s = (e) => ar("workflow-started", {
			instanceId: o.id,
			workflowId: t.id,
			...e ? { outcome: e } : {}
		}), c = A(rt).flatMap((e) => e.kind === "folder" ? [A(it)[e.key]?.$fileSet] : []).filter((e) => e !== void 0);
		c.length && V(nn, [...A(nn), ...c]);
		let u = n?.sync ? z(o) : { outcome: "started" };
		if (n?.sync ? (u || a !== $) && s(u?.outcome ?? "started") : s(), a !== $) return;
		let d = (e) => {
			V(st, !1), V(lt, !1), V(it, dr(t), !0), V(en, {}, !0), V(tn, {}, !0), l(dt), V(ct, e, !0);
		};
		if (u) return d(u);
		V(lt, !0);
		let f = {
			timer: void 0,
			announce: s
		};
		sr = f;
		let p = 0, m = async () => {
			p += 2e3;
			let t;
			try {
				t = z(await G(e.client.GET("/instances/{instance_id}", { params: { path: { instance_id: o.id } } })));
			} catch (n) {
				nr(n).type !== "other" && e.report(n), t = { outcome: "started" };
			}
			sr === f && ((t ??= p >= 3e4 ? { outcome: "started" } : null) ? (sr = null, s(t.outcome), d(t)) : f.timer = setTimeout(m, 2e3));
		};
		f.timer = setTimeout(m, 2e3);
	}
	x(() => () => {
		$++, cr();
	}), x(() => {
		n(), r(), V(K, null), V(oe, null);
	}), x(() => {
		A(q), r(), c(), d(), y(), lr(), V(se, [], !0), V(ue, ""), V(Q, !1);
	}), x(() => {
		if (!A(W) || A(J) || n() || !r()) return;
		let e = r();
		b(async () => {
			let t = U.current;
			if (!t) return;
			let n = $;
			try {
				let r = await ss(t.client, "workflow", e);
				n === $ && V(K, r, !0);
			} catch (e) {
				let r = t.report(e);
				n === $ && V(oe, r, !0);
			}
		});
	}), x(() => {
		if (!A(W) || A(J) || r() && !n() && !A(q)) return;
		let e = A(q);
		b(() => ur(e));
	}), x(() => {
		if (!A(W) || !c() || !d() || !y()) return;
		let [e, t, n] = [
			c(),
			d(),
			y()
		];
		b(() => ei(e, t, n));
	}), x(() => {
		if (V(Y, null), !A(W) || A(J) || !w()) return;
		let e = w();
		b(async () => {
			let t = U.current;
			if (t) try {
				await ss(t.client, "entity", e);
			} catch (n) {
				let r = t.report(n);
				w() === e && V(Y, r, !0);
			}
		});
	});
	var oi = {
		get workflowId() {
			return n();
		},
		set workflowId(e) {
			n(e), S();
		},
		get workflowKey() {
			return r();
		},
		set workflowKey(e) {
			r(e), S();
		},
		get entity() {
			return c();
		},
		set entity(e) {
			c(e), S();
		},
		get record() {
			return d();
		},
		set record(e) {
			d(e), S();
		},
		get action() {
			return y();
		},
		set action(e) {
			y(e), S();
		},
		get subjectEntity() {
			return w();
		},
		set subjectEntity(e) {
			w(e), S();
		},
		get subjectRecord() {
			return D();
		},
		set subjectRecord(e) {
			D(e), S();
		},
		get resumeSets() {
			return k();
		},
		set resumeSets(e) {
			k(e), S();
		}
	}, si = g(), ci = O(si), li = (e) => {
		let t = R(() => U.current.t);
		var n = g(), r = O(n), o = (e) => {
			var n = cu(), r = j(n), i = (e) => {
				var t = re();
				I(() => h(t, A(X).detail)), m(e, t);
			}, o = (e) => {
				var n = re();
				I((e) => h(n, e), [() => A(t)("common.error", { code: A(X).code })]), m(e, n);
			};
			p(r, (e) => {
				A(X).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
			});
			var s = C(r, 2), c = (e) => {
				var n = su(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(X).requestId })]), m(e, n);
			};
			p(s, (e) => {
				A(X).requestId && e(c);
			}), a(n), m(e, n);
		}, c = (e) => {
			var n = lu(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("start.not_startable")]), m(e, n);
		}, l = (e) => {
			var n = sd(), r = O(n), o = (e) => {
				var n = du(), r = j(n), i = C(r), o = j(i);
				o.value = o.__value = "";
				var c = C(o);
				f(c, 17, () => A(se), (e) => e.id, (e, t) => {
					var n = uu(), r = T(n, !0), i = {};
					I(() => {
						h(r, A(t).name), i !== (i = A(t).id) && (n.value = (n.__value = i) ?? "");
					}), m(e, n);
				}), a(i), s(i), a(n), I((e) => h(r, `${e ?? ""} `), [() => A(t)("start.choose")]), E(i, () => A(ue), ii), m(e, n);
			};
			p(r, (e) => {
				A(ae) || e(o);
			});
			var c = C(r, 2), l = (e) => {
				var n = ed(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
			};
			p(c, (e) => {
				A(ut) && e(l);
			});
			var d = C(c, 2), g = (e) => {
				var n = cu(), r = j(n), i = (e) => {
					var t = re();
					I(() => h(t, A(ot).detail)), m(e, t);
				}, o = (e) => {
					var n = re();
					I((e) => h(n, e), [() => A(t)("common.error", { code: A(ot).code })]), m(e, n);
				};
				p(r, (e) => {
					A(ot).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
				});
				var s = C(r, 2), c = (e) => {
					var n = su(), r = C(O(n), 1, !0);
					I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(ot).requestId })]), m(e, n);
				};
				p(s, (e) => {
					A(ot).requestId && e(c);
				}), a(n), m(e, n);
			};
			p(d, (e) => {
				A(ot) && e(g);
			});
			var _ = C(d, 2), v = (e) => {
				var n = td(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("start.running")]), m(e, n);
			};
			p(_, (e) => {
				A(lt) && e(v);
			});
			var y = C(_, 2), b = (e) => {
				let n = R(() => F.has(A(ct).outcome));
				var r = nd();
				let o;
				var s = j(r), c = (e) => {
					var n = re();
					I((e) => h(n, e), [() => A(t)(L.rolled_back, {
						step: A(ct).step ?? "",
						message: A(ct).detail ?? ""
					})]), m(e, n);
				}, l = (e) => {
					var n = re();
					I((e) => h(n, e), [() => A(ct).detail || A(t)(L[A(ct).outcome])]), m(e, n);
				};
				p(s, (e) => {
					A(ct).outcome === "rolled_back" ? e(c) : e(l, -1);
				}), a(r), I(() => {
					u(r, "role", A(n) ? "alert" : "status"), o = i(r, 1, "svelte-1o3y7sj", null, o, { error: A(n) });
				}), m(e, r);
			};
			p(y, (e) => {
				A(ct) && e(b);
			});
			var x = C(y, 2), S = (e) => {
				var n = rd(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("start.action_unavailable")]), m(e, n);
			};
			p(x, (e) => {
				A(nt) && e(S);
			});
			var w = C(x, 2), te = (e) => {
				var n = od(), r = j(n), i = (e) => {
					var t = id(), n = T(t, !0);
					I(() => h(n, A(de).name)), m(e, t);
				};
				p(r, (e) => {
					A(et) && e(i);
				});
				var o = C(r, 2);
				as(o, {
					get fields() {
						return A(rt);
					},
					get errors() {
						return A(at);
					},
					get disabled() {
						return A(st);
					},
					get t() {
						return A(t);
					},
					get folders() {
						return A(an);
					},
					get foldersReady() {
						return A(on);
					},
					get foldersFailed() {
						return A(sn);
					},
					get foldersRetrying() {
						return A(ln);
					},
					onFolderRetry: er,
					get values() {
						return A(it);
					},
					set values(e) {
						V(it, e, !0);
					},
					get uploading() {
						return A(en);
					},
					set uploading(e) {
						V(en, e, !0);
					},
					get refusing() {
						return A(tn);
					},
					set refusing(e) {
						V(tn, e, !0);
					}
				});
				var s = C(o, 2), c = (e) => {
					var n = ad(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("form.unsupported_required")]), m(e, n);
				};
				p(s, (e) => {
					A(rr).length > 0 && e(c);
				});
				var l = C(s, 2), u = j(l), d = T(u, !0);
				a(l), a(n), I((e) => {
					u.disabled = A(st) || A(ir) || A(rr).length > 0, h(d, e);
				}, [() => A(t)("start.submit")]), ee("submit", n, (e) => e.preventDefault()), N("click", u, ai), m(e, n);
			};
			p(w, (e) => {
				A(de) && e(te);
			}), m(e, n);
		};
		p(r, (e) => {
			A(X) ? e(o) : A(Q) ? e(c, 1) : e(l, -1);
		}), m(e, n);
	};
	return p(ci, (e) => {
		U.current && A(W) && e(li);
	}), m(e, si), o(oi);
}
r(["click"]), t(ld, {
	workflowId: {
		attribute: "workflow-id",
		type: "String"
	},
	workflowKey: {
		attribute: "workflow-key",
		type: "String"
	},
	entity: {
		attribute: "entity",
		type: "String"
	},
	record: {
		attribute: "record",
		type: "String"
	},
	action: {
		attribute: "action",
		type: "String"
	},
	subjectEntity: {
		attribute: "subject-entity",
		type: "String"
	},
	subjectRecord: {
		attribute: "subject-record",
		type: "String"
	},
	resumeSets: {}
}, [], [], { mode: "open" });
// src/elements/Task.svelte
var ud = {
	hash: "svelte-je5mvm",
	code: ":host {display:contents;}"
};
function dd(e, t) {
	te(t, !0), ne(e, ud);
	let n = _(t, "record", 7, void 0), r = _(t, "entity", 7, void 0), i = {
		loading: "loading",
		ready: "ready",
		not_found: "not-found",
		finished: "finished",
		error: "error"
	}, a = t.$$host, s = ri(a), c = R(() => s.current !== null), l = R(() => s.current?.tasks ?? null), u = dn(a, sn, null);
	function d(e) {
		a.getAttribute("state") !== e && a.setAttribute("state", e);
	}
	x(() => {
		let e = A(l), t = n(), o = r();
		if (!A(c)) d("loading");
		else if (!e) d("unsupported");
		else if (!t) d("not-found");
		else return b(() => {
			let n = e.open(o ? {
				record: t,
				entity: o
			} : { record: t }), r = n.state.lastEvent?.seq ?? null, s = !1, c = (e) => {
				if (s) return;
				d(i[e.status] ?? "loading");
				let n = e.lastEvent;
				if (!n || n.seq === r) return;
				r = n.seq;
				let c = {
					recordId: e.record?.id ?? t,
					entityId: e.record?.entity ?? o ?? ""
				};
				n.actionId !== void 0 && (c.actionId = n.actionId), a.dispatchEvent(new CustomEvent(`agentflow-task-${n.kind}`, {
					detail: c,
					bubbles: !0,
					composed: !0
				}));
			};
			c(n.state);
			let l = n.subscribe(c);
			return u.set(n), () => {
				s = !0, l(), u.set(null), n.close();
			};
		});
	}), x(() => () => u.dispose());
	var f = {
		get record() {
			return n();
		},
		set record(e = void 0) {
			n(e), S();
		},
		get entity() {
			return r();
		},
		set entity(e = void 0) {
			r(e), S();
		}
	}, p = g(), h = O(p);
	return H(h, t, "default", {}, null), m(e, p), o(f);
}
t(dd, {
	record: {
		attribute: "record",
		type: "String"
	},
	entity: {
		attribute: "entity",
		type: "String"
	}
}, ["default"], [], { mode: "open" });
// src/elements/TaskDetail.svelte
var ef = e("<header part=\"header\"><h2 part=\"title\" class=\"svelte-xgtj81\"> </h2> <p part=\"meta\" class=\"muted svelte-xgtj81\"> </p></header>"), tf = e("<br/> ", 1), nf = e("<p part=\"error\" class=\"error svelte-xgtj81\" role=\"alert\"><!> <!> <!></p>"), rf = e("<p class=\"muted svelte-xgtj81\"> </p>"), af = e("<p part=\"notice\"> </p>"), of = e("<button part=\"button\" type=\"button\" class=\"secondary svelte-xgtj81\"> </button>"), sf = e("<button part=\"button\" type=\"button\" class=\"svelte-xgtj81\"> </button>"), cf = e("<div part=\"actions\" class=\"svelte-xgtj81\"><button part=\"button\" type=\"button\" class=\"svelte-xgtj81\"> </button></div>"), lf = e("<!> <div part=\"actions\" class=\"svelte-xgtj81\"><!> <!></div>", 1), uf = e("<p part=\"notice\"> </p> <div part=\"actions\" class=\"svelte-xgtj81\"><!></div>", 1), df = e("<p part=\"notice\" class=\"error svelte-xgtj81\"> </p>"), ep = e("<form part=\"form\"><!> <!> <!> <!> <!> <!> <div part=\"actions\" class=\"svelte-xgtj81\"><!> <!></div></form>"), tp = e("<!> <!> <!> <!>", 1), np = {
	hash: "svelte-xgtj81",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}h2.svelte-xgtj81 {margin:0 0 4px;font-size:1.25em;}.muted.svelte-xgtj81 {color:var(--agentflow-muted, #667085);margin:0 0 var(--agentflow-gap, 12px);}.error.svelte-xgtj81 {color:var(--agentflow-danger, #b42318);}[part='actions'].svelte-xgtj81 {display:flex;gap:8px;flex-wrap:wrap;}button.svelte-xgtj81 {font:inherit;padding:6px 14px;cursor:pointer;border-radius:var(--agentflow-radius, 6px);border:1px solid var(--agentflow-accent, #1570ef);background:var(--agentflow-accent, #1570ef);color:var(--agentflow-accent-text, #fff);}button.secondary.svelte-xgtj81 {background:transparent;color:var(--agentflow-accent, #1570ef);}button.svelte-xgtj81:disabled {opacity:0.5;cursor:default;}"
};
function rp(e, t) {
	te(t, !0), ne(e, np);
	let n = _(t, "entityId", 7), r = _(t, "entityKey", 7), i = _(t, "recordId", 7), s = {
		id: null,
		name: null,
		title: null
	}, c = t.$$host, l = ri(c), u = R(() => l.current?.state === "ready"), d = B(null), y = B(null), w = 0, E = R(() => n() || A(d)), D = B(null), k = B(v(s)), M = B(!1), P = B(v([])), F = B(v({})), L = B(v({})), z = B(null), H = R(() => A(z) ?? A(y)), U = R(() => {
		let e = Object.keys(dc(A(z)?.fieldErrors));
		return e.length > 0 && e.every((e) => A(P).some((t) => t.key === e));
	}), W = B(!1), ie = B(!1), K = B(!1), q = R(() => !!l.current?.signing && !A(K)), J = R(() => !!A(k).id && A(k).id === l.current?.caller?.id), ae = R(() => !!A(D) && A(D).step_status !== "open"), oe = R(() => !!A(D) && A(D).step_status === "open" && A(D).signed), Y = R(() => uc(A(P))), X = R(() => A(D)?.actions.find((e) => e.id === A(D)?.signed_action_id)), se = R(() => A(D)?.actions.filter((e) => e.id !== A(X)?.id) ?? []), ce = R(() => !!A(X) && A(q)), le = R(() => {
		let e = A(D)?.entity_view;
		return e?.mode !== "selectable" || e.view?.type !== "grid" && e.view?.type !== "kanban" ? !1 : (e.min_selection ?? 1) > 0;
	}), Z = (e, t) => c.dispatchEvent(new CustomEvent(e, {
		detail: t,
		bubbles: !0,
		composed: !0
	}));
	function ue(e) {
		V(D, e, !0);
		let t = new Set(e.locked_fields ?? []);
		V(P, nc(e.form_definition?.schema_json, e.form_definition?.ui_schema_json).map((e) => t.has(e.key) ? {
			...e,
			locked: !0
		} : e), !0), V(F, oc(A(P), e.draft_payload ?? e.prefill ?? {}), !0), V(L, {}, !0);
	}
	let Q = 0;
	async function de(e, t) {
		let n = l.current;
		if (!n || !e || !t) return;
		let r = Q;
		V(ie, !0), V(K, !1);
		try {
			let i = {
				entity_id: e,
				record_id: t
			}, [a, o] = await Promise.all([n.client.GET("/entities/{entity_id}/records/{record_id}/step", { params: { path: i } }), n.client.GET("/entities/{entity_id}/records/{record_id}", { params: { path: i } })]);
			if (a.response.status === 404) {
				r === Q && (V(D, null), V(k, s, !0)), await G(Promise.resolve(o)), r === Q && V(M, !0);
				return;
			}
			let c = await G(Promise.resolve(a)), l = await G(Promise.resolve(o));
			if (r !== Q) return;
			V(M, !1);
			let u = typeof l.body.claimed_by == "string" ? l.body.claimed_by : null;
			V(k, {
				id: u,
				name: u ? l.ref_labels?.claimed_by ?? null : null,
				title: typeof l.body.title == "string" ? l.body.title : null
			}, !0), ue(c);
		} catch (e) {
			let t = n.report(e);
			r === Q && V(z, t, !0);
		} finally {
			r === Q && V(ie, !1);
		}
	}
	async function et(e) {
		let t = l.current;
		if (!t || !A(D)) return;
		let n = A(E), r = i();
		if (!n) return;
		let a = Q;
		V(W, !0), V(z, null);
		try {
			let i = e === "claim" ? "/entities/{entity_id}/records/{record_id}/work/claim" : "/entities/{entity_id}/records/{record_id}/work/release";
			await G(t.client.POST(i, { params: { path: {
				entity_id: n,
				record_id: r
			} } })), a === Q && await de(n, r), Z(e === "claim" ? "task-claimed" : "task-released", {
				recordId: r,
				entityId: n
			});
		} catch (e) {
			let i = t.report(e);
			if (a !== Q) return;
			V(z, i, !0), i && await de(n, r);
		} finally {
			a === Q && V(W, !1);
		}
	}
	async function tt() {
		let e = l.current;
		if (!e?.signing || !A(D)) return;
		let t = A(E), n = i();
		if (!t) return;
		let r = Q;
		V(W, !0), V(z, null);
		try {
			let i = await e.signing.sign({
				entity: t,
				record: n
			});
			r === Q && (await de(t, n), i === "nothing_to_sign" && V(K, !0), i === "closed" && r === Q && !A(z) && (A(M) || A(ae) || !A(J)) && Z("agentflow-task-changed", {
				recordId: n,
				entityId: t
			})), (i === "signed" || i === "declined") && Z(i === "signed" ? "agentflow-signed" : "agentflow-declined", {
				recordId: n,
				entityId: t
			});
		} catch (i) {
			let a = e.report(i);
			if (r !== Q) return;
			V(z, a, !0), a && await de(t, n);
		} finally {
			r === Q && V(W, !1);
		}
	}
	async function nt(e) {
		let t = l.current;
		if (!t || !A(D)) return;
		let n = lc(A(P), A(F));
		if (n.length > 0) {
			V(L, Object.fromEntries(n.map((e) => [e, t.t("form.required")])), !0);
			return;
		}
		let r = A(E), a = i();
		if (!r) return;
		let o = Q;
		V(W, !0), V(z, null), V(L, {}, !0);
		try {
			let n = cc(A(P), A(F));
			e && (n._action = e);
			let i = await G(t.client.POST("/entities/{entity_id}/records/{record_id}/step/submit", {
				params: { path: {
					entity_id: r,
					record_id: a
				} },
				body: { payload: n }
			}));
			o === Q && ue(i), Z("task-submitted", {
				recordId: a,
				entityId: r,
				actionId: e
			});
		} catch (e) {
			let n = t.report(e);
			if (o !== Q) return;
			V(L, dc(n?.fieldErrors), !0), V(z, n, !0);
		} finally {
			o === Q && V(W, !1);
		}
	}
	x(() => {
		n(), r(), w++, V(d, null), V(y, null);
	}), x(() => {
		A(E), r(), i(), Q++, V(D, null), V(M, !1), V(k, s, !0), V(z, null), V(L, {}, !0), V(W, !1), V(ie, !1);
	}), x(() => {
		if (!A(u) || n() || !r()) return;
		let e = r();
		b(async () => {
			let t = l.current;
			if (!t) return;
			let n = w;
			try {
				let r = await ss(t.client, "entity", e);
				n === w && V(d, r, !0);
			} catch (e) {
				let r = t.report(e);
				n === w && V(y, r, !0);
			}
		});
	}), x(() => {
		if (!A(u) || !A(E)) return;
		let e = A(E), t = i();
		b(() => de(e, t));
	});
	var rt = {
		get entityId() {
			return n();
		},
		set entityId(e) {
			n(e), S();
		},
		get entityKey() {
			return r();
		},
		set entityKey(e) {
			r(e), S();
		},
		get recordId() {
			return i();
		},
		set recordId(e) {
			i(e), S();
		}
	}, it = g(), at = O(it), ot = (e) => {
		let t = R(() => l.current.t);
		var n = tp(), r = O(n), i = (e) => {
			var t = ef(), n = j(t), r = T(n, !0), i = C(n, 2), o = T(i, !0);
			a(t), I((e) => {
				h(r, A(k).title ?? A(D).run.step_label), h(o, e);
			}, [() => [A(D).run.workflow_name, A(D).instance_name].filter(Boolean).join(" · ")]), m(e, t);
		};
		p(r, (e) => {
			A(D) && !A(M) && e(i);
		});
		var o = C(r, 2), s = (e) => {
			var n = nf(), r = j(n), i = (e) => {
				var t = re();
				I(() => h(t, A(H).detail)), m(e, t);
			}, o = (e) => {
				var n = re();
				I((e) => h(n, e), [() => A(t)("common.error", { code: A(H).code })]), m(e, n);
			};
			p(r, (e) => {
				A(H).code === "APP_KEY_MISSING" ? e(i) : e(o, -1);
			});
			var s = C(r, 2), c = (e) => {
				var t = tf(), n = C(O(t), 1, !0);
				I(() => h(n, A(H).detail)), m(e, t);
			};
			p(s, (e) => {
				A(H).status === 422 && A(H).detail && !A(U) && e(c);
			});
			var l = C(s, 2), u = (e) => {
				var n = tf(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(H).requestId })]), m(e, n);
			};
			p(l, (e) => {
				A(H).requestId && e(u);
			}), a(n), m(e, n);
		};
		p(o, (e) => {
			A(H) && e(s);
		});
		var c = C(o, 2), u = (e) => {
			var n = rf(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
		};
		p(c, (e) => {
			A(ie) && e(u);
		});
		var d = C(c, 2), _ = (e) => {
			var n = af(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("task.withheld")]), m(e, n);
		}, v = (e) => {
			let n = (e) => {
				var n = of(), r = T(n, !0);
				I((e) => {
					n.disabled = A(W), h(r, e);
				}, [() => A(t)("task.release")]), N("click", n, () => et("release")), m(e, n);
			}, r = (e) => {
				var n = sf(), r = T(n, !0);
				I((e) => {
					n.disabled = A(W), h(r, e);
				}, [() => A(t)("task.sign")]), N("click", n, tt), m(e, n);
			};
			var i = g(), o = O(i), s = (e) => {
				var n = af(), r = T(n, !0);
				I((e) => h(r, e), [() => A(D).step_status === "cancelled" ? A(t)("task.cancelled") : A(t)("task.done")]), m(e, n);
			}, c = (e) => {
				var n = af(), r = T(n, !0);
				I((e) => h(r, e), [() => A(t)("task.signed_waiting")]), m(e, n);
			}, l = (e) => {
				var n = cf(), r = j(n), i = T(r, !0);
				a(n), I((e) => {
					r.disabled = A(W), h(i, e);
				}, [() => A(t)("task.claim")]), N("click", r, () => et("claim")), m(e, n);
			}, u = (e) => {
				var i = lf(), o = O(i), s = (e) => {
					var n = af(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("task.sign_elsewhere")]), m(e, n);
				};
				p(o, (e) => {
					A(q) || e(s);
				});
				var c = C(o, 2), l = j(c);
				n(l);
				var u = C(l, 2), d = (e) => {
					r(e);
				};
				p(u, (e) => {
					A(q) && e(d);
				}), a(c), m(e, i);
			}, d = (e) => {
				var r = uf(), i = O(r), o = T(i, !0), s = C(i, 2), c = j(s);
				n(c), a(s), I((e) => h(o, e), [() => A(t)("task.select_elsewhere")]), m(e, r);
			}, _ = (e) => {
				var i = ep(), o = j(i);
				{
					let e = R(() => A(W) || A(ce));
					as(o, {
						get fields() {
							return A(P);
						},
						get errors() {
							return A(L);
						},
						get disabled() {
							return A(e);
						},
						get t() {
							return A(t);
						},
						get values() {
							return A(F);
						},
						set values(e) {
							V(F, e, !0);
						}
					});
				}
				var s = C(o, 2), c = (e) => {
					var n = df(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("form.unsupported_required")]), m(e, n);
				};
				p(s, (e) => {
					A(Y).length > 0 && !A(ce) && e(c);
				});
				var l = C(s, 2), u = (e) => {
					var n = af(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("task.fields_locked")]), m(e, n);
				}, d = R(() => A(P).some((e) => e.locked));
				p(l, (e) => {
					A(d) && e(u);
				});
				var _ = C(l, 2), v = (e) => {
					var n = af(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("task.no_actions")]), m(e, n);
				};
				p(_, (e) => {
					A(D).actions_gated_out && e(v);
				});
				var y = C(_, 2), b = (e) => {
					var n = af(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("task.sign_elsewhere")]), m(e, n);
				};
				p(y, (e) => {
					A(X) && !A(q) && e(b);
				});
				var x = C(y, 2), S = (e) => {
					var n = af(), r = T(n, !0);
					I((e) => h(r, e), [() => A(t)("task.sign_in_dialog")]), m(e, n);
				};
				p(x, (e) => {
					A(ce) && e(S);
				});
				var w = C(x, 2), E = j(w);
				n(E);
				var te = C(E, 2), k = (e) => {
					r(e);
				}, ne = (e) => {
					var t = g(), n = O(t);
					f(n, 17, () => A(se), (e) => e.id, (e, t) => {
						var n = sf(), r = T(n, !0);
						I(() => {
							n.disabled = A(W) || A(Y).length > 0, h(r, A(t).label);
						}), N("click", n, () => nt(A(t).id)), m(e, n);
					}), m(e, t);
				}, M = (e) => {
					var n = sf(), r = T(n, !0);
					I((e) => {
						n.disabled = A(W) || A(Y).length > 0, h(r, e);
					}, [() => A(t)("task.submit")]), N("click", n, () => nt(null)), m(e, n);
				};
				p(te, (e) => {
					A(ce) ? e(k) : A(D).actions.length > 0 ? e(ne, 1) : A(D).actions_gated_out || e(M, 2);
				}), a(w), a(i), ee("submit", i, (e) => e.preventDefault()), m(e, i);
			}, v = (e) => {
				var n = af(), r = T(n, !0);
				I((e) => h(r, e), [() => A(k).name ? A(t)("task.claimed_by", { name: A(k).name }) : A(t)("task.claimed_by_someone")]), m(e, n);
			};
			p(o, (e) => {
				A(ae) ? e(s) : A(oe) ? e(c, 1) : A(k).id ? A(J) && (A(D).kind === "signature" || A(D).signs && !A(X)) ? e(u, 3) : A(J) && A(le) ? e(d, 4) : A(J) ? e(_, 5) : e(v, -1) : e(l, 2);
			}), m(e, i);
		};
		p(d, (e) => {
			A(M) ? e(_) : A(D) && e(v, 1);
		}), m(e, n);
	};
	return p(at, (e) => {
		l.current && A(u) && e(ot);
	}), m(e, it), o(rt);
}
r(["click"]), t(rp, {
	entityId: {
		attribute: "entity-id",
		type: "String"
	},
	entityKey: {
		attribute: "entity-key",
		type: "String"
	},
	recordId: {
		attribute: "record-id",
		type: "String"
	}
}, [], [], { mode: "open" });
// src/elements/TaskInbox.svelte
var ip = e("<br/> ", 1), ap = e("<p part=\"error\" class=\"error svelte-j92hy\" role=\"alert\"> <!></p>"), op = e("<p part=\"empty\" class=\"muted svelte-j92hy\"> </p>"), sp = e("<tr part=\"row\" tabindex=\"0\" class=\"svelte-j92hy\"><td class=\"svelte-j92hy\"> </td><td class=\"svelte-j92hy\"> </td><td class=\"svelte-j92hy\"> </td><td class=\"svelte-j92hy\"> </td></tr>"), cp = e("<table part=\"table\" class=\"svelte-j92hy\"><thead><tr><th class=\"svelte-j92hy\"> </th><th class=\"svelte-j92hy\"> </th><th class=\"svelte-j92hy\"> </th><th class=\"svelte-j92hy\"> </th></tr></thead><tbody></tbody></table>"), lp = e("<p class=\"muted svelte-j92hy\"> </p>"), up = e("<button part=\"load-more\" type=\"button\" class=\"svelte-j92hy\"> </button>"), dp = e("<!> <!> <!> <!>", 1), em = {
	hash: "svelte-j92hy",
	code: ":host {display:block;font-family:var(--agentflow-font, system-ui, sans-serif);color:var(--agentflow-text, #101828);}table.svelte-j92hy {width:100%;border-collapse:collapse;}th.svelte-j92hy, td.svelte-j92hy {text-align:start;padding:8px;border-block-end:1px solid var(--agentflow-border, #eaecf0);}tr[part='row'].svelte-j92hy {cursor:pointer;}tr[part='row'].svelte-j92hy:hover, tr[part='row'].svelte-j92hy:focus {background:color-mix(in srgb, var(--agentflow-accent, #1570ef) 8%, transparent);}.muted.svelte-j92hy {color:var(--agentflow-muted, #667085);}.error.svelte-j92hy {color:var(--agentflow-danger, #b42318);}button.svelte-j92hy {font:inherit;margin-block-start:var(--agentflow-gap, 12px);padding:6px 12px;cursor:pointer;border:1px solid var(--agentflow-border, #d0d5dd);border-radius:var(--agentflow-radius, 6px);background:transparent;}"
};
function tm(e, t) {
	te(t, !0), ne(e, em);
	let n = _(t, "view", 7), r = _(t, "pageSize", 7), i = _(t, "signs", 7), s = R(() => n() === "mine" || n() === "claimable" ? n() : "all"), c = R(() => $(r())), l = R(() => i() === "true" || i() !== "false" && void 0), u = t.$$host, d = ri(u), y = R(() => d.current?.state === "ready"), w = B(v([])), ee = B(null), E = B(!1), D = B(!1), k = B(null), M = 0;
	async function P(e) {
		let t = d.current;
		if (!t) return;
		let n = ++M;
		V(D, !0), V(k, null), e || V(ee, null);
		try {
			let r = {
				view: A(s),
				live: !0,
				limit: A(c)
			};
			A(l) !== void 0 && (r.signs = A(l)), e && (r.cursor = e);
			let i = await G(t.client.GET("/work", { params: { query: r } }));
			if (n !== M) return;
			let a = i.items.filter((e) => e.step);
			V(w, e ? [...A(w), ...a] : a, !0), V(ee, i.next_cursor, !0), V(E, !0);
		} catch (r) {
			let i = t.report(r);
			n === M && (V(k, i, !0), e || V(w, [], !0));
		} finally {
			n === M && V(D, !1);
		}
	}
	x(() => {
		A(y) && (A(s), A(c), A(l), b(() => P()));
	});
	let F = (e) => u.dispatchEvent(new CustomEvent("task-select", {
		detail: {
			recordId: e.id,
			entityId: e.entity_id
		},
		bubbles: !0,
		composed: !0
	}));
	var re = {
		get view() {
			return n();
		},
		set view(e) {
			n(e), S();
		},
		get pageSize() {
			return r();
		},
		set pageSize(e) {
			r(e), S();
		},
		get signs() {
			return i();
		},
		set signs(e) {
			i(e), S();
		}
	}, L = g(), z = O(L), H = (e) => {
		let t = R(() => d.current.t);
		var n = dp(), r = O(n), i = (e) => {
			var n = ap(), r = j(n), i = C(r), o = (e) => {
				var n = ip(), r = C(O(n), 1, !0);
				I((e) => h(r, e), [() => A(t)("common.request_id", { id: A(k).requestId })]), m(e, n);
			};
			p(i, (e) => {
				A(k).requestId && e(o);
			}), a(n), I((e) => h(r, `${e ?? ""} `), [() => A(t)("common.error", { code: A(k).code })]), m(e, n);
		};
		p(r, (e) => {
			A(k) && e(i);
		});
		var o = C(r, 2), s = (e) => {
			var n = op(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("inbox.empty")]), m(e, n);
		}, c = (e) => {
			var n = cp(), r = j(n), i = j(r), o = j(i), s = T(o, !0), c = C(o), l = T(c, !0), u = C(c), p = T(u, !0), g = C(u), _ = T(g, !0);
			a(i), a(r);
			var v = C(r);
			f(v, 21, () => A(w), (e) => e.id, (e, n) => {
				var r = sp(), i = j(r), o = T(i, !0), s = C(i), c = T(s, !0), l = C(s), u = T(l, !0), f = C(l), p = T(f, !0);
				a(r), I((e, t) => {
					h(o, A(n).step?.step.label || A(n).step?.step.key), h(c, A(n).step?.workflow.name ?? ""), h(u, e), h(p, t);
				}, [() => A(t)(A(n).claimed_by_user_id ? "status.claimed" : "status.open"), () => U(A(n).due_at, d.current.locale)]), N("click", r, () => F(A(n))), N("keydown", r, (e) => e.key === "Enter" && F(A(n))), m(e, r);
			}), a(v), a(n), I((e, t, n, r) => {
				h(s, e), h(l, t), h(p, n), h(_, r);
			}, [
				() => A(t)("inbox.column.task"),
				() => A(t)("inbox.column.workflow"),
				() => A(t)("inbox.column.status"),
				() => A(t)("inbox.column.due")
			]), m(e, n);
		};
		p(o, (e) => {
			A(E) && !A(D) && A(w).length === 0 && !A(k) && !A(ee) ? e(s) : A(w).length > 0 && e(c, 1);
		});
		var l = C(o, 2), u = (e) => {
			var n = lp(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.loading")]), m(e, n);
		};
		p(l, (e) => {
			A(D) && e(u);
		});
		var g = C(l, 2), _ = (e) => {
			var n = up(), r = T(n, !0);
			I((e) => h(r, e), [() => A(t)("common.load_more")]), N("click", n, () => P(A(ee) ?? void 0)), m(e, n);
		};
		p(g, (e) => {
			A(ee) && !A(D) && e(_);
		}), m(e, n);
	};
	return p(z, (e) => {
		d.current && A(y) && e(H);
	}), m(e, L), o(re);
}
r(["click", "keydown"]), t(tm, {
	view: {
		attribute: "view",
		type: "String"
	},
	pageSize: {
		attribute: "page-size",
		type: "Number"
	},
	signs: {
		attribute: "signs",
		type: "String"
	}
}, [], [], { mode: "open" });
// src/session.ts
function nm(e, t) {
	let n = nn(t), r = e ?? `${location.pathname}${location.search}${location.hash}`;
	location.assign(`${n}/auth/login?returnTo=${encodeURIComponent(r)}`);
}
function rm(e) {
	let t = document.createElement("form");
	t.method = "post", t.action = `${nn(e)}/auth/logout`, t.dataset.agentflowSignOut = "", t.hidden = !0, document.body.append(t), t.submit();
}
// src/task-context.ts
function im(e, t) {
	let n = !1, r = cn(e, sn, (e) => {
		n = !0, t(e);
	});
	return n || t(null), r;
}
// src/index.ts
var am = {
	"agentflow-provider": sr,
	"agentflow-task": dd,
	"agentflow-task-inbox": tm,
	"agentflow-task-detail": rp,
	"agentflow-record-table": iu,
	"agentflow-start-form": ld,
	"agentflow-record-activity": ea,
	"agentflow-record-comments": to
}, om = n;
for (let e of Object.values(am)) Object.defineProperty(e.element, "elementsVersion", { value: om });
function sm(e = customElements) {
	ur(e, am, "elementsVersion", om, "elements");
}
sm();
export { om as ELEMENTS_VERSION, im as consumeTask, sm as defineAgentFlowElements, ou as defineFolderSource, nm as signIn, rm as signOut };
