# A worked example: documents that amend each other

`examples/document-relations` in the SDK is a small app whose documents amend, replace and revoke each other. A document may cite one that is not filed yet. The link waits for it, and joins it when somebody files it. Each document says whether it is still in force. This page goes through the parts that hold a decision. Each block names the file it is from and is a piece of it. The rules behind the parts are in `relationships.md`.

The app needs AgentFlow `v0.38.0` or newer, the first release that holds links in views and triggers. An older build that reports the same platform month refuses this package at upload with `PACKAGE_MANIFEST_INVALID`, because of its views. A package that has only a tile, a trigger or a Start step over links is taken there, and then refused at install with no reason.

## Six workflows, and who they run as

| Workflow | Started by | Runs as | Writes |
|---|---|---|---|
| `file_document` | a person | that person | a document, or its number |
| `record_citations` | a person, about a document | that person | new links |
| `review_relation` | a person, with a link's id | that person | one link |
| `ask_about_document` | a person, about a document | that person | nothing |
| `validity_on_change` | a trigger on the links | the service principal | the documents' `validity` |
| `validity_all` | a schedule | the service principal | the documents' `validity` |

- **What a person starts runs as that person**, so nobody files, cites or reads more than their own access allows.
- **The validity needs an account that reads every document.** A find leaves out each link with a document that its account may not read. With such an account the answer is wrong, and nothing fails. So the package grants the group `read`, `list`, `create` and `update` on all documents, and the parameter's help tells the admin to put the principal in the group.
- **Only these two workflows write `validity`.**

## The document

A document keeps its `number` as people write it, and `number_key`, the same number in one spelling. `number_key` is the entity's `natural_key`, so two documents cannot have one number, and the links go by it.

```json config/entities/document.json
"rules": [
  { "key": "kept_by_workflows", "name": "Written by the app", "message": "File a document or correct its number with the app, not here",
    "condition": { "join": "and", "leaves": [
      { "kind": "write", "write": { "op": "changed_any", "fields": ["number", "number_key", "validity"] } },
      { "kind": "write", "write": { "op": "actor", "negate": true, "test": { "kind": "is_app_run" } } }
    ] } }
],
```

- **Why the rule.** A number typed by hand fills no `number_key`, and no link would ever find that document. The rule refuses it, and a `validity` typed by hand too. It holds on a new record as well, so a document is only made by `file_document`. That is also why the entity has no create form.
- **A document in the trash frees its number.** Once another document has the number, the first cannot be restored: `ENTITY_NATURAL_KEY_CONFLICT`. Correct the other one's number first.

## The link

```json config/relationships/document_relation.json
"identity": ["type", "clause"],
"end_match": { "field": "number_key" },
```

- **`end_match`** lets a link name its document by number, before that document is there.
- **`identity`** lets one document amend another in clause 4 and replace it in clause 7. `quote` and `status` are not in it, because they describe a link and do not make it another one.
- **`status` is `pending`, `approved` or `refused`.** A refused link is a live link with that status. It is not ended, so reading the same document again finds it and does not ask the reviewer twice.

## One spelling for every number

A link's number is compared exactly. So one file makes the spelling, and both workflows that write a number use it: `file_document` for the document's own, `record_citations` for the ones it cites. It takes a list too, `texts`, which only the move at the end of this page uses.

```js config/code/spelling.js
// The one spelling of a number or a clause: NFC, one case, single spaces, none at the ends.
function spell(text) {
  return String(text ?? "").normalize("NFC").toUpperCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

function main(inputs) {
  if ("number" in inputs) return { key: spell(inputs.number) };
  if ("texts" in inputs) return { keys: inputs.texts.map(spell) };

  const own = "own_number" in inputs ? spell(inputs.own_number) : "";
  const given = "citations" in inputs ? inputs.citations : [];
  const kept = new Map();
  for (const citation of given ?? []) {
    const number = spell(citation.number);
    if (number === "" || number === own) continue;
    // No clause is null: an empty text would be a value of its own in the relation's identity.
    const clause = spell(citation.clause) || null;
    const quote = String(citation.quote ?? "").trim() || null;
    const same = JSON.stringify([number, citation.type, clause]);
    if (!kept.has(same)) kept.set(same, { number, type: citation.type, clause, quote });
  }
  return { citations: [...kept.values()] };
}
```

It leaves an invisible character inside a number as it is, such as a soft hyphen or a zero-width space: two such numbers look alike and stay two.

