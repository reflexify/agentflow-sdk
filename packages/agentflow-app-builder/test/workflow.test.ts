import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";
import { actionObject, CONNECTION_SET_PLATFORM, holdsMessageChoices, merge, MESSAGE_CHOICES_PLATFORM, triggerObject } from "../src/index.js";
import {
  autoNumber, AUTO_NUMBER_FLOOR_PLATFORM, bind, call, CHANNEL_THREAD_PLATFORM, CONVERSATION_CHANNEL_PLATFORM, checkGraph, holdsConversationReply, EMAIL_CHANNEL_PLATFORM, isOneMailbox, checkIdFilters, checkTaskPages, code, create, decision, doc, edges, end, extractText, fork, getById, getByKey, graph, holdsTaskPage, installedKey, integration, join, lit, message, MESSAGE_PLATFORM, node, notify, NOTIFICATIONS_PLATFORM, otherwise,
  recipient, ref, restricted, search, servicePrincipal, setvar, signature, signer, signing, start, TASK_PAGES_PLATFORM, THREAD_CLOSED_PLATFORM, CHAT_CAPTURE_PLATFORM, TOOL_SETTINGS_PLATFORM, KNOWLEDGE_RECALL_PLATFORM, PRIVATE_SENDER_PLATFORM, WORKFLOW_TOOL_ORDER_PLATFORM, EXPECT_EACH_PLATFORM, tpl, update, updateMany, upsert, webhook, when, workflow, createMany, updateEach, CODE_SOURCE_MAX_BYTES,
  type CodeOptions, type MessageChoice, type SigningOptions, type ToolSetting,
} from "../src/workflow.js";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const configDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");

// A loop's body written with graph() and start(), its start step renamed bs: the workflow around the loop already has
// a step start, and publish refuses an id a workflow uses twice.
function asBody(g: any): any {
  const id = (s: string) => (s === "start" ? "bs" : s);
  return {
    ...g,
    start: "bs",
    nodes: g.nodes.map((n: any) => (n.id === "start" ? { ...n, id: "bs", parameters: { ...n.parameters, id: "bs" } } : n)),
    edges: g.edges.map((e: any) => ({ ...e, from: id(e.from), to: id(e.to) })),
  };
}

const tiny = (key: string) =>
  workflow(
    key,
    "Tiny",
    "A one step workflow",
    servicePrincipal("automation_principal_id"),
    restricted("support_group_id"),
    graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"])),
  );

describe("helpers", () => {
  it("writes End outputs as strings, and refuses a literal that is not one", () => {
    const outputs = { a: ref("x"), b: lit("y"), c: tpl("{{ 1 }}"), d: { ...ref("x"), label: "L" } };
    expect(end("e", "E", undefined, outputs).parameters.outputMapping).toEqual(outputs);
    expect(() => end("e", "E", undefined, { ok: lit(true) }))
      .toThrow(`end step e#/parameters/outputMapping/ok: an End output is a string, so write lit("true"), not lit(true)`);
    expect(() => end("e", "E", undefined, { ok: "x" }))
      .toThrow("end step e#/parameters/outputMapping/ok: ref(...), tpl(...) or a string lit(...)");
  });
  it("builds the principal, restriction and update_many shapes", () => {
    expect(servicePrincipal("p")).toEqual({ policy: "service_principal", service_principal_id: "${param:p}" });
    expect(restricted("a", "b")).toEqual({ mode: "restricted", group_ids: ["${param:a}", "${param:b}"] });
    expect(updateMany("u", "Bulk", "${entity:note}", [], [])).toEqual(
      node("u", "Bulk", "entity_record", { operation: "update_many", entityId: "${entity:note}", filters: [], body: [] }),
    );
  });
  it("writes a create_many step with its list, and its names and unit only when given", () => {
    const body = [bind("qty", ref("item.qty"))];
    expect(createMany("c", "Lines", "${entity:line}", "nodes.read.output.lines", body)).toEqual(
      node("c", "Lines", "entity_record", {
        operation: "create_many", entityId: "${entity:line}",
        items: { kind: "reference", value: "nodes.read.output.lines" }, body,
      }),
    );
    const p = createMany("c", "Lines", "${entity:line}", "vars.lines", body, { itemAlias: "line", indexAlias: "i" }).parameters;
    expect([p.itemAlias, p.indexAlias]).toEqual(["line", "i"]);
    expect("destinationUnit" in p).toBe(false);
    expect(createMany("c", "Lines", "${entity:line}", "vars.lines", body, { destinationUnit: { from: "trigger" } }).parameters.destinationUnit)
      .toEqual({ mode: "inherit_trigger" });
  });
  it("writes an update_each step with its list and record id, and its names and expectation only when given", () => {
    const body = [bind("status", ref("item.status"))];
    expect(updateEach("u", "Lines", "${entity:line}", "nodes.read.output.lines", "item.id", body)).toEqual(
      node("u", "Lines", "entity_record", {
        operation: "update_each", entityId: "${entity:line}",
        items: { kind: "reference", value: "nodes.read.output.lines" },
        recordIdExpr: { kind: "reference", value: "item.id" }, body,
      }),
    );
    const expect_ = { fields: { status: "{{ line.was }}" } };
    const p = updateEach("u", "Lines", "${entity:line}", "vars.lines", "line.id", body, { itemAlias: "line", indexAlias: "i", expect: expect_ }).parameters;
    expect([p.itemAlias, p.indexAlias, p.expect]).toEqual(["line", "i", expect_]);
    // Publish refuses a search setting on it, and it files no new record, so neither is an option.
    for (const option of ["filters", "q", "limit", "destinationUnit"]) {
      expect(() => updateEach("u", "Lines", "${entity:line}", "vars.lines", "item.id", body, { [option]: [] } as never))
        .toThrow(`update_each step u#/${option}`);
    }
  });
  it("takes each element's own expectation only from a path on the element", () => {
    const body = [bind("status", ref("item.status"))];
    const each = (path: unknown, itemAlias?: string) =>
      updateEach("u", "Lines", "${entity:line}", "vars.lines", `${itemAlias ?? "item"}.id`, body, { itemAlias, expect: { each: path } });
    expect(each("item.expect").parameters.expect).toEqual({ each: "item.expect" });
    expect(each("line.guard", "line").parameters.expect).toEqual({ each: "line.guard" });
    expect(each("line.guard", " line ").parameters.expect).toEqual({ each: "line.guard" });
    expect(each("item.expect", " ").parameters.expect).toEqual({ each: "item.expect" });
    const unguarded = { fields: { status: "draft" }, each: null };
    expect(updateEach("u", "Lines", "${entity:line}", "vars.lines", "item.id", body, { expect: unguarded }).parameters.expect).toEqual(unguarded);
    for (const [path, itemAlias] of [["vars.expect"], ["item"], ["item."], ["item.expect", "line"], ["item.{{ x }}"], [3]] as [unknown, string?][]) {
      expect(() => each(path, itemAlias)).toThrow("update_each step u#/expect/each: expected a path on the element");
    }
  });
  it("refuses an expectation publish cannot read or that names nothing", () => {
    const body = [bind("status", lit("done"))];
    const one = (expect: unknown) => update("u", "Close", "${entity:job}", "subject.record_id", body, { expect });
    const each = (expect: unknown) => updateEach("u", "Close", "${entity:job}", "vars.jobs", "item.id", body, { expect });
    for (const written of [{ fields: { status: "ready", open: "true" } }, { version: "{{ input.version }}" }, { version: "3", each: null }]) {
      expect(one(written).parameters.expect).toEqual(written);
    }
    for (const absent of [null, false, ""]) expect("expect" in one(absent).parameters).toBe(false);
    for (const [write, written, refusal] of [
      [one, { fields: { open: true } }, 'update step u#/expect/fields/open: write the expected value as text, such as "true", not true'],
      [each, { fields: { count: 3 } }, 'update_each step u#/expect/fields/count: write the expected value as text, such as "3", not 3'],
      [one, { version: 3 }, "update step u#/expect/version: write the version as text"],
      [one, { fields: null }, "update step u#/expect/fields: expected { <field key>: <value> }, not null"],
      [one, { field: { status: "ready" } }, "update step u#/expect/field: an expectation takes version, fields, not field"],
      [one, { each: "item.expect" }, "update step u#/expect/each: each element's own expectation belongs to updateEach"],
      [one, {}, "update step u#/expect: an expectation names a version, a field; leave expect out"],
      [each, { version: " " }, "update_each step u#/expect: an expectation names a version, a field or each"],
      [one, "ready", 'update step u#/expect: expected { version, fields }, not "ready"'],
    ] as [typeof one, unknown, string][]) {
      expect(() => write(written), JSON.stringify(written)).toThrow(refusal);
    }
  });
  it("writes the unit a created record is filed in only when the step names one", () => {
    const body = [bind("title", lit("x"))];
    const written = (opts?: Parameters<typeof create>[4]) => create("c", "Create", "${entity:case}", body, opts).parameters;
    expect("destinationUnit" in written()).toBe(false);
    expect("destinationUnit" in written({})).toBe(false);
    expect("destinationUnit" in written({ destinationUnit: { from: "creator" } })).toBe(false);
    expect(written({ destinationUnit: { from: "trigger" } }).destinationUnit).toEqual({ mode: "inherit_trigger" });
    expect(written({ destinationUnit: { from: "unit", unit: "nodes.batch.output.record.unit" } }).destinationUnit).toEqual({
      mode: "unit",
      unitId: { kind: "reference", value: "nodes.batch.output.record.unit" },
    });
    expect(written({ destinationUnit: { from: "unit", unit: "${param:court}" } }).destinationUnit).toEqual({
      mode: "unit",
      unitId: { kind: "literal", value: "${param:court}" },
    });
    expect(upsert("u", "Upsert", "${entity:case}", "code", body, { destinationUnit: { from: "trigger" } }).parameters).toMatchObject({
      operation: "upsert",
      matchKey: "code",
      destinationUnit: { mode: "inherit_trigger" },
    });
    expect("destinationUnit" in upsert("u", "Upsert", "${entity:case}", "code", body).parameters).toBe(false);
  });
  it("reads one record through an alternate key", () => {
    const body = [bind("user", ref("workflow.requester.id"))];
    expect(getByKey("emp", "Find the employee", "${entity:employee}", "by_user", body)).toEqual({
      id: "emp",
      name: "Find the employee",
      node_type: "entity_record",
      parameters: { id: "emp", label: "Find the employee", operation: "get", entityId: "${entity:employee}", matchBy: "key", matchKey: "by_user", body },
      settings: {},
    });
    const flow = graph("Flow", [start(), getByKey("emp", "Find", "${entity:employee}", "by_user", body), end("z", "Z")], edges(["e1", "start", "emp"], ["e2", "emp", "z"]));
    expect(() => checkGraph("flow", flow)).not.toThrow();
  });
  it("names the key an object of a package gets when it is installed", () => {
    expect(installedKey("rfx/hrm", "employee")).toBe("rfx_hrm__employee");
    expect(installedKey("acme/case-desk", "x")).toBe("acme_case_desk__x");
    expect(() => installedKey("nope", "x")).toThrow("installedKey#: \"nope\" is not a package id");
  });
  it("refuses an option it has no rule for rather than dropping it", () => {
    expect(() => create("c", "Create", "${entity:case}", [], { destination: { from: "trigger" } } as never)).toThrow("create step c#/destination: a member the builder has no rule for");
  });
  it.each([
    ["a unit's id", { from: "unit", unit: "8f6a0dd6-0e2f-4b3f-9d0e-2c1b7a4e5f10" }, "/parameters/destinationUnit/unit: a package never names an organization's unit: bind a context path or a unit_ref parameter"],
    ["an upper case id", { from: "unit", unit: "8F6A0DD6-0E2F-4B3F-9D0E-2C1B7A4E5F10" }, "/parameters/destinationUnit/unit: a package never names an organization's unit"],
    ["an empty unit", { from: "unit", unit: "" }, "/parameters/destinationUnit/unit: name the unit"],
    ["another reference", { from: "unit", unit: "${entity:case}" }, "/parameters/destinationUnit/unit: a unit is a context path or ${param:key}"],
    ["no unit", { from: "unit" }, "/parameters/destinationUnit/unit: name the unit"],
    ["an unknown source", { from: "elsewhere" }, "/parameters/destinationUnit/from: one of creator, trigger, unit"],
    ["a wire mode", { mode: "unit" }, "/parameters/destinationUnit: write { from: \"creator\" | \"trigger\" | \"unit\" }"],
  ])("refuses %s as a step's destination unit", (_name, destinationUnit, message) => {
    expect(() => create("c", "Create", "${entity:case}", [], { destinationUnit } as never)).toThrow(`create step c#${message}`);
    expect(() => upsert("u", "Upsert", "${entity:case}", "code", [], { destinationUnit } as never)).toThrow(`upsert step u#${message}`);
  });
  it("search sends the fields it names, and nothing when none are named", () => {
    expect(search("s", "Find", "${entity:case}", [], { fields: ["title", "status"] }).parameters.fields).toEqual(["title", "status"]);
    expect("fields" in search("s", "Find", "${entity:case}", []).parameters).toBe(false);
  });
  it("search takes a limit up to the most records a search returns", () => {
    expect(search("s", "Find", "${entity:case}", [], { limit: 5000 }).parameters.limit).toBe(5000);
  });
  it("search and updateMany send q as a binding, and a mode only when it is not keyword", () => {
    const words = ref("input.search");
    expect(search("s", "Find", "${entity:case}", [], { q: words }).parameters).toMatchObject({ q: words });
    expect("mode" in search("s", "Find", "${entity:case}", [], { q: words, mode: "keyword", sort: "created_at" }).parameters).toBe(false);
    expect(search("s", "Find", "${entity:case}", [], { q: lit("late payment"), mode: "hybrid" }).parameters).toMatchObject({ q: lit("late payment"), mode: "hybrid" });
    expect(updateMany("u", "Bulk", "${entity:note}", [], [], { q: tpl("{{ input.word }}") }).parameters.q).toEqual(tpl("{{ input.word }}"));
    expect("q" in updateMany("u", "Bulk", "${entity:note}", [], []).parameters).toBe(false);
  });
  it("search writes no sort for relevance, which words with no sort already are", () => {
    const step = search("s", "Find", "${entity:case}", [], { q: lit("bảo trì"), sort: "relevance", limit: 5 });
    expect(step.parameters).toMatchObject({ q: lit("bảo trì"), limit: 5 });
    expect("sort" in step.parameters).toBe(false);
    expect(search("s", "Find", "${entity:case}", [], { q: lit("bảo trì"), sort: "created_at", dir: "asc" }).parameters).toMatchObject({ sort: "created_at", dir: "asc" });
  });
  it.each([
    ["a bare string q", { q: "late payment" }, "search step s#/parameters/q: q is ref(...), tpl(...) or lit(...), not \"late payment\""],
    ["an unknown mode", { q: ref("input.q"), mode: "fuzzy" }, "search step s#/parameters/mode: mode must be \"keyword\" or \"semantic\" or \"hybrid\", not \"fuzzy\""],
    ["a semantic mode with no words", { mode: "semantic" }, "search step s#/parameters/mode: a semantic search reads q"],
    ["a sort beside a semantic mode", { q: ref("input.q"), mode: "semantic", sort: "created_at" }, "search step s#/parameters/sort: a semantic search is ordered by relevance"],
    ["a limit past the ceiling", { limit: 5001 }, "search step s#/parameters/limit: a search returns at most 5000 records, not 5001"],
    ["relevance with no words", { sort: "relevance" }, "search step s#/parameters/sort: sort: \"relevance\" ranks the words of q"],
    ["a dir beside relevance", { q: ref("input.q"), sort: "relevance", dir: "asc" }, "search step s#/parameters/dir: a search by q with no sort is ordered by relevance"],
    ["a dir beside words with no sort", { q: ref("input.q"), dir: "asc" }, "search step s#/parameters/dir: a search by q with no sort is ordered by relevance"],
  ])("search refuses %s", (_name, options, message) => {
    expect(() => search("s", "Find", "${entity:case}", [], options as never)).toThrow(message);
  });
  // Users, Groups and Units match words without ranking them, so words keep last-update order and dir orders it.
  it.each([
    ["Users", "ffffffff-0000-0000-0000-000000000001"],
    ["Groups", "ffffffff-0000-0000-0000-000000000002"],
    ["Units", "ffffffff-0000-0000-0000-000000000003"],
  ])("search on %s keeps dir beside words and refuses relevance", (_name, entity) => {
    expect(search("s", "Find", entity, [], { q: ref("input.q"), dir: "asc" }).parameters).toMatchObject({ q: ref("input.q"), dir: "asc" });
    expect(() => search("s", "Find", entity, [], { q: ref("input.q"), sort: "relevance" })).toThrow(
      "search step s#/parameters/sort: Users, Groups and Units do not rank words",
    );
    for (const mode of ["semantic", "hybrid"] as const) {
      expect(() => search("s", "Find", entity, [], { q: ref("input.q"), mode })).toThrow(
        "search step s#/parameters/mode: Users, Groups and Units are searched by words only",
      );
    }
  });
  it("bind marks a copy only when asked", () => {
    expect(bind("docs", ref("input.item"), { copy: true })).toEqual({ field: "docs", kind: "reference", value: "input.item", copy: true });
    expect("copy" in bind("docs", ref("input.item"))).toBe(false);
    expect("copy" in bind("docs", ref("input.item"), { copy: false })).toBe(false);
  });
  it("writes every literal so AgentFlow reads it as a value, an empty string and null included", () => {
    expect(lit("a")).toEqual({ kind: "literal", value: "a" });
    expect(lit("")).toEqual({ kind: "literal", value: "", valueJson: "" });
    expect(JSON.parse(JSON.stringify(lit(null)))).toEqual({ kind: "literal", valueJson: null });
    expect(lit(0)).toEqual({ kind: "literal", valueJson: 0 });
  });
  it("refuses a path to a step its graph does not have, in a binding, a condition or a loop's list", () => {
    const ITEM = "${entity:item}";
    const flow = (...steps: any[]) => graph("Flow", [start(), getById("find", "Find", ITEM, "subject.record_id"), ...steps, end("z", "Z")],
      edges(["e0", "start", "find"], ["e1", "find", steps[0]?.id ?? "z"], ...(steps.length ? [["e2", steps[0].id, "z"] as [string, string, string]] : [])));
    const write = (path: string) => update("w", "Write", ITEM, "subject.record_id", [bind("title", ref(path))]);
    expect(() => checkGraph("ok", flow(write("nodes.find.output.record.title")))).not.toThrow();
    expect(() => checkGraph("bad", flow(write("nodes.fnd.output.record.title")))).toThrow("bad#/graph/nodes/2/parameters/body/0/value: w reads nodes.fnd.output.record.title, and fnd is not a step of this graph");
    expect(() => checkGraph("bad", flow(update("w", "Write", ITEM, "nodes.fid.output.record.id", [])))).toThrow("fid is not a step of this graph");
    const body = (path: string) => asBody(graph("Body", [start(), node("s", "Set", "set_variable", { assignments: [{ target: "t", ...ref(path) }] }), end("be", "Done")],
      edges(["b0", "start", "s"], ["b1", "s", "be"])));
    const loop = (list: string, path: string) => node("each", "Each", "for_each", { listSource: list, itemAlias: "item", mode: "parallel", body: body(path) });
    expect(() => checkGraph("ok", flow(loop("nodes.find.output.record.items", "parent.nodes.find.output.record.title")))).not.toThrow();
    expect(() => checkGraph("bad", flow(loop("nodes.found.output.record.items", "input.item")))).toThrow("bad#/graph/nodes/2/parameters/listSource: each reads nodes.found.output.record.items");
    expect(() => checkGraph("bad", flow(loop("nodes.find.output.record.items", "nodes.find.output.record.title"))))
      .toThrow("bad#/graph/nodes/2/parameters/body/nodes/1/parameters/assignments/0/value: s reads nodes.find.output.record.title, and find is not a step of this graph; a loop's body reads the step around it as parent.nodes.find");
    expect(() => checkGraph("bad", flow(loop("nodes.find.output.record.items", "parent.nodes.fnd.output.x")))).toThrow("fnd is not a step of the graph around the loop");
    const choose = decision("d", "Choose", [when("e_a", { "==": [{ var: "nodes.fnd.output.record.status" }, "x"] }), otherwise("e_b")]);
    const branched = graph("Flow", [start(), getById("find", "Find", ITEM, "subject.record_id"), choose, end("a", "A"), end("b", "B")],
      edges(["e0", "start", "find"], ["e1", "find", "d"], ["e_a", "d", "a"], ["e_b", "d", "b"]));
    expect(() => checkGraph("bad", branched)).toThrow("bad#/graph/nodes/2/parameters/branches/0/when: d reads nodes.fnd.output.record.status");
    // Publish reads an Email step's list only when it sends one message per item: a single-mode step that kept the
    // list of a step since deleted publishes, and so builds.
    const mail = (perItemMode: boolean) => node("m", "Mail", "email", { email: { perItemMode, listSource: "nodes.gone.output.rows", to: "a@example.com" } });
    expect(() => checkGraph("ok", flow(mail(false)))).not.toThrow();
    expect(() => checkGraph("bad", flow(mail(true)))).toThrow("bad#/graph/nodes/2/parameters/email/listSource: m reads nodes.gone.output.rows, and gone is not a step of this graph");
    // A create_many step's list is a read like any other; its body reads the element under its own name, not a step.
    const many = (list: string, alias?: string) =>
      createMany("cm", "Lines", ITEM, list, [bind("title", ref(`${alias ?? "item"}.title`))], alias ? { itemAlias: alias } : {});
    expect(() => checkGraph("ok", flow(many("nodes.find.output.record.items")))).not.toThrow();
    expect(() => checkGraph("ok", flow(many("nodes.find.output.record.items", "line")))).not.toThrow();
    expect(() => checkGraph("bad", flow(many("nodes.fnd.output.record.items"))))
      .toThrow("bad#/graph/nodes/2/parameters/items/value: cm reads nodes.fnd.output.record.items, and fnd is not a step of this graph");
    // So is an update_each step's list; its record id reads the element, not a step.
    const each = (list: string) => updateEach("ue", "Lines", ITEM, list, "item.id", [bind("title", ref("item.title"))]);
    expect(() => checkGraph("ok", flow(each("nodes.find.output.record.items")))).not.toThrow();
    expect(() => checkGraph("bad", flow(each("nodes.fnd.output.record.items"))))
      .toThrow("bad#/graph/nodes/2/parameters/items/value: ue reads nodes.fnd.output.record.items, and fnd is not a step of this graph");
    expect(() => checkGraph("bad", flow(updateEach("ue", "Lines", ITEM, "nodes.find.output.record.items", "nodes.fnd.output.id", []))))
      .toThrow("bad#/graph/nodes/2/parameters/recordIdExpr/value: ue reads nodes.fnd.output.id, and fnd is not a step of this graph");
    // A position publish judges loosely, such as a Document step's field mapping, is left to publish.
    expect(() => checkGraph("ok", flow(node("doc", "Doc", "document", { documents: [{ fieldMapping: { a: ref("nodes.gone.output.x") } }] })))).not.toThrow();
  });
  it("refuses a loop that runs no item at a time, at its concurrency, as publish does", () => {
    const body = { schemaVersion: "1.0", start: "bs", end: ["be"], nodes: [node("bs", "Item", "start", {}), end("be", "Done")], edges: edges(["b0", "bs", "be"]) };
    const flow = (options: Record<string, unknown>) => graph("Flow",
      [start(), node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", ...options, body }), end("z", "Z")],
      edges(["e0", "start", "each"], ["e1", "each", "z"]));
    for (const concurrency of [0, -1, 2.5]) {
      expect(() => checkGraph("bad", flow({ concurrency }))).toThrow(`bad#/graph/nodes/1/parameters/concurrency: each runs ${concurrency} items at a time`);
    }
    expect(() => checkGraph("bad", flow({ concurrency: 0, mode: "sequential" }))).toThrow("bad#/graph/nodes/1/parameters/concurrency");
    for (const concurrency of [1, 16, "${param:width}"]) expect(() => checkGraph("ok", flow({ concurrency }))).not.toThrow();
    expect(() => checkGraph("ok", flow({}))).not.toThrow();
  });
  it("refuses a step id the workflow already uses, in its graph or in a loop's body, as publish does", () => {
    const body = (startId: string) => ({ schemaVersion: "1.0", start: startId, end: [`${startId}_end`],
      nodes: [node(startId, "Item", "start", {}), end(`${startId}_end`, "Done")], edges: edges(["b0", startId, `${startId}_end`]) });
    const loop = (id: string, startId: string) => node(id, id, "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body: body(startId) });
    const flow = (...steps: any[]) => graph("Flow", [start(), ...steps, end("z", "Z")],
      edges(...[["start", ...steps.map((s) => s.id), "z"]].flatMap((ids) => ids.slice(1).map((to, i) => [`e${i}`, ids[i]!, to] as [string, string, string]))));
    expect(() => checkGraph("ok", flow(loop("a", "as"), loop("b", "bs")))).not.toThrow();
    expect(() => checkGraph("bad", flow(loop("a", "start"))))
      .toThrow("bad#/graph/nodes/1/parameters/body/nodes/0/id: a.body.start has the id of start: give each step of the workflow, in a For each body too, an id of its own; graph() writes a body whose start step is start, so write the body as an object, as steps.md does");
    expect(() => checkGraph("bad", flow(loop("a", "as"), loop("b", "as")))).toThrow("bad#/graph/nodes/2/parameters/body/nodes/0/id: b.body.as has the id of a.body.as");
    expect(() => checkGraph("bad", flow(loop("a", "a")))).toThrow("bad#/graph/nodes/1/parameters/body/nodes/0/id: a.body.a has the id of a");
    const twice = graph("Twice", [start(), setvar("x", "x", []), end("x", "X")], edges(["e0", "start", "x"]));
    expect(() => checkGraph("bad", twice)).toThrow("bad#/graph/nodes/2/id: two steps of this graph have the id x");
  });
  it("refuses a path to a step that is not upstream of its reader, as publish does", () => {
    const read = (id: string, path: string) => setvar(id, id, [["t", ref(path)]]);
    const line = (...steps: any[]) => graph("Line", [start(), ...steps, end("z", "Z")],
      edges(...[["start", ...steps.map((s) => s.id), "z"]].flatMap((ids) => ids.slice(1).map((to, i) => [`e${i}`, ids[i]!, to] as [string, string, string]))));
    expect(() => checkGraph("ok", line(read("early", "input.x"), read("late", "nodes.early.output.x")))).not.toThrow();
    expect(() => checkGraph("bad", line(read("early", "nodes.later.output.x"), read("later", "input.x"))))
      .toThrow("bad#/graph/nodes/1/parameters/assignments/0/value: early reads nodes.later.output.x, but no edge path leads from later to early, so later has not run when early reads it");
    expect(() => checkGraph("bad", line(createMany("early", "Lines", "${entity:item}", "nodes.later.output.items", []), read("later", "input.x"))))
      .toThrow("early reads nodes.later.output.items, but no edge path leads from later to early");
    // A step is upstream of itself only on a loop.
    expect(() => checkGraph("bad", line(read("self", "nodes.self.output.x")))).toThrow("self reads nodes.self.output.x, but no edge path leads from self to self");
    // Upstream by any path, a loop's back edge included: publish accepts it, and the first visit reads nothing.
    const again = (first: string) => graph("Again", [start(), read("a", first), read("b", "input.x"),
      decision("d", "Again?", [when("e_back", { "==": [{ var: "vars.again" }, true] }), otherwise("e_end")]), end("done", "Done")],
      edges(["e1", "start", "a"], ["e2", "a", "b"], ["e3", "b", "d"], ["e_back", "d", "a"], ["e_end", "d", "done"]));
    expect(() => checkGraph("ok", again("nodes.b.output.x"))).not.toThrow();
    expect(() => checkGraph("ok", again("nodes.a.output.x"))).not.toThrow();
    // A Fork's arm does not read its sibling arm; the Join's side reads both.
    const split = (aReads: string, afterReads: string) => graph("Split",
      [start(), fork("f", "Split", ["e2", "e3"]), read("a", aReads), read("b", "input.x"), join("j", "Meet"), read("after", afterReads), end("done", "Done")],
      edges(["e1", "start", "f"], ["e2", "f", "a"], ["e3", "f", "b"], ["e4", "a", "j"], ["e5", "b", "j"], ["e6", "j", "after"], ["e7", "after", "done"]));
    expect(() => checkGraph("ok", split("input.x", "nodes.a.output.x"))).not.toThrow();
    expect(() => checkGraph("ok", split("input.x", "nodes.b.output.x"))).not.toThrow();
    expect(() => checkGraph("bad", split("nodes.b.output.x", "input.x"))).toThrow("bad#/graph/nodes/2/parameters/assignments/0/value: a reads nodes.b.output.x, but no edge path leads from b to a");
    // In a loop's body, parent.nodes is judged from the For each step in the graph around it.
    const body = (path: string) => asBody(graph("Body", [start(), read("s", path), end("be", "Done")], edges(["b0", "start", "s"], ["b1", "s", "be"])));
    const loop = (path: string) => line(read("before", "input.x"), node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body: body(path) }), read("after", "input.x"));
    expect(() => checkGraph("ok", loop("parent.nodes.before.output.x"))).not.toThrow();
    expect(() => checkGraph("bad", loop("parent.nodes.after.output.x"))).toThrow(
      "bad#/graph/nodes/2/parameters/body/nodes/1/parameters/assignments/0/value: s reads parent.nodes.after.output.x, but no edge path leads from after to the For each step each, so after has not run when the loop starts",
    );
    expect(() => checkGraph("bad", loop("parent.nodes.each.output.x"))).toThrow("s reads parent.nodes.each.output.x, but no edge path leads from each to the For each step each");
  });
  it("refuses a decision whose edges the node does not own", () => {
    const g = graph(
      "Bad",
      [start(), decision("d", "D", [when("e2", { "==": [{ var: "x" }, 1] }), otherwise("e3")]), end("a", "A"), end("b", "B")],
      edges(["e1", "start", "d"], ["e2", "d", "a"]),
    );
    expect(() => checkGraph("bad", g)).toThrow("bad: d owns e2,e3 but has e2");
  });
  it("takes a strict comparison in a decision only in the four forms the designer reads back", () => {
    const routed = (cond: unknown) => graph(
      "G",
      [start(), decision("d", "D", [when("e2", cond), otherwise("e3")]), end("a", "A"), end("b", "B")],
      edges(["e1", "start", "d"], ["e2", "d", "a"], ["e3", "d", "b"]),
    );
    const x = { var: "input.x" };
    for (const cond of [{ "===": [x, null] }, { "!==": [x, null] }, { "===": [x, true] }, { "===": [x, false] }]) {
      expect(() => checkGraph("ok", routed({ and: [cond, { "==": [x, 1] }] })), JSON.stringify(cond)).not.toThrow();
    }
    for (const cond of [{ "===": [x, 1] }, { "===": [x, "a"] }, { "!==": [x, true] }, { "!==": [x, false] }, { "===": [x] }]) {
      expect(() => checkGraph("bad", routed(cond)), JSON.stringify(cond)).toThrow(
        `bad.d: the designer reads back {"===":[var,null]}, {"!==":[var,null]}, {"===":[var,true]} and {"===":[var,false]}, and no other === or !==: ${JSON.stringify(cond)}`,
      );
    }
    expect(() => checkGraph("bad", routed({ "===": [null, x] }))).toThrow("bad.d: compare a var");
  });
  it("counts the edges a Human step's end condition branches to as the step's own", () => {
    const review = (endWhen: unknown) => node("r", "Review", "human", {
      actions: [{ id: "ok", label: "OK", edgeIds: ["e2"] }],
      endWhen,
    });
    const steps = (endWhen: unknown) => [start(), review(endWhen), end("a", "A"), end("b", "B")];
    const branched = { condition: { "==": [{ var: "subject.record.status" }, "done"] }, then: { kind: "branch", edgeIds: ["e3"] } };
    expect(() => checkGraph("ok", graph("Ok", steps(branched), edges(["e1", "start", "r"], ["e2", "r", "a"], ["e3", "r", "b"])))).not.toThrow();
    expect(() => checkGraph("bad", graph("Bad", steps(branched), edges(["e1", "start", "r"], ["e2", "r", "a"])))).toThrow("bad: r owns e2,e3 but has e2");
    const acted = { condition: branched.condition, then: { kind: "action", actionId: "ok" } };
    expect(() => checkGraph("act", graph("Act", steps(acted), edges(["e1", "start", "r"], ["e2", "r", "a"], ["e3", "r", "b"])))).toThrow("act: r owns e2 but has e2,e3");
  });
  it("names the edge two of a Human step's actions share", () => {
    const shared = node("r", "Review", "human", {
      actions: [{ id: "ok", label: "OK", edgeIds: ["e2"] }, { id: "no", label: "No", edgeIds: ["e2"] }],
    });
    expect(() => checkGraph("bad", graph("Bad", [start(), shared, end("a", "A")], edges(["e1", "start", "r"], ["e2", "r", "a"])))).toThrow(
      "bad: r names edge e2 in more than one action or branch: give each its own edge (several edges may lead to the same step)",
    );
  });
  it("refuses a rule as a Human step candidate's fallback, in a loop body too", () => {
    const group = { kind: "group", id: "${param:reviewers}" };
    const officer = { kind: "dynamic", source: { type: "fieldUser", path: "subject.record.officer" }, relation: { type: "direct" }, fallback: [group] };
    const review = (candidates: unknown[]) => node("r", "Review", "human", { assignment: { candidates }, actions: [{ id: "ok", label: "OK", edgeIds: ["e2"] }] });
    const flow = (candidates: unknown[]) => graph("G", [start(), review(candidates), end("a", "A")], edges(["e1", "start", "r"], ["e2", "r", "a"]));
    expect(() => checkGraph("ok", flow([{ kind: "permission", id: "${app_permission:review}", fallback: [group] }, officer]))).not.toThrow();
    expect(() => checkGraph("bad", flow([{ kind: "permission", id: "${app_permission:review}", fallback: [officer] }]))).toThrow(
      "bad#/graph/nodes/1/parameters/assignment/candidates/0/fallback/0: a fallback is a person or a group, never a rule (a dynamic candidate here)",
    );
    const body = asBody(flow([group, { ...officer, fallback: [{ kind: "unit", unit: { mode: "inherit_trigger" } }] }]));
    const outer = graph("Outer", [start(), node("each", "Each", "for_each", { items: "{{ input.items }}", body }), end("z", "Z")], edges(["o1", "start", "each"], ["o2", "each", "z"]));
    expect(() => checkGraph("outer", outer)).toThrow("outer#/graph/nodes/1/parameters/body/nodes/1/parameters/assignment/candidates/1/fallback/0: a fallback is a person or a group, never a rule (a unit candidate here)");
  });
  it("takes any operator in an end condition but refuses a read beyond the record's own fields, and one in a loop body", () => {
    const review = (condition: unknown) => node("r", "Review", "human", {
      actions: [{ id: "ok", label: "OK", edgeIds: ["e2"] }],
      endWhen: { condition, then: { kind: "action", actionId: "ok" } },
    });
    const flow = (condition: unknown) => graph("G", [start(), review(condition), end("a", "A")], edges(["e1", "start", "r"], ["e2", "r", "a"]));
    const within = { in: [{ var: "subject.record.status" }, ["done", "cancelled"]] };
    expect(() => checkGraph("ok", flow({ or: [within, { "!": { var: ["subject.record.open", true] } }] }))).not.toThrow();
    for (const path of ["subject.record.mechanic.name", "subject.record.id", "subject.record.metadata", "input.status", "status"]) {
      expect(() => checkGraph("bad", flow({ "==": [{ var: path }, "x"] }))).toThrow(`bad: r's endWhen reads ${path}; an end condition may read only a field of the run's record`);
    }
    const body = asBody(graph("Body", [start(), review(within), end("a", "A")], edges(["e1", "start", "r"], ["e2", "r", "a"])));
    const loop = node("each", "Each", "for_each", { items: "{{ input.items }}", body });
    const outer = graph("Outer", [start(), loop, end("z", "Z")], edges(["o1", "start", "each"], ["o2", "each", "z"]));
    expect(() => checkGraph("outer", outer)).toThrow("outer.each.body: r has an endWhen, which a step inside a For each body cannot have");
  });
  it("counts the edges a Human step's deadline times out to as the step's own", () => {
    const review = (target: unknown) => node("r", "Review", "human", {
      actions: [{ id: "ok", label: "OK", edgeIds: ["e2"] }],
      sla: { deadline: { value: 2, unit: "business_days" } },
      escalation: { levels: [
        { at: { kind: "pctOfDeadline", pct: 50 }, action: { kind: "notifyAssignees" } },
        { at: { kind: "onDue" }, interrupting: true, action: { kind: "autoAdvance", target } },
      ] },
    });
    const steps = (target: unknown) => [start(), review(target), end("a", "A"), end("b", "B")];
    const late = { kind: "timeoutBranch", edgeIds: ["e3"] };
    expect(() => checkGraph("ok", graph("Ok", steps(late), edges(["e1", "start", "r"], ["e2", "r", "a"], ["e3", "r", "b"])))).not.toThrow();
    expect(() => checkGraph("bad", graph("Bad", steps(late), edges(["e1", "start", "r"], ["e2", "r", "a"])))).toThrow("bad: r owns e2,e3 but has e2");
    const acted = { kind: "action", actionId: "ok" };
    expect(() => checkGraph("act", graph("Act", steps(acted), edges(["e1", "start", "r"], ["e2", "r", "a"], ["e3", "r", "b"])))).toThrow("act: r owns e2 but has e2,e3");
  });
});

