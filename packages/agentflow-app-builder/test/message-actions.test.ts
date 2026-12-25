import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";
import { MESSAGE_ACTIONS_PLATFORM, merge } from "../src/index.js";
import { checkMessageActions, checkWorkMessageActions } from "../src/message-actions.js";
import { edges, end, graph, messageActions, node, restricted, servicePrincipal, signing, start, workflow } from "../src/workflow.js";

const configDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const INVOICE = "${entity:note}";
const dir = (() => {
  const copy = fs.mkdtempSync(path.join(os.tmpdir(), "message-actions-"));
  fs.cpSync(configDir, copy, { recursive: true });
  const file = path.join(copy, "entities/note.json");
  const note = JSON.parse(fs.readFileSync(file, "utf8"));
  note.document = { context_fields: [], extract_fields: [] };
  note.fields.push(
    { key: "vendor", label: "Vendor", type: "reference", target_entity_id: "${entity:contact}", declares_relationship: false },
    { key: "amount", label: "Amount", type: "number", format: "currency" },
    { key: "cost_centre", label: "Cost centre", type: "text" },
    { key: "terms", label: "Terms", type: "text", format: "richtext" },
    { key: "scan", label: "Scan", type: "file" },
    { key: "tags", label: "Tags", type: "multi_select", enum_values: [{ value: "a", label: "A" }] },
    { key: "lines", label: "Lines", type: "list", item_fields: [{ key: "what", label: "What", type: "text" }] },
  );
  fs.writeFileSync(file, JSON.stringify(note));
  const contactFile = path.join(copy, "entities/contact.json");
  const contact = JSON.parse(fs.readFileSync(contactFile, "utf8"));
  contact.fields.push({ key: "owner", label: "Owner", type: "text", format: "richtext" });
  fs.writeFileSync(contactFile, JSON.stringify(contact));
  return copy;
})();

const decide = (block?: unknown) =>
  node("decide", "Manager approval", "human", {
    assignment: { candidates: [] },
    actions: [
      { id: "approve", label: "Approve", edgeIds: ["e_yes"] },
      { id: "reject", label: "Reject", edgeIds: ["e_no"] },
    ],
    ...(block === undefined ? {} : { messageActions: block }),
  });
const single = start({ subject: INVOICE });

// `first`, then `step`, whose edges are `out`, then the end.
const flow = (first: ReturnType<typeof node>, step: ReturnType<typeof node>, out = ["e_yes", "e_no"]) =>
  graph("Tiny", [first, step, end("done", "Done")], edges(["e1", "start", step.id], ...out.map((id): [string, string, string] => [id, step.id, "done"])));

// `inner` as the body of a For Each, whose own Start is `first`.
function each(id: string, first: ReturnType<typeof node>, inner: ReturnType<typeof node>, out?: string[]) {
  const body: any = flow(first, inner, out);
  body.start = `${id}_start`;
  body.nodes[0] = { ...body.nodes[0], id: body.start, parameters: { ...body.nodes[0].parameters, id: body.start } };
  body.nodes[2] = { ...body.nodes[2], id: `${id}_done` };
  body.end = [`${id}_done`];
  body.edges = body.edges.map((e: any) => ({ id: `${id}_${e.id}`, from: e.from === "start" ? body.start : e.from, to: e.to === "done" ? `${id}_done` : e.to }));
  body.nodes[1] = structuredClone(body.nodes[1]);
  for (const action of body.nodes[1].parameters.actions ?? []) action.edgeIds = action.edgeIds.map((e: string) => `${id}_${e}`);
  return node(id, "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body });
}

const build = (g: unknown, raised: string[] = []) =>
  buildPackage(
    {
      configDir: dir,
      sections: merge(
        [{ workflows: { one: workflow("one", "Tiny", "A one step workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"), g) } }],
        ["one"],
      ),
    },
    (line) => raised.push(line),
  );
const AT = "workflow one#/graph/nodes/1/parameters/messageActions";