The two steps declare different inputs, and reading one that a step did not declare throws. So the file asks `"number" in inputs` first.

## Filing a document

`file_document` looks for the number before it writes. A write that meets another document's key is tried again until its retries are spent, and then the run fails with `ENTITY_NATURAL_KEY_CONFLICT`, which does not say which document has the number. This way the run ends with a sentence and the other document's id.

```js config/build/documents.mjs
// A write that meets the key of another document is tried again, then fails without saying which document has it, so look first.
search("holder", "Who has the number?", DOCUMENT, [flt("number_key", "eq", ref("nodes.spell.output.key"))], { limit: 1 }),
setvar("compare", "Is it another document?", [
  ["taken", tpl("{{ nodes.holder.output.returnedCount > 0 and nodes.holder.output.records[0].id != input.document }}")],
]),
```

The look is no lock. Two people who file one number at the same moment can both pass it, and one of the two runs then fails.

The same workflow corrects a number, when it is started with the id of a document. The links that named the old number leave the document, and the ones that name the new one join it, within about 10 seconds, or longer behind a large import. No step does that.

## Recording what a document cites

The input is a list of at most 500 citations. Three helpers write its schema:

```js config/build/documents.mjs
const input = (properties, required) => ({ type: "object", additionalProperties: false, properties, required });
const text = (title, maxLength) => ({ type: "string", title, maxLength });
const maybe = (title, maxLength) => ({ type: ["string", "null"], title, ...(maxLength && { maxLength }) });
```

```js config/build/documents.mjs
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
```

- **Why 500 citations of these lengths.** A quote of 500 characters holds an ordinary sentence of a legal text. A Code step may return at most 1 MiB, and one that returns more fails, so the longest full list must fit. A Vietnamese letter with its marks takes up to three bytes. If you make a text longer, make the list smaller.
- **Send a longer list in parts.** Start the workflow once for each part. A citation that is in two parts makes one link.
- **One text that is too long refuses the whole start** (`400 SUBMISSION_VALIDATION`), so cut it before you start the workflow.
- **`file_document` takes a number of the same length**, because no link could name a longer one.

The body of the For Each is one step:

```js config/build/documents.mjs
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
```

- **The person needs no access to the cited document**, and is not told whether it is there.
- **Every link starts as `pending`**, and is approved by an update. A trigger hears `created` or `updated`, never both. With no link approved at birth, one trigger on `updated` hears all that matters.
- **It only adds.** A create that meets the same live link leaves it as it is, its `status` too, so reading a document twice does no harm. A wrong citation is refused, not ended. End one only when it is gone from the text, because the next reading makes an ended one again.

## Reviewing a link

```js config/build/documents.mjs
relationship("approve", "Approve it", "document_relation", "update", { link: "input.link", attributes: { status: lit("approved") } }),
relationship("refuse", "Refuse it", "document_relation", "update", { link: "input.link", attributes: { status: lit("refused") } }),
relationship("retire", "End it", "document_relation", "retire", { link: "input.link" }),
```

An update by `link` writes `status` alone and keeps the clause and the quote. A decision on a link that has ended since fails with `RELATIONSHIP_NOT_FOUND`, which a button over an old list can meet. These steps compare nothing, so when two people decide on one link at the same moment, the last one wins: `relationships.md`, "The step" (`expectedUpdatedAt`), has the comparison.

**A person gets here from a button of your module**, which lists the links to review and passes the link's id as the input. A record action, a batch or a hand start on a link does not exist. This example ships no module. The UI module skill's `records-api.md` has the list and the start of a workflow.

## Working out the validity

The four blocks of the build file are the whole file, in its order. It begins with what the rest uses:

```js config/build/validity.mjs
import {
  NOBODY, bind, code, edges, end, flt, graph, lit, ref, relationship, search, servicePrincipal, start, tpl, updateEach, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const DOCUMENT = "${entity:document}";
const RELATION = "${relationship:document_relation}";
const MOST = 5000;

const object = (properties, required) => ({ type: "object", additionalProperties: false, properties, required });
const list = (items) => ({ type: "array", items });
const maybe = (title) => ({ type: ["string", "null"], title });
```

The steps that work the validity out are the same in both workflows, so one function builds them:

```js config/build/validity.mjs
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
```

The search comes first, because a document may be gone by the time the run starts. Only the ones it returns are worked out, also those with no link left. One find then asks for all of them.