describe("merge", () => {
  it("merges sections in publish order and checks each graph", () => {
    const sections = merge([{ workflows: { one: tiny("one") } }, { workflows: { two: tiny("two") } }], ["two", "one", "absent"]);
    expect(sections.order).toEqual(["two", "one"]);
  });
  it("refuses a workflow, trigger or action defined in two modules", () => {
    expect(() => merge([{ workflows: { one: tiny("one") } }, { workflows: { one: tiny("one") } }], ["one"])).toThrow("sections#/workflows/one: defined twice");
    const trigger = { workflow: "one", kind: "schedule", config: {} };
    expect(() => merge([{ triggers: { t: trigger } }, { triggers: { t: trigger } }], [])).toThrow("sections#/triggers/t: defined twice");
    const action = { entity: "note", action: { workflow_id: "${workflow:one}", key: "go" } };
    expect(() => merge([{ actions: { a: action } }, { actions: { a: action } }], [])).toThrow("sections#/actions/a: defined twice");
  });
  it("names a path refusal by the workflow's key, as the workflow's other pointed refusals are named", () => {
    const reads = workflow("one", "Reads", "Reads a step it does not have", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Reads", [start(), setvar("s", "S", [["t", ref("nodes.gone.output.x")]]), end("done", "Done")], edges(["e1", "start", "s"], ["e2", "s", "done"])));
    expect(() => merge([{ workflows: { first: reads } }], ["first"]))
      .toThrow("workflow one#/graph/nodes/1/parameters/assignments/0/value: s reads nodes.gone.output.x, and gone is not a step of this graph");
  });
  it("refuses a workflow missing from the order", () => {
    expect(() => merge([{ workflows: { one: tiny("one") } }], [])).toThrow("add one to ORDER");
  });
});

describe("workflows in a package", () => {
  it("emits the workflow, its start grant and an exposed-step check", () => {
    const sections = merge([{ workflows: { one: tiny("one") } }], ["one"]);
    const files = buildPackage({ configDir, sections });
    const manifest = JSON.parse(files["manifest.json"]!);
    expect(manifest.grants).toContainEqual({ key: "start_one", to: "@param:support_group_id", workflow: "@obj:workflow:one" });
    expect(JSON.parse(files["objects/workflow/one.json"]!).runAs).toBe("@param:automation_principal_id");
    expect(() => buildPackage({ configDir, sections, exposedSteps: { one: ["done"] } })).toThrow("exposed step done is not a human step");
  });
  it("writes a record picker in a start form as the key form, at every level", () => {
    const picker = (entity: string) => ({ type: "string", format: "entity", "x-entity": entity });
    const schema = {
      type: "object",
      properties: {
        note: picker("note"),
        who: picker("user"),
        nested: { type: "object", properties: { contact: picker("contact") } },
        many: { type: "array", items: picker("note") },
      },
    };
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"])), schema,
    );
    const files = buildPackage({ configDir, sections: merge([{ workflows: { one: w } }], ["one"]) });
    const written = JSON.parse(files["objects/workflow/one.json"]!).inputSchema.properties;
    expect(written.note["x-entity"]).toBe("@obj.key:entity:note");
    expect(written.who["x-entity"]).toBe("@req.key:entity:user");
    expect(written.nested.properties.contact["x-entity"]).toBe("@obj.key:entity:contact");
    expect(written.many.items["x-entity"]).toBe("@obj.key:entity:note");
  });
  it("refuses a start-form picker on an entity outside the package", () => {
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"])),
      { type: "object", properties: { x: { type: "string", format: "entity", "x-entity": "ghost" } } },
    );
    expect(() => buildPackage({ configDir, sections: merge([{ workflows: { one: w } }], ["one"]) })).toThrow(
      "x-entity names ghost, which is not an entity of the package",
    );
  });
  it("refuses a schedule the install refuses", () => {
    const schedule = (config: unknown) => triggerObject("t", { workflow: "one", kind: "schedule", config } as never, new Set(["one"]));
    for (const config of [
      { cron: "0 18 * * *", timezone: "Europe/Paris", input_template: {} },
      { cron: "0 6 * * MON-FRI", timezone: "${param:timezone}" },
      { cron: "*/15 9-17 * * 1-5", timezone: "UTC" },
      { cron: "5-59/5 * * * *", timezone: "UTC" },
      { cron: "${param:schedule}", timezone: "Asia/Ho_Chi_Minh" },
    ]) {
      expect(schedule(config).kind).toBe("schedule");
    }
    for (const [config, refusal] of [
      [{ cron: "evening", timezone: "UTC" }, "trigger t#/config/cron: a cron of five fields (minute hour day month weekday)"],
      [{ cron: "0 0 18 * * *", timezone: "UTC" }, "trigger t#/config/cron: a cron of five fields"],
      [{ cron: "5/5 * * * *", timezone: "UTC" }, "trigger t#/config/cron: the shortcut step 5/5 is refused when the rule is written: write the range, as 5-59/5"],
      [{ cron: "0 18 * * *" }, "trigger t#/config/timezone: a schedule names the IANA time zone its cron is read in"],
      [{ cron: "0 18 * * *", timezone: "Mars/Olympus" }, "trigger t#/config/timezone: Mars/Olympus is not an IANA time zone"],
      [{ cron: "0 18 * * *", timezone: "+01:00" }, "trigger t#/config/timezone: +01:00 is not an IANA time zone"],
      [{ cron: "0 18 * * *", timezone: "europe/paris" }, "trigger t#/config/timezone: AgentFlow reads a time zone's name as written: write Europe/Paris, not europe/paris"],
      [{ cron: "0 18 * * *", timezone: "UTC", input_template: "x" }, "trigger t#/config/input_template: the run's input, an object such as {}"],
      [{ cron: "0 18 * * *", timezone: "UTC", tz: "UTC" }, "trigger t#/config/tz: a member the builder has no rule for"],
    ] as [unknown, string][]) {
      expect(() => schedule(config), JSON.stringify(config)).toThrow(refusal);
    }
  });
  it("refuses a trigger on a workflow outside the package", () => {
    expect(() => triggerObject("t", { workflow: "x", kind: "schedule", config: {} }, new Set(["one"]))).toThrow(
      "trigger t#/workflow: x is not a workflow of the package",
    );
  });
  it("refuses an action on an entity outside the package", () => {
    const sections = merge(
      [{ workflows: { one: tiny("one") }, actions: { go: { entity: "ghost", action: { workflow_id: "${workflow:one}", key: "go" } } } }],
      ["one"],
    );
    expect(() => buildPackage({ configDir, sections })).toThrow("action go#/entity: ghost is not an entity of the package");
  });
  it("refuses an action without a string key", () => {
    for (const key of [undefined, 3, ""]) {
      expect(() => actionObject("go", { entity: "note", action: { workflow_id: "${workflow:one}", key } } as never, new Set(["one"]), ["note"]))
        .toThrow("action go#/action/key: a non-empty string");
    }
  });
  it("accepts a call step", () => {
    expect(call("c", "Call", "${workflow:one}", undefined, [["a", { kind: "literal", value: "x" }]]).parameters.workflowId).toBe("${workflow:one}");
  });
  it("writes a call step's subjectSource as the path it is given, and refuses any other shape", () => {
    expect(call("c", "Call", "${workflow:one}", "subject.record_id").parameters.subjectSource).toBe("subject.record_id");
    for (const absent of [undefined, null, ""]) {
      expect("subjectSource" in call("c", "Call", "${workflow:one}", absent).parameters, String(absent)).toBe(false);
    }
    for (const shape of [{ type: "subject" }, ["subject.record_id"], 1]) {
      expect(() => call("c", "Call", "${workflow:one}", shape as never), JSON.stringify(shape)).toThrow(
        "call step c#/parameters/subjectSource: subjectSource is the path of the called run's record id",
      );
    }
  });
});