const example = messageActions({
  actions: [{ action: "approve", label: { en: "Approve", vi: "Duyệt" } }, { action: "reject" }],
  summary: ["vendor", "amount", "cost_centre"],
  subject: { en: "Invoice from {vendor} needs your approval" },
});

describe("messageActions() on a Human step", () => {
  it("builds the block and names the month it needs, inside a For Each too", () => {
    const raised: string[] = [];
    const files = build(flow(single, decide(example)), raised);
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[1].parameters.messageActions).toEqual({
      actions: [{ action: "approve", label: { en: "Approve", vi: "Duyệt" } }, { action: "reject" }],
      summary: ["vendor", "amount", "cost_centre"],
      subject: { en: "Invoice from {vendor} needs your approval" },
    });
    expect(MESSAGE_ACTIONS_PLATFORM).toBe("2028.03");
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe(MESSAGE_ACTIONS_PLATFORM);
    expect(raised).toEqual([`minPlatformVersion: ${MESSAGE_ACTIONS_PLATFORM}, raised from 2026.10 for a Human step's messageActions`]);

    const looped = build(flow(start(), each("loop", single, decide(messageActions())), ["e2"]));
    expect(JSON.parse(looped["objects/workflow/one.json"]!).nodes[1].parameters.body.nodes[1].parameters.messageActions).toEqual({});
    expect(JSON.parse(looped["manifest.json"]!).minPlatformVersion).toBe(MESSAGE_ACTIONS_PLATFORM);
  });

  it("refuses a step's own action label in several languages, in a For Each too", () => {
    const step = (): any => {
      const made: any = structuredClone(decide());
      made.parameters.actions[1].label = { en: "Reject", vi: "Từ chối" };
      return made;
    };
    const why = "an action of the step has one label, a string in the package's own language: only a button in messageActions takes one per language";
    expect(() => build(flow(single, step()))).toThrow(`/graph/nodes/1/parameters/actions/1/label: ${why}`);
    expect(() => build(flow(start(), each("loop", single, step()), ["e2"]))).toThrow(`/graph/nodes/1/parameters/body/nodes/1/parameters/actions/1/label: ${why}`);
  });

  it("leaves the month of a step without it, or with null", () => {
    for (const block of [undefined, null]) {
      const raised: string[] = [];
      expect(JSON.parse(build(flow(single, decide(block)), raised)["manifest.json"]!).minPlatformVersion).not.toBe(MESSAGE_ACTIONS_PLATFORM);
      expect(raised.join()).not.toContain("messageActions");
    }
  });
});

const steps = (parameters: Record<string, unknown>, subject: object | undefined = { kind: "entity", entityId: "@obj:entity:note", arity: "single" }, type = "human") => [
  { id: "start", node_type: "start", parameters: { inputContract: { subject } } },
  { id: "decide", node_type: type, parameters },
];
const actionsOf = (ids: string[]) => ids.map((id) => ({ id, label: id, edgeIds: [] }));
const check = (parameters: Record<string, unknown>, subject?: object, type?: string) => () => checkMessageActions(steps(parameters, subject, type), "workflow one");
const on = (ids: string[], block: unknown, more: object = {}) => ({ actions: actionsOf(ids), messageActions: block, ...more });
const named = (...ids: string[]) => ({ actions: ids.map((action) => ({ action })) });
const two = ["approve", "reject"];
const five = ["a", "b", "c", "d", "e"];
const fields = (count: number) => Array.from({ length: count }, (_, i) => `f${i}`);
const labelled = (label: unknown) => on(two, { actions: [{ action: "approve", label }] });
const signed = (ids: string[], signedAction: string | undefined, block: unknown) => on(ids, block, { signing: signing({ signedAction }) });

