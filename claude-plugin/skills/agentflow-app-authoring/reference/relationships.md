# Links between records, and `config/relationships/<key>.json`

## Which kind of link

| The link | Use | Because |
|---|---|---|
| a record has one other record, or a short list of them (a case has a customer) | a `reference` or `reference_list` field (`entities.md`, "Fields") | people pick it on the form; views, filters, rules, formulas, rollups and dashboards read it, and its `inverse_key` lists the records from the other side |
| the link has data of its own that people or steps read, list, filter or edit (a contact's role in a case, with a start date) | an entity of its own with two `reference` fields and the data as fields | it is a record like any other: it has access, views, rules and steps |
| the app's workflows only record the link, and nothing in the app, its workflows included, ever asks about it | a relationship, on this page | the step keeps one live link between two records, limits how many a record may have, and keeps ended links |

**A workflow that must know something about the link needs a linking entity**, even when no person ever lists the
links. With a relationship, no step can:

- change one attribute and keep the others, unless the run is given the others too: an `update` writes them all anew;
- ask whether two records are linked, for example to answer "there was nothing to end";
- count a record's links, or tell the person which limit refused a new one.

A step can do all of this with a linking entity. It finds a link with a search and updates one field of it. To check a
limit, search with a `limit` above the maximum you allow (10 records come back when you set none, and never a total) and
test `nodes.<id>.output.returnedCount`; two runs at the same moment can both pass such a check. To keep ended links,
give the entity a status or an end date. A `natural_key` over the two references keeps one record for each pair, ended
or not, so link the pair again with an `upsert`. It writes only the fields you bind, so bind the status back to live and
the end date to `lit(null)`; a stage model on the entity must allow that move.

**Take a reference field or a linking entity unless you are sure of the third row.** No view, filter, rule, formula,
rollup or dashboard reads a relationship, no step looks one up, and an app's module has no operation that lists them.
No screen shows one; the assistant can tell a person about it, in an organization
that has turned context graph queries on. A reference field already makes
a relationship of its own: do not declare a second one for it.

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
  way round. `maximum` is a whole number from 1, or `null` (or left out) for no limit; a link past it fails the step. Write
  `minimum` as `0`: nothing refuses a record that has fewer.
- **`attribute_schema`** (optional): the data a link carries. Each attribute has a `title` and is text (`string`, or
  with `format` `date` or `date-time`), a `number`, a `boolean`, one option (`string` with `oneOf` or `enum`) or
  several (`array`, whose `items` name the options). There are no whole-number, nested or record attributes.
  `x-order` lists the keys in the order to show them. AgentFlow checks that the attributes a step writes are declared
  and the `required` ones present, never that a value has its type or is one of the options: check that in the workflow.
- **`deprecated: true`** marks the relationship as one the app no longer uses; steps can still write it. An admin then
  removes it for good on the installed app's page, which is refused while a published workflow names it, so ship the
  release that marks it without the steps that wrote it.

## The step

`relationship(id, name, key, operation, options, settings?)` writes an `entity_relationship` step. `operation` is `"create"`,
`"update"` or `"retire"`:

```js
relationship("link", "Link the contact", "case_contact", "create", {
  start: "subject.record_id",
  end: "input.contact",
  attributes: { role: ref("input.role") },
})
```

- **`start`, `end`**: each a context path to a record's id, as a string, or `ref(...)` or `tpl(...)`. The start is a
  record of `start_entity` and the end one of `end_entity`; the other way round fails the step.
- **`attributes`** (not on a `retire`): attribute key to `ref(...)`, `tpl(...)` or `lit(...)`. `build` refuses one the relationship does not
  declare, and a create or update that leaves out a required one. A required attribute that is null or missing at
  run time fails the step; empty text passes.
- **`captureTo`**: a path under `vars.` or `input.` that keeps the output.
- **`expectedUpdatedAt`** (`update` and `retire`): the time the link was last written, as RFC 3339 text; the step fails
  when the link was written since, or when the value is not such a time. The step's output does not carry that time, so
  leave it out unless something outside the app gives it to you: without it the last write wins.
- **`idempotencyKey`**: text that replaces the key a repeated run of the same step is recognised by. Leave it out: a
  `create` returns the live link whatever the key, and an `update` writes the same attributes again. It does not make a
  `retire` safe to repeat: one whose link is already retired fails.
- **`settings`**, the last argument: the step's settings, such as
  `{ error_handling: { strategy: "continue" } }` for a `retire` that may find no link (`workflows.md`, "When a step
  fails"). The run then goes on, unless access was refused or the link's history could not be recorded, which still stop it, and
  `nodes.<id>.output.relationshipId` is there only when the step worked. Any other failure looks the same as no link, so
  let that branch say the link could not be ended, never "there was nothing to end".

The helper writes the step's `relationshipTypeKey` as `${relationship:<key>}`, the one member that takes that reference.

What each operation does:

| `operation` | Does | When it cannot |
|---|---|---|
| `create` | links the two records; when a live link of this relationship already joins them, returns that one with `created: false` and **leaves its attributes as they are** | past a `maximum`, the step fails with `STEP_FAILED`, and the run, once its retries are spent, with `RUN_TICK_FAILED`; the step's message names `RELATIONSHIP_CARDINALITY_EXCEEDED`, but an installed app's run shows no message (`pitfalls.md`), so nobody learns which limit it was |
| `update` | writes the live link's attributes **all anew**: one you do not bind is removed, not kept, and `build` refuses only a missing required one. Take every attribute from the run's input | no live link between the two records: the step fails |
| `retire` | ends the live link and keeps it as history; a later `create` makes a new one | no live link: the step fails |

The output is `nodes.<id>.output.relationshipId`, `.created` (true only for a new link), `.lifecycle`, `.typeKey`,
`.startRecordId` and `.endRecordId`. To set the attributes whether or not the link exists, `create`, then branch on
`created` and `update` when it is `false`, binding every attribute in both.

**Access.** The run's account needs `update` on **both** end entities, on the two records: grant it to the people who
start an `INITIATOR` workflow, or to the service principal (`access.md`). It needs `read` too when a step compares or
orders two `x-entity` inputs, as above. An end in another package's entity needs
`"access": "write"` for `entity:<key>` in that package's `requires.packages` entry (`manifest.md`). The step runs in a For Each body and in an all-or-nothing graph.

**Another app's relationship.** A step names a relationship of its own package only: AgentFlow refuses a manifest that
declares access to another package's, so listing one in `exports` helps no one, and `build` refuses it. To link another
app's records, declare a relationship of your own whose ends are the entities it exports (`${dep:<package id>#entity:<key>}`).

`examples/` has no app with a relationship.

## After the first install

- **Fixed for good**: the key, both ends, `cardinality` and `allow_self_reference`. An attribute cannot be removed,
  change its type, or the options or their order (an option's title may change), or become required or optional, and a new attribute must be optional. The upgrade's plan
  refuses such a change. To change one, declare a second relationship under a new key and move the steps to it.
- **An app whose relationship was ever used cannot be undone**, only detached: links are never deleted, retired ones
  included. Tell your org admin before they try the app in an organization they want to clear; a sandbox
  organization is the place for that.