describe("a step's connection is a parameter", () => {
  const withConnections = (): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const manifest = path.join(dir, "package-manifest.json");
    const source = JSON.parse(fs.readFileSync(manifest, "utf8"));
    source.parameters.push(
      { key: "erp", type: "connection_ref", required: true, label: "ERP", category: "erp" },
      { key: "any_account", type: "connection_ref", required: true, label: "Any" },
      { key: "chat", type: "connection_ref", required: true, label: "Chat", category: "messaging" },
      { key: "inbox", type: "connection_ref", required: true, label: "Inbox", category: "email" },
      { key: "helper_model", type: "text", required: true, label: "Model" },
    );
    fs.writeFileSync(manifest, JSON.stringify(source));
    const helper = {
      key: "helper", name: "Helper", description: "Answers.",
      profile: { systemPrompt: "Answer.", model: "${param:helper_model}" },
      access: { mode: "restricted", groups: ["${param:support_group_id}"] },
    };
    fs.writeFileSync(path.join(dir, "agents", "helper.json"), JSON.stringify(helper));
    return dir;
  };
  const dir = withConnections();
  const lookup = (params: Record<string, unknown>) =>
    node("lookup", "Look up", "integration", { operation: "get", objectType: "purchase_order", identityField: "erp_id", ...params });
  const mail = (parameter: string) =>
    node("mail", "Mail", "email", { email: { connection: `\${param:${parameter}}` } });
  const build = (step: ReturnType<typeof node>) => {
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", step.id], ["e2", step.id, "done"])),
    );
    return () => buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };
  const at_ = (pointer: string) => `workflow one#/graph/nodes/1/parameters${pointer}`;

  it("an Integration step names its connection by parameter", () => {
    const files = build(lookup({ connection: "${param:erp}" }))();
    const written = JSON.parse(files["objects/workflow/one.json"]!).nodes[1];
    expect(written.parameters.connection).toBe("@param:erp");
    expect(written.parameters).not.toHaveProperty("provider");
  });
  it("refuses an Integration step that names a provider or an account, or no parameter", () => {
    for (const member of ["provider", "externalAccountId"]) {
      expect(build(lookup({ connection: "${param:erp}", [member]: "x" }))).toThrow(
        `${at_("/" + member)}: a package names an Integration step's account with connection: \${param:…}, not ${member}`,
      );
    }
    expect(build(lookup({})))
      .toThrow(`${at_("/connection")}: an Integration step names its account with connection: \${param:…}`);
    expect(build(lookup({ connection: "acct" })))
      .toThrow(`${at_("/connection")}: an Integration step names its account with connection: \${param:…}`);
  });
  it("an Email step names its connection by parameter", () => {
    const files = build(mail("any_account"))();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.email.connection).toBe("@param:any_account");
  });
  it("refuses the provider pair on an Email step", () => {
    const pair = node("mail", "Mail", "email", { email: { connection: { provider: "resend", externalAccountId: "${param:any_account}" } } });
    expect(build(pair)).toThrow(`${at_("/email/connection")}: an Email step names its connection with connection: \${param:…}`);
  });
  it("a connected_app trigger names its connection by parameter", () => {
    const t = triggerObject("t", { workflow: "one", kind: "connected_app",
      config: { connection: "${param:mail}", object_type: "message.received", change_kind: "created" } }, new Set(["one"]));
    expect((t.config as any).account).toBe("@param:mail");
    expect(t.config).not.toHaveProperty("provider");
  });
  it("holds a record trigger's mappings to what the install accepts, and leaves a connected_app trigger's alone", () => {
    const record = (...froms: string[]) => () => triggerObject("t", { workflow: "one", kind: "entity_record",
      config: { entity_id: "${entity:item}", change_kind: "updated", filter: {}, input_mappings: froms.map((from, i) => ({ from, to: `v${i}` })) } }, new Set(["one"]));
    expect(record("event.status", " event.event.previous.status ", "event.event.changed", "event.event.record_id")).not.toThrow();
    for (const [from, message] of [
      ["status", "status does not start with event.: a field is event.<field>, as event.status"],
      ["event.", "event. does not start with event."],
      ["event.event", "event.event is not a value"],
      ["event.event.previous", "event.event.previous is not a value"],
      ["event.event.previous.", "event.event.previous. names no field, before-value or event metadata"],
      ["event.event.status", "event.event.status names no field, before-value or event metadata"],
      ["event.event.changed.x", "event.event.changed.x names no field, before-value or event metadata"],
    ] as const) {
      expect(record("event.title", from), from).toThrow(`trigger t#/config/input_mappings/1/from: ${message}`);
    }
    expect(() => triggerObject("t", { workflow: "one", kind: "connected_app", config: { connection: "${param:mail}",
      object_type: "message.received", change_kind: "created", input_mappings: [{ from: "properties.subject", to: "subject" }] } }, new Set(["one"])))
      .not.toThrow();
  });
  it("refuses provider and external_account_id on a connected_app trigger", () => {
    for (const member of ["provider", "external_account_id"]) {
      expect(() => triggerObject("t", { workflow: "one", kind: "connected_app",
        config: { connection: "${param:mail}", [member]: "x", object_type: "message.received", change_kind: "created" } }, new Set(["one"])))
        .toThrow(`trigger t#/config/${member}: a connected_app trigger names its connection with connection: \${param:…}, not ${member}`);
    }
    expect(() => triggerObject("t", { workflow: "one", kind: "connected_app", config: { object_type: "message.received" } }, new Set(["one"])))
      .toThrow("trigger t#/config: a connected_app trigger names its connection with connection: ${param:…}");
  });
  it("message writes a Message step that sends through a messaging parameter and needs 2027.08", () => {
    const first = message("hello", "Hello", { connection: "chat", to: "{{ input.phone }}", attachments: [{ fromExpr: "nodes.letter.output" }], typing: true });
    expect(first.node_type).toBe("message");
    expect(first.parameters).toEqual({
      id: "hello", label: "Hello", connection: "${param:chat}", to: "{{ input.phone }}", text: "", attachments: [{ fromExpr: "nodes.letter.output" }], typing: true,
    });
    const signed = message("desk", "Desk", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", text: "Hi", author: "person", authorDisplay: "{{ workflow.requester.name }}" });
    expect(signed.parameters).toMatchObject({ author: "person", authorDisplay: "{{ workflow.requester.name }}" });
    const typingOnly = message("typing", "Typing", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", typing: true });
    expect(typingOnly.parameters).toEqual({ id: "typing", label: "Typing", connection: "${param:chat}", channelThread: "{{ trigger.channel_thread_id }}", text: "", typing: true });
    const files = build(first)();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.connection).toBe("@param:chat");
    expect(MESSAGE_PLATFORM).toBe("2027.08");
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe("2027.08");
  });
  it("message() writes channelThread and raises the month", () => {
    const step = message("reply", "Reply", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", text: "hi" });
    expect(step.parameters.channelThread).toBe("{{ trigger.channel_thread_id }}");
    expect(step.parameters).not.toHaveProperty("thread");
    const files = build(step)();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.channelThread).toBe("{{ trigger.channel_thread_id }}");
    expect(CHANNEL_THREAD_PLATFORM).toBe("2028.02");
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe(CHANNEL_THREAD_PLATFORM);
  });
  it("message() refuses the old thread member", () => {
    expect(() => message("r", "R", { connection: "c", thread: "x", text: "t" } as never)).toThrow(
      "message step r#/parameters/thread: thread is the channel thread's old name, which AgentFlow's lint refuses (channel_thread_renamed): write channelThread",
    );
  });
  // A workflow of one Start and one End whose graph declares a variable with this default.
  const withVariable = (value: string) => () => {
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"])),
    );
    const g = w.graph as Record<string, unknown>;
    return buildPackage({
      configDir: dir,
      sections: merge([{ workflows: { one: { ...w, graph: { ...g, variables: [{ name: "thread", type: "text", default: value }] } } } }], ["one"]),
    });
  };
  it("raises the month for each new name of the channel thread, in a loop's body, a variable's default and a schema too", () => {
    const month = (step: ReturnType<typeof node>, after?: ReturnType<typeof node>) => {
      const steps = after ? [step, after] : [step];
      const w = workflow(
        "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
        graph("Tiny", [start(), ...steps, end("done", "Done")],
          edges(...["start", ...steps.map((s) => s.id)].map((from, i, line): [string, string, string] => [`e${i}`, from, line[i + 1] ?? "done"]))),
      );
      return JSON.parse(buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) })["manifest.json"]!).minPlatformVersion;
    };
    const reads = (path: string) => setvar("who", "Who", [["who", ref(path)]]);
    const says = (template: string) => setvar("say", "Say", [["say", tpl(template)]]);
    const sent = message("sent", "Sent", { connection: "chat", to: "{{ input.phone }}", text: "Hi" });
    const inLoop = (step: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), step, end("be", "Done")], edges(["b0", "start", step.id], ["b1", step.id, "be"]))),
      });
    expect(month(says("{{ trigger.channel_thread_id }}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(reads("workflow.sender.channel_thread_id"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(sent, reads("nodes.sent.output.channel_thread_id"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(sent, says("on {{ nodes.sent.output.channel }}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(inLoop(says("{{ parent.trigger.channel_thread_id }}")))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(sent)).toBe(MESSAGE_PLATFORM);
    expect(month(sent, says("Never quote trigger.channel_thread_id or nodes.sent.output.channel to anyone."))).toBe(MESSAGE_PLATFORM);
    expect(month(says("Hello"), reads("nodes.say.output.channel"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{{ trigger.channel_thread_ids }}"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{{ trigger.events[0].channel_thread_id }}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{{ trigger.continues_channel_thread_id }}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{{ trigger.events[0].continues_channel_thread_id }}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{{ x | default('trigger.channel_thread_id') }}"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(reads("https://h/trigger.channel_thread_id"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{% for trigger in x|sort %}{{ trigger.channel_thread_id }}{% endfor %}"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{# {{ trigger.channel_thread_id }} #}"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{% with trigger = 1, y = trigger.channel_thread_id %}{% endwith %}"))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(says("{% for (e) in trigger.events %}{{ e.channel_thread_id }}{% endfor %}"))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(JSON.parse(withVariable("{{ trigger.channel_thread_id }}")()["manifest.json"]!).minPlatformVersion).toBe(CHANNEL_THREAD_PLATFORM);
    const withInput = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"])),
      { type: "object", properties: { thread: { type: "string", default: "{{ trigger.channel_thread_id }}" } } },
    );
    const built = buildPackage({ configDir: dir, sections: merge([{ workflows: { one: withInput } }], ["one"]) });
    expect(JSON.parse(built["manifest.json"]!).minPlatformVersion).toBe(CHANNEL_THREAD_PLATFORM);
  });
  it("refuses each old name of the channel thread, naming the new one", () => {
    const one = (...steps: ReturnType<typeof node>[]) => () => {
      const w = workflow(
        "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
        graph("Tiny", [start(), ...steps, end("done", "Done")],
          edges(...["start", ...steps.map((s) => s.id)].map((from, i, line): [string, string, string] => [`e${i}`, from, line[i + 1] ?? "done"]))),
      );
      return buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
    };
    const renamed = (old: string, now: string) => `${old} is the channel thread's old name, which AgentFlow's lint refuses (channel_thread_renamed): write ${now}`;
    const sent = message("sent", "Sent", { connection: "chat", to: "{{ input.phone }}", text: "Hi" });
    const loop = (step: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), step, end("be", "Done")], edges(["b0", "start", step.id], ["b1", step.id, "be"]))),
      });
    const handWritten = node("reply", "Reply", "message", { connection: "${param:chat}", thread: "{{ trigger.channel_thread_id }}", text: "Hi" });
    const rows: [string, () => unknown, string][] = [
      ["a template", one(setvar("say", "Say", [["say", tpl("Thread {{ trigger.thread_id }}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.thread_id", "trigger.channel_thread_id")}`],
      ["a reference", one(setvar("who", "Who", [["who", ref("workflow.sender.thread_id")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("workflow.sender.thread_id", "workflow.sender.channel_thread_id")}`],
      ["a Message step's output", one(sent, setvar("who", "Who", [["who", ref("nodes.sent.output.thread_id")]])),
        `workflow one#/graph/nodes/2/parameters/assignments/0/value: ${renamed("nodes.sent.output.thread_id", "nodes.sent.output.channel_thread_id")}`],
      ["a loop body's parent read", one(loop(setvar("say", "Say", [["say", tpl("{{ parent.trigger.thread_id }}")]]))),
        `workflow one#/graph/nodes/1/parameters/body/nodes/1/parameters/assignments/0/value: ${renamed("trigger.thread_id", "trigger.channel_thread_id")}`],
      ["a hand-written Message step's thread", one(handWritten),
        `workflow one#/graph/nodes/1/parameters/thread: ${renamed("thread", "channelThread")}`],
      ["a graph variable's default", withVariable("{{ trigger.thread_id }}"),
        `workflow one#/graph/variables/0/default: ${renamed("trigger.thread_id", "trigger.channel_thread_id")}`],
      ["an event of a grouped read", one(setvar("say", "Say", [["say", tpl("{{ trigger.events[0].thread_id }}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.events[i].thread_id", "trigger.events[i].channel_thread_id")}`],
      ["a loop over a grouped read", one(setvar("say", "Say", [["say", tpl("{% for e in trigger.events %}{{ e.thread_id }}{% endfor %}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.events[i].thread_id", "trigger.events[i].channel_thread_id")}`],
      ["a quoted subscript", one(setvar("say", "Say", [["say", tpl("{{ trigger['thread_id'] }}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.thread_id", "trigger.channel_thread_id")}`],
      ["a loop with whitespace control", one(setvar("say", "Say", [["say", tpl("{%- for e in trigger.events -%}{{ e.thread_id }}{%- endfor %}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.events[i].thread_id", "trigger.events[i].channel_thread_id")}`],
      ["a sender read in a template", one(setvar("say", "Say", [["say", tpl("{{ workflow.sender.thread_id }}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("workflow.sender.thread_id", "workflow.sender.channel_thread_id")}`],
      ["a template that sets a namespace's member", one(setvar("say", "Say", [["say", tpl("{% set ns = namespace(n=0) %}{% set ns.n = 1 %}{{ trigger.thread_id }}")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.thread_id", "trigger.channel_thread_id")}`],
      ["a bare grouped reference", one(setvar("who", "Who", [["who", ref("trigger.events[0].thread_id")]])),
        `workflow one#/graph/nodes/1/parameters/assignments/0/value: ${renamed("trigger.events[i].thread_id", "trigger.events[i].channel_thread_id")}`],
    ];
    for (const [name, build_, expected] of rows) expect(build_, name).toThrow(expected);
    for (const accepted of [
      tpl("{{ x | default('trigger.thread_id') }}"),
      ref("a/trigger.thread_id"),
      ref("https://h/trigger.thread_id"),
      ref("trigger.thread_id:x"),
      ref("trigger.thread_id-x"),
      ref("trigger.thread_id/x"),
      tpl("{{ subject.record.thread_id }}"),
      tpl("{% for e in trigger.events %}{{ subject.record.thread_id }}{% endfor %}"),
      tpl("{% for e in trigger.events|reverse %}{{ e.thread_id }}{% endfor %}"),
      tpl("{% for e in trigger.events or [] %}{{ e.thread_id }}{% endfor %}"),
      tpl("{% for e in trigger.events %}{% set e = other %}{{ e.thread_id }}{% endfor %}"),
      tpl("{% for e in trigger.events %}{% else %}{{ e.thread_id }}{% endfor %}"),
      tpl("{% for trigger in x|sort %}{{ trigger.thread_id }}{% endfor %}"),
      tpl("{% set trigger = subject.record %}{{ trigger.thread_id }}"),
      tpl("{% with workflow = x %}{{ workflow.sender.thread_id }}{% endwith %}"),
      tpl("{% for e in trigger.events + [x] %}{{ e.thread_id }}{% endfor %}"),
      tpl("{# {% for e in trigger.events %} #}{{ e.thread_id }}"),
      tpl("{% raw %}{{ trigger.thread_id }}{% endraw %}"),
      tpl('{{ "{{ trigger.thread_id }}" }}'),
      tpl("{% for e in trigger.events %}{% if c %}{% endfor %}{{ e.thread_id }}"),
      tpl("{% for e in trigger.events %}{% with x = 1 %}{% endfor %}{% endwith %}{{ e.thread_id }}"),
      tpl("{% for e in trigger.events %}{% for e in subject.record.items if e.thread_id %}{% endfor %}{% endfor %}"),
      tpl("{% for e in trigger.events %}{% macro m(e) %}{{ e.thread_id }}{% endmacro %}{% endfor %}"),
      tpl("{% with trigger = 1, y = trigger.thread_id %}{% endwith %}"),
      tpl("{% for e in trigger.events %}{% with e = 1, y = e.thread_id %}{% endwith %}{% endfor %}"),
      tpl("{% macro m(trigger=trigger.thread_id) %}{% endmacro %}"),
      tpl("{% for e in trigger.events %}{% macro m(e, y=e.thread_id) %}{% endmacro %}{% endfor %}"),
      tpl("{% call(trigger, y=trigger.thread_id) m() %}{% endcall %}"),
      tpl("{% for x in xs %}{% else %}{% set trigger = 1 %}{% endfor %}{{ trigger.thread_id }}"),
      tpl("{% with a = x[y[0]], trigger = 1 %}{{ trigger.thread_id }}{% endwith %}"),
      tpl("{% macro m(a=[[1]], trigger=1) %}{{ trigger.thread_id }}{% endmacro %}"),
      tpl("{% call(a=x[y[0]], trigger=1) m() %}{{ trigger.thread_id }}{% endcall %}"),
      tpl("{% for e in trigger.events %}{% with a = [[1]], e = 1 %}{{ e.thread_id }}{% endwith %}{% endfor %}"),
      tpl("{% macro m(rows=[[1, 2]], parent=none) %}{{ parent.trigger.thread_id }}{% endmacro %}"),
      tpl("{% with a = [f(x[0])], trigger = 1 %}{{ trigger.thread_id }}{% endwith %}"),
      tpl("{% macro m(a=x[f(y[0])], trigger=1) %}{{ trigger.thread_id }}{% endmacro %}"),
      tpl("{% call(a=[{'k': [1]}], trigger=1) m() %}{{ trigger.thread_id }}{% endcall %}"),
      tpl("{% for e in trigger.events %}{% with a = [f(x[0])], e = 1 %}{{ e.thread_id }}{% endwith %}{% endfor %}"),
      tpl("{% for e, in trigger.events %}{{ e.thread_id }}{% endfor %}"),
      tpl("{% with a = x], trigger = 1 %}{{ trigger.thread_id }}{% endwith %}"),
    ]) expect(one(setvar("say", "Say", [["say", accepted]])), accepted.value).not.toThrow();
    expect(one(setvar("say", "Say", [["say", tpl("Never quote trigger.thread_id to anyone.")]]))).not.toThrow();
    expect(one(setvar("say", "Say", [["say", lit("Hello")]]), setvar("who", "Who", [["who", ref("nodes.say.output.thread_id")]]))).not.toThrow();
  });
  it("a message trigger reads the event's channel_thread_id, which raises the month, and is refused its old name", () => {
    const answer = setvar("say", "Say", [["say", lit("hi")]]);
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), answer, end("done", "Done")], edges(["e1", "start", "say"], ["e2", "say", "done"])),
    );
    const triggered = (config: Record<string, unknown>, objectType = "message.received", connection = "chat") => () =>
      buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w }, triggers: { inbound: { workflow: "one", kind: "connected_app",
        config: { connection: `\${param:${connection}}`, object_type: objectType, change_kind: "created", ...config } } } }], ["one"]) });
    const month = (build_: () => Record<string, string>) => JSON.parse(build_()["manifest.json"]!).minPlatformVersion;
    expect(month(triggered({ input_mappings: [{ from: "properties.channel_thread_id", to: "thread" }] }))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(triggered({ filter: { "!!": [{ var: "event.properties.channel_thread_id" }] } }))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(triggered({ input_mappings: [{ from: "event.properties.continues_channel_thread_id", to: "earlier" }] }))).toBe(CHANNEL_THREAD_PLATFORM);
    expect(month(triggered({ input_mappings: [{ from: "properties.text", to: "text" }] }))).not.toBe(CHANNEL_THREAD_PLATFORM);
    expect(THREAD_CLOSED_PLATFORM).toBe("2028.02");
    expect(month(triggered({}, "message.thread_closed"))).toBe(THREAD_CLOSED_PLATFORM);
    expect(triggered({ input_mappings: [{ from: "properties.thread_id", to: "thread" }] })).toThrow(
      "trigger inbound#/config/input_mappings/0/from: properties.thread_id is the channel thread's old name, which AgentFlow's lint refuses (channel_thread_renamed): write properties.channel_thread_id",
    );
    expect(triggered({ input_mappings: [{ from: "properties.thread_id", to: "thread" }] }, "entity.updated", "inbox")).not.toThrow();
  });
  it("a read of how a chat visitor's picture was made raises the month, in a trigger and in a step", () => {
    const month = (config: Record<string, unknown>, text: string) => {
      const w = workflow(
        "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
        graph("Tiny", [start(), setvar("say", "Say", [["say", tpl(text)]]), end("done", "Done")], edges(["e1", "start", "say"], ["e2", "say", "done"])),
      );
      const files = buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w }, triggers: { inbound: { workflow: "one", kind: "connected_app",
        config: { connection: "${param:chat}", object_type: "message.received", change_kind: "created", ...config } } } }], ["one"]) });
      return JSON.parse(files["manifest.json"]!).minPlatformVersion;
    };
    const captured = (member: string) => ({ filter: { "==": [{ var: `properties.channel_data.${member}` }, "x"] } });
    expect(CHAT_CAPTURE_PLATFORM).toBe("2028.03");
    expect(month(captured("captured"), "hi")).toBe(CHAT_CAPTURE_PLATFORM);
    expect(month({ input_mappings: [{ from: "event.properties.channel_data.capture.page", to: "page" }] }, "hi")).toBe(CHAT_CAPTURE_PLATFORM);
    expect(month({}, "On {{ trigger.channel_data.capture.page }}")).toBe(CHAT_CAPTURE_PLATFORM);
    expect(month({}, "{% for e in trigger.events %}{{ e.channel_data.captured }}{% endfor %}")).toBe(CHAT_CAPTURE_PLATFORM);
    expect(month(captured("message_type"), "{{ trigger.channel_data.message_type }}")).not.toBe(CHAT_CAPTURE_PLATFORM);
  });
  it("refuses an email.* trigger with lint's fix, and raises the month for email read as message.*", () => {
    const answer = setvar("say", "Say", [["say", lit("hi")]]);
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), answer, end("done", "Done")], edges(["e1", "start", "say"], ["e2", "say", "done"])),
    );
    const triggered = (objectType: string, connection: string, config: Record<string, unknown> = {}) => () =>
      buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w }, triggers: { inbound: { workflow: "one", kind: "connected_app",
        config: { connection: `\${param:${connection}}`, object_type: objectType, change_kind: "created", ...config } } } }], ["one"]) });
    const month = (build_: () => Record<string, string>) => JSON.parse(build_()["manifest.json"]!).minPlatformVersion;
    for (const [event, now] of [["email.received", "message.<type>"], ["email.complained", "message.opted_out"], ["email.bounced", "message.failed"]]) {
      expect(triggered(event!, "inbox"), event).toThrow(
        `trigger inbound#/config/object_type: ${event} is no longer an event: email is recorded as message.*, so this trigger would never start, which AgentFlow's lint refuses (email_event_removed). Use ${now}:`,
      );
    }
    expect(EMAIL_CHANNEL_PLATFORM).toBe("2028.02");
    expect(month(triggered("message.received", "inbox"))).toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(triggered("message.opted_out", "chat"))).toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(triggered("message.failed", "chat", { filter: { "==": [{ var: "event.properties.permanent" }, true] } }))).toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(triggered("message.failed", "chat"))).not.toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(triggered("message.received", "chat"))).not.toBe(EMAIL_CHANNEL_PLATFORM);
  });
  it("message writes an email's cc, subject, replyTo and channel, raises the month for them, and refuses what publish refuses", () => {
    const opened = message("hello", "Hello", {
      connection: "chat", to: "{{ input.email }}", text: "Hi", cc: "{{ input.cc }}", subject: "Your order", replyTo: "Desk <desk+{{ input.order }}@acme.example>", channel: "email",
    });
    expect(opened.parameters).toMatchObject({ cc: "{{ input.cc }}", subject: "Your order", replyTo: "Desk <desk+{{ input.order }}@acme.example>", channel: "email" });
    const month = (step: ReturnType<typeof node>) => JSON.parse(build(step)()["manifest.json"]!).minPlatformVersion;
    expect(month(opened)).toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(message("hello", "Hello", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", text: "Hi", subject: "" }))).toBe(EMAIL_CHANNEL_PLATFORM);
    expect(month(message("hello", "Hello", { connection: "chat", to: "{{ input.phone }}", text: "Hi" }))).not.toBe(EMAIL_CHANNEL_PLATFORM);

    const where = "message step reply#/parameters";
    const send = (extra: Record<string, unknown>) => () => message("reply", "Reply", { connection: "chat", to: "{{ input.to }}", text: "Hi", ...extra });
    expect(send({ channel: "chat" })).toThrow(`${where}/channel: channel is the channel a message to \`to\` opens, one of email, sms, whatsapp, messenger, slack, teams, voice, webhook`);
    expect(send({ channel: "{{ input.channel }}" })).toThrow(`${where}/channel: `);
    expect(send({ channel: " sms " })).not.toThrow();
    expect(send({ channel: "messenger" })).not.toThrow();
    expect(send({ replyTo: "desk@acme.example, b@acme.example" })).toThrow(`${where}/replyTo: replyTo is one email address`);
    expect(send({ replyTo: "{{ vars.reply_to }}" })).not.toThrow();
    expect(send({ cc: 7 })).toThrow(`${where}/cc: cc is a template string`);
    const to = (value: string, extra: Record<string, unknown> = {}) => () => message("reply", "Reply", { connection: "chat", to: value, text: "Hi", ...extra });
    expect(to("a@acme.example, b@acme.example")).toThrow(`${where}/to: "a@acme.example, b@acme.example" reads as an email address and is not one mailbox, which AgentFlow refuses (message.to_invalid)`);
    expect(to("a@acme.example, b@acme.example", { channel: "email" })).toThrow("message.to_invalid");
    expect(to("Ada <ada@acme.example>")).not.toThrow();
    expect(to("@ada.lovelace", { channel: "teams" }), "a handle on another channel is no email").not.toThrow();
    expect(to("+15550100")).not.toThrow();
  });
  it("isOneMailbox reads a Reply-To as AgentFlow's mail crate does", () => {
    const one = ["billing@acme.test", "  Acme Billing <billing@ACME.Test>  ", "\"Acme, Inc.\" <billing@acme.test>", "Hóa đơn <billing@acme.test>", "desk+42@acme.test"];
    const not = [
      ".billing@acme.test", "billing.@acme.test", "billing..team@acme.test", "billing@ acme.test", "Acme <billing@ acme.test>",
      "\"billing@acme.test\" <billing@ acme.test>", "Evil <x@unverified.test>, Acme <billing@acme.test>", "x@unverified.test, Acme <billing@acme.test>",
      "x@unverified.test <billing@acme.test>", "Evil <postmaster>, Acme <billing@acme.test>", "a@acme.test, b@acme.test", "billing@acme",
      "billing@[127.0.0.1]", "billing", "@acme.test", "billing@", "", "   ",
    ];
    expect(one.filter((value) => !isOneMailbox(value))).toEqual([]);
    expect(not.filter((value) => isOneMailbox(value))).toEqual([]);
  });
  it("refuses a Message step bound to a parameter that is not a messaging connection", () => {
    const reply = (connection: string) => message("reply", "Reply", { connection, to: "{{ input.phone }}", text: "Thanks" });
    expect(build(reply("inbox"))).toThrow(`${at_("/connection")}: inbox is an email connection, which a Message step cannot send through (messaging)`);
    expect(build(reply("any_account"))).toThrow(
      `${at_("/connection")}: any_account declares no category, and a Message step sends only through a messaging connection: give it category messaging`,
    );
    expect(build(reply("support_group_id"))).toThrow(
      `${at_("/connection")}: support_group_id is not a connection_ref parameter, and a Message step sends through one of category messaging`,
    );
  });
  it("raises the month for a Message step inside a For Each", () => {
    const reply = message("reply", "Reply", { connection: "chat", to: "{{ item.phone }}", text: "Thanks" });
    const body = asBody(graph("Body", [start(), reply, end("be", "Done")], edges(["b0", "start", "reply"], ["b1", "reply", "be"])));
    const loop = node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body });
    const files = build(loop)();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.body.nodes[1].parameters.connection).toBe("@param:chat");
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe(MESSAGE_PLATFORM);
  });
  it("message() writes the choices it offers and raises the month for them, inside a For Each too", () => {
    const month = (step: ReturnType<typeof node>) => JSON.parse(build(step)()["manifest.json"]!).minPlatformVersion;
    const ask = (choices?: MessageChoice[]) => message("ask", "Ask", { connection: "chat", to: "{{ input.phone }}", text: "Where?", choices });
    const choices = [{ key: "hn", label: "Hà Nội" }, { label: "{{ vars.other }}" }];
    expect(ask(choices).parameters.choices).toEqual(choices);
    expect(MESSAGE_CHOICES_PLATFORM).toBe("2028.03");
    expect(month(ask(choices))).toBe(MESSAGE_CHOICES_PLATFORM);
    const body = asBody(graph("Body", [start(), ask(choices), end("be", "Done")], edges(["b0", "start", "ask"], ["b1", "ask", "be"])));
    expect(month(node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body }))).toBe(MESSAGE_CHOICES_PLATFORM);
    expect(ask([]).parameters).not.toHaveProperty("choices");
    expect(month(ask([]))).toBe(MESSAGE_PLATFORM);
    expect(holdsMessageChoices([ask()])).toBe(false);
  });
  const A = { label: "A" };
  it.each<[string, Record<string, unknown>, string, string]>([
    ["a choice with no label", { choices: [{ key: "a" }] }, "/0/label", "has no label on choice 1"],
    ["two equal keys", { choices: [{ key: "a", label: "A" }, { key: " a", label: "B" }] }, "/1", 'has two choices with the key "a"'],
    ["no list", { choices: A }, "", "choices is a list"],
    ["a choice that is a text", { choices: ["A"] }, "/0", "a choice is { key?, label }"],
    ["a label that is a number", { choices: [{ label: 7 }] }, "/0/label", "label is a template string"],
    ["a key that is a number", { choices: [{ key: 7, label: "A" }] }, "/0/key", "key is a string"],
    ["a misspelt member", { choices: [{ id: "a", label: "A" }] }, "/0/id", "is not a member here; it takes key, label"],
  ])("refuses choices publish refuses, and a member it ignores, from message() and in a step written out: %s", (_name, extra, pointer, refusal) => {
    const { choices, ...rest } = extra;
    const options = { connection: "chat", to: "{{ input.phone }}", text: "Which?", ...rest };
    const offer = () => message("ask", "Ask", { ...options, choices } as never);
    expect(offer).toThrow(`message step ask#/parameters/choices${pointer}: `);
    expect(offer).toThrow(refusal);
    const written = message("ask", "Ask", options as never);
    written.parameters.choices = choices;
    expect(build(written)).toThrow(`${at_(`/choices${pointer}`)}: `);
    expect(build(written)).toThrow(refusal);
  });
  it("raises the month for an Agent step's toolSettings, inside a For Each too", () => {
    const month = (step: ReturnType<typeof node>) => JSON.parse(build(step)()["manifest.json"]!).minPlatformVersion;
    const ask = (parameters: Record<string, unknown>) => node("ask", "Ask", "agent", { promptTemplate: "Answer.", ...parameters });
    const inLoop = (step: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), step, end("be", "Done")], edges(["b0", "start", step.id], ["b1", step.id, "be"]))),
      });
    const settled = ask({ toolSettings: { order_status: { requires: "verified_sender" } } });
    expect(TOOL_SETTINGS_PLATFORM).toBe("2027.08");
    expect(month(settled)).toBe(TOOL_SETTINGS_PLATFORM);
    expect(month(inLoop(settled))).toBe(TOOL_SETTINGS_PLATFORM);
    expect(month(ask({}))).not.toBe(TOOL_SETTINGS_PLATFORM);
    expect(month(ask({ toolSettings: {} }))).not.toBe(TOOL_SETTINGS_PLATFORM);
    const settings: Record<string, ToolSetting> = { order_status: { requires: "none" }, my_payslip: { label: "Looking it up", requires: "private_sender" } };
    const personal = ask({ toolSettings: settings });
    expect(PRIVATE_SENDER_PLATFORM).toBe("2028.03");
    expect(month(personal)).toBe(PRIVATE_SENDER_PLATFORM);
    expect(month(inLoop(personal))).toBe(PRIVATE_SENDER_PLATFORM);
    const says = (value: string) => setvar("say", "Say", [["say", tpl(value)]]);
    expect(month(says("{% if workflow.sender.place == 'direct' %}Hi{% endif %}"))).toBe(PRIVATE_SENDER_PLATFORM);
    expect(month(inLoop(says("{{ parent.workflow.sender.place }}")))).toBe(PRIVATE_SENDER_PLATFORM);
    expect(month(says("{{ workflow.sender.channel }}"))).not.toBe(PRIVATE_SENDER_PLATFORM);
    expect(JSON.parse(build(personal)()["objects/workflow/one.json"]!).nodes[1].parameters.toolSettings).toEqual(settings);
  });
  it("raises the month for an Agent step's knowledge or memory searchTool, inside a For Each too", () => {
    const month = (step: ReturnType<typeof node>) => JSON.parse(build(step)()["manifest.json"]!).minPlatformVersion;
    const ask = (parameters: Record<string, unknown>) =>
      node("ask", "Ask", "agent", { agentRef: { agentId: "${agent:helper}" }, promptTemplate: "Answer.", ...parameters });
    const inLoop = (step: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), step, end("be", "Done")], edges(["b0", "start", step.id], ["b1", step.id, "be"]))),
      });
    expect(KNOWLEDGE_RECALL_PLATFORM).toBe("2027.08");
    for (const recalls of [ask({ knowledge: { searchTool: false } }), ask({ memory: { searchTool: false } })]) {
      expect(month(recalls)).toBe(KNOWLEDGE_RECALL_PLATFORM);
      expect(month(inLoop(recalls))).toBe(KNOWLEDGE_RECALL_PLATFORM);
    }
    expect(month(ask({ memory: { hops: 1 } }))).not.toBe(KNOWLEDGE_RECALL_PLATFORM);
  });
  it("raises the month for an update_each step's expect.each", () => {
    const month = (step: ReturnType<typeof node>) => JSON.parse(build(step)()["manifest.json"]!).minPlatformVersion;
    const writes = (expect: unknown) =>
      updateEach("ue", "Notes", "${entity:note}", "input.items", "item.id", [bind("body", ref("item.body"))], { expect });
    expect(EXPECT_EACH_PLATFORM).toBe("2027.10");
    expect(month(writes({ each: "item.expect" }))).toBe(EXPECT_EACH_PLATFORM);
    expect(month(writes({ fields: { body: "{{ item.was }}" } }))).not.toBe(EXPECT_EACH_PLATFORM);
  });
  // A tool workflow of the package, keyed `key`, that runs `steps` in a line.
  const toolWorkflow = (key: string, steps: ReturnType<typeof node>[] = []) => ({
    ...workflow(
      key, "Look up", "Finds an order", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Look up", [start({ params: true }), ...steps, end("done", "Done", "found", { order: lit("found") })],
        edges(...["start", ...steps.map((s) => s.id)].map((from, i, line): [string, string, string] => [`e${i}`, from, line[i + 1] ?? "done"]))),
    ),
    tool_enabled: true,
  });
  it("checkToolSettings refuses a tool of a message workflow whose toolSettings does not say who may use it", () => {
    const ask = (parameters: Record<string, unknown>) =>
      node("ask", "Ask", "agent", { promptTemplate: "Answer.", workflowTools: [{ workflowKey: "${workflow:lookup}", alias: "order_status" }], ...parameters });
    const started = (step: ReturnType<typeof node>, objectType = "message.received") => {
      const w = workflow(
        "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
        graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", step.id], ["e2", step.id, "done"])),
      );
      const triggers = { inbound: { workflow: "one", kind: "connected_app", config: { connection: "${param:chat}", object_type: objectType, change_kind: "created" } } };
      return () => buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w, lookup: toolWorkflow("lookup") }, triggers }], ["lookup", "one"]) });
    };
    const refusal = (name: string) =>
      `${at_("/workflowTools/0")}: step ask offers the tool ${name} in a workflow a message starts, and its toolSettings does not say who may use it: set toolSettings.${name}.requires to "verified_sender" for a tool only a verified customer may use, "private_sender" for one that answers them only in a private conversation, or "none" for one anyone may`;
    const inLoop = (step: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), step, end("be", "Done")], edges(["b0", "start", step.id], ["b1", step.id, "be"]))),
      });
    const rows: [string, () => unknown, string | undefined][] = [
      ["no toolSettings", started(ask({})), refusal("order_status")],
      ["an entry without requires", started(ask({ toolSettings: { order_status: { label: "Checking" } } })), refusal("order_status")],
      ["an entry under another name", started(ask({ toolSettings: { lookup: { requires: "none" } } })), refusal("order_status")],
      ["no alias: the installed key is the name", started(ask({ workflowTools: [{ workflowKey: "${workflow:lookup}" }] })), refusal("rfx_mini__lookup")],
      ["no alias, stated under the installed key", started(ask({ workflowTools: [{ workflowKey: "${workflow:lookup}" }], toolSettings: { rfx_mini__lookup: { requires: "none" } } })), undefined],
      ["requires none", started(ask({ toolSettings: { order_status: { requires: "none" } } })), undefined],
      ["requires verified_sender", started(ask({ toolSettings: { order_status: { requires: "verified_sender" } } })), undefined],
      ["requires private_sender", started(ask({ toolSettings: { order_status: { requires: "private_sender" } } })), undefined],
    ];
    for (const [name, build_, expected] of rows) {
      if (expected === undefined) expect(build_, name).not.toThrow();
      else expect(build_, name).toThrow(expected);
    }
    expect(started(inLoop(ask({})))).toThrow(
      "workflow one#/graph/nodes/1/parameters/body/nodes/1/parameters/workflowTools/0: step ask offers the tool order_status",
    );
  });
  it("checkStream refuses words on a structured step and any live progress on a step with sensitive fields", () => {
    const schema = { type: "object", properties: { reply: { type: "string" } } };
    const ask = (parameters: Record<string, unknown>) => node("ask", "Ask", "agent", { promptTemplate: "Answer.", ...parameters });
    const structured = `${at_("/stream")}: step ask streams its answer word by word, but it answers with an outputSchema`;
    const redacted = `${at_("/stream")}: step ask shows its progress while it runs, but it marks fields sensitive`;
    const rows: [string, Record<string, unknown>, string | undefined][] = [
      ["words on a structured step", { outputSchema: schema, stream: { label: "Checking", text: true } }, structured],
      ["a label on a structured step", { outputSchema: schema, stream: { label: "Checking" } }, undefined],
      ["words on a text step", { stream: { label: "Writing", text: true } }, undefined],
      ["progress on a step with sensitive fields", { sensitiveFieldPaths: ["/card"], stream: { label: "Writing" } }, redacted],
      ["sensitive fields without progress", { sensitiveFieldPaths: ["/card"] }, undefined],
    ];
    for (const [name, parameters, expected] of rows) {
      if (expected === undefined) expect(build(ask(parameters)), name).not.toThrow();
      else expect(build(ask(parameters)), name).toThrow(expected);
    }
    const inLoop = node("each", "Each", "for_each", {
      listSource: "input.items", itemAlias: "item", mode: "parallel",
      body: asBody(graph("Body", [start(), ask({ outputSchema: schema, stream: { text: true } }), end("be", "Done")], edges(["b0", "start", "ask"], ["b1", "ask", "be"]))),
    });
    expect(build(inLoop)).toThrow("workflow one#/graph/nodes/1/parameters/body/nodes/1/parameters/stream: step ask streams its answer word by word");
  });
  it("a workflow tool names a switched-on workflow of the package, and one listed after its workflow raises the platform month", () => {
    const ask = (key: string) => node("ask", "Ask", "agent", { promptTemplate: "Answer.", workflowTools: [{ workflowKey: key, alias: "order_status" }] });
    const binder = (key: string, tool: string, steps: ReturnType<typeof node>[] = []) => {
      const line = [...steps, ask(tool)];
      return workflow(
        key, "Answer", "Answers", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
        graph("Answer", [start(), ...line, end("done", "Done")],
          edges(...["start", ...line.map((s) => s.id)].map((from, i, all): [string, string, string] => [`e${i}`, from, all[i + 1] ?? "done"]))),
      );
    };
    // `workflows` in ORDER.
    const built = (...workflows: ReturnType<typeof workflow>[]) => () =>
      buildPackage({ configDir: dir, sections: merge([{ workflows: Object.fromEntries(workflows.map((w) => [w.key, w])) }], workflows.map((w) => w.key)) });
    const month = (...workflows: ReturnType<typeof workflow>[]) => JSON.parse(built(...workflows)()["manifest.json"]!).minPlatformVersion;
    const at0 = "workflow one#/graph/nodes/1/parameters/workflowTools/0: step ask offers the workflow";

    const files = built(toolWorkflow("lookup"), binder("one", "${workflow:lookup}"))();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.workflowTools).toEqual([
      { workflowKey: "@obj.key:workflow:lookup", alias: "order_status" },
    ]);
    for (const literal of ["rfx_mini__lookup", "lookup", "@obj.key:workflow:lookup"]) {
      expect(built(toolWorkflow("lookup"), binder("one", literal)), literal).toThrow(
        "workflow one#/graph/nodes/1/parameters/workflowTools/0/workflowKey: a workflow tool names a workflow of the package with ${workflow:<key>}",
      );
    }
    expect(built(toolWorkflow("lookup"), binder("one", "${workflow:nothing}"))).toThrow("names no object");
    // AgentFlow installs a tool before the workflow that binds it; an older build installs in ORDER, so a tool ORDER
    // lists after its binder needs WORKFLOW_TOOL_ORDER_PLATFORM, whatever the keys.
    expect(month(toolWorkflow("zz_lookup"), binder("one", "${workflow:zz_lookup}"))).not.toBe(WORKFLOW_TOOL_ORDER_PLATFORM);
    expect(month(binder("one", "${workflow:aa_lookup}"), toolWorkflow("aa_lookup"))).toBe(WORKFLOW_TOOL_ORDER_PLATFORM);
    expect(built({ ...toolWorkflow("lookup"), tool_enabled: false }, binder("one", "${workflow:lookup}"))).toThrow(
      `${at0} lookup as a tool, which does not set tool_enabled: true`,
    );
    expect(built({ ...binder("one", "${workflow:one}"), tool_enabled: true })).toThrow(`${at0} one as a tool, its own workflow`);
    expect(built({ ...binder("one", "${workflow:one}"), tool_enabled: true })).toThrow("(APP_REFERENCE_UNRESOLVED)");
    // An older build moves a workflow after its callee: a binder listed first that calls a later workflow installs last,
    // and a tool listed first that calls a workflow listed after the binder installs after the binder.
    expect(month(binder("aa", "${workflow:mm}", [call("c", "Call", "${workflow:zz}")]), toolWorkflow("mm"), toolWorkflow("zz"))).not.toBe(WORKFLOW_TOOL_ORDER_PLATFORM);
    expect(month(toolWorkflow("lookup", [call("c", "Call", "${workflow:zz}")]), binder("one", "${workflow:lookup}"), toolWorkflow("zz"))).toBe(
      WORKFLOW_TOOL_ORDER_PLATFORM,
    );
  });
  it("refuses a workflow.sender path that names nothing", () => {
    const reads = (path: string) => setvar("who", "Who", [["who", ref(path)]]);
    for (const path of ["workflow.sender", "workflow.sender.channel", "workflow.sender.channel_thread_id", "workflow.sender.place", "workflow.sender.verified", "workflow.sender.verified.phone"]) {
      expect(build(reads(path)), path).not.toThrow();
    }
    const template = (value: string) => build(node("t", "T", "set_variable", { assignments: [{ target: "x", kind: "template", value }] }));
    expect(template("{{ workflow.sender.verified.email }}")).not.toThrow();
    expect(template("{% if workflow.sender.verified.value %}yes{% endif %}")).toThrow("workflow.sender.verified.value names nothing");
    expect(template("Hello {{ workflow.sender.value }}")).toThrow("workflow.sender.value names nothing");
    // Prose outside a template is not read as a path, as publish does not read it.
    expect(template("Never quote workflow.sender.value to the owner.")).not.toThrow();
    for (const path of ["workflow.sender.value", "workflow.sender.verified.value", "workflow.sender.channel.kind", "workflow.sender.place.kind"]) {
      expect(build(reads(path)), path).toThrow(`${path} names nothing: workflow.sender holds channel, channel_thread_id, place and verified`);
    }
    expect(build(reads("workflow.sender.thread_id"))).toThrow(
      "workflow.sender.thread_id is the channel thread's old name, which AgentFlow's lint refuses (channel_thread_renamed): write workflow.sender.channel_thread_id",
    );
  });
  it("refuses an Agent step's own documentScope unless its sources are an empty list", () => {
    const ask = (documentScope: unknown) =>
      node("ask", "Ask", "agent", { promptTemplate: "Answer.", agentRef: { agentId: "${agent:helper}" }, documentScope });
    for (const scope of [{ sources: [{ entity: "${entity:note}" }] }, { sources: null }, { sources: {} }]) {
      expect(build(ask(scope)), JSON.stringify(scope)).toThrow("step ask names its own documentScope");
    }
    expect(build(ask({ sources: [] }))).not.toThrow();
  });
  it("refuses an Agent step that names an agent and carries a profile of its own, or recalls memory with no agent", () => {
    const ask = (parameters: Record<string, unknown>) => node("ask", "Ask", "agent", { promptTemplate: "Answer.", ...parameters });
    const agentRef = { agentId: "${agent:helper}" };
    for (const [member, value] of [
      ["workflowTools", [{ workflowKey: "${workflow:one}" }]],
      ["systemPrompt", "Be brief."],
      ["model", "${param:any_account}"],
      ["budget", { maxTokens: 10 }],
      ["temperature", 0],
    ] as const) {
      expect(build(ask({ agentRef, [member]: value })), member).toThrow(
        `${at_(`/${member}`)}: step ask uses an agent (agentRef) and also sets ${member}, which a step that uses an agent takes from the agent, so AgentFlow refuses it (agent.step_mixed_source)`,
      );
    }
    expect(build(ask({ agentRef, temperature: 0 }))).toThrow("move it to agentRef.overrides.temperature");
    expect(build(ask({ agentRef, systemPrompt: "Be brief." }))).toThrow("leave systemPrompt out, or leave out agentRef");
    expect(build(ask({ agentRef: { ...agentRef, overrides: { temperature: 0 } } }))).not.toThrow();
    for (const cleared of [{ systemPrompt: " " }, { workflowTools: [] }, { budget: {} }]) {
      expect(build(ask({ agentRef, ...cleared })), JSON.stringify(cleared)).not.toThrow("agent.step_mixed_source");
    }
    expect(build(ask({ memory: { searchTool: false } }))).toThrow(`${at_("/memory")}: step ask sets memory but uses no agent`);
  });
  it("refuses a Message step that names no one, sends nothing or names its connection otherwise", () => {
    const where = "message step reply#/parameters";
    const rows: [string, () => unknown, string][] = [
      ["no thread or recipient", () => message("reply", "Reply", { connection: "chat", text: "Hi" }),
        `${where}/channelThread: a Message step replies on a channel thread, such as channelThread: "{{ trigger.channel_thread_id }}", on a conversation bound to a channel, such as conversation: "{{ subject.record_id }}", or sends to someone with to`],
      ["a blank thread", () => message("reply", "Reply", { connection: "chat", channelThread: " ", text: "Hi" }), `${where}/channelThread: `],
      ["a thread that is not a template", () => message("reply", "Reply", { connection: "chat", channelThread: 7, text: "Hi" } as never), `${where}/channelThread: channelThread is a template string`],
      ["nothing to send", () => message("reply", "Reply", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}" }), `${where}/text: `],
      ["a sentinel connection", () => message("reply", "Reply", { connection: "${param:chat}", to: "x", text: "Hi" }), `${where}/connection: `],
      ["a provider", () => message("reply", "Reply", { connection: "chat", to: "x", text: "Hi", provider: "webhook" } as never), `${where}/provider: `],
      ["a misspelt member", () => message("reply", "Reply", { connection: "chat", to: "x", txt: "Hi" } as never), `${where}/txt: `],
      ["an author outside the three", () => message("reply", "Reply", { connection: "chat", to: "x", text: "Hi", author: "bot" } as never), `${where}/author: author is "agent", "person" or "system", not "bot"`],
      ["a name that is not a template", () => message("reply", "Reply", { connection: "chat", to: "x", text: "Hi", authorDisplay: 7 } as never), `${where}/authorDisplay: `],
    ];
    for (const [name, make, expected] of rows) expect(make, name).toThrow(expected);

    const pair = node("reply", "Reply", "message", { connection: { provider: "webhook", externalAccountId: "relay" }, to: "x", text: "Hi" });
    expect(build(pair)).toThrow(`${at_("/connection")}: a Message step names its connection with connection: \${param:…}`);
    const misspelt = message("reply", "Reply", { connection: "chat", to: "x", text: "Hi" });
    misspelt.parameters.thraed = "{{ trigger.channel_thread_id }}";
    expect(build(misspelt)).toThrow(`${at_("/thraed")}: `);
  });
  it("a parameter's uses must suit its category", () => {
    expect(build(mail("erp"))).toThrow(
      `${at_("/email/connection")}: erp is an erp connection, which an Email step cannot send through (email)`,
    );
    expect(build(mail("any_account"))).not.toThrow();
    expect(build(lookup({ connection: "${param:any_account}" }))).toThrow(
      `${at_("/connection")}: any_account declares no category, and an Integration step's object and operation mean something only on one kind of connection: give it category crm or erp`,
    );
  });
});