describe("what one step's messageActions shows alone", () => {
  it.each<[string, Record<string, unknown>]>([
    ["every action of four", on(five.slice(0, 4), {})],
    ["null members", on(two, { actions: null, summary: null, subject: null, intro: null })],
    ["the other action of a signing step", signed(two, "approve", named("reject"))],
    ["eight summary fields", on(two, { summary: fields(8) })],
    ["a label of 60 characters", labelled("ệ".repeat(60))],
    ["a subject of 120, an intro of 500", on(two, { subject: "a".repeat(120), intro: "a".repeat(500) })],
    ["an empty intro", on(two, { intro: "" })],
    ["every placeholder a text may hold", on(two, { summary: ["vendor"], subject: "{app} {record}", intro: { en: "{vendor}" } })],
  ])("takes %s", (_name, parameters) => {
    expect(check(parameters)).not.toThrow();
  });

  it.each<[string, Record<string, unknown>, string, string]>([
    ["a block that is no object", on(two, true), "", "must be an object"],
    ["a list for the block", on(two, []), "", "must be an object"],
    ["an unknown member", on(two, { footer: "Bye" }), "/footer", "it takes actions, summary, subject, intro"],
    ["an unknown member of an entry", on(two, { actions: [{ action: "approve", tone: "danger" }] }), "/actions/0/tone", "it takes action, label"],
    ["actions that are no list", on(two, { actions: "approve" }), "/actions", "must be a list"],
    ["an entry that is no object", on(two, { actions: ["approve"] }), "/actions/0", "must be an object"],
    ["an entry with no action", on(two, { actions: [{ label: "Yes" }] }), "/actions/0/action", "must be the id of one of the step's actions"],
    ["an empty list", on(two, named()), "/actions", "at least one"],
    ["a step with no action", on([], {}), "/actions", "the step has no actions"],
    ["five actions", on(five, named(...five)), "/actions", "at most 4"],
    ["every action of five", on(five, {}), "/actions", "at most 4"],
    ["an action the step lacks", on(two, named("approve", "defer")), "/actions/1/action", "approve, reject"],
    ["an action twice", on(two, named("approve", "approve")), "/actions/1/action", "approve is listed twice"],
    ["the action a signature takes", signed(two, "approve", named("reject", "approve")), "/actions/1/action", "only signing takes approve"],
    ["every action of a signing step", signed(two, "approve", {}), "/actions", "only signing takes approve"],
    ["the sole action of a signing step", signed(["approve"], undefined, named("approve")), "/actions/0/action", "only signing takes approve"],
    ["a summary that is no list", on(two, { summary: "vendor" }), "/summary", "must be a list"],
    ["nine summary fields", on(two, { summary: fields(9) }), "/summary", "at most 8"],
    ["a blank summary field", on(two, { summary: ["vendor", " "] }), "/summary/1", "must be the key of a field"],
    ["a summary field twice", on(two, { summary: ["vendor", "vendor"] }), "/summary/1", "vendor is listed twice"],
    ["a placeholder in a label", labelled("Approve {app}"), "/actions/0/label", "a button takes no placeholder"],
    ["a template in a label", labelled("{{ x }}"), "/actions/0/label", "takes no template"],
    ["a template in a subject", on(two, { subject: "{{ x }}" }), "/subject", "takes no template"],
    ["a template in one language of the intro", on(two, { intro: { en: "Hi", vi: "{{ x }}" } }), "/intro/vi", "takes no template"],
    ["a field the summary lacks", on(two, { summary: ["amount"], subject: "{vendor}" }), "/subject", "nothing fills {vendor}"],
    ["an unknown placeholder after a known one", on(two, { intro: "{app} {actor}" }), "/intro", "nothing fills {actor}"],
    ["an unclosed placeholder", on(two, { subject: "For {record" }), "/subject", "never closes"],
    ["a label of 61 characters", labelled("a".repeat(61)), "/actions/0/label", "must be 1 to 60 characters"],
    ["a subject of 121", on(two, { subject: "a".repeat(121) }), "/subject", "must be 1 to 120 characters"],
    ["an intro of 501", on(two, { intro: "a".repeat(501) }), "/intro", "must be 0 to 500 characters"],
    ["a blank subject", on(two, { subject: " " }), "/subject", "must be 1 to 120 characters"],
    ["a text in no language", on(two, { subject: {} }), "/subject", "at least one language"],
    ["an invalid language tag", on(two, { subject: { English: "Hi" } }), "/subject/English", "not a language tag"],
  ])("refuses %s", (_name, parameters, pointer, message) => {
    expect(check(parameters)).toThrow(`${AT}${pointer}: `);
    expect(check(parameters)).toThrow(message);
  });

  it("refuses it on a step of another kind", () => {
    expect(check({ messageActions: {} }, undefined, "agent")).toThrow(`${AT}: messageActions belongs on a Human step`);
  });

  it.each([
    ["no subject", { kind: "none" }],
    ["a set of records", { kind: "entity", entityId: "@obj:entity:note", arity: "multiple" }],
  ])("shows no record where the Start binds %s", (_name, subject) => {
    for (const [block, pointer] of [
      [{ summary: ["vendor"] }, "/summary"],
      [{ subject: "{record}" }, "/subject"],
      [{ intro: { en: "{vendor}" } }, "/intro/en"],
    ] as const) {
      expect(check(on(two, block), subject)).toThrow(`${AT}${pointer}: `);
      expect(check(on(two, block), subject)).toThrow("binds no single record");
    }
    expect(check(on(two, { subject: "{app}" }), subject)).not.toThrow();
    expect(check(on(two, { subject: "{actor}" }), subject)).toThrow(`${AT}/subject: nothing fills {actor}: only {app} can be used without a record`);
  });
});

