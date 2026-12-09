import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  APP_AUDIENCE_PERMISSIONS_PLATFORM,
  checkPermissionReferences,
  PERMISSION_GRANTS_PLATFORM,
  RECOMMENDED_READERS_PLATFORM,
  VIEW_AUDIENCE_PLATFORM,
} from "../src/app-permissions.js";
import { buildPackage, type Sections } from "../src/build.js";
import { convertDraft } from "../src/draft/convert.js";
import { writeStoredZip } from "../src/seal/zip.js";
import {
  APP_ACTOR_TESTS_PLATFORM,
  APP_PERMISSIONS_PLATFORM,
  appPermission,
  edges,
  end,
  graph,
  holdsPermission,
  INITIATOR,
  node,
  permissionCandidate,
  restrictedTo,
  start,
  workflow,
} from "../src/workflow.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const SUPPORT = { kind: "group", id: "${param:support_group_id}" };
const APPROVE = { label: { en: "Approve invoices", vi: "Duyệt hóa đơn" }, description: { en: "Approve an invoice for payment." } };
const ROLE = { key: "approver", label: { en: "Invoice approver" }, permissions: [appPermission("approve")] };

interface Project {
  permissions?: Record<string, unknown>;
  suggestedRoles?: unknown;
  audiencePermissions?: unknown;
  note?: Record<string, unknown>;
}

function project({ permissions = { approve: { key: "approve", ...APPROVE } }, suggestedRoles, audiencePermissions, note }: Project = {}): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-permissions-"));
  fs.cpSync(mini, dir, { recursive: true });
  if (note) {
    const file = path.join(dir, "entities", "note.json");
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), ...note }));
  }
  if (Object.keys(permissions).length) fs.mkdirSync(path.join(dir, "app_permissions"));
  for (const [key, body] of Object.entries(permissions)) {
    fs.writeFileSync(path.join(dir, "app_permissions", `${key}.json`), JSON.stringify(body));
  }
  const file = path.join(dir, "package-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  if (suggestedRoles !== undefined) manifest.suggestedRoles = suggestedRoles;
  if (audiencePermissions !== undefined) manifest.audiencePermissions = audiencePermissions;
  fs.writeFileSync(file, JSON.stringify(manifest));
  return dir;
}

const review = (params: Record<string, unknown> = {}) =>
  node("review", "Review", "human", {
    assignment: { candidates: [permissionCandidate("approve", [SUPPORT])] },
    actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: holdsPermission("approve") }],
    ...params,
  });

const sectionsOf = (step: unknown = review(), startAccess: unknown = restrictedTo({ groups: ["support_group_id"], permissions: ["approve"] })): Sections => {
  const approve = workflow("approve", "Approve", "Approve an invoice", INITIATOR, startAccess, graph("Approve", [start(), step as any, end("done", "Done")], edges(["e1", "start", "review"], ["e2", "review", "done"])));
  return { workflows: { approve }, order: ["approve"], triggers: {}, actions: {} };
};

// A note whose kind only a holder of the permission changes, the app's own runs excepted, and whose move to a summary
// only a holder or the app's own runs make.
const guarded = (permission = appPermission("approve")) => ({
  rules: [{ key: "kind_locked", message: "Only an approver changes the kind", condition: { join: "and", leaves: [
    { kind: "write", write: { op: "changed", field: "kind" } },
    { kind: "write", write: { op: "actor", negate: true, test: { kind: "holds_permission", permission_id: permission } } },
    { kind: "write", write: { op: "actor", negate: true, test: { kind: "is_app_run" } } }] } }],
  stage_model: { status_field: "kind", transitions: [{ from: "staff", to: "ai_summary", movers: [
    { kind: "holds_permission", permission_id: permission }, { kind: "is_app_run" }] }] },
});

