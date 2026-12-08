import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage, type Sections } from "../src/build.js";
import { convertDraft } from "../src/draft/convert.js";
import { writeStoredZip } from "../src/seal/zip.js";
import {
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
}

function project({ permissions = { approve: { key: "approve", ...APPROVE } }, suggestedRoles }: Project = {}): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-permissions-"));
  fs.cpSync(mini, dir, { recursive: true });
  if (Object.keys(permissions).length) fs.mkdirSync(path.join(dir, "app_permissions"));
  for (const [key, body] of Object.entries(permissions)) {
    fs.writeFileSync(path.join(dir, "app_permissions", `${key}.json`), JSON.stringify(body));
  }
  if (suggestedRoles !== undefined) {
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.suggestedRoles = suggestedRoles;
    fs.writeFileSync(file, JSON.stringify(manifest));
  }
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

  it("asks a fallback of every permission candidate written with its helper", () => {
    expect(() => permissionCandidate("approve", [])).toThrow('permissionCandidate("approve")#/fallback: needs at least one candidate to fall back to');
  });

  it("comes back from a draft as the files that build it again", { timeout: 30_000 }, async () => {
    const { files } = build(project({ suggestedRoles: [ROLE] }));
    const draft = writeStoredZip(Object.entries(files).map(([rel, text]): [string, Buffer] => [rel, Buffer.from(text)]));
    const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "app-permissions-draft-")), "app");
    await convertDraft(draft, dir);
    const read = (rel: string) => fs.readFileSync(path.join(dir, rel), "utf8");
    expect(JSON.parse(read("config/app_permissions/approve.json"))).toEqual({ key: "approve", ...APPROVE });
    expect(JSON.parse(read("config/package-manifest.json")).suggestedRoles).toEqual([ROLE]);
    const workflow = read("config/build/workflows/approve.mjs");
    expect(workflow).toContain('"permission_ids": [\n        "${app_permission:approve}"');
    expect(workflow).toContain('"${app_permission.key:approve}"');
  });
});
