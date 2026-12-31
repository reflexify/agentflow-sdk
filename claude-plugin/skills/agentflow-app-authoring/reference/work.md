# Work: a record as a task

Write `work` on an entity whose records are tasks: people are assigned to them, claim them and finish them. It
puts the records in people's work lists (My Work), routes them to people, and runs clocks on them. It has at least one of `lifecycle`, `assignable`, `work_surface`, `deadline`:

- `assignable` and `deadline` need `lifecycle` (`needs work.lifecycle`);
- `work_surface` needs `assignable`.

Beside them, `module_page` names where a record's work opens in the package's UI module. It needs `work_surface` and the
package's `ui` (below). `message_actions` puts buttons in the emails about the record's work. It needs `work_surface`
(below). The document contract is not part of `work`: it is the entity's own member `document`, written
beside `work`, that makes a record hold one file that AgentFlow reads and fills fields from; it needs no work
contract (below). `build` refuses `work.document` with `DOCUMENT_CONTRACT_MOVED`, and so does AgentFlow.

## A record as a task, or a Human step's task

Two things give people a task:

- **`work` on an entity** makes each record a task. People claim the record, finish it by moving its status, and
  find it in My Work.
- **A Human step** opens a task about the run's record. The task is a record of AgentFlow's own Workflow task
  entity, and the step's run settles it: when the holder picks an action, when the step's deadline times it out
  (`sla` and `escalation`, `workflows.md`, "A deadline on the task"), when its end condition holds, or when the run
  ends. The action picks the run's next step.

Both on one record are two tasks: two lines in My Work, each claimed on its own, and claiming one leaves the other
offered. The Human step's task does not end when the record's work does, such as on a move to a done status by
hand, unless the step's end condition tests the record's status (`workflows.md`).

| | `work` on the entity | A Human step |
|---|---|---|
| The task is | the record itself | a separate task about the record |
| It ends when | any write moves the record's status into `done` or `cancelled`, a person's or a workflow's | its holder picks an action, its deadline advances it, its end condition holds (`endWhen`), or its run ends |
| A workflow reads who holds it | yes: `claimed_by` on the record | no: a package cannot name the Workflow task entity |
| Another run can end it | yes, by writing the record's status | through the step's end condition, which a write to the run's record can make true (`endWhen`, `workflows.md`, "Human steps") |
| Its outcome | the record's status | the action, or the end condition's label, which picks the run's next edge |
| One outcome needs a field, such as a reason to decline | the transition's `required_fields` refuses the move while it is empty (`rules-and-stages.md`) | the action's `visibleWhen` offers it only once the record holds the field (`workflows.md`, "Human steps") |
| A deadline | a clock in `deadline`, with the organization's SLA and escalation policies (below) | the step's own `sla` and `escalation`, written in the package |

When a workflow must know whether someone holds the task, only `work` on the entity offers that. When the work may
be finished from outside one run, both do: `work` by any write of the record's status, `endWhen` by a condition over
the run's record, which keeps the step's actions and the run's edges.

## An example

```json config
{ "work": {
  "lifecycle": { "status_field": "status", "categories": { "todo": "active", "doing": "active", "done": "done", "cancelled": "cancelled" } },
  "assignable": { "claim": "readers", "rules": [{ "on": "start", "assign": [{ "kind": "dynamic", "source": { "type": "creator" } }] }] },
  "work_surface": { "priority": { "field": "priority", "values": { "low": "low", "medium": "normal", "high": "high", "urgent": "urgent" } } }
} }
```

An item is active while `todo` or `doing`; its creator gets it when work starts; anyone who can read it may
claim it; its `priority` field drives its priority in work lists.

## `lifecycle`

`{ "status_field", "categories" }`, both required. `status_field` is an own enum field. `categories` maps
every value of it, and no other, to `none`, `active`, `waiting`, `done` or `cancelled`.

## `assignable`

`{ "claim"?, "rules"? }`.

- `claim`: who may claim unassigned work: `candidates` (the people a rule assigned it to) or `readers`
  (anyone who can read the record).
