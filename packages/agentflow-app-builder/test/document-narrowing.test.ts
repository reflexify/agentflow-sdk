import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";
import { DOCUMENT_NARROWING_PLATFORM, merge } from "../src/index.js";
import { edges, end, graph, lit, node, ref, restricted, servicePrincipal, start, tpl, workflow } from "../src/workflow.js";

const configDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const NOTE = "${entity:note}";
const dir = (() => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "document-narrowing-"));
  fs.cpSync(configDir, copy, { recursive: true });
  const file = path.join(copy, "entities/note.json");
  const note = JSON.parse(fs.readFileSync(file, "utf8"));
  note.document = { context_fields: [], extract_fields: [] };
  note.fields.push(
    { key: "doc_code", label: "Code", type: "text" },
    { key: "signed_on", label: "Signed on", type: "date" },
    { key: "pages", label: "Pages", type: "number" },
    { key: "scan", label: "Scan", type: "file" },
    { key: "about", label: "About", type: "reference", target_entity_id: "${entity:contact}", declares_relationship: false },
  );
  fs.writeFileSync(file, JSON.stringify(note));
  fs.mkdirSync(path.join(copy, "agents"), { recursive: true });
  fs.writeFileSync(
    path.join(copy, "agents/helper.json"),
    JSON.stringify({ key: "helper", name: "Helper", document_scope: { sources: [{ entity: NOTE }] } }),
  );
  return copy;
})();

const ask = (narrowing?: unknown) =>
  node("ask", "Ask", "agent", {
    agentRef: { agentId: "${agent:helper}", ...(narrowing === undefined ? {} : { narrowing }) },
    promptTemplate: "Answer.",
  });
const build = (step: ReturnType<typeof node>) => () =>
  buildPackage({
    configDir: dir,
    sections: merge(
      [
        {
          workflows: {
            one: workflow(
              "one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
              graph("Tiny", [start(), step, end("done", "Done")], edges(["e1", "start", step.id], ["e2", step.id, "done"])),
            ),
          },
        },
      ],
      ["one"],
    ),
  });
const month = (files: Record<string, string>) => JSON.parse(files["manifest.json"]!).minPlatformVersion;
const sources = (...list: unknown[]) => ask({ documents: { files: false, sources: list } });
const when = (...conditions: unknown[]) => sources({ entityId: NOTE, anyOf: [conditions] });
const HERE = "workflow one#/graph/nodes/1/parameters/agentRef/narrowing";

// The step alone in the body of a For Each.
function forEachBody(step: ReturnType<typeof node>) {
  const body: any = graph("Body", [start(), step, end("be", "Done")], edges(["b0", "bs", step.id], ["b1", step.id, "be"]));
  body.start = "bs";
  body.nodes[0] = { ...body.nodes[0], id: "bs", parameters: { ...body.nodes[0].parameters, id: "bs" } };
  return node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body });
}

describe("an Agent step that narrows its agent's documents", () => {
  it("carries the entity by its sentinel and names the month it needs, inside a For Each too", () => {
    const step = sources({
      entityId: NOTE,
      anyOf: [
        [{ field: "id", op: "eq", value: ref("input.doc") }],
        [
          { field: "signed_on", op: "between", value: lit("2027-01-01"), to: tpl("{{ input.until }}") },
          { field: "doc_code", op: "is_empty" },
        ],
      ],
    });
    const files = build(step)();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.agentRef).toEqual({
      agentId: "@obj:agent:helper",
      narrowing: { documents: { files: false, sources: [{ entityId: "@obj:entity:note", anyOf: step.parameters.agentRef.narrowing.documents.sources[0].anyOf }] } },
    });
    expect(DOCUMENT_NARROWING_PLATFORM).toBe("2028.03");
    expect(month(files)).toBe(DOCUMENT_NARROWING_PLATFORM);
    expect(month(build(forEachBody(step))())).toBe(DOCUMENT_NARROWING_PLATFORM);
  });

  it("leaves a step without it as it was, and its month too", () => {
    const files = build(ask())();
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.agentRef).toEqual({ agentId: "@obj:agent:helper" });
    expect(month(files)).not.toBe(DOCUMENT_NARROWING_PLATFORM);
  });

  it("takes a whole source, and no source at all", () => {
    expect(build(sources({ entityId: NOTE }))).not.toThrow();
    expect(build(sources())).not.toThrow();
  });

  it.each([
    ["another member", ask({ skills: [] }), "/skills", "a package narrows only an agent's documents"],
    ["no files member", ask({ documents: { sources: [] } }), "/documents/files", "must be true or false"],
    ["an unknown member", ask({ documents: { files: true, sources: [], all: true } }), "/documents/all", "is not a member here"],
    ["an entity by name", sources({ entityId: "note" }), "/documents/sources/0/entityId", "must be an entity reference"],
    ["an entity named twice", sources({ entityId: NOTE }, { entityId: NOTE }), "/documents/sources/1/entityId", "put every group in one source"],
    ["no group", sources({ entityId: NOTE, anyOf: [] }), "/documents/sources/0/anyOf", "leave anyOf out to keep the whole source"],
    ["an empty group", sources({ entityId: NOTE, anyOf: [[]] }), "/documents/sources/0/anyOf/0", "at least one"],
    ["21 groups", sources({ entityId: NOTE, anyOf: Array.from({ length: 21 }, () => [{ field: "doc_code", op: "is_empty" }]) }), "/documents/sources/0/anyOf", "at most 20"],
    ["11 conditions", when(...Array.from({ length: 11 }, () => ({ field: "doc_code", op: "is_empty" }))), "/documents/sources/0/anyOf/0", "at most 10"],
  ])("refuses %s", (_name, step, pointer, message) => {
    expect(build(step)).toThrow(`${HERE}${pointer}: `);
    expect(build(step)).toThrow(message);
  });

  it.each([
    ["an operator passage search does not run", { field: "doc_code", op: "contains", value: lit("x") }, "/op", "runs only eq, in, between, is_empty"],
    ["the record itself between two values", { field: "id", op: "between", value: ref("a"), to: ref("b") }, "/op", "compared with eq or in"],
    ["a bare path", { field: "doc_code", op: "eq", value: "input.code" }, "/value", 'must be ref("…")'],
    ["no value", { field: "doc_code", op: "eq" }, "/value", 'must be ref("…")'],
    ["an empty value", { field: "doc_code", op: "eq", value: lit("") }, "/value", "never match a record"],
    ["between with one end", { field: "pages", op: "between", value: lit(1) }, "/to", 'must be ref("…")'],
    ["a value is_empty does not take", { field: "doc_code", op: "is_empty", value: lit("x") }, "/value", "is_empty takes no value"],
    ["a field the entity does not declare", { field: "ghost", op: "eq", value: lit("x") }, "/field", "declares no field ghost"],
    ["a list of days", { field: "signed_on", op: "in", value: ref("input.days") }, "/op", "a date field is compared with eq, between, is_empty, not in"],
    ["an empty reference", { field: "about", op: "is_empty" }, "/op", "a reference field is compared with eq, in, not is_empty"],
    ["a file field", { field: "scan", op: "eq", value: ref("input.f") }, "/op", "a file field cannot choose documents"],
  ])("refuses %s", (_name, condition, member, message) => {
    expect(build(when(condition))).toThrow(`${HERE}/documents/sources/0/anyOf/0/0${member}: `);
    expect(build(when(condition))).toThrow(message);
  });

  it("refuses an entity the agent has no source over", () => {
    expect(build(sources({ entityId: "${entity:contact}" }))).toThrow("the agent helper has no source over this entity");
  });
});
