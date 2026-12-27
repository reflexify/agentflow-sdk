# Links between records, and `config/relationships/<key>.json`

## Which kind of link

| The link | Use | Because |
|---|---|---|
| a record has one other record, or a short list of them (a case has a customer) | a `reference` or `reference_list` field (`entities.md`, "Fields") | people pick it on the form; views, filters, rules, formulas, rollups and dashboards read it, and its `inverse_key` lists the records from the other side |
| people read, list, filter or edit the link itself, or something starts when it changes (a contact's role in a case, with a start date) | an entity of its own with two `reference` fields and the data as fields | it is a record like any other: it has access, views, rules and steps |
| only the app's workflows write the link and ask about it: which documents changed this one, how many, are these two linked | a relationship, on this page | a step makes, changes, ends, finds and counts links; the relationship keeps links apart, limits how many a record may have, and keeps ended ones |

**Only a workflow step reads or writes a relationship's links.** Nobody adds, changes or ends one by hand: AgentFlow has no screen and no API operation for it, whatever access a person has to the two records. No view, filter, rule, formula, rollup or dashboard reads one, no trigger starts on one, and an app's module has no operation that lists links. No screen shows one; the assistant can tell a person about it, in an organization that has turned context graph queries on. To show links in the app's module, a workflow finds them and writes what the screen needs on the record, which the module reads. It is as fresh as that run, and everyone who may read the record sees it, also a person who may not read the linked records: write only what they may all know. Screens, views and triggers over links are still to come, so do not design on them.

**So take a reference field or a linking entity when a person must see, filter or edit the link**, or when something must start as it changes. To keep ended links in a linking entity, give it a status or an end date. A `natural_key` over the two references keeps one record for each pair, ended or not, so link the pair again with an `upsert`. It writes only the fields you bind, so bind the status back to live and the end date to `lit(null)`; a stage model on the entity must allow that move.

A reference field already makes a relationship of its own: do not declare a second one for it. No step here writes or finds that one: read and write the field.

## The file

```json config
{
  "key": "case_contact",
  "display_name": "Case contact",
  "description": "A person involved in a case, and how.",
  "start_entity": "${entity:case}",
  "end_entity": "${entity:contact}",
  "cardinality": {
    "ends_per_start": { "minimum": 0, "maximum": null },
    "starts_per_end": { "minimum": 0, "maximum": null }
  },
  "attribute_schema": {
    "type": "object",
    "properties": {
      "role": { "type": "string", "title": "Role", "oneOf": [
        { "const": "customer", "title": "Customer" }, { "const": "witness", "title": "Witness" } ] },
      "since": { "type": "string", "format": "date", "title": "Since" }
    },
    "required": ["role"]
  }
}
```

A case and a contact have at most one live link here. To allow several between the same two records, add `identity`, below.

- **`start_entity`, `end_entity`**: an entity of the package, or one a required package exports (`${dep:…}`). Users,
  Groups and Units cannot be an end: use a reference field.
- **`allow_self_reference`**: `build` requires `true` when both ends are the same entity, and it is left out otherwise.
  It also lets a record be linked to itself, and the link from A to B and the one from B to A are two links. To refuse a
  self-link, or to record a pair once whichever way round it comes, work on the two ids before the link:
  1. Store them in a Set Variable step, `setvar("ids", "Read the two ids", [["a", ref("input.first")], ["b", ref("input.second")]])`.
     A `ref` stores the id, also of an input declared with `x-entity`, which a template would read as the whole record.
  2. In a second Set Variable step, compare them with `tpl("{{ vars.a == vars.b }}")` and test the result in a Decision
     (a Decision cannot compare two values itself: `workflows.md`, "To compare two values"), or order them with
     `tpl("{{ [vars.a, vars.b] | sort | first }}")` and `tpl("{{ [vars.a, vars.b] | sort | last }}")` and link those.

  With `x-entity` inputs the run also needs `read` on both records. When it cannot read one, or one is gone, both
  variables read as null in the second step: the comparison is then `true` for two different records, and the order is
  empty. Declare the two inputs as plain `string` ids to avoid that.
- **`cardinality`**: `ends_per_start` is how many end records one start record may have, `starts_per_end` the other
  way round. `maximum` is a whole number from 1, or `null` (or left out) for no limit; a link past it fails the step. It counts live links, so with `identity` two links between the same two records count as two. A link to a record in the trash still counts, because a restore brings it back; one to a record deleted for good does not. Write `minimum` as `0`: nothing refuses a record that has fewer.
- **`attribute_schema`** (optional): the data a link carries. Each attribute has a `title` and is text (`string`, or
  with `format` `date` or `date-time`), a `number`, a `boolean`, one option (`string` with `oneOf` or `enum`) or
  several (`array`, whose `items` name the options). There are no whole-number, nested or record attributes.
  `x-order` lists the keys in the order to show them. "What an attribute's value must be", below, says what a step may write.
  An attribute's key starts with a lowercase letter and holds lowercase letters, digits and `_`. **These keys are taken**: `id`,
  `metadata`, `owner`, `unit`, `created_at`, `updated_at`, `created_by`, `event`, `ref`, `record`, and every key that starts with
  `link_`. Neither `build` nor `lint` refuses one. The install does, and so does an upgrade that adds one: the setup page shows
  `APP_STEP_FAILED  relationship:<key> · RELATIONSHIP_ATTRIBUTE_RESERVED`, which does not say which attribute it is.
  Choose another key, for example `contact_owner` for `owner`.
- **`identity`** (optional): the attributes that tell two links between the same records apart. "Several links between the same two records", below.
- **`deprecated: true`** marks the relationship as one the app no longer uses; steps can still write it. An admin then
  removes it for good on the installed app's page, which is refused while a published workflow names it, so ship the
  release that marks it without the steps that wrote it.

### Several links between the same two records

Without `identity`, two records have at most one live link of a relationship. With it, they have one for each set of values of the attributes it names. A document can then amend another one in clause 4 and replace it in clause 7:

```json config
{
  "key": "document_relation",
  "display_name": "Document relation",
  "description": "A document that changes another one, and where.",
  "start_entity": "${entity:document}",
  "end_entity": "${entity:document}",
  "allow_self_reference": true,
  "cardinality": {
    "ends_per_start": { "minimum": 0, "maximum": null },
    "starts_per_end": { "minimum": 0, "maximum": null }
  },
  "attribute_schema": {
    "type": "object",
    "properties": {
      "type": { "type": "string", "title": "Type", "oneOf": [
        { "const": "amends", "title": "Amends" }, { "const": "replaces", "title": "Replaces" },
        { "const": "refers_to", "title": "Refers to" } ] },
      "clause": { "type": "string", "title": "Clause" },
      "remark": { "type": "string", "title": "Remark" }
    },
    "required": ["type"]
  },
  "identity": ["type", "clause"]
}
```

- **At most 8 attributes**, each a text, one option, a `boolean` or a date. `build` refuses a `number`, a `date-time` and several options, because one value of those can be written in more than one way.
- **It is fixed when the relationship is first installed**, the order of the names included. An app that needs another `identity` ships a new relationship under a new key ("After the first install", below). So decide it before the first release: name every attribute that makes two links different, and leave out what describes a link, such as a remark.
- **No value is a value of its own.** Two links between the same records that both leave `clause` out are one link.
- **Text is compared as it is written**, apart from spaces at its ends and the way an accent is encoded. `"Clause 4"` and `"clause 4"` are two links, and so are `"hòa"` and `"hoà"`, and a text with an invisible character in it. When people, a file or an agent supply the text, bring it to one form first, in a Code step for example. A find compares the stored text exactly, spaces at the ends and accents included, so a create can meet a link that a find for the same words does not return.
- **An update and a retire must name the link by its id**, since the two records no longer say which one is meant.

## The step

`relationship(id, name, key, operation, options, settings?)` writes an `entity_relationship` step. `operation` is one of four:

| `operation` | Does | Names its link by |
|---|---|---|
| `"create"` | links two records | `start` and `end` |
| `"update"` | changes a live link's attributes | `link`; or `start` and `end`, on a relationship without `identity` |
| `"retire"` | ends a live link and keeps it as history | the same |
| `"find"` | returns links and counts them, and writes nothing | at least one of `start`, `end` and `link` ("Finding links", below) |

```js
relationship("link", "Link the contact", "case_contact", "create", {
  start: "subject.record_id",
  end: "input.contact",
  attributes: { role: ref("input.role") },
})
```

- **`start`, `end`**: each a context path to a record's id, as a string, or `ref(...)` or `tpl(...)`. The start is a record of `start_entity` and the end one of `end_entity`; the other way round fails a step that writes.
- **`link`**: a context path to a link's id, or `ref(...)` or `tpl(...)`. The id is `nodes.<id>.output.relationshipId` of a create, or `links[].id` of a find.
- **`attributes`** (on a `create` and an `update`): attribute key to `ref(...)`, `tpl(...)` or `lit(...)`. `build` refuses one the relationship does not declare, and a create, or an update by `start` and `end`, that leaves out a required one. A value that does not fit its attribute fails the step at run time (below).
- **`captureTo`**: a path under `vars.` or `input.` that keeps the output.
- **`expectedUpdatedAt`** (`update` and `retire`): the time the link was last written, as RFC 3339 text, which a find returns as `links[].updatedAt`. The step fails when the link was written since, or when the value is not such a time. Without it the last write wins.
- **`idempotencyKey`** (not on a `find`): text that replaces the key a repeated run of the same step is recognised by. Leave it out: a `create` returns the live link whatever the key, and an `update` writes the same attributes again. It does not make a `retire` safe to repeat: one whose link is already retired fails.
- **`settings`**, the last argument: the step's settings, such as `{ error_handling: { strategy: "continue" } }` for a `retire` that may find no link (`workflows.md`, "When a step fails"). The run then goes on, unless access was refused or the link's history could not be recorded, which still stop it, and `nodes.<id>.output.relationshipId` is there only when the step worked. To know whether there is a link, find it first and branch on `total`; do not read it from a step that failed.

The helper writes the step's `relationshipTypeKey` as `${relationship:<key>}`, the one member that takes that reference.

### What an attribute's value must be

AgentFlow checks every value that a `create` or an `update` writes. One that does not fit fails the step, and no link is
written or changed. It converts nothing.

| Attribute | Its value |
|---|---|
| `string` | text; empty text passes |
| `number` | a number: `5`, never the text `"5"` |
| `boolean` | `true` or `false`, never the text `"true"` |
| `format: "date"` | a real day as `YYYY-MM-DD`: `"2026-12-25"`. Today is `tpl("{{ today() }}")`, in the organization's time zone. Not a date with a time, so not `NOW` |
| `format: "date-time"` | a day and time with an uppercase `T`, and `Z` or an offset: `"2026-12-25T10:00:00Z"`, `"2026-12-25T17:00:00+07:00"`. `NOW` fits; a time without a zone does not |
| one option | one of the declared `const` or `enum` values, never its title |
| several options | a list of declared values, none of them twice; an empty list passes |

`null` is no value, and so is empty text (`""`) for every kind but plain text. An optional attribute then has no value,
and a required one fails the step. So a form field that a person left empty is safe to bind to an optional attribute.

An installed app's run does not show which attribute was wrong. Give the workflow's input
the same type and options as the attribute, so that a wrong value is refused at the start. Check a value that an
agent, a Code step or another system made before you bind it.

### What a create, an update and a retire do

| Step | Does | When it cannot |
|---|---|---|
| `create` | links the two records. When a live link already joins them, with the same `identity` values where the relationship has an `identity`, it returns that one with `created: false` and **leaves its attributes as they are** | past a `maximum`, the step fails |
| `update` by `start` and `end` | writes the live link's attributes **all anew**: one you do not bind is removed, not kept, and `build` refuses only a missing required one | no live link between the two records: the step fails |
| `update` by `link` | writes **only the attributes you bind** and keeps the others; `lit(null)` clears one | no live link with that id, or a required attribute cleared: the step fails. So does an `identity` attribute changed to what another live link between the two records has |
| `retire`, by either | ends the live link and keeps it as history; a later `create` makes a new one | no live link: the step fails |

**Whether a failed step says why depends on its form.** A step that finds, names its link by `link`, or creates on a relationship with `identity` fails with a code of its own, which the run shows in an installed app too: `RELATIONSHIP_CARDINALITY_EXCEEDED` past a `maximum`, `RELATIONSHIP_NOT_FOUND` for no live link, `RELATIONSHIP_LINK_EXISTS` for the taken `identity`, `RELATIONSHIP_ATTRIBUTE_INVALID` or `RELATIONSHIP_ATTRIBUTE_REQUIRED` for a value. Any other create, update or retire is tried again until its retries are spent. Its step then shows `STEP_FAILED` and the run `RUN_TICK_FAILED`, with no text in an installed app (`pitfalls.md`), so nobody learns which limit or which value it was. A start or an end is the exception, in every step that writes: one that is empty or not an id shows `RELATIONSHIP_ENDPOINT_REQUIRED`, and one whose record is gone or of another entity `RELATIONSHIP_ENDPOINT_NOT_FOUND`.

The output is `nodes.<id>.output.relationshipId` (the link's id), `.created` (true only for a new link), `.lifecycle`, `.typeKey`, `.startRecordId` and `.endRecordId`.

### Changing or ending one link

```js
relationship("remark", "Write the remark", "document_relation", "update", {
  link: "input.link", attributes: { remark: ref("input.remark") },
}),
relationship("withdraw", "End the relation", "document_relation", "retire", { link: "input.link" }),
```

A `link` takes the place of `start` and `end`, never stands beside them, and is one id. To set an attribute whether or not the link exists, `create`, then branch on `created` and, when it is `false`, `update` with `link: "nodes.<id>.output.relationshipId"`. To end several links, find them and retire each in a For Each over `nodes.<id>.output.links`, with `link: "input.<itemAlias>.id"`. Give the find a `limit`: without one it returns 10 links, and the others stay live with no error. A For Each takes at most 1,000 items and fails before the first when there are more (`steps.md`), so set `limit: 1000` and, when `total` is greater than `returnedCount`, find and retire again.

**Before a find whose links you end, check each value its `where` compares with**, in a Decision. A value that resolves to nothing means what it means in a search: with `ne`, `not_in`, `contains`, `starts_with` or `ends_with` the find returns more links, not fewer, and the For Each then ends links that nobody meant. When the value is missing, take a branch that ends nothing.

**A link the run may not see is told as one that does not exist**: ended, of another relationship, with an end that is deleted or that the run's account may not read, or no link's id at all. All of them fail with `RELATIONSHIP_NOT_FOUND`.

### Finding links

A step answers "What changed this document?" by the end of the links. It returns the links themselves, and a search then reads the documents they start from:

```js
relationship("changes", "What changed this document?", "document_relation", "find", {
  end: "subject.record_id",
  where: [flt("type", "in", lit(["amends", "replaces"]))],
  sort: "created_at", limit: 50,
}),
search("documents", "The documents that changed it", "${entity:document}",
  [flt("id", "in", tpl("{{ nodes.changes.output.links | map(attribute='startRecordId') | list }}"))],
  { fields: ["title"], limit: 50 }),
end("done", "Done", undefined, {
  total: ref("nodes.changes.output.total"),
  links: ref("nodes.changes.output.links"),
  documents: ref("nodes.documents.output.records"),
}),
```

- **`start`, `end`, `link`**: at least one, and a link must meet every one you give. Each reads one id or a list of ids, at most 5,000. To ask whether two records are linked, give both `start` and `end` and test `total`.
- **An id that is not there fails the step; an empty list does not.** A path that resolves to nothing, or a list with one entry that is not an id, fails with `RELATIONSHIP_ENDPOINT_REQUIRED` (`RELATIONSHIP_NOT_FOUND` for `link`), because "no links" would be a wrong answer. An empty list finds no links. An id of the right form that names nothing finds none either, and so does a start and an end the wrong way round, with no error: check which side is which.
- **Leave out what you do not ask.** `build` refuses a `start`, `end` or `link` that is written but blank. In a step made in AgentFlow's designer or by hand, a blank one beside a bound one is not a condition: a find with a start and a blank end returns every link of that start.
- **`where`**: `flt(attribute, operator, value)`, all of which a link must meet. Only attributes, not the two records' fields. The operators and an empty value mean what they mean in a `search` step's filters (`steps.md`): `flt("type", "not_in", ref("vars.handled"))` with an empty list leaves nothing out, and a value that resolves to nothing never fails the step, so check one your answer depends on.
- **`ended`**: `"exclude"` (the default) finds live links, `"only"` ended ones, `"include"` both.
- **`sort`, `dir`, `limit`**: `sort` is `"updated_at"` (the default), `"created_at"` or an attribute; `dir` is `"desc"` (the default) or `"asc"`; `limit` is 1 to 5,000, and **10 when you leave it out**. `"updated_at"` orders by the time of the last change to the link, or by its `createdAt` when that is later. `links[].updatedAt` is always the time of the last change, the one `expectedUpdatedAt` is compared with, so two links can look out of order.

The output is:

- **`total`**: how many links match, whatever `limit` is. Count with this one.
- **`returnedCount`**: how many came back in `links`. When it is less than `total`, there is more: raise `limit` or narrow the find. There is no next page.
- **`links`**: each with `id`, `startRecordId`, `endRecordId`, `attributes` (one with no value is left out), `createdAt`, `updatedAt` and `endedAt` (`null` while it is live). It also holds `endKey`, always `null`, and `waiting`, always `false`: do not read them.

**It counts what the run may see**: a link counts only when the run's account may read both of its records, so two people can get two totals. An account that may read no record of one of the two entities parks the run instead. A find reads what is there now, also what an earlier step of the same all-or-nothing workflow wrote. Do not hold a limit with a find and a create after it: two runs at the same moment can both pass. Declare a `maximum`.

A find that takes more than 10 seconds fails at once with `SEARCH_QUERY_TIMEOUT`: name fewer records.

### Access

The run's account needs, on **both** end entities and for the two records: `read` for a `find`, `update` for a step that names `start` and `end`, and `read` and `update` for one that names a `link`. Grant it to the people who start an `INITIATOR` workflow, or to the service principal (`access.md`). It needs `read` too when a step compares or
orders two `x-entity` inputs, as above. An end in another package's entity needs `"access": "read"` for `entity:<key>` in that package's `requires.packages` entry when steps only find the links, and `"access": "write"` when one writes them (`manifest.md`). The step runs in a For Each body, in a loop and in an all-or-nothing graph.

**A test run** in AgentFlow's designer writes no link: it shows what a create, an update or a retire would write. It does not compare that with the links already there: a create of a link that exists shows `created: true`, and a step that a real run would refuse, because the link exists or a `maximum` is reached, shows success. A find reads the real links there, so it does not see one that an earlier step of the test run only showed.
A create that was only shown has no id either: its `relationshipId` is `null`, so a later step that names that link by `link` fails with `RELATIONSHIP_NOT_FOUND`, and the test run stops there, unless the step is set to `continue` after an error. On a relationship with `identity` the id is the only way to name a link, so a workflow that creates one and then changes or ends it cannot be test-run past that step. Try such a workflow in a sandbox organization.

**The platform month.** `identity`, `find` and `link` each need `2028.03`, which `build` raises `minPlatformVersion` to. A deployment that reports `2028.03` from before them refuses `identity` and `link`, and takes a `find` that it cannot run (`manifest.md`).

**Another app's relationship.** A step names a relationship of its own package only: AgentFlow refuses a manifest that
declares access to another package's, so listing one in `exports` helps no one, and `build` refuses it. To link another
app's records, declare a relationship of your own whose ends are the entities it exports (`${dep:<package id>#entity:<key>}`).

`examples/` has no app with a relationship.

## After the first install

- **Fixed for good**: the key, both ends, `cardinality`, `allow_self_reference` and `identity`. An attribute cannot be removed, change its type, or become required or optional, and a new attribute must be optional. An option of an attribute cannot be removed, nor its `const` changed. The upgrade's plan refuses such a change. To make one, declare a second relationship under a new key and move the steps to it. Links do not move with them.
- **What a release may change**: the names and titles, a new optional attribute, a new option anywhere in an attribute's list, and the options' order.
- **Another `identity` blocks the plan with `IDENTITY_IMMUTABLE`**, whatever the admin chooses on the setup page. So does adding one to a relationship that had none, or dropping it. Keep the old relationship as it was, mark it `deprecated` when nothing uses it, and ship the other `identity` as a relationship under a new key.
- **A relationship you stop shipping is marked as no longer used**, and its links stay. A later release may ship it again, with the same `identity` only.
- **The organization cannot add an option** to your relationship while the app is installed; it can change titles. Ask for the options before the release, or leave the attribute as text. After a detach it can add one. A reattach then shows a conflict on the relationship: "keep" holds the organization's version, and taking yours is refused, because it would remove an option (`ATTRIBUTE_CHOICES_REQUIRE_REPLACEMENT`), unless your release has that option too.
- **An app whose relationship was ever used cannot be undone**, only detached: links are never deleted, retired ones
  included. Tell your org admin before they try the app in an organization they want to clear; a sandbox
  organization is the place for that.