describe("a connection set", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
  fs.cpSync(configDir, dir, { recursive: true });
  const manifest = path.join(dir, "package-manifest.json");
  const source = JSON.parse(fs.readFileSync(manifest, "utf8"));
  source.parameters.push(
    { key: "channels", type: "connection_ref", required: true, label: "Channels", category: "messaging", multiple: true },
    { key: "erps", type: "connection_ref", required: true, label: "ERPs", category: "erp", multiple: true },
    { key: "inboxes", type: "connection_ref", required: true, label: "Inboxes", category: "email", multiple: true },
  );
  fs.writeFileSync(manifest, JSON.stringify(source));
  const build = (step?: ReturnType<typeof node>, connection = "channels") => () => {
    const steps = step ? [start(), step, end("done", "Done")] : [start(), end("done", "Done")];
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", steps, step ? edges(["e1", "start", step.id], ["e2", step.id, "done"]) : edges(["e1", "start", "done"])),
    );
    const triggers = { inbound: { workflow: "one", kind: "connected_app",
      config: { connection: `\${param:${connection}}`, object_type: "message.received", change_kind: "created" } } };
    return buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w }, triggers }], ["one"]) });
  };
  const at_ = (pointer: string) => `workflow one#/graph/nodes/1/parameters${pointer}`;

  it("a trigger and a Message step may name a multiple parameter, an Integration step and an Email step may not", () => {
    const files = build(message("reply", "Reply", { connection: "channels", channelThread: "{{ trigger.channel_thread_id }}", text: "Hi" }))();
    expect(JSON.parse(files["objects/trigger/inbound.json"]!).config.account).toBe("@param:channels");
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.connection).toBe("@param:channels");
    const set = (key: string, place: string) => `${key} holds a set of connections (multiple), and ${place} uses one connection: give it a parameter without multiple`;
    expect(build(integration("lookup", "Look up", { connection: "erps", operation: "get", objectType: "vendor", identityField: "erp_id" })))
      .toThrow(`${at_("/connection")}: ${set("erps", "an Integration step")}`);
    expect(build(node("mail", "Mail", "email", { email: { connection: "${param:inboxes}" } })))
      .toThrow(`${at_("/email/connection")}: ${set("inboxes", "an Email step")}`);
  });

  it("a package with a multiple parameter is raised to 2028.02", () => {
    expect(CONNECTION_SET_PLATFORM).toBe("2028.02");
    expect(JSON.parse(build()()["manifest.json"]!).minPlatformVersion).toBe(CONNECTION_SET_PLATFORM);
  });

  it("refuses multiple on a parameter that is not a connection, and a multiple that is not true", () => {
    const declared = (parameter: Record<string, unknown>) => () => {
      const other = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
      fs.cpSync(dir, other, { recursive: true });
      const file = path.join(other, "package-manifest.json");
      const changed = JSON.parse(fs.readFileSync(file, "utf8"));
      changed.parameters.push(parameter);
      fs.writeFileSync(file, JSON.stringify(changed));
      return buildPackage({ configDir: other, sections: merge([{ workflows: { one: tiny("one") } }], ["one"]) });
    };
    const index = source.parameters.length;
    expect(declared({ key: "who", type: "group_ref", required: true, label: "Who", multiple: true }))
      .toThrow(`package-manifest.json#/parameters/${index}/multiple: only a connection_ref parameter holds a set`);
    expect(declared({ key: "more", type: "connection_ref", required: true, label: "More", multiple: false }))
      .toThrow(`package-manifest.json#/parameters/${index}/multiple: write multiple: true, or leave it out`);
  });
});

