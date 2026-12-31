import {
  INITIATOR, NOBODY, NOW, bind, call, code, decision, edges, end, flt, graph, lit, otherwise, ref, relationship, restricted, search, servicePrincipal,
  start, tpl, update, updateEach, when, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const DOCUMENT = "${entity:document}";
const RELATION = "${entity:relation}";
const LINK = "document_relation";
const PAGE = 200;
const MOST = 5000;

const object = (properties) => ({ type: "object", additionalProperties: false, properties, required: Object.keys(properties) });
const list = (items) => ({ type: "array", items });
const text = { type: "string" };
const maybe = { type: ["string", "null"] };
const version = { type: "integer" };
const keys = object({ keys: list(text) });

const empty = (field) => flt(field, "is_empty", lit(null));
const account = servicePrincipal("automation_principal_id");
const chain = (steps) => edges(...steps.slice(1).map((step, i) => [`e_${step.id}`, steps[i].id, step.id]));

// A document that was changed since the page was read fails the write, and the next start reads it again.
const unchanged = { expect: { version: "{{ item.version }}" } };
const numbering = [
  start(),
  search("page", "Documents without a number in one spelling", DOCUMENT,
    [flt("number", "is_not_empty", lit(null)), empty("number_key"), empty("number_problem")],
    { fields: ["number"], sort: "created_at", dir: "asc", limit: PAGE }),
  code("spell", "Bring the numbers to one spelling", "code/spelling.js",
    [["texts", tpl("{{ nodes.page.output.records | map(attribute='number') | list }}")]], keys),
  search("taken", "Which numbers are taken?", DOCUMENT, [flt("number_key", "in", ref("nodes.spell.output.keys"))], { fields: ["number_key"], limit: PAGE }),
  code("give", "Give each document its number", "code/give.js", [
    ["documents", ref("nodes.page.output.records")],
    ["keys", ref("nodes.spell.output.keys")],
    ["taken", ref("nodes.taken.output.records")],
  ], object({ keys: list(object({ id: text, version, key: text })), problems: list(object({ id: text, version, problem: text })) })),
  updateEach("fill", "Write the numbers", DOCUMENT, "nodes.give.output.keys", "item.id", [bind("number_key", ref("item.key"))], unchanged),
  updateEach("say", "Say why a document gets none", DOCUMENT, "nodes.give.output.problems", "item.id", [bind("number_problem", ref("item.problem"))], unchanged),
  end("done", "Done", undefined, { found: ref("nodes.page.output.returnedCount") }),
];

const ask = (id, page) => updateEach(id, "Ask for each", RELATION, `nodes.${page}.output.records`, "item.id", [bind("move_asked_at", NOW)]);

const asking = [
  start(),
  search("page", "Relations that wait", RELATION, [empty("ended_at"), empty("link_id"), empty("move_problem")],
    { fields: ["type"], sort: "created_at", dir: "asc", limit: PAGE }),
  ask("ask", "page"),
  end("done", "Done", undefined, { found: ref("nodes.page.output.returnedCount") }),
];

const askingAgain = [
  start({ params: true }),
  search("never", "Relations with a link, never asked for", RELATION, [flt("link_id", "is_not_empty", lit(null)), empty("move_asked_at")],
    { fields: ["type"], sort: "created_at", dir: "asc", limit: PAGE }),
  ask("ask_never", "never"),
  search("before", "Relations with a link, asked for before", RELATION,
    [flt("link_id", "is_not_empty", lit(null)), flt("move_asked_at", "lt", ref("input.before"))],
    { fields: ["type"], sort: "created_at", dir: "asc", limit: PAGE }),
  ask("ask_before", "before"),
  end("done", "Done", undefined, { found: tpl("{{ nodes.never.output.returnedCount + nodes.before.output.returnedCount }}") }),
];

const some = object({ count: { type: "integer" }, ids: list(text) });
const comparing = [
  start({ params: true }),
  search("documents", "Read the documents", DOCUMENT, [], { fields: ["number"], limit: MOST }),
  search("relations", "Read the live relations of the type", RELATION, [flt("type", "eq", ref("input.type")), empty("ended_at")],
    { fields: ["source", "target", "target_number", "clause", "quote", "status", "link_id"], limit: MOST }),
  relationship("links", "Find the live links of the type", LINK, "find", {
    start: tpl("{{ nodes.documents.output.records | map(attribute='id') | list }}"), where: [flt("type", "eq", ref("input.type"))], limit: MOST,
  }),
  code("compare", "Compare the two", "code/compare.js", [
    ["more_documents", ref("nodes.documents.output.hasMore")],
    ["more_relations", ref("nodes.relations.output.hasMore")],
    ["relations", ref("nodes.relations.output.records")],
    ["links", ref("nodes.links.output.links")],
    ["total", ref("nodes.links.output.total")],
  ], object({
    relations: { type: "integer" }, links: { type: "integer" }, relations_without_link: some, links_without_relation: some, different: some,
  })),
  end("done", "Done", undefined, Object.fromEntries(
    ["relations", "links", "relations_without_link", "links_without_relation", "different"].map((name) => [name, ref(`nodes.compare.output.${name}`)]),
  )),
];

// All or nothing: a link that its relation does not name would be one that nobody ends.
const making = graph("Make one link", [
  start({ subject: RELATION, params: true }),
  relationship("make", "Make the link", LINK, "create", {
    start: "input.start",
    endKey: "input.key",
    attributes: { type: ref("input.type"), clause: ref("input.clause"), quote: ref("input.quote"), status: ref("input.status") },
  }),
  // The link's id is a key of the relation, so a second relation that says the same is refused here.
  // Any write to the relation since it was read fails the step, where an update of one record would skip.
  updateEach("name", "Name the link", RELATION, "input.relations", "item",
    [bind("link_id", ref("nodes.make.output.relationshipId")), bind("move_problem", lit(null))],
    { expect: { version: "{{ input.version }}" } }),
  decision("new", "Is the link new?", [when("e_new", { "==": [{ var: "nodes.make.output.created" }, true] }), otherwise("e_there")]),
  // A create leaves a link that is there as it is.
  relationship("refresh", "Bring it to the relation", LINK, "update", {
    link: "nodes.make.output.relationshipId", attributes: { quote: ref("input.quote"), status: ref("input.status") },
  }),
  end("done", "Done", undefined, { link: ref("nodes.make.output.relationshipId") }),
], edges(
  ["e_make", "start", "make"], ["e_name", "make", "name"], ["e_named", "name", "new"],
  ["e_new", "new", "done"], ["e_there", "new", "refresh"], ["e_refreshed", "refresh", "done"],
), "atomic");

// A refused step does not end the run, so that the relation can say so. A step that only follows it reads null.
const goesOn = { error_handling: { strategy: "continue" } };
const worked = (step) => ({ "!!": [{ var: `nodes.${step}.output.relationshipId` }] });
const said = (name) => ref(`nodes.plan.output.attributes.${name}`);
const write = (id, name, body) => update(id, name, RELATION, "subject.record_id", body);
const planned = (action) => when(`e_${action}`, { "==": [{ var: "nodes.plan.output.action" }, action] });

const carrying = graph("Carry one relation", [
  start({ subject: RELATION }),
  code("spell", "Bring the number and the clause to one spelling", "code/spelling.js",
    [["texts", tpl("{{ [subject.record.target_number, subject.record.clause] }}")]], keys),
  search("target", "Read the target", DOCUMENT, [flt("id", "eq", ref("subject.record.target"))], { fields: ["number_key"], limit: 1 }),
  relationship("links", "Find its link", LINK, "find", {
    link: tpl("{{ [subject.record.link_id] | select | list }}"), ended: "include", limit: 1,
  }, goesOn),
  code("plan", "What does it need?", "code/plan.js", [
    ["relation", ref("subject.record")],
    ["keys", ref("nodes.spell.output.keys")],
    ["targets", ref("nodes.target.output.records")],
    ["links", ref("nodes.links.output.links")],
  ], object({
    action: { type: "string", enum: ["create", "replace", "update", "end", "tell", "nothing", "unknown"] },
    version, link: maybe, start: maybe, key: maybe, problem: maybe,
    attributes: object({ type: maybe, clause: maybe, quote: maybe, status: maybe }),
  })),
  decision("which", "Do it", [...["create", "replace", "update", "end", "tell", "nothing"].map(planned), otherwise("e_unknown")]),

  relationship("drop", "End the link that names another document", LINK, "retire", { link: "nodes.plan.output.link" }, goesOn),
  decision("dropped", "Did it end?", [when("e_dropped", worked("drop")), otherwise("e_not_dropped")]),
  call("make", "Make the link", "${workflow:make_link}", undefined, [
    ["relations", tpl("{{ [subject.record_id] }}")],
    ["version", ref("nodes.plan.output.version")],
    ["start", ref("nodes.plan.output.start")],
    ["key", ref("nodes.plan.output.key")],
    ...["type", "clause", "quote", "status"].map((name) => [name, said(name)]),
  ], goesOn),
  decision("made", "Is there a link?", [when("e_made", { "!!": [{ var: "nodes.make.output.link" }] }), otherwise("e_not_made")]),

  relationship("change", "Change the link", LINK, "update", {
    link: "nodes.plan.output.link",
    attributes: { type: said("type"), clause: said("clause"), quote: said("quote"), status: said("status") },
  }, goesOn),
  decision("changed", "Was it changed?", [when("e_changed", worked("change")), otherwise("e_not_changed")]),

  relationship("retire", "End the link", LINK, "retire", { link: "nodes.plan.output.link" }, goesOn),
  decision("retired", "Did the link end?", [when("e_retired", worked("retire")), otherwise("e_not_retired")]),

  write("clear", "Empty the problem", [bind("move_problem", lit(null))]),
  write("tell", "Say what is missing", [bind("move_problem", ref("nodes.plan.output.problem"))]),
  write("refused", "Say that a step was refused", [bind("move_problem", lit(
    'A step of the move was refused. Another relation may say the same: end one of the two. "Link" may hold something that is no id: empty it. The last runs of "Carry a relation" and "Make a link" on this record say which step it was. Do not retry a run: set "Move asked at" to now.',
  ))]),
  end("done", "Done"),
], edges(
  ["e_start", "start", "spell"], ["e_target", "spell", "target"], ["e_links", "target", "links"], ["e_plan", "links", "plan"], ["e_which", "plan", "which"],
  ["e_create", "which", "make"], ["e_replace", "which", "drop"], ["e_update", "which", "change"], ["e_end", "which", "retire"],
  ["e_tell", "which", "tell"], ["e_nothing", "which", "clear"], ["e_unknown", "which", "refused"],
  ["e_drop", "drop", "dropped"], ["e_dropped", "dropped", "make"], ["e_not_dropped", "dropped", "refused"],
  ["e_make", "make", "made"], ["e_made", "made", "done"], ["e_not_made", "made", "refused"],
  ["e_change", "change", "changed"], ["e_changed", "changed", "clear"], ["e_not_changed", "changed", "refused"],
  ["e_retire", "retire", "retired"], ["e_retired", "retired", "clear"], ["e_not_retired", "retired", "refused"],
  ["e_cleared", "clear", "done"], ["e_told", "tell", "done"], ["e_refused", "refused", "done"],
));

export const workflows = {
  number_documents: workflow("number_documents", "Number the documents",
    "Gives a page of documents their number in one spelling. Start it again until it finds none.",
    INITIATOR, restricted("support_group_id"), graph("Number the documents", numbering, chain(numbering))),
  ask_to_move: workflow("ask_to_move", "Ask for a page of relations", "Asks for the move of the oldest relations that have no link and no problem.",
    account, NOBODY, graph("Ask for a page of relations", asking, chain(asking))),
  make_link: workflow("make_link", "Make a link", "Makes the link of one old relation and writes its id on the relation, or does neither.",
    account, NOBODY, making,
    object({ relations: list(text), version, start: text, key: text, type: text, clause: maybe, quote: maybe, status: text })),
  carry_relation: workflow("carry_relation", "Carry a relation", "Brings the link of one old relation to what the relation says now.",
    account, NOBODY, carrying),
  ask_again: workflow("ask_again", "Ask for the moved relations again",
    "Asks again for a page of the relations that have a link. Start it again with the same time until it finds none.",
    INITIATOR, restricted("support_group_id"), graph("Ask for the moved relations again", askingAgain, chain(askingAgain)),
    object({ before: { type: "string", format: "date-time", title: "Not asked for since" } })),
  compare_relations: workflow("compare_relations", "Compare relations and links",
    "Says for one type which live relations and live links do not say the same.",
    INITIATOR, restricted("support_group_id"), graph("Compare relations and links", comparing, chain(comparing)),
    object({ type: { type: "string", title: "Type", oneOf: [
      { const: "amends", title: "Amends" }, { const: "replaces", title: "Replaces" },
      { const: "revokes", title: "Revokes" }, { const: "refers_to", title: "Refers to" } ] } })),
};

const changed = (field) => ({ in: [field, { var: "event.changed" }] });

export const triggers = {
  ask_to_move: {
    workflow: "ask_to_move",
    kind: "schedule",
    enabled: false,
    config: { cron: "*/5 * * * *", timezone: "${param:timezone}", input_template: {} },
  },
  carry_relation: {
    workflow: "carry_relation",
    kind: "entity_record",
    enabled: false,
    config: {
      entity_id: RELATION,
      change_kind: "updated",
      // Not link_id and move_problem: the workflow writes those two itself.
      filter: { or: ["source", "target", "target_number", "type", "clause", "quote", "status", "ended_at", "move_asked_at"].map(changed) },
      input_mappings: [],
      // A paused run keeps its place, so that no newer run goes before it.
      group: { by: { kind: "record" }, hold_while_waiting: true },
    },
  },
};