```js config/code/validity.js
// What counts more comes first.
const EFFECTS = [["revokes", "revoked"], ["replaces", "replaced"], ["amends", "amended"]];

function main(inputs) {
  // Half an answer is a wrong one, so the run fails instead.
  if (inputs.more_documents) throw new Error("there are more documents than one search returns");
  if (inputs.total > inputs.links.length) throw new Error("there are more relations than one find returns");

  const types = new Map();
  for (const link of inputs.links) {
    // A document can come to cite itself, when its number is corrected to one that it cites.
    if (link.startRecordId === link.endRecordId) continue;
    if (!types.has(link.endRecordId)) types.set(link.endRecordId, new Set());
    types.get(link.endRecordId).add(link.attributes.type);
  }
  const validityOf = (id) => EFFECTS.find(([type]) => types.get(id)?.has(type))?.[1] ?? "in_force";
  return {
    items: inputs.documents
      .map(({ id, validity }) => ({ id, was: validity, validity: validityOf(id) }))
      .filter(({ was, validity }) => was !== validity)
      .map(({ id, validity }) => ({ id, validity })),
  };
}
```

- **It is worked out from the links each time**, and never set back to a remembered value. When one of two amendments ends, the other still counts.
- **It goes one level.** The validity follows the approved links that end at the document. When an amending document is itself revoked, the document it amended stays amended.
- **A link of a document to itself counts for nothing.** One comes about when a document's number is corrected to one that it cites.
- **Only what differs is written**, by one `updateEach`.

The two workflows differ in what comes before those steps. `validity_all` takes every document. `validity_on_change` takes the ones whose links changed. Its trigger, below, gathers changes, and a run gets the mapped inputs of every one of them as `input.events`. `input.document` and `input.previous` are the newest change's alone, and so is the run's subject. So the first step reads the list, and the closed input schema declares `events` beside the two, which may be `null`:

```js config/build/validity.mjs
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
```

```js config/code/touched.js
// The documents a batch of changed relations is about: the ones they name now and the ones they left.
function main(inputs) {
  const changes = inputs.events ?? [{ document: inputs.document, previous: inputs.previous }];
  const ids = changes.flatMap((change) => [change.document, change.previous]);
  return { documents: [...new Set(ids.filter(Boolean))] };
}
```

A link that waits has no document. A batch of such links gives an empty list, for which the search and the find return nothing, and the run ends well.

The trigger of `validity_on_change` passes when one of four fields changed, whatever it changed to:

```js config/build/validity.mjs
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
```

- **By the change, not by the value.** A filter for a `status` that became `approved` would miss the link that is refused after it was approved, the one that ended, and the one that went to another document. A filter that only compares `status` with `approved` reads the link as it is after the change. It misses the refused one too, and starts a run when only the quote changed.
- **Both ends.** When a number is corrected, a link leaves one document and may join another. Both need a new answer.
- **Grouped by the number a link names.** The first change of a number waits 5 seconds for others (`linger_ms`), and one run takes them all. Changes that come while that run works wait for the next one. A batch holds at most 200 changes: 5,000 links that change at once are at least 25 runs.

## Why there is a nightly run too

`validity_all` does the same for every document. It puts right what the trigger cannot:

- **Nothing tells the trigger that the document a link starts from was deleted or restored.** The link does not change, but it stops counting, or counts again.
- **Two runs can meet on one document.** A group is one number and not one document. A corrected number can start a run for the old number and one for the new, and the older answer may be written last.
- **A run can write nothing.** The inputs of a batch are readable as a whole or not at all. When one of the citing documents went to the trash before the run read them, it finds no document to work out. When a document it works out goes to the trash before the write, the run fails.
- **A trigger hears nothing from before it was on.** Turning a schedule on starts nothing either. An administrator who does not want to wait for the night starts `validity_all` by hand, before turning its trigger on: a workflow whose trigger is on cannot be started by hand. Its start access is `NOBODY`, so that takes the permission `workflow.start.any`, which the built-in administrator role has.

The nightly run can write an older answer too, when a link changes and its own run ends between the nightly run's read and its write. The next change or the next night puts it right.

They are two workflows because a workflow has one trigger. `validity_all` reads at most 5,000 documents and 5,000 approved links, and fails above that. Split it then by a field that every document has, or add a part for the documents where the field is empty. Otherwise those are left out, and nothing fails.