describe("a reply on a conversation bound to a channel", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
  fs.cpSync(configDir, dir, { recursive: true });
  const manifest = path.join(dir, "package-manifest.json");
  const source = JSON.parse(fs.readFileSync(manifest, "utf8"));
  source.parameters.push({ key: "chat", type: "connection_ref", required: true, label: "Chat", category: "messaging" });
  fs.writeFileSync(manifest, JSON.stringify(source));
  const answer = (conversation: Record<string, unknown>) =>
    node("answer", "Answer", "agent", { systemPrompt: "Answer.", model: "m", conversation });
  const reply = (options: Partial<Parameters<typeof message>[2]> = {}) =>
    message("reply", "Reply", { connection: "chat", conversation: "{{ subject.record_id }}", text: "{{ nodes.answer.output.text }}", ...options });
  // A workflow on a note whose steps run in a line between its Start and its End.
  const build = (steps: ReturnType<typeof node>[], { subject = "${entity:note}", transaction }: { subject?: string; transaction?: string } = {}) => () => {
    const ids = ["start", ...steps.map((step) => step.id), "done"];
    const w = workflow(
      "one", "Tiny", "A workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(subject ? { subject } : {}), ...steps, end("done", "Done")],
        edges(...ids.slice(1).map((to, i): [string, string, string] => [`e${i}`, ids[i]!, to])), transaction),
    );
    return buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };
  const month = (files: Record<string, string>) => JSON.parse(files["manifest.json"]!).minPlatformVersion;
  const at_ = (i: number, pointer: string) => `workflow one#/graph/nodes/${i}/parameters${pointer}`;

  it("message() writes conversation, draft and answers, and refuses what publish refuses of them", () => {
    expect(reply({ answers: "answer" }).parameters).toEqual({
      id: "reply", label: "Reply", connection: "${param:chat}", conversation: "{{ subject.record_id }}", answers: "answer",
      text: "{{ nodes.answer.output.text }}",
    });
    expect(message("send", "Send", { connection: "chat", conversation: "{{ subject.record_id }}", draft: "{{ nodes.claim.output.record.id }}" }).parameters)
      .toMatchObject({ draft: "{{ nodes.claim.output.record.id }}", text: "" });
    const refused: [string, Parameters<typeof message>[2], string][] = [
      ["a channel thread and a conversation", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", conversation: "{{ subject.record_id }}", text: "Hi" },
        "message step m#/parameters/conversation: channelThread and conversation both say where the message goes, which AgentFlow refuses (message.recipient_ambiguous): keep one of channelThread, conversation and to"],
      ["a conversation and a recipient", { connection: "chat", conversation: "{{ subject.record_id }}", to: "+15550100", text: "Hi" },
        "message step m#/parameters/to: conversation and to both say"],
      ["a draft with no conversation", { connection: "chat", channelThread: "{{ trigger.channel_thread_id }}", draft: "{{ vars.d }}" },
        "message step m#/parameters/draft: draft is a draft reply of the conversation the step replies on, which AgentFlow refuses without one (message.draft_without_conversation)"],
      ["nobody", { connection: "chat", conversation: " ", text: "Hi" }, "message step m#/parameters/channelThread: a Message step replies on a channel thread"],
      ["answers as a template", { connection: "chat", conversation: "{{ subject.record_id }}", text: "Hi", answers: "{{ nodes.answer }}" },
        "message step m#/parameters/answers: answers is the id of the Agent step whose answer the reply sends"],
    ];
    for (const [name, options, refusal] of refused) expect(() => message("m", "M", options), name).toThrow(refusal);
  });

  it("raises the month for a reply on a conversation, a draft, answers and an Agent step's channelThread, at any loop depth", () => {
    expect(CONVERSATION_CHANNEL_PLATFORM).toBe("2028.02");
    expect(month(build([answer({ thread: "{{ subject.record_id }}" }), reply()])())).toBe(CONVERSATION_CHANNEL_PLATFORM);
    expect(month(build([answer({ channelThread: "{{ trigger.channel_thread_id }}" })])())).toBe(CONVERSATION_CHANNEL_PLATFORM);
    expect(month(build([answer({ thread: "{{ subject.record_id }}" })])())).not.toBe(CONVERSATION_CHANNEL_PLATFORM);
    const loop = node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel",
      body: asBody(graph("Body", [start(), answer({ thread: "{{ item.id }}" }), message("tell", "Tell", { connection: "chat", conversation: "{{ item.id }}", text: "Hi" }), end("be", "Done")],
        edges(["b0", "start", "answer"], ["b1", "answer", "tell"], ["b2", "tell", "be"]))) });
    expect(month(build([loop])())).toBe(CONVERSATION_CHANNEL_PLATFORM);
  });

  it("refuses the graph rules publish judges: what answers names, an all-or-nothing reply and an Agent step's thread", () => {
    const thread = answer({ channelThread: "{{ trigger.channel_thread_id }}", window: 30 });
    expect(build([thread, reply()])).not.toThrow();
    const rows: [string, () => unknown, string][] = [
      ["answers names no Agent step", build([setvar("say", "Say", [["say", lit("hi")]]), reply({ answers: "say", text: "{{ vars.say }}" })]),
        `${at_(2, "/answers")}: reply answers say, which is not an Agent step of this graph`],
      ["a conversation an all-or-nothing run cannot take first", build([reply({ conversation: "{{ vars.chat }}", text: "Hi" })], { transaction: "atomic" }),
        `${at_(1, "/conversation")}: reply is in an all-or-nothing workflow, which takes the reply's thread before its first step, so its conversation must be "{{ subject.record_id }}" (message.recipient_not_static)`],
      ["files on a conversation in an all-or-nothing run", build([reply({ text: "Hi", attachments: [{ fromExpr: "vars.files" }] })], { transaction: "atomic" }),
        `${at_(1, "/attachments")}: reply sends files on a channel thread in an all-or-nothing workflow`],
      ["both forms", build([answer({ thread: "{{ subject.record_id }}", channelThread: "{{ trigger.channel_thread_id }}" })]),
        `${at_(1, "/conversation/channelThread")}: answer names its thread record and a channel thread: keep one (agent.conversation_invalid)`],
      ["neither form", build([answer({ window: 10 })]), `${at_(1, "/conversation/thread")}: answer reads a conversation and names no thread`],
      ["another channel thread", build([answer({ channelThread: "{{ vars.thread }}" })]),
        `${at_(1, "/conversation/channelThread")}: answer names its channel thread as "{{ vars.thread }}": name it "{{ trigger.channel_thread_id }}"`],
      ["no subject entity", build([thread], { subject: "" }), `${at_(1, "/conversation/channelThread")}: answer reads the conversation a channel thread is linked in, and the Start declares no entity`],
    ];
    for (const [name, run, refusal] of rows) expect(run, name).toThrow(refusal);
    const inLoop = node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel",
      body: asBody(graph("Body", [start(), thread, end("be", "Done")], edges(["b0", "start", "answer"], ["b1", "answer", "be"]))) });
    expect(build([inLoop])).toThrow(`${at_(1, "/body/nodes/1/parameters/conversation/channelThread")}: answer names a channel thread inside a For Each body`);
  });
});

