# Links between records, and `config/relationships/<key>.json`

## Which kind of link

| The link | Use | Because |
|---|---|---|
| a record has one other record, or a short list of them (a case has a customer) | a `reference` or `reference_list` field (`entities.md`, "Fields") | people pick it on the form; views, filters, rules, formulas, rollups and dashboards read it, and its `inverse_key` lists the records from the other side |
| people edit the link by hand, or it needs rules, a form, comments or access of its own (a contact's role in a case, with a start date that people correct) | an entity of its own with two `reference` fields and the data as fields | it is a record like any other: it has a page, access, rules and steps |
| either record may be missing when the link is recorded (a text names two numbers, and neither is surely filed) | an entity of its own with both numbers as text and two optional `reference` fields ("When either record may be missing", below) | a relationship can wait for its end only |
| only the app's workflows write the link, and people, workflows and the app's module read it: which documents changed this one, how many, which links wait for a review | a relationship, on this page | a step makes, changes, ends, finds and counts links; views, dashboards and a screen of the module show and count them; a workflow can start when one changes; the relationship keeps links apart, limits how many a record may have, and keeps ended ones |

**Only a workflow step writes a relationship's links.** Nobody adds, changes or ends one by hand: AgentFlow has no screen and no API operation for it, whatever access a person has to the two records. A button in the module can start a workflow that does.

**The app's module reads them, for a person who may read both records of a link**, or the start of one that waits. A screen lists what one record is linked to with the SDK's `recordRelationships`. It lists, filters and counts the links of the relationship as records, such as those whose `status` is `pending`, by the id that `getAppObjects` gives for `relationship:<key>`. So a workflow has nothing to copy onto the record for the screen. Give the relationship an attribute for each thing a screen filters by. The UI module skill's `records-api.md`, "A record's links", has both. It takes an AgentFlow that has these reads, and no platform month says which one does. The app must be able to read both entities: its own it always can, and one of another package it lists in `requires.packages` with `"access": "read"` ("Access", below).

**The package can ship lists, figures and workflows over its links**: saved views and metrics in the relationship's file ("Views and metrics of links", below), dashboard tiles ("Links on a dashboard") and a trigger with a run about one link ("A workflow that a link starts"). They cover relationships of the package itself only.

**Nothing else uses links.** No form or rule reads one, no launcher entry or record action is about one, and global search does not hold them. The assistant can tell a person about them. Do not design on more than this. What to do instead:

- **A number of links.** No formula or rollup counts them. A screen counts with `totalRecords` over the links (`records-api.md`, "A record's links"), and a run with a find's `total`. For a number that a list of records shows or sorts by, let a workflow that a link starts write it into a field of the record, as the example does with the validity (`relationships-example.md`, "Working out the validity"). Everyone who reads the record then learns of links that they may not see. Mark the field `recommendedSecured`, so that the organization is asked to secure it (`access.md`, "Fields only some people may read"), or accept that. Once it is secured, the workflow's service principal needs a field security profile that lets it write the field.
- **Records by their links.** No view and no `search` step finds "documents that something replaced". Find the links, then search for the records by `id` ("Finding links", below), or keep a field that a workflow writes, as above.
- **The links on a record's page.** AgentFlow's own page of a record does not show them. Show them on a page of the module and open the records there with `record_page` (`entities.md`), or in a list tile ("Links on a dashboard").
- **Several values.** An attribute can hold several of its declared options. For several free values make one link for each, told apart by `identity`.
- **An attribute that you no longer need** stays declared, and no step writes it. A required one still needs a value on every `create`. For one of another type, add a new optional attribute and fill it with an `update` by `link`, or declare a new relationship.
- **A run that a person starts about a link.** Only a trigger makes a link the subject of a run. Give the workflow the link's id as an input, and start it from a button of the module, as the example does for a review (`relationships-example.md`, "Reviewing a link").
- **A link from a record that is not there yet.** Only the end can wait. When only one side can ever be missing, declare the relationship so that this side is its end. Choose the direction before the first release: the ends are fixed for good. When a notice says that a part you have is replaced by one that is not filed yet, the link goes from the old part to the new one. When either side may be missing, do not use a relationship ("When either record may be missing", below).

**A waiting link tells a little about a hidden record.** Someone who may read the start sees the link while it waits. When it disappears from their list, a record with that value has arrived that they may not read, or the link was ended.

**So take a reference field or a linking entity when a person must edit the link**, or must see it on AgentFlow's own page of the record. To keep ended links in a linking entity, give it a status or an end date. A `natural_key` over the two references keeps one record for each pair, ended or not, so link the pair again with an `upsert`. It writes only the fields you bind, so bind the status back to live and the end date to `lit(null)`; a stage model on the entity must allow that move.

**When either record may be missing**, or both, make the relation an entity of its own. Do not keep the early ones in a second place, to move them into links later: an answer that somebody gives during the move gets lost. The entity has:

- both numbers as text, written the way you match them (`first_number`, `second_number`), and the kind. Make all three `required`: a record with an empty field in a key is outside the key;
- a `natural_key` over these three, so that a second reading finds the first one;
- two `reference` fields to the records, `first` and `second`, neither of them required;
- a `status` whose default is `pending`, the remarks as a `list`, who recorded it and who decided;
- a rule with a negated `is_app_run`, so that only the app's workflows write it (`rules-and-stages.md`).

*Recording* saves step by step. Do not make it all-or-nothing (`"atomic"`): the others would not see the relation until its end.

1. An `upsert` by the key binds the two numbers and the kind, and nothing else. Two people who record the same relation at the same moment then get one record, and one that is decided keeps its answer. A `search` and a `create` would fail one of the two runs.
2. An `update` with `expect: { fields: { recorded_by: "" } }` writes who recorded it, the first time only. Another appends the remark (`listMode: "append"`).
3. For each of the two sides: a `search` by the number, a Decision, and only when it found a record an `update` of that one reference. Never bind both references in one step: a null empties one that the trigger has set meanwhile.

*A trigger on a new record* starts a workflow with two `updateMany` steps: one sets `first` where `first_number` is the new number and `first` is empty, the other does the same for `second`. Each side saves its own record first and looks for the other's afterwards, so one of the two always sees the other. The trigger arrives off, like every trigger, and does nothing for records filed before somebody turns it on: say so in the README. When a record's number can be corrected, a second workflow with the same steps starts on `updated` when `event.changed` holds the number.

A decision is one `update` with `expect: { fields: { status: "pending" } }`; when `.skipped` is true, somebody was faster. To follow a chain, use a `search` with `flt("second", "in", ref("vars.ids"))` and `limit: 5000` in place of the find, and fail when `hasMore` is true ("Following a chain of links to its end", below).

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
  Choose another key, for example `contact_owner` for `owner`. `build` does refuse a view, a metric, a tile, a trigger or a Start step over the links of such a relationship, because they are kept as no records.
- **`identity`** (optional): the attributes that tell two links between the same records apart. "Several links between the same two records", below.
- **`end_match`** (optional): the fields of the end entity by whose value a link may name its end, also before a record has that value. "Links that name a record by its number", below.
- **`views`, `metrics`** (optional): lists and figures over the links. "Views and metrics of links", below.
- **`deprecated: true`** marks the relationship as one the app no longer uses; steps can still write it. An admin then
  removes it for good on the installed app's page, which is refused while a published workflow names it, so ship the
  release that marks it without the steps that wrote it. Once it is removed, the app reads none of its links.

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

### Links that name a record by its number

A document cites another by its number, and the other may not be in AgentFlow yet. With `end_match` a link can name that number. It waits while no record has it, and gets its end when one does:

```json config
{
  "key": "document_citation",
  "display_name": "Cited document",
  "description": "A document that a document cites, by its number.",
  "start_entity": "${entity:document}",
  "end_entity": "${entity:document}",
  "allow_self_reference": true,
  "cardinality": {
    "ends_per_start": { "minimum": 0, "maximum": null },
    "starts_per_end": { "minimum": 0, "maximum": null }
  },
  "end_match": { "field": "number" }
}
```

- **The fields are one `natural_key` of the end entity**, all of its fields and no other, in any order. For a key of several, write `"end_match": { "fields": ["number", "issuer"] }`. So give the entity that `natural_key` first (`entities.md`).
- **Each is a `text`, `enum` or `date` field, and not `recommendedSecured`**, because a link shows the value. An admin cannot secure one while the relationship names it.
- **When the end entity is another package's**, list each of the fields under that entity in `requires.packages[].access`. `build` refuses one that is missing. The install refuses fields that are not a key of that entity.
- **No attribute may be named `waiting`**: a find asks by that word whether a link waits.
- **The value is matched exactly.** `"HD-2"`, `"hd-2"` and `"HD-2 "` are three values, and so are two encodings of one accented letter, which look alike. So store one spelling on both sides: trim the text, choose one case, and bring it to Unicode NFC, in a Code step for example, both before you save the record's field and before you pass `endKey`.
- **A link follows its value, not the record.** When the record's number is changed, or the record is deleted, the link waits again. It goes to the next record that gets the number. That takes about 10 seconds, or longer behind a large import. To tie a link to one record for good, name the record by `end`.
- **One link made by `end` and one made by `endKey` are two links**, also when both reach the same record. Choose one way for each relationship. Where both are there, an `update` or a `retire` by `start` and `end` fails with `RELATIONSHIP_LINK_AMBIGUOUS`: name the link by `link`.
- **A waiting link counts for a `maximum`** as any other link does.
- **It is fixed once it is set.** A release may add `end_match` to an installed relationship, and its links stay as they are. No release may change or drop it.

## The step

`relationship(id, name, key, operation, options, settings?)` writes an `entity_relationship` step. `operation` is one of four:

| `operation` | Does | Names its link by |
|---|---|---|
| `"create"` | links two records | `start` and `end`; or `start` and `endKey`, on a relationship with `end_match` |
| `"update"` | changes a live link's attributes | `link`; or `start` and `end`, on a relationship without `identity` |
| `"retire"` | ends a live link and keeps it as history | the same |
| `"find"` | returns links and counts them, and writes nothing | at least one of `start`, `end` (or `endKey`) and `link` ("Finding links", below) |

```js
relationship("link", "Link the contact", "case_contact", "create", {
  start: "subject.record_id",
  end: "input.contact",
  attributes: { role: ref("input.role") },
})
```

- **`start`, `end`**: each a context path to a record's id, as a string, or `ref(...)` or `tpl(...)`. The start is a record of `start_entity` and the end one of `end_entity`; the other way round fails a step that writes.
- **`endKey`** (on a `create` and a `find`, in place of `end`): the value of the `end_match`. For one field it is the value: `endKey: "input.number"`. For several it is an object with every one of them: `endKey: { number: "input.number", issuer: lit("city") }`. Each is a context path, `ref(...)`, `tpl(...)` or `lit(...)`. An empty value fails the step with `INTEGRATION_MISSING_KEY`. A value that no record can have fails it with `VALIDATION_ERROR`, on a `find` too, and no link is made: a number in place of text, an option the field does not have, or a date that is not a real day. So does a key longer than 1,000 bytes, all its fields and the marks around them together, even if a record has it: the value of a single field may be at most 996 bytes, and less when it holds `"` or `\`. A `create` with it takes no `idempotencyKey`.
- **`link`**: a context path to a link's id, or `ref(...)` or `tpl(...)`. The id is `nodes.<id>.output.relationshipId` of a create, or `links[].id` of a find.
- **`attributes`** (on a `create` and an `update`): attribute key to `ref(...)`, `tpl(...)` or `lit(...)`. `build` refuses one the relationship does not declare, and a create, or an update by `start` and `end`, that leaves out a required one. A value that does not fit its attribute fails the step at run time (below).
- **`captureTo`**: a path under `vars.` or `input.` that keeps the output.
- **`expectedUpdatedAt`** (`update` and `retire`): the time the link was last written, as RFC 3339 text, which a find returns as `links[].updatedAt` and the SDK's `recordRelationships` as `updated_at`. **Do not pass the `updated_at` of a link that was read as a record** (a records query, a view, the subject of a run): for some links it is a moment later, and the step then fails with `RELATIONSHIP_STALE_VERSION` though nobody changed the link. For a button in such a list, start the workflow with the link's id and what the person saw, such as the status. The workflow finds the link by its id and compares, in a Decision, `nodes.find.output.links.0.attributes.status` (with a dot: a condition does not read `links[0]`). When the find returns no link (it leaves out one that has ended) or the status is another one, go to an End whose output says so: a run that only ends looks like a success. Otherwise pass the find's time, `ref("nodes.find.output.links[0].updatedAt")`. When two people press at the same moment, both comparisons pass and the second step fails, with `RELATIONSHIP_STALE_VERSION`, or with `RELATIONSHIP_NOT_FOUND` when the first one ended the link. It can also fail though nobody decided: when a link that waits gets its record in that moment, or when the step is run again after a crash. So let the page read the link again when the run is over and show what stands, and say that the link has changed, not that somebody was faster. The step also fails when the value is not such a time. Without `expectedUpdatedAt` the last write wins.
- **`idempotencyKey`** (not on a `find`): text that replaces the key a repeated run of the same step is recognised by. Leave it out: a `create` returns the live link whatever the key, and an `update` writes the same attributes again, unless it has an `expectedUpdatedAt`, which its own first write has made old. It does not make a `retire` safe to repeat: one whose link is already retired fails.
- **`settings`**, the last argument: the step's settings, such as `{ error_handling: { strategy: "continue" } }` for a `retire` that may find no link (`workflows.md`, "When a step fails"). The run then goes on, unless access was refused or the link's history could not be recorded, which still stop it, and `nodes.<id>.output.relationshipId` is there only when the step worked. To know whether there is a link, find it first and branch on `total`; do not read it from a step that failed.

The helper writes the step's `relationshipTypeKey` as `${relationship:<key>}`. That reference is taken in these places only: a relationship step, the `relationships` of an agent or an Agent step (`agents-and-skills.md`), and as the `entity_id` of a tile, of the target a tile looks up (`transform.target`) or of a trigger, and the `subject` of a Start step (below). `build` refuses it anywhere else, an Entity Record step's entity and a `reference` field's target among them.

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

**Whether a failed step says why depends on its form.** A step that finds, that names its link by `link` or its end by `endKey`, that creates on a relationship with `identity`, or that updates or retires on one with `end_match` fails with a code of its own, which the run shows in an installed app too: `RELATIONSHIP_CARDINALITY_EXCEEDED` past a `maximum`, `RELATIONSHIP_NOT_FOUND` for no live link, `RELATIONSHIP_LINK_EXISTS` for the taken `identity`, `RELATIONSHIP_ATTRIBUTE_INVALID` or `RELATIONSHIP_ATTRIBUTE_REQUIRED` for a value. So adding `end_match` to a relationship changes what an update or a retire by `start` and `end` shows when it fails. Any other create, update or retire is tried again until its retries are spent. Its step then shows `STEP_FAILED` and the run `RUN_TICK_FAILED`, with no text in an installed app (`pitfalls.md`), so nobody learns which limit or which value it was. A start or an end is the exception, in every step that writes: one that is empty or not an id shows `RELATIONSHIP_ENDPOINT_REQUIRED`, and, on a `create`, one whose record is gone or of another entity `RELATIONSHIP_ENDPOINT_NOT_FOUND`. An `update` or a `retire` by `start` and `end` still works on a live link whose record is in the trash or was deleted for good, so a workflow can tidy up after a deletion. The run needs `update` on both entities as always, and a record in the trash must be one that it may update. A link made by `endKey` waits once its record is deleted, so name that one by `link`.

The output is `nodes.<id>.output.relationshipId` (the link's id), `.created` (true only for a new link), `.lifecycle`, `.typeKey`, `.startRecordId`, `.endRecordId` and `.waiting`. Only a `create` fills `.waiting`; after an `update` or a `retire` it is `null`. A `create` by `endKey` that finds no record with the value makes a link that waits: `waiting` is `true` and `endRecordId` is `null`. It says the same when a record has the value and the run's account may not read it. The same value again from the same start returns the live link, with `created: false`.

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
- **`links`**: each with `id`, `startRecordId`, `endRecordId`, `attributes` (one with no value is left out), `createdAt`, `updatedAt` and `endedAt` (`null` while it is live). It also holds `endKey`, the value the link names its end by (an object by field for a key of several, `null` for a link made by `end`), and `waiting`, `true` while no record has that value. A link that waits has a `null` `endRecordId`.

### Following a chain of links to its end

A find goes one level. To follow a chain through every level, put the find in a loop (`workflows.md`, "Sending work back: a loop"). A Set Variable before the loop holds the first ids, and the find reads them from `vars`. In the loop a Code step takes the new ids out of `links` and leaves out those already seen, a Set Variable keeps both lists, and a Decision goes back to the find while there are new ones. Give the find `limit: 5000`, and let the Code step fail when `total` is more than `returnedCount`: a find returns 10 links when `limit` is left out, and a chain that was cut looks finished. Without the list of those seen, two records that link to each other go round until the run fails with `LOOP_LIMIT_EXCEEDED`: a step completes at most 100 times in a run, unless the deployment allows more.

**When the walk marks the records it finds**, the mark comes after the loop, as one `updateMany` over all of them: a loop holds an `update` of one record and no `updateMany`, no For Each and no Call. A link made while the walk runs is then missed when the workflow which that link starts looks only at the record above it, because the mark is not there yet. Let that workflow follow the chain **upwards** instead, and look for the record that the walk starts from, such as the contract that ended. When it finds one, it walks down from the new link and marks what is below. Then either the walk down finds the link, or the walk up finds the record that ended. Neither workflow may be all-or-nothing (`"atomic"`): its writes would stay invisible to the other until its end.

### Finding links that wait

**On a relationship with `end_match` a find returns the links that wait too.** Ask for one kind with `waiting`, which takes `eq` and `ne` with `true` or `false`. This finds what a case cites and nobody has filed:

```js
relationship("missing", "What is not here yet", "document_citation", "find", {
  start: "subject.record_id", where: [flt("waiting", "eq", lit(true))], limit: 100,
}),
```

A For Each that reads `endRecordId` must leave the waiting ones out: ask for `flt("waiting", "eq", lit(false))`.

**It counts what the run may see**: a link counts only when the run's account may read both of its records, or the start of one that waits, so two people can get two totals. An account that may read no record of one of the two entities parks the run instead. A find reads what is there now, also what an earlier step of the same all-or-nothing workflow wrote. Do not hold a limit with a find and a create after it: two runs at the same moment can both pass. Declare a `maximum`.

A find that takes more than 10 seconds fails at once with `SEARCH_QUERY_TIMEOUT`: name fewer records.

### Access

The run's account needs, on **both** end entities and for the two records: `read` for a `find`, `update` for a step that names `start` and `end`, and `read` and `update` for one that names a `link`. A `create` by `endKey` needs `read` and `update` on the start and nothing on the end; on that relationship an `update` or a `retire` by `link` needs the same on the start, and `read` on the link's end only while it has one, when the link was made by `endKey`. A link that was made by `end`, such as one from before the relationship had an `end_match`, still needs `read` and `update` on both. Grant it to the people who start an `INITIATOR` workflow, or to the service principal (`access.md`). It needs `read` too when a step compares or
orders two `x-entity` inputs, as above. An end in another package's entity needs `"access": "read"` for `entity:<key>` in that package's `requires.packages` entry when steps only find the links, and `"access": "write"` when one writes them (`manifest.md`). On a relationship with `end_match`, `"access": "read"` on the end, with the fields of the `end_match` listed, is enough for a `create` by `endKey` and for an `update` or a `retire` by `link` of a link made by `endKey`. A link that was made by `end`, such as one from before the relationship had an `end_match`, still needs `write` on both ends. Build, lint and the plan cannot see which link a step will name: the run fails with `APP_CEILING_DENIED`. The step runs in a For Each body, in a loop and in an all-or-nothing graph.

**The app must read every field of an `end_match`.** When `ceiling.narrow` takes one of your own away, the app reads none of the relationship's links, and `lint` and the install plan name the field at each step that needs it (`ceiling_uncovered`).

**A test run** in AgentFlow's designer writes no link: it shows what a create, an update or a retire would write. It does not compare that with the links already there: a create of a link that exists shows `created: true`, and a step that a real run would refuse, because the link exists or a `maximum` is reached, shows success. A find reads the real links there, so it does not see one that an earlier step of the test run only showed.
A create that was only shown has no id either: its `relationshipId` is `null`, so a later step that names that link by `link` fails with `RELATIONSHIP_NOT_FOUND`, and the test run stops there, unless the step is set to `continue` after an error. On a relationship with `identity` the id is the only way to name a link, so a workflow that creates one and then changes or ends it cannot be test-run past that step. Try such a workflow in a sandbox organization.

**An agent that reads the links.** List the relationship on the agent or the Agent step
(`agents-and-skills.md`, "Following links between records"). It lists relationships of your package only, as a step does.

**Another app's relationship.** A step names a relationship of its own package only: AgentFlow refuses a manifest that
declares access to another package's, so listing one in `exports` helps no one, and `build` refuses it. To link another
app's records, declare a relationship of your own whose ends are the entities it exports (`${dep:<package id>#entity:<key>}`).

**A whole app with all of this** is `examples/document-relations` in the SDK: documents that amend, replace and revoke each other, with links that wait, a review, views, a tile, a trigger and an agent. `relationships-example.md` explains its parts.

**Links that you keep in an entity of your own** move into a relationship in five steps, while people go on working: `relationships-example.md`, "Move links out of an entity of your own".

## Views and metrics of links

A relationship's file takes `views` and `metrics` in the form an entity's file has (`entities.md`, "Views" and "Metrics"). These belong to `document_relation`, above:

```json config
{
  "views": [
    { "key": "all", "name": "Relations", "type": "grid",
      "columns": ["link_start", "type", "clause", "link_end", "link_end.status", "created_at", "link_ended_at"],
      "filters": [], "sort": { "key": "updated_at", "dir": "desc" },
      "config": {
        "presets": [
          { "id": "0190f8f4-0000-7000-8000-000000000501", "label": "Live", "rules": [{ "field": "link_ended_at", "op": "is_empty" }] }
        ],
        "summary": { "metric_ids": ["${entity_metric:relationship.document_relation/live}"] }
      } }
  ],
  "metrics": [
    { "key": "live", "label": "Live relations", "fn": "count", "filter": [{ "field": "link_ended_at", "op": "is_empty" }] }
  ]
}
```

They become `entity_view:relationship.document_relation/all` and `entity_metric:relationship.document_relation/live`, so a relationship and an entity of one key never clash. Everything of a link is a field:

| Field | Kind | What it holds |
|---|---|---|
| `link_start`, `link_end` | reference | the two records. `link_end.status` is a field of the end record, which a view takes in its `columns`, `filters` and `sort` |
| each attribute, by its key | as declared: text, date, date and time, number, yes/no, one option, several options | the attribute |
| `link_ended_at` | date and time | when the link ended; empty while it is live |
| `link_end_key` | text | the value the link names its end by. Only with `end_match` |
| `link_waiting` | yes/no | whether the link waits for its end. Only with `end_match` |
| `created_at`, `updated_at` | date and time | when the link was made, and when it last changed |
| `created_by`, `owner` | reference | always empty on a link. Do not show them or filter by them |

- **A view of links is a list.** Its `type` is `grid` or left out, and its `config` holds `presets` and `summary` only. `build` refuses any other: `a view of a relationship's links is a list: its type must be grid`. Nobody adds, edits or ends a link in it. Its start and its end lead to their records.
- **Ended links are in every list and every figure** until a filter leaves them out: `{ "field": "link_ended_at", "op": "is_empty" }`. `find`, `recordRelationships` and an agent's `get_entity_context` leave them out unless they are asked for; a view, a metric and a tile do not.
- **A quick filter and a metric's filter take the link's own fields only**, not `link_end.status`. In a tile, a filter goes through an end with `ref_filters` ("Links on a dashboard", below).
- **It is not sorted by `link_waiting`, nor by an attribute of several options.**
- **A view's `audience`** works as for an entity. No grant is made for links: a person sees those whose two records they may both read, and those that wait for the second when they may read the first.
- **A summary names the metric of the same relationship** as `${entity_metric:relationship.<key>/<metric>}`. No other place takes that reference: a tile follows a metric by its key.
- **For the missing records of an `end_match`**, filter `{ "field": "link_waiting", "op": "eq", "value": true }` with `link_ended_at` empty, and show `link_end_key`. A list that also holds links with an end shows both `link_end` and `link_end_key`: `link_end` is empty on a link that waits.

People see a view on the relationship's own page in AgentFlow's admin area, and in the list that a tile over the links opens. Neither is a place that an app's people go to by themselves, so name the view in a list tile.

## Links on a dashboard

A tile names the links with `${relationship:<key>}` where it would name an entity (`dashboards-and-launcher.md`). This goes in `config/dashboards/<key>.json`, beside its `key`, `name` and `description`:

```json config
{ "tiles": [
  { "kind": "number", "id": "0190f8f4-0000-7000-8000-000000000511", "label": "Live relations",
    "query": { "entity_id": "${relationship:document_relation}",
      "measures": [{ "id": "0190f8f4-0000-7000-8000-000000000512", "metric": "live", "primary": true }] },
    "position": { "row": 0, "col": 0, "w": 6, "h": 5 } },
  { "kind": "chart", "id": "0190f8f4-0000-7000-8000-000000000513", "label": "Changes to documents in force", "chart": "bar",
    "query": { "entity_id": "${relationship:document_relation}",
      "measures": [{ "id": "0190f8f4-0000-7000-8000-000000000514", "fn": "count", "primary": true }],
      "filter": { "ref_filters": [{ "ref_field": "link_end", "target_field": "status", "op": "eq", "value": "in_force" }] } },
    "split_by": { "field": "type" },
    "position": { "row": 0, "col": 6, "w": 12, "h": 10 } },
  { "kind": "list", "id": "0190f8f4-0000-7000-8000-000000000515", "label": "All relations",
    "entity_id": "${relationship:document_relation}", "view_id": "${entity_view:relationship.document_relation/all}",
    "position": { "row": 10, "col": 0, "w": 24, "h": 10 } }
] }
```

- **A chart is split by a field of the link itself**: an attribute, an end, or a date with a `bucket`. It cannot be split by a field of an end, such as the kind of the document: `via` is refused. Filter through the end instead, with `ref_filters` as above. For such a split, give the relationship an attribute that the workflow fills when it makes the link.
- **A list tile names a view of the same links, and shows its own columns only.** A column that is a field of an end, such as `link_end.status` in the view above, shows on the relationship's page and is left out of the tile. What the reader of a dashboard needs has to be a field of the link: an attribute, or the end itself, which shows its record's name. On a dashboard in AgentFlow its rows open the record at the start. In a module that draws the tile with `af-tile`, the module opens it (the UI module skill's `records-api.md`, "Drawing a tile").
- **A person who may read no record of the start's entity sees such a tile as unavailable**, also one who may read the end. Someone who may read the start alone gets the tile with the links that wait, if there are any.
- **The launcher has no target for links.** Point an entry at the dashboard.

## A workflow that a link starts

A trigger of kind `entity_record` watches the links of a relationship of the package, and the run is about the link. This marks a document as replaced as soon as something replaces it, whichever workflow made the link:

```js
export const workflows = {
  mark_replaced: workflow("mark_replaced", "Mark a replaced document",
    "Marks a document as replaced when another one replaces it.",
    servicePrincipal("automation_principal_id"), NOBODY,
    graph("Mark a replaced document", [
      start({ subject: "${relationship:document_relation}", params: true }),
      update("mark", "Mark it as replaced", "${entity:document}", "input.document", [bind("status", lit("replaced"))]),
      relationship("note", "Note it on the link", "document_relation", "update", {
        link: "subject.record_id", attributes: { remark: lit("The document was marked as replaced.") },
      }),
      end("done", "Done"),
    ], edges(["e_start", "start", "mark"], ["e_note", "mark", "note"], ["e_done", "note", "done"])),
    { type: "object", additionalProperties: false, required: ["document"],
      properties: { document: { type: "string", title: "Document" } } }),
};

export const triggers = {
  document_replaced: {
    workflow: "mark_replaced",
    kind: "entity_record",
    enabled: false,
    config: {
      entity_id: "${relationship:document_relation}",
      change_kind: "created",
      filter: { "==": [{ var: "type" }, "replaces"] },
      input_mappings: [{ from: "event.link_end", to: "document" }],
    },
  },
};
```

- **Start with `start({ subject: "${relationship:<key>}" })`.** `subject.record_id` is the link's id, which a relationship step takes as `link`, and `subject.record.<field>` reads the link and its ends (`subject.record.link_start.title`). A run takes one link, never a set of them.
- **The mapped inputs are there as a whole or not at all.** The event names both ends, and the end a link has just left. When the run's account may not read one of these records, or one went to the trash after the event, every mapped input is empty, whichever you map. An end that was in the trash already does no harm. `subject.record` still reads the link when the account may read the records it has now, so take from there what the run cannot do without.
- **Only a trigger starts such a workflow**, or a workflow that calls it about the same link. A person, a record action, a module and the assistant cannot, so write `NOBODY` as its start access. It must run as a service principal, as every triggered workflow, and that account needs `read` on both entities, and on each one what its steps do there (`update` on both, for a step that names a `link`).
- **`change_kind` is `created` or `updated`.** A link is ended and never deleted, so `deleted` is refused. For the links that end:

  ```js
  config: {
    entity_id: "${relationship:document_relation}", change_kind: "updated", input_mappings: [],
    filter: { and: [{ in: ["link_ended_at", { var: "event.changed" }] }, { "!=": [{ var: "link_ended_at" }, null] }] },
  },
  ```

- **To keep something worked out from the links, watch every change that can alter it**, the end of a link included. Watch `updated`, and pass when one of the fields the answer depends on is in `event.changed`, `link_end` and `link_ended_at` among them. Do not leave ended links out: the record they pointed at needs a new answer too. A new link raises `created` alone, which this trigger does not hear. Let a link begin in a state that does not count, such as `pending`, or make a second workflow with a trigger on `created`. Nothing tells of a start record that was deleted or restored, so work everything out again once a night too (`relationships-example.md`, "Why there is a nightly run too"). Group by `link_end_key` with a `linger_ms`, or by `link_end` on a relationship without `end_match`. `link_end_key` groups by the text, so write it in one spelling on both sides. `relationships-example.md`, "Working out the validity", has the trigger and the workflow.
- **A link that waits has no `link_end`.** On a relationship with `end_match`, map `event.link_end` to an input that is optional and may be `null`. A workflow that needs the end record needs two triggers, because a link gets its end in one of two ways. When a record has the value already, the link raises `created` alone, with its end in it. When it has to wait, it raises `updated` once a record gets the value, and again when its end is another record later. A workflow has one trigger, so make two workflows with one helper:

  ```js
  const citation = (key, name) => workflow(key, name, "Marks a cited document as in force.",
    servicePrincipal("automation_principal_id"), NOBODY,
    graph(name, [
      start({ subject: "${relationship:document_citation}", params: true }),
      update("mark", "Mark it as in force", "${entity:document}", "input.document", [bind("status", lit("in_force"))]),
      end("done", "Done"),
    ], edges(["e_start", "start", "mark"], ["e_done", "mark", "done"])),
    { type: "object", additionalProperties: false, required: ["document"],
      properties: { document: { type: "string", title: "Document" } } });

  const onCitation = (workflow, change_kind, filter) => ({
    workflow, kind: "entity_record", enabled: false,
    config: { entity_id: "${relationship:document_citation}", change_kind, filter,
      input_mappings: [{ from: "event.link_end", to: "document" }] },
  });
  const hasEnd = { "!=": [{ var: "link_end" }, null] };

  export const workflows = {
    cited_at_once: citation("cited_at_once", "A citation of a document that is here"),
    cited_later: citation("cited_later", "A citation whose document arrived"),
  };
  export const triggers = {
    cited_at_once: onCitation("cited_at_once", "created", hasEnd),
    cited_later: onCitation("cited_later", "updated",
      { and: [{ in: ["link_end", { var: "event.changed" }] }, hasEnd] }),
  };
  ```

  Without the test of `event.changed`, the second would start again at every later change of a link that has its end.
- **One record can start many runs.** When a document arrives that a thousand links wait for, each of them raises an event. Group such a trigger by `link_end_key` (`workflows.md`, "Triggers"). The run then gets the mapped inputs of every link as `input.events`, and only the newest link as its subject, so read the list (`relationships-example.md`, "Working out the validity"), and declare `events` in an `inputSchema` that is closed: on an older release such a schema without it installs, and every grouped run fails. `group` takes a reference, a text, one option or a number, and not a date or a yes/no field.
- **A step that changes the link raises `updated` too.** The example watches `created`, so its own remark starts nothing. A trigger on `updated` whose workflow writes the link needs a filter that stops it.
- **It arrives off**, as every trigger does.

## The platform month

`identity`, `end_match`, `find`, `link` and `endKey`, `views` and `metrics` of a relationship, and a tile, a trigger or a Start step over its links need `2028.03`, which `build` raises `minPlatformVersion` to. A deployment can report `2028.03` and not have them. `manifest.md`, "Member by member", says under `minPlatformVersion` what it then refuses, and what it takes and cannot run.

## After the first install

- **Fixed for good**: the key, both ends, `cardinality`, `allow_self_reference` and `identity`. An attribute cannot be removed, change its type, or become required or optional, and a new attribute must be optional. An option of an attribute cannot be removed, nor its `const` changed. The upgrade's plan refuses such a change. To make one, declare a second relationship under a new key and move the steps to it. Links do not move with them.
- **What a release may change**: the names and titles, a new optional attribute, a new option anywhere in an attribute's list, and the options' order.
- **Another `identity` blocks the plan with `IDENTITY_IMMUTABLE`**, whatever the admin chooses on the setup page. So does adding one to a relationship that had none, or dropping it. Keep the old relationship as it was, mark it `deprecated` when nothing uses it, and ship the other `identity` as a relationship under a new key.
- **A release may add `end_match`, and never change or drop it.** Adding it leaves the links there are as they were. An admin who keeps the organization's version of the relationship gets it all the same, and the plan says so. The plan fails with `END_MATCH_SECURED` when the organization secured one of the fields since: an admin takes the securing off, or your release names another key. After that, a release with another one, or without one, is blocked with `END_MATCH_IMMUTABLE`; the same fields in another order are no change. The organization can add one itself while your app is detached, and a reattach is then blocked the same way. Ship a release that declares that same `end_match`; the message names its fields.
- **A relationship you stop shipping is marked as no longer used**, and its links stay. A later release may ship it again, with the same `identity` and `end_match` only.
- **A view or a metric that a release drops is retired, not deleted.** An admin removes each on the **Retired objects** card of the installed app's page. Removing the relationship there takes neither its views nor its metrics: they stay on the card until each is removed.
- **The organization cannot add an option** to your relationship while the app is installed; it can change titles. Ask for the options before the release, or leave the attribute as text. After a detach it can add one. A reattach then shows a conflict on the relationship: "keep" holds the organization's version, and taking yours is refused, because it would remove an option (`ATTRIBUTE_CHOICES_REQUIRE_REPLACEMENT`), unless your release has that option too.
- **An app whose relationship was ever used cannot be undone**, only detached: links are never deleted, retired ones
  and ones that wait included. The undo is also refused while something of the organization's own is over the app's links, such as a view, a metric, a dashboard tile, a stats block or a trigger. The refusal is `409 APP_UNDO_INELIGIBLE` and names a few of the things in the way; the installed app's page lists them all. Tell your org admin before they try the app in an organization they want to clear; a sandbox
  organization is the place for that.