## What people see

The relationship ships two lists, and the dashboard shows each in a list tile:

```json config/relationships/document_relation.json
{ "key": "missing", "name": "Not in the repository", "type": "grid",
  "columns": ["link_end_key", "link_start", "type", "clause", "status"],
  "filters": [{ "field": "link_waiting", "op": "eq", "value": true }, { "field": "status", "op": "ne", "value": "refused" },
              { "field": "link_ended_at", "op": "is_empty" }],
  "sort": { "key": "updated_at", "dir": "desc" } }
```

- **A chart counts the approved links by `type`.** Its filter also asks that `link_ended_at` is empty, because an ended link keeps its status and would be counted.
- **A list and a tile leave out the links whose documents the person may not read.** So two people can see two counts, and both are right.
- **`validity` tells more than the links do.** Everyone who reads a document learns that something revoked it, also when they may not read what did. Recommend that the organization secures the field (`recommendedSecured`; a package cannot secure one), or accept that. Once it is secured, both validity workflows pause until the service principal has a field security profile that reads and updates it (`access.md`).
- **The agent answers from the links.** The step of `ask_about_document` lists `document_relation` under `relationships`, so the agent can say which document amended this one and in which clause.

## Move links out of an entity of your own

An app may keep its relations as records of an entity of its own, from before it had links. `examples/relationship-move` in the SDK moves them into the relationship above while people go on working. The old entity `relation` has a `source`, a `target` that may be empty, a `target_number` as people typed it, `type`, `clause`, `quote`, `status` and `ended_at`. The move takes five steps, and three of them begin with a release. It makes no link twice and brings no ended one back.

To stop it, turn off `ask_to_move` and leave `carry_relation` on, so that every change a person makes still reaches the link. Turn `ask_to_move` on again to go on. A change made while `carry_relation` was off is not delivered later. Step 3 goes over every moved relation once more, and finds it.

The package needs platform `2028.03` and a deployment that knows `end_match`: an older build that reports the same month refuses it at upload with `PACKAGE_BODY_INVALID`. It has no view, tile or trigger over links. The release of step 4 has them, and some deployments that take this package refuse that one (`relationships.md`, "The platform month"). So before step 1, `lint` a package that has a view of links against the deployment, or you may have to stop half way.

**Before you start, count the documents that share a number.** Count over the numbers in one spelling, because `AB 1` and `ab  1` look like two in an export. Export the documents, and give the numbers to `main({ texts: [...] })` of the example's `spelling.js`: what comes twice in its `keys` is shared.

- **None do:** the number is the key, as in the example.
- **The number and something else tell them apart**, such as the issuer or the year: put those fields into the key and into `end_match` too. Every citation must then give all of them.
- **Some are real copies:** they stay without `number_key`, so no link joins them.

Decide this first. An `end_match` cannot be changed after the release that adds it.

### 1. A release that adds, and changes nothing people read

It adds:

- **on `document`:** `number_key`, with a `natural_key` on it, and `number_problem`;
- **on `relation`:** `link_id`, with a `natural_key` on it, `move_problem` and `move_asked_at`;
- **the relationship**, and the six workflows of the example with their two triggers;
- **a second group parameter** for the automation account alone, with `update` on `relation`. The account stays in the people's group too, which gives it the rest. Step 4 takes `update` from the people, and the account must keep it.

Before the install an administrator puts the account into both groups: setup is refused with `APP_SETUP_INCOMPLETE` until it is in them. A run whose account loses that access later pauses, or leaves a text in `move_problem` when that happens in the middle of the run.

After the install:

1. **Wait for the two keys.** AgentFlow builds a key over existing records in the background. The entity's page shows under **Identity keys** that it is still indexing. When a key you declare has values already and two records share one, the page says how many values block the key and shows the records.
2. **Keep the copies out.** Write a word into the `number_problem` of each document that no link should join.
3. **A person starts `number_documents`, again and again, until a run ends with `found: 0`.** Each run takes 200 documents. It writes `number_key`, or says in `number_problem` why a document gets none. The run is theirs, so they must be able to read and change every document. A run fails when somebody changes one of its documents meanwhile. The next start looks again.
4. **An administrator turns on `carry_relation`, and tries it on one relation:** set its `move_asked_at` to now. It gets a `link_id`, or a `move_problem`, or its run says what is wrong.
5. **Then turn on `ask_to_move`.**

