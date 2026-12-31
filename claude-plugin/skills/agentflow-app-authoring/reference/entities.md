# An entity file: `config/entities/<key>.json`

One file per entity. The file name, without `.json`, equals `key`. `name`, `fields`, `views` and `access` are
required; a file without one is refused with a location (`entities/note.json#/views: an array of views`).
Access, rules, stage models and work have their own reference files; `source` and an extension of another package's sourced entity are at the end of this one.

| Member | Meaning |
|---|---|
| `key` | the entity key; equals the file name |
| `name`, `description`, `icon`, `accent` | carried as written (not translated) |
| `icon`, `accent` (values) | `icon` is one of the 40 names listed under `icon` in `dashboards-and-launcher.md`; `accent` is `sky`, `amber`, `emerald`, `violet`, `orange`, `rose`, `indigo`, `teal`, `cyan` or `slate`. Anything else installs: an unknown `icon` draws the database icon, an unknown `accent` slate. A deployment older than the release that added the gear, `settings`, does not know it and draws the database icon |
| `fields` | the fields, in display order |
| `natural_key` | the field sets that identify a record; `[]` for none |
| `seed` | records the install creates, once per natural key (below, "Starter records: `seed`") |
| `display_field` | the field shown as the record's title: a scalar field the file declares ("The display field", below) |
| `views` | the record lists |
| `metrics` | the entity's metric catalogue: figures its views' summaries show and its dashboards' tiles follow by key (below, "Metrics") |
| `create_form` | the form for creating a record |
| `access` | `{ "mode", "grants" }`: see `access.md` |
| `conversation` | declares the entity a conversation (below); write `null` for any other entity |
| `rules`, `stage_model` | see `rules-and-stages.md` |
| `work` | see `work.md` |
| `record_page` | the page of the package's UI module where the entity's records open, such as `"/articles/{{ record_id }}"` (below, "The page its records open at") |
| `document` | `{ "extract_fields"?, "context_fields"? }`: each record holds one file that AgentFlow reads; see `work.md`, "`document`: one file per record, read for you" |
| `source` | fills the entity from a synced stream; its records are then read-only (below) |
| `requires_unit_classification` | `true` files every record in an organizational unit: the platform adds a read-only `unit` field, and a grant may scope to a person's unit (below, "Records filed in a unit"). A boolean; anything else is refused at `/requires_unit_classification` |

A conversation is declared on the thread entity. It names the entity whose records are its messages, the
reference field on them that points at the thread (`via`), and the message fields that play each role; each
`speakers` value is `user`, `assistant` or `exclude`, and `attachments` is optional:

```json
{ "conversation": {
  "messages": { "entity_id": "${entity:message}", "via": "thread" },
  "order": "posted_at",
  "author": { "field": "author_kind", "speakers": { "person": "user", "bot": "assistant", "unverified": "exclude" } },
  "body": "body", "attachments": "attachments",
  "status": { "field": "status", "draft": "draft" },
  "key": "key"
} }
```

The fields have to fit, or the install is refused. `via` is a reference field that points at the thread entity.
`order` is a datetime, a `number` field, or an `auto_number` with no code format (a plain number); a message the
app writes with no order sorts as the oldest. `author.field` and `status.field`
are enums, and `speakers` names every option of the author enum and nothing else. `draft` is one of the status
enum's options. `body` is a text field, `attachments` a file field, and `key` a text field that is the only member
of an alternate key. Each role needs a field of its own.

**What declaring a conversation gives.** Declare one when an entity's records are threads whose messages are
records of another entity, written by people and by an agent. Then:

- an Agent step reads a thread as the conversation it answers (`workflows.md`, "Agent steps that read a
  conversation");
- a step that saves from an agent's answer can skip the write when a message joined the thread after the agent
  read it (`workflows.md`, "Saving from an agent's answer: the conversation check").

In an installed app the roles are the app's contract: the organization may add an option to `speakers`, but not
move a role to another field, map an option to another speaker, or clear the conversation (`APP_OBJECT_GUARDED`).

### A conversation bound to a channel

A conversation can be **bound to a channel**: AgentFlow itself then writes every message a customer sends on the
app's messaging connections, and every reply the app sends there, as records of the conversation, so the app copies
nothing. Add `channel` to the declaration:

```json
{ "conversation": {
  "messages": { "entity_id": "${entity:message}", "via": "conversation" },
  "order": "order",
  "author": { "field": "author", "speakers": { "customer": "user", "assistant": "assistant", "staff": "assistant", "system": "exclude" } },
  "body": "body", "attachments": "files",
  "status": { "field": "status", "draft": "draft" },
  "key": "key",
  "channel": {
    "connections": "${param:channels}",
    "authors": { "customer": "customer", "agent": "assistant", "person": "staff", "system": "system" },
    "sent": "sent",
    "fill": { "channel": "channel", "customer": "customer", "customer_name": "customer_name", "continues": "continues", "delivery": "delivery" }
  }
} }
```

- `connections` is a `connection_ref` parameter of category `messaging`, one connection or a `multiple` set
  (`manifest.md`). Messages on any other connection are not written. The admin may bind email connections to it too:
  each email is then written as a message of its thread's record, and a reply by `conversation` goes out as an email on the thread (`workflows.md`, "Email as a
  channel").
- `authors` names the option of the author field the platform writes for a customer's message (`customer`, spoken as
  `user`), an agent's reply (`agent`) and a person's reply (`person`), both spoken as `assistant`. `system` is
  optional: a system message is not written when it is left out.
- `sent` is the status option of every record the platform writes; it is not the draft option.
- `fill` (optional) names fields the platform fills: on the thread record `channel`, `customer` (the customer's
  address) and `customer_name` (text fields), and `continues`, a reference to the thread entity itself, which points
  at the conversation this one continues after an idle close or a returning customer; on each reply `delivery`, a
  text field or an enum offering `queued`, `sent`, `delivered`, `read`, `failed` and `interrupted`, which plays no
  other role.
- `order` must be a plain `number` field, which the platform fills from the channel thread's own sequence. An
  `auto_number` or a datetime is refused on a bound conversation.
- Neither entity may require unit classification, and every required field of either has a default, a role or a
  `fill`, since the platform's insert supplies nothing else. A thread entity whose required fields nothing on the
  platform can fill takes `thread_record: "app"` instead ("The app creates the thread record", below). To limit who reads a conversation by unit, give the
  thread entity a reference field to Units with a `field` record scope on it, and the messages entity a
  `parent_field` scope through its reference to the thread record (`access.md`, "Record scopes"), both on the
  people's grants; the automation group's grants stay organization-wide, since the platform leaves the field empty
  and the run must read a new thread record. Neither needs classification; a person or a workflow sets the field.

`build` refuses what it can judge of these at `/conversation/channel` (the parameter, the members, the fills, and
when the messages entity is the package's own, the options, `order` and `delivery`); AgentFlow judges the rest at
install (`entity.conversation_channel_invalid`). A package with a `channel` needs platform `2028.02`, which the
builder writes.

**What the platform writes.** For each message a connection receives, it finds the customer's thread record (creating
it, with its `fill` fields, on the thread's first message) and writes the message record before any run starts,
keyed `in:<thread record>:<message id>`. Each reply a Message step sends on the conversation is written in the same
transaction that sends it, keyed `out:<thread record>:<outbound id>`, with the text as sent, `author` from the step's
`author` (`agent` by default) and `delivery` `sent` on chat or `queued` elsewhere, moving to `sent`, `failed` (left
out of what an agent reads) or `interrupted` (below). The records are a system write: they have no creator or owner,
and record triggers on the messages entity fire on them, at depth 0 for a customer's message.

- **The platform owns them.** On a record keyed `in:` or `out:`, the role fields and the `fill` fields are the
  platform's, as are the thread record's `fill` fields once a channel thread is linked to it: rules and stage gates
  do not judge them, and any other writer that changes one is refused with `CONVERSATION_FIELD_PLATFORM_OWNED`.
  A thread record a person or a workflow creates is never linked to a channel thread, so its `fill` fields stay its
  own and a create form may set them (a request taken by phone). The customer's channel messages land in a thread
  record the platform creates, and a Message step's `conversation` on the person's record fails
  `MESSAGE_THREAD_CLOSED`. The app's own records (a draft keyed
  `draft:<thread record>`, a note) are ordinary, and the app may delete or trash any record. Once `channel` is removed
  or the app is detached, the records are ordinary again.
- **Each app writes only its own replies.** A connection may feed several apps' conversations: each gets every
  customer message, but only its own replies. Setup warns when two bind one connection
  (`conversation_shared_connection`).
- **Who may read them.** A run reads the conversation as its own account, so the service principal of a workflow on
  it reads both entities organization-wide; setup warns when the grants do not (`conversation_unreadable`).
- **A message the app writes itself** with no `order` sorts after what had arrived and before the next platform
  message.
- **What is not written:** messages from before the binding existed.

#### The app creates the thread record: `thread_record: "app"`

By default the platform creates the thread record on a thread's first message, with the `fill` fields alone, so a
thread entity with a required field nothing fills cannot be bound. Set `"thread_record": "app"` in `channel` and the
app's own workflow creates the record instead:

```json
"channel": {
  "connections": "${param:channels}",
  "authors": { "customer": "customer", "agent": "assistant", "person": "staff", "system": "system" },
  "sent": "sent",
  "fill": { "delivery": "delivery" },
  "thread_record": "app"
}
```

- **The value** is `"platform"` (the default; leave it out) or `"app"`; `build` refuses anything else.
- **No thread fill.** `fill` names only `delivery`, on the messages entity, which the platform still writes.
  `channel`, `customer`, `customer_name` and `continues` are refused (`build` at `/conversation/channel/fill/<member>`,
  AgentFlow with `entity.conversation_channel_invalid`): the app sets its own fields. The platform writes nothing into
  an app's thread record, so `CONVERSATION_FIELD_PLATFORM_OWNED` never applies to it, and the app may change any of
  its fields later.