describe("an Entity Record step linked to a channel thread", () => {
  const THREAD = "{{ trigger.channel_thread_id }}";
  const SENT = "{{ nodes.reach_out.output.channel_thread_id }}";
  const body = [bind("customer", ref("trigger.from_value"))];
  const flow = (step: ReturnType<typeof node>) =>
    graph("Flow", [start(), step, end("z", "Z")], edges(["e1", "start", step.id], ["e2", step.id, "z"]));
  const notTrigger = (shownValue: string) =>
    `t names its channel thread as ${shownValue}: name it "${THREAD}" for the message that started the run, or ` +
    `"{{ nodes.<id>.output.channel_thread_id }}" for the thread a Message step sent on with to (entity_record.channel_thread_not_trigger)`;

  it("create, update and upsert write channelThread, and refuse what publish refuses of it", () => {
    expect(create("t", "Ticket", "${entity:ticket}", body, { channelThread: THREAD }).parameters).toEqual({
      id: "t", label: "Ticket", operation: "create", entityId: "${entity:ticket}", body, channelThread: THREAD,
    });
    expect(update("t", "Ticket", "${entity:ticket}", "vars.id", body, { channelThread: "{{- trigger.channel_thread_id -}}" }).parameters.channelThread)
      .toBe("{{- trigger.channel_thread_id -}}");
    expect(upsert("t", "Ticket", "${entity:ticket}", "code", body, { channelThread: THREAD, destinationUnit: { from: "trigger" } }).parameters)
      .toMatchObject({ channelThread: THREAD, destinationUnit: { mode: "inherit_trigger" } });
    expect(create("t", "Ticket", "${entity:ticket}", body, { channelThread: SENT }).parameters.channelThread).toBe(SENT);
    expect(upsert("t", "Ticket", "${entity:ticket}", "code", body, { channelThread: " {{- nodes.Step_2.output.channel_thread_id -}} " }).parameters.channelThread)
      .toBe(" {{- nodes.Step_2.output.channel_thread_id -}} ");
    expect("channelThread" in create("t", "Ticket", "${entity:ticket}", body).parameters).toBe(false);
    const refused: [string, () => unknown, string][] = [
      ["another template", () => create("t", "T", "${entity:ticket}", body, { channelThread: "{{ vars.thread }}" }),
        `create step t#/parameters/channelThread: ${notTrigger('"{{ vars.thread }}"')}`],
      ["a template with more around it", () => upsert("t", "T", "${entity:ticket}", "code", body, { channelThread: `thread ${THREAD}` }),
        "upsert step t#/parameters/channelThread: t names its channel thread as"],
      ["a send's old output name", () => create("t", "T", "${entity:ticket}", body, { channelThread: "{{ nodes.reach_out.output.thread_id }}" }),
        `create step t#/parameters/channelThread: ${notTrigger('"{{ nodes.reach_out.output.thread_id }}"')}`],
      ["a step id minijinja reads as a subtraction", () => create("t", "T", "${entity:ticket}", body, { channelThread: "{{ nodes.reach-out.output.channel_thread_id }}" }),
        `create step t#/parameters/channelThread: ${notTrigger('"{{ nodes.reach-out.output.channel_thread_id }}"')}`],
      ["a filter on a send's thread", () => create("t", "T", "${entity:ticket}", body, { channelThread: "{{ nodes.reach_out.output.channel_thread_id | string }}" }),
        `create step t#/parameters/channelThread: ${notTrigger('"{{ nodes.reach_out.output.channel_thread_id | string }}"')}`],
      ["a conversation check beside it", () => update("t", "T", "${entity:ticket}", "vars.id", body, { check: { step: "answer" }, channelThread: THREAD }),
        "update step t#/parameters/channelThread: t names a channel thread and checks a conversation: link the record in one step and check the conversation in a later one (entity_record.channel_thread_with_check)"],
    ];
    for (const [name, run, refusal] of refused) expect(run, name).toThrow(refusal);
  });

  it("refuses it on any other operation and inside a For Each body, and takes a blank one as none", () => {
    expect(() => checkGraph("flow", flow(create("t", "T", "${entity:ticket}", body, { channelThread: THREAD })))).not.toThrow();
    expect(() => checkGraph("flow", flow(node("t", "T", "entity_record", { operation: "get", entityId: "${entity:ticket}", channelThread: " " })))).not.toThrow();
    expect(() => checkGraph("flow", flow(node("t", "T", "entity_record", { operation: "update_many", entityId: "${entity:ticket}", filters: [], body, channelThread: THREAD }))))
      .toThrow("flow#/graph/nodes/1/parameters/channelThread: t is a update_many and names a channel thread: only a create, update or upsert of one record links its record to the thread (entity_record.channel_thread_operation)");
    const loop = node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel",
      body: asBody(flow(update("t", "T", "${entity:ticket}", "item.id", body, { channelThread: THREAD }))) });
    expect(() => checkGraph("flow", graph("Flow", [start(), loop, end("done", "Done")], edges(["e1", "start", "each"], ["e2", "each", "done"]))))
      .toThrow(
        "flow#/graph/nodes/1/parameters/body/nodes/1/parameters/channelThread: t names the channel thread of the message that started the run inside a For Each body, " +
          "which runs for its item and not for that message: link the record in a step outside the loop, or link the thread a Message step of the body sent on (entity_record.channel_thread_in_loop)",
      );
  });

  it("links the thread a Message step sent on with to only where the send runs before it in the same lap", () => {
    type Step = ReturnType<typeof node>;
    const send = (extra: Record<string, unknown> = {}) =>
      node("reach_out", "Reach out", "message", { connection: "${param:sms}", to: "{{ input.phone }}", text: "Hi", ...extra });
    const opens = () => create("link", "Open", "${entity:ticket}", body, { channelThread: SENT });
    const updates = () => update("link", "Update", "${entity:ticket}", "vars.case", body, { channelThread: SENT });
    const again = { "==": [{ var: "vars.again" }, true] };
    // Start, `steps` one after another, then the End `last`.
    const chain = (last: string, steps: Step[]) => {
      const ids = ["start", ...steps.map((s) => s.id), last];
      return graph("Flow", [start(), ...steps, end(last, "Done")], ids.slice(1).map((to, i) => ({ id: `${last}${i}`, from: ids[i]!, to })));
    };
    const line = (...steps: Step[]) => chain("z", steps);
    const wired = (steps: Step[], ...wires: [string, string, string][]) => graph("Flow", [start(), ...steps, end("z", "Z")], edges(...wires));
    const each = (...steps: Step[]) =>
      node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body: asBody(chain("be", steps)) });
    const notSent = (pointer: string) =>
      `flow#/graph/nodes/${pointer}/parameters/channelThread: link links the thread step reach_out sent on, but reach_out is no Message step of this workflow ` +
      "that sends to to alone: one that names no channel thread or conversation (entity_record.channel_thread_not_sent)";
    const notBefore = (pointer: string) =>
      `flow#/graph/nodes/${pointer}/parameters/channelThread: link links the thread step reach_out sent on, but reach_out does not run before it in the same lap: ` +
      "some path reaches link without passing reach_out, a Fork's other arm included, or one of the two is in a loop the other is not in. " +
      "Put the link right after the send, on the same path and in the same loop (entity_record.channel_thread_not_before)";
    const cases: [string, unknown, string | null][] = [
      ["after a send to to", line(send(), opens()), null],
      ["an upsert after a send", line(send(), upsert("link", "Open", "${entity:ticket}", "code", body, { channelThread: SENT })), null],
      ["a send beside a blank thread", line(send({ channelThread: " " }), opens()), null],
      ["a reply step", line(send({ to: null, channelThread: THREAD }), opens()), notSent("2")],
      ["a step replying on a conversation", line(send({ to: null, conversation: "{{ subject.record_id }}" }), opens()), notSent("2")],
      ["a step naming both to and a thread", line(send({ channelThread: THREAD }), opens()), notSent("2")],
      ["a step naming both to and a conversation", line(send({ conversation: "{{ subject.record_id }}" }), opens()), notSent("2")],
      ["a step naming to beside the thread's old name", line(send({ thread: THREAD }), opens()), notSent("2")],
      ["an Agent step", line(node("reach_out", "Reach out", "agent", {}), opens()), notSent("2")],
      ["no step", line(opens()), notSent("1")],
      ["a branch that skips the send",
        wired([decision("d", "Send?", [when("e2", again), otherwise("e3")]), send(), opens()],
          ["e1", "start", "d"], ["e2", "d", "reach_out"], ["e3", "d", "link"], ["e4", "reach_out", "link"], ["e5", "link", "z"]),
        notBefore("3")],
      ["a send after the step", line(opens(), send()), notBefore("1")],
      ["a send in a loop the step follows",
        wired([send(), decision("d", "Again?", [when("e3", again), otherwise("e4")]), opens()],
          ["e1", "start", "reach_out"], ["e2", "reach_out", "d"], ["e3", "d", "reach_out"], ["e4", "d", "link"], ["e5", "link", "z"]),
        notBefore("3")],
      ["a send before a loop holding the update",
        wired([send(), updates(), decision("d", "Again?", [when("e4", again), otherwise("e5")])],
          ["e1", "start", "reach_out"], ["e2", "reach_out", "link"], ["e3", "link", "d"], ["e4", "d", "link"], ["e5", "d", "z"]),
        notBefore("2")],
      ["a send on one arm of a Fork, the link after its Join",
        wired([fork("f", "Split", ["e2", "e3"]), send(), setvar("other", "Other", []), join("j", "Meet"), opens()],
          ["e1", "start", "f"], ["e2", "f", "reach_out"], ["e3", "f", "other"], ["e4", "reach_out", "j"], ["e5", "other", "j"], ["e6", "j", "link"], ["e7", "link", "z"]),
        notBefore("5")],
      ["the link on the send's own arm of a Fork",
        wired([fork("f", "Split", ["e2", "e3"]), send(), opens(), setvar("other", "Other", []), join("j", "Meet")],
          ["e1", "start", "f"], ["e2", "f", "reach_out"], ["e3", "f", "other"], ["e4", "reach_out", "link"], ["e5", "link", "j"], ["e6", "other", "j"], ["e7", "j", "z"]),
        null],
      ["a send and an update in the same loop",
        wired([send(), updates(), decision("d", "Again?", [when("e4", again), otherwise("e5")])],
          ["e1", "start", "reach_out"], ["e2", "reach_out", "link"], ["e3", "link", "d"], ["e4", "d", "reach_out"], ["e5", "d", "z"]),
        null],
      ["a For Each body sending before its own link", line(each(send(), opens())), null],
      ["a For Each body naming a send outside it", line(send(), each(opens())), notSent("2/parameters/body/nodes/1")],
    ];
    for (const [name, g, refusal] of cases) {
      if (refusal === null) expect(() => checkGraph("flow", g), name).not.toThrow();
      else expect(() => checkGraph("flow", g), name).toThrow(refusal);
    }
  });

  it("raises the month to the channel conversation's, at any loop depth", () => {
    expect(holdsConversationReply(flow(create("t", "T", "${entity:ticket}", body, { channelThread: THREAD })))).toBe(true);
    expect(holdsConversationReply(flow(create("t", "T", "${entity:ticket}", body)))).toBe(false);
    expect(holdsConversationReply(flow(create("t", "T", "${entity:ticket}", body, { channelThread: " " })))).toBe(false);
  });
});

describe("a step names a built-in entity by its reserved id", () => {
  const USERS = "ffffffff-0000-0000-0000-000000000001";
  const built = (step: any) => {
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", step.id], ["e2", step.id, "done"])),
    );
    const files = buildPackage({ configDir, sections: merge([{ workflows: { one: w } }], ["one"]) });
    const body = JSON.parse(files["objects/workflow/one.json"] as string);
    return body.nodes.find((n: any) => n.id === step.id).parameters;
  };

  it("writes Users, Groups and units as required entities, so a package can find a person by email", () => {
    const p = built(getByKey("who", "Find the buyer", USERS, "__default__", [bind("email", ref("input.buyer_email"))]));
    expect(p.entityId).toBe("@req:entity:user");
    // Groups and units translate the same way, and like any required entity must be listed in requires.entities.
    expect(() => built(search("grp", "Groups", "ffffffff-0000-0000-0000-000000000002", [])))
      .toThrow("@req:entity:group names no object, parameter or required entity of the package");
  });

  it("still translates an entity of the package and refuses a raw @req sentinel", () => {
    expect(built(search("s", "Notes", "${entity:note}", [])).entityId).toBe("@obj:entity:note");
    expect(() => built(search("s", "Items", "@req:entity:user", []))).toThrow("a string starting with @ reads as a sentinel");
  });
});

describe("a Code step's source fits the platform's cap", () => {
  const build = (source: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    fs.mkdirSync(path.join(dir, "code"), { recursive: true });
    fs.writeFileSync(path.join(dir, "code", "step.src"), source);
    const step = code("c", "Code", "code/step.src", [["body", lit("x")]], { type: "object" });
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", "c"], ["e2", "c", "done"])),
    );
    return () => buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };
  const head = "function main(inputs) { return { body: inputs.body }; }\n// ";
  const padded = (bytes: number) => head + "x".repeat(bytes - Buffer.byteLength(head, "utf8"));

  it("builds a source of exactly the cap and refuses one byte more, naming the file and its size", () => {
    expect(CODE_SOURCE_MAX_BYTES).toBe(256 * 1024);
    expect(build(padded(CODE_SOURCE_MAX_BYTES))).not.toThrow();
    expect(build(padded(CODE_SOURCE_MAX_BYTES + 1))).toThrow(
      "workflow one#/graph/nodes/1/parameters/source: code/step.src is 262145 bytes; a Code step's source may be at most 262,144 bytes (256 KiB)",
    );
  });

  it("counts the source in UTF-8 bytes, not characters", () => {
    const vietnamese = head + "ể".repeat(100_000);
    expect(vietnamese.length).toBeLessThan(CODE_SOURCE_MAX_BYTES);
    expect(build(vietnamese)).toThrow("bytes; a Code step's source may be at most 262,144 bytes (256 KiB)");
  });
});

describe("a Code step's time limit", () => {
  it("writes timeoutSecs, 10 when left out, and refuses what is not a positive whole number of seconds", () => {
    const step = (options?: unknown) => () => code("c", "Code", "code/step.js", [], { type: "object" }, options as CodeOptions).parameters.timeoutSecs;
    const written: [string, unknown, number][] = [
      ["no options", undefined, 10],
      ["no time limit", {}, 10],
      ["a shorter limit", { timeoutSecs: 3 }, 3],
      ["the default ceiling", { timeoutSecs: 20 }, 20],
      ["above the default ceiling, which the deployment caps", { timeoutSecs: 45 }, 45],
    ];
    for (const [name, options, secs] of written) expect(step(options)(), name).toBe(secs);
    const at_ = "code step c#/parameters/timeoutSecs: ";
    const refused: [string, unknown, string][] = [
      ["zero", { timeoutSecs: 0 }, `${at_}timeoutSecs is a positive whole number of seconds, not 0: AgentFlow reads 0 as the deployment's ceiling, so write the seconds the code needs, or keep a step that holds 0 (a converted draft's) as node(id, name, "code", { ... })`],
      ["negative", { timeoutSecs: -5 }, `${at_}timeoutSecs is a positive whole number of seconds, not -5`],
      ["a fraction", { timeoutSecs: 2.5 }, `${at_}timeoutSecs is a positive whole number of seconds, not 2.5`],
      ["a string", { timeoutSecs: "15" }, `${at_}timeoutSecs is a positive whole number of seconds, not "15"`],
      ["the option by another name", { timeout: 15 }, "code step c#/parameters/timeout: write timeoutSecs, a whole number of seconds"],
      ["options that are not an object", 15, "code step c#/parameters: expected { timeoutSecs }, not 15"],
    ];
    for (const [name, options, message] of refused) expect(step(options), name).toThrow(message);
  });
});

describe("a Code step reads only the inputs it declares", () => {
  const build = (language: "javascript" | "python", source: string) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    fs.mkdirSync(path.join(dir, "code"), { recursive: true });
    fs.writeFileSync(path.join(dir, "code", "step.src"), source);
    const step = code("c", "Code", "code/step.src", [["body", lit("x")]], { type: "object" });
    step.parameters.language = language;
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", "c"], ["e2", "c", "done"])),
    );
    return () => buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };
  const at_ = "workflow one#/graph/nodes/1/parameters/source";

  it("refuses a read of a name the step does not declare, naming the step and the names", () => {
    const refused: ["javascript" | "python", string, string][] = [
      ["javascript", "function main(inputs) { return { a: inputs.typo, b: inputs?.other }; }", "typo, other"],
      ["javascript", "function main(inputs) { return { a: inputs['typo'] }; }", "typo"],
      ["javascript", "function main(inputs) { const { body, typo } = inputs; return { body, typo }; }", "typo"],
      ["javascript", "function main({ body, typo: renamed }) { return { body, renamed }; }", "typo"],
      ["javascript", "const main = (args) => ({ a: args.typo, b: inputs.body });", "typo"],
      ["python", "def main(inputs):\n    return {'a': inputs['typo'], 'b': inputs.get(\"other\"), 'c': inputs.third}", "typo, other, third"],
    ];
    for (const [language, source, names] of refused) {
      expect(build(language, source), source).toThrow(
        `${at_}: code/step.src reads ${names}, which the step does not declare (declared: body): ` +
          `declare each under inputs, or ask with "<name>" in inputs before reading it`,
      );
    }
  });

  it("accepts declared reads, reads an in test guards, comments, and the accessor's own members", () => {
    const accepted: ["javascript" | "python", string][] = [
      ["javascript", "function main(inputs) { return { body: inputs.body, b: inputs['body'] }; }"],
      ["javascript", "function main(inputs) { return { a: 'typo' in inputs ? inputs.typo : null }; }"],
      ["javascript", "// inputs.typo was renamed\n/* inputs.old */\nfunction main(inputs) { return { s: JSON.stringify(inputs), ...inputs }; }"],
      ["python", "# inputs['typo'] is gone\ndef main(inputs):\n    return {'keys': list(inputs.keys()), 'n': len(inputs.items()), 'x': inputs.get('typo') if 'typo' in inputs else None}"],
    ];
    for (const [language, source] of accepted) expect(build(language, source), source).not.toThrow();
  });
});

