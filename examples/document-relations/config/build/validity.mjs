import {
  NOBODY, bind, code, edges, end, flt, graph, lit, ref, relationship, search, servicePrincipal, start, tpl, updateEach, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const DOCUMENT = "${entity:document}";
const RELATION = "${relationship:document_relation}";
const MOST = 5000;

const object = (properties, required) => ({ type: "object", additionalProperties: false, properties, required });
const list = (items) => ({ type: "array", items });
const maybe = (title) => ({ type: ["string", "null"], title });

// Both workflows end with these steps, so the two cannot work the validity out differently.
const validity = (key, name, description, { before, documents, inputs }) => {
  const steps = [
    ...before,
    search("documents", "Read the documents", DOCUMENT, documents, { fields: ["validity"], limit: MOST }),
    relationship("links", "Find what was approved about them", "document_relation", "find", {
      end: tpl("{{ nodes.documents.output.records | map(attribute='id') | list }}"),
      where: [flt("status", "eq", lit("approved")), flt("type", "in", lit(["amends", "replaces", "revokes"]))],
      limit: MOST,
    }),
    code("work_out", "Work the validity out", "code/validity.js", [
      ["documents", ref("nodes.documents.output.records")],
      ["more_documents", ref("nodes.documents.output.hasMore")],
      ["links", ref("nodes.links.output.links")],
      ["total", ref("nodes.links.output.total")],
    ], object({ items: list(object({ id: { type: "string" }, validity: { type: "string" } }, ["id", "validity"])) }, ["items"])),
    updateEach("write", "Write what differs", DOCUMENT, "nodes.work_out.output.items", "item.id", [bind("validity", ref("item.validity"))]),
    end("done", "Done"),
  ];
  const joins = steps.slice(1).map((step, i) => [`e_${step.id}`, steps[i].id, step.id]);
  return workflow(key, name, description, servicePrincipal("automation_principal_id"), NOBODY, graph(name, steps, edges(...joins)), inputs);
};

export const workflows = {
  validity_on_change: validity("validity_on_change", "Work out the validity after a change",
    "Works out again which documents are in force when the relations that end at them change.", {
      before: [
        start({ subject: RELATION, params: true }),
        code("touched", "Which documents?", "code/touched.js", [
          ["events", ref("input.events")],
          ["document", ref("input.document")],
          ["previous", ref("input.previous")],
        ], object({ documents: list({ type: "string" }) }, ["documents"])),
      ],
      documents: [flt("id", "in", ref("nodes.touched.output.documents"))],
      inputs: object({
        document: maybe("The document it names"),
        previous: maybe("The document it left"),
        events: { type: "array", title: "Every change of the batch", items: { type: "object" } },
      }, []),
    }),
  validity_all: validity("validity_all", "Work out every validity", "Works out again which documents are in force, for all of them.", {
    before: [start()],
    documents: [],
  }),
};

const changed = (field) => ({ in: [field, { var: "event.changed" }] });

export const triggers = {
  validity_on_change: {
    workflow: "validity_on_change",
    kind: "entity_record",
    enabled: false,
    config: {
      entity_id: RELATION,
      change_kind: "updated",
      filter: { or: ["status", "type", "link_end", "link_ended_at"].map(changed) },
      input_mappings: [
        { from: "event.link_end", to: "document" },
        { from: "event.event.previous.link_end", to: "previous" },
      ],
      group: { by: { kind: "field", field: "link_end_key" }, linger_ms: 5000, max_batch: 200 },
    },
  },
  validity_all: {
    workflow: "validity_all",
    kind: "schedule",
    enabled: false,
    config: { cron: "0 2 * * *", timezone: "${param:timezone}", input_template: {} },
  },
};
