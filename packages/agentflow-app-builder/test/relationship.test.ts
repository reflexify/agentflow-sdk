import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage, merge } from "../src/build.js";
import { checkEndMatches, relationshipObject } from "../src/relationship.js";
import { edges, end, flt, graph, INITIATOR, lit, node, ref, relationship, restricted, start, workflow } from "../src/workflow.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const many = { minimum: 0, maximum: null };
const noteContact = {
  key: "note_contact",
  display_name: "Note contact",
  start_entity: "${entity:note}",
  end_entity: "${entity:contact}",
  cardinality: { ends_per_start: many, starts_per_end: many },
  attribute_schema: {
    type: "object",
    properties: { role: { type: "string", title: "Role" }, since: { type: "string", format: "date", title: "Since" } },
    required: ["role"],
  },
};

const ends = { start: "subject.record_id", end: "input.contact" };
const role = { role: ref("input.role") };

function build(change: object = {}, step: any = relationship("link", "Link", "note_contact", "create", { ...ends, attributes: role })) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "relationship-")), "config");
  fs.cpSync(mini, dir, { recursive: true });
  fs.mkdirSync(path.join(dir, "relationships"));
  fs.writeFileSync(path.join(dir, "relationships/note_contact.json"), JSON.stringify({ ...noteContact, ...change }));
  const schema = { type: "object", properties: { contact: { type: "string" }, role: { type: "string" } } };
  const g = graph("Link", [start({ subject: "${entity:note}", params: true }), step, end("done", "Done")], edges(["e1", "start", step.id], ["e2", step.id, "done"]));
  const link = workflow("link", "Link", "Links a contact.", INITIATOR, restricted("support_group_id"), g, schema);
  return buildPackage({ configDir: dir, sections: merge([{ workflows: { link }, triggers: {}, actions: {} }], ["link"]) });
}

const inALoop = (step: any) =>
  node("each", "Each", "for_each", {
    listSource: "input.contacts",
    itemAlias: "item",
    body: { ...graph("One", [{ ...start(), id: "one_start" }, step, end("one_done", "Done")], edges(["b1", "one_start", step.id], ["b2", step.id, "one_done"])), start: "one_start" },
  });

const attribute = (schema: object) => ({ attribute_schema: { type: "object", properties: { role: schema } } });
const count = (change: object) => ({ cardinality: { ends_per_start: { ...many, ...change }, starts_per_end: many } });