- `rules`: at most 50 routing rules, each `{ "on", "when"?, "assign" }`:
  - `on`: `"start"` (when work starts) or `{ "enter": ["<status>", …] }` (when the record enters a status, the one it is
    created in included);
  - `when`: an optional condition, one JSONLogic operator over the record's fields, as a trigger's filter is
    written: `{ "==": [{ "var": "role" }, "tm"] }`, or `{ "and": [ … ] }` for several tests. It is not a rule's
    `condition`: the build refuses `{ "join", "leaves" }` and any object with other than one operator, which the
    install refuses as `WORK_ASSIGNMENT_RULE_INVALID`. A misspelled operator still builds and is refused at install;
  - `assign`: 1 to 50 assignees.

One write runs one rule, the first that matches. It assigns the work afresh: its assignees replace the earlier ones and
whoever held the work no longer does, except that a rule which finds exactly one person, and no group or unit, gives the
work to that person at once. So a rule that names a group on `{ "enter": ["open"] }` puts reopened work back to nobody in
charge.

The assignees:

| Assignee | Shape |
|---|---|
| a person | `{ "kind": "user", "id": "${param:<user_ref>}" }` |
| a group | `{ "kind": "group", "id": "${param:<group_ref>}" }` |
| a unit | `{ "kind": "unit", "anchor": { "type": "fixed", "unit_id": "${param:<unit_ref>}" }, "reach"?: "unit" or "subtree", "group"?: "${param:<group_ref>}" }` |
| a unit | `{ "kind": "unit", "anchor": { "type": "record_unit" }, "reach"?: "unit" or "subtree", "group"?: "${param:<group_ref>}" }`: the unit the record is filed in. It needs `requires_unit_classification: true` on the entity (`entities.md`); the builder and lint refuse it otherwise (`work_record_unit_anchor`) |
| from the record | `{ "kind": "dynamic", "source", "relation"?, "fallback"? }` |

For `dynamic`:

- `source`: `{ "type": "creator" }`, or `{ "type": "field", "key": "<field>" }`: a field the entity declares that
  is a reference or reference list to Users (each active person is a candidate) or to Groups (each group with an
  active member is a group candidate, offered exactly as a `group` assignee is, so people who join it later see the
  work too). Not a Units field, a formula or a secured field. A list gives at most 50 after duplicates are dropped;
  past that the record stays unassigned and the `fallback` is not used. The field is read when the rule runs, so a
  later change to it does not move work already started;
- `relation`: `{ "type": "direct" }`, or `{ "type": "manager", "levels": 1 }` to `5` (a manager needs a single
  reference to Users);
- `fallback`: up to 50 `user`, `group` or `unit` assignees, for when the source gives no one.

**A rule's pool has no `fallback`.** When the record has no unit, or nobody is placed there (in its `group`), it gives
no one. An assignee beside it in the same `assign` is given the work every time, not only then, and with nothing else
the record stays unassigned (anyone may still claim it under `claim: "readers"`). A `unit` may sit in a `dynamic`
assignee's `fallback`, but nothing stands in for an empty pool. For "the office's staff, else a lead", give the task
to a Human step, whose pool takes a `fallback` (`workflows.md`, "A unit pool").

**One unit pool per rule, fallbacks included.** A rule's `assign` names at most one `unit`, counting each `dynamic`
assignee's `fallback`: a pool beside a `dynamic` whose fallback is another pool is two. `build` refuses it at the
rule's `assign`, `lint` as `work_assignment_rule_invalid`, and the install as `WORK_ASSIGNMENT_RULE_INVALID`. An
`enter` status is `active` or `waiting`: work is live in no other status, so a rule there would assign nothing.

A pool at the record's unit sends each court's tasks to that court's own staff, because each record carries the unit it was
filed in. A Human step does the same for
its own task with a pool at the unit of the record the run is about, a different shape:
`{ "kind": "unit", "unit": { "mode": "inherit_trigger" }, "group"?, "reach"?, "fallback"?: [ … ] }` in `assignment.candidates`
(`workflows.md`, "A unit pool", which has when the `fallback` is needed); that pool is not restricted in a package and needs
no member on the entity beyond the classification that gives the record a unit.