// The mini note's access with a grant to the package's permission beside its group grant: read on the notes a holder
// wrote, and delete on any.
const AUTHOR = { kind: "field", field: "author_user" };
const granted = (id = appPermission("approve")) => {
  const note = JSON.parse(fs.readFileSync(path.join(mini, "entities", "note.json"), "utf8"));
  const grant = { principal: { kind: "app_permission", id }, operations: [{ operation: "read", record_scopes: [AUTHOR] }, { operation: "delete", scope: "organization" }] };
  return { access: { ...note.access, grants: [...note.access.grants, grant] } };
};
const CARRYING = { ...ROLE, permissions: [appPermission("approve"), "entity.read", "entity.delete"] };

const build = (dir: string, sections: Sections = sectionsOf(), onRaise?: (line: string) => void) => {
  const files = buildPackage({ configDir: dir, sections }, onRaise);
  return { manifest: JSON.parse(files["manifest.json"]!), files };
};

describe("app permissions", () => {
  it("builds the kind, suggested roles, a start grant, a permission candidate and a rule by key, and raises the month", () => {
    const raised: string[] = [];
    const { manifest, files } = build(project({ suggestedRoles: [ROLE] }), sectionsOf(), (line) => raised.push(line));
    expect(JSON.parse(files["objects/app_permission/approve.json"]!)).toEqual(APPROVE);
    expect(manifest.objects).toContainEqual({ key: "app_permission:approve", kind: "app_permission" });
    expect(manifest.suggestedRoles).toEqual([{ ...ROLE, permissions: ["@obj:app_permission:approve"] }]);
    expect(manifest.grants).toEqual(
      expect.arrayContaining([
        { key: "start_approve", to: "@param:support_group_id", workflow: "@obj:workflow:approve" },
        { key: "start_approve_p", to: "@obj:app_permission:approve", workflow: "@obj:workflow:approve" },
      ]),
    );
    const step = JSON.parse(files["objects/workflow/approve.json"]!).nodes.find((n: { id: string }) => n.id === "review");
    expect(step.parameters.assignment.candidates).toEqual([{ kind: "permission", id: "@obj:app_permission:approve", fallback: [{ kind: "group", id: "@param:support_group_id" }] }]);
    expect(step.parameters.actions[0].visibleWhen).toEqual({ in: ["@obj.key:app_permission:approve", { var: "viewer.permissions" }] });
    expect(manifest.minPlatformVersion).toBe(APP_PERMISSIONS_PLATFORM);
    expect(raised).toEqual([`minPlatformVersion: ${APP_PERMISSIONS_PLATFORM}, raised from 2026.10 for an app permission or suggestedRoles`]);
  });

  it("builds an audience of the package's permission holders and raises the month for it", () => {
    const raised: string[] = [];
    const { manifest } = build(project({ audiencePermissions: [appPermission("approve")] }), sectionsOf(), (line) => raised.push(line));
    expect(manifest.audiencePermissions).toEqual(["@obj:app_permission:approve"]);
    expect(APP_AUDIENCE_PERMISSIONS_PLATFORM).toBe(APP_PERMISSIONS_PLATFORM);
    expect(raised).toEqual([
      `minPlatformVersion: ${APP_AUDIENCE_PERMISSIONS_PLATFORM}, raised from 2026.10 for an app permission or suggestedRoles and audiencePermissions`,
    ]);
  });

  it("builds an app whose only audience is its permissions' holders, and asks one or the other", () => {
    const dir = project({ audiencePermissions: [appPermission("approve")] });
    const file = path.join(dir, "package-manifest.json");
    const { audience, ...rest } = JSON.parse(fs.readFileSync(file, "utf8"));
    expect(audience).toBeDefined();
    fs.writeFileSync(file, JSON.stringify(rest));
    const { manifest } = build(dir);
    expect(manifest).not.toHaveProperty("audience");
    expect(manifest.audiencePermissions).toEqual(["@obj:app_permission:approve"]);
    const { audiencePermissions, ...neither } = rest;
    expect(audiencePermissions).toBeDefined();
    fs.writeFileSync(file, JSON.stringify(neither));
    expect(() => build(dir)).toThrow("package-manifest.json#/audience: missing: name a group parameter, or list");
  });

  it("builds a rule and a move that test the package's permission and its own runs, and raises the month for them", () => {
    const raised: string[] = [];
    const { manifest, files } = build(project({ note: guarded() }), sectionsOf(), (line) => raised.push(line));
    const note = JSON.parse(files["objects/entity/note.json"]!);
    expect(note.rules[0].condition.leaves.slice(1).map((leaf: { write: { test: unknown } }) => leaf.write.test)).toEqual([
      { kind: "holds_permission", permission_id: "@obj:app_permission:approve" },
      { kind: "is_app_run" },
    ]);
    expect(note.stage_model.transitions[0].movers).toEqual([{ kind: "holds_permission", permission_id: "@obj:app_permission:approve" }, { kind: "is_app_run" }]);
    expect(manifest.minPlatformVersion).toBe(APP_ACTOR_TESTS_PLATFORM);
    expect(raised).toEqual([
      `minPlatformVersion: ${APP_ACTOR_TESTS_PLATFORM}, raised from 2026.10 for an app permission or suggestedRoles and a rule or a stage move that tests holds_permission or is_app_run`,
    ]);
  });

  it.each<[string, Project, string]>([
    ["an undeclared permission", { note: guarded(appPermission("pay")) }, "objects/entity/note.json#/rules/0/condition/leaves/1/write/test/permission_id: app_permission:pay is not a permission of the package"],
    [
      "a deprecated permission",
      { permissions: { approve: { key: "approve", ...APPROVE, deprecated: true } }, note: guarded() },
      "objects/entity/note.json#/rules/0/condition/leaves/1/write/test/permission_id: app_permission:approve is deprecated, so no rule or move may test it",
    ],
    ["another package's permission", { note: guarded("rfx_other__approve") }, "entities/note.json#/rules/0/condition/leaves/1/write/test/permission_id: must be one of the package's permissions"],
  ])("refuses a rule or a move that tests %s", (_, options, message) => {
    expect(() => build(project(options))).toThrow(message);
  });

  it("reads a permission test only from a write leaf of op actor, as AgentFlow does", () => {
    const leaf = (kind: string, op: string) => ({ kind, write: { op, test: { kind: "holds_permission", permission_id: "@obj:app_permission:approve" } } });
    const objects = (...leaves: unknown[]): [string, unknown][] => [
      ["app_permission:approve", APPROVE],
      ["entity:note", { rules: [{ key: "k", message: "m", condition: { join: "and", leaves } }] }],
    ];
    expect(() => checkPermissionReferences(objects(leaf("write", "actor")))).not.toThrow();
    for (const stray of [leaf("write", "changed"), leaf("field", "actor")]) {
      expect(() => checkPermissionReferences(objects(stray)), JSON.stringify(stray)).toThrow("names a permission by id");
    }
  });

  it("builds an entity grant to the package's permission and a role carrying the platform permissions it needs, and raises the month for them", () => {
    const raised: string[] = [];
    const { manifest } = build(project({ note: granted(), suggestedRoles: [CARRYING] }), sectionsOf(), (line) => raised.push(line));
    expect(manifest.grants).toContainEqual({
      key: "note_approve",
      to: "@obj:app_permission:approve",
      entity: "@obj:entity:note",
      operations: { delete: "organization" },
      record_scopes: { read: [AUTHOR] },
    });
    expect(manifest.suggestedRoles[0].permissions).toEqual(["@obj:app_permission:approve", "entity.read", "entity.delete"]);
    expect(PERMISSION_GRANTS_PLATFORM).toBe(APP_PERMISSIONS_PLATFORM);
    expect(raised).toEqual([
      `minPlatformVersion: ${PERMISSION_GRANTS_PLATFORM}, raised from 2026.10 for an app permission or suggestedRoles and an entity grant to an app permission`,
    ]);
  });

  it("emits suggestedRoles only when the package suggests a role", () => {
    expect("suggestedRoles" in build(project()).manifest).toBe(false);
  });

  it("takes a platform permission's slug and the run's own data in a rule beside the package's permission", () => {
    const rule = { and: [holdsPermission("approve"), { in: ["entity.records.read", { var: "viewer.permissions" }] }, { "==": [{ var: "input.kind" }, "a"] }] };
    const step = review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: rule }] });
    expect(() => build(project(), sectionsOf(step))).not.toThrow();
  });

  it.each<[string, Project, Sections | undefined, string]>([
    ["a permission without a description", { permissions: { approve: { key: "approve", label: APPROVE.label } } }, undefined, "app_permissions/approve.json#/description: missing"],
    ["a permission key AgentFlow refuses", { permissions: { a__b: { key: "a__b", ...APPROVE } } }, undefined, "a__b is not a permission key"],
    ["a label that is not a language map", { permissions: { approve: { key: "approve", label: "Approve", description: APPROVE.description } } }, undefined, "#/label: must be a map from language tag to text"],
    ["two suggested roles with one key", { suggestedRoles: [ROLE, ROLE] }, undefined, "#/suggestedRoles/1/key: another suggested role has the key approver"],
    ["a suggested role with no permission", { suggestedRoles: [{ ...ROLE, permissions: [] }] }, undefined, "#/suggestedRoles/0/permissions: must list at least one"],
    ["a suggested role naming a permission twice", { suggestedRoles: [{ ...ROLE, permissions: [appPermission("approve"), appPermission("approve")] }] }, undefined, "app_permission:approve is listed twice"],
    ["a suggested role naming an undeclared permission", { suggestedRoles: [{ ...ROLE, permissions: [appPermission("pay")] }] }, undefined, "app_permission:pay is not a permission of the package"],
    [
      "a suggested role carrying a platform permission the package neither requires nor grants",
      { suggestedRoles: [{ ...ROLE, permissions: [appPermission("approve"), "entity.delete"] }] },
      undefined,
      "#/suggestedRoles/0/permissions/1: entity.delete is a platform permission the package neither lists in requires.permissions nor needs for an entity grant to one of its permissions",
    ],
    ["a suggested role carrying only platform permissions", { suggestedRoles: [{ ...ROLE, permissions: ["entity.read"] }] }, undefined, "#/suggestedRoles/0/permissions: must list at least one of the package's permissions"],
    ["a suggested role carrying a platform permission twice", { suggestedRoles: [{ ...ROLE, permissions: [appPermission("approve"), "entity.read", "entity.read"] }] }, undefined, "#/suggestedRoles/0/permissions/2: entity.read is listed twice"],
    ["a suggested role naming a group", { suggestedRoles: [{ ...ROLE, permissions: [appPermission("approve"), "${param:support_group_id}"] }] }, undefined, "#/suggestedRoles/0/permissions/1: must be one of the package's permissions, written"],
    [
      "an entity grant to a deprecated permission",
      { permissions: { approve: { key: "approve", ...APPROVE, deprecated: true } }, note: granted() },
      undefined,
      "entities/note.json#/access/grants/1/principal/id: app_permission:approve ships deprecated, so no grant may go to it",
    ],
    ["an empty audience of permissions", { audiencePermissions: [] }, undefined, "#/audiencePermissions: must list at least one"],
    ["an audience naming an undeclared permission", { audiencePermissions: [appPermission("pay")] }, undefined, "#/audiencePermissions/0: app_permission:pay is not a permission of the package"],
    ["an audience naming a permission twice", { audiencePermissions: [appPermission("approve"), appPermission("approve")] }, undefined, "#/audiencePermissions/1: app_permission:approve is listed twice"],
    ["an audience naming a group", { audiencePermissions: ["${param:support_group_id}"] }, undefined, "#/audiencePermissions/0: must be one of the package's permissions"],
    [
      "an audience naming a deprecated permission",
      { permissions: { approve: { key: "approve", ...APPROVE, deprecated: true } }, audiencePermissions: [appPermission("approve")] },
      undefined,
      "#/audiencePermissions/0: app_permission:approve ships deprecated",
    ],
    [
      "a permission candidate whose step reaches nobody without it",
      {},
      sectionsOf(review({ assignment: { candidates: [{ kind: "permission", id: appPermission("approve") }] } })),
      "objects/workflow/approve.json#/nodes/1/parameters/assignment/candidates/0/fallback: a permission candidate needs a fallback",
    ],
    [
      "a signer asking a permission's holders",
      {},
      sectionsOf(node("review", "Sign", "signature", { signers: [{ roleKey: "party", recipient: { assignment: { candidates: [permissionCandidate("approve", [SUPPORT])] } } }] })),
      "a signer is one person",
    ],
    ["a permission by id in a rule", {}, sectionsOf(review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: { in: [appPermission("approve"), { var: "viewer.permissions" }] } }] })), "names a permission by id"],
    ["a permission by key outside a rule", {}, sectionsOf(review({ description: "${app_permission.key:approve}" })), "names a permission by key, which only a visibility rule"],
    ["another app's installed permission", {}, sectionsOf(review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: { in: ["rfx_other__approve", { var: "viewer.permissions" }] } }] })), "could name another app's installed permission"],
    ["an operator over the viewer's permissions", {}, sectionsOf(review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: { some: [{ var: "viewer.permissions" }, { "==": [{ var: "" }, "x.y"] }] } }] })), "a rule reads the viewer only as the list side of in"],
    ["an expression reading the viewer", {}, sectionsOf(review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: { expr: "'a.b' in viewer.permissions" } }] })), "an expression rule may not read the viewer"],
    ["a read whose path is computed", {}, sectionsOf(review({ actions: [{ id: "ok", label: "OK", edgeIds: ["e2"], visibleWhen: { "==": [{ var: { cat: ["vie", "wer"] } }, 1] } }] })), "worked out only when it runs"],
    ["a start access naming a group as a permission", {}, sectionsOf(review(), { mode: "restricted", group_ids: [], permission_ids: ["${param:support_group_id}"] }), "workflow approve#/start_access/permission_ids/0: must be one of the package's permissions"],
    ["an undeclared permission", { permissions: {} }, undefined, "@obj:app_permission:approve names no object"],
  ])("refuses %s", (_, options, sections, message) => {
    expect(() => build(project(options), sections)).toThrow(message);
  });

  // The mini note with its view offered to `audience` and its body field secured on the package's advice, read by `readers`.
  const offered = (audience: unknown, readers?: unknown, secured = true): Record<string, unknown> => {
    const note = JSON.parse(fs.readFileSync(path.join(mini, "entities", "note.json"), "utf8"));
    const fields = note.fields.map((field: { key: string }) =>
      field.key === "body" && readers !== undefined ? { ...field, recommendedSecured: secured, recommendedReaders: readers } : field,
    );
    const views = audience === undefined ? note.views : note.views.map((view: object) => ({ ...view, audience }));
    return { fields, views };
  };

  it("builds a view offered to the package's permissions and a field's advised readers, and raises the month for them", () => {
    const raised: string[] = [];
    const { manifest, files } = build(project({ note: offered([appPermission("approve")], [appPermission("approve")]) }), sectionsOf(), (line) =>
      raised.push(line),
    );
    expect(JSON.parse(files["objects/entity_view/note__all.json"]!).audience).toEqual(["@obj:app_permission:approve"]);
    expect(JSON.parse(files["objects/entity_field/note__body.json"]!)).toMatchObject({
      recommendedSecured: true,
      recommendedReaders: ["@obj:app_permission:approve"],
    });
    expect([VIEW_AUDIENCE_PLATFORM, RECOMMENDED_READERS_PLATFORM]).toEqual([APP_PERMISSIONS_PLATFORM, APP_PERMISSIONS_PLATFORM]);
    expect(manifest.minPlatformVersion).toBe(VIEW_AUDIENCE_PLATFORM);
    expect(raised).toEqual([
      `minPlatformVersion: ${VIEW_AUDIENCE_PLATFORM}, raised from 2026.10 for an app permission or suggestedRoles and a view's audience and a field's recommendedReaders`,
    ]);
    expect(JSON.parse(build(project()).files["objects/entity_view/note__all.json"]!)).not.toHaveProperty("audience");
  });

  it.each<[string, Project, string]>([
    ["an empty view audience", { note: offered([]) }, "entities/note.json#/views/0/audience: the view's audience lists at least one"],
    ["a view audience naming a group", { note: offered(["${param:support_group_id}"]) }, "#/views/0/audience/0: must be one of the package's permissions"],
    ["a view audience naming a permission twice", { note: offered([appPermission("approve"), appPermission("approve")]) }, "#/views/0/audience/1: app_permission:approve is listed twice"],
    ["a view audience naming an undeclared permission", { note: offered([appPermission("pay")]) }, "app_permission:pay is not a permission of the package"],
    [
      "a view audience naming a deprecated permission",
      { permissions: { approve: { key: "approve", ...APPROVE, deprecated: true } }, note: offered([appPermission("approve")]) },
      "#/audience/0: app_permission:approve is deprecated, so a view's audience may not name it",
    ],
    ["readers advised on a field not recommended for securing", { note: offered(undefined, [appPermission("approve")], false) }, "recommendedReaders: advice for a field the package recommends securing"],
    ["readers naming an undeclared permission", { note: offered(undefined, [appPermission("pay")]) }, "app_permission:pay is not a permission of the package"],
  ])("refuses %s", (_, options, message) => {
    expect(() => build(project(options))).toThrow(message);
  });

  it("asks a fallback of every permission candidate written with its helper", () => {
    expect(() => permissionCandidate("approve", [])).toThrow('permissionCandidate("approve")#/fallback: needs at least one candidate to fall back to');
  });

  it("comes back from a draft as the files that build it again", { timeout: 30_000 }, async () => {
    const { files } = build(
      project({
        suggestedRoles: [CARRYING],
        audiencePermissions: [appPermission("approve")],
        note: { ...guarded(), ...offered([appPermission("approve")], [appPermission("approve")]), ...granted() },
      }),
    );
    const draft = writeStoredZip(Object.entries(files).map(([rel, text]): [string, Buffer] => [rel, Buffer.from(text)]));
    const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "app-permissions-draft-")), "app");
    await convertDraft(draft, dir);
    const read = (rel: string) => fs.readFileSync(path.join(dir, rel), "utf8");
    expect(JSON.parse(read("config/app_permissions/approve.json"))).toEqual({ key: "approve", ...APPROVE });
    expect(JSON.parse(read("config/package-manifest.json")).suggestedRoles).toEqual([CARRYING]);
    expect(JSON.parse(read("config/package-manifest.json")).audiencePermissions).toEqual([appPermission("approve")]);
    const workflow = read("config/build/workflows/approve.mjs");
    expect(workflow).toContain('"permission_ids": [\n        "${app_permission:approve}"');
    expect(workflow).toContain('"${app_permission.key:approve}"');
    const note = JSON.parse(read("config/entities/note.json"));
    expect(note.rules).toEqual(guarded().rules);
    expect(note.stage_model).toEqual(guarded().stage_model);
    expect(note.views[0].audience).toEqual([appPermission("approve")]);
    expect(note.access.grants.at(-1)).toEqual({
      principal: { kind: "app_permission", id: appPermission("approve") },
      operations: [{ operation: "read", record_scopes: [AUTHOR] }, { operation: "delete", scope: "organization" }],
    });
    expect(note.fields.find((field: { key: string }) => field.key === "body").recommendedReaders).toEqual([appPermission("approve")]);
  });
});