Start `number_documents` again for the documents that people file during the move. From step 4 the app's own workflows must write `number_key`.

To have a document read again, correct its number and empty `number_problem`, and `number_key` if it has one. Start `number_documents`, and then `ask_again` as in step 3. The links to that document still name the old number, and they would join another document that gets it.

You know that this step is done when `number_documents` finds nothing, and every document in the view **Number problems** is one that you want no link to join.

### 2. The move

`ask_to_move` runs every five minutes. It takes the 200 oldest live relations with neither a link nor a problem, and writes the time on each, so 5,000 relations take about two hours. That change starts `carry_relation`. So does every change that a person makes to a relation:

```js config/build/move.mjs
entity_id: RELATION,
change_kind: "updated",
// Not link_id and move_problem: the workflow writes those two itself.
filter: { or: ["source", "target", "target_number", "type", "clause", "quote", "status", "ended_at", "move_asked_at"].map(changed) },
input_mappings: [],
// A paused run keeps its place, so that no newer run goes before it.
group: { by: { kind: "record" }, hold_while_waiting: true },
```

It is a trigger, because people edit by hand. The relation stays the truth until step 4, and its link follows it.

`carry_relation` reads the relation as it is now and the link that `link_id` names. `plan.js` then says what is needed. An ended relation needs its link ended, if it has a live one. For a live relation:

```js config/code/plan.js
if (!live) return answer("create", { key });
if (link.startRecordId !== relation.source || link.endKey !== key) return answer("replace", { key });
const same = Object.entries(attributes).every(([name, value]) => (link.attributes[name] ?? null) === value);
return answer(same ? "nothing" : "update", { key });
```

`key` is the `number_key` of the target. Without a target it is `target_number`, brought to the same spelling as the documents' numbers.

A new link is made by `make_link`, an all-or-nothing workflow that `carry_relation` calls:

```js config/build/move.mjs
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
```

- **The link and its id on the relation are written together or not at all.** A link that its relation does not name would be one that nobody ends.
- **A relation that cannot move says why in `move_problem`**, unless the run itself failed (below). What `plan.js` can see gets its own sentence, such as a target without a number. A step that was refused leaves a fixed text that sends you to the runs. A fault that has passed lands there too.
- **The installed app's page lists those runs too**, under **Needs attention**, as **Inputs this app may not read**: the step after a refused one cannot read what that one answered. Put the relation right as below, and an administrator acknowledges the entry. Another such run opens it again. The entry also says **Fails in a coming update**: an AgentFlow release that does this will fail such a run before it writes `move_problem`. Finish the move before you install that release.

Put the cause right, then set `move_asked_at` to now. Do not retry a run. A retried run of `make_link` is refused again, because the text in `move_problem` was a write to the relation too. A retried run of `carry_relation` keeps what its finished steps worked out, so it can write what the relation said before. A change to the relation itself starts a run too. A run that works empties `move_problem`.

**When `found` does not fall, look at the runs of `carry_relation`.** A paused run keeps its place, and everything you ask for that relation waits behind it. A run that waits at **Make the link** is paused too, which is ordinary. When it stays so, open the run it started: that one is stopped.

- **Paused because an access is missing:** give the access, then resume the run that was refused it, which can be the one of `make_link` (`POST /instances/{id}/authorization/resume`). It takes the permission `instance.admin`, and each run is resumed by itself. The run of `ask_to_move` pauses for the same reason: resume it too.
- **Paused by an operator, or because the app was disabled:** resume it. What people changed since then has a run of its own after it, except what they changed while the app was disabled. `ask_again` finds that for a relation that has a link, as in step 3. For one in **Move problems** set `move_asked_at`.
- **Failed, with nothing in `move_problem`:** the run says why. `CODE_OUTPUT_TOO_LARGE` means a quote of several hundred thousand letters, which a step cannot hand on: shorten it.
- **Not worth resuming:** cancel the run of `carry_relation`, which cancels the one it started too. Then set `move_asked_at`.

**End an old relation, and do not delete it.** Nothing ends the link of a deleted one.

You know that this step is done when a run of `ask_to_move` ends with `found: 0`. Leave `ask_to_move` on, for the relations that people still add.

### 3. Go over everything once more, and compare