A second rule that hands a record to a group when it enters a status (from the builder's README):

```json config
{ "on": { "enter": ["doing"] }, "assign": [{ "kind": "group", "id": "${param:automation_group}" }] }
```

## `work_surface`

`{ "priority": { "field", "values"? } }`: `field` is an own enum field, and `values` maps its values to
`urgent`, `high`, `normal` or `low`.

A record appears in My Work only when its entity declares `work_surface`: without it, routing still assigns the
record (a `record_unit` pool included), but nobody's My Work ever lists it.

## `module_page`

`"module_page": "/items/{{ record_id }}"` beside the contracts makes a record open at that page of the package's module,
from My Work, from a work notification and from its email, with the record's id in place of `{{ record_id }}`. Only a
person who may open the app's module and read the record is sent there; anyone else, and every deployment with modules
off, gets AgentFlow's own pane.

**It is for the work alone.** Work opens at `module_page`, else at the entity's `record_page`. A link that is not about the work (search, a
mention, a source the assistant cites) opens at `record_page`, and on AgentFlow's page when the entity has none (`entities.md`, "The page its
records open at"). One page for both needs only `record_page`.

- Write `{{ record_id }}` exactly so, with its spaces, at most once, and no other `{{` or `}}`
  (`a module path such as /items/{{ record_id }}`).