describe("a relationship between two entities", () => {
  it("builds the definition after the entities, and a step that names it by its key", () => {
    const files = build();
    const keys = JSON.parse(files["manifest.json"]!).objects.map((o: { key: string }) => o.key);
    expect(keys.indexOf("relationship:note_contact")).toBeGreaterThan(keys.indexOf("entity:note"));
    expect(JSON.parse(files["objects/relationship/note_contact.json"]!)).toMatchObject({
      start_entity: "@obj:entity:note",
      end_entity: "@obj:entity:contact",
      allow_self_reference: false,
    });
    expect(JSON.parse(files["objects/workflow/link.json"]!).nodes[1].parameters).toMatchObject({
      operation: "create",
      relationshipTypeKey: "@obj.key:relationship:note_contact",
      startRecord: ref("subject.record_id"),
      endRecord: ref("input.contact"),
      attributes: [{ attribute: "role", value: ref("input.role") }],
    });
  });

  it("writes every setting of the step", () => {
    const step = relationship("link", "Link", "note_contact", "update", {
      ...ends, attributes: role, expectedUpdatedAt: "input.seen", idempotencyKey: lit("once"), captureTo: "vars.link",
    }, { error_handling: { strategy: "continue" } });
    const node = JSON.parse(build({}, step)["objects/workflow/link.json"]!).nodes[1];
    expect(node.settings).toEqual({ error_handling: { strategy: "continue" } });
    expect(node.parameters).toMatchObject({ expectedUpdatedAt: ref("input.seen"), idempotencyKey: lit("once"), captureTo: "vars.link" });
  });

  it("writes the empty attribute list the designer saves, and only when asked", () => {
    const written = (options: object) => relationship("link", "Link", "note_contact", "retire", { ...ends, ...options }).parameters;
    expect(written({ attributes: {} })).toMatchObject({ attributes: [] });
    expect(written({})).not.toHaveProperty("attributes");
  });

  it("leaves out what a find does not say", () => {
    const step = relationship("find", "Find", "note_contact", "find", { start: ref("input.contact"), where: [], ended: "exclude", sort: "updated_at", dir: "desc" });
    const { id, label, ...written } = JSON.parse(build({}, step)["objects/workflow/link.json"]!).nodes[1].parameters;
    expect(written).toEqual({ operation: "find", relationshipTypeKey: "@obj.key:relationship:note_contact", startRecord: ref("input.contact") });
  });

  it("takes lists of ids in a find", () => {
    const ids = lit(["a", "b"]);
    const step = relationship("find", "Find", "note_contact", "find", { start: ids, end: ids, link: ids });
    expect(step.parameters).toMatchObject({ startRecord: ids, endRecord: ids, link: ids });
  });

  it("writes no identity for an empty one", () => {
    expect(JSON.parse(build({ identity: [] })["objects/relationship/note_contact.json"]!)).not.toHaveProperty("identity");
  });

  it.each<[string, object, () => any, string]>([
    ["an identity", { identity: ["role"] }, () => undefined, "2028.03"],
    ["a find", {}, () => relationship("find", "Find", "note_contact", "find", { start: "input.contact" }), "2028.03"],
    ["an end by link", {}, () => relationship("find", "Find", "note_contact", "retire", { link: "input.contact" }), "2028.03"],
    ["an end by link in a loop", {}, () => inALoop(relationship("one", "One", "note_contact", "retire", { link: "item.id" })), "2028.03"],
    ["an end_match", { end_match: { field: "email" } }, () => undefined, "2028.03"],
    ["an endKey in a loop", { end_match: { field: "email" } }, () => inALoop(relationship("one", "One", "note_contact", "create", { start: "input.contact", endKey: "item.email", attributes: { role: lit("x") } })), "2028.03"],
    ["neither", {}, () => undefined, "2026.10"],
  ])("needs its month with %s", (_, change, step, month) => {
    expect(JSON.parse(build(change, step())["manifest.json"]!).minPlatformVersion).toBe(month);
  });

  it("takes an end_match over another package's entity from the fields the manifest lists", () => {
    const body = { end_entity: "@dep:acme/base#entity:document", end_match: { fields: ["number", "issuer"] } };
    const reading = (...fields: string[]) => new Map([["acme/base", new Map([["entity:document", { access: "read" as const, fields: new Set(fields) }]])]]);
    const check = (access: ReturnType<typeof reading>) => () => checkEndMatches([["relationship:cites", body]], access);
    expect(check(reading("number", "issuer"))).not.toThrow();
    expect(check(reading("number"))).toThrow(/relationships\/cites\.json#\/end_match\/fields\/1: .*does not list issuer/);
    expect(check(reading())).toThrow(/fields\/0: .*does not list number/);
  });

  it("refuses a file that is not an object", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relationship-"));
    fs.mkdirSync(path.join(dir, "relationships"));
    fs.writeFileSync(path.join(dir, "relationships/note_contact.json"), "null");
    expect(() => relationshipObject(dir, "note_contact")).toThrow("relationships/note_contact.json#: must be an object");
  });

  it.each<[string, object, RegExp]>([
    ["a directory as an end", { end_entity: "ffffffff-0000-0000-0000-000000000001" }, /cannot be an end/],
    ["an entity the package does not hold", { end_entity: "${entity:nowhere}" }, /nowhere/],
    ["one entity at both ends, not allowed", { end_entity: "${entity:note}" }, /must be true when both ends/],
    ["no cardinality", { cardinality: undefined }, /cardinality.*missing/],
    ["a maximum of nothing", count({ maximum: 0 }), /maximum/],
    ["a maximum below the minimum", count({ minimum: 3, maximum: 2 }), /at least minimum/],
    ["an unknown member", { inverse: "x" }, /inverse/],
    ["an attribute with no title", attribute({ type: "string" }), /title/],
    ["an attribute type AgentFlow lacks", attribute({ type: "integer", title: "Role" }), /string, number, boolean or array/],
    ["a list of free values", attribute({ type: "array", title: "Role", items: { type: "string" } }), /must name the options/],
    ["an option listed twice", attribute({ type: "string", title: "Role", enum: ["a", "a"] }), /listed twice/],
    ["an identity that is no list", { identity: "role" }, /note_contact\.json#\/identity: must be a list/],
    ["a required attribute it does not declare", { attribute_schema: { type: "object", properties: {}, required: ["role"] } }, /not an attribute/],
  ])("refuses %s", (_, change, message) => {
    expect(() => build(change)).toThrow(message);
  });

  it.each<[string, () => unknown, RegExp]>([
    ["an undeclared attribute", () => relationship("link", "Link", "note_contact", "create", { ...ends, attributes: { ...role, rank: lit("1") } }), /rank is not an attribute/],
    ["an update that leaves out a required attribute", () => relationship("link", "Link", "note_contact", "update", { ...ends, attributes: { since: ref("input.role") } }), /binds no role/],
    ["a relationship the package does not hold", () => relationship("link", "Link", "elsewhere", "retire", ends), /elsewhere/],
    ["a key written by hand", () => node("link", "Link", "entity_relationship", { relationshipTypeKey: "note_contact" }), /name a relationship of the package/],
    ["attributes on a retire", () => relationship("link", "Link", "note_contact", "retire", { ...ends, attributes: role }), /writes no attributes/],
    ["an expected time on a create", () => relationship("link", "Link", "note_contact", "create", { ...ends, attributes: role, expectedUpdatedAt: "input.seen" }), /only an update and a retire/],
    ["an operator AgentFlow lacks", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", where: [flt("role", "like", lit("x"))] }), /relationship step find#\/parameters\/where\/0\/op/],
    ["a value that is no binding", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", where: [flt("role", "eq", "customer")] }), /where\/0\/value: ref/],
    ["an unknown attribute in a find's where", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", where: [flt("rank", "eq", lit("1"))] }), /workflow link#\/graph\/nodes\/1\/parameters\/where\/0\/field: rank is not an attribute/],
    ["an undeclared attribute on an update by link", () => relationship("link", "Link", "note_contact", "update", { link: "input.contact", attributes: { rank: lit("1") } }), /rank is not an attribute/],
    ["an ended AgentFlow lacks", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", ended: "all" as any }), /parameters\/ended/],
    ["a blank start beside a link", () => relationship("find", "Find", "note_contact", "find", { start: ref(" "), link: "input.contact" }), /parameters\/start: /],
    ["a list as the start of a create", () => relationship("link", "Link", "note_contact", "create", { start: lit(["a"]), end: "input.contact", attributes: { role: lit("x") } }), /step link#\/parameters\/start: .*one id/],
    ["a list as the end of an update", () => relationship("link", "Link", "note_contact", "update", { start: "input.contact", end: lit(["a", "b"]), attributes: { role: lit("x") } }), /step link#\/parameters\/end: .*one id/],
    ["a list as the link of a retire", () => relationship("link", "Link", "note_contact", "retire", { link: lit(["a"]) }), /step link#\/parameters\/link: .*one id/],
    ["an endKey on a relationship with no end_match", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", endKey: "input.email" }), /endKey: the relationship note_contact has no end_match/],
    ["links that wait", () => relationship("find", "Find", "note_contact", "find", { start: "input.contact", waiting: true } as any), /waiting/],
    ["an end that is a template string", () => relationship("link", "Link", "note_contact", "retire", { ...ends, end: "{{ input.contact }}" }), /a context path/],
  ])("refuses a step with %s", (_, step, message) => {
    expect(() => build({}, step())).toThrow(message);
  });
});