1. **Note the time. A person starts `ask_again` with it as `before`, again and again with the same time, until a run ends with `found: 0`.** Each run asks for up to 200 relations that have a link and were last asked for before that time, and for up to 200 that were never asked for. `carry_relation` writes only what differs.
2. **When the runs of `carry_relation` have ended, somebody who may read every document starts `compare_relations`, once for each type.** It counts the live relations that have a link and the live links, and gives the first 1,000 ids of whatever does not fit.

| What the run says | What to do |
|---|---|
| `relations_without_link` | Each one stands in the view **Move problems**, or still waits for its run. That view also holds any relation whose type the link does not have. Put it right, or give it up on purpose. |
| `different` | The link says something else than the relation, waits although the relation has a target, or cannot be found. Look at the relation's last run, put the cause right and set `move_asked_at`. A document in the trash hides its links: restore it first. |
| `links_without_relation` | Look at these last, when no type has a `different` relation. Write the ids down. `review_relation` ends them once step 4 is installed. |

`compare_relations` fails when there are more documents than one search returns, or more relations or links of the type. 5,000 is the limit. With long quotes it fails earlier, with `CODE_INPUT_TOO_LARGE`. Narrow the documents and the relations alike then, by an input of your own.

You know that this step is done when `different` is empty for every type, you have accepted what is left in **Move problems**, and you have written down every link that no relation names.

### 4. The release that moves the writers, the readers and the validity together

**There is no way back after this one.** From here people write links, and nothing carries those to the old relations. A run can still have failed since step 3, and left no text. So do step 3 once more right before the install, and install as soon as it is clean and `ask_to_move` ends with `found: 0`. In one release:

- **the workflows that wrote relations write links**, and the screens, lists and tiles read links;
- **the workflows that write documents fill `number_key`** in the one spelling. Without this, documents that are filed later never get their links, and no run fails. They write it as `file_document` does, and a rule keeps hands off `number`, as `file_document` and `kept_by_workflows` do above. Step 5 drops `number_documents`;
- **`create` and `update` on `relation` go from the people's group**, because a correction there would go over an approval made on the link. For the same reason this release drops `ask_again`;
- **the old validity's trigger goes**, and `validity_on_change` and `validity_all` come, as above.

End the links you wrote down, by their ids, with `review_relation`.

The new triggers arrive off. An administrator turns on `validity_on_change`, starts `validity_all` once by hand, and then turns its schedule on. The start by hand is needed because links that were moved as approved start nothing. It takes the permission `workflow.start.any`.

No trigger on links may be on before this step. The move raises `created` for each link, and `updated` for each one that joins its document later.

You know that this step is done when `validity_all` has ended well, and the documents say what they said before.

### 5. A later release that drops the old entity

It drops `relation` and the workflows of the move that are left, with their triggers. From then on people no longer see the old relations, those that were never moved included.

The upgrade deletes no record. The entity stays in the organization as retired, the app no longer reaches it, and the installed app's page lists it under **Retired objects**. It cannot be deleted there while it has records (`ENTITY_IN_USE`). An administrator archives it on the entity's own page.

A document that an old relation names still cannot be deleted, and the app no longer shows what holds it. An administrator first grants themselves `read`, `list` and `delete` on the retired entity, for the whole organization: the package's own grants went with the entity, and it never gave anybody `delete`. Then they find that relation among its records and delete it there.

You know that this step is done when the old entity stands under **Retired objects**, or is archived.

### Old relations that need care

| The old relation | What to do |
|---|---|
| Its target has no number | Give the document one, start `number_documents` and set `move_asked_at`. Do not make this link by `end`: a link by `end` and one by `endKey` are two links. |
| Another one has the same document, number, type and clause | They are one link. One of the two stands in **Move problems**. End that one. Or end the other one, and then set `move_asked_at` on the one in **Move problems**. |
| Two have exchanged their type or clause since they were moved | Each asks for the link that the other one has, and both stand in **Move problems**. Give the first a clause that nothing has, and let it move. Set `move_asked_at` on the second. When it has moved, give the first its right clause. |
| It ended before the move | It gets no link and stays in the old entity. If you want its history as a link, make it before `ask_to_move` is turned on: create the link, and retire it only when `created` is true. |
| Its type or status is not an option of the link | Correct it. Or add the option to the relationship in a release first, and to `plan.js` and the input of `compare_relations`. |
| It has a date or a reviewer of its own | Give the relationship attributes for them, and write them in `plan.js`, `make_link` and the step `change`. Compare them in `compare.js`. A link's `created_at` is the day of the move. |