describe("decline routes", () => {
  const sign = (route?: string) =>
    signature("sig", "Sign", {
      documents: [doc.upstream("d1", "start", "file")],
      signers: [{ role: "party", who: signer.initiator() }],
      ...(route ? { onDecline: { edge: route } } : {}),
    });
  const ends = [end("ok", "Signed"), end("back", "Declined"), end("extra", "Extra")];
  const signedPath: [string, string, string] = ["e_ok", "sig", "ok"];
  const declinePath: [string, string, string] = ["e_back", "sig", "back"];
  const extraPath: [string, string, string] = ["e_extra", "sig", "extra"];
  const signatureGraph = (step: ReturnType<typeof node>, ...paths: [string, string, string][]) =>
    graph(
      "Sign",
      [start(), step, ...ends.filter((e) => paths.some(([, , to]) => to === e.id))],
      edges(["e1", "start", "sig"], ...paths),
    );

  it("a routed signature step owns its route and one other edge", () => {
    expect(() => checkGraph("ok", signatureGraph(sign("e_back"), signedPath, declinePath))).not.toThrow();
    expect(() => checkGraph("bad", signatureGraph(sign("e_back"), signedPath, declinePath, extraPath))).toThrow(
      "bad: sig (signature) has its decline route e_back and 2 other outbound edges; the signed path is exactly one",
    );
    expect(() => checkGraph("bad", signatureGraph(sign("e_back"), declinePath))).toThrow(
      "bad: sig (signature) has its decline route e_back and 0 other outbound edges; the signed path is exactly one",
    );
    expect(() => checkGraph("bad", signatureGraph(sign("e_gone"), signedPath, declinePath))).toThrow(
      "bad: sig routes a decline to e_gone, which is not an edge leaving it",
    );
  });

  it("a routed signature step in a loop body is checked against the body", () => {
    const loop = (...paths: [string, string, string][]) =>
      graph(
        "Outer",
        [
          start(),
          node("loop", "Each item", "for_each", { body: asBody(signatureGraph(sign("e_back"), ...paths)) }),
          end("done", "Done"),
        ],
        edges(["e1", "start", "loop"], ["e2", "loop", "done"]),
      );
    expect(() => checkGraph("ok", loop(signedPath, declinePath))).not.toThrow();
    expect(() => checkGraph("bad", loop(signedPath, declinePath, extraPath))).toThrow(
      "bad.loop.body: sig (signature) has its decline route e_back and 2 other outbound edges",
    );
  });

  it("a hand-written signature node without a route keeps one outbound edge", () => {
    const written = () => node("sig", "Sign", "signature", { documents: [], signers: [], failOnSignerFailure: false });
    expect(() => checkGraph("ok", signatureGraph(written(), signedPath))).not.toThrow();
    expect(() => checkGraph("bad", signatureGraph(written(), signedPath, declinePath))).toThrow("bad: sig (signature) has 2 outbound edges");
  });

  describe("on a Human step", () => {
    const actions = [
      { id: "ok", label: "Signed", edgeIds: ["e_ok"] },
      { id: "redo", label: "Redo", edgeIds: ["e_redo"] },
    ];
    const review = (onDecline: SigningOptions["onDecline"]) =>
      node("sig", "Review", "human", { actions, signing: signing({ signedAction: "ok", onDecline }) });
    const toEnds: [string, string, string][] = [signedPath, ["e_redo", "sig", "extra"]];

    it("owns a decline branch's edge, and an action route adds no edge", () => {
      expect(() => checkGraph("ok", signatureGraph(review({ edge: "e_back" }), ...toEnds, declinePath))).not.toThrow();
      expect(() => checkGraph("bad", signatureGraph(review({ edge: "e_back" }), ...toEnds))).toThrow("bad: sig owns e_ok,e_redo,e_back but has e_ok,e_redo");
      expect(() => checkGraph("ok", signatureGraph(review({ action: "redo" }), ...toEnds))).not.toThrow();
      expect(() => checkGraph("bad", signatureGraph(review({ action: "redo" }), ...toEnds, declinePath))).toThrow(
        "bad: sig owns e_ok,e_redo but has e_ok,e_redo,e_back",
      );
    });

    it("refuses a decline branch that is also an action's edge", () => {
      expect(() => checkGraph("bad", signatureGraph(review({ edge: "e_redo" }), ...toEnds))).toThrow(
        "bad: sig routes a decline to e_redo, which an action already owns",
      );
    });
  });

  describe("the platform month", () => {
    const loopBody = () => node("loop", "Each item", "for_each", { body: asBody(signatureGraph(sign("e_back"), signedPath, declinePath)) });
    const humanAction = () =>
      node("sig", "Review", "human", {
        actions: [{ id: "ok", label: "Signed", edgeIds: ["e_ok"] }, { id: "redo", label: "Redo", edgeIds: ["e_redo"] }],
        signing: signing({ signedAction: "ok", onDecline: { action: "redo" } }),
      });
    const graphs: Record<string, () => ReturnType<typeof graph>> = {
      "a routed signature step": () => signatureGraph(sign("e_back"), signedPath, declinePath),
      "a Human step declining to an action": () => signatureGraph(humanAction(), signedPath, ["e_redo", "sig", "extra"]),
      "a routed step in a loop body": () =>
        graph("Outer", [start(), loopBody(), end("done", "Done")], edges(["e1", "start", "loop"], ["e2", "loop", "done"])),
      "no route": () => signatureGraph(sign(), signedPath),
    };
    const built = (version: string, kind: string): unknown => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
      fs.cpSync(configDir, dir, { recursive: true });
      const manifest = path.join(dir, "package-manifest.json");
      fs.writeFileSync(manifest, JSON.stringify({ ...JSON.parse(fs.readFileSync(manifest, "utf8")), minPlatformVersion: version }));
      const w = workflow(
        "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"), graphs[kind]!(),
      );
      const files = buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
      return JSON.parse(files["manifest.json"]!).minPlatformVersion;
    };

    it("the build raises minPlatformVersion for a decline route, and never lowers or invents one", () => {
      const cases: [string, string, string][] = [
        ["2026.10", "a routed signature step", "2026.11"],
        ["2026.10", "a Human step declining to an action", "2026.11"],
        ["2026.10", "a routed step in a loop body", "2026.11"],
        ["2026.12", "a routed signature step", "2026.12"],
        ["2026.10", "no route", "2026.10"],
        ["2026.1", "a routed signature step", "2026.1"],
        ["2026.00", "a routed signature step", "2026.00"],
        ["2026.13", "a routed signature step", "2026.13"],
        ["next", "a routed signature step", "next"],
      ];
      for (const [version, kind, expected] of cases) expect(built(version, kind), `${version} with ${kind}`).toBe(expected);
    });
  });
});

describe("notifications in a package", () => {
  const declared = { kinds: [{ key: "assigned", label: "Assigned", title: "{actor} assigned {record}" }] };
  const built = (change: { minPlatformVersion?: string; notifications?: unknown }, nodes: ReturnType<typeof node>[] = []) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const manifest = path.join(dir, "package-manifest.json");
    fs.writeFileSync(manifest, JSON.stringify({ ...JSON.parse(fs.readFileSync(manifest, "utf8")), ...change }));
    const g = graph("Tiny", [start(), ...nodes, end("done", "Done")], edges(["e1", "start", nodes[0]?.id ?? "done"], ...(nodes[0] ? [["e2", nodes[0].id, "done"] as [string, string, string]] : [])));
    const w = workflow("one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"), g);
    return buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };

  it("a package with notifications needs 2026.11, and a later month stays", () => {
    expect(NOTIFICATIONS_PLATFORM).toBe("2026.11");
    for (const [version, expected] of [["2026.10", "2026.11"], ["2026.12", "2026.12"]]) {
      expect(JSON.parse(built({ minPlatformVersion: version, notifications: declared })["manifest.json"]!).minPlatformVersion, version).toBe(expected);
    }
    expect(JSON.parse(built({ minPlatformVersion: "2026.10" })["manifest.json"]!).minPlatformVersion).toBe("2026.10");
  });

  it("notify writes the step and the build refuses an undeclared kind", () => {
    const step = notify("tell", "Tell", "assigned", [recipient.field("subject.record.owner")]);
    expect(step.parameters).toEqual({
      id: "tell",
      label: "Tell",
      notification: "assigned",
      recipients: [{ type: "field", path: "subject.record.owner" }],
      except: [],
    });
    expect(step.node_type).toBe("notify");
    expect(recipient.user("owner_id")).toEqual({ type: "user", user_id: "${param:owner_id}" });
    expect(recipient.group("team_id")).toEqual({ type: "group", group_id: "${param:team_id}" });
    expect(recipient.initiator()).toEqual({ type: "initiator" });

    expect(() => built({ notifications: declared }, [step])).not.toThrow();
    const pointer = "workflow one#/graph/nodes/1/parameters/notification";
    expect(() => built({}, [step])).toThrow(`${pointer}: `);
    expect(() => built({ notifications: { kinds: [{ ...declared.kinds[0], key: "other" }] } }, [step])).toThrow(`${pointer}: `);
  });

  it("the build refuses a Notify step with no recipients or too many sources", () => {
    const eleven = Array.from({ length: 11 }, (_, i) => recipient.field(`subject.record.f${i}`));
    const rows: [string, ReturnType<typeof node>, string][] = [
      ["no recipients", notify("tell", "Tell", "assigned", []), "recipients"],
      ["11 recipients", notify("tell", "Tell", "assigned", eleven), "recipients"],
      ["11 exceptions", notify("tell", "Tell", "assigned", [recipient.initiator()], { except: eleven }), "except"],
    ];
    for (const [name, step, member] of rows) {
      expect(() => built({ notifications: declared }, [step]), name).toThrow(`workflow one#/graph/nodes/1/parameters/${member}: `);
    }
  });

  it("the build refuses a member a Notify step or its source does not have", () => {
    const step = () => notify("tell", "Tell", "assigned", [recipient.field("subject.record.owner")], { except: [recipient.initiator()] });
    const misspelt = step();
    misspelt.parameters.excpet = misspelt.parameters.except;
    delete misspelt.parameters.except;
    const fieldWithUser = step();
    fieldWithUser.parameters.recipients[0].user_id = "${param:owner_id}";
    const initiatorWithPath = step();
    initiatorWithPath.parameters.except[0].path = "subject.record.owner";
    const unknownType = step();
    unknownType.parameters.recipients[0] = { type: "role", role: "owner" };
    const rows: [string, ReturnType<typeof node>, string][] = [
      ["a misspelt except", misspelt, "excpet"],
      ["a field source naming a user", fieldWithUser, "recipients/0/user_id"],
      ["an initiator source naming a path", initiatorWithPath, "except/0/path"],
      ["a source of no known type", unknownType, "recipients/0/type"],
    ];
    for (const [name, refused, member] of rows) {
      expect(() => built({ notifications: declared }, [refused]), name).toThrow(`workflow one#/graph/nodes/1/parameters/${member}: `);
    }
    expect(() => built({ notifications: declared }, [step()])).not.toThrow();
  });
});

describe("parallel arms", () => {
  const human = (id: string, ...acts: [string, string][]) =>
    node(id, id, "human", { actions: acts.map(([action, edge]) => ({ id: action, label: action, edgeIds: [edge] })) });
  const diamond = (left: ReturnType<typeof node>, more: ReturnType<typeof node>[] = [], extra: [string, string, string][] = []) =>
    graph(
      "Split",
      [start(), fork("f", "Split", ["e2", "e3"]), left, setvar("b", "B", []), join("j", "Meet"), end("done", "Done"), ...more],
      edges(["e1", "start", "f"], ["e2", "f", left.id], ["e3", "f", "b"], ["e5", "b", "j"], ["e6", "j", "done"], ...extra),
    );

  it("fork names its arms as the designer does, one edge each, and join carries nothing else", () => {
    expect(fork("f", "Split", ["e2", "e3"]).parameters.arms).toEqual([
      { id: "arm_1", edgeIds: ["e2"] },
      { id: "arm_2", edgeIds: ["e3"] },
    ]);
    expect(join("j", "Meet")).toEqual(node("j", "Meet", "join"));
    expect(() => fork("f", "Split", ["e2"])).toThrow("fork step f#/parameters/arms: a Fork has at least two arms, each one edge id");
    expect(() => fork("f", "Split", ["e2", "e2"])).toThrow("fork step f#/parameters/arms: edge e2 is named twice");
  });

  it("a Fork owns its arm edges and reconverges at a Join, nested in an arm or inside a loop", () => {
    expect(() => checkGraph("ok", diamond(setvar("a", "A", []), [], [["e4", "a", "j"]]))).not.toThrow();
    // An inner Fork/Join in the first arm.
    const nested = diamond(fork("a", "Inner", ["e7", "e8"]), [setvar("x", "X", []), setvar("y", "Y", []), join("k", "Inner meet")],
      [["e7", "a", "x"], ["e8", "a", "y"], ["e9", "x", "k"], ["e10", "y", "k"], ["e4", "k", "j"]]);
    expect(() => checkGraph("ok", nested)).not.toThrow();
    // The whole region inside a loop a Decision closes, and a Decision that loops on itself.
    const looped = graph(
      "Again",
      [start(), fork("f", "Split", ["e2", "e3"]), setvar("a", "A", []), setvar("b", "B", []), join("j", "Meet"),
        decision("d", "Again?", [when("e_back", { "==": [{ var: "vars.again" }, true] }), otherwise("e_end")]), end("done", "Done")],
      edges(["e1", "start", "f"], ["e2", "f", "a"], ["e3", "f", "b"], ["e4", "a", "j"], ["e5", "b", "j"], ["e6", "j", "d"], ["e_back", "d", "f"], ["e_end", "d", "done"]),
    );
    expect(() => checkGraph("ok", looped)).not.toThrow();
    const spin = graph("Spin", [start(), decision("d", "Again?", [when("e_back", { "==": [{ var: "vars.again" }, true] }), otherwise("e_end")]), end("done", "Done")],
      edges(["e1", "start", "d"], ["e_back", "d", "d"], ["e_end", "d", "done"]));
    expect(() => checkGraph("ok", spin)).not.toThrow();
    // An approval in an arm meets at one plain step before the Join.
    const approve = human("a", ["yes", "e7"], ["no", "e8"]);
    const met = diamond(approve, [setvar("m", "Met", [])], [["e7", "a", "m"], ["e8", "a", "m"], ["e4", "m", "j"]]);
    expect(() => checkGraph("ok", met)).not.toThrow();
  });

  it("refuses the regions publish refuses that the build can see", () => {
    const plain = () => setvar("a", "A", []);
    const hand = (arms: unknown) => graph(
      "Split",
      [start(), node("f", "Split", "fork", { arms }), plain(), setvar("b", "B", []), join("j", "Meet"), end("done", "Done")],
      edges(["e1", "start", "f"], ["e2", "f", "a"], ["e3", "f", "b"], ["e4", "a", "j"], ["e5", "b", "j"], ["e6", "j", "done"]),
    );
    const rows: [string, unknown, string][] = [
      ["one arm", hand([{ id: "arm_1", edgeIds: ["e2"] }]), "bad: Fork f has 1 arm; a Fork has at least two"],
      ["an arm with two edges", hand([{ id: "arm_1", edgeIds: ["e2", "e3"] }, { id: "arm_2", edgeIds: [] }]), "bad: Fork f arm arm_1 wires 2 edges; an arm wires exactly one"],
      ["two arms to one step", graph(
        "Split",
        [start(), fork("f", "Split", ["e2", "e3"]), plain(), join("j", "Meet"), end("done", "Done")],
        edges(["e1", "start", "f"], ["e2", "f", "a"], ["e3", "f", "a"], ["e4", "a", "j"], ["e6", "j", "done"]),
      ), "bad: Fork f sends arms arm_1 and arm_2 to a; each arm goes to a step of its own"],
      ["a person feeding the Join", diamond(human("a", ["yes", "e4"]), [], [["e4", "a", "j"]]), "bad: a (human) feeds Join j directly on e4; let its edges meet at one plain step, such as a Set Variable, before the Join"],
      ["a Join no Fork reaches", graph(
        "Meet",
        [start(), join("j", "Meet"), end("done", "Done")],
        edges(["e1", "start", "j"], ["e2", "j", "done"]),
      ), "bad: Join j has no Fork before it"],
      ["a Fork no Join follows", graph(
        "Split",
        [start(), fork("f", "Split", ["e2", "e3"]), end("a", "A"), end("b", "B")],
        edges(["e1", "start", "f"], ["e2", "f", "a"], ["e3", "f", "b"]),
      ), "bad: Fork f reaches no Join; a Fork's arms meet again at a Join"],
      ["a Join told how to wait", (() => {
        const g = diamond(plain(), [], [["e4", "a", "j"]]);
        (g.nodes as any[]).find((n) => n.id === "j").parameters.wait = "any";
        return g;
      })(), "bad: Join j takes no wait; a Join waits for every arm"],
    ];
    for (const [name, g, message] of rows) expect(() => checkGraph("bad", g), name).toThrow(message);
  });
});

describe("loops", () => {
  const human = (id: string, ...acts: [string, string][]) =>
    node(id, id, "human", { actions: acts.map(([action, edge]) => ({ id: action, label: action, edgeIds: [edge] })) });
  // draft -> review, and review sends it back to draft.
  const sendBack = (draft: ReturnType<typeof node>) =>
    graph(
      "Review",
      [start(), draft, human("review", ["approve", "e3"], ["back", "e4"]), end("done", "Done")],
      edges(["e1", "start", "draft"], ["e2", "draft", "review"], ["e3", "review", "done"], ["e4", "review", "draft"]),
    );

  it("takes a loop publish takes: one entry, not nested, of steps a loop may hold", () => {
    expect(() => checkGraph("ok", sendBack(human("draft", ["submit", "e2"])))).not.toThrow();
  });

  it("takes a record step in a loop that reads or updates one record", () => {
    const read = node("draft", "Draft", "entity_record", { entityId: "${entity:case}", operation: "get", recordIdExpr: "subject.record_id" });
    expect(() => checkGraph("ok", sendBack(read))).not.toThrow();
    const updated = update("draft", "Draft", "${entity:case}", "subject.record_id", [], { expect: { fields: { status: "in_review" } } });
    expect(() => checkGraph("ok", sendBack(updated))).not.toThrow();
  });

  it("refuses the loops publish refuses", () => {
    const twoEntries = graph(
      "Two",
      [start(), decision("d", "D", [when("e2", { "==": [{ var: "x" }, 1] }), otherwise("e3")]), human("a", ["go", "e4"]), human("b", ["go", "e5"], ["stop", "e6"]), end("done", "Done")],
      edges(["e1", "start", "d"], ["e2", "d", "a"], ["e3", "d", "b"], ["e4", "a", "b"], ["e5", "b", "a"], ["e6", "b", "done"]),
    );
    const nested = graph(
      "Nested",
      [start(), human("h1", ["go", "e2"]), human("h2", ["on", "e3"], ["top", "e4"]), human("h3", ["again", "e5"], ["stop", "e6"]), end("done", "Done")],
      edges(["e1", "start", "h1"], ["e2", "h1", "h2"], ["e3", "h2", "h3"], ["e4", "h2", "h1"], ["e5", "h3", "h2"], ["e6", "h3", "done"]),
    );
    const rows: [string, unknown, string][] = [
      ["a record create in the loop", sendBack(create("draft", "Draft", "${entity:case}", [])),
        "bad: draft (entity_record create) is inside the loop through draft, review; a record step in a loop gets, searches or updates one record"],
      ["a checked record update in the loop",
        sendBack(node("draft", "Draft", "entity_record", { entityId: "${entity:case}", operation: "update", recordIdExpr: "subject.record_id", conversationCheck: { agentStep: "ask" } })),
        "bad: draft (entity_record update with a conversation check) is inside the loop through draft, review"],
      ["two entries", twoEntries, "bad: the loop through a, b is entered at a, b; route every entry through one step"],
      ["a loop in a loop", nested, "bad: the loop through h1, h2, h3 holds another loop; loops do not nest"],
    ];
    for (const [name, g, message] of rows) expect(() => checkGraph("bad", g), name).toThrow(message);
  });
});

