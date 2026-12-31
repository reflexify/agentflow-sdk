import {
  INITIATOR, bind, code, create, decision, edges, end, flt, graph, lit, node, otherwise, ref, relationship, restricted, search, setvar, start,
  tpl, update, when, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const DOCUMENT = "${entity:document}";

const input = (properties, required) => ({ type: "object", additionalProperties: false, properties, required });
const text = (title, maxLength) => ({ type: "string", title, maxLength });
const maybe = (title, maxLength) => ({ type: ["string", "null"], title, ...(maxLength && { maxLength }) });
const list = (items) => ({ type: "array", items });

const byPeople = (key, name, description, steps, joins, schema) =>
  workflow(key, name, description, INITIATOR, restricted("support_group_id"), graph(name, steps, edges(...joins)), schema);

const TYPES = ["amends", "replaces", "revokes", "refers_to"];
const NUMBER_LENGTH = 60;
// 500 citations of the longest texts, at three bytes a letter, stay under the 1 MiB a Code step may return.
const CITATIONS = {
  type: "array", title: "Citations", maxItems: 500, items: input({
    number: maybe("Number", NUMBER_LENGTH),
    type: { type: "string", title: "Type", enum: TYPES },
    clause: maybe("Clause", 60),
    quote: maybe("Quote", 500),
  }, ["type"]),
};

// The body of the loop: one relation, which names the other document by its number.
const recordOne = {
  schemaVersion: "1.0", start: "one", end: ["recorded"],
  nodes: [
    node("one", "Citation", "start", {}),
    relationship("record", "Record the relation", "document_relation", "create", {
      start: "parent.subject.record_id",
      endKey: "input.citation.number",
      attributes: {
        type: ref("input.citation.type"),
        clause: ref("input.citation.clause"),
        quote: ref("input.citation.quote"),
        status: lit("pending"),
      },
    }),
    node("recorded", "Recorded", "end", {}),
  ],
  edges: edges(["e_one", "one", "record"], ["e_recorded", "record", "recorded"]),
};

export const workflows = {
  file_document: byPeople("file_document", "File a document", "Files a document, or corrects the number of one that is here.", [
    start({ params: true }),
    code("spell", "Bring the number to one spelling", "code/spelling.js", [["number", ref("input.number")]],
      input({ key: { type: "string" } }, ["key"])),
    decision("numbered", "Is there a number?", [when("e_numbered", { "!!": [{ var: "nodes.spell.output.key" }] }), otherwise("e_no_number")]),
    // A write that meets the key of another document is tried again, then fails without saying which document has it, so look first.
    search("holder", "Who has the number?", DOCUMENT, [flt("number_key", "eq", ref("nodes.spell.output.key"))], { limit: 1 }),
    setvar("compare", "Is it another document?", [
      ["taken", tpl("{{ nodes.holder.output.returnedCount > 0 and nodes.holder.output.records[0].id != input.document }}")],
    ]),
    decision("which", "File it or correct it?", [
      when("e_taken", { "==": [{ var: "vars.taken" }, true] }),
      when("e_correct", { "!!": [{ var: "input.document" }] }),
      otherwise("e_file"),
    ]),
    create("file", "File the document", DOCUMENT, [
      bind("number", ref("input.number")),
      bind("number_key", ref("nodes.spell.output.key")),
      bind("title", ref("input.title")),
      bind("kind", ref("input.kind")),
    ]),
    update("correct", "Correct the number", DOCUMENT, "input.document", [
      bind("number", ref("input.number")),
      bind("number_key", ref("nodes.spell.output.key")),
    ]),
    end("filed", "Filed", "filed", { document: ref("nodes.file.output.record.id") }),
    end("corrected", "Corrected", "corrected", { document: ref("input.document") }),
    end("no_number", "No number", "no_number", { message: lit("The number is empty, so nothing was written.") }),
    end("number_taken", "The number is taken", "number_taken", {
      message: lit("Another document has this number, so nothing was written."),
      document: ref("nodes.holder.output.records[0].id"),
    }),
  ], [
    ["e_start", "start", "spell"],
    ["e_spelled", "spell", "numbered"],
    ["e_no_number", "numbered", "no_number"],
    ["e_numbered", "numbered", "holder"],
    ["e_holder", "holder", "compare"],
    ["e_compared", "compare", "which"],
    ["e_taken", "which", "number_taken"],
    ["e_correct", "which", "correct"],
    ["e_file", "which", "file"],
    ["e_filed", "file", "filed"],
    ["e_corrected", "correct", "corrected"],
  ], input({
    document: maybe("The document whose number is corrected; none files a new one"),
    number: text("Number", NUMBER_LENGTH),
    title: maybe("Title", 500),
    kind: { type: ["string", "null"], title: "Kind", enum: ["regulation", "decision", "notice", null] },
  }, ["number"])),

  record_citations: byPeople("record_citations", "Record what a document cites",
    "Records a relation to review for each document that a document cites, also one that is not here yet.", [
      start({ subject: DOCUMENT, params: true }),
      code("spell", "Bring the citations to one spelling", "code/spelling.js", [
        ["citations", ref("input.citations")],
        ["own_number", ref("subject.record.number_key")],
      ], input({
        citations: list(input({
          number: { type: "string" }, type: { type: "string", enum: TYPES }, clause: { type: ["string", "null"] }, quote: { type: ["string", "null"] },
        }, ["number", "type", "clause", "quote"])),
      }, ["citations"])),
      node("each", "Record each one", "for_each", {
        listSource: "nodes.spell.output.citations", itemAlias: "citation", mode: "parallel", concurrency: 5,
        continueOnItemFailure: true, failOnItemFailure: true, body: recordOne,
      }),
      end("done", "Recorded"),
    ], [["e_start", "start", "spell"], ["e_spelled", "spell", "each"], ["e_done", "each", "done"]],
    input({ citations: CITATIONS }, ["citations"])),

  review_relation: byPeople("review_relation", "Review a relation", "Approves, refuses or ends one relation between two documents.", [
    start({ params: true }),
    decision("which", "What was decided?", [
      when("e_approve", { "==": [{ var: "input.decision" }, "approve"] }),
      when("e_end", { "==": [{ var: "input.decision" }, "end"] }),
      otherwise("e_refuse"),
    ]),
    relationship("approve", "Approve it", "document_relation", "update", { link: "input.link", attributes: { status: lit("approved") } }),
    relationship("refuse", "Refuse it", "document_relation", "update", { link: "input.link", attributes: { status: lit("refused") } }),
    relationship("retire", "End it", "document_relation", "retire", { link: "input.link" }),
    end("done", "Done"),
  ], [
    ["e_start", "start", "which"],
    ["e_approve", "which", "approve"],
    ["e_refuse", "which", "refuse"],
    ["e_end", "which", "retire"],
    ["e_approved", "approve", "done"],
    ["e_refused", "refuse", "done"],
    ["e_ended", "retire", "done"],
  ], input({
    link: text("The relation's id", 36),
    decision: { type: "string", title: "Decision", enum: ["approve", "refuse", "end"] },
  }, ["link", "decision"])),

  ask_about_document: byPeople("ask_about_document", "Ask about a document",
    "Answers a question about a document, and says which documents amended, replaced or revoked it.", [
      start({ subject: DOCUMENT, params: true }),
      node("ask", "Answer", "agent", {
        systemPrompt:
          "You answer questions about one document. Before you answer, ask for the incoming links of its record: they say which " +
          "documents amend, replace or revoke it. Count only links whose status is approved. If one amends, replaces or revokes the " +
          "document, say so first, with the other document's number and the clause. Say when you cannot tell.",
        model: "${param:support_model}",
        relationships: ["${relationship:document_relation}"],
        promptTemplate:
          "The document is record {{ subject.record_id }}, number {{ subject.record.number }}, title {{ subject.record.title }}. " +
          "Question: {{ input.question }}",
      }),
      end("done", "Answered", undefined, { answer: ref("nodes.ask.output.text") }),
    ], [["e_start", "start", "ask"], ["e_done", "ask", "done"]],
    input({ question: text("Question", 2000) }, ["question"])),
};
