import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPackage } from "../src/build.js";
import { describe, expect, it } from "vitest";
import { agentObject } from "../src/assets.js";
import { checkDocumentScopes, holdsDocumentScope } from "../src/document-scope.js";
import { DOCUMENT_SCOPE_PLATFORM } from "../src/index.js";

const agent = (file: Record<string, unknown>): string => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "document-scope-"));
  fs.mkdirSync(path.join(dir, "agents"));
  fs.writeFileSync(path.join(dir, "agents", "triage.json"), JSON.stringify({ key: "triage", name: "Triage", ...file }));
  return dir;
};
const withScope = (scope: unknown) => agent({ document_scope: scope });
const source = { entity: "${entity:legal_doc}", filters: [{ field_key: "status", op: "eq", values: ["effective"] }] };
const read = (scope: unknown) => agentObject(withScope(scope), "triage");

describe("an agent's document scope", () => {
  it("carries entity sentinels and the month it needs", () => {
    const [key, body] = read({ sources: [source, { entity: "${dep:acme/shared#entity:policy}" }, { entity: "${entity:legal_doc}" }] });
    expect(key).toBe("agent:triage");
    expect((body as any).document_scope).toEqual({
      sources: [
        { entity: "@obj:entity:legal_doc", filters: [{ field_key: "status", op: "eq", values: ["effective"] }] },
        { entity: "@dep:acme/shared#entity:policy" },
        { entity: "@obj:entity:legal_doc" },
      ],
    });
    expect(holdsDocumentScope(body)).toBe(true);
    expect(holdsDocumentScope({ document_scope: { sources: [] } })).toBe(false);
    expect(DOCUMENT_SCOPE_PLATFORM).toBe("2028.02");
  });

  it.each([
    ["a bad operator", { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "status", op: "contains", values: ["a"] }] }] }, "/document_scope/sources/0/filters/0/op", "passage search runs only eq, in, between, is_empty"],
    ["an empty field key", { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: " ", op: "eq" }] }] }, "/document_scope/sources/0/filters/0/field_key", "must be the key"],
    ["an unknown member of the scope", { sources: [], colour: 1 }, "/document_scope/colour", "no rule for"],
    ["an unknown member of a source", { sources: [{ entity: "${entity:legal_doc}", colour: 1 }] }, "/document_scope/sources/0/colour", "no rule for"],
    ["a record ids member", { sources: [{ entity: "${entity:legal_doc}", record_ids: ["a"] }] }, "/document_scope/sources/0/record_ids", "no rule for"],
    ["an unknown member of a filter", { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "a", op: "eq", extra: 1 }] }] }, "/document_scope/sources/0/filters/0/extra", "no rule for"],
    ["an entity that is not a reference", { sources: [{ entity: "legal_doc" }] }, "/document_scope/sources/0/entity", "entity reference"],
    ["a people entity", { sources: [{ entity: "ffffffff-0000-0000-0000-000000000001" }] }, "/document_scope/sources/0/entity", "people entities"],
    ["filters that are not a list", { sources: [{ entity: "${entity:legal_doc}", filters: {} }] }, "/document_scope/sources/0/filters", "must be a list of filters"],
    ["values that are not a list", { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "a", op: "eq", values: "x" }] }] }, "/document_scope/sources/0/filters/0/values", "must be a list"],
    ["the group entity", { sources: [{ entity: "ffffffff-0000-0000-0000-000000000002" }] }, "/document_scope/sources/0/entity", "people entities"],
    ["the unit entity", { sources: [{ entity: "ffffffff-0000-0000-0000-000000000003" }] }, "/document_scope/sources/0/entity", "people entities"],
    ["sources that are not a list", { sources: {} }, "/document_scope/sources", "list of sources"],
    ["more than 200 sources", { sources: Array.from({ length: 201 }, () => ({ entity: "${entity:legal_doc}" })) }, "/document_scope/sources", "at most 200"],
  ])("refuses %s", (_name, value, pointer, message) => {
    expect(() => read(value)).toThrow(`agents/triage.json#${pointer}: `);
    expect(() => read(value)).toThrow(message);
  });

  it("round-trips an empty filters list", () => {
    expect((read({ sources: [{ entity: "${entity:legal_doc}", filters: [] }] })[1] as any).document_scope).toEqual({
      sources: [{ entity: "@obj:entity:legal_doc", filters: [] }],
    });
  });

  it("refuses profile.documentScope and points to document_scope", () => {
    expect(() => agentObject(agent({ profile: { systemPrompt: "x", documentScope: { sources: [] } } }), "triage")).toThrow(
      "agents/triage.json#/profile/documentScope: an agent of the package states the documents it searches in its own document_scope member",
    );
  });
});