describe("the record a message shows", () => {
  const BODY = "workflow one#/graph/nodes/1/parameters/body/nodes/1/parameters";
  const none = start();
  const contact = start({ subject: "${entity:contact}" });
  const shows = decide(messageActions({ summary: ["vendor"], intro: "{vendor}" }));

  it("is the one its own graph's Start binds, at any loop depth", () => {
    const once = (root: typeof none, body: typeof none) => () => build(flow(root, each("a", body, shows), ["e2"]));
    const twice = (root: typeof none, outer: typeof none, inner: typeof none) => () =>
      build(flow(root, each("a", outer, each("b", inner, shows), ["e2"]), ["e2"]));
    expect(once(none, single)).not.toThrow();
    expect(once(single, none)).toThrow(`${BODY}/messageActions/summary: `);
    expect(twice(none, none, single)).not.toThrow();
    expect(twice(single, single, none)).toThrow(`${BODY}/body/nodes/1/parameters/messageActions/summary: `);
    expect(once(single, contact)).toThrow(`${BODY}/messageActions/summary/0: the entity contact has no field vendor`);
  });

  it("shows any field that holds one plain value, one the platform adds included", () => {
    const summary = ["vendor", "amount", "kind", "name", "document_status", "created_at"];
    expect(() => build(flow(single, decide(messageActions({ summary }))))).not.toThrow();
  });

  it("leaves the fields of an entity the package does not declare to publish", () => {
    const users = start({ subject: "ffffffff-0000-0000-0000-000000000001" });
    const files = build(flow(users, decide(messageActions({ summary: ["ghost"] }))));
    expect(JSON.parse(files["objects/workflow/one.json"]!).nodes[0].parameters.inputContract.subject.entityId).toBe("@req:entity:user");
  });

  it("judges a field the entity declares under a system key by its own type", () => {
    const step = decide(messageActions({ summary: ["owner"] }));
    expect(() => build(flow(contact, step))).toThrow(`${AT}/summary/0: a message cannot show rich text`);
  });

  it.each([
    ["ghost", "the entity note has no field ghost"],
    ["terms", "a message cannot show rich text"],
    ["scan", "a message cannot show a file"],
    ["tags", "a message cannot show a multi_select"],
    ["lines", "a message cannot show a list"],
    ["document_file", "a message cannot show a file"],
  ])("refuses the field %s", (field, message) => {
    const step = decide(messageActions({ summary: ["amount", field] }));
    expect(() => build(flow(single, step))).toThrow(`${AT}/summary/1: ${message}`);
  });
});

