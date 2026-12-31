import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Ct as j, H as ee, I, Mt as i, Ot as a, Q as t, T, V, W, X, Y, _, b, ct as m, dt as h, g as n, gt as g, ht as f, kt as v, mt as y, nt as r, ot as x, pt as S, rt as C, st as w, tt, ut as s, wt as E, xt as D, yt as O } from "./version-DACXlq0M.js";
import { i as k, n as A, o } from "./text-nqJFThPf.js";
import { t as M } from "./mention-token-CfdyhakE.js";
import { i as N, t as P } from "./environment-BuDlWuTc.js";
import { t as F } from "./time-CeEoG_DA.js";
// src/kit/activity-labels.ts
var p = {
	"record.created": "activityRecordCreated",
	"record.updated": "activityRecordUpdated",
	"record.stage.transitioned": "activityRecordStageTransitioned",
	"record.series.raised": "activityRecordSeriesRaised",
	"instance.started": "activityInstanceStarted",
	"instance.completed": "activityInstanceCompleted",
	"instance.failed": "activityInstanceFailed",
	"instance.cancelled": "activityInstanceCancelled",
	"instance.paused": "activityInstancePaused",
	"instance.resumed": "activityInstanceResumed",
	"instance.retried": "activityInstanceRetried",
	"instance.archived": "activityInstanceArchived",
	"instance.unarchived": "activityInstanceUnarchived",
	"task.created": "activityTaskCreated",
	"task.opened": "activityTaskOpened",
	"task.claimed": "activityTaskClaimed",
	"task.reassigned": "activityTaskReassigned",
	"task.action_taken": "activityTaskActionTaken",
	"task.submitted": "activityTaskSubmitted",
	"task.rejected": "activityTaskRejected",
	"task.cancelled": "activityTaskCancelled",
	"task.escalated": "activityTaskEscalated",
	"task.signed": "activityTaskSigned",
	"task.signing_cancelled": "activityTaskSigningCancelled",
	"task.signing_failed": "activityTaskSigningFailed",
	"node_run.started": "activityNodeRunStarted",
	"node_run.completed": "activityNodeRunCompleted",
	"node_run.failed": "activityNodeRunFailed",
	"node_run.waiting": "activityNodeRunWaiting",
	"agent.started": "activityAgentStarted",
	"agent.succeeded": "activityAgentSucceeded",
	"agent.failed": "activityAgentFailed",
	"agent.mcp_call": "activityAgentMcpCall",
	"work.started": "activityWorkStarted",
	"work.assigned": "activityWorkAssigned",
	"work.claimed": "activityWorkClaimed",
	"work.released": "activityWorkReleased",
	"work.reassigned": "activityWorkReassigned",
	"work.completed": "activityWorkCompleted",
	"work.unassignable": "activityWorkUnassignable",
	"work.too_many_people": "activityWorkTooManyPeople",
	"work.clock_started": "activityWorkClockStarted",
	"work.clock_paused": "activityWorkClockPaused",
	"work.clock_resumed": "activityWorkClockResumed",
	"work.clock_breached": "activityWorkClockBreached",
	"work.clock_stopped": "activityWorkClockStopped",
	"work.clock_cancelled": "activityWorkClockCancelled",
	"work.clock_escalated": "activityWorkClockEscalated",
	"work.recipient_skipped": "activityWorkRecipientSkipped",
	"work.audience_suppressed": "activityWorkAudienceSuppressed",
	"work.cancelled": "activityWorkCancelled",
	"work.withdrawn": "activityWorkWithdrawn",
	"work.unassigned": "activityWorkUnassigned"
}, L = { slack: "Slack" }, R = (e) => typeof e == "object" && !!e && !Array.isArray(e);
function z(e, t) {
	let n = R(e) ? e[t] : void 0;
	return typeof n == "string" ? n.trim() : "";
}
var ne = {
	user: "person",
	agent: "agent",
	system: "system",
	admin: "admin",
	api_key: "api"
};
function B(e, t) {
	if (!e.includes("](mention:")) return e;
	let n = "", r = 0;
	for (; r < e.length;) {
		let i = e.indexOf("@[", r);
		if (i < 0) return n + e.slice(r);
		n += e.slice(r, i);
		let a = M(e.slice(i));
		n += a ? `@${t.mentionRestricted}` : "@[", r = i + (a ? a.raw.length : 2);
	}
	return n;
}
function c(e, t) {
	return e === !0 ? t.activityListYes : e === !1 ? t.activityListNo : e == null || e === "" ? "—" : Array.isArray(e) ? e.map((e) => c(e, t)).join(", ") : R(e) ? "—" : B(String(e), t);
}
var H = 5;
function U(e, t) {
	let n = Object.hasOwn(t, e) ? t[e] : void 0;
	return typeof n == "string" && n.trim() ? n : e;
}
// src/kit/ActivityFeed.svelte
var l = /* @__PURE__ */ e({ default: () => G }), re = t(" <span class=\"via svelte-yqx6hb\"> </span>", 1), ie = t("<span class=\"sep svelte-yqx6hb\" aria-hidden=\"true\"></span>"), ae = t("<div> </div>"), oe = t("<div part=\"changes\" class=\"changes svelte-yqx6hb\"></div>"), se = t("<li part=\"item\" class=\"af-timeline-item\"><span class=\"af-timeline-dot\" aria-hidden=\"true\"></span> <div class=\"af-timeline-body\"><div class=\"af-timeline-text\"><b part=\"actor\"> </b><!><!><span part=\"label\"> </span></div> <!> <time part=\"time\" class=\"af-timeline-time\"> </time></div></li>"), ce = t("<ol class=\"af-timeline\"></ol>"), le = t("<p class=\"loading svelte-yqx6hb\" role=\"status\"><span class=\"af-spinner\" aria-hidden=\"true\"></span> </p>"), ue = t("<div class=\"af-empty\"><p class=\"af-empty-title\"> </p></div>"), de = t("<span class=\"af-spinner\" aria-hidden=\"true\"></span>"), et = t("<div class=\"foot svelte-yqx6hb\"><button type=\"button\" part=\"more\" class=\"af-button ghost sm more svelte-yqx6hb\"><!> </button></div>"), te = t("<!> <div class=\"af-kit\"><!> <!></div>", 1), nt = {
	hash: "svelte-yqx6hb",
	code: ":host {display:block;}.changes.svelte-yqx6hb {margin-top:2px;color:var(--k-muted);font-size:11px;line-height:1.5;overflow-wrap:anywhere;}.via.svelte-yqx6hb {display:inline-block;padding:1px 6px;border-radius:calc(infinity * 1px);vertical-align:middle;background-color:color-mix(in oklab, var(--k-fg) 8%, var(--k-surface));color:var(--k-muted);font-size:10.5px;font-weight:500;line-height:1.5;}.sep.svelte-yqx6hb {opacity:0.6;}.loading.svelte-yqx6hb {display:flex;align-items:center;gap:8px;margin:0;padding:16px 0;color:var(--k-muted);font-size:12.5px;}.foot.svelte-yqx6hb {display:flex;justify-content:center;margin-top:12px;}button.af-button.sm.more.svelte-yqx6hb {font-size:12px;line-height:16px;}"
};
function G(e, t) {
	v(t, !0), I(e, nt);
	let n = _(t, "events", 7, null), r = _(t, "fields", 7, null), M = _(t, "hasMore", 7, !1), l = _(t, "loading", 7, !1), G = _(t, "locale", 7, null), K = _(t, "strings", 7, null), q = t.$$host, J = E(() => k(G(), K() ?? void 0)), d = E(() => Array.isArray(n()) ? n() : []), u = E(() => F(G())), rt = E(() => (x(d), Date.now())), Z = D(null), Q = D(null), $ = null;
	h(() => {
		let e = x(d).length, t = !!l();
		M();
		let n = !!x(Z)?.isConnected;
		m(() => {
			if (!$ || t) return;
			let r = $;
			e <= r.count && n || ($ = null, !n && r.focused && w().then(() => {
				let e = P();
				if (e && e !== document.body) return;
				let t = x(Q)?.children[r.count] ?? x(Q)?.lastElementChild;
				t instanceof HTMLElement && (t.setAttribute("tabindex", "-1"), t.focus());
			}));
		});
	});
	function it() {
		l() || ($ = {
			count: x(d).length,
			focused: !!x(Z) && q.shadowRoot?.activeElement === x(Z)
		}, N(q, "af-activity-more", {}));
	}
	var at = {
		get events() {
			return n();
		},
		set events(e = null) {
			n(e), j();
		},
		get fields() {
			return r();
		},
		set fields(e = null) {
			r(e), j();
		},
		get hasMore() {
			return M();
		},
		set hasMore(e = !1) {
			M(e), j();
		},
		get loading() {
			return l();
		},
		set loading(e = !1) {
			l(e), j();
		},
		get locale() {
			return G();
		},
		set locale(e = null) {
			G(e), j();
		},
		get strings() {
			return K();
		},
		set strings(e = null) {
			K(e), j();
		}
	}, ot = te(), st = y(ot);
	o(st, {});
	var ct = g(st, 2), lt = S(ct), ut = (e) => {
		var t = ce();
		V(t, 21, () => x(d), (e) => e.id, (e, t) => {
			let n = E(() => {
				var e = x(t).event_type;
				return e in p || e.startsWith("work.");
			}), a = E(() => function(e, t) {
				if (e.via === "assistant") return t.activityViaAssistant;
				let n = e.via === "chat_app" && typeof e.via_app == "string" ? e.via_app.trim() : "";
				return n ? A(t.activityViaApp, { app: Object.hasOwn(L, n) ? L[n] : n }) : null;
			}(x(t), x(J))), j = E(() => function(e, t, n, r) {
				if (!R(t)) return [];
				let i = R(n) ? n : {};
				if (e === "record.stage.transitioned") {
					let e = (e) => typeof e == "string" && e !== "" ? e : "—";
					return [`${e(t.from)} → ${e(t.to)}`];
				}
				if (e !== "record.updated") return [];
				let a = Array.isArray(t.changed) ? t.changed.filter((e) => typeof e == "string") : [];
				return [...a.length > 0 ? [A(r.activityChanged, { fields: a.map((e) => U(e, i)).join(", ") })] : [], ...function(e, t, n) {
					if (!R(e)) return [];
					let r = [];
					for (let [i, a] of Object.entries(e)) {
						if (!R(a) || !Array.isArray(a.changes)) continue;
						let e = typeof a.label == "string" && a.label ? a.label : U(i, t), j = a.changes.filter(R);
						for (let t of j.slice(0, H)) {
							let i = typeof t.label == "string" ? B(t.label, n) : n.activityListUntitled;
							t.kind === "changed" ? r.push(A(n.activityListChanged, {
								field: e,
								item: i,
								column: String(t.column ?? ""),
								from: c(t.from, n),
								to: c(t.to, n)
							})) : t.kind === "added" ? r.push(A(n.activityListAdded, {
								field: e,
								item: i
							})) : t.kind === "removed" ? r.push(A(n.activityListRemoved, {
								field: e,
								item: i
							})) : t.kind === "moved" && r.push(A(n.activityListMoved, {
								field: e,
								item: i
							}));
						}
						let T = typeof a.total == "number" ? Math.max(a.total, j.length) : j.length, V = Math.min(j.length, H);
						T > V && r.push(A(n.activityListMore, { count: T - V }));
					}
					return r;
				}(t.list_changes, i, r)];
			}(x(t).event_type, x(t).payload, r(), x(J))), _ = E(() => {
				var e = x(t).actor?.kind;
				return e && ne[e] || null;
			});
			var b = se(), m = g(S(b), 2), h = S(m), v = S(h), I = f(v, !0), C = g(v), w = (e) => {
				var t = re(), n = y(t, !0);
				n.nodeValue = " ";
				var r = g(n), i = f(r, !0);
				s(() => Y(i, x(a))), X(e, t);
			};
			W(C, (e) => {
				x(a) && e(w);
			});
			var D = g(C), O = (e) => {
				var t = tt();
				t.nodeValue = " ", X(e, t);
			}, k = (e) => {
				var t = ie();
				t.textContent = " · ", X(e, t);
			};
			W(D, (e) => {
				x(n) ? e(O) : e(k, -1);
			});
			var o = g(D), M = f(o, !0);
			i(h);
			var N = g(h, 2), P = (e) => {
				var t = oe();
				V(t, 21, () => x(j), ee, (e, t) => {
					var n = ae(), r = f(n, !0);
					s(() => Y(r, x(t))), X(e, n);
				}), i(t), X(e, t);
			};
			W(N, (e) => {
				x(j).length > 0 && e(P);
			});
			var F = g(N, 2), l = f(F, !0);
			i(m), i(b), s((e, n, r, i) => {
				T(b, "data-kind", x(_)), T(b, "data-event-id", x(t).id), T(b, "data-event-type", x(t).event_type), Y(I, e), Y(M, n), T(F, "datetime", x(t).occurred_at), T(F, "title", r), Y(l, i);
			}, [
				() => function(e, t) {
					return (typeof e?.display_name == "string" ? e.display_name.trim() : "") || (e?.kind === "agent" ? t.activityActorAgent : e?.kind === "system" ? t.activityActorSystem : t.activityActorSomeone);
				}(x(t).actor, x(J)),
				() => function(e, t, n) {
					if (e === "task.action_taken") {
						let e = z(n, "action_label") || z(n, "action");
						return e ? A(t.activityTaskActionTaken, { action: e }) : t.activityTaskActionTakenUnknown;
					}
					if (e === "task.reassigned") return A(t.activityTaskReassigned, { name: z(n, "to_user_name") || t.activityTaskReassignFallback });
					if (e === "record.series.raised") {
						let e = z(n, "name");
						return e ? A(t.activityRecordSeriesRaised, { name: e }) : t.activityRecordSeriesRaisedUnnamed;
					}
					let r = p[e];
					return r ? t[r] : e.startsWith("work.") ? t.activityWorkOther : t.activity;
				}(x(t).event_type, x(J), x(t).payload),
				() => x(u).moment(x(t).occurred_at),
				() => x(u).since(x(t).occurred_at, x(rt))
			]), X(e, b);
		}), i(t), b(t, (e) => O(Q, e), () => x(Q)), s(() => {
			T(t, "aria-label", x(J).activity), T(t, "aria-busy", l() ? "true" : void 0);
		}), X(e, t);
	}, dt = (e) => {
		var t = le(), n = g(S(t));
		i(t), s(() => Y(n, ` ${x(J).loading ?? ""}`)), X(e, t);
	}, en = (e) => {
		var t = ue(), n = S(t), r = f(n, !0);
		i(t), s(() => Y(r, x(J).activityEmpty)), X(e, t);
	};
	W(lt, (e) => {
		x(d).length > 0 ? e(ut) : l() ? e(dt, 1) : M() || e(en, 2);
	});
	var tn = g(lt, 2), nn = (e) => {
		var t = et(), n = S(t), r = S(n), a = (e) => {
			var t = de();
			X(e, t);
		};
		W(r, (e) => {
			l() && e(a);
		});
		var j = g(r, 1, !0);
		i(n), b(n, (e) => O(Z, e), () => x(Z)), i(t), s(() => {
			T(n, "aria-disabled", l() ? "true" : void 0), Y(j, x(J).loadMore);
		}), C("click", n, it), X(e, t);
	};
	return W(tn, (e) => {
		M() && e(nn);
	}), i(ct), X(e, ot), a(at);
}
r(["click"]), n(G, {
	events: { type: "Array" },
	fields: { type: "Object" },
	hasMore: {
		attribute: "has-more",
		type: "Boolean"
	},
	loading: {
		attribute: "loading",
		type: "Boolean"
	},
	locale: {
		attribute: "locale",
		type: "String"
	},
	strings: { type: "Object" }
}, [], [], { mode: "open" });
export { l as n, G as t };