describe("a document scope over the package's own entities", () => {
  const entities = (extra: Record<string, unknown> = {}, fieldBody: Record<string, unknown> = {}): ObjectsFor =>
    [
      ["entity:legal_doc", { name: "Legal", document: { file_field: "file" }, ...extra }],
      ["entity_field:legal_doc/status", { type: "text", ...fieldBody }],
    ];
  type ObjectsFor = [string, unknown][];
  const check = (scope: unknown, objects: ObjectsFor): void => {
    const [key, body] = read(scope);
    checkDocumentScopes([[key, body], ...objects]);
  };
  const ok = { sources: [source] };

  it("accepts a declared, readable field on an entity with a document contract", () => {
    expect(() => check(ok, entities())).not.toThrow();
  });
  it("leaves a source over a dependency entity to the operator check", () => {
    expect(() => check({ sources: [{ entity: "${dep:acme/shared#entity:policy}", filters: [{ field_key: "x", op: "eq" }] }] }, [])).not.toThrow();
  });
  it("refuses an entity the package does not declare", () => {
    expect(() => check(ok, [])).toThrow("agents/triage.json#/document_scope/sources/0/entity: legal_doc is not an entity of the package");
  });
  it("refuses an entity without the document contract", () => {
    const objects: ObjectsFor = [["entity:legal_doc", { name: "Legal" }], ["entity_field:legal_doc/status", { type: "text" }]];
    expect(() => check(ok, objects)).toThrow("/document_scope/sources/0/entity: the entity legal_doc does not declare the document contract");
  });
  it("refuses a field the entity does not declare", () => {
    expect(() => check({ sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "nope", op: "eq", values: ["a"] }] }] }, entities())).toThrow(
      "/document_scope/sources/0/filters/0/field_key: the entity legal_doc declares no field nope",
    );
  });
  it("refuses a secured field", () => {
    expect(() => check(ok, entities({}, { sensitive: true }))).toThrow("/document_scope/sources/0/filters/0/field_key: the package ships legal_doc.status secured");
  });
  it.each([
    ["eq", ["a", "b"]],
    ["eq", []],
    ["in", []],
    ["between", ["a", "b"]],
    ["is_empty", []],
  ])("refuses a reference field compared by %s with %j", (op, values) => {
    const scope = { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "status", op, values }] }] };
    expect(() => check(scope, entities({}, { type: "reference" }))).toThrow("/document_scope/sources/0/filters/0/op: a reference field is compared with eq and one value");
  });
  it("accepts a reference field compared by eq with one value or in with some", () => {
    for (const [op, values] of [["eq", ["a"]], ["in", ["a", "b"]]] as const) {
      const scope = { sources: [{ entity: "${entity:legal_doc}", filters: [{ field_key: "status", op, values }] }] };
      expect(() => check(scope, entities({}, { type: "reference_list" }))).not.toThrow();
    }
  });
});

describe("building a package with a document scope", () => {
  const configDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
  const build = (scope: unknown, minPlatformVersion?: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "document-scope-build-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const note = path.join(dir, "entities/note.json");
    const entity = JSON.parse(fs.readFileSync(note, "utf8"));
    entity.document = { context_fields: [], extract_fields: ["kind"] };
    fs.writeFileSync(note, JSON.stringify(entity));
    fs.mkdirSync(path.join(dir, "agents"), { recursive: true });
    fs.writeFileSync(path.join(dir, "agents", "triage.json"), JSON.stringify({ key: "triage", name: "Triage", ...(scope ? { document_scope: scope } : {}) }));
    if (minPlatformVersion) {
      const file = path.join(dir, "package-manifest.json");
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), minPlatformVersion }));
    }
    return buildPackage({ configDir: dir, sections: { workflows: {}, order: [], triggers: {}, actions: {} } });
  };
  const month = (files: Record<string, string>) => JSON.parse(files["manifest.json"]!).minPlatformVersion;

  it("keeps the sentinel and raises minPlatformVersion to 2028.02, which a later month and an empty scope leave alone", () => {
    const files = build({ sources: [{ entity: "${entity:note}" }] });
    expect(JSON.parse(files["objects/agent/triage.json"]!).document_scope).toEqual({ sources: [{ entity: "@obj:entity:note" }] });
    expect(month(files)).toBe(DOCUMENT_SCOPE_PLATFORM);
    expect(month(build({ sources: [{ entity: "${entity:note}" }] }, "2028.05"))).toBe("2028.05");
    expect(month(build({ sources: [] }))).not.toBe(DOCUMENT_SCOPE_PLATFORM);
    expect(month(build(undefined))).not.toBe(DOCUMENT_SCOPE_PLATFORM);
  });

  it("refuses a source over an entity that is not in the package", () => {
    expect(() => build({ sources: [{ entity: "${entity:ghost}" }] })).toThrow(/ghost/);
  });
});