describe("steps that reach outside the package", () => {
  it("webhook writes the designer's config: a method, rows for an object body, a secret by its parameter", () => {
    const step = webhook("lookup", "Look up the tax id", {
      url: "https://api.example.com/v1/tax/{{ subject.record.tax_id }}",
      method: "GET",
      headers: { Accept: "application/json" },
      auth: { kind: "api_key_header", secret: "lookup_key", header: "X-Api-Key" },
      retries: 2,
    });
    expect(step.parameters).toEqual({
      id: "lookup",
      label: "Look up the tax id",
      webhook: {
        url: "https://api.example.com/v1/tax/{{ subject.record.tax_id }}",
        method: "GET",
        headers: { Accept: "application/json" },
        bodyMode: "none",
        auth: { kind: "api_key_header", secretId: "${param:lookup_key}", headerName: "X-Api-Key" },
      },
      retries: 2,
    });
    const posted = webhook("post", "Post", {
      url: "https://hooks.example.com/in",
      body: { id: ref("subject.record_id"), note: tpl("Case {{ subject.record.title }}"), count: lit(3) },
    });
    expect(posted.parameters.webhook).toMatchObject({
      method: "POST",
      bodyMode: "object",
      bodyTemplate: [
        { key: "id", kind: "variable", value: "subject.record_id" },
        { key: "note", kind: "literal", value: "Case {{ subject.record.title }}" },
        { key: "count", kind: "literal_json", value: "3", valueJson: 3 },
      ],
    });
    expect(webhook("t", "T", { url: "https://x.example.com", body: "plain {{ vars.a }}" }).parameters.webhook)
      .toMatchObject({ bodyMode: "text", body: "plain {{ vars.a }}" });
  });

  it("extractText and integration write their kinds' parameters", () => {
    expect(extractText("read", "Read the quote", "subject.record.quote", { format: "text", onOversize: "truncate" }).parameters).toEqual({
      id: "read", label: "Read the quote", source: "subject.record.quote", mode: "single", format: "text", onOversize: "truncate",
    });
    expect(integration("find", "Find the vendor", {
      connection: "erp",
      operation: "search",
      objectType: "vendor",
      mappings: [["vat", ref("subject.record.tax_id")]],
      captureTo: "vars.vendor",
    }).parameters).toEqual({
      id: "find", label: "Find the vendor", connection: "${param:erp}", operation: "search", objectType: "vendor",
      mappings: [{ target: "vat", kind: "reference", value: "subject.record.tax_id" }], captureTo: "vars.vendor",
    });
  });

  it("builds them into a package, with the secret and the connection as its parameters", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const manifestFile = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    manifest.parameters.push(
      { key: "lookup_key", type: "secret_ref", required: true, label: "Lookup key" },
      { key: "erp", type: "connection_ref", category: "erp", required: true, label: "ERP" },
    );
    fs.writeFileSync(manifestFile, JSON.stringify(manifest));
    const steps = [
      extractText("read", "Read", "subject.record.attachment"),
      webhook("lookup", "Look up", { url: "https://api.example.com/v1/{{ subject.record.code }}", method: "GET", auth: { kind: "bearer", secret: "lookup_key" } }),
      integration("find", "Find", { connection: "erp", operation: "search", objectType: "vendor", mappings: [["vat", ref("subject.record.code"), "eq"]] }),
    ];
    const g = graph("Out", [start(), ...steps, end("done", "Done")], edges(["e1", "start", "read"], ["e2", "read", "lookup"], ["e3", "lookup", "find"], ["e4", "find", "done"]));
    const w = workflow("one", "Out", "Reaches out", servicePrincipal("automation_principal_id"), restricted("support_group_id"), g);
    const files = buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
    const nodes: any[] = JSON.parse(files["objects/workflow/one.json"]!).nodes;
    expect(nodes.find((n) => n.id === "lookup").parameters.webhook.auth.secretId).toBe("@param:lookup_key");
    expect(nodes.find((n) => n.id === "find").parameters.connection).toBe("@param:erp");
  });

  it("refuses what publish refuses and values outside each kind's set", () => {
    const rows: [string, () => unknown, string][] = [
      ["a webhook with no url", () => webhook("w", "W", { url: " " }), "webhook step w#/parameters/webhook/url: a webhook sends to a URL"],
      ["a method it has no rule for", () => webhook("w", "W", { url: "https://x.example.com", method: "get" as any }),
        'webhook step w#/parameters/webhook/method: method must be "GET" or "POST" or "PUT" or "PATCH" or "DELETE", not "get"'],
      ["an auth kind it has no rule for", () => webhook("w", "W", { url: "https://x.example.com", auth: { kind: "oauth" } as any }),
        "webhook step w#/parameters/webhook/auth/kind: "],
      ["a header key without its header", () => webhook("w", "W", { url: "https://x.example.com", auth: { kind: "api_key_header", secret: "k" } as any }),
        "webhook step w#/parameters/webhook/auth: "],
      ["a wire name", () => webhook("w", "W", { url: "https://x.example.com", bodyMode: "text" } as any),
        "webhook step w#/parameters/bodyMode: write body, not bodyMode"],
      ["an extract with no source", () => extractText("x", "X", ""), "extract_text step x#/parameters/source: "],
      ["an extract mode it has no rule for", () => extractText("x", "X", "input.item", { mode: "many" } as any),
        'extract_text step x#/parameters/mode: mode must be "single" or "multi", not "many"'],
      ["an operation it has no rule for", () => integration("i", "I", { connection: "erp", operation: "delete" as any, objectType: "vendor" }),
        'integration step i#/parameters/operation: operation must be "get" or "search" or "upsert", not "delete"'],
      ["an inline read", () => integration("i", "I", { connection: "erp", operation: "get", objectType: "vendor", identityField: "vat", delivery: "inline" }),
        "integration step i#/parameters/delivery: only an upsert has a delivery"],
      ["a get with no identity field", () => integration("i", "I", { connection: "erp", operation: "get", objectType: "vendor" }),
        "integration step i#/parameters/identityField: a get and an upsert name the field they key on"],
      ["an upsert that maps no value to its identity field", () => integration("i", "I", {
        connection: "erp", operation: "upsert", objectType: "vendor", identityField: "vat", mappings: [["name", lit("A")]],
      }), "integration step i#/parameters/mappings: an upsert maps a value to its identity field vat"],
      ["a capture outside vars and input", () => integration("i", "I", { connection: "erp", operation: "search", objectType: "vendor", captureTo: "vendor" }),
        'integration step i#/parameters/captureTo: captureTo is a path under vars. or input., such as "vars.vendor", not "vendor"'],
    ];
    for (const [name, make, message] of rows) expect(make, name).toThrow(message);
  });
});

describe("an Auto Number step", () => {
  const month = (step: ReturnType<typeof node>, inLoop = false) => {
    const loop = (inner: ReturnType<typeof node>) =>
      node("each", "Each", "for_each", {
        listSource: "input.items", itemAlias: "item", mode: "parallel",
        body: asBody(graph("Body", [start(), inner, end("be", "Done")], edges(["b0", "start", inner.id], ["b1", inner.id, "be"]))),
      });
    const top = inLoop ? loop(step) : step;
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), top, end("done", "Done")], edges(["e1", "start", top.id], ["e2", top.id, "done"])),
    );
    const files = buildPackage({ configDir, sections: merge([{ workflows: { one: w } }], ["one"]) });
    return JSON.parse(files["manifest.json"]!).minPlatformVersion;
  };
  const draw = (floor?: number | string) =>
    autoNumber("draw", "Draw a code", { scopeKey: "order:tm", codeTemplate: "TM-{{ value }}", ...(floor === undefined ? {} : { floor }) });

  it("writes its parameters, a floor as written, and raises the month only for a floor", () => {
    expect(draw().parameters).toEqual({ id: "draw", label: "Draw a code", scopeKey: "order:tm", codeTemplate: "TM-{{ value }}" });
    expect(draw(1040).parameters.floor).toBe(1040);
    expect(draw(Number.MAX_SAFE_INTEGER).parameters.floor).toBe(Number.MAX_SAFE_INTEGER);
    expect(draw("9007199254740991").parameters.floor).toBe("9007199254740991");
    expect(draw("{{ input.last_code }}").parameters.floor).toBe("{{ input.last_code }}");
    expect(AUTO_NUMBER_FLOOR_PLATFORM).toBe("2027.10");
    expect(month(draw(1040))).toBe(AUTO_NUMBER_FLOOR_PLATFORM);
    expect(month(draw(1040), true)).toBe(AUTO_NUMBER_FLOOR_PLATFORM);
    expect(month(draw())).not.toBe(AUTO_NUMBER_FLOOR_PLATFORM);
    expect(month(node("raw", "Raw", "auto_number", { scopeKey: "s", codeTemplate: "{{ value }}", floor: 1040 }))).toBe(AUTO_NUMBER_FLOOR_PLATFORM);
  });

  it("refuses what publish refuses, naming the key", () => {
    const at_ = (member: string) => `auto_number step x#/parameters/${member}: `;
    const rows: [string, () => unknown, string][] = [
      ["no scope", () => autoNumber("x", "X", { scopeKey: " ", codeTemplate: "{{ value }}" }), `${at_("scopeKey")}scopeKey is the template`],
      ["no code", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "" }), `${at_("codeTemplate")}codeTemplate is the template`],
      ["a negative floor", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", floor: -1 }), `${at_("floor")}floor is a whole number`],
      ["a fraction", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", floor: 1.5 }), `${at_("floor")}floor is a whole number`],
      ["a word", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", floor: "TM-1040" }), `${at_("floor")}floor is a whole number`],
      ["a number above the largest", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", floor: 2 ** 53 }), `${at_("floor")}floor is at most 9007199254740991`],
      ["text above the largest", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", floor: "9223372036854775807" }), `${at_("floor")}floor is at most 9007199254740991`],
      ["a wire name", () => autoNumber("x", "X", { scope_key: "s", codeTemplate: "{{ value }}" } as any), `${at_("scope_key")}write scopeKey, not scope_key`],
      ["a start value", () => autoNumber("x", "X", { scopeKey: "s", codeTemplate: "{{ value }}", startAt: 1041 } as any), `${at_("startAt")}write floor`],
    ];
    for (const [name, make, message] of rows) expect(make, name).toThrow(message);
  });
});

describe("a Set Variable target is a bare variable name", () => {
  const build = (targets: unknown[]) => {
    const step = setvar("keep", "Keep", targets.map((target) => [target as string, lit("x")]));
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", "keep"], ["e2", "keep", "done"])),
    );
    return () => buildPackage({ configDir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };
  const at_ = (i: number) => `workflow one#/graph/nodes/1/parameters/assignments/${i}/target`;

  it("refuses the vars. prefix, naming the bare name, as publish refuses it (set_variable.target_invalid)", () => {
    expect(build(["first_status", "vars.first_status"])).toThrow(
      `${at_(1)}: "vars.first_status" names the variable with its prefix: write "first_status", which a later step reads as vars.first_status`,
    );
  });

  it("refuses any other name publish would, with the rule", () => {
    for (const bad of ["a.b", "1st", "two words", "", "né"]) {
      expect(build([bad]), bad).toThrow(`${at_(0)}: ${JSON.stringify(bad)} is not a variable name: a letter or underscore, then letters, digits and underscores, and no dot`);
    }
  });

  it("builds names publish accepts", () => {
    expect(build(["first_status", "_x1", "Total2", " padded "])).not.toThrow();
  });
});

describe("a workflow shipped switched on as a tool", () => {
  const built = (extra: Record<string, unknown>) => {
    const sections = merge([{ workflows: { one: { ...tiny("one"), ...extra } } }], ["one"]);
    return JSON.parse(buildPackage({ configDir, sections })["objects/workflow/one.json"]!);
  };

  it("tool_enabled writes toolEnabled and only when true", () => {
    expect(built({ tool_enabled: true }).toolEnabled).toBe(true);
    expect("toolEnabled" in built({ tool_enabled: false })).toBe(false);
    expect("toolEnabled" in built({})).toBe(false);
  });

  it("a non-boolean tool_enabled is refused", () => {
    for (const bad of ["true", 1, null, {}, []]) {
      expect(() => built({ tool_enabled: bad }), JSON.stringify(bad)).toThrow("workflow one#/tool_enabled: must be true or false");
    }
  });
});

describe("a Human step's page", () => {
  const page = { path: "/tasks/{{ record_id }}", mode: "redirect" };
  const human = (parameters: Record<string, unknown>) => node("h", "Review", "human", parameters);
  const where = "workflow w";

  it("is refused on a step that is not Human, without the package's ui, with a mode other than redirect, and with a path the platform refuses", () => {
    const cases: [ReturnType<typeof node>, boolean, string][] = [
      [node("a", "Ask", "agent", { page }), true, "page belongs on a Human step"],
      [human({ page }), false, "needs the package's ui"],
      [human({ page: { ...page, mode: "embedded" } }), true, "mode must be redirect"],
      [human({ page: { path: "/tasks/{{ record_id }}" } }), true, "mode must be redirect"],
      [human({ page: { ...page, path: "tasks" } }), true, "a module path such as /items/{{ record_id }}"],
    ];
    for (const [step, hasUi, message] of cases) {
      expect(() => checkTaskPages([step], hasUi, where), message).toThrow(`${where}#/graph/nodes/0/parameters/page: ${message}`);
    }
  });

  it("points into a loop body, and accepts a good page there", () => {
    const loop = (inner: ReturnType<typeof node>) => [node("loop", "Each", "for_each", { body: { nodes: [start(), inner] } })];
    expect(() => checkTaskPages(loop(human({ page })), true, where)).not.toThrow();
    expect(() => checkTaskPages(loop(human({ page: { ...page, mode: "embedded" } })), true, where)).toThrow(
      `${where}#/graph/nodes/0/parameters/body/nodes/1/parameters/page: mode must be redirect`,
    );
    expect(() => checkTaskPages([human({})], false, where)).not.toThrow();
  });

  it("raises the platform month only for a graph that holds one", () => {
    expect(TASK_PAGES_PLATFORM).toBe("2027.02");
    expect(holdsTaskPage({ nodes: [human({ page })] })).toBe(true);
    expect(holdsTaskPage({ nodes: [node("loop", "Each", "for_each", { body: { nodes: [human({ page })] } })] })).toBe(true);
    expect(holdsTaskPage({ nodes: [human({})] })).toBe(false);
  });
});

describe("a search's fields", () => {
  // The mini config, with contact classified by unit when asked, and erp-core required for its vendor entity.
  const config = (classified = false): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-search-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const contactFile = path.join(dir, "entities", "contact.json");
    const contact = JSON.parse(fs.readFileSync(contactFile, "utf8"));
    if (classified) contact.requires_unit_classification = true;
    fs.writeFileSync(contactFile, JSON.stringify(contact));
    const manifestFile = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
    manifest.requires.packages = [{ id: "rfx/erp-core", range: "^1.0.0", access: { "entity:vendor": { access: "read", fields: [] } } }];
    fs.writeFileSync(manifestFile, JSON.stringify(manifest));
    return dir;
  };
  const build = (dir: string, entity: string, fields: unknown[], inLoop = false) => {
    const find = search(inLoop ? "find" : "s", "Find", entity, [], { fields: fields as string[] });
    const step = inLoop
      ? node("s", "Each", "for_each", {
          listSource: "input.items", itemAlias: "item", mode: "sequential",
          body: asBody(graph("Each", [start(), find, end("be", "Done")], edges(["b1", "start", "find"], ["b2", "find", "be"]))),
        })
      : find;
    const w = workflow(
      "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", "s"], ["e2", "s", "done"])),
    );
    return () => buildPackage({ configDir: dir, sections: merge([{ workflows: { one: w } }], ["one"]) });
  };

  it("refuses a key the package's entity does not have, as publish does", () => {
    expect(build(config(), "${entity:contact}", ["email", "nope"])).toThrow(
      "workflow one#/graph/nodes/1/parameters/fields/1: nope is not a field of entity:contact, and a search returns only fields its entity has",
    );
    expect(build(config(), "${entity:contact}", ["nope"], true)).toThrow("workflow one#/graph/nodes/1/parameters/body/nodes/1/parameters/fields/0: nope is not a field");
    expect(build(config(), "${entity:contact}", ["unit"])).toThrow("unit is not a field of entity:contact");
    expect(build(config(), "${entity:contact}", ["id", "email"])).toThrow(
      "workflow one#/graph/nodes/1/parameters/fields/0: id is not a field of entity:contact, and publish refuses it in fields: every record a search returns carries its id anyway, so leave id out",
    );
  });

  it("builds its own fields, the name, the platform's fields and a classified entity's unit", () => {
    expect(build(config(), "${entity:contact}", ["name", "email", "created_at", "updated_at", "created_by", "owner"])).not.toThrow();
    expect(build(config(true), "${entity:contact}", ["unit"])).not.toThrow();
    // note declares no name; the install adds it.
    expect(build(config(), "${entity:note}", ["name", "body"])).not.toThrow();
  });

  it("leaves a dependency's entity, and a step whose fields hold a key that is no string, to publish", () => {
    expect(build(config(), "${dep:rfx/erp-core#entity:vendor}", ["anything"])).not.toThrow();
    // Publish reads such a step as no search at all, so it judges none of its keys.
    expect(build(config(), "${entity:contact}", ["nope", 3])).not.toThrow();
  });
});

describe("a filter on id", () => {
  const where = "workflow one";
  const step = (operation: string, op?: string) =>
    node("s", "Step", "entity_record", { operation, entityId: "${entity:contact}", filters: [{ field: " id ", ...(op && { op }), value: ref("vars.id") }] });

  it("refuses every operator but eq and in, on any operation and in a loop's body, as publish does", () => {
    expect(() => checkIdFilters(where, [step("search", "ne")])).toThrow(
      'workflow one#/graph/nodes/0/parameters/filters/0/op: a filter on id takes eq (one record) or in (a list of records), and publish refuses "ne"',
    );
    expect(() => checkIdFilters(where, [step("update_many", "gt")])).toThrow('publish refuses "gt"');
    expect(() => checkIdFilters(where, [node("loop", "Each", "for_each", { body: { nodes: [step("search", "contains")] } })])).toThrow(
      "workflow one#/graph/nodes/0/parameters/body/nodes/0/parameters/filters/0/op",
    );
    for (const op of ["eq", "in", undefined]) expect(() => checkIdFilters(where, [step("search", op)])).not.toThrow();
  });
});

describe("an all-or-nothing workflow", () => {
  const withStep = (kind: string, transaction?: string) =>
    () => checkGraph("one", graph("One", [start(), node("s", "Step", kind), end("done", "Done")], edges(["e1", "start", "s"], ["e2", "s", "done"]), transaction), false, undefined, "/graph", "workflow one");

  it("refuses each step kind publish refuses there, and builds the rest and any kind run per step", () => {
    const refused: [string, string][] = [
      ...["human", "signature", "agent", "extract_text", "learn"].map((kind): [string, string] => [kind, "it waits"]),
      ["for_each", "it runs every item as a run of its own"],
      ["call_workflow", "the workflow it calls runs as a run of its own"],
      ...["webhook", "integration", "sql_query", "code", "document", "image", "group_files", "notify"]
        .map((kind): [string, string] => [kind, "it does something a rollback cannot take back"]),
    ];
    for (const [kind, why] of refused) {
      expect(withStep(kind, "atomic"), kind).toThrow(`workflow one#/graph/nodes/1/node_type: s (${kind}) can't run in an all-or-nothing workflow: ${why}`);
    }
    for (const kind of ["entity_record", "entity_relationship", "auto_number", "email", "set_variable"]) {
      expect(withStep(kind, "atomic"), kind).not.toThrow();
    }
    expect(withStep("webhook")).not.toThrow();
    expect(withStep("webhook", "per_step")).not.toThrow();
  });

  it("refuses a workflow transaction AgentFlow does not take, which would skip the check above", () => {
    expect(withStep("webhook", "Atomic")).toThrow('workflow one#/graph/transaction: transaction is "Atomic", and AgentFlow takes "atomic" or "per_step"');
  });

  it("refuses a For each body that declares a transaction other than per step", () => {
    const loop = (transaction?: string) => () => {
      const body = asBody(graph("Each", [start(), node("w", "Write", "entity_record"), end("be", "Done")], edges(["b1", "start", "w"], ["b2", "w", "be"]), transaction));
      const each = node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "sequential", body });
      checkGraph("one", graph("One", [start(), each, end("done", "Done")], edges(["e1", "start", "each"], ["e2", "each", "done"])), false, undefined, "/graph", "workflow one");
    };
    expect(loop("atomic")).toThrow("workflow one#/graph/nodes/1/parameters/body/transaction: each's body runs each item as a run of its own");
    expect(loop("per_step")).not.toThrow();
    expect(loop()).not.toThrow();
  });
});