// What is refused, and in which words, is in the vectors message-actions.monorepo.test.ts reads.
describe("where a refusal of an entity's work.message_actions points", () => {
  const claim = (key: string) => ({ key, kind: "claim" });
  const approve = (more: object = {}) => ({ key: "approve", kind: "move", to: "approved", ...more });
  const statuses = ["a", "b", "c", "d"];
  const judge = (declared: unknown, more: object = {}) => () =>
    checkWorkMessageActions(
      {
        key: "invoice",
        fields: [{ key: "vendor", type: "text" }],
        stage_model: { status_field: "status", transitions: ["approved", ...statuses].map((to) => ({ from: "submitted", to })) },
        work: {
          lifecycle: { status_field: "status", categories: { submitted: "active", approved: "done", a: "done", b: "done", c: "done", d: "done" } },
          work_surface: {},
          message_actions: declared,
        },
        ...more,
      },
      "entities/invoice.json",
    );
  const offering = (...actions: unknown[]) => ({ actions });
  const saying = (members: object) => ({ ...offering(claim("take")), ...members });

  it.each<[string, unknown, string, object?]>([
    ["the block with no work surface", offering(claim("take")), "", { work: { message_actions: offering(claim("take")) } }],
    ["a block that is no object", true, ""],
    ["an unknown member", saying({ footer: "Bye" }), "/footer"],
    ["actions that are no list", { actions: "approve" }, "/actions"],
    ["an action that is no object", offering("approve"), "/actions/0"],
    ["an unknown member of an action", offering(claim("take"), approve({ effect: "approve" })), "/actions/1/effect"],
    ["an unknown kind", offering({ key: "later", kind: "snooze" }), "/actions/0/kind"],
    ["a missing key", offering({ kind: "claim" }), "/actions/0/key"],
    ["a status of the wrong type", offering(approve({ to: 1 })), "/actions/0/to"],
    ["a label of the wrong type", offering(approve({ label: { en: 1 } })), "/actions/0/label"],
    ["a tone of the wrong type", offering(approve({ tone: 1 })), "/actions/0/tone"],
    ["a summary of the wrong type", saying({ summary: ["vendor", 1] }), "/summary"],
    ["a text of the wrong type", saying({ intro: 1 }), "/intro"],
    ["an empty list", offering(), "/actions"],
    ["an invalid key", offering(claim("take"), approve({ key: "A" })), "/actions/1/key"],
    ["the second of a key", offering(claim("take"), approve({ key: "take" })), "/actions/1/key"],
    ["a status the entity lacks", offering(approve({ to: "paid" })), "/actions/0/to"],
    ["the second move to a status", offering(approve(), approve({ key: "pay" })), "/actions/1/to"],
    ["the second claim", offering(claim("take"), claim("grab")), "/actions/1/kind"],
    ["a move with no stage model", offering(claim("take"), approve()), "/actions/1/kind", { stage_model: undefined }],
    ["a status no person can move to", offering(approve({ to: "submitted" })), "/actions/0/to"],
    ["the list at a crowded status", offering(claim("take"), ...statuses.map((to) => ({ key: to, kind: "move", to }))), "/actions"],
    ["an unknown tone", offering(approve({ tone: "loud" })), "/actions/0/tone"],
    ["a summary too long", saying({ summary: Array(9).fill("vendor") }), "/summary"],
    ["a summary field", saying({ summary: ["vendor", "gone"] }), "/summary/1"],
    ["a label", offering(claim("take"), approve({ label: "{app}" })), "/actions/1/label"],
    ["a subject", saying({ subject: "{note}" }), "/subject"],
    ["one language's placeholder", saying({ intro: { vi: "Hi", en: "{note}" } }), "/intro/en"],
    ["one language's length", saying({ subject: { en: "Hi", vi: " " } }), "/subject/vi"],
    ["an invalid language tag", saying({ subject: { English: "Hi" } }), "/subject/English"],
  ])("is at %s", (_name, declared, pointer, more) => {
    expect(judge(declared, more)).toThrow(`entities/invoice.json#/work/message_actions${pointer}: `);
  });
});