- It needs `work_surface` (`needs work.work_surface`) and the package's `ui` (`needs the package's ui`).
- It is a module path, as a launcher module entry's is (`dashboards-and-launcher.md`): it starts with `/`, with no `//`,
  `\`, or `.` or `..` segment. The 200-character limit counts the path with the record's id in it, so a template that holds
  `{{ record_id }}` is at most 179 characters. Lint reports a mistake as `work_module_page_invalid` or `work_module_page_without_ui`,
  and a page without `work_surface`, like any work member without the member it needs, as `work_dependency_missing`.
- The module reads the id from its own path (`host.onLocationChange` is called at once) and must open the record there
  whatever its status: a done or cancelled record is sent to the same page (the `agentflow-ui-module` skill).
- Do not link to `/inbox?record=…` for the app's own records from the module: AgentFlow sends that link straight back
  to the module.

## `message_actions`

AgentFlow tells people when a record's work is assigned to them, handed on, due soon or overdue. Work assigned to a
group is told to each active member who may read the record, and to nobody when the group has more than 200 active
members (the default limit). The person whose own act assigned it is not told; what a service principal's workflow
assigns is nobody's own act. With `message_actions` those notices are emailed to people who set nothing, with buttons
that move the record or take the work. Declare it for work a person can decide from a few of the record's values, such
as an approval.

```json config
{ "work": {
  "lifecycle": { "status_field": "status", "categories": { "submitted": "active", "approved": "done", "rejected": "done" } },
  "assignable": { "rules": [] },
  "work_surface": {},
  "message_actions": {
    "actions": [
      { "key": "approve", "kind": "move", "to": "approved", "label": { "en": "Approve", "vi": "Duyệt" }, "tone": "success" },
      { "key": "reject", "kind": "move", "to": "rejected", "label": { "en": "Reject", "vi": "Từ chối" }, "tone": "danger" },
      { "key": "take", "kind": "claim" }
    ],
    "summary": ["vendor", "amount"],
    "subject": "Invoice from {vendor} needs your approval"
  }
} }
```

- **A button in the email opens a page and never decides.** The person signs in if they must, sees the record as it is now
  and confirms. The page asks for the transition's `required_fields`, and the button's text then ends in "…".
- **Where the organization has connected Slack and turned approvals on, the same declaration also makes a message there,**
  for people who linked their account. You declare nothing more and need no newer platform. Record details are off until
  an administrator turns them on: until then every move opens AgentFlow, and only a claim acts in Slack. With details on, a
  move is decided after one confirmation, but only when the message can show everything the person decides on. It opens
  AgentFlow when its transition has `required_fields`, when more than 20 fields are filled, or when a filled field cannot
  be shown whole: a file, a list, rich text, more than one line or 200 characters, or a web or an email address (a name
  such as Booking.com too, and in the record's name as well). So for a quick approval keep the record small, with
  no email field, and the move free of input.
- **Declare no move that requires a reference, file, list or rich text field,** unless the app has a record page of its own
  (`module_page`) that fills it in. The page has no control for one and sends the person to the record, where AgentFlow's
  own page offers only a plain text box for it.
- **`actions`** is 1 to 12, in the order of the buttons, each with a `key` of its own. A `move` names a status in `to`, one
  move for each status, and the `stage_model` needs a transition to it that a person can make. A `claim` takes the work,
  with no `to`, once at most, and changes no status: to start the work as it is taken, a trigger on `claimed_by` and
  the status runs a workflow that moves it (below, "What a workflow reads and writes on a task"). At most 4 may apply at one status, and a claim counts at every `active` or `waiting` one:
  everybody the work is offered to while nobody holds it gets that button, those who only check the work included.
- **`label`** (up to 60 characters) is optional: a move shows its status's label, and a claim "Take it". It takes no
  placeholder and no `{{`. **`tone`** is `neutral`, `primary`, `success`, `danger` or `warning`.
- **`summary`** is up to 8 of the entity's own fields, one plain value each, a single reference included: never rich
  text, a file, a list or a multi-value field.
- **`subject`** (up to 120 characters) and **`intro`** (up to 500) take `{app}`, `{record}` and the fields of `summary`, in
  single braces, `{{` printing one brace. Each is one text or, like `label`, one per language. A reminder puts "Due soon: "
  or "Overdue: " before your subject, so do not write that yourself.
- **Each person gets only what they could do,** now or after taking the work, judged when the email is sent. Somebody
  with nothing to press is not emailed by default; a person who chose All for that notice still gets the plain one. A rule
  over the record's values is not judged there, so the page can still refuse a move, with the rule's own message.
- **Work sent back to its holder tells nobody,** since a move between live statuses assigns nothing unless a rule lists
  the status. To tell them, with the buttons, give sent-back work an `active` status of its own (`returned`), which only
  the send-back enters, and route that status to a reference to Users (`handler`):
  `{ "on": { "enter": ["returned"] }, "when": { "!=": [{ "var": "handler" }, null] }, "assign": [{ "kind": "dynamic", "source": { "type": "field", "key": "handler" } }] }`.
  Declare a move out of `returned` in `actions`, or the email has no button and is not sent. Have a workflow write
  `handler` from `claimed_by` whenever that changes to a person in any status they work in: the filter in "What a workflow
  reads and writes on a task", below, with `{ in: [{ var: "status" }, ["submitted", "doing", "returned"]] }` as its status
  test. Add a `created` trigger, without the `event.changed` test, if a rule names one person as the record is created.
  Do not route the status that taken work moves to (`doing`) this way: the rule would run on that move too, and tell the
  person about work they just took or give it to an earlier `handler`. The exception is people who work from email alone:
  that second email is how they get the next button ("Hand over"). Then route `doing` too, and set `handler` to
  `claimed_by` in the same update that moves the record there. Let `returned` move straight to the checking status too,
  since nobody is emailed about a move they make themselves. Work released in `doing` is then offered only to its last
  holder, so hand it over by reassigning it. In both cases keep the `when`, and add a `fallback` for a
  handler who has left: a rule that finds nobody takes the work from its holder.
- **Write the texts so that they read well with no value,** as for a Human step (`workflows.md`, "The email about the
  step's task"): values are off until an administrator turns them on, and one missing value replaces the whole text.
- **Upgrading an installed app can start these emails** for everyone the entity gives work to. Say so in the release's
  notes.
- **An organization may reword your subject, your intro and every label, and the app cannot lock them.** What a release
  does to those words is as for a Human step (`workflows.md`, "The email about the step's task"), so keep an action's
  `key` from release to release. Never give a `key` another meaning: the organization's label would stay on it. Use a new
  one.
- **The builder raises `minPlatformVersion` to `2028.03`** and refuses a defect at `/work/message_actions`; `lint` names the
  same ones `message_actions_invalid`, and a missing `work_surface` `work_dependency_missing`.

## `deadline`

`{ "clocks": [...] }`, 1 to 5 clocks. A clock is `{ "key", "label", "start", "pause_in"?, "stop"?,
"sla_policy", "escalation_policy"? }`:

- `key`: `^[a-z][a-z0-9_]{0,23}$`. `label`: 1 to 80 characters.
- `start`: `{ "on": "work_start" }` or `{ "on": "enter", "statuses": [...] }`.
- `pause_in`: statuses in which the clock stops running.
- `stop`: `{ "statuses"?, "field"? }`; `field` is a field the entity declares itself. Entering a `stop` status
  stops the clock, and its outcome becomes `met` unless it already breached. A `done` status stops every clock
  too; a `cancelled` one cancels it.
- Each clock has its own key, and not `work`. Its `start`, `pause_in` and `stop` statuses are `active` or
  `waiting`, and no status is in two of them. **A clock with no `pause_in` pauses in every `waiting` status**, so
  a `waiting` status in its `start` or `stop` is in two of them: name `pause_in` (it may be `[]`) to leave that status
  out. A `stop` field is not yes/no (`false` would count as a value) and not computed from other records (a rollup,
  or a formula that reads through a reference). `lint` reports each as `work_clock_invalid` at the clock, with the
  install's own words, so it never first shows up as `WORK_CLOCK_INVALID` at activation.
- `sla_policy`: a `${param:…}` of type `sla_policy_ref`. Its targets are the organization's, and a package cannot ship
  one, so say the target you expect ("3 days") in the parameter's `help`. `escalation_policy`: one of type
  `escalation_policy_ref`. A sandbox answers them with `@sla_policy:<key>` and `@escalation_policy:<key>`,
  policies `sandbox.json` declares (the `agentflow-app-release` skill's `sandbox-json.md`).

```json config
{ "deadline": { "clocks": [{ "key": "due", "label": "Due", "start": { "on": "work_start" },
  "pause_in": ["doing"], "sla_policy": "${param:sla}" }] } }
```

- **When it starts.** Work starts when a record is created in an active status or moves into one from a status
  that is not work, so a `work_start` clock starts on create. An `enter` clock starts when the status enters one
  of its `statuses`.
- **Its target** is the SLA policy's target for the work's priority, read through `work_surface.priority`; a value
  the binding does not map counts as `normal`. Changing the priority moves a running clock's target.
- **One target per priority, not per record.** A policy holds four targets, so kinds of work with targets of
  their own (one business day, two, three, a week) either take their kind as the priority (bind the kind's enum
  as `work_surface.priority`, and one policy holds the four targets; My Work then shows the kind as the
  priority, and a ladder that raises the priority changes the kind), or are entities of their own, each with a
  clock and a policy parameter. A due date a workflow computes outside a clock counts business days with
  `{{ add_business_days(now(), 3) }}` in a step's template, which follows the organization's working days and
  holidays; a formula cannot call it.
- **Business time** is the organization's business calendar: Monday to Friday, 09:00 to 17:00, in its time zone
  (UTC until an admin sets one; a sandbox takes `settings.timezone`), until an admin changes the days, hours or
  holidays.
- `<key>_state` is `running`, `paused`, `stopped` or `cancelled`; `<key>_outcome` is `pending`, `met` or `breached`.

## Escalation ladders

An escalation policy is the organization's, chosen at install (`escalation_policy`); an admin writes it on the
escalation policies page, and a sandbox declares one in `sandbox.json`. It is 1 to 10 steps, each
`{ "at", "action" }`. Only the variant names are camelCase; their members are as written here.

- `at`: `{ "kind": "beforeDue", "duration" }`, `{ "kind": "onDue" }`, `{ "kind": "afterDue", "duration" }` or
  `{ "kind": "pctOfDeadline", "pct" }` (1 to 100 percent of the target). A `duration` is `{ "value", "unit" }` with
  the SLA policy units (`minutes`, `hours`, `days`, `business_hours`, `business_days`), counted in the clock's own
  base: minutes and hours are minutes of that base whichever you write (30 `minutes` on a business clock is 30
  business minutes), and a day is 24 hours on a round-the-clock clock and one working day on a business one.
- `action`:
  - `{ "kind": "notifyCandidates" }`: tells whoever holds the work, or everyone it is offered to while nobody does.
  - `{ "kind": "notifyClaimantManager", "levels" }`: tells the holder's manager, 1 to 5 levels up.
  - `{ "kind": "assign", "to": [...] }`: offers the work to these assignees instead, clears the claim, and, when the entity
    has a `work_surface`, tells them (`work_assigned`, in AgentFlow and by email when the organization has it on). The assignees are the
    shapes a routing rule's `assign` takes.
  - `{ "kind": "raisePriority", "to" }`: `normal`, `high` or `urgent`, through `work_surface.priority`.
  - `{ "kind": "startWorkflow", "workflow_id" }`: starts a workflow of the organization on the record.
- No action tells a group or a person without offering them the work: to tell a group, `assign` to it.
- The people an `assign` names need no grant of the app's to take the work: an installed entity with `assignable`
  gets an Everyone grant of read and list over their work (the `work` scope in `access.md`), so they open and list
  the record while it is offered to them, claim it under `claim: "candidates"`, and, once they hold it, move its
  status. Editing its other fields still needs a grant that reaches them.
## `document`: one file per record, read for you

The entity's own member `{ "document": { "extract_fields"?: [...], "context_fields"?: [...] } }`, beside `work` and
never inside it, makes each record hold one file, such as a claim's main document, that AgentFlow reads by itself
whenever the file is set or replaced:

```json config
{ "document": {
  "extract_fields": ["title", "amount", "received_on"],
  "context_fields": ["sender"]
} }
```

`work.document`, the form this had until platform `2027.06`, is refused by `build`
(`entities/<key>.json#/work/document: DOCUMENT_CONTRACT_MOVED: The document contract is the entity's own "document" member since platform 2027.06, not part of "work".`),
by AgentFlow's lint (`document_contract_moved`) and at upload (`DOCUMENT_CONTRACT_MOVED`): move the block out of `work`.

- **It seeds three fields:** `document_file`, a File field that holds one file; `document_status`, `processing`, `ready`
  or `failed` (empty while there is no file); and `document_page_count`, a number (empty when the reader cannot tell,
  as for a Word file). A person sets the file on the record page, or any record write sets it (a form, the records API,
  a workflow's `create` or `update`). Only PDF, `.docx`, `.xlsx`, `.pptx` and HTML are read: a write that sets another
  kind of file is refused whole (`DOCUMENT_FILE_KIND_REFUSED`). A person can never write the other two fields.
- **What AgentFlow does with the file:** it reads the text, builds an outline, splits it into passages, and a model
  (the deployment's, not one the package names) fills the `extract_fields` from the text, with the current values of
  the `context_fields` beside it so it can tell which record the file belongs to. Each is the record's value when the
  file is read, shown as its label and value before the file's text; an empty value, a reference, reference-list, file
  or list field, and a field secured since the save are left out. Then `document_status` becomes
  `ready` with the page count, or `failed`. The record page shows a panel with the steps; a person who may update
  the record sees why it failed and can retry from the failed step.
- **What extraction writes:** the first reading replaces what was typed at upload. When the file is replaced, a field
  a person changed since the last reading is kept. A value the record's rules refuse is left out; a model that fails
  leaves the fields alone, and the file still becomes `ready`.
- **`extract_fields`** are fields the entity declares, of type `text`, `number`, `boolean`, `date`, `datetime`, `enum`
  or `multi_select`, and never the lifecycle's status field. **`context_fields`** may also name a seeded field or
  `created_at`, `updated_at`, `created_by`, `owner`, and `unit` on an entity that says
  `requires_unit_classification: true` (never in `extract_fields`); a reference, file or list field there is left out
  of what the model reads, so `unit`, a reference, is allowed and shows the model nothing. `build` refuses a key
  outside these rules, and an own field that takes one of the three seeded keys.
- **An agent searches it.** An agent whose `document_scope` names the entity searches the records' passages
  (`search_passages`) and reads a file (`read_file`, `search_in_file`): in a chat as the person chatting, in an Agent
  step as the run. The step's `knowledge` recall searches the same scope. It needs the entity to declare `document`,
  and the scope only narrows what the reader may already read (`agents-and-skills.md`, "Searching the documents of
  records").
- **A workflow sees it as fields.** The status writes are record updates, so a trigger on `document_status` changing
  to `ready` starts a run once the extracted fields are in place; read them from the record as any field.
- **What it does not do:** the entity's other File fields are not read; the file's passages are searched by an agent
  whose `document_scope` names the entity, not by `knowledge_search`; and a file that a secured field also holds is refused (`DOCUMENT_FILE_SENSITIVE`).
  Dropping `document` in an upgrade removes the three fields, and the files, from every record.
- It needs platform `2027.06`, which the build raises `minPlatformVersion` to (`manifest.md`). An entity a source
  fills declares none.

Use an **Extract Text step** (`steps.md`) instead when a workflow needs a file's text at one point of a run, from
any file field or a start-form upload, several files included: it returns the text to the run, fills no field and
shows nothing on the record. Use `document` when the record is about one file that should be read, and its
fields filled, every time the file changes, whoever sets it.

## The fields work seeds

Work adds fields to the entity. Views, rules, scopes and stage models may name them, but the entity may not
declare a field with one of these keys:

- `lifecycle`: `work_state`, `work_started_at`, `done_at`;
- `assignable`: `assigned_users`, `assigned_groups`, `assigned_units`, `claimed_by`, `assigned_at`,
  `claimed_at`, `minutes_to_claim`, `minutes_to_done`;
- each clock: `<key>_state`, `<key>_outcome`, `<key>_due_at`, `<key>_breached_at`, `<key>_stopped_at`,
  `<key>_minutes`;
- the entity's `document`: `document_file`, `document_status`, `document_page_count`.

They are read-only (but `document_file`) and sit in the record's `body` like any field, so a records query returns them. The `_at`
fields are date-times (an ISO 8601 string), `claimed_by` a user id, `assigned_*` lists of ids, the `minutes_*`
and `<key>_minutes` fields numbers, and `work_state`, `<key>_state` and `<key>_outcome` the values above.
`agentflow-app types` leaves them out of `EntityFields`, so a module reads them from `body` by name.

The views in `entities.md` show `claimed_by`, and their "Mine" preset filters on it.

## What a workflow reads and writes on a task

- **Who holds it:** `claimed_by`, a user id or empty, and `work_state`, the category of its status (`none`,
  `active`, `waiting`, `done` or `cancelled`). Every write stamps them from the work itself, so a step reads them
  as fields (`nodes.item.output.record.claimed_by`), and a trigger can test `claimed_by` in `event.changed`. On
  `updated`, this filter runs when somebody comes to hold a submitted record, by a claim, a rule on a later write or a reassignment; without
  the status it also runs when somebody takes the work later on:
  `{ and: [{ in: ["claimed_by", { var: "event.changed" }] }, { "!=": [{ var: "claimed_by" }, null] }, { "==": [{ var: "status" }, "submitted"] }] }`. A
  claim or release made anywhere, in the app's own screens or in AgentFlow's My Work, shows up the same way.
- **Finished work keeps its holder.** `claimed_by` stays set once the work is `done` or `cancelled`, so "nobody
  holds it" is `claimed_by` empty while `work_state` is `active` or `waiting`.
- **The status moves the work, in the same write, whoever writes it:** a person, a workflow, an automation.

  | The status moves | The work |
  |---|---|
  | into a `done` or `cancelled` status | ends, and leaves every work list |
  | between `active` and `waiting` statuses | stays live with its holder, and shows as waiting; a clock pauses in every waiting status, unless its `pause_in` names others |
  | from `done` or `cancelled` back to `active` or `waiting` | starts afresh, unclaimed, and the `"start"` rules route it again |
  | into a `none` status | is withdrawn from work lists |

  So a workflow that finishes the record takes it off people's lists by writing its status. A record moved to a
  `waiting` status stays on them, as waiting.
- **Routing rules run only when work starts, and when the record enters a status a rule lists.** A change to any
  other field, the priority included, routes nothing. To hand an escalated record to another group, move it into a
  status a rule lists, or reassign it (`POST /entities/{entity_id}/records/{record_id}/work/assign`, which needs
  `assign` on the record).
- **The holder finishes it.** On AgentFlow's record page, the person holding the work may move the record through
  its stage model without an `update` grant; a write through the records API still needs one, which an `update`
  grant with the `work` record scope gives to whoever holds the record. A candidate reads it while nobody holds
  it, and cannot move it.
- **People claim it** from My Work, or with `POST /entities/{entity_id}/records/{record_id}/work/claim`, and give it
  back with `…/work/release`.

## Acting only while nobody holds the record

A workflow that must leave a record alone while a person holds it reads the record, then tests the hold in a
Decision just before it acts, and acts on nothing in `otherwise`:

```js
decision("free", "Nobody holds it?", [
  when("e_free", { "!": [{ var: "nodes.item.output.record.claimed_by" }] }),
  otherwise("e_held"),
])
```

- A condition holds one comparison. When the record may already be finished, test `work_state` first, in a Decision
  of its own.
- A person can claim between the read and the write. Close the gap in the update itself:
  `update(…, { expect: { fields: { claimed_by: "" } } })`. An expected value that renders empty matches a field
  with no value, and the claim and the update both take the record's lock first, so the update writes while nobody
  holds the record and skips (`skipped: true`) once someone has claimed it. Keep the Decision when the workflow
  must do something else with a held record.

## With access and stage models

- `{ "kind": "work" }` as a record scope gives the people who hold work on a record access to it.
- `is_holder` is an actor test for the holder, in rules and as a stage-model mover. A transition to `done` whose
  only mover is `is_holder` lets only the holder finish the record.
- Both need `assignable`.

## Listing work: `GET /work`

`GET /work` lists the work of the person who asks, and only theirs. Its `view`:

- `all`, the default: live work they hold, live work that names them, live work offered to one of their groups or
  unit pools while nobody holds it, and finished work they held or that named them, for 30 days. `live=true` leaves
  out the finished work, and `live=false` lists only it.
- `mine`: work they hold, and finished work they held, for 30 days.
- `claimable`: live work nobody holds that they could claim.

`workflow_id` narrows any view to the Workflow tasks of those workflows. `assign` adds nothing to any view: a person
who may assign work does not see the work they are not offered.

To list the work a person may assign, read the entity's records and ask for their answers:
`GET /entities/{entity_id}/records` or `POST /entities/{entity_id}/records/query` with `include_capabilities`, and keep
the records whose `capabilities.work.can_assign` is `true`. Filter the read on your own fields (a status that means
open work) so it does not page through finished records. `work` is answered to a person only, never to a service
principal. Through an installed app's token it is narrowed to the entities the app owns. A Workflow task, a Human
step's task, answers `capabilities: null`, so there is no such list for a Human step's tasks today. Who a task is
offered to (people, groups, units) is on its record (`assigned_users`, `assigned_groups`, `assigned_units`, for a
reader who may read them), on the person's `GET /work` lines and in a work operation's answer. The app permissions it
is offered to are on none of these: only a `claim`, `release`, `assign` or `reassign` answer's
`candidate_permissions` carries them (the UI module skill's `records-api.md`).