- **The thread entity's required fields and unit classification are the app's.** Its own step creates and files the
  record under the ordinary checks, so the thread entity may have required fields with no default and may require
  unit classification (the step's `destinationUnit`, `steps.md`). The messages entity is judged as before: every
  required field has a default, a role or `delivery`, and no unit classification.
- **Until a record is linked, the thread's messages are held.** They are not written anywhere, and a start whose
  Start takes the thread entity waits for them (`waiting_for_conversation`).
- **The link is an Entity Record step's `channelThread`** (`workflows.md`, "A conversation whose app creates its
  thread records"): a `create` (or `update`, `upsert`) of one record of the thread entity with
  `channelThread: "{{ trigger.channel_thread_id }}"` links the record to the message's thread in the step's own
  transaction and writes the held messages into it. A package needs one such step, in a workflow a message starts, for
  each app-mode conversation; without it every message is held and then given up. A run that sends the first message
  itself links the thread its send went on with `channelThread: "{{ nodes.<id>.output.channel_thread_id }}"` ("A
  conversation that begins with the app's own message", below), which covers only threads the app's sends went on, so
  a customer who writes first still needs the opening workflow.
- **Two workflows.** An opening workflow that `message.received` starts, whose Start takes no entity, creates the
  record with `channelThread` and answers nothing; the answering workflow, whose Start takes the thread entity, waits
  for that link and then answers the whole conversation as on any bound conversation. Answering in the opening
  workflow too sends the first burst two answers (`workflows.md` has both workflows and the pitfalls).

**A business record that outlives one thread, or needs what a first message lacks.** A record holds one thread ever
(below), so after a thread closes the customer's next message opens a new thread that needs a new record. When the
business record (a project, a case) must keep every conversation, or has required fields no first message gives,
do not make it the thread entity: bind the conversation to a small entity of its own (channel, customer, and an
optional reference to the business record). The opening workflow creates one such record per thread at once; when
`continues_record_id` names the previous thread's conversation record, it reads that record with a `get` and copies
its reference to the business record, and otherwise leaves it for a later step or a person to set. A proactive run's
link step sets it from the record the run works on. To show a business record's conversations on its page, declare
the reference's `inverse_key` and give the conversation entity a list view: the generated page then has a related
list, and a `detail` view the package ships places `{ "kind": "related_list", "inverse_key": …, "view_ids": [ … ] }` itself,
naming the conversation entity's list view.

**The values the platform used to fill.** They stay on the platform's thread, and the trigger carries them, so copy
what the app wants in the creating step's body, as ordinary values:

| platform fill | what to write in the `create` |
|---|---|
| `channel` | `tpl("{{ trigger.channel }}")` |
| `customer` | on website chat, `tpl("{{ trigger.from.verified.email or trigger.channel_data.given_email }}")` (the visitor's verified email, else the one they gave; `trigger.from_value` there is the visitor's id, not an address); elsewhere `ref("trigger.from_value")`, the sender's address or number |
| `customer_name` | `ref("trigger.from.display")` |
| `continues` | not in the `create`: the step's output `continues_record_id` (below), written by an `update` after it |

`continues_record_id` is the live record of the same entity linked to the closed thread this one continues (a
returning customer, or a conversation reopened after an idle close). Only the run started by the thread's **opening**
message carries it: a thread does not store what it continues, so a later message's run reads `null` whether its
step created the record or found it. Read it with a Decision on `nodes.<step>.output.continues_record_id` and set the
app's own reference with an `update`. It is also `null` when the continued thread has no live record yet, as when that
thread's own opening run is still queued: nothing fills it in later.

**What a `create` with `channelThread` returns.** The step's output is `{ created, record, continues_record_id }`.

- `created: false`: the thread already has a live record, and the step wrote nothing; `record` is that record, read
  as a get reads it (cut to the fields the run may read). Every message after the first starts a run whose `create`
  finds the record this way, and the thread's lock means a burst of messages makes one record, not several. To change
  the found record, follow with an `update`.
- **A step retried after its commit also reports `created: false`** and the same record. So a branch on `created`
  (an assignment, a notification) is skipped on a retry rather than repeated, and may, rarely, not run at all.
- **Use `create`, not an `upsert` keyed by the customer.** A record belongs to one thread, ever: a thread linked to
  another live record refuses the `update` or `upsert` with `ENTITY_RECORD_THREAD_HAS_RECORD`, and a record that
  already holds another thread's messages refuses the link with `CONVERSATION_RECORD_HAS_THREAD`. A returning
  customer's new thread gets a new record, chained to the old one by `continues_record_id`.
- **A deleted record counts as none**: the next message is held again, and the next run's `create` makes a new record
  holding it.

**When nothing links.** A held message whose start reaches its deadline (the deployment's gap wait, 120 s by default),
or whose thread closes, is given up: the start that takes the thread entity is skipped `conversation_write_failed`, and
needs attention lists the message as `no_record` (a person's retry is refused: there is nothing to write it into). A
record linked later still writes it and starts the skipped run again, so a slow opening run loses nothing; one that
never links leaves `no_record` until the thread's purge. Acknowledging the `conversation:` entry drops a closed
thread's `no_record` messages for good, even if an opening run still queued would have linked them. At most 200
messages wait on one thread: past that the oldest is dropped, never written, and its start never runs.

**A conversation that begins with the app's own message.** A proactive text or email starts with a Message step's
`to`. Link its thread in the same run, in the step right after the send: a `create` (or `update`, `upsert`) with
`channelThread: "{{ nodes.<id>.output.channel_thread_id }}"`, `<id>` being the Message step (`workflows.md`, "A
conversation that begins with the app's own message", has the workflow). The record then holds the proactive message
from the start, and the customer's answers are written into it. Without the link the message waits, held, and so do
the answers, until the thread closes and all of them are given up as `no_record`.

- **What the step must name.** A Message step of the same graph whose only recipient is `to`: one with no
  `channelThread` and no `conversation`. Only `channel_thread_id` is read, never its old name `thread_id`, and the
  step id holds only letters, digits and `_` (minijinja reads a hyphen as a minus sign). The send runs before the link
  on every path from the Start, and the two sit in the same loop or in none; a send on one arm of a Fork with the link
  after the Join is refused although both arms run, so put the link on the send's own arm. `build` refuses each
  other case, as publish does (`workflows.md` lists the codes).
- **Whoever supplies `to` chooses the thread.** `to` is a template, so a run links whichever thread its send went on,
  not only one it opened, and the link writes that thread's held messages into the run's record. A workflow that
  callers start, with `to: "{{ input.phone }}"`, lets the caller choose the customer, and so the conversation whose
  messages land in the record. Where the caller should not choose the customer, take `to` from a record the workflow
  reads, such as `"{{ subject.record.phone }}"` on a Start that takes the order, never from its start input. Three
  things bound it: the run really sent on that thread (AgentFlow proves it against the send's own outbound row), the
  app owns the conversation's binding, and the messages land only in the app's own records under the run's grants.
- **Which thread a send goes on.** It depends on the channel:
  - **email**: every `to` send opens a thread of its own, so two proactive emails to one address make two threads and
    two records. The customer's answer joins the thread when it names the send's Message-ID in `In-Reply-To`, comes
    from the address the send went to or one it copied, and is addressed to the From the send went out with or its
    Reply-To; on Resend that Message-ID is the one AgentFlow reads back after the send, and when the read fails an
    answer to that first email opens a thread of its own;
  - **a webhook relay, whatever channel it carries, and a sandbox `loopback` on any channel but `messenger` and
    `whatsapp`**: a `to` send reuses the connection's open thread with its key, `<kind>:<value>`, or
    `<channel>:<kind>:<value>` when the step names a `channel`. A thread the customer opened has the key the relay
    sent (`external_key`), or on a loopback the sender's bare address unless `message-in` names `--thread-key`, so a
    `to` send joins it only when the two keys are the same. A second proactive message to a number whose
    conversation is still open goes on the same thread, and its `create` finds the first record with
    `created: false` (an `update` or `upsert` of another record is refused `ENTITY_RECORD_THREAD_HAS_RECORD`: one
    record per thread);
  - **Messenger, and a sandbox `loopback` on `messenger` or `whatsapp`**, channels that never let a business open a
    conversation: `to` only continues the customer's own open thread, which the customer's own message opened, and
    with none the Message step fails `MESSAGE_REPLY_WINDOW_CLOSED`, as a reply on a thread whose window has closed
    does. That thread already holds what the customer wrote
    earlier, and the link writes those messages into the record the proactive run creates. Nothing sends outside
    that 24-hour window, so to reach such a customer anyway give the Message step
    `{ error_handling: { strategy: "continue" } }` (`message`'s fourth argument), test
    `{ "!!": [{ "var": "nodes.<id>.output.outbound_id" }] }` in a Decision after it, and on the other branch send `to`
    a phone number or email address the record holds, through another connection parameter (`workflows.md`, "When a
    step fails: an error strategy"). A test run sends nothing, so its `outbound_id` is null and it takes the other
    branch. A send the step queued inside the window that has closed by the time it posts
    fails the send, not the step, so no branch catches it.
- **A customer who answers before the link.** The answer is held on the thread, and a start whose Start takes the
  thread entity waits for the link, as for any held message. If the app also has an opening workflow, its run on the
  answer may link the thread first: the two links meet on the thread's lock, and whichever runs second finds the
  first one's record, `created: false` on a `create`. So link right after the send, and let the opening workflow
  expect `created: false` on an answer to a proactive message.
- **A relay posts the customer's answer under the thread's key.** The outbound envelope a webhook relay receives for
  a `to` send carries the thread's key as `external_key`. The relay must post the customer's answer with that
  `external_key`, the newest it sent to that customer, or the answer opens a second thread, which an opening workflow
  links as a new conversation.
- **The send's connection must carry the binding.** The thread entity's conversation must be bound in app mode on
  the connection the send went through: name the same `messaging` parameter in the Message step's `connection` as in
  `channel.connections`. Otherwise the link fails `ENTITY_RECORD_THREAD_NOT_LINKABLE` when it runs; publish does not
  check it.
- **When the record lacks the proactive message.** A binding added between the send and the link starts the record at
  the thread's latest inbound message, so the proactive message is not in it. A send by `author: "system"` on a
  conversation whose `authors` name no `system` option writes no message record for it. And a send creates a held
  link for every app-mode entity its app bound on that connection: each other entity keeps the message held until a
  link of its own, or until the close gives it up.
- **`continues_record_id` is always `null`** on such a link: no message event names what the thread continues. The run
  chose `to` from data it holds, so set the app's own chain field from that data.
- **A test run links nothing.** Its Message step sends nothing and opens no thread, so the link step links nothing
  and reports `continues_record_id` `null` with the rest of its test-run output; it does not fail. Test the link in a
  sandbox (the release skill's `sandbox-testing.md`).
- **The run's own record, read later.** An Agent step after the link reads the conversation by
  `thread: "{{ nodes.<link>.output.record.id }}"`, as an opening run does.

A Message step's `draft` on a thread with no record fails `MESSAGE_DRAFT_INVALID`: link the record before drafting.

`thread_record` shares `channel`'s platform `2028.02`; an AgentFlow at that month built before the member refuses the
package at upload with `PACKAGE_BODY_INVALID`.

The workflows a bound conversation starts, what an Agent step reads from it and where each reply sits are in
`workflows.md`, "A conversation bound to a channel".

When you add an entity, add its key to `entityOrder` in `agentflow.app.mjs` if that file has one: an entity
file that `entityOrder` does not name is refused, and so is the reverse.

## The case desk's entity

`config/entities/case.json` in the starter, with its access as the starter has it. Its `rules` and `stage_model`
are left out here: they are in `rules-and-stages.md`, and an entity without them is valid as it stands.

```json config
{
  "key": "case", "name": "Case", "description": "A case someone opened, and how its review ended.", "icon": "inbox", "accent": "sky",
  "fields": [
    { "key": "title", "label": "Title", "type": "text", "required": true, "searchable": true },
    { "key": "urgent", "label": "Urgent", "type": "boolean", "default": { "kind": "literal", "value": false } },
    { "key": "opened_on", "label": "Opened on", "type": "date" },
    { "key": "summary", "label": "Summary", "type": "text", "format": "richtext" },
    { "key": "amount", "label": "Amount", "type": "number" },
    { "key": "status", "label": "Status", "type": "enum", "facetable": true,
      "enum_values": [ { "value": "open", "label": "Open", "color": "sky" }, { "value": "approved", "label": "Approved", "color": "emerald" },
                       { "value": "rejected", "label": "Rejected", "color": "rose" } ],
      "default": { "kind": "literal", "value": "open" } },
    { "key": "opened_by", "label": "Opened by", "type": "reference", "target_entity_id": "ffffffff-0000-0000-0000-000000000001",
      "default": { "kind": "creator" } }
  ],
  "natural_key": [], "display_field": "title",
  "views": [ { "key": "all", "name": "Cases", "columns": ["title", "urgent", "status", "opened_on"] } ],
  "create_form": { "name": "Case", "schema": { "type": "object", "properties": {
    "title": { "type": "string", "x-entityField": "title" },
    "urgent": { "type": "boolean", "x-entityField": "urgent" },
    "opened_on": { "type": "string", "format": "date", "x-entityField": "opened_on" } } } },
  "access": { "mode": "restricted", "grants": [
    { "principal": { "kind": "group", "id": "${param:app_users}" }, "design": false,
      "operations": [ { "operation": "read", "scope": "organization" }, { "operation": "list", "scope": "organization" },
                      { "operation": "create", "scope": "organization" },
                      { "operation": "update", "record_scopes": [ { "kind": "field", "field": "opened_by" } ] } ] } ] },
  "conversation": null
}
```

## Fields

Each field becomes an `entity_field:<entity>/<key>` object. A field takes these members and no other:
`key`, `type`, `label`, `description`, `required`, `searchable`, `filterable`, `facetable`, `sortable`,
`enum_values`, `default`, `format`, `format_options`, `inverse_key`, `inverse_label`, `target_entity_id`,
`on_target_delete`, `declares_relationship`, `auto_number_scope`, `auto_number_format`, `formula_expression`, `formula_result_type`,
`rollup`, `item_fields`, `constraints`, `reference_filter`, `recommendedSecured`, `recommendedReaders`, `queriedByApp`. Anything else is
refused with `not a member the package's entity_field lists`. `sensitive` is refused with its own message: a package
never secures a field, so write `"recommendedSecured": true` to ask the organization to (`access.md`, "Fields only
some people may read").

**`reference_filter`** on a reference to Users limits it to one group:
`"reference_filter": [{ "field": "member_of", "op": "in", "value": ["${param:staff}"] }]`, or everybody outside it with `"not_in"`.
AgentFlow's pickers offer only those people, and a write of anyone else is refused with `ENTITY_REFERENCE_INVALID`. **The check
runs on every write of the record, not only when this field changes.** When the person leaves the group, or the parameter gets
another group, each later write of a record that still names them is refused, a workflow's too, until the field names a member.
The message speaks of a missing target record. So use it for a field that is reassigned when people change, such as who handles a
case now, and leave it out for who did something once. The field then takes anybody, and you keep each picker to the group: on
the entity's own create form with `"x-refFilter": [{ "field": "member_of", "op": "in", "value": ["${param:staff}"] }]` on the
property, beside its `"x-entity": "user"` (for one person; the install refuses it on a list), on the launch card with the same
member (`workflows.md`, "A person from one group"), and on your own page by asking for the group's members (`records-api.md` of
the UI skill, `group_id`). None of them is checked when the record is written: a workflow or another client can still name
somebody else.

**`queriedByApp`** says that your module filters or sorts on the field: set `"queriedByApp": true` on each field a
records query of the module names in a `filter` or a `sort`. AgentFlow does not read the module's code, so this is how
it learns. It changes nothing for the people who use the app. It lets AgentFlow warn an admin who is about to secure
the field that the app's screens fail to load for people who cannot read it, because a filter or sort on a field the
reader may not read is refused. The admin may still secure it. Only the package that owns the field can mark it: a
package that queries a field it borrows from another cannot, and an entity extension's field (below) does not take the
member. A field cannot carry `queriedByApp: true` and `"recommendedSecured": true` together: one says the app needs
the field to be readable and the other asks the organization to restrict it, so the build refuses the pair at
`/fields/<n>/queriedByApp`. A package whose fields carry the member, with either value, needs platform `2027.01`; the
builder writes that month in `minPlatformVersion` (`manifest.md`), and a deployment before it refuses the package.

**Every entity has a text field `name`** (label "Name"). When `fields` declares none, the install adds it first in
field order, and an entity with no `display_field` shows it as the record's title (below, "The display field").
Declare a field keyed `name` to give it your own label or settings; it must be a scalar. An entity whose title is
another field still has `name`, empty unless something writes it.

The builder refuses a `type` that is not one of the thirteen below, a `format` the type does not take (a formula's
by its `formula_result_type`; an `auto_number`'s is left to AgentFlow), and a `format_options` name or value or a
constraint that AgentFlow refuses: an option the field's type or format does not take (`separators` on a `rating`
number, `currency_code` without `format: currency`, `time_style` on a date), a value outside the ones below, and a
`minimum` above the `maximum`. An option and a constraint go by the type of the field's values: a formula's result
type, and an `auto_number`'s `number` without an `auto_number_format`, `text` with one. It also refuses an option
value listed twice, `enum_values` on a field that is not `enum` or `multi_select`, and `item_fields` on a field that
is not a `list`. Some things the build leaves to `lint` (`field_definition_invalid`), which judges each field with
AgentFlow's own checks: whether a constraint's `pattern` is a regular expression AgentFlow takes (ECMA-262, no
lookaround or backreference; the build refuses one over 500 characters), a `multi_select`'s `max_items` above 30, a
checklist's columns (below), the members a `formula`, `auto_number` or `reference` needs (below), and a
`formula_result_type` AgentFlow does not know. Run `lint` before you deploy; an AgentFlow too old
to have that check shows the mistake on the admin's setup page instead. The thirteen types and what each takes:

| `type` | Notes, and what it accepts |
|---|---|
| `text` | `"format"`: `email`, `url`, `phone` or `richtext` (long text: `summary` above). `"format_options": { "mentions": true }` lets its value hold `@` mentions of people and records, never on the display field. Constraints: `min_length`, `max_length`, `pattern`, `enforce_format`. `format` alone refuses nothing: `"enforce_format": true` refuses a value that is no email or URL, and goes with those two only; for a phone write a `pattern` |
| `number` | `"format"`: `currency` (with `format_options.currency_code`, three capital letters), `percent`, `duration` (`duration_unit` `seconds`, `minutes` or `hours`; `duration_format` `human`, `hh_mm` or `hh_mm_ss`) or `rating` (`rating_max` 1 to 10). `format_options`: `decimal_places` 0 to 8 (`"format_options": { "decimal_places": 2 }`), and `separators`: `locale` (the default: the reader's language), `comma_dot` (`1,234.5`), `dot_comma` (`1.234,5`), `space_comma` (`1 234,5`) or `none` (the language's decimal, no groups), in which AgentFlow's tables, record page, tiles and forms show and read the number whatever the reader's language; a module passes the same word to `af-number-input`'s `separators`. Neither option goes on `rating` or `duration`. Constraints: `minimum`, `maximum`. The server stores the number as sent and never rounds it. `decimal_places` fixes the fraction digits AgentFlow shows (`98.5` at 2 is `98.50`, a longer value rounded on screen), and AgentFlow's own forms round what a person types to that many. With none, its forms keep every digit, while its tables, record page and tiles show at most three, so `0.000123` reads as `0` there. A field that must keep more digits than it shows takes no `decimal_places`. A `percent` field stores the percentage itself (`98.5` is 98.5%). A value with more digits than that is the module's to draw (the UI skill's `kit-in-react.md`, "A form") |
| `boolean` | |
| `date`, `datetime` | `"format"`: `dd_mm_yyyy`, `mm_dd_yyyy`, `iso`, `long`, `month_year` or `relative`. A `datetime` also takes `format_options.time_style`: `12h` or `24h`. No field takes a mask of your own (`DD.MM.YYYY`): `dd_mm_yyyy` shows a date as 20/02/2026, and a module that wants another mask draws it itself |
| `enum` | one choice from `enum_values` of `{ "value", "label", "color"? }`; colours: `gray`, `sky`, `teal`, `amber`, `emerald`, `violet`, `indigo`, `rose`, `fuchsia`, or a custom `#RRGGBB`; `green` and `red` are refused, so a requirement that asks for green or red takes `emerald` or `rose`, or a `#RRGGBB` for an exact shade |
| `multi_select` | several choices from `enum_values`; stored as a list, filtered with `in` and `not_in`, never sortable. Constraints: `min_items`, `max_items` |
| `reference` | one record: `target_entity_id` (below), `inverse_key` and `inverse_label` name the list on the target |
| `reference_list` | many records; give it `"sortable": false`. Constraints: `min_items`, `max_items`. It keeps the order it is written in, duplicates included, and a step writes it whole (`listMode` is for `list` fields); a reverse lookup reads it without order |
| `list` | rows of `item_fields` (below), 1 to 10 columns. Constraint: `max_items`, 1 to 200 |
| `file` | `"format": "image"` for pictures; `"format_options": { "max_files": 20 }`, 1 to 500 |
| `formula` | a computed value: `formula_expression` and `formula_result_type` (`text`, `number`, `boolean`, `date` or `datetime`), or a `rollup` (below) |
| `auto_number` | `auto_number_scope` and `auto_number_format` (below) |

**Long text.** A `text` field with `"format": "richtext"` is the only long-text kind: there is no plain multi-line
format (`text` takes `email`, `url`, `phone` and `richtext`). The value is stored, and arrives in a record's `body`,
as a **Markdown string** in the form AgentFlow's own editor and the kit's `af-rich-editor` both read and write
(`*em*`, `**bold**`, `- ` bullets, `[text](url)` links, a backslash for a hard break). To show it in a UI module,
use `af-markdown` with the Markdown as its `value` and, for a text with mentions, the `mentions` that came with the record as
its `mentions` (`@reflexify/agentflow-elements/kit`), and to edit it, `af-rich-editor`, which
reports the new Markdown in its `change` event. The kit exports no function that turns Markdown into HTML: if you
render it yourself, never put the result in `innerHTML`. For a plain note a person types in one go, a `text` field
with `max_length` and no `format` holds any string you put in it, but nothing in the config asks the record page
for a multi-line box.

A `format` the type does not take, or a constraint it does not allow, is refused by the build, as at install (an
`auto_number`'s format at install). What a field can do in a list, a filter or a sort follows from its type unless you
set it:

| `type` | `filterable` | `sortable` | `searchable` | `facetable` |
|---|---|---|---|---|
| `text` | yes | yes | yes | no |
| `number`, `date`, `datetime`, `auto_number` | yes | yes | no | no |
| `boolean`, `enum`, `reference` | yes | yes | no | yes |
| `multi_select`, `reference_list` | yes | no | no | yes |
| `list` | yes (emptiness only) | no | no | no |
| `file` | no | no | no | no |
| `formula` | as its result type | as its result type | no | as its result type |

A view's `filters` need `filterable`, and its `sort` needs `sortable`. `searchable` is what a records query's free-text
`q` reads (`agentflow-ui-module`, `records-api.md`): leave it out and a `text` field is searched, so set
`"searchable": false` on one that holds what a search should not reach, such as a private note. A secured field is
never searched, and neither is the name of the record a reference points at.

- **`default`**: `{ "kind": "literal", "value": … }`, or `{ "kind": "creator" }` for a people field that starts
  as the person who creates the record (`opened_by` above). **Only a person is a creator.** A record made with a
  service key (a deploy key, an import, a test script) has no `created_by`, so the default fills nothing: the field
  stays empty, a `required` one refuses the create (422), and a record scope on that field (`kind: "field"`)
  matches nobody, so that scope admits no one; only people another grant admits (organization-wide, a unit, their
  work, another field) can read the record. Make test and
  import records as a person (in a sandbox, `as(handle)`), or name the person in the field yourself.
  On a reference to a profile entity (`"target_entity_id": "${entity:employee}"`) the same default fills the
  creator's own record there ("A person's profile" below). Any other reference takes no default, and
  `agentflow-app lint` reports `creator_default_invalid`.
- **`target_entity_id`**: `"${entity:<key>}"` for an entity of the package, or a platform entity by id:
  Users `ffffffff-0000-0000-0000-000000000001`, Groups `ffffffff-0000-0000-0000-000000000002`, Units
  `ffffffff-0000-0000-0000-000000000003`, each listed in the manifest's `requires.entities` (`user`, `group`,
  `org_unit`; `manifest.md`). The same ids are how a workflow step names them (`steps.md`, `getByKey`). A reference or reference list to Users or Units is a **people field**,
  which grants, rules and stage models test. One to Groups is a people field for record scopes, where a group in it
  stands for its members (`access.md`, "How to design access"), and a routing rule's `dynamic` source, which
  offers the work to the group it holds (`work.md`). To involve a fixed group in a grant, a rule or a
  mover, use a `group_ref` parameter. A Groups field needs an AgentFlow build from 2026-10-14 or later.
- **`on_target_delete`**: `restrict`, `clear` or `cascade`, for what happens when the target is deleted.
  With `restrict` on an item's reference to its team, a team that has items cannot be deleted. `clear` is refused on a
  `required` field and on a field a `natural_key` names.
- **`declares_relationship`**: `false` on a `reference` or `reference_list` that is only a lookup, such as who approved a
  record. By default a reference to a stored entity also makes a relationship: a dashboard an organization makes can split
  across it and, in an organization that has turned the context graph on, AgentFlow records each link on every write and
  can name it to the assistant. `false` stops all three; the field, its `inverse_key`, related lists and rollups work the
  same. An upgrade that sets it to `false` ends the links already recorded. One that drops the member leaves the field as
  it is, so write `true` to turn it back on; a record's link then returns when the record is next written.
- **`natural_key`**: a list of `{ "id", "name", "fields" }`, such as
  `[{ "id": "by_name", "name": "Name in its team", "fields": ["team", "name"] }]` for a name unique within a team.
  A key names fields whose one value the caller supplies: `text`, `number`, `date`, `enum`, `reference` and the like.
  `build` refuses an `auto_number`, `formula`, `multi_select`, `reference_list`, `file` or `list` field in a key, as
  AgentFlow does at install, so a record found by its `auto_number` is found with a search filter instead. `getByKey`
  matches each value exactly as stored: case, spaces and type count (`"5"` is not `5`). A record with an empty field in a
  key is outside that key, so any number of records may leave it empty.
- **Order**: a formula after the fields it reads.
- **`auto_number`**: `"auto_number_scope": "item:{{ year() }}"` and
  `"auto_number_format": "IT-{{ year() }}-{{ value | pad(4) }}"` number items like `IT-2026-0001`. Each scope
  counts from 1, and the field takes no floor or first number. An app that continues another system's codes
  (`IT-1040`) numbers with the Auto Number step's `floor` into a `text` field instead (`steps.md`, "Continuing
  another system's numbering").

A reference to another entity of the package, with its inverse:

```json config
{ "key": "team", "label": "Team", "type": "reference", "target_entity_id": "${entity:team}",
  "inverse_key": "items", "inverse_label": "Items" }
```

### A list field

`item_fields` is a list of 1 to 10 columns: `key`, `label`, `type` (`text`, `number`, `boolean`, `date` or `enum`),
`required`, `history`, `enum_values`, `mentions` (a `text` column whose values may hold mentions: written on the column itself, not as `format_options`, which the builder refuses there). The list field's `constraints` takes only `max_items`, 1 to 200.
A list with more than 10 columns is refused by the build, by lint (`list_columns_invalid`) and at install: when
items need more, or a column a list cannot hold (a time of day with its date, a person, a reference, a file), give
them an entity of their own with a reference back to the record.
`format_options.display` is `table` or `checklist`; a checklist names its tick box in `done_field`, a `boolean` column,
and has exactly one `text` column and no other required column, which `lint` and the install check and the build does not. A checklist:

```json config
{ "key": "checklist", "label": "Checklist", "type": "list", "sortable": false,
  "item_fields": [
    { "key": "text", "label": "Text", "type": "text", "required": true, "mentions": true },
    { "key": "done", "label": "Done", "type": "boolean", "required": false, "history": false }
  ],
  "format_options": { "display": "checklist", "done_field": "done" },
  "constraints": { "max_items": 20 } }
```

### A file belongs to one record

A file field holds files that belong to its record, and a file belongs to exactly one record. A step that writes a
file another record already holds fails with `ENTITY_ATTACHMENT_INVALID`
(`attachment <id> is already attached to another record`), and the run fails on that first attempt. A file the run itself holds, one uploaded through a start or Human form
or made by a Document or Image step, is copied on each write, so one run may put it on several records. To put a file
another record holds on a second record, mark the binding: `bind("docs", ref("input.item"), { copy: true })`. The
record gets its own copy. The run must be able to read the record that holds the file, as a Get of it would, and a
file in a secured field is copied only into a secured field. The copy is not automatic
because everyone who can read the new record can read it. To show one file in two places without copying it,
reference the record that holds it. `copy` needs an AgentFlow build from 2026-10-30 or later.

### Formulas and rollups

A formula reads the record's own fields: `{ "key": "checklist_done", "type": "formula",
"formula_expression": "count_if(checklist, \"done\")", "formula_result_type": "number" }`. `~` joins texts, with
`"formula_result_type": "text"`: `(number or "") ~ " · " ~ (name or "")`. Write the `or ""`: a field that somebody emptied is
null, and `~` writes a null as the word `None`. On a field of type `number` it also leaves out a 0. Neither `build` nor `lint` reads the expression, so a mistake in it is refused only when the package is
installed (`ENTITY_FORMULA_INVALID`).

A formula also reads one field of the record a single reference points at: with a `customer` reference,
`customer.tier`, or `"VIP" if customer.is_vip else "Standard"`. One hop only (`customer.region.name` is refused),
never through a reference list or to Users, Groups or Units, and never a secured field. The value is stored, so a
change to the customer reaches this record on its next write, not at once. A workflow that reads the record needs
read on the referenced entity too (`workflows.md`, "Limits to design around").

Rates and thresholds an admin should be able to change go on a record the formula reaches through a reference,
not into the formula: with a `price_list` reference,
`amount * price_list.high_rate if amount >= price_list.threshold else amount * price_list.base_rate`. There is no
lookup function; a third tier is one more `if … else`. A formula reads no parameter, and nothing else of the
organization's.

Dates are the other common formula. `date_diff(from, to, "days")` is `to - from` in the unit you name (`days`,
`weeks`, `months` or `years`), and `date_add(value, 3, "months")` is the date that much later. The two operands are
field keys, not quoted strings; only the unit is quoted. So a leave request's length, counting both ends, is
`{ "key": "days", "type": "formula", "formula_expression": "date_diff(from_date, to_date, \"days\") + 1",
"formula_result_type": "number" }`, which is 3 for the 21st to the 23rd. A formula cannot call `today()`, `now()` or
`year()`: a stored value would drift between saves. The functions and filters a formula may use are listed in the
guide's "Variables & expressions" page, `<AGENTFLOW_URL>/guides/en/quy-trinh/bien-va-bieu-thuc`.

A rollup counts or sums child records. It is a `formula` with a `rollup` and no `formula_expression`.
`rollup` has `inverseKey` (camelCase, unlike every other member: the `inverse_key` of the child's reference
to this entity), `agg`, an optional `field`, and an optional `filter` of `{ field, op, value }`. A
team counts its done items:

```json config
{ "key": "items_done", "label": "Done", "type": "formula", "formula_result_type": "number",
  "rollup": { "inverseKey": "items", "agg": "count", "filter": [{ "field": "status", "op": "eq", "value": "done" }] } }
```

A rule cannot read a rollup (`rules-and-stages.md`). A workflow reads a record's rollups as fields, a Decision
included, as long as its run-as principal may read what the record's formulas read through (`workflows.md`).

### The display field

`display_field` names the field whose value is the record's title: in pickers, in a reference's label
(`ref_labels`), in the inbox and in lists. Declare it for every entity.

- It must be one of the entity's own `fields`, a scalar and not a system field: `text`, `number`, `boolean`,
  `date`, `datetime`, `enum`, `multi_select`, `formula` and `auto_number` all work (use a `text`, `auto_number` or `formula` field for a title people read). A `reference`,
  `reference_list`, `file` or `list` field cannot be one, nor a text field that allows mentions: `pnpm build` refuses each,
  as the install does. To name a record after what it refers to, make a `formula` that reads through the reference.
- Without one, the title is `name` (Fields, above), which is empty unless something writes it.
- A secured field's value is withheld from people without access to it, so do not make one the title.
- **An entity with no natural title** (a loan, a visit, a request) gets an `auto_number` field and names it:
  `"display_field": "number"`.

```json config
{ "fields": [
    { "key": "number", "label": "Number", "type": "auto_number",
      "auto_number_scope": "loan:{{ year() }}", "auto_number_format": "LN-{{ year() }}-{{ value | pad(4) }}" },
    { "key": "item", "label": "Item", "type": "reference", "target_entity_id": "${entity:equipment}", "required": true }
  ],
  "display_field": "number" }
```

A person cannot type the number: it is minted when the record is created, so leave it out of the create form.

## Views

Each view becomes an `entity_view:<entity>/<key>` object. Members: `key`, `name`, `description`, `type`,
`config`, `columns`, `filters`, `sort`, `audience`. A relationship's file takes `views` too, of its links, which are lists
only (`relationships.md`, "Views and metrics of links").

- `audience`: the package's own permissions whose holders are offered the view, `["${app_permission:<key>}"]`, one
  to 64, none twice, none `deprecated`. Leave it out and everyone who can open the entity is offered the view. It
  only offers: who reads the records stays with the entity's grants. The organization may change the audience later,
  and an upgrade then leaves its change alone; while it has not, each release's `audience` is written over the view.
  `build` raises `minPlatformVersion` to `2028.02` for it (`access.md`, "App permissions").

- `type`: `grid` (the default), `kanban`, `calendar`, `gallery`, `timeline`, `map`, `inbox` or `detail`.
  Others are refused (`a view type the builder has no rule for: matrix`). Most types need a field in `config`:

  | `type` | `config` member | Field it takes |
  |---|---|---|
  | `grid` | `group_by_field` (optional) | an enum, reference, boolean or text field; an enum with at most 100 options shows its groups in option order, empty options included, then values outside the options, and the no-value group last when it has records; a larger enum's groups come in count order |
  | `kanban` | `group_by_field` (required) | an enum field |
  | `calendar` | `date_field` (required), `end_field` | a date or datetime field |
  | `timeline` | `start_field`, `end_field` (both required) | date or datetime fields |
  | `inbox` | `sort_field` (required) | a number, date or datetime field |
  | `gallery` | `cover_field` (required) | a file field |
  | `detail` | `layout` (optional) | the record page: `rows` of columns of blocks, and `field_visibility`, a list of `{ "field", "visible_when" }` that hides a field in every `fields` block unless its rule is true; a block has its own `visible_when`. AgentFlow checks the field keys and the rules' paths at install; `build` checks only the rules that read app permissions |
  | `map` | none; no field can fill a `map` yet | |

  AgentFlow refuses a view whose role field has the wrong type when the package is installed, not at `lint`.
  A `detail` view's `layout` is `rows` of `columns` of `blocks`, each block discriminated by `kind`: `fields` (its
  `fields` are keys, in order, and `columns` 1 or 2), `related_list` (an `inverse_key` and `view_ids`, one to six
  list views of the child entity, each `${entity_view:<child>/<key>}`; AgentFlow refuses one with none at install,
  `ENTITY_LAYOUT_RELATED_VIEW_REQUIRED`), `stats`, `callout`, `workflow_panel`, `workflow_tasks`, `activity`,
  `comments`, `action_bar`, `mentioned_in` and `memory`, among them. Any block takes a `visible_when`:

  ```json
  { "key": "page", "name": "Job", "type": "detail", "config": { "layout": {
      "rows": [{ "columns": [
        { "blocks": [{ "kind": "fields", "fields": ["number", "site", "status", "price", "cost"] }] },
        { "blocks": [{ "kind": "related_list", "inverse_key": "visits", "view_ids": ["${entity_view:visit/all}"] }, { "kind": "comments" }] }
      ] }],
      "field_visibility": [{ "field": "cost", "visible_when": { "in": ["${app_permission.key:sign_off}", { "var": "viewer.permissions" }] } }]
  } } }
  ```
- `columns`: field keys of the entity, including those its `work` seeds. A key that is not a field is
  refused (`nope is not a field of case`).
- `filters`: a list of `{ "field", "op", "value" }`, **fixed**: each `value` is a literal and is compared as
  written. `field` may be `reference.field` to filter through one reference. `op` depends on the field's type:

  | Field type | `op` |
  |---|---|
  | `text` | `eq`, `ne`, `contains`, `not_contains`, `starts_with`, `ends_with` |
  | `number` | `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `between` (`[low, high]`) |
  | `date`, `datetime` | the number operators, and `within` (`today`, `last_<n>_days`, `this_month`, `this_quarter`, `this_year`, `before_today`, `after_today`) |
  | `enum`, `reference` | `eq`, `ne`, `in`, `not_in` (a list value) |
  | `boolean` | `eq`, `ne` |
  | `multi_select`, `reference_list` | `in`, `not_in` |
  | any | `is_empty`, `is_not_empty` (no value) |

  `pnpm build` checks each fixed filter and each preset rule against the entity: the field exists (a hop,
  `reference.field`, is checked against the package entity the reference points at), the `op` suits the field's type,
  a `within` value is a window and an `in`, `between` or `range_any` value has its shape, and `$bind` stands only in a
  preset. It does not check that the field is `filterable`, or a hop to an entity outside the package; AgentFlow
  refuses those at install (`pitfalls.md`, "What `build` does not check").

  A rule's field leaf takes the same operators, except `within` (use a `$date` value, `rules-and-stages.md`).

  `within` windows are days counted from the organization's today: `last_<n>_days` is the last n days counting
  today (n from 1 to 3660, no leading zero), and `this_month`, `this_quarter` and `this_year` run to the period's
  end. `before_today` is every day before today and `after_today` every day after it; neither includes today.
  An AgentFlow build older than the release that added those two refuses them at install, and
  `minPlatformVersion` is a month, so it cannot tell such a build from a later one in the same month: check the
  deployment's release before relying on them. No window says "more than a week ago".
  For a view, give the entity a formula field with the later day, `"formula_expression": "date_add(due, 7, \"days\")"`
  with `"formula_result_type": "date"`, and filter that field `within` `before_today`. A search
  step's filter can use `date_add` itself (`runtime.md`, "Business days and the organization's time zone").

  **An "overdue" view.** Ship a view whose fixed filters are the open statuses and
  `{ "field": "due", "op": "within", "value": "before_today" }`, with `sort` `{ "key": "due", "dir": "asc" }` so
  the longest overdue come first. For loans the other fixed filter is `status eq approved`. Do not approximate
  with `within last_365_days`: it lists records due today and drops older ones.

  **An "overdue" list a person opens from the launcher.** An `object` entry opens the view itself
  (`${entity_view:loan/overdue}`), so the view above is the list; name the entry for what it lists ("Overdue
  loans"). A list that needs a preset or a query a fixed filter cannot say is a `module` entry instead
  (`"target": { "module": "/overdue" }`), whose screen sends the comparison through the records query (the
  `agentflow-ui-module` skill, "Reading records"). The entry needs the manifest's `ui`, it is listed to everyone
  in the app's audience, and what a person sees in it is still decided by their grants.
- `sort` defaults to `{ "key": "updated_at", "dir": "desc" }`; `key` is a `sortable` field, `updated_at` or
  `created_at`.
- `config.presets`: quick filters a person picks from the view's toolbar, each `{ "id", "label", "rules" }`
  (`id` is a UUID, fixed in the file; `lint` does not count it as `uuid_literal`). Only here does a value read the person looking: `{ "$bind": "viewer.id" }`
  (with `eq`, `ne`, `in`, `not_in`), `{ "$bind": "viewer.groups" }` (with `in`, `not_in`) and
  `{ "$bind": "today" }` (a `date` field with `eq`, `ne`, `gt`, `gte`, `lt`, `lte`; a `datetime` field with `gt`, `gte`, `lt`, `lte`).

**`$bind` in a fixed `filters` entry is refused.** `pnpm build` stops with `entities/<entity>.json#/views/<n>/filters/<m>/value:
a fixed filter compares as written and never resolves $bind: put the filter in a preset in config.presets`. A package
built with SDK 0.3.0 or earlier got through, and the platform compared the value as the text
`{"$bind":"viewer.id"}`, so the view listed nothing, for everyone. For "my records":

- a **preset** `Mine`, as below, when the person may choose it;
- a **record scope** in the grant (`{ "kind": "field", "field": "borrower" }`, `access.md`) when a person may see
  only their own records whatever they pick: the view then lists exactly those;
- in a UI module, a filter the module sends itself, with `host.context.person.id` (`agentflow-ui-module`).

**A preset is never the default, and a launcher entry cannot open one.** A view opens with no preset chosen: a
view has no "default preset" member, and a launcher entry's `object` target opens the view itself
(`/entities/<id>/records?view=<view id>`), with no way to name a preset. So a `Mine` preset is a click the
person makes, for everyone. A record scope, the other way to get "my records", **narrows only the people it is
the sole grant for**: a person who also holds a wider grant (an IT group with organization scope) sees every
record in the same view, because grants add up. To give those people "my X" too, give them a UI module screen
that sends the filter itself with `host.context.person.id`, or tell them to pick the preset. Do not promise a
"My X" launcher entry that is mine for everyone.

An entity's views, one with a preset and one with a fixed filter:

```json config
{ "views": [
  { "key": "all", "name": "Items", "columns": ["title", "team", "status", "priority", "due", "claimed_by"],
    "config": { "presets": [{ "id": "0190f8f4-0000-7000-8000-0000000000f1", "label": "Mine",
      "rules": [{ "field": "claimed_by", "op": "eq", "value": { "$bind": "viewer.id" } }] }] } },
  { "key": "open", "name": "Open items", "columns": ["title", "team", "status", "priority", "due", "claimed_by"],
    "filters": [{ "field": "status", "op": "in", "value": ["todo", "doing"] }] }
] }
```

## Metrics

An entity's `metrics` are its metric catalogue, the figures over its records that the Metrics tab lists. Each becomes
an `entity_metric:<entity>/<key>` object. Members: `key`, `label` (required, with something in it) and `fn` (required),
and the members a dashboard measure takes besides: `field`, `filter`, `group_by`, `ratio`, `thresholds`, `color`,
`percentile` and `duration` (`dashboards-and-launcher.md` describes each `fn` and member). `deprecated: true` lets one go
in a later release, as for any object. A relationship's file takes `metrics` of its links in the same form
(`relationships.md`).

```json config
{ "metrics": [
  { "key": "open_items", "label": "Open items", "fn": "count",
    "filter": [{ "field": "status", "op": "in", "value": ["todo", "doing"] }] },
  { "key": "total_estimate", "label": "Total estimate", "fn": "sum", "field": "estimate" }
] }
```

- **A view's summary shows metrics by reference.** `config.summary.metric_ids` lists them, each
  `${entity_metric:<entity>/<key>}`; the build writes a sentinel and refuses one that names no metric of the package.
- **A related list's `summary_metrics` mixes two things.** It ticks from the summaries of the views the list is bound
  to: a view's own inline metric (in that view's `config.summary.metrics`) stays the id written there, and a metric of
  the catalogue is `${entity_metric:<entity>/<key>}`. Any other id is `uuid_literal` at lint, except on a list bound
  to a view the package does not carry (`@req:`, `@dep:` or a raw id): lint cannot read that view's metrics, so it
  accepts whatever ids the list ticks there.
- **A dashboard tile follows a metric by key, never by id**: `metric: "open_items"` in a measure, on a tile whose
  entity defines it (`dashboards-and-launcher.md`). An id differs in every organization.
- **Only the package's own metrics.** A package cannot export a metric or ask a dependency for one, so a tile follows a
  metric the same package ships on the tile's own entity.
- **It needs platform `2027.03`**: the build raises `minPlatformVersion` to it for a package that ships a metric.
- **The build checks the members and the references.** AgentFlow judges the definition when the package installs: that
  `field` and the fields in `filter` exist and suit `fn`, and at most 16 metrics on the entity, the organization's own
  included.
- **In an installed app the organization may rename a metric, recolour it and change its thresholds, and nothing
  else.** Changing its key or what it counts is refused (`APP_OBJECT_GUARDED`), and deleting it is refused while the
  app still uses it, so a module that follows the package's metric can rely on its meaning. An upgrade replaces the
  metric's definition, but **when the organization renamed it and the release changes what it counts, the install plan
  asks the admin**: keep the organization's label and the old definition, or take the release's label and definition.
  A release that changes only `label` or `color` renames the metric where the organization kept the package's label.

## The create form

`create_form` is `{ "name", "description"?, "schema" }` and becomes the `form:<entity>` object. `schema` is a
JSON Schema of `"type": "object"`; each property names the field it fills with `x-entityField`.

Without a `create_form` nobody creates a record by hand, whatever they are granted: AgentFlow's pages offer no New, and
the records API refuses the create. A workflow's step still creates one, if the account it runs as is granted `create`.
Leave the form out when only workflows create the records; an `update` grant still lets people edit them.

- **Every `required` field needs a property in the form**, or no `required`. A required field that no property
  binds cannot be filled in, and the install refuses the form; `lint` reports it as `required_field_unbound` on the
  field, at `/required`. A field with a `default` (the creator, a literal) is filled without the form, so drop
  `required` from it rather than bind it.
- An enum property repeats the field's values: `{ "type": "string", "enum": ["annual", "sick"], "x-entityField":
  "leave_type" }`. AgentFlow writes the options from the field when it reads the form, so a list that is missing or
  out of date is replaced, not refused.
- A `multi_select` property is a list of strings: `{ "type": "array", "items": { "type": "string" }, "x-entityField":
  "tags" }`. AgentFlow writes `items` from the field's options, and the value is the chosen options'
  values; the field's `min_items` and `max_items` apply.
- A reference property has `"format": "entity"` and `x-entity`: an entity key of the package, `user` (Users), `group` (Groups; there is
  no `team`), `org_unit` (Units; not `unit`), or the field's `${dep:<package id>#entity:<key>}` when it targets a required package's entity. The
  builder refuses any other key and says which it takes.
- A people-list property puts `"format": "entity"` under `items`, and keeps `x-entity` on the array.
- **A field that references Groups** takes `"x-entity": "group"`, and AgentFlow draws its Groups picker for it. A
  reference list is a people-list property with `x-entity` on the array: `{ "type": "array", "items": { "type":
  "string", "format": "entity" }, "x-entity": "group", "x-entityField": "visible_to" }`. List `group` in the manifest's
  `requires.entities` (`manifest.md`). The picker is for the person creating the record; to set the groups from a
  workflow instead, leave the field off the form and bind it in a step (`access.md`, "How to design access").
- A `date` field's property is `{ "type": "string", "format": "date" }`, and a `datetime` field's is
  `{ "type": "string", "format": "date-time", "x-entityField": "start" }`. AgentFlow sets the `type` and
  `format` of a bound date or datetime property from the field itself, so a missing or wrong one is corrected,
  not refused. The value the form accepts for a `datetime` is an RFC 3339 timestamp with a time and an offset,
  such as `2026-03-01T09:00:00Z`; `2026-03-01` or `2026-03-01T09:00` is refused as a bad `format`.
- A `file` field's property is always a list of file ids, even when `max_files` is 1:
  `{ "type": "array", "items": { "type": "string", "format": "attachment" }, "x-entityField": "document" }`.
  `build` and `lint` do not check a property's shape, so write it as shown.
- A list field's property is `{ "type": "array", "x-entityField": "<key>" }`. AgentFlow writes its `items` from
  the list's columns, so an item carries the column keys and an optional `id`; an item with any other key is
  refused.
- The layout is always vertical; you write no UI schema.
- The form decides what a create **through the records API** may set (a person on AgentFlow's own create page,
  a UI module, a service principal): `POST /entities/{id}/records` keeps only the keys the form binds, and drops
  the others without an error or a warning (the `201` does not name them); a form edit (`PUT`) drops them the same
  way, while a `PATCH` writes any field of the entity by key. Bind
  every field a module or an API caller writes on create, and read the record back when a value matters. A
  workflow's `create` step does not go through the form: it writes every field it binds (a status, a
  position, `opened_by`), whether or not the form shows it. A UI module that must set another field on create
  patches it in a second write, or starts a workflow that creates the record.

A create form with a people list:

```json config
{ "create_form": { "name": "Team", "schema": { "type": "object", "properties": {
  "name": { "type": "string", "x-entityField": "name" },
  "managers": { "type": "array", "items": { "type": "string", "format": "entity" }, "x-entity": "user", "x-entityField": "managers" }
} } } }
```

And a reference to another entity of the package:
`"team": { "type": "string", "format": "entity", "x-entity": "team", "x-entityField": "team" }`.

## Records filed in a unit

An entity that says `"requires_unit_classification": true` has every one of its records filed in one organizational
unit, and its grants may reach records by the person's unit (`access.md`, "Units: `placement`, `unit` and
`subtree`"). Use it when who may see a record depends on where in the organization it belongs: a court's cases, a
branch's requests. Do not use it for a department you could name in a group.

```json config
{ "key": "case", "name": "Case", "requires_unit_classification": true,
  "fields": [ { "key": "title", "label": "Title", "type": "text" } ],
  "views": [ { "key": "all", "name": "All cases", "columns": ["title", "unit"] } ],
  "access": { "mode": "restricted", "grants": [] } }
```

- **The platform adds a field `unit`.** It is a reference to units, and it is read-only: the platform sets it from the
  unit of whoever creates the record, or from the `destinationUnit` of the workflow step that creates it
  (`steps.md`, "The unit a created record is filed in"), and it moves only when someone transfers the record. Name
  it by the key `unit` in a view's `columns`, `filters` and presets, in a rule's condition and in a stage move's
  `required_fields`; the platform accepts a dashboard tile that groups by it, which the build does not check. You never declare it: a field of your own keyed `unit` is
  refused (`/fields/<n>/key`, `unit_field_key_taken` at `lint`), so name yours `court` or `branch`. It can never be
  secured, so a module that filters on it needs no `queriedByApp`. A module that creates a record names the unit with
  `unit_id` (the UI skill's `records-api.md`, "Writing records, and doing work").
- **A template reads the unit's name.** `{{ subject.record.unit.name }}` renders the name of the unit the run's record
  is filed in, once the manifest lists `name` of `org_unit` in `requires.entities`:
  `{ "key": "org_unit", "access": "read", "fields": { "name": "text" } }`; `lint` counts that entry as used while an
  entity declares the member, though no body names `org_unit`. Without it the step is outside the app's ceiling and
  every run fails there with `APP_CEILING_DENIED`: `lint` reports it as `ceiling_uncovered` at the step, and the
  install plan does not.
  `examples/court-batches` in the SDK repository writes a court's name into each dossier this way, and is a two-court
  app to deploy to a sandbox.
- **A package never writes it.** A create form whose property is bound to `unit` with `x-entityField` is refused
  (`the property … is bound to unit, which is read-only`), and so is an Entity Record step whose body binds it, in a
  For Each too (`workflow <key>#/graph/nodes/<n>/parameters/body/<i>: \`unit\` is set by the platform …`). In a
  package edited by hand, `lint` reports either as `unit_written`.
- **No seeds.** A starter record has no creator, so there would be no unit to file it in: `seed` on a classified
  entity is refused (`/seed`, `seed_on_classified_entity` at `lint`). Remove the seed, or fill the entity from the
  app's own screen (below, "Starter records the app creates itself"), where the person who confirms it files the
  records.
- **The install plan guards the member both ways.** Adding it to an entity the organization already holds
  unclassified is refused while any of its records has no unit (`APP_UNIT_CLASSIFICATION_HAS_UNASSIGNED_RECORDS`): the
  admin assigns units to those records (`POST /admin/entities/{id}/records/assign-units`), then plans again. It is
  refused too while the organization's entity has a field of its own keyed `unit`
  (`APP_UNIT_CLASSIFICATION_FIELD_KEY_TAKEN`): the admin renames or deletes that field. A release that drops the member from an entity the installed release classified is refused outright
  (`APP_UNIT_CLASSIFICATION_DROPPED`), whether or not anything depends on the entity: keep the member, or move the
  records to a new entity.
- **A person with no unit files nothing.** A record is filed in its creator's primary unit, so a person the
  organization has not placed in a unit cannot create one, and neither can a service principal an admin has not
  placed: a workflow that runs unattended names the unit with `destinationUnit` instead.

## A person's profile

A record tied to an AgentFlow user, such as an Employee, is an ordinary entity with one reference to Users that a key
covers alone and that names an inverse. Users itself takes no fields from a package.

```json config
{ "key": "employee", "name": "Employee",
  "fields": [
    { "key": "user", "label": "Account", "type": "reference", "target_entity_id": "ffffffff-0000-0000-0000-000000000001",
      "inverse_key": "employee", "inverse_label": "Employee" },
    { "key": "department", "label": "Department", "type": "text" },
    { "key": "salary", "label": "Salary", "type": "number", "recommendedSecured": true }
  ],
  "natural_key": [{ "id": "by_user", "name": "Account", "fields": ["user"] }],
  "display_field": "department" }
```

- **The link**: a single `reference` to Users with `inverse_key` and `inverse_label`, and a `natural_key` entry over
  that field alone. The manifest's `requires.entities` lists `user` (`manifest.md`). Never make `user` `required`: a
  worker with no account is a profile with an empty `user`, and any number of those may exist. The link field itself
  cannot be `recommendedSecured`; `agentflow-app lint` reports `profile_link_invalid` for each of these.
- **The installed name**: the inverse a package adds to Users is installed as `<prefix><handle>`, here
  `rfx_hrm__employee`, which is `installedKey("rfx/hrm", "employee")`. The body writes the handle (`employee`); a workflow path writes the
  installed name in full (`workflows.md`, "A person's profile in a path"). Packing from the designers rewrites the typed
  paths for you and warns about the rest.
- **Access**: each person reads their own profile with the record scope `{ "kind": "field", "field": "user" }` on
  `read` and `list`; HR reads at organization scope. Mark a confidential field `"recommendedSecured": true`, since a
  package never secures a field (`access.md`).
- **Records about a person** (a leave request, a contract) reference the Employee, not the user, and each person
  reaches their own with `{ "kind": "parent_field", "field": "employee", "parent_field": "user" }`. HR can then file
  one for a person with no account.
- **Filling the creator's profile**: `"default": { "kind": "creator" }` on a reference (or a reference list) to
  `${entity:employee}` fills the Employee record of the person creating the record, as it fills the person on a
  Users field. The target must hold exactly one profile link, or `agentflow-app lint` reports
  `creator_default_invalid`. A person with no Employee record leaves the field empty, so a `required` one refuses
  their create (422) and an optional one stays empty; a service key fills nothing, as for any creator default. The
  create form leaves the field empty and says the person's own record fills it. A deployment without it fails the
  field at install.
- **Finding a profile from a user**: read it inline through a path, or with `getByKey` (`steps.md`).
- **Adding the link to an entity that already holds records takes two releases**: ship the `natural_key` in one
  release and the `inverse_key` in the next. The key a release adds is still building when the inverse is set, so
  the plan refuses the release with `APP_PROFILE_LINK_NEEDS_KEY_FIRST` at `/inverse_key` on the field, before any
  step runs. An entity with no records takes the key and the inverse in one release.
- **A creator default pins its link.** While a field's creator default fills from the profile entity, nothing may
  clear the link's inverse, add a second link or delete the link (`409 ENTITY_FIELD_IN_USE` naming the field). A
  release that drops the link drops the defaults that fill from it in the same release: the install takes them off
  first, whichever the manifest lists first. A default the organization added itself blocks the release the same
  way, naming its field.

## The page its records open at

`"record_page": "/articles/{{ record_id }}"` makes every link in AgentFlow that opens a record of the entity (search, a list, a
mention, a notice, an email, a source the assistant cites) lead to that page of the package's module, with the record's id in
place of `{{ record_id }}`. Only a person who may open the app's module and read the record is sent there. Anyone else, and every
deployment with modules off, gets AgentFlow's own page.

- It needs the package's `ui` (`needs the package's ui`) and no `work`. Declare it when the module has a page for reading one record.
- The path follows the rule of `work.module_page` (`work.md`): it starts with `/`, holds `{{ record_id }}` exactly so at most once and no
  other `{{` or `}}`, and has no `//`, `\`, or `.` or `..` segment. The 200-character limit counts the path with the id in it, so a path
  that holds the placeholder is at most 179 characters. Lint reports `record_page_without_ui` or `record_page_invalid`.
- An entity with `work` may name both. Its work (My Work, a work notice) opens at `work.module_page`, everything else at `record_page`. With
  only `record_page`, its work opens there too. With only `work.module_page`, its records open on AgentFlow's page.
- A link may carry a place in the page, `…#sick-leave`, which the module reads from its own path (the `agentflow-ui-module` skill's `routes.md`).
  Leave `#` out of `record_page` itself: a page that declares one loses the link's place.
- A link to a comment stays on AgentFlow's page, which shows the thread. A reference field shows the record it names as a chip, which
  is no link.
- The page is the app's: an organization cannot change it, and a release may change it alone.
- It needs platform `2028.03`, which `build` raises `minPlatformVersion` to (`manifest.md`).

## Comments

`comments` makes an entity's records take a comment thread: `{ "enabled": true, "closed_when": { "join": "and",
"leaves": [{ "kind": "field", "rule": { "field": "frozen", "op": "eq", "value": true } }] } }`. `closed_when` is
optional and makes a record's thread read-only while it holds. Its leaves are field leaves over the entity's own
declared fields (no `reference.field` hop): posting a comment writes nothing, so a write leaf is refused. Once
installed the setting is the app's: an administrator's change is refused until the app is detached. A release
that drops `comments` turns comments off and keeps the comments already posted.

**A package that ships a `detail` view places the thread itself.** Installing never adds the block: the record
page draws the stored layout as written, so a layout without one shows no comments, and a comment notice links
to that page. Put `{ "kind": "comments" }` in the layout, at the bottom of the wide column (the generated default
puts it there). A package with no `detail` view gets the generated default, which already holds it.

## Starter records: `seed`

Some apps need records the moment they are installed: a list of categories that other records point at, say.
There are two ways to give them, and each fits a different kind of data:

- **A seed** (this section), for data that is the same in every organization: the same codes and names, chosen
  before anyone has looked at the organization. The install creates the records, the setup page shows how many each
  entity creates and which keys a record of the organization already holds before the admin approves, and nobody
  has to do anything else. It costs literals only, records fixed once seeded (a later release cannot change them),
  no owner or creator on them, and an AgentFlow deployment from before seeds refuses the whole package.
- **The app's own screen** (next section), for data that depends on the organization: names in the admin's
  language, values taken from records the organization already has, a choice the admin makes. It costs a screen
  and its code, and a person has to confirm it.

`seed` is a list of record bodies on the entity, each naming fields by key with literal values. An entity that
`requires_unit_classification` takes none: there is no unit to file a seed in. A `category`
entity keyed by its code:

```json config
{ "fields": [
    { "key": "code", "label": "Code", "type": "text", "required": true },
    { "key": "active", "label": "Active", "type": "boolean", "default": { "kind": "literal", "value": true } }
  ],
  "natural_key": [{ "id": "by_code", "name": "Code", "fields": ["code"] }],
  "seed": [
    { "code": "general", "name": "General" },
    { "code": "billing", "name": "Billing" }
  ] }
```

A seed may set `name` without declaring it (Fields, above). What a seed may hold:

- **Only on an entity with a `natural_key`.** Every body sets every field of the first key set (`by_code` here),
  and no two bodies share a key. The key is how the install tells a record it has already seeded from one it has
  not.
- **Literals for the entity's own fields**: a string for `text`, `date` and `datetime`, a number for `number`,
  `true` or `false` for `boolean`, one of the values for `enum`, a list of values for `multi_select`. A
  `reference`, `reference_list`, `file`, `list`, `formula` or `auto_number` field cannot be set, nor a rollup, nor a
  field the entity does not declare, the fields its `work` seeds included. A field the body leaves out takes its
  `default`, and an `auto_number` is drawn as for any record.
- **No references.** A seed is copied as written, never translated, so a string that contains `${` or starts with
  `@` is refused. A seed cannot point at another record or read a parameter.
- **At most 1,000 bodies in the package**, across all its entities.

`pnpm build` refuses a `seed` that is not a list, a body that is not an object, a `${`, a leading `@`, and more
than 1,000 bodies in one file. It does not check the key or the field types, and neither do `lint` and `seal`:
AgentFlow refuses those when the package is uploaded, with `PACKAGE_BODY_INVALID` and the place,
`objects/entity/<key>.json seed/<index>/<field>`. An AgentFlow deployment from before seeds existed refuses every
package that has one, with the same code.

**What the install does.** It creates each body as a record after the entity's rules and stage model are in place,
and they judge it as they judge any create: a rule about the record applies, a rule about the person writing does
not (nobody is writing), and the status must be one the stage model lets a record start in. A seed has **no owner
and no creator**. So a `creator` default fills nothing (and a `required` field with one refuses the seed), a grant
with `own` scope never reaches a seed, and a record scope on a people field matches nobody until someone fills the
field: give the people who use these records a grant with `organization` scope. A seed AgentFlow refuses (a rule,
a required field left empty, a status the stage model does not start in, a malformed date) shows on the setup page
as `APP_STEP_FAILED` on the entity at `<code>:/seed/<index>`, with AgentFlow's message, and the plan cannot be
approved while it stands. On an upgrade the organization's own rules on the entity judge a new seed too. The
setup page lists, under "Starter records", how many records each entity creates and which keys a record of the
organization already holds; the run page lists what was created.

**Upgrade, undo and reattach.**

- **An upgrade creates only the seeds whose key the app has never seeded in this organization.** A seed already
  created is never written again: an admin's edit stays, a record the admin deleted stays deleted, and new values
  for that key in a later release change nothing. A release that drops a seed leaves its record. To change records
  already seeded, change them another way: the admin, or a workflow a person starts.
- **A key a record of the organization already holds** is left as it is, and the setup page lists it as already
  there.
- **A seed an upgrade adds is a new record like any other**, so an armed trigger on the entity starts for it. A
  first install's seeds start nothing, because triggers install off.
- **Undo removes the seeds nobody changed**, with their entity. A seed someone edited or commented on blocks undo,
  as any record does, and so does a record of the organization that held a seed's key. After an undo, installing again seeds
  again.
- **Detach keeps what was seeded**, so a reattach seeds only keys the app has never seeded.
- **Seeds stay keyed by the key set the app's first seeds of the entity were recorded under**: the entity's first
  key set at that install. A later release may add key sets or list them in another order, but every seed must keep
  setting that key's fields; one that does not is refused at `VALIDATION_ERROR:/seed/<index>`.
- **An entity's first natural key and its first seeds may come in one release**, but when the entity already holds
  records its seeds wait: the key is built after the install, so the install creates none of them and the setup
  page and the run page say the entity waits for its key. The next upgrade (or a reattach) creates them, once the
  key has finished building. An entity with no records yet, or one that already has a key set, seeds at once.
  Only a later release (installing the same version again is refused, `APP_VERSION_NOT_NEWER`) or a detach and
  reattach seeds a waiting entity, so adding the key in one release and the seeds in the next seeds them sooner.
- **`agentflow-app init --from` does not carry seeds**, because AgentFlow's Pack does not write them: add them to
  the converted config by hand.

## Starter records the app creates itself

For data that depends on the organization, give the app a screen that proposes the records and creates them when
an admin confirms: a UI module (the `agentflow-ui-module` skill). A seed cannot do this: it is written at install,
before anyone has looked at the organization, and holds literals only. A screen can read what the organization
has, word the records in its language, and ask. What keeps pressing it again, or after a change, safe:

- **Show what will be created first.** List the records with their values, and the ones already there, and create
  nothing until the admin confirms.
- **Create each by its natural key.** Give the entity a `natural_key`, and send each record as a create,
  `POST /entities/{entity_id}/records` (`records-api.md` of the `agentflow-ui-module` skill). A `409` with
  `ENTITY_NATURAL_KEY_CONFLICT` means a record already holds that key: count it as already there and go on, so a
  second press creates nothing twice.
- **Use a create, not an `upsert`.** An upsert (a workflow's `upsert` step, say) finds the record by its key and
  writes its values over it, so a second press would undo whatever the admin changed. A create leaves a record that
  exists as it is.
- **Count a record the admin retired as present.** Give the entity a way to retire a record that keeps it, such as
  the `active` field above, and count a retired one as there, so the screen never brings it back. A deleted record
  frees its key: the next create of that key makes a new record, and the key alone cannot tell it from one never
  created. If deleted records must stay deleted, the screen has to remember what it created, in a record of the
  app's own.
- **Order the creates so a failure part-way leaves a safe state.** Each create is its own write, and nothing undoes
  the ones before a failure. Create the records others point at first (a team before the items under it), and
  anything that turns behaviour on last, so a stop half-way leaves records nothing uses yet; the next press
  creates the rest by key.
- **The create runs as the person who confirms.** They need a `create` grant on the entity, rules about the person
  writing judge them, and they are the record's creator. The create keeps only the fields the entity's create form
  binds ("The create form", above).

## A source: an entity filled from a synced stream

`source` fills an entity from a stream that a connection syncs: an ERP's `purchase_order`, HubSpot's `contacts`.
AgentFlow does the work itself, from the connection's changes: it creates and updates the records, removes the
lines the source dropped, resolves references between the entities you map, and honours deletes. You write only
the map:

```json
{ "source": {
  "connection": "${param:erp}", "stream": "purchase_order",
  "fields": {
    "po_number": { "from": "number" },
    "status": { "from": "status", "values": { "pending_approval": "draft" } },
    "vendor": { "ref": "${entity:vendor}", "key": ["company_erp_id", "vendor_erp_id"] },
    "taxes": { "from": "taxes", "items": { "rate": { "from": "rate" } } }
  },
  "lines": {
    "entity": "${entity:po_line}", "from": "lines", "key": ["erp_line_id"], "parent": "purchase_order",
    "fields": {
      "item": { "ref": "${entity:item}", "key": ["^company_erp_id", "item_erp_id"] },
      "qty": { "from": "qty_ordered" }
    }
  },
  "on_delete": "delete"
} }
```

- **`connection`** is a `${param:…}` of type `connection_ref` (`manifest.md`). The admin chooses the connection when
  installing, and the stream is read through it. Give a package one parameter per connection it maps from.
- **`stream`** is an ERP's object name (`purchase_order`, `vendor`) or a stream the connector offers (`contacts`,
  `deals`). Two entities in a package cannot read one stream through one connection.
- **A `from` path is the platform's canonical path, never the ERP's own field name.** An ERP stream is read in the
  provider-neutral ERP model, and the connector converts its records into it: a vendor's tax number is `tax_code`
  whether the ERP calls it `vat` (Odoo) or something else. A vendor's main paths are `code`, `name`, `tax_code`,
  `currency`, `email`, `phone` and `addresses` (each with `kind`, `line1`, `line2`, `city`, `region`), and every record
  has `erp_id`, `number`, `company_erp_id`, `deleted` and `custom`. The worked map of each object is
  `sdk/apps/erp-core/config/entities/*.json` (a vendor's, a purchase order's with its lines); `sdk lint` reports a path
  the stream does not have as `source_path_unknown`. A path you write from the ERP's screen or API will fail there.
- **`fields`** maps a field key of this entity to where its value comes from. `{ "from": "number" }` copies a
  path of the stream's record (dotted, `properties.<name>` for HubSpot). `values` maps an enum's source values
  to the field's options. `{ "from": "taxes", "items": { … } }` writes a list of objects into a `list` field,
  copying each item's paths into its columns. `{ "ref": "${entity:vendor}", "key": [ … ] }` points at the record
  of another mapped entity: `key` has one path per key part of the target's stream (an ERP record is keyed by
  `company_erp_id` and `erp_id`), and `""` stands for a part that stream leaves empty. Add `"line": [ … ]` to
  point at a line of a lines entity.
- **`custom.<key>`** is a path too, for a field the organization maps on its ERP connection (an Odoo `x_…` field):
  `{ "from": "custom.risk_rating" }` in `fields`, a line's own `custom.cost_center` inside `lines`, and
  `^custom.risk_rating` for the parent's. The key is lower-case letters, digits and single underscores, starting
  with a letter, at most 40 characters. It reads the value, not the `{ type, value }` entry that holds it, so it
  copies like any scalar, and an empty field is null. Every key you read is required: setup refuses a connection
  that has not mapped it, or has mapped it as a type the field cannot hold (a text key goes into a text, enum, date
  or datetime field, a number key into a number field, a boolean into a boolean, a date into a date or datetime).
  Those three are the only places a custom path is read: lint refuses `custom.<key>` inside a list mapping's `items`
  and a header path into a line's `custom` (`lines.custom.<key>`). The organization chooses which ERP field a key
  reads, so list the keys your package reads in its install notes.
- **`lines`** writes one list in the record to a child entity, a record to a line. `key` is the paths, inside a
  line, that identify it; `parent` is the lines entity's reference field that points back at this entity; `fields`
  is mapped as above, and `^path` reads the parent record. One level only: anything deeper is a `list` field.
- **`on_delete`** is `"delete"` (the record and its lines go to the trash) or `{ "flag": "<boolean field>" }`
  (the record stays and the field is set true, since records have no archive).

**The records are read-only.** Only AgentFlow writes a sourced entity and its lines entity. A person, a script, an
API call and a workflow step are all refused with `ENTITY_SOURCE_OWNED` (409); formula, rollup and auto-number
fields still compute. Keep what people add (notes, a decision, a flag) on an entity of your own that references
the synced record. If the admin detaches the app, the records become the organization's to edit.

**The build refuses**, at the pointer verification would name (so you learn at build, not at seal):
- a `connection` that is not a `connection_ref` parameter;
- `rules`, `stage_model`, `work` or `create_form` on a sourced entity or its lines entity: nothing but AgentFlow
  writes them, so there is nothing to govern;
- a mapped field the entity lacks; a copy into anything but a text, number, boolean, date, datetime or enum field;
  `values` onto a value that is not one of the field's options, or into a field that is not an enum; `items` into
  a field that is not a `list`, or into a column it lacks;
- a `ref` into a field that is not a reference to that entity, to an entity that is not read through the same
  connection, or from a field that is `required` (a reference is written after its record, and is empty until the
  target arrives);
- a `^` path outside `lines`; a `lines.parent` that is not a reference field of the lines entity to this entity;
  a flag that is not a boolean field;
- a lines entity that has a source of its own or that a second source names, and a second source on one stream of
  one connection.

A `ref` or a lines entity names an entity of this package, or `${dep:<package id>#entity:<key>}` of a package in
`requires.packages` (`manifest.md`, "Depending on another package"). The builder takes a required package's entity
on trust: it cannot see that package, so it does not check the key it exports, the fields of a lines entity it
owns, or the connection it is read through. A reference field to it names the same `${dep:…}` as its
`target_entity_id`.

**`lint` checks the rest against the stream** (`lint-problems.md` in the release skill): that the stream and every
path exist, that a path's type fits its field, that every enum option the stream can send has a place, and that a
`ref` has as many key parts as its target's stream. A custom HubSpot property and a `custom.<key>` are not judged by
`lint`: the setup page checks them against the connected account.

Things that build and then cost you:
- **A reference to a synced entity wants `"on_target_delete": "clear"`.** The default, `restrict`, refuses the
  ERP's delete of the target, and that version stays unapplied (`constraint_failed`) until someone intervenes.
  **`clear` and `required` do not go together**: clearing a required field would leave records every write refuses, so
  AgentFlow refuses the pair at install (`ENTITY_REF_DELETE_BEHAVIOUR_REQUIRED`) and `build` refuses it first. Leave the
  reference optional and ask for it where it matters: `required_fields` on the stage move that needs it
  (`rules-and-stages.md`) refuses the move while the field is empty. The same holds for a field a `natural_key` names
  (`ENTITY_REF_DELETE_BEHAVIOUR_KEY_MEMBER`): a record whose key part cleared would drop out of the key silently, so
  leave the field out of the key, or keep `restrict` and accept the parked delete.
- **A version that will not save is retried, then parked.** A `required` field the source leaves empty, or an enum
  value with no option, fails that record only; after 24 attempts it shows in the app's needs attention and an
  admin retries it. A newer version of the record clears it.
- **A freshly installed app loads what the ERP already holds.** The first poll of each stream a source reads runs its
  first full load: every open document (Odoo: open purchase orders not fully invoiced, their receipts, unpaid bills)
  and all master data. A closed or paid document arrives when it next changes, or when an admin loads the full
  history (`POST /api/v1/admin/integrations/connections/{id}/load` with `{"scope": "all"}`).
- **An installed source cannot move.** Choosing another connection once records exist is refused
  (`APP_SOURCE_CONNECTION_LOCKED`): undo and install again. An upgrade cannot change the stream or a lines `key`,
  or drop `lines` (`APP_SOURCE_INCOMPATIBLE`).

## An extension: fields on another package's sourced entity

A package that requires another package's sourced entity (`rfx/erp-core`'s vendor) can add fields to it and have
AgentFlow fill each from the ERP's custom fields: one file in `config/entity_extensions/`. Use it for a company's own
ERP field (an Odoo `x_…` field). Data that is not in the ERP stays in an entity of your own with a reference to the
record (`manifest.md`, "Building on another package").

```json
{
  "key": "vendor_risk",
  "extends": "${dep:rfx/erp-core#entity:vendor}",
  "fields": [
    { "key": "risk_rating", "type": "enum", "label": "Risk rating",
      "enum_values": [{ "value": "low", "label": "Low" }, { "value": "high", "label": "High" }] }
  ],
  "source": {
    "fields": { "risk_rating": { "from": "custom.risk_rating", "values": { "L": "low", "H": "high" } } }
  }
}
```

- **The file** is named for its `key`. `extends` is `${dep:<package id>#entity:<key>}` of a package in
  `requires.packages` whose `access` entry names that entity (`"read"` is enough). The entity must be one the other
  package fills from a stream, as the source's entity or as its lines entity (a cost center on each line): setup
  refuses any other (`extension_target_not_sourced`). A package extends each entity once.
- **`fields`** are the new fields: `key`, `type` (`text`, `number`, `boolean`, `date`, `datetime` or `enum`, the
  types a source copies into), `label`, `description`, `enum_values` and `recommendedSecured`. An `enum` needs
  `enum_values` and any other type refuses them. A field is never `required` and has no formula and no default, and
  `label` and `description` are strings: leave them out rather than write null. `recommendedSecured` is advice that
  nothing reads yet, so say in your install notes which fields to secure, and who should read them:
  `recommendedReaders` is refused here as any other member is.
- **`source.fields`** has one copy for each field and nothing else: `{ "from": "custom.<key>" }`, with `values` for
  an enum to map the ERP's values to the field's options. `custom.<key>` is a key the admin maps in the ERP
  connection's Custom fields (`A source`, above): the header's for the source's entity, a line's own for its lines
  entity. There is no `ref`, `items`, `^` path or canonical path: a standard ERP field belongs in `rfx/erp-core`.
- **The field's key on the entity is yours plus a prefix.** It is installed as `<prefix>__<key>`, the package id with
  `/` and `-` written `_`, then `__` (`rfx_ap_match__risk_rating` for the package rfx/ap-match). Name it by that key in
  your own formulas, views and workflows: a formula on an entity of yours that reads through a reference to the
  vendor is `vendor.rfx_ap_match__risk_rating`. The installed key is the same on every organization. `lint` accepts
  your prefix only before one of your extension fields' keys; any other word that starts with it is refused as
  `installed_key_literal`. Such a formula follows the rules of "Formulas and rollups": the value is stored on your
  record at its last write, so a change to the vendor's rating reaches it on that record's next write, and a workflow
  that decides on your record needs its principal to read the vendor (`manifest.md`, "Building on another package").
- **Where the field shows.** It is an ordinary field of the vendor entity, so it is among the entity's filters, and on
  a record's page whenever the page is the generated one, which lists every field the reader may read. A page or a
  list the base package ships is the base package's: a `detail` view draws the layout it was written with, and a list
  view shows the fields in its `columns`, so the extension adds no column or layout slot to them, and a dependent
  cannot change them (`rfx/erp-core` ships one `all` list view per entity and no `detail` view). A view the
  organization makes of the entity can list the field.
- **The records stay read-only.** The sync fills the field in the same write that creates or updates the vendor, and
  nobody else writes it (`ENTITY_SOURCE_OWNED`). While the app is installed the organization cannot delete the field
  or narrow its options (`APP_OBJECT_GUARDED`).
- **Setup judges each extension** as one checklist item: the connection must map every `custom.<key>` the extension
  copies, at the level of the entity (header or lines), with a type the field can hold (`custom_field_not_mapped`,
  `custom_field_type_mismatch`), and the entity must have a source. List the keys in your install notes, since the
  admin maps them first. An admin cannot remove a key an installed extension copies (`CONNECTION_CUSTOM_FIELD_IN_USE`).
- **An install fills the records that already exist.** Installing, an upgrade that changes the copies, a reattach and
  turning the app on again queue every record the source has applied, so a vendor synced before the install gets its
  value when the job runs. A record whose last version predates the key being mapped gets its value at its next
  change in the ERP, or when an admin loads the stream.
- **A value the field cannot take holds the record.** An enum value the ERP sends that `values` and the options do
  not take fails that whole update, the base fields of the vendor with it, until you ship the option or the ERP
  changes. List every value the ERP can send, or use a text field.
- **An upgrade** adds a new field, and a field's label, description and options follow the release. **A field's type
  cannot change**: the plan is blocked (`extension_field_type_changed`), so ship the new type as a field of another
  key. A field you drop stays on the entity as the organization's, with its values, and is no longer filled; dropping
  the whole extension does the same, and declaring it again takes the fields back by their installed key. Pointing
  `extends` at another entity adds the fields there and leaves the old entity's fields to the organization the
  same way.
- **Undo and detach.** Undo deletes the extension's fields with their values, and is refused while a view, rule or
  metric of the organization's uses one. Detach leaves the fields as the organization's, with their last values, no
  longer guarded or filled; reattach takes them back.
- **The build refuses**, at the pointer verification would name: a member beyond `key`, `extends`, `fields` and
  `source`; an `extends` whose package is not in `requires.packages` or has no `access` entry for the entity; a
  field with no copy and a copy that names no field; a `from` that is not `custom.<key>`; `values` onto a value
  that is not an option; and a second extension of one entity.
- **A package with an extension needs platform `2026.11`.** The builder raises `minPlatformVersion` to it, and a
  deployment before it refuses the package at upload.

## A source on another package's entity: fill its records

A package that requires another package's entity (a standard vendor entity) can fill **records** of it from a synced
stream, without owning the entity: one file in `config/entity_sources/`. Three things look alike, so pick by what you
own:

| You want | Write | The entity |
|---|---|---|
| to own the whole entity and fill all of it from a stream | a `source` in your own entity file ("A source", above) | yours; every record is read-only to people |
| to add fields to another package's sourced entity | an extension ("An extension", above) | the other package's, which already has a `source` |
| to fill some records of an entity another package owns, beside the organization's own records | an entity source (this section) | the other package's; only the records the source filled are locked |

```json config
{
  "key": "vendor",
  "entity": "${dep:rfx/standard#entity:vendor}",
  "mode": "records",
  "connection": "${param:erp}",
  "stream": "vendor",
  "match_key": ["name"],
  "fields": {
    "name": { "from": "name" }
  },
  "on_delete": { "flag": "inactive" }
}
```

The target is a package (rfx/standard) whose vendor entity has no `source` of its own: an entity another package
fills whole (`rfx/erp-core`'s vendor) refuses a records source at install (`source_entity_owned`). The stream and its
paths are the canonical ERP model's, not Odoo's (`vendor`: `name`, `tax_code`, ...; see the bullet "A `from` path" in "A source", above), which `sdk lint` reads.

- **The members are closed:** `key`, `entity`, `mode`, `connection`, `stream`, `match_key`, `fields`, `lines` and
  `on_delete`. Any other member is refused at its own pointer. `key`, `entity`, `mode`, `connection`, `stream`,
  `fields` and `on_delete` are required; `match_key` and `lines` are optional and, when written, are never null.
  The file is named for its `key`.
- **`entity`** is `${dep:<package id>#entity:<key>}` of a package in `requires.packages`, and that package's `access`
  entry for the entity must be `"write"` with every field the source touches in its `fields` (`manifest.md`,
  "Building on another package"). Your own entity, a package you do not require, `read` access and a slot by installed
  key are refused (`/entity`). **`mode`** is `"records"`.
- **`connection`** is `${param:<name>}` of a `connection_ref` parameter, with `category` `crm` or `erp`, as for an
  entity's `source`. **`stream`** names a stream of that connection and matches `^[a-z][a-z0-9_]*$`: lower-case letters,
  digits and `_`, starting with a letter, at most 64 characters (a `key` at most 40). `sdk lint` reads it against the same catalogue as an entity's source.
- **`fields`** maps the target's fields, as an entity's `source.fields` does: a copy `{ "from": "<path>" }`, a list, or
  a reference to your own entity or to a required package's export, with `^` paths only inside `lines`. **Every key
  must be a field the access entry lists**, because those are the fields the package may write. The builder cannot see
  the target's own fields, so a mapped type the field cannot hold is judged at install, not at build.
- **`match_key`** lists the fields that tell "the same record" in the ERP and in the organization (below). Each item
  is a field the access entry lists and that `fields` maps, written once. It is refused (`/match_key`) when empty,
  not a list, or written beside `lines`. A reference field makes a poor key: references resolve after matching, so it
  matches nothing.
- **A reference to another entity resolves through that entity's own source.** `{ "ref": "${entity:vendor}", "key": [...] }`
  is written as the id of the record that a source of the *target* entity filled under that key, so the target needs a
  source: a sync app that fills purchase orders also declares records sources for the vendors, items and currencies its
  orders reference, or relies on another installed source of them (core takes the entity-mode source of the entity,
  else this installation's own, else the first). With none, the reference is null and nothing waits. `key` must equal
  the target stream's record key byte for byte: every ERP stream is keyed by two parts, `company_erp_id` then the
  record's own id, so a ref lists two paths of the *referring* record: `["company_erp_id", "vendor_erp_id"]`, and
  inside lines `["^company_erp_id", "item_erp_id"]` (`^` reads the parent). Parts are written as text, `""` is an empty
  part (a currency or a unit belongs to every company: `["", "currency"]`), and the last part is the target's own id: a
  reference whose last part is empty is null. A reference to an entity of another package it requires is a field of
  your mapping like any other and is listed in `access.fields`. The worked refs are in
  `apps/erp-core/config/entities/purchase_order.json`.
- **An ERP enum is mapped with `values`.** `{ "from": "status", "values": { "draft": "draft", "sent": "pending" } }`
  maps the ERP's canonical value to one of the target field's options; a value with no entry is written as is when it
  is an option, and otherwise the record is kept and retried (`value_not_allowed`) until you ship the option or map it,
  so list every value the stream can send. Because a source's write is judged by no stage model, any status the
  target's stage model holds may arrive, whatever its movers say. You must know the target's options (read its entity
  file); the builder cannot see them, and `sdk lint` reports an unmapped value as `source_enum_unmapped` only on an
  own lines entity.
- **Canonical line paths** of a purchase order (`lines`): `erp_line_id`, `line_no`, `kind`, `description`, `uom`,
  `qty_ordered`, `unit_price`, `discount_percent`, `taxes`, `amount_untaxed`, `amount_total`, `qty_received`,
  `qty_billed_posted`, `qty_billed_draft`, and the header's `amount_untaxed`, `amount_tax`, `amount_total`, `status`,
  `raw_status`, `order_date`, `currency`. Another object's are in its file under `apps/erp-core/config/entities/`
  (`purchase_order_line.json`, `vendor_bill_line.json`, ...): copy the `from` of the field you want, do not guess.
- **`lines`** turns the source into a document with its lines (an order and its order lines), written as an entity
  source's `lines` is. A lines entity of your own is yours alone: it has no `source` of its own, no other source fills
  it, and its `parent` is a reference field that points at this source's `entity` (`${dep:…}`). A lines entity that is
  a required package's export needs the same `write` access, with its `parent` and every mapped field listed.
- **One source per target entity in a package.** A second file for the same `entity` is refused at the second.
  **Several packages' sources may share one entity**; that is allowed.
- **`on_delete`** says what happens when the ERP deletes the record: `"delete"` or `{ "flag": "<field>" }`, and
  nothing else. The flag is a boolean field of the target that the access entry lists (the builder checks it is listed,
  not its type). Choose by who else works on the record:
  - `"delete"` to follow the ERP: the record goes to the trash, a person can restore it, and it comes back
    unlinked (no longer the source's).
    The delete runs as a person's would: a field that references the record with the default `on_target_delete:
    restrict` refuses it and the row parks (`constraint_failed`), so a package that references the entity says
    `clear` or `cascade`.
  - `{ "flag": "inactive" }` when people or other apps work on the record (documents reference it) and it must not
    disappear: the source sets the flag true, and writes it false again if the ERP brings the record back.
  This is guidance; the builder accepts either.
- **The target's own rules do not judge the sync.** The platform writes for the source as it does for a conversation:
  neither the target entity's stage model nor its `rules` judge the write, so a synced document may arrive already
  `approved` (the ERP is the authority), and a package that has rules and a stage model is a valid target. The
  records the source filled are locked to everyone else (`409 ENTITY_SOURCE_OWNED`), paused source included; people
  and workflows stay judged by the rules and the stage model on the organization's own records, except at a matching
  link (below). Creating new records
  stays open to people.
- **The install checks the source** (`source_entity_owned`, a setup problem on the source's item). It refuses a
  records source on an entity that already has an entity-mode `source` (yours or another package's, installed or in
  the same plan); an entity-mode `source` on an entity that already has any other source; and a lines entity that two
  sources would both fill. Two records sources on one entity are fine.
- **Matching is off when it installs, and an admin turns it on for each source.** With it off the sync only creates:
  a record it has not seen is created, and one whose natural key (a field the target keeps unique) is already held by
  another record parks as `key_taken` with that record's id. With it on, a record the source has not seen is looked up
  by `match_key`: one candidate is linked (**the link and its first overwrite are the source's write: no rule and no stage model of the
  target judges them, even on an organization's own record that a rule locks**, and from then on the record is owned and
  locked; this is why only an admin turns matching on, the link is audited as `entity_source.record_linked`, an exact
  key on a header-only source is required, several candidates park, and in practice only masters such as vendors are
  linked; the sync overwrites its mapped fields from then on, and the record is
  locked), none creates a record, and several park as `match_ambiguous` with their ids. A source with `lines`
  never matches. Tell the admin in your install notes which field is the key, and that an Odoo duplicate does not
  merge until matching is on.
- **Parked rows show ids only.** The parked list of a source and the app's attention entry carry the record ids the
  failure names, never text from the ERP; the admin fixes the data and retries per source.
- **Lifecycle.** Pausing the app keeps the records, their link and the lock. Detaching the app, undoing it, and an
  upgrade that drops the file **unlink every record it filled and keep them**: they become ordinary records a person
  may write, and the audit entry counts them as `unlinked_records`. Reattaching starts the source again and replays
  what the ledger holds, linking by matching when it is on and creating otherwise. An upgrade that changes the map
  replays the ledger to the source. **Keep the file's `key` across releases**: the same `key` keeps the source's
  identities and its matching switch; renaming the key is a new source, which starts empty and drops the old one. The
  stream and a lines entity's key cannot change once records exist (`APP_SOURCE_INCOMPATIBLE`), and neither can the
  connection (`APP_SOURCE_CONNECTION_LOCKED`).
- **Deploy order.** An older platform build does not know the kind (refused at upload or at activation), so the platform team puts
  the API and every worker on the new build before the first upload. After an installation holds one, the platform
  cannot roll back below that build (an older image fails to read the ledger row). A package with an entity
  source needs no `minPlatformVersion` of its own: the builder raises nothing for it, and the month the other
  features of your package need already covers it.
- **The build refuses**, at the pointer verification would name: a member beyond the nine; an `entity` or a `fields`
  key the access entry does not cover; a `match_key` item not listed or not mapped; a source with both `match_key`
  and `lines`; an `on_delete` that is not `"delete"` or `{ "flag" }` of a listed field; a second source of one target;
  and a lines entity of your own that is sourced elsewhere or whose `parent` does not point at the target.
