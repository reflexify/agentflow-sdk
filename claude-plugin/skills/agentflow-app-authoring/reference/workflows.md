# Workflows, triggers and actions

These are written in code, in modules under `config/build/`, because a graph is easier to build from
functions than to type as JSON. Each module exports any of `workflows`, `triggers` and `actions`; `merge` counts an export a module leaves out
as `{}`, so writing `export const triggers = {};` is optional (the starter does, for clarity). A name may be
defined in only one module (`defined twice` otherwise). `agentflow.app.mjs` combines the modules.

## `agentflow.app.mjs`

```js
import { defineApp, merge } from "@reflexify/agentflow-app-builder";
import * as openCase from "./config/build/open-case.mjs";

export default defineApp({
  sections: merge([openCase], ["open_case"]),
  exposedSteps: { open_case: ["review"] },
});
```

- `merge(modules, ORDER)` combines the modules and checks every graph. `ORDER` lists the workflows by their
  name in the `workflows` map, in publish order: **a workflow comes after every workflow it calls.** A
  workflow missing from it is refused (`APP_FILE_INVALID: agentflow.app.mjs: add open_case to ORDER`). A name
  two modules define is refused (`sections#/workflows/intake: defined twice`).
- `exposedSteps` maps a workflow `key` to the ids of the Human steps it exposes as part of its contract
  (the case desk exposes `review`). Expose a step that something outside the workflow, such as a UI module,
  needs to find or complete. A step that is not a Human step is refused
  (`exposed step case is not a human step`).
- `entityOrder` (optional) lists the entity keys in the order the package lists them, and must name exactly
  the files in `config/entities/`. Without it they are sorted.
- `ui` (optional): `{ "viteConfig": "<file>" }` to build the UI module with another Vite config than
  `vite.module.config.ts`, or `{ "prebuilt": "<folder>" }` to copy a built module as it is.
- Any other member is refused (`exposed is not a member defineApp takes`).

## A workflow

The case desk's "Open a case" (`config/build/open-case.mjs`) starts from a form, creates a case, and asks
the person who started it to approve or reject it:

```js
import {
  INITIATOR, bind, create, edges, end, graph, lit, node, ref, restricted, start, tpl, update, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const CASE = "${entity:case}";
const THE_CASE = "nodes.case.output.record.id";

const review = node("review", "Review case", "human", {
  assignment: { candidates: [{ kind: "dynamic", source: { type: "initiator" }, relation: { type: "direct" },
    fallback: [{ kind: "group", id: "${param:app_users}" }] }] },
  actions: [
    { id: "approve", label: "Approve", edgeIds: ["e_approve"], tone: "primary" },
    { id: "reject", label: "Reject", edgeIds: ["e_reject"] },
  ],
});

export const workflows = {
  open_case: workflow(
    "open_case", "Open a case",
    "Opens a case from a summary and an amount, then asks whoever opened it to approve or reject it.",
    INITIATOR, restricted("app_users"),
    graph("Open a case", [
      start({ params: true }),
      create("case", "Create the case", CASE, [
        bind("title", ref("input.summary")), bind("summary", ref("input.summary")), bind("amount", ref("input.amount")),
        bind("opened_on", tpl("{{ today() }}")), bind("opened_by", ref("workflow.requester.id")),
      ]),
      review,
      update("approved", "Mark approved", CASE, THE_CASE, [bind("status", lit("approved"))]),
      update("rejected", "Mark rejected", CASE, THE_CASE, [bind("status", lit("rejected"))]),
      end("done_approved", "Approved", "approved"),
      end("done_rejected", "Rejected", "rejected"),
    ], edges(
      ["e_start", "start", "case"], ["e_created", "case", "review"],
      ["e_approve", "review", "approved"], ["e_reject", "review", "rejected"],
      ["e_approved", "approved", "done_approved"], ["e_rejected", "rejected", "done_rejected"],
    )),
    { type: "object", properties: { summary: { type: "string", title: "Summary" }, amount: { type: "number", title: "Amount" } },
      required: ["summary"] },
  ),
};

export const triggers = {};
export const actions = {};
```

`workflow(key, name, description, runAs, startAccess, graph, inputSchema?)` makes the source object
`{ key, name, description, run_as, start_access, input_schema, output_schema, graph }`. The object may also carry
`tool_enabled` (see below), which the helper has no parameter for. You may write that object by hand instead; the
helpers only save typing.

- **`key`** is what references use (`${workflow:open_case}`). The map's own name (`open_case:`) is what `ORDER`
  lists.
- **`runAs`**: `INITIATOR` runs as the person who starts it. `servicePrincipal("<service_principal_ref>")`
  runs as the package's service principal. Which one a workflow takes is not a choice: see Who a workflow runs as.
- **`startAccess`**: `restricted("<group_ref>", …)` lets those groups start it; each group becomes a start
  grant `start_<key>`, `start_<key>_2`, and so on. `NOBODY` lets no one start it by hand, for workflows only a
  trigger or another workflow starts. Everyone is refused (`a package cannot let everyone start a workflow`).
  An `INITIATOR` workflow does every record operation its steps need as the person who started it, and so does
  a workflow it calls or runs as a tool, so grant those groups what its steps create, update, read or search on
  your restricted entities (`access.md`), and on both ends of a relationship what its steps need there (`relationships.md`, "Access"), or the run parks at the step until the organization does. `lint` warns `start_access_not_granted` when you do not.
- **`inputSchema`**: a JSON Schema for the run's input, read as `input.<name>` (Input schema, below). It is
  checked when a run starts and installs with the package. The assistant's launch card draws its fields, but the
  start page draws none of them, beyond a folder choice for a file field that takes one.
  `start({ params: true })` declares that the run takes input; `start({ subject: "${entity:task}" })` starts the run on one record,
  read as `subject.record_id`. `start({ params: true })` needs an `inputSchema`: without one the build passes, `lint`
  reports `workflow_invalid` with `start.params_schema_required` at the Start step, and the install is refused with it.
  A start through the API whose `params` the schema refuses answers `400 SUBMISSION_VALIDATION` with `field_errors`,
  and no run exists. A run that a trigger, a schedule or a Call started with such an input fails at its Start step at
  once with `START_INPUT_INVALID`, and its `error_detail` names the inputs that were missing or wrong.
- **`tool_enabled`**: `true` ships the workflow switched on as **Callable as a tool**. Leave it out for a workflow
  that is not a tool; `false` is the same as leaving it out, and any other value is refused at `/tool_enabled`.
  `workflow(...)` has no parameter for it, so spread its result: `{ ...workflow("approve_invoice", …), tool_enabled: true }`.
  What it asks of the workflow, and when it takes effect, is in "Shipping a workflow as a tool", below.

### Shipping a workflow as a tool

An organization turns a workflow into a tool with the **Callable as a tool** switch on the installed workflow.
Once it is on, agents bound to it can call it. It is also a tool of its own for MCP clients and a skill for A2A
clients, named by its installed key. Set `tool_enabled: true` and the workflow arrives with the switch already on.

`lint` refuses `tool_enabled` on a workflow that misses what the switch asks of it
(`workflow_tool_requirements_unmet`), and says every miss at once. The workflow needs:

- a `description` that is not blank (an agent reads it to decide when to call the workflow);
- an `outputs` mapping on every End step, with at least one output:
  `end("done", "Done", "approved", { result: ref("nodes.review.output.decision") })`, so a caller has a result to read;
- a start a person can use by hand: no trigger of the package may start it (`lint` refuses even though a trigger
  ships off, because arming the trigger would make the workflow start only from it);
- a start with no record or with one record: a workflow that runs over a set of records cannot be a tool.

**The package's value applies only when the workflow is first installed**: a fresh install, or a workflow that
first appears in an upgrade. After that the organization owns the switch. An upgrade never turns it on again, so
an organization that switched the tool off keeps it off, and one that switched a tool on by hand keeps it on. The
install summary lists the workflows a package switches on as tools, under **Tools**.

A workflow you give a new key arrives as a new workflow, switched on, while the old one stays in the organization
as a live tool until the organization switches it off: an upgrade leaves a workflow the release no longer ships
where it is. Changing only a workflow's `name` updates it in place and leaves the switch alone.

**Who calls it from outside.** An MCP or A2A client signs in as someone of the organization: a person, through the
client's OAuth sign-in, or a service principal, with an `afk_` key an admin issues it. An installed app's token is
refused there. The tool is listed to that caller, and runs, only when it may start the workflow: through the group
its `restricted("<group parameter>")` start grant names, or through a role holding `workflow.start.any`, which starts
every workflow (a start grant never names a principal itself, so the admin adds the principal to that group). A tool it may not start is not listed, and calling it by name answers as an
unknown tool. The workflow runs as `INITIATOR`, so as the caller, with the caller's own rights. A principal holds no
work and no people field names it, so a `work` scope reaches nothing for it, and a `field` or `parent_field` scope reaches
it only as a group grant's `read` or `list` scope, on the records that name its groups or the units it is placed in exactly
(`access.md`, "Record scopes"). Beside that it reads what its groups' grants give. To keep an outside partner's agent to that partner's records, give it a principal of its own,
with a role without `workflow.start.any`, whose groups are granted only those records, or have it sign in as a person whose grants already are.

**Keep the key short.** MCP and A2A clients are offered the tool under the workflow's installed key,
`<package id with / and - written _>__<key>`, such as `rfx_ap_match__approve_invoice` for the key `approve_invoice`
in the package rfx/ap-match. A key longer than 64 characters cannot be a tool's name there. The workflow still installs
switched on, and an MCP client can still start it with `start_workflow`, but `build` warns and the install summary
says it is not offered to MCP and A2A clients.

### Who a workflow runs as

`runAs` decides whose rights every write of the run has: grants, a rule's actor tests and a stage model's movers
are all judged on it.

- **`INITIATOR`**: the person who started the run. Every workflow that people start (through its start grants,
  an entity action, or a Call from one of those) must run as it, and can do only what that person can: a status
  move the person may not make is refused with 422 `STAGE_TRANSITION_NOT_ALLOWED`.
- **`servicePrincipal("<key>")`**: the package's service principal. Every workflow a trigger starts must run as
  it. It owns no record, holds no work and is in no field, so it passes only `in_group` in rules and movers:
  give it an **automation group**, a `group_ref` parameter that holds the principal and nobody else, and grant
  that group what the steps do (`access.md`). Setup counts the principal as the group's member because the group
  is used only for grants, rules and movers; when setup still reports it empty (`group_empty`), `pitfalls.md` says
  why and what to do.
- `lint` enforces the split: `run_as_not_initiator`, `run_as_not_service_principal`, and `run_as_conflict` for a
  workflow that both people and a trigger start. Make two workflows instead, from one helper ("Triggers"): while
  a workflow's trigger is on, AgentFlow refuses a hand start of it, a record action's or a module's included
  (`WORKFLOW_STARTS_FROM_TRIGGER`), so a button that re-runs what a trigger runs starts the people-started twin.

So a workflow people start can never do what only one group may do. When a step of the app must (a decision only
IT may record), a **trigger starts the workflow that does it**, as the service principal. The worked example below
does exactly that.

### Handing work to the service principal: a record, then a trigger

A person's run cannot start work that runs as the service principal, by design. A workflow that a people-started one
calls must run as `INITIATOR` too (`lint`'s `run_as_not_initiator`), and a Call to a workflow whose trigger is on
fails with `SUBWORKFLOW_TARGET_INELIGIBLE` (`build` refuses it, as `lint` does with `call_target_triggered`). So a person never
reaches the service principal's rights through a Call.

The handoff is a record. The person's run writes a value on a record, and a record trigger that matches the value
starts the service principal's workflow on that record. Each record that changes starts its own run, and the run
reads who asked as `trigger.actor_user_id`, since a write by an `INITIATOR` run names its person.

For example, a person picks five invoices in the list and starts the AI check of each. The check runs as the service
principal, so it can do what the person may not, such as move a status only the automation group may move:

1. The invoice entity has a choice field `ai_status` (`idle` by default, then `queued` and `done`) and a text field
   `ai_verdict`. The person's group holds `update` on invoices.
2. `queue_ai_check` runs as the person and sets `ai_status` to `queued`. Its action has `scope: "both"`, so it is a
   button on each row and on the list's bar for selected records. On a selection of five invoices AgentFlow starts
   one run per invoice. An action with a bulk scope must be `async`.
3. A record trigger on `ai_status` becoming `queued` starts `ai_check` on each invoice, as the service principal.
   `ai_check` sets `ai_status` to `done`, which the filter does not match, so it does not start itself again.
   To check only a few at once, group the trigger and loop over its batch (`steps.md`, "How many items run at once").

```js
import {
  INITIATOR, NOBODY, bind, edges, end, graph, lit, node, ref, restricted, servicePrincipal, start, update, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const INVOICE = "${entity:invoice}";

export const workflows = {
  queue_ai_check: workflow(
    "queue_ai_check", "Queue the AI check", "Asks for the AI check of one invoice.",
    INITIATOR, restricted("app_users"),
    graph("Queue the AI check", [
      start({ subject: INVOICE }),
      update("queue", "Queue it", INVOICE, "subject.record_id", [bind("ai_status", lit("queued"))]),
      end("done", "Queued", "queued"),
    ], edges(["e_start", "start", "queue"], ["e_queued", "queue", "done"])),
  ),
  ai_check: workflow(
    "ai_check", "AI check", "Checks one queued invoice and saves the verdict.",
    servicePrincipal("automation_principal"), NOBODY,
    graph("AI check", [
      start({ subject: INVOICE }),
      node("check", "Check the invoice", "agent", {
        agentRef: { agentId: "${agent:checker}" },
        promptTemplate: "Check this invoice: {{ subject.record|tojson }}",
        outputSchema: { type: "object", properties: { verdict: { type: "string" } }, required: ["verdict"] },
      }),
      update("save", "Save the verdict", INVOICE, "subject.record_id", [
        bind("ai_verdict", ref("nodes.check.output.verdict")), bind("ai_status", lit("done")),
      ]),
      end("done", "Checked", "checked"),
    ], edges(["e_start", "start", "check"], ["e_checked", "check", "save"], ["e_saved", "save", "done"])),
  ),
};

export const triggers = {
  ai_check: { workflow: "ai_check", kind: "entity_record", config: {
    entity_id: INVOICE, change_kind: "updated", input_mappings: [],
    filter: { and: [
      { in: ["ai_status", { var: "event.changed" }] },
      { "==": [{ var: "ai_status" }, "queued"] },
    ] },
  } },
};

export const actions = {
  ai_check: { entity: "invoice", action: {
    workflow_id: "${workflow:queue_ai_check}", label: "Run AI check", key: "ai_check",
    scope: "both", mode: "async", input_map: [{ from: "record.id", to: "subject" }], icon: "sparkles" } },
};
```

List `queue_ai_check` and `ai_check` in `ORDER`. The trigger arrives off, so nothing is checked until an admin
turns it on ("Triggers", below). A UI module can queue records the same way: it writes `ai_status` on each record as
the person, and the trigger does the rest. To start the work when a record is made, as "Decide a loan" in the worked
example below does, trigger on `created` instead.

#### Who may start the hand-off

Anyone who may write the value starts the service principal's work. In the example, every person whose group holds
`update` on invoices can set `ai_status` to `queued`, through the action, the API or the record page. A start grant to
a permission on `queue_ai_check` (`restrictedTo({ permissions })`) hides the button from people who do not hold it,
but on its own it protects nothing, since they still write `ai_status` directly. It decides who makes the change only
once a rule refuses that direct write and exempts the app's runs (the second way below): `is_app_run` holds for a run
of the app's workflow whoever started it, so then everyone who may start `queue_ai_check` makes the change through it.
When only some people may make the change, use one of these:

- **Refuse the request to everyone else, with no exemption.** Keep the request in a field the service principal
  never writes, and refuse a change to it from anyone who does not hold the permission. In the example,
  `queue_ai_check` writes a date-time field `ai_requested_at` with `NOW` in place of `ai_status`, the trigger's filter
  is `{ in: ["ai_requested_at", { var: "event.changed" }] }`, and `ai_check` writes its result to its own fields,
  `ai_verdict` and `ai_checked_at` (`NOW`). Each press is a new time, so a holder can ask again after a check
  (`rules-and-stages.md`, "Keeping a field to a permission's holders"):

  ```json config
  { "key": "check_by_approvers", "message": "Only an invoice approver asks for the AI check", "field": "ai_requested_at",
    "condition": { "join": "and", "leaves": [
      { "kind": "write", "write": { "op": "changed", "field": "ai_requested_at" } },
      { "kind": "write", "write": { "op": "actor", "negate": true,
        "test": { "kind": "holds_permission", "permission_id": "${app_permission:invoice_approve}" } } } ] } }
  ```

  `queue_ai_check` runs as the person who started it, so a holder's run passes and anyone else's is refused, as is
  their direct write. `ai_check` never changes `ai_requested_at`, so it needs no exemption. Give `queue_ai_check` the
  start grant as well, so the button shows only to the people whose press works.
- **Exempt the app's runs, and let only holders start the workflow.** Where `ai_check` must write the field that
  starts it (`ai_status: done` in the example), the rule needs a second negated leaf,
  `{ "kind": "write", "write": { "op": "actor", "negate": true, "test": { "kind": "is_app_run" } } }`. That
  exemption passes a non-holder's run of `queue_ai_check` as readily as the service principal's, so the rule alone
  stops only direct writes. What protects is the pair: the rule, and a start access on `queue_ai_check` that names
  only the permission, `restrictedTo({ permissions: ["invoice_approve"] })` with no group. Every other workflow of
  the app that writes `ai_status` and that people start needs the same start access, and one that a request record
  starts needs a create rule on the request entity (`is_new` and not `holds_permission`). A role that carries
  `workflow.start.any` starts any workflow, so its holders get through too.
- **Ask a holder.** Let anyone queue, and have the service principal's workflow ask: a Human step whose candidate is
  `permissionCandidate("invoice_approve", [fallback])` opens a task only the permission's holders may claim, and the
  change is the step's bound write into the invoice, or the steps after its decision. A bound write uses the run's
  rights with the person who submitted as its actor, so that person needs no grant of their own. Two limits: while
  nobody holds the permission, the fallback decides, and it is a person or a group (a `user_ref` or `group_ref`
  parameter), never a field of the record; and someone who may assign the task can give it to a person who does not
  hold the permission.

A rule on a group (`in_group` with a group parameter for the people who may queue) works the same way where no
permission fits. A package cannot add an engine-only move, so these are the ways.

### Start forms: `inputSchema`

**From `inputSchema`, AgentFlow's start page draws only the folder fields.** A workflow started with `start({ params: true })`
has no form definition behind its start step, so the start page asks for none of its other inputs (with no folder
field it says the workflow has no start form). The assistant offers a person every published workflow they may start (its start
grants), except one that an enabled trigger starts, and it does ask for the inputs: its launch card draws the schema's
fields, record pickers included, and names a nested object or a `$ref`, which it cannot draw. With `tool_enabled: true`, an
agent or an MCP client sees the schema as the tool's `input`. So give each property a `title` and a `description`.
Both need an AgentFlow deployment from 2026-12-28 or later. The schema does three more things: it checks the input a caller
sends (`POST /workflows/{workflow_id}/instances`, a Call step, a trigger or an action's `input_map`), file fields
in it bind folders, and the steps read the values as `input.<name>`. A `format` is checked too (`email`, `date`, `date-time`, `uri`), but
`phone` is not one of JSON Schema's: give a phone a `pattern`. Leave `$schema` out: under draft 2020-12 no `format` is checked. The message of a refused input is a technical one in English, with
the expression itself for a `pattern`, so a form of your own checks first and words a refusal by its `path` and `rule`. So, besides the assistant, people reach a packaged workflow through
an entity action, a trigger, a UI module, a Call, or a screen of your own site that asks for the inputs and starts the run with `POST /workflows/{workflow_id}/instances` and `params` (the starter's `src/StartCase.tsx`), not through a form drawn from this schema. The one exception is a file field that takes a folder: AgentFlow's start page and record-action dialog, and `<agentflow-start-form>`, draw a folder choice for every such field of the schema, labelled with the property's `title`, so give it one. For the other params `<agentflow-start-form>` asks only when the start step binds a designer form; it can still launch an entity's record action for a workflow with no form, because the subject comes from the record (see "Actions", below).

A record picker is written the same way as in an entity's `create_form` (`entities.md`):
`{ "type": "string", "format": "entity", "x-entity": "equipment" }`, where `x-entity` is an entity key of the
package, `user`, `group` or `org_unit`, or `${dep:<package id>#entity:<key>}` of a required package's entity, at any
depth (an object's property, an array's items). The builder writes the key form, so the schema validates, `lint` accepts it and the package installs; a key that is not an entity of the
package is refused at build time. Do not write `@obj.key:…` or `${entity:…}` yourself: the builder refuses the
first, and `${entity:…}` builds the id form, which `lint` refuses. Only the assistant's launch card draws that picker;
the start page does not. To let a person choose a record without the assistant, use one of these:

- **Start the run on the record.** `start({ subject: "${entity:equipment}" })` with an entity action on the
  Equipment records (`Actions`, below: a "Request" button on each row, `input_map: [{ from: "record.id", to: "subject" }]`);
  the run reads `subject.record_id`.
- **Make the request a record.** The person fills the entity's own create form, which has the picker, and a
  trigger on `created` starts the workflow as the service principal (the worked example below).
  A standalone site under a ceiling cannot fetch that form (`SKILL.md`, "What a ceiling takes from a standalone site"):
  it writes the form's keys by hand, or starts a workflow instead.
- **Ask in a UI module.** The module shows its own picker and starts the workflow with the chosen id as a plain
  `string` property, through `POST /workflows/{workflow_id}/instances` on `host.api`; it finds the workflow's id with
  `getAppObjects(host.api)` from the SDK (`id('workflow:<key>')`). See the `agentflow-ui-module` skill.

**A person from one group.** Put `"x-refFilter": [{ "field": "member_of", "op": "in", "value": ["${param:staff}"] }]` beside
`"format": "entity", "x-entity": "user"`, and the assistant's launch card offers only that group's members. The start does not
check it: a caller who sends somebody else starts a run. To refuse such a person, give the entity's field the same
`reference_filter`. The step that writes the field then fails with `ENTITY_REFERENCE_INVALID`, after the steps before it have run.
Read what the filter costs when somebody leaves the group first (`entities.md`, "Fields"). When no run may begin for a wrong
person, let people fill the entity's own create form, on a field that has the filter: its picker offers only the group, no
record is made for anyone else, and a trigger on `created` starts the workflow. The filter is checked on every later write too. So
when people or workflows go on writing to the record, put the person on a request entity of its own, with the filter, that nobody
writes again, and let the workflow copy the person to a field without one.

## The helpers

All from `@reflexify/agentflow-app-builder/workflow`.

- **Graph**: `graph(name, nodes, edges, transaction?)`; `edges(...[id, from, to])`. Pass `"atomic"` as
  `transaction` for an all-or-nothing run.
- **Steps**: `node(id, name, nodeType, params?, settings?)` for any step; `start({ subject?, params? })`;
  `end(id, name, outcome?, outputs?)`; `decision(id, name, branches)` with `when(edge, condition)` and
  `otherwise(edge)`; `setvar(id, name, [[target, binding]])`; `readParameters(...names)`;
  `call(id, name, workflow, subjectSource?, inputs?, settings?)` (Calling another workflow, below);
  `code(id, name, file, inputs, outputSchema, { timeoutSecs? })`; `autoNumber(id, name, { scopeKey, codeTemplate,
  floor? })`, the next number of a counter as a code (`steps.md`, "Numbering with the Auto Number step").
- **Records**: `getById(id, name, entity, idPath)`; `getByKey(id, name, entity, matchKey, body)`, which finds one
  record through a `natural_key` set and writes nothing; `search(id, name, entity, filters, { sort?, dir?, limit?, fields? })`
  with `flt(field, op, value)`; `create(id, name, entity, body)`; `update(id, name, entity, idPath, body)`;
  `updateMany(id, name, entity, filters, body)`; `createMany(id, name, entity, itemsPath, body, { itemAlias?, indexAlias? })`,
  one record per element of a list, at most 5,000, all written or none (`ENTITY_RECORD_CREATE_MANY_TOO_MANY` past
  the cap); it is allowed in an all-or-nothing workflow and in a For each body, and writes no File field;
  `updateEach(id, name, entity, itemsPath, idPath, body, { itemAlias?, indexAlias?, expect? })`, which updates each
  record a list names with that element's own values (`updateEach("close", "Close lines", "${entity:line}",
  "input.lines", "item.id", [bind("status", ref("item.status"))])`): all written or none, at most 5,000
  (`ENTITY_RECORD_UPDATE_MANY_TOO_MANY`); two elements naming one record (`ENTITY_RECORD_UPDATE_EACH_DUPLICATE`), a
  record not found, or an `expect` that no longer holds (`ENTITY_RECORD_UPDATE_EACH_EXPECTATION_UNMET`, where a single
  `update` skips) fails the step and names the element. It takes no filters, writes no File field and does no list
  append or remove; a test run does not look the records up. It is the way to set per-record values in an
  all-or-nothing workflow. No platform month says whether a deployment runs it. One that does not installs the
  package and fails the step when it runs, writing nothing, so check the AgentFlow you install on. When elements
  need different guards (one kind of action guarded by `rev`, another by nothing), give each element its own
  object and name it with `expect: { each: "item.expect" }`: field key to expected value, compared beside
  `expect.version` and `expect.fields`, which still hold every element. An element with `expect: null` or `{}` is
  checked against nothing more; an element without the member fails the step (`VALIDATION_ERROR`), so write
  `null` rather than leaving it out. A field left out of an element's object is not compared, and `null` means the
  field must be empty. An element's object may not name a secured field (put that in `expect.fields`) or one key
  twice. Its fields are reads: the step needs Read on the entity, as `expect.fields` does, so grant the run's
  account Read beside Update or the run parks at the step; a field the app may not read parks it too. Spell the
  keys exactly, because lint cannot check them (they are data): in a run the app starts (through its token, a
  trigger, a schedule or an escalation), a key the entity lacks parks the run for good rather than failing it, on
  any entity, the app's own included, and so does a correctly spelled key the app may not read (one
  `ceiling.narrow` takes away, or one a `requires.entities[]` or `requires.packages[].access` entry's `fields` does
  not list). Only cancelling frees such a run. A run a person starts fails a misspelt key with
  `ENTITY_FIELD_NOT_FOUND` instead. A step that built the list from a
  value it could not read may have written `expect: null`, which leaves that element unguarded, so build the
  objects from what the run can read. `expect.each` needs platform `2027.10`, which the builder sets for you, since
  an older AgentFlow drops the member and writes over a change made meanwhile; `upsert(id, name, entity, matchKey,
  body)`.
- **Notifying**: `notify(id, name, kind, recipients, { except? })` with `recipient.field(path)`, `recipient.user(paramKey)`,
  `recipient.group(paramKey)` and `recipient.initiator()`. `notifications.md` explains each.
- **Signing**: `signature(id, name, options)`, `signing(options)` for a Human step's `signing` block, `doc.template`,
  `doc.upstream` and `doc.review`, `signer.initiator()` and the other signers, `signedFiles(stepId)` and
  `signingStatus(stepId)`. `signing.md` explains each.
- **Values**: `ref(path)` reads a value (`input.summary`, `nodes.case.output.record.id`, `subject.record_id`,
  `workflow.requester.id`); `tpl(template)` renders one (`"{{ today() }}"`); `lit(value)` is a literal;
  `bind(field, value, { copy? })` sets a field in a record step's body; `copy: true` on a File field gives the record
  its own copy of a file another record holds (`entities.md`, "A file belongs to one record").
  `workflow.requester.id` is null when the package lists `user` without `name` and `email`, and when a trigger, a schedule or an
  API key started the run (a package that does not list `user` at all is refused at that step). An `==` with null is false and a
  `!=` is true, so a check such as "not the person who recorded it" can let everybody through: go to a refusal first when it is null.
  A reference field reads as the id of the record it points at, so `ref("subject.record.item")` is a valid
  idPath; `subject.record.item.name` follows the reference and reads the item's name, and
  `subject.record.item.id` is the id again, at the cost of reading the item as the run's principal. Prefer the
  bare form. The same holds for `nodes.<id>.output.record.<reference>`.
- **Names**: `installedKey(packageId, key)` is the key an object of the package gets when it is installed
  (`installedKey("rfx/hrm", "employee")` is `"rfx_hrm__employee"`). A path needs it for a profile inverse
  ("A person's profile in a path", below) and for a field the package adds to another package's entity.
- **Constants**: `INITIATOR`, `NOBODY`, and `NOW` (the template `{{ now() }}`). `now()` renders the instant in the
  organization's time zone to the millisecond (`2026-11-03T18:54:44.945+07:00`), while a time AgentFlow writes itself is in UTC, and a date-time field keeps the text it was written with. So two times can be
  spelled differently: compare them as instants (`new Date(v)` in a Code step), never as text.

### A person's profile in a path

A profile (`entities.md`, "A person's profile") is read through any user value by the inverse's installed name:
`workflow.requester.<inverse>.<field>` for the person who started the run, and `<user field>.<inverse>.<field>` for
a reference to Users on a record (`subject.record.approver.<inverse>.job_title`).

```js
import { bind, getByKey, installedKey, ref, tpl } from "@reflexify/agentflow-app-builder/workflow";
import manifest from "../package-manifest.json" with { type: "json" };

const employee = installedKey(manifest.id, "employee"); // "rfx_hrm__employee"
bind("department", ref(`workflow.requester.${employee}.department`));
bind("employee", ref(`workflow.requester.${employee}`)); // a reference field gets the profile's id
tpl(`{{ subject.record.approver.${employee}.job_title }}`);
```

- **Write the installed name in full.** Nothing rewrites a key inside a path at install, so the bare handle
  (`workflow.requester.employee`) names nothing. Lint admits the package's own inverse on Users under its prefix
  and still reports any other own-prefixed word as `installed_key_literal`.
- **A person with no profile reads as empty**: the profile is `null`, so `{{ … .department }}` renders nothing and
  a Decision can test the profile itself. A profile the reader may not see reads as `null` too. A run nobody started
  (a schedule, an integration) has `workflow.requester` null, so a profile path through it reads as empty.
- **The requester keeps its start-time `id`, `name` and `email`** for the whole run; the profile is read live each
  time a step reads it.
- **A binding of the whole requester or of a whole record does not carry the profile**: `ref("workflow.requester")`
  is still `{ id, name, email }`. Bind the profile, or a field of it, by its own path.
- **It reads as the run's principal.** A person reads what their grants admit; a run of the app reads under the
  app's ceiling. Reading a profile through the requester needs `user` in `requires.entities`. Reading another
  package's profile needs that package in `requires.packages` with access to the entity and the field, or the step
  is refused.
- **Publish checks the inverse's name and one field below it** under `workflow.requester`, and every segment under
  `subject.record`. `workflow.requester.manager`, `.is_active` and `.gender` are not readable.
- **Or use a step**, when a later step needs to know whether a profile exists:

```js
getByKey("emp", "Find the employee", "${entity:employee}", "by_user", [bind("user", ref("workflow.requester.id"))]);
// nodes.emp.output.found, nodes.emp.output.record.department
```

Two limits. A draft packed from the designers (Admin, Apps, Pack) has its requester paths and its `subject.record`
paths already rewritten to the installed name; where the packer could not tell a segment was a profile it left the path
and warned `profile_path_unrewritten`, so check each warning and write `installedKey` in the paths it names. A path
written by hand always needs `installedKey`. And AgentFlow does not refuse clearing or renaming an inverse that a
published workflow reads: the path then reads as empty.

### Human steps

A Human step opens a task about the run's record, and its own run settles it: no workflow reads who holds it, and
no other run ends it, except through the step's end condition (below). `work` on the entity makes the record itself
the task instead (`work.md`, "A record as a task, or a Human step's task").

A Human step is `node(id, name, "human", { assignment, actions })`. `assignment.candidates` takes a person
(`{ kind: "user", id }`), a group (below), a rule (`{ kind: "dynamic", source, relation, fallback }`, where
`{ type: "initiator" }` is the person who started the run) or a unit pool (below): not the same shapes as an entity's
work routing (`work.md`). Each
action names the edge it takes with `edgeIds`. A packaged Human step has no task form of its own (the
builder builds only an entity's create form), so in AgentFlow's task view the decision is the action the person
picks and a value to go with it goes on the record (below). A task page can collect a value at the step itself
(below, "A page for the step"). List the step in `exposedSteps` when something outside the workflow completes it.

**The task's title and description** are the step's `taskName` and `taskDescription`, templates rendered when the
task opens, such as `taskName: "Approve the parts order"`; a blank title falls back to the step's name. A null
value prints `None` rather than blank, so a title read from a value that may be null is `{{ x or '' }}`.
In an installed app's run the task keeps them only when nothing the step read (its templates and its assignee)
depends on a record's field, and
otherwise shows the step's name and no description. So in a package, name the step for what the person decides,
and let them read the values on the record.

**A comment with the decision** goes on the record, not on the step, when the task is worked in AgentFlow's view (a task
page's `setValues` can carry one too, below). Give the entity a text field
(`decision_note`), let the approver write it on the record before choosing an action, and guard it with a rule so only
the deciders may write it: a `write` leaf `changed` on the field, then `actor` with `"negate": true` and an `in_group`
test for each group that may (`rules-and-stages.md`). A later step reads the note as `subject.record.decision_note`.
Do not make the note required on the stage transition the next step makes: a write the stage model refuses fails
the run at that step, after the task is already finished, so an empty note ends the run instead of waiting for it.

**An action that needs a reason**, such as a decline that must say why, is gated on the record instead: give that
action a `visibleWhen` that tests the field, and the task offers it only once the record holds a value.

```js
actions: [
  { id: "approve", label: "Approve", edgeIds: ["e_approve"], tone: "primary" },
  { id: "decline", label: "Decline", edgeIds: ["e_decline"],
    visibleWhen: { "!!": [{ var: "subject.record.decision_note" }] } },
],
```

- AgentFlow reads the record as it is when it shows the task and again when an action is taken, so a Decline sent
  while the note is empty is refused (`HUMAN_ACTION_NOT_VISIBLE`), whoever sends it, and the task stays open. The
  decider writes the note on the record first. A page of your own opens the task again after that write, and the
  action is there (`task-pages.md` of the UI skill).
- `visibleWhen` is written like a Decision's condition and reads the run's values (`subject.record.<field>`,
  `nodes.<id>.output.<member>`, `input.<name>`). Leave at least one action ungated: publish warns when every action
  has a rule (`human.all_actions_conditional`), since the task could then offer nothing.
- Inside AgentFlow, and in a module it embeds, the rule applies as written. An app's own token (a standalone site
  under its ceiling) is offered no action whose rule reads the run, and cannot take one.
- The rule binds people only: a deadline's or an end condition's `action` target takes the action whatever the rule
  says. Point those at a timeout branch or an end condition's branch, or at an ungated action.
- `work` on the entity is the other way: a stage transition's `required_fields` refuses the move while the field is
  empty, and the record is the task (`work.md`).

**What a later step reads** is `nodes.<id>.output.action`, the id of the action picked (`__condition_met` when the
end condition takes a branch, and `__sla_timeout` when a deadline's timeout branch does, below), and
`nodes.<id>.output.actor_user_id`, the id of the person who answered: the one who submitted the task, through
AgentFlow or through an app's task page alike, or the signer of a signed step. It is null when nobody answered, that is
when a deadline or an end condition settled the step, even by taking one of its actions. AgentFlow writes both keys
over form fields of the same names, so a value the person types can never pass for the answerer, and a write of
`actor_user_id` into a people field records who decided as a fact, not as a claim. Use it rather than a `decided_by`
field the decider sets on the record before choosing, which is guarded only by who may write it. No platform month
says whether a deployment writes the key. One that does not installs a package that reads it from a step with no form
and the value reads null, and refuses the package (`reference.unknown`) when the step has a form or a selectable view,
so check the AgentFlow you install on: `GET /platform` cannot tell, but a sandbox test there that finishes the step
and reads the key from the run's detail does (`sandbox-testing.md` of the release skill).

**A group as the assignee**, `{ "kind": "group", "id": "${param:it_group}" }`:

- Every active person in the group sees the task in **My Work** while nobody holds it, and can open it. People
  only: a service principal in the group is not offered it.
- A member must **claim** it first (the Claim button, or `POST /entities/{entity_id}/records/{record_id}/work/claim`).
  Only the holder fills in the step and picks an action; from then on the other members no longer see it. The holder
  can release it back to the group, and someone with `assign` on the task can reassign it.
- A candidate list that names exactly one person gives that person the task already claimed.
- A UI module finds the group's open tasks with `GET /work?view=claimable` (a line's `step.workflow` is `{ id, name }` and its step is `step.step`, `{ key, label }`, so a step listed in
  `exposedSteps` is recognised by `step.step.key`; the line's `id` and `entity_id` are what the claim and step calls take), and works on one through
  `GET` and `POST …/records/{record_id}/step` and `…/step/submit`.
- A group with no active person leaves the task nobody can take: keep the group's members up to date.

A step whose only candidates are dynamic (the initiator, a field of the record, a manager) can resolve to
nobody, so give each such candidate a static `fallback`, as the example above does with a group parameter.
Without one the build passes, `lint` reports `workflow_invalid`, and the install is refused with
`human.assignee_fallback_required`.

A fallback, a permission candidate's too, is a person or a group and never a rule: in a package, a `user_ref` or
`group_ref` parameter. `build` refuses a rule there, a field of the record included, as AgentFlow's publish does
(`human.assignee_fallback_not_static`). Candidates are a union: each is asked, and its fallback only while that
candidate reaches nobody. So "the record's officer, but only while nobody holds the permission" cannot be written
today: list the officer as a candidate of its own, and the holders and the officer are asked together.

**A person named in a field of the record** is a rule whose source is `fieldUser`:

```js
{ kind: "dynamic", source: { type: "fieldUser", path: "subject.record.owner" }, relation: { type: "direct" },
  fallback: [{ kind: "group", id: "${param:reviewers}" }] }
```

The path must reach **ids**: a reference to the built-in Users entity (`@req:entity:user`), a reference list of them,
or a group. A text field holding an email, a name or a login never resolves, and the task always goes to the
fallback; so does a person who has been deactivated. To route by an email the record holds, find the person by email
first, then route on the id:

```js
import { bind, getByKey, ref, update } from "@reflexify/agentflow-app-builder/workflow";

const USERS = "ffffffff-0000-0000-0000-000000000001";
getByKey("who", "Find the person", USERS, "__default__", [bind("email", ref("subject.record.owner_email"))]);
update("own", "Record the owner", "${entity:case}", "subject.record_id",
  [bind("owner", ref("nodes.who.output.record.id"))]);
// the Human step then routes on { type: "fieldUser", path: "subject.record.owner" }
```

- The step names Users by its reserved id; the builder writes `@req:entity:user`. `user` must be in
  `requires.entities` with `email` among its `fields` (`manifest.md`): the build refuses an entity not listed, and lint
  reports `ceiling_uncovered` for a field not listed. A group
  (`…0002`, matched by `name`) and a unit (`…0003`, by `code`) are found the same way.
- Users' natural key is `email`, and its `matchKey` is `"__default__"`. A search on Users cannot filter by email, by id
  or by group: it filters only `is_active` and `manager`, with `eq` or `ne`, so no step reads who is in a group. A write can
  find it out: write the person into a field that has the group's `reference_filter` (`entities.md`, "Fields"), set the step to
  `continue`, and let a Decision test `nodes.<id>.output.record`. Any other failure of that write takes the same branch. For the
  person who starts the run, restrict the workflow's start to the group instead.
- The output is `nodes.who.output.found` and `nodes.who.output.record`. Write `nodes.who.output.record.id` to the
  reference field. A person nobody has under that email is a normal result, not an error: `found` is `false`, `record`
  is `null`, the id reads as empty, the field stays empty and the Human step takes its `fallback`.
- A blank email **fails the step** (`INTEGRATION_MISSING_KEY`), so check the value before the step.

**A unit pool**, everyone placed in a unit, offered the task as a group's members are:

```js
{ kind: "unit", unit: { mode: "inherit_trigger" }, reach: "subtree", group: "${param:reviewers}",
  fallback: [{ kind: "group", id: "${param:reviewers}" }] }
```

- `unit.mode`: `inherit_trigger` is the unit of the record the run is about (`subject.record`), which needs
  `requires_unit_classification: true` on its entity (`entities.md`); `requester_primary`, the default, is the primary
  unit of the person who started the run, so a run a trigger starts has none; `unit` names one in `unitId`
  (`lit("${param:<unit_ref>}")`, or `ref("<path>")` to a value holding a unit).
- `reach`: `unit` (the default, that unit alone) or `subtree` (it and every unit beneath it). `group`: only people placed
  there who are also in that group. One pool per step (`human.assignee_unit_pool_single`).
- A pool whose unit comes from the run (`inherit_trigger`, `requester_primary`, or `unit` with `ref(...)`) is a rule: it
  resolves to nobody when there is no such unit, so give it a person or group `fallback`, unless a person or group sits
  beside it in `candidates` (a rule in the fallback is `human.assignee_fallback_not_static`); with neither, the install
  is refused as above. A pool at one named unit (`unit` with `lit("${param:<unit_ref>}")`) counts as a group does and
  installs without one. Any pool that finds nobody placed there (in its `group`) when the task opens takes its
  `fallback`; with none, and no one else among the candidates, the step fails, so a fallback is worth giving either way. The build does not check the shape.

**A task that ends when the record changes**, with `endWhen`. A Human step may declare a condition over the run's
record; when it holds, the step settles with no one pressing an action. This is the second way to let something
outside the run finish the task, beside `work` on the entity (`work.md`):

```js
node("review", "Review", "human", {
  assignment,
  actions,
  endWhen: {
    condition: { in: [{ var: "subject.record.status" }, ["done", "cancelled"]] },
    label: "No longer needed",
    then: { kind: "branch", edgeIds: ["e_ended"] },
  },
})
```

- **`condition`** is JSONLogic over the run's own record, and every `var` is `subject.record.<field>`. Unlike a
  Decision's, it is not held to the designer's rows: any operator AgentFlow's conditions know may be used (`in`, an
  `and` inside an `or`), and AgentFlow's designer shows such a condition read only. A path through a reference
  (`subject.record.mechanic.name`), `id` or `metadata`, and any other namespace, are refused, by the build as by
  publish. The run needs a record subject, and a workflow about a set of records is refused.
  A step inside a For each body cannot declare one: the body's run is about the item, or nothing, not the workflow's
  record.
- **`label`** is the outcome the task records. It defaults to `Ended`.
- **`then`** is one of two kinds. `{ kind: "action", actionId }` takes one of the step's actions, and what follows
  reads as if the person had picked it. `{ kind: "branch", edgeIds }` takes edges of its own that no action owns, and
  what follows reads `output.action == "__condition_met"`. A step with `signing` takes only a branch: an action
  there would follow the signed outcome with no signature.
- **When it is checked.** When the step opens, and again after every change to the record. A condition already true
  when the step opens settles it at once: no task is created and nobody is told. Otherwise the task opens as usual,
  and a later change that makes the condition true ends it, tells the holder (or the candidates while nobody holds
  it) that the task ended because its record changed, and clears the holder's draft. A submit, a deadline's advance
  and a condition race for the step, and one wins. A signed step is never ended by a condition.
- **A field the run cannot read reads as null**, as in a Decision, so write a condition that is false on null. An
  app that is paused leaves the step open, and the next change to the record after it resumes checks again.
- **The two choices.** `work` on the entity makes the record itself the task, so any write to its status ends the
  work, and a workflow can read who holds it; its outcome is the record's status. `endWhen` keeps the Human step and
  its actions, so the run's edges follow the action or the branch, and the condition is frozen when the step opens;
  a workflow cannot read who holds the task.
- **The build refuses** an `endWhen` inside a For each body and a `var` that is not `subject.record.<field>`, naming
  the step (`review's endWhen reads subject.record.mechanic.name; …`). The rest below, an unknown operator included,
  only publish and the install refuse.
- **A condition that cannot work is refused at publish and at install** with `human.end_when_invalid`, naming
  `endWhen`, `endWhen.condition` or `endWhen.then`: no record subject, a set subject, a step inside a For each body,
  a path that is not `subject.record.<field>`, a condition that reads no field, an action the step lacks, an action on
  a step with `signing`, a branch with no edges, an edge that does not leave the step, or an edge an action already
  owns. A field the record's entity lacks is refused as `subject.record_path_unknown`.

**A deadline on the task**, with `sla` and `escalation`. `sla.deadline` is how long after the task opens it is due,
and `escalation.levels` say what happens around then: reminders, and at most one timeout that ends the task.

```js
node("review", "Review", "human", {
  assignment,
  actions,
  sla: { deadline: { value: 3, unit: "business_days" } },
  escalation: { levels: [
    { at: { kind: "pctOfDeadline", pct: 50 }, action: { kind: "notifyAssignees" } },
    { at: { kind: "afterDue", duration: { value: 1, unit: "business_days" } }, interrupting: true,
      action: { kind: "autoAdvance", target: { kind: "timeoutBranch", edgeIds: ["e_late"] } } },
  ] },
})
```

- **`unit`** is `minutes`, `hours`, `days`, `business_hours` or `business_days`; the business units follow the
  organization's business calendar (`work.md`, "Business time"). The deadline's `value` is above 0.
- **`at`** is `{ kind: "onDue" }`, `{ kind: "afterDue", duration }`, `{ kind: "beforeDue", duration }` or
  `{ kind: "pctOfDeadline", pct }` (1 to 100 percent of the time from open to due).
- **A reminder** is a level without `interrupting`, `{ kind: "notifyAssignees" }`: it tells whoever holds the task,
  or everyone it is offered to while nobody does, and the task stays open.
- **The timeout** is the one level with `interrupting: true`. It is `autoAdvance`, at `onDue` or `afterDue`. It ends
  the task, tells its holder (or its candidates) that the deadline ended it, and moves the run on:
  `{ kind: "action", actionId }` takes one of the step's actions, and what follows reads as if the person had picked
  it; `{ kind: "timeoutBranch", edgeIds }` takes edges of its own that no action owns, and what follows reads
  `output.action == "__sla_timeout"`. `merge` counts a timeout branch's edges as the step's own.
- **A signed task is never ended by its deadline.** On a Human step with `signing`, an `action` target must not be
  the signed action: publish refuses it when `signedAction` names it (`human.escalation_invalid`), but not the one
  action of a step that has only one, which is its signed action too. Target another action, or a timeout branch so
  the next step can tell a timeout from a person's choice. The timeout is then how the run moves on when nobody
  signs, or when the envelope failed and the holder never signed again (`signing.md`).
- A Signature step has no deadline; only a Human step does. Escalation needs `sla`. A broken ladder is
  `human.escalation_invalid` and a deadline of 0 `human.sla_invalid`, both at install: `build` and `lint` do not
  check them.

#### A page for the step

A Human step can name a page of the package's UI module, and the links that send a person to do its task (My Work, a
notification, the inbox landing) then open that page in place of AgentFlow's task panel. Give a step one when the task is
one part of a larger screen of the app. Leave it out otherwise: AgentFlow's own view draws the whole step.

```js
const review = node("review", "Review the request", "human", {
  assignment: { candidates: [{ kind: "group", id: "${param:app_users}" }] },
  page: { path: "/review/{{ record_id }}", mode: "redirect" },
  actions: [
    { id: "approve", label: "Approve", edgeIds: ["e_approve"], tone: "primary" },
    { id: "reject", label: "Reject", edgeIds: ["e_reject"] },
  ],
});
```

- **`path`** is a page of this package's module: it starts with `/`, holds `{{ record_id }}` (spelt exactly so) at most once and no
  other `{{` or `}}`, the rule of an entity's `work.module_page` (`work.md`). **`{{ record_id }}` is the id of the Workflow task's
  record, not the subject's**: the module reads the task from it (the `agentflow-ui-module` skill's `task-pages.md`).
- **`mode`** is `redirect`. `embedded` is reserved and refused.
- **The package needs `ui`, and only a Human step takes a page.** A Signature step or an Agent step does not. A `page` in the
  organization's own workflow, or one built in the designer, does nothing: a page comes from the package's config.
- **The step stays whole.** Its form, review documents, actions, signing and deadline are still defined in the workflow, because the page
  draws them from the step and AgentFlow's view is the fallback where the task is always finishable. The page is another way to draw the same step.
- **Values the screen produces** (a note, a chosen option) are what the page's `setValues` holds. A packaged step has no form
  of its own, so they ride the submission unchecked by the server, and a later step reads them as `nodes.<step>.output.<key>`.
  Validate them in the workflow, or bind them to a typed field of the record, where the write is checked, as the example binds the
  note: `bind("decision_note", ref("nodes.review.output.note"))`. A task finished in AgentFlow's view carries none of these keys,
  so a step that reads one handles a missing value.
- **The builder raises `minPlatformVersion` to `2027.02`** for a package with a page, and refuses a defect at build as
  `BUILD_REFUSED`, `workflow <key>#/graph/nodes/<i>/parameters/page: <reason>`: `page belongs on a Human step`,
  `needs the package's ui`, `a module path such as /items/{{ record_id }}` or `mode must be redirect`. A module that calls
  `host.tasks` declares `ui.contract: 5` (`manifest.md`).
- **Links follow the installed release.** A release that moves or drops a page takes effect on a workflow the organization customized
  too. Only a live workflow's page is linked: a deprecated workflow's tasks open in AgentFlow's view, and so do tasks when modules
  are off or the person is outside the app's audience. The task's own record page offers "Open in <app>".

`examples/task-page` is the worked app: this step, a module that works it, and the `decision_note` binding.

#### The email about the step's task

A Human step can put its own buttons in the email AgentFlow sends about its task. Give them to a step a person can decide
from a few facts, such as an approval. A person who set nothing is emailed only for steps that have them, so a step
without `messageActions` reaches most people through the bell and My Work alone.

```js
import { messageActions, node, start } from "@reflexify/agentflow-app-builder/workflow";

const first = start({ subject: "${entity:invoice}" });

const decide = node("decide", "Manager approval", "human", {
  assignment: { candidates: [{ kind: "group", id: "${param:approvers}" }] },
  actions: [
    { id: "approve", label: "Approve", edgeIds: ["e_yes"] },
    { id: "reject", label: "Reject", edgeIds: ["e_no"] },
  ],
  messageActions: messageActions({
    actions: [{ action: "approve", label: { en: "Approve", vi: "Duyệt" } }, { action: "reject" }],
    summary: ["vendor", "amount", "cost_centre"],
    subject: { en: "Invoice from {vendor} needs your approval" },
  }),
});
```

- **A button in the email opens a page and never decides.** The person signs in if they must, sees the record as it is now, its
  `summary` fields first, and confirms. A step with a form, documents to review, a signature or a page of the app opens
  its task instead, where the person picks the action again, and the button's text ends in "…". For a decision made on
  that page, give the step none of those.
- **Where the organization has connected Slack and turned approvals on, the same declaration also makes a message there,**
  for people who linked their account. You declare nothing more and need no newer platform. Record details are off until
  an administrator turns them on, and until then every action opens AgentFlow. With details on, an action is decided after
  one confirmation, but only when the message can show everything the person decides on. It opens AgentFlow when the step
  has a form, documents, an embedded view, a signature or a page; when its instructions are over 1,000 characters or more
  than plain paragraphs and simple lists; when the record has more than 20 filled fields; and when a filled one cannot be
  shown whole: a file, a list, rich text, more than one line or 200 characters, or a web or an email address (a name such
  as Booking.com too, and in the record's name as well). So for a quick approval keep the instructions short and
  plain, the record small, with no email field, and the action free of input.
- **`actions`** is 1 to 4 of the step's actions, in the order of the buttons; leave it out for all of them. An action with
  `visibleWhen` gets no button, since the email cannot judge the condition. A signing step's signed action is refused.
- **A decline that needs a reason, by email too:** when the decision is a status of the record, declare it as
  `work.message_actions` instead (`work.md`), whose page asks for the fields the move requires. On a Human step, keep
  the `visibleWhen` and leave that action out of the email, whose "Open in the app" link still reaches it.
- **`label` here takes one text per language; the step's own action has one,** a string in the package's language, which
  people read in AgentFlow. `build` refuses a list of languages there.
- **`summary`** is up to 8 fields of the record the Start binds (in a For Each body, the body's own Start): one plain
  value each, a single reference included, never rich text, a file, a list or a multi-value field.
- **`subject`** (up to 120 characters) and **`intro`** (up to 500) take `{app}`, `{record}` and the fields of `summary`, in
  single braces. `{{ … }}` is refused. A reminder puts "Due soon: " or "Overdue: " before your subject, so do not write
  that yourself.
- **Write the step so that it reads well with no value.** Values leave AgentFlow only after an administrator turns on "Show
  record values in messages" for email, and each person gets only the fields they may read. Without a value that a
  subject or intro names, AgentFlow uses its own words for that text, never a sentence with a gap.
- **Upgrading an installed app can start these emails** for everyone the step gives work to. Say so in the release's notes.
- **An organization may reword your subject, your intro and every label, in each language, and the app cannot lock them;**
  which buttons there are, what they do, their order and which fields are shown stay yours. A release that changes one of
  those texts leaves the organization's in use and marks it for them, one that takes a field their text names out of
  `summary`, or whose Start no longer binds a record, makes that text fall back to yours, and one that drops an action or
  the step drops their words for it. So keep a step's `id` and its actions' ids from release to release. Never give an
  action's id another meaning: the organization's label would stay on it. Use a new one.
- **The builder raises `minPlatformVersion` to `2028.03`** and refuses a defect at
  `workflow <key>#/graph/nodes/<i>/parameters/messageActions`; `lint` names the same ones `message_actions_invalid`.

### Decisions

`decision("is_done", "Done?", [when("e_done", { "==": [{ var: "nodes.task.output.record.status" }, "done"] }), otherwise("e_not_done")])`.
A condition may use only `==`, `!=`, `<`, `<=`, `>`, `>=`, `!!` and `!`, and `===` and `!==` in the four forms
below, must compare a `var`, and may never compare two vars, since the designer has no row for it.
**One `and` or one `or` may join such comparisons**:
`{ and: [{ "==": [{ var: "subject.record.status" }, "open"] }, { ">": [{ var: "subject.record.priority" }, 3] }] }`. The build
refuses anything else, such as `in`, an `and` inside an `or` or an `and` inside an `and`, because AgentFlow's workflow
designer shows a condition as rows of comparisons joined by one `and` or `or`, and cannot show those. (Trigger
filters are another grammar and take `and`, `or` and `in`, below.) A `var` or a `ref` may name a step on a branch the
run did not take: publish accepts it (a step upstream by any path resolves), and it reads as `null` in a Decision and
arrives as `null` in a Code step's input.

**A condition reads one item of a step's output with a dot**, in a Decision, a `visibleWhen` and a trigger's filter:
`{ var: "nodes.find.output.links.0.attributes.status" }`. With `links[0]` it would read `null` on every run and take the
wrong branch with no error, so `build` refuses a bracket in any condition. `ref(...)`, `tpl(...)` and a step's paths take `[0]`.
The dot reads what the item itself holds. **For anything else, put the value in a variable and test that**: a field past a
reference in the item, which can read `null` with no error, and an item of a list that the record holds, which `build` refuses.
`setvar("first", "The first file", [["file_name", tpl("{{ subject.record.files[0].name }}")]])`, then
`{ var: "vars.file_name" }`. An `endWhen`, a stage move's condition and a `visible_when` cannot read an item of a list at all.
A routing rule's `when` (`work.md`) can, with a dot.

**To compare two values**, such as a record's cost against a limit the installer sets, compute the comparison in a
Set Variable step and test its result. A template that is exactly one `{{ … }}` is evaluated to a typed value, so this
one stores `true` or `false`, and a cost left empty compares as `false`. Set Variable runs in an all-or-nothing graph too.
The same holds for a `tpl(...)` value in an Entity Record step's fields and an Integration step's mapping: a
`reference_list` (or `multi_select`) field takes `tpl("{{ ((subject.record.watchers or []) + [input.user_id]) | unique | list }}")`
as a list (adding to a null fails, hence the `or []`). The filters are minijinja's built-ins, `unique` among them,
and AgentFlow's own (`date`, `number`, `ids` and the rest). An expression that fails to evaluate leaves null in that
field, and the step records `BINDING_RENDER_FAILED` against `record.field.<key>` (`request.field.<target>` for a
mapping) and goes on: it does not fail.

```js
readParameters("limit"),                       // vars.limit, the parameter's value with its type
setvar("cmp", "Over the limit?", [["over", tpl("{{ subject.record.cost > vars.limit }}")]]),
decision("is_over", "Over the limit?", [when("e_over", { "===": [{ var: "vars.over" }, true] }), otherwise("e_ok")]),
```

A template with text around the `{{ … }}`, or two of them, stores a string, which `=== true` never matches. Compare
numbers with numbers: a `number` field and a `number` parameter, made `required: true`. An empty field compares
`false`, but an empty limit compares `true` for every cost, and text compares above any number.

**Test for null strictly.** `==` and `!=` are loose and `!!` and `!` read truthiness, so none of them tells a null
apart from `false`, `0` and `""`: `{ "==": [{ var: "x" }, null] }` holds for all four, `{ "==": [{ var: "x" }, false] }`
holds for an absent value, `null` and `0` as well as `false`, and `!!` is false for each of `null`, `false`, `0`,
`""`, an empty list and an empty object (so a Decision on a list field takes its `otherwise` branch when the list
has no items, as `{ ">": [{ var: "nodes.<id>.output.returnedCount" }, 0] }` does after a search). Compare with `===` or `!==` instead, in one of four forms, which are the designer's "is null", "is not null",
"is true" and "is false":

- `{ "===": [{ var: "x" }, null] }` holds when the value is absent or `null`, and for nothing else;
- `{ "!==": [{ var: "x" }, null] }` holds for any other value, `false`, `0` and `""` included;
- `{ "===": [{ var: "x" }, true] }` holds only for `true`;
- `{ "===": [{ var: "x" }, false] }` holds only for `false`.

The build refuses any other `===` or `!==`, such as `{ "!==": [{ var: "x" }, false] }` or `{ "===": [{ var: "x" }, 0] }`,
because the designer has no row for it. A field the run cannot read reads as `null`, so `=== null` holds for it too.

A Decision fails its step with `DECISION_CONDITION_FAILED`, at once and without retrying, when a condition orders
values that cannot be ordered (a list or an object against a number, or a number against text that is not a number),
or when no condition holds and it has no `otherwise`. Publish refuses a condition the evaluator cannot run at all
(`decision.condition_invalid`): an unknown operator, two operators in one condition, or a bare value.

### Parallel arms: Fork and Join

`fork(id, name, [edgeIds])` starts every arm at once, one edge per arm, and `join(id, name)` waits until every arm
has reached it, then goes on along its one edge. You never pair them: publish pairs each Fork with the nearest
Join that every arm reaches.

```js
fork("split", "Review in parallel", ["e_first", "e_second"]),
node("first", "First review", "human", { assignment: FIRST, actions: [
  { id: "ok", label: "OK", edgeIds: ["e_first_ok"] }, { id: "no", label: "Not OK", edgeIds: ["e_first_no"] }] }),
setvar("first_done", "First review done", []),
node("second", "Second review", "human", { assignment: SECOND, actions: [{ id: "done", label: "Done", edgeIds: ["e_second_done"] }] }),
setvar("second_done", "Second review done", []),
join("both", "Both reviewed"),
// edges: e_first split→first, e_second split→second, e_first_ok and e_first_no first→first_done,
// e_second_done second→second_done, then first_done→both and second_done→both, and both→the next step
```

- **An arm may start with a Decision**, or a Human step with several actions: only the steps that feed the Join are
  restricted (next bullet). **Several actions of one Human step may lead to the same step**, as `e_first_ok` and
  `e_first_no` do above: each action carries one edge (publish refuses a second, `edge.handle_multiple`), and edges of
  different actions may end at one step. That shared step is how the Join gets one unconditional edge from the arm.
- **The arms run at the same time, in no order.** A step in one arm may run before, during or after any step of
  another, and only the Join waits for them, so a step that needs another arm's result, such as a search for a
  record that arm writes, goes after the Join. Independent searches and reads belong in a Fork for that reason: their
  arms run together (`workflow-cost.md`).
- **A Join waits for every arm.** There is no "go on when one arm is done". For "whoever answers first", give one
  Human step to all those people instead of one step each.
- **A Human or Decision step never feeds the Join directly**, even with one action: only one of its edges is
  taken, so the Join would wait for the other forever. Let the step's edges meet at one plain step, usually
  `setvar(id, name, [])`, which does nothing, and wire that step to the Join. The build refuses the direct edge.
- **A choice inside one arm**, such as a reviewer picked by a value on the record, is a Decision (or a Human step with several
  actions) in that arm. Its branches each go to their own steps and **meet at one plain step** before the Join, and
  that step feeds the Join. Only one branch runs, so the step they meet at runs once whatever was chosen, which is
  what the Join needs of it.
- **Each arm keeps to itself until the Join.** Two arms may not share a step before it, and the step that feeds
  the Join must run once whatever the arm decided. Publish refuses both at install (`graph.loop_join`,
  `graph.loop_fork`); the build does not check them.
- A Fork has at least two arms, and each goes to a step of its own. A Fork may sit inside an arm of another, and
  inside a loop. Inside a For Each body, give the body an End: publish pairs a Fork with its Join by the paths to an
  End, and refuses a body without one (`graph.loop_fork`).

Fork and Join model work that splits and meets again in nested sections. Work whose order is a network of
prerequisites (this task after those two, that one after only the first) usually cannot be drawn that way. Make
each piece of work a record with `work` instead (`work.md`), and let a workflow on each record's change open the
pieces whose prerequisites are done.

### Sending work back: a loop

An edge back to an earlier step makes a loop, such as an action "Send back" on a review that returns to the step
before it. With a loop you can also follow links level by level (`relationships.md`, "Following a chain of links to its end"). Publish runs a
loop that:

- is **entered at one step**: every edge from outside the loop lands on the same step, the one the back edge
  returns to;
- holds **no second loop** inside it;
- holds only Human, Agent, Decision, Document, Email, Webhook, Set Variable, Fork, Join, Extract Text, Image, Learn,
  Entity Relationship, Code and Notify steps, and Entity Record steps that `get`, `search` or `update` one record.

The build refuses the same three. Call, Signature, For Each and Integration steps are refused inside a loop, and so is
an Entity Record step that creates (`create`, `create_many`, `upsert`), updates many (`update_many`, `update_each`) or carries a
conversation `check` (with its Agent step before the loop, every lap after the first would find the write already made
from that turn and write nothing).

**A step that writes inside a loop can run twice for one lap.** If a worker stops after the write and before the step
is marked done, the lap's step runs again, as it would outside a loop. Setting a value twice changes nothing, so an
update that only sets fields (status `returned`) needs no care. An update that adds to a list or counts (a history
line, `rounds + 1`) would do it twice: give it an `expect` on the value the lap starts from, which the same update
changes. The second run then finds the record moved and skips (`.skipped` is `true`), and the next lap, which sets the
value back, writes again:

```js
// in the loop: review → return → draft → review
update("return", "Mark returned", "${entity:request}", "subject.record_id",
  [bind("status", lit("returned")), { ...bind("history", ref("nodes.review.output.note")), listMode: "append" }],
  { expect: { fields: { status: "in_review" } } }),
// and the step that sends it to review again sets status back to in_review
```

After a guarded update, branch on `.skipped`, not on `.record`: a skipped run returns no `record` and writes no
capture, so in a loop a later step would read the previous lap's value.

No platform month says whether a deployment admits an Entity Record step in a loop. One that does not refuses the
workflow at install, so check the AgentFlow you install on. A run in which one step completes more often than the
deployment's cap (`WORKFLOW_MAX_LOOP_ITERATIONS`, 100 unless the operator changes it) fails with
`LOOP_LIMIT_EXCEEDED`. There is no cap per loop: end the loop with an action that leaves it.

```js
node("draft", "Prepare", "human", { assignment: AUTHOR, actions: [{ id: "submit", label: "Submit", edgeIds: ["e_submit"] }] }),
node("review", "Review", "human", { assignment: REVIEWERS, actions: [
  { id: "approve", label: "Approve", edgeIds: ["e_approve"], tone: "primary" },
  { id: "back", label: "Send back", edgeIds: ["e_back"] }] }),
// edges: e_start start→draft, e_submit draft→review, e_back review→draft (the back edge),
// e_approve review→the step after the loop
```

**A send-back that has a stage of its own** (`returned`, say) is written inside the loop by an update like the one
above, so the record shows the stage while the work is with the author. A deployment that refuses an Entity Record
step in a loop (above) refuses it too. For a package that must install there, use one of these two shapes:

- **The stage stays put through the loop** and the step after the loop writes the outcome. One run holds the whole
  back and forth, with one history and one loop cap, but the record shows no `returned` stage while the work is with
  the author, so a view, a rule or a stage mover that keys on it sees nothing.
- **The send-back ends the run.** The action goes to an Entity Record step that writes `returned`, then to an End, and
  the person who owns the record fixes it and moves it back to the stage the workflow starts on (`submitted`, say), a
  move the stage model lets them make. **The workflow's one trigger starts the next run** on that write, the trigger
  that started the first one: a workflow has at most one trigger (`Triggers`, below), so do not add a second on
  `returned`. It must be the "a status becomes `submitted`" kind (`change_kind: "updated"` with the filter under `Triggers`, below, that names
  the status among the changed fields): a `created` trigger fires once, on the create, and not again on the move back. And the move back is the person's write, not the workflow's: a run started by a workflow's own write is one
  level deeper each lap, and dispatch stops past ten by default (`Triggers`, below), while a person's write starts each
  lap at depth 0. Each lap is a run of its own: nothing is carried in run variables (keep what the next run needs on the
  record), the loop cap starts again, and the trigger ships off until an admin turns it on.

### Code steps

`code("check", "Check the sender", "code/check-sender.js", inputs, outputSchema)` reads
`config/code/<name>.js`, relative to `config/`. The file defines `main(inputs)` and returns an object that
matches `outputSchema`:

```js
// config/code/check-sender.js
function main(inputs) {
  const sender = String(inputs.sender || "").trim().toLowerCase();
  if (sender === "") return { allowed: false, reason: "no_sender" };
  return { allowed: sender.endsWith("@example.com"), reason: "domain" };
}
```

A hand-written Code node's `parameters.source` must be `{ "$file": "code/<name>.js" }`.

A Code step's source is at most 256 KiB, counted in bytes, so Vietnamese text counts more than its length. The
build refuses a larger `code/` file. The limit is per step: a file two steps use counts for each. If you bundle a
library into a step with esbuild, keep the bundle well under it, and check its size in a unit test.

The program AgentFlow sends the runner holds the source and every input, each input as JSON in base64, so an input
counts about 4/3 of its JSON. The program may be at most 16 MiB, so one step's inputs come to a little under 12 MiB of
JSON in all. A step whose program is over it fails at once with `CODE_INPUT_TOO_LARGE`, before anything is sent, and is
not retried; its text names the program's size and the limit. Bind the fields the code reads rather than whole records:
a `search(...)` with `fields: ["title", "amount"]` returns only those fields of each record, with its `id` and
`metadata`, and a step that needs more than the limit holds can work through a list in a For Each.

A Code step's code may run 10 seconds, which `code(...)` asks for unless you pass `{ timeoutSecs }`. Any step gets at
most the deployment's ceiling, 20 seconds by default. Its time in a run's trace also holds starting the sandbox and
handing over the inputs (`runtime.md`, "A Code step's time limit" and "What a run's times say"). What makes a Code
step slow, and how to read its `phases`: `workflow-cost.md`, "Code steps".

Inputs are strict:

- Reading an input the step does not declare throws `CodeInputError: no input named 'x'. Declared inputs on this
  step: …`, and the step fails with `CODE_EXECUTION_FAILED`. `build` refuses such a read first (`BUILD_REFUSED`:
  `code/<file> reads x, which the step does not declare`): `inputs.x`, `inputs["x"]`, `inputs.get("x")`, and in
  JavaScript a destructuring of `inputs` or of `main`'s parameter. A file several steps share reads a name only one
  of them declares after asking `"x" in inputs`, which the check accepts. It matches patterns, so a computed name
  (`inputs[key]`) or a copy of `inputs` under another name still fails only at run time.
- Every declared input is present. One whose reference resolves to nothing arrives as `null`, so test the value, not
  whether the input exists. Where you do ask, `"x" in inputs` answers in both languages. In a Python step (a Code
  node not made by `code()`, which writes JavaScript), `inputs.get("x")` and `hasattr(inputs, "x")` raise for an
  undeclared name, as reading it does.
- `lit(null)` reaches the code as `null` and `lit("")` as an empty string. An input bound to nothing is refused at
  publish (`code.input_unbound`).
- A `tpl(...)` input renders like any template, `content(...)` included ("A file's text"); a `lit(...)` input is
  passed as written.
- **When a Code step fails.** `CODE_EXECUTION_FAILED` means your program failed: it raised (or defined no `main`),
  ran out of memory, wrote more output than the runner reads, or exited without returning; AgentFlow does not
  retry it. `CODE_INPUT_TOO_LARGE` means its inputs made a program over 16 MiB, so it never ran; it is not retried
  either. `CODE_EXECUTION_TIMEOUT` means it ran past its time limit, and `CODE_RUNNER_FAILED` is the runner's own
  failure; AgentFlow retries both, which can run your code again. A runner that was `busy` is retried after a minute and then three, so such a step keeps trying for about five minutes. Your message and traceback are stored, but in an
  installed app's run the step's `error` and the run's `error_message` are `null` for every reader, and the step's
  `input` for readers who may not see it; `withheld` lists what was blanked. The run's `error_detail` names which
  failure it was, with `step` the Code step's id: `code_program_failed` with `cause` `out_of_memory`,
  `output_limit` or `no_result`; `code_not_run` with `fault` `unreachable`, `busy`, `refused` or `sandbox_failed`,
  where no attempt started the program (`busy` is a runner at capacity, which refused the run or did not answer in time); or `code_outcome_unknown`, where an attempt may have. Its `fault` is the
  last attempt's: `connection_lost` or `answer_unreadable` when that attempt may have run the program, or one of
  the four above when it did not and an earlier attempt, cut off or timed out, may have. Code with an effect outside
  the run should be idempotent (key it on `context.run_id`). A raise has no `error_detail`, since its text is your
  code's own. To read the message, run the same workflow outside
  an installed app as an `instance.admin`, the only reader shown a Code step's message there (`sandbox-testing.md` of
  the `agentflow-app-release` skill, "When a run fails").

**Test `main` offline, with the project's own Vitest.** `build` and `lint` do not run it, and a deployment may have no
code runner, so a wrong figure (a total rounded to two decimals, `Number(null)`, which is `0`) shows only when a test says
so. The runner treats the file as a plain script, finds `main` (`function`, `const` or `var`) and calls it with the
declared inputs and a context; the answer goes through JSON. A test that loads the same file, `config/code/<name>.js`,
and does the same:

```ts
// test/code-steps.test.ts
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { expect, it } from 'vitest';

// An input the step did not declare throws, as it does in AgentFlow.
const strict = (data: Record<string, unknown>) =>
  new Proxy(data, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol' || ['then', 'toJSON', 'constructor'].includes(prop) || Object.hasOwn(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      throw new Error(`no input named '${prop}'. Declared inputs on this step: ${Object.keys(target).join(', ')}`);
    },
  });

async function runCode(file: string, inputs: Record<string, unknown>, context: Record<string, unknown> = {}) {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../config/code', file), 'utf8');
  // The runner's globals; add `require: createRequire(import.meta.url)` (from 'node:module') if the file calls require.
  const realm = vm.createContext({
    console, process, Buffer, setTimeout, clearTimeout, setInterval, clearInterval, URL, TextEncoder, TextDecoder,
  });
  vm.runInContext(source, realm, { filename: file });
  const main = vm.runInContext("typeof main === 'function' ? main : undefined", realm);
  // The runtime's context holds run_id, node_id, node_run_id and org_id; give the test the ones the file reads.
  const answer = await main(strict(JSON.parse(JSON.stringify(inputs))), strict(context));
  return JSON.parse(JSON.stringify(answer));
}

it('refuses a sender with no address', async () => {
  expect(await runCode('check-sender.js', { sender: null })).toEqual({ allowed: false, reason: 'no_sender' });
});
```

Pass `null` for an input that resolves to nothing, and every input the step declares. The test's `context` is empty
unless you fill it; the runtime passes the step's.

### Email steps

An email step's `parameters.email.connection` is `"${param:<connection_ref>}"`, a `connection_ref` parameter of the
package; give it `category: "email"` (a parameter of another category is refused). The step carries no provider: the admin binds the parameter to a connection of any
email provider the organization has, and the step sends through it. The builder refuses the object form
(`{ provider, externalAccountId }`) and any string that is not a `${param:…}`. Declare the parameter's hosts in the
manifest's `egress` by connection, `{ "connection": "${param:<connection_ref>}", "purpose": "…" }`, so setup admits
the hosts of whichever provider is chosen (see `manifest.md`). An Email step sends a message of its own, such as a
notification; to answer an email on its thread, use a Message step on the thread ("Email as a channel"), which
writes the recipients, the subject and the threading headers itself.

- **The Email step's members.** `to` is one template; it may name several addresses, separated by `,` or `;`, and
  each gets a message of its own unless `delivery: "together"` sends one message to all, which `cc` and `bcc` need
  (`email.copy_requires_together` otherwise). `replyTo` renders to one address. `headers` maps a name to a template:
  only `In-Reply-To`, `References` and names starting with `X-` (`email.header_not_allowed` otherwise). A header or
  `replyTo` that renders blank is left out, but a null value prints `None`, not blank: write `{{ x or '' }}` for a
  value that may be null (`pitfalls.md`, "References and text").
  `autoSubmitted` is `auto-generated` (the default), `auto-replied` or `none`, written as the message's
  `Auto-Submitted` header. AgentFlow records no received message whose `Auto-Submitted` is anything but `no`, so two
  desks answering each other stop at the first answer; send `none` only to a mailbox that must take the message in
  as a person's. `attachments`
  lists files as `{ fromExpr: "<path to a file or a list of files>" }`, or a Document step's file as
  `{ nodeId, documentId }`.
- **`body` goes out as written, as both the text and the HTML part of the message.** Write plain text: there is no
  separate HTML body, and a client that shows the HTML part may run the lines together.

### Integration steps

An integration step's `parameters.connection` is `"${param:<connection_ref>}"`, and the step carries no `provider` or
`externalAccountId`: the builder refuses both, because the installer writes them from the connection the admin
chooses. Declare `category` (`crm` or `erp`) on that parameter. Setup then offers only connections of that kind,
and refuses one that does not offer the step's object, operation or fields. The builder refuses a step bound to a
parameter with no `category`.

### Agent steps that recall memory

An `agent` step that names an agent can carry a `memory` block, and a package may ship it: it names record
paths, not memory types, so nothing in it is another organization's. An agent step with a block:

```js
const REPLY_SCHEMA = { type: "object", properties: { reply: { type: "string" } }, required: ["reply"] };
const PROMPT = "Draft a reply to {{ subject.record.title }}.";

node("draft", "Draft the reply", "agent", {
  agentRef: { agentId: "${agent:assistant}" },
  conversation: { thread: "{{ subject.record_id }}", window: 30 },
  memory: { about: ["{{ subject.record.requester.id }}"], hops: 2, maxNodes: 40 },
  promptTemplate: PROMPT,
  outputSchema: REPLY_SCHEMA,
}),
```

- Before the model starts, memory about these records (and, for a `conversation` step, the thread record)
  opens the user message. Pinned policies are recalled even without the block.
- Each `about` entry names a record **id**: `{{ subject.record.requester.id }}`, not
  `{{ subject.record.requester }}`, which publish refuses. `{{ subject.record.watchers.id }}` names every
  record of a multi-reference field. At most 10 entries, none blank.
- `hops` is 0 to 2 (default 2) and `maxNodes` 1 to 100 (default 40); leave both out for the defaults. Any
  other member is refused (`agent.memory_invalid`), and so is a block on a step without `agentRef`
  (`agent.memory_needs_agent`). These are checked when AgentFlow publishes the workflow, at install: `build`
  passes a block that breaks them, `lint` reports it as `workflow_invalid` at the step, and the install plan
  reports it as a finding on the workflow, such as
  `agent.memory_invalid on workflow:draft_reply at draft.memory.hops` (a Learn step is the same: `memory.md`).
- The agent reads memory through its `read_limit.memory_types`: installing grants the agent each listed type,
  so an installed step recalls what those types hold, as far as the agent may read **and list** the records
  each item is about and was learned from: give those entities both operations in `read_limit.entities`.
  An agent whose limit lists no type recalls nothing, and publish only warns (`agent.memory_no_types`). An
  admin who removes a type from the agent keeps it removed on upgrade. See `memory.md`.
- `searchTool: false` stops the model being offered `memory_search` and `memory_get`, so recall is all the step
  reads of memory. Leave it out to keep them. A package that sets it needs platform `2027.08`, which the builder
  writes (`manifest.md`).

### Agent steps that recall knowledge

An `agent` step can carry a `knowledge` block: before the model starts, the passages of the step's knowledge that
best match a query are searched once and put in the user message, after any recalled memory, where the agent cites
them as it cites a `knowledge_search` result. The knowledge is the agent's: a package's agent carries none
(`agent_profile_knowledge`), so the organization gives it its documents after installing, and until then the block
recalls nothing. A package's agent that declares a `document_scope` (`agents-and-skills.md`) recalls from the
passages of those records' documents too, with nothing added by the organization; when the agent holds both, one
list interleaves the two, cut to `topK`.

```js
node("answer", "Answer the customer", "agent", {
  agentRef: { agentId: "${agent:helper}" },
  promptTemplate: "Answer the customer's question.",
  knowledge: { searchTool: false },
}),
message("reply", "Reply", {
  connection: "channel",
  channelThread: "{{ trigger.channel_thread_id }}",
  text: "{{ nodes.answer.output.text }}",
}),
```

- `query` is a template, `{{ trigger.text }}` when left out, which is the message on a run a `message.received`
  trigger started. A run with no trigger text (a record action, a schedule) recalls nothing; write a `query` for
  such a workflow, such as `{{ subject.record.subject }}`. A blank one is refused.
- `topK` is 1 to 20, default 5: how many passages are sent.
- `searchTool` defaults to `true`, and the model may still search for more. `false` leaves `knowledge_search` off,
  so the recalled passages are all the knowledge the step reads and it takes no search turn. A text answer is one
  model call only when the step is offered no other tool.
- A step with no `outputSchema`, like `answer` above, answers in text, which a later step reads as
  `nodes.<id>.output.text` (token counts are under `nodes.<id>.output.usage`). Offered no tool, it is one model call.
  A step is offered `knowledge_search` when its agent has documents, and `memory_search` and `memory_get` when its
  agent's `read_limit` lists memory types, with or without a block: `searchTool: false` in this block, and in a
  `memory` block, turns each off. An agent whose `read_limit` lists no memory type is offered no memory tool, so its
  step needs no `memory` block; one there does nothing at run time but raises the package to platform `2027.08`. Each tool turn the
  model takes adds a call, and a step with an `outputSchema` and tools adds one more for the forced answer.
- A passage from a document the run may not read is left out. A retry sends the same passages again.
- A member the block does not have, a `topK` outside 1 to 20 or a blank `query` is refused
  (`agent.knowledge_invalid`) when AgentFlow publishes the workflow, at install; a step with no knowledge only
  warns (`agent.knowledge_no_sources`).
- A package that sets the block needs platform `2027.08`, which the builder writes (`manifest.md`).

### An answer from one document, a collection or everything

When the person chooses where to look, branch on the choice and give each branch its own Agent step, narrowed to that
choice (`agents-and-skills.md`, "Searching only some of the agent's documents"):

```js
const answerFrom = (id, name, sources) =>
  node(id, name, "agent", {
    agentRef: { agentId: "${agent:legal_helper}", narrowing: { documents: { files: false, sources } } },
    promptTemplate: "Question: {{ input.question }}. If no passage answers it, say so.",
    outputSchema: {
      type: "object",
      properties: { answer: { type: "string" }, sources: { type: "array", items: { type: "string" } } },
      required: ["answer", "sources"],
    },
  });

answerFrom("from_one", "Answer from the document", [
  { entityId: "${entity:legal_doc}", anyOf: [[{ field: "id", op: "eq", value: ref("input.document") }]] },
]),
answerFrom("from_collection", "Answer from the collection", [
  { entityId: "${entity:legal_doc}", anyOf: [
    [{ field: "collection", op: "eq", value: ref("input.collection") }],
    [{ field: "also_in", op: "in", value: ref("input.collection") }],
  ] },
]),
answerFrom("from_all", "Answer from every document", [{ entityId: "${entity:legal_doc}" }]),
```

- Ask in the prompt for `sources` as the `record.id` of each passage used (`record` on a recalled passage). Those are
  record ids a later step can write to a `reference_list` field. `from_all` lists the source whole for this reason alone:
  a step with no `narrowing.documents` gets passages without ids.
- Do not fold the branches into one step with a group for each choice. Groups are alternatives: a person who picked both a
  document and a collection would get the whole collection.
- A step that only rewrites the question needs no document: give it `documents: { files: false, sources: [] }`.

### Agent steps that read a conversation

`conversation: { thread, window }` on an Agent step sends the thread's messages to the model ahead of the prompt,
each as a turn of its author's speaker (`user` or `assistant`). The thread's entity declares the conversation
(`entities.md`).

- `thread` names the thread record: `{{ subject.record_id }}` when the run is about the thread, or
  `{{ subject.record.<field> }}` when it is about a record whose single reference field points at the thread (a
  message, say). A field that reaches no entity with a conversation is refused at install
  (`agent.conversation_unavailable`).
- Or `channelThread: "{{ trigger.channel_thread_id }}"` in place of `thread`, for a conversation bound to a channel:
  the step reads the record the trigger's channel thread is linked to in the conversation of the Start's subject
  entity. It is that whole template or nothing, the Start must declare a subject entity, and a For Each body may not
  use it (`agent.conversation_invalid`, which `build` refuses first); a step names one of `thread` and
  `channelThread`. With no link at run time the step fails `AGENT_CONVERSATION_UNRESOLVED`. On a run a message
  started, the subject is that record anyway, so `thread: "{{ subject.record_id }}"` reads the same conversation.
  It needs platform `2028.02`, which the builder writes.
- `window` is 1 to 200, default 30: the newest messages the model is shown, counted after drafts, `exclude`
  authors and messages with neither text nor a file are left out.
- The prompt may be `""`; the newest message is then what the agent answers, so the prompt need not print it. When that message is the agent's own
  reply, the step fails with `AGENT_CONVERSATION_EMPTY` before any model call: give the step a prompt, or start it
  only on a message from the other side.
- A message saved from one of the agent's earlier turns brings back that turn's tool calls, so the agent remembers
  what it looked up.
- Files on a message go with its turn; images go only on `user` turns.

### Files an Agent step sends

`attachments` on an `agent` step lists the files the model gets with the prompt: a picture as a picture, a document as its
text. An assistant that answers what a customer sent, files included:

```js
node("answer", "Answer the customer", "agent", {
  systemPrompt: "You answer customers of the shop. Read the files they send.",
  model: "${param:assistant_model}",
  promptTemplate: "{{ trigger.text or 'The customer sent files and no words.' }}",
  attachments: [{ message: true }],
}),
```

An entry is one of three:

| entry | sends |
|---|---|
| `{ message: true }` | the files of the message that started the run |
| `{ fromExpr: "input.contract" }` | the file, or every file, the path holds: a start form's file field, `subject.record.<file field>`, a variable, an earlier step's output. A path, with no braces |
| `{ nodeId: "docs", documentId: "offer", format: "pdf" }` | a document an earlier step of the same graph made: what a Document step rendered, a Human step's review document, a Signature step's signed one, or one a called workflow made. `format` (`docx` or `pdf`) may be left out |

- **Nothing in the prompt sends a message's files.** `{{ trigger.attachments }}` prints their names and ids; lint warns
  `message_files_printed`. `trigger.attachments` in a `fromExpr` is refused, with a filter after it too: write `{ message: true }`.
- **In a grouped run** (`config.group` on the trigger) `{ message: true }` sends the files of every message, oldest first.
  `{{ trigger.text }}` is the newest message's words alone, so print every message's:
  `{% for event in trigger.events %}{{ event.text or '' }} {% endfor %}`.
  A copy made first, by a Set Variable step that reads `trigger.attachments` or a trigger mapping into an input, holds
  only the newest message's files.
- **A step that reads a conversation needs `{ message: true }` unless the conversation declares `attachments`**
  (`entities.md`), the field that holds a message's files. With it, each message brings its own files. Without it, the
  model gets no file unless the step lists the message, and nothing warns. A file is not sent twice.
- **A step inside a loop, or in a called workflow, has no message.** List a file that was passed in (the loop's item,
  `{ fromExpr: "input.<itemAlias>" }`), or list the message's files on a step outside the loop.
- **A step inside a loop names a step around the loop by path**, never by `nodeId`:
  `{ fromExpr: "parent.nodes.docs.output" }`, which sends every file of that step.
- **A listed file that cannot be read does not fail the step.** The model is told which file is missing and why, and the
  run's page shows it. A file the prompt reads itself fails the step ("A file's text", below), listed or not.
- **An entry may find no file**: an empty field, a step the run did not take, a document its Document step did not render.
  The step answers without it, and the run's page says so. A value that can never be a file, such as a number, fails the
  step (`AGENT_PREPROCESS_FAILED`).
- **A file the prompt prints whole is not sent again.** One it prints through a filter that changes the text is.
- **Pictures** are PNG, JPEG, GIF or WebP. A model that is not sent pictures is told that there was one, and answers the
  words. These include every Claude model used with an Anthropic key or as an Anthropic model of the gateway, every
  Gemini model on a deployment without the gateway, and any model the deployment's catalogue marks as not reading pictures.
  Documents are read by every model.
- **Limits.** The documents on one list share 512 KiB of text, and a call carries 10 pictures of up to 5 MiB each, by
  default. A file that does not fit is not sent, and the model is told.
- `build` checks the shape of each entry, that the message is listed once and never by a path, that a step named by
  `nodeId` or by a `nodes.<id>` path is in the same graph and comes before this one, and that a `nodeId` names a Document,
  Human, Signature or Call step. `lint` checks all of that again, as publish does (`workflow_invalid`), and that a Document
  or Human step makes that `documentId`, in that `format`. Nothing checks the `documentId` of a Signature or Call step: a
  wrong one finds no file. `build` raises `minPlatformVersion` to `2028.03` (`manifest.md`).

### Agent steps that stream

`stream: { label?, text? }` on an `agent` step makes the step publish its progress while it works: its label, an
event for each workflow tool the model calls, carrying that tool's `toolSettings` label (`null` when it has none),
and, unless `text` is `false` (it is on by default for a text answer), its answer as the model writes it. A step
without the member publishes nothing. In a workflow that answers a chat, the chat's stream forwards them to the
website as `reply.*` events: every label of the run's own steps (none from a workflow it calls, a tool's run or a
For Each body), and the words of reply steps only (below), so write each label for the customer ("Checking your
order"). The `<agentflow-chat>` window draws them: a step's label while it works, and a reply step's words as the
model writes them, in one bubble that becomes the stored message when the reply is sent. On any other connection
no one is shown them. A sandbox test reads them with `sandbox message-out --follow` (the release skill's
`sandbox-testing.md`).

Two things change with the member, whether or not anyone reads the events:

- A streamed text step's `output.text` is every turn's text joined by a blank line, so text the model wrote before
  calling a tool comes ahead of the answer. Without streamed text (no `stream`, or `text: false`) it is the last
  turn's text.
- A reply step on a chat that parks on workflow tools first stores the words it has shown as a message of the chat
  log, by the reply's Message step's `author` and `authorDisplay`. The customer reads each part stored at a park as
  a message, and the Message step then sends what is left, if anything, as one more.

```js
node("answer", "Answer the customer", "agent", {
  agentRef: { agentId: "${agent:helper}" },
  promptTemplate: "Answer the customer's question.",
  stream: { label: "Writing a reply" },
}),
message("reply", "Reply", {
  connection: "channel",
  channelThread: "{{ trigger.channel_thread_id }}",
  text: "{{ nodes.answer.output.text }}",
}),
```

- `label` names what the step does, never the step's name.
- `text` asks for the answer word by word, and is `true` for a text answer (no `outputSchema`) unless set `false`. A step
  with an `outputSchema` answers in JSON, so `text: true` there is refused (`agent.stream_text_structured`). It may
  still carry a `label`.
- A step with `sensitiveFieldPaths` takes no `stream` (`agent.stream_redacted`): its sensitive fields are hidden only
  once its answer is saved, after the stream would have shown them.
- The reply step is the one whose words nothing could stop after the customer read them. It would stream text, its
  one outgoing edge has no label and reaches a `message` step, and that step replies on `{{ trigger.channel_thread_id }}` with
  exactly `{{ nodes.<step>.output.text }}` (spaces inside the braces are fine), as `answer` and `reply` above. A
  review, a check or a decision between them, a second edge out of the step, or any other text in the message would
  leave the customer the labels only, which is how an app that reviews its replies would keep the words back.
- `build` refuses the two above, and AgentFlow refuses them and a member `stream` does not have
  (`agent.stream_invalid`) when it publishes the workflow, at install. The member needs no platform month.

### Tools in a workflow a message starts

A workflow a `connected_app` trigger starts on `object_type: "message.received"` answers a customer, who may be
anonymous. The trigger listens through a `connection_ref` parameter of category `messaging`:

```js
export const triggers = {
  text_in: { workflow: "texts", kind: "connected_app", config: {
    connection: "${param:channel}", object_type: "message.received", change_kind: "created",
    filter: {}, input_mappings: [] } },
};
```

The run's `trigger.*` holds the event's fields (`message-events.md`) with no mapping: `{{ trigger.text }}`,
`{{ trigger.channel_thread_id }}`, `trigger.from_value` and `trigger.from_kind`. A `filter` reads them as
`{ "var": "properties.from_kind" }`, and `filter: {}` admits every message.

**Write a `connected_app` filter with `==` and `in` alone.** AgentFlow's designer reads `{ "==": [{ "var": … }, <value>] }`,
`{ "in": [<value>, { "var": … }] }` and an `and` of those. It shows no other condition, and saving the trigger there drops
each one it did not show: a filter of `!!`, `!` or `or` becomes `{}`, and every message starts the workflow. Use `in` only
on a field that holds a list, such as an email's `cc`: on a text the designer saves it back as `==`, and a filter for words
inside the text then admits only a message that is exactly those words. Test anything else in a Decision after Start,
which reads the same values as `trigger.*`.

**A chat message can carry one file.** Where the chat connection takes files, a visitor's message brings a picture, a
PDF, a Word, Excel, text or CSV file, with or without words. With none, `trigger.text` is `""`, not `null`, so test
whether it is true and not whether it is null: `{{ trigger.text or 'nothing' }}` in a prompt (`trigger.text is none`
never matches), and in a trigger's `filter` `{ "==": [{ "var": "properties.text" }, ""] }` for messages
without words (it matches `null` too). For those with words, test `{ "!!": [{ "var": "trigger.text" }] }` in a
Decision. The file is in `trigger.attachments`, and three members of `channel_data` say what came (`message-events.md`, "The website chat channel"):

- `message_type`: `text`, `image` for a picture, a captured screen included, or `file`.
- `captured`: `true` when the picture came as a capture of the visitor's screen.
- `capture`: what came with a capture, else `null`: `page` (a path with no query), `browser`, `window`, `language` and
  `site`, which is `{ release, values }` or `null`.

**The best way to read files is the conversation.** Bind one that declares `attachments` ("A conversation bound to a
channel", below), and an Agent step that reads it gets each message's file with nothing listed. Without one, list the
message: `attachments: [{ message: true }]` ("Files an Agent step sends", above).

To keep the file on a record, bind a File field to it: `bind("photo", ref("trigger.attachments"))`. The record gets its
own copy, and `copy: true` is not needed. An update from a message with no file would clear the field, so put a Decision on
`{ "!!": [{ "var": "trigger.attachments" }] }` before it. In a grouped run these are the newest message's files.

To start a workflow of its own on what came, filter its trigger. This one takes captures alone:

```js
export const triggers = {
  screen_in: { workflow: "screens", kind: "connected_app", config: {
    connection: "${param:channel}", object_type: "message.received", change_kind: "created",
    filter: { "==": [{ "var": "properties.channel_data.captured" }, true] }, input_mappings: [],
    group: { by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" } } } },
};
```

and its Agent step reads the picture and the page:

```js
node("read", "Read the captured screen", "agent", {
  systemPrompt: "You help visitors of the shop's website. Say what the picture shows and what to do next.",
  model: "${param:assistant_model}",
  promptTemplate:
    "The visitor was on {{ trigger.channel_data.capture.page }}. They wrote: {{ trigger.text or 'nothing' }}",
  attachments: [{ message: true }],
}),
```

- The trigger is grouped by the thread because the workflow replies on it (`lint` warns `message_trigger_not_grouped`
  otherwise). A run that starts on several captures gets every picture, and `trigger.channel_data` is the newest one's.
- `{ "==": [{ "var": "properties.channel_data.message_type" }, "image"] }` admits every picture. A filter on `file`
  leaves pictures out.
- Everything in `capture` comes from the visitor's browser and proves nothing: use it to help, never to decide what the
  visitor may see or do.
- **`captured` does not mean "a problem".** People capture the screen to ask where a button is, too. Let an Agent step read
  the words and the picture and say which it is, before a workflow opens a ticket.
- **A capture can come as an ordinary picture**, with `captured: false` and `capture: null`: when captures were turned off
  while the visitor was making it, or when they attached a screenshot of their own. A workflow that must see every picture
  filters on `message_type`, not on `captured`.
- A workflow with no filter starts on the same message too, so filter both when only one should answer.
- The connection takes files only once an admin turns that on, and captures by a second setting; neither is the
  package's to set (the release skill's `admin-message.md`). `sandbox.json` sets both for a sandbox, and `agentflow-app
  sandbox message-in --file` sends one (`sandbox-testing.md`, "A visitor's file").
- A package that reads `captured` or `capture` needs platform `2028.03`, which the builder writes; `message_type` needs
  no month of its own.

**The channel thread is `channel_thread_id`.** The platform's thread a message came on is the event's
`channel_thread_id`, which a reply names as `channelThread: "{{ trigger.channel_thread_id }}"`, and so are
`workflow.sender.channel_thread_id` and a Message step's `nodes.<id>.output.channel_thread_id`. Its old name,
`thread_id`, is still written beside it for one release, but `build` and AgentFlow's lint refuse it
(`channel_thread_renamed`), as they refuse a Message step's `thread`, so an app never confuses the platform's thread
with a conversation record of its own. The new names need platform `2028.02`, which the builder writes. To move an
app built before them, rename `thread` to `channelThread` on each Message step, `thread_id` to `channel_thread_id` in
every `trigger.`, `workflow.sender.` and Message step output read and in a `message.*` trigger's `filter` and
`input_mappings` (`properties.channel_thread_id`), rebuild, and install the upgrade on a deployment whose build has
the rename. `2028.02` alone does not say so: an agent's document scope shares the month, so a build with only that
reports `2028.02` too, takes the package, and its Message step names no thread there.

**A run gets the whole conversation through its subject.** Each message starts a run, and `trigger.text` is that
message; the channel thread itself is never read by a step. To give an assistant the earlier messages, bind an
entity's conversation to the connection (`entities.md`, "A conversation bound to a channel"): AgentFlow writes each
message into the customer's thread record before the run starts, and a workflow whose Start takes one record of that
entity runs with the record as its subject. Its Agent step reads the conversation with
`conversation: { thread: "{{ subject.record_id }}" }` and its Message step replies with
`conversation: "{{ subject.record_id }}"` ("A conversation bound to a channel", below). Without a binding an assistant
answers each message as if it were the first, and its prompt should say so, so that it asks again for what it needs
rather than refer to an earlier message it cannot see.

**An Agent step that offers the package's own workflows as tools names no agent.** A step that uses an agent
(`agentRef`) takes its tools from the agent, and a package's agent carries none: the organization gives it its
workflow tools after installing, as it gives it knowledge. So a step that offers the package's workflows carries
its own `systemPrompt`, `model` and `workflowTools`, and no `agentRef`:

```js
node("answer", "Answer the customer", "agent", {
  systemPrompt: "You answer customers of the shop. Use the tools to look up and cancel orders.",
  model: "${param:assistant_model}",
  promptTemplate: "{{ trigger.text }}",
  workflowTools: [
    { workflowKey: "${workflow:order_status}", alias: "order_status" },
    { workflowKey: "${workflow:cancel_order}", alias: "cancel_order" },
  ],
  toolSettings: {
    order_status: { label: "Checking your order", requires: "none" },
    cancel_order: { label: "Cancelling your order", requires: "verified_sender" },
  },
}),
```

- `workflowKey` is `${workflow:<key>}`, a workflow of the package shipped with `tool_enabled: true` ("Shipping a
  workflow as a tool"). `build` writes it as the key the workflow installs as and refuses any other value: the
  installed key written out is refused by `lint` (`installed_key_literal`).
- `model` is a required `${param:…}` of type `text`, with the same `<provider>/<model>` value an agent's `model`
  takes (`agents-and-skills.md`).
- `build` refuses a tool that lacks `tool_enabled: true`, and a step that offers its own workflow: the install
  refuses both. A tool that a deployment before `2027.09` would install after the workflow that offers it raises
  `minPlatformVersion` to `2027.09`: such a deployment installs workflows in `ORDER`, each moved after the workflows
  its Call steps call. To keep an earlier month, list the tool before the workflow that offers it, with every workflow
  after the workflows its Call steps call.
- Such a step takes no `memory` block (`agent.memory_needs_agent`), and no knowledge: a package cannot carry the
  organization's documents, so a `knowledge` block on it recalls nothing (publish warns `agent.knowledge_no_sources`).
- A step that uses the package's agent offers the workflows the organization gives the agent after installing, and
  `build` refuses `workflowTools` beside `agentRef`, as publish does (`agent.step_mixed_source`). Answering from
  documents and acting through the package's workflows in one step therefore takes the agent, with the admin
  binding the workflows to it after installing: say so in the admin message. Its `toolSettings` name those tools by
  the name the model will call them by; publish only warns (`agent.tool_settings_unknown`) until the agent offers them.

Each workflow tool says who may use it in the step's `toolSettings` (the `agent` row of `steps.md`), keyed by the
name the model calls it by: the binding's `alias`, else the key the workflow installs as. Give every binding an
`alias`, so the key is one you wrote.

- `requires: "verified_sender"`: only a customer the channel verified. The call of an anonymous one is answered
  `not_available` before anything starts. On a chat whose connection offers `email_code` or `agentflow`, the
  `<agentflow-chat>` window then asks the visitor to verify with its own form, never through the model, and sends
  their last message again once they have, so the new run carries the verified sender.
- `requires: "private_sender"`: a verified customer who asks where nobody else reads the answer: a private message in a
  chat app, or website chat. Such a tool never runs for a sender on Messenger, which verifies nobody (nor does a
  `verified_sender` tool), nor on email, SMS or a webhook relay. For a customer whose phone a relay vouches for, use
  `verified_sender`. Use `private_sender` for a tool that looks up somebody's own data ("A question about the person who
  asks", below). It needs platform `2028.03`, which the builder writes, as does a read of `workflow.sender.place`; a
  deployment that has that month without the feature refuses the package.
- `requires: "none"`: anyone.
- No entry, or one without `requires`, runs only for a verified customer too, but `lint` refuses it
  (`chat_tool_unbound`), and `pnpm build` refuses it first (`checkToolSettings`), so every tool states whether it is
  public. Every `message.received` trigger counts, whichever messaging connection the admin binds, an email one
  included.
- **An email intake's tools.** An email sender is never verified (`from.verified` is `null`: a passing DMARC check
  proves a domain, not a mailbox), so on a workflow an email starts a `verified_sender` tool is always
  `not_available`. Mark `requires: "none"` the tools anyone may use, such as one that answers from public information,
  and keep a tool that acts on someone's account behind `verified_sender`: on email the agent cannot offer it, and
  says so.

**Who may call a tool, and as whom.** The caller is the run the step is in, so the service principal the triggered
workflow runs as, never the customer. A call starts only when that principal may start the tool's workflow, as an
outside caller must ("Shipping a workflow as a tool"): through the group its `restricted("<group parameter>")` start
grant names, or a role holding `workflow.start.any`. Otherwise the call is answered `not_allowed` and nothing starts,
so a tool with `NOBODY` is never callable without that role. Give each tool `restricted("<automation group>")` and
`INITIATOR`: it then runs as that service principal, with its grants, once the admin puts it in the group, which
the admin message already asks. A tool that runs as a service principal of its own is refused by `lint` once any
group may start it (`run_as_not_initiator`).

**Who the customer is.** The run a message started, and every run it calls or starts as a tool, carries the customer
as `workflow.sender`, which no model or caller can set: `channel`, `channel_thread_id`, `place` (`direct` where
nobody else reads the answer, `channel` where others can, `null` where AgentFlow cannot tell), and `verified`, which is
`null` for a sender nobody proved. Otherwise `verified` holds `method` and what that method proved, among `sub`, `email`, `name`,
`phone` and `user_id` (`message-events.md`, "Identities"); a member the method leaves out reads as `null`, and
`build` refuses any other path, as publish does. `name` is proven only by a `site` token the organization's own site
signed: a chat visitor who signs in with AgentFlow (`agentflow`) carries `sub`, the verified `email` and `user_id`
when they belong to the organization, never the display name they chose. An `email_code` or `agentflow` address is
lowercased with its domain in punycode. A sender
on SMS whom the channel verified is `{ method: "channel", phone }`, so look the customer up by
`{{ workflow.sender.verified.phone }}`, and by `{{ workflow.sender.verified.email }}` where the method proves an
address. The number is compared character by character, and from a company's own relay it arrives as the relay wrote it:
tell the administrator that `from.verified.phone` must be `+`, the country code and digits, with no spaces. A sandbox refuses
any other form, so a test there does not show the mistake. `workflow.sender` holds no unproved identity. The number an anonymous sender wrote from is only `trigger.from_value`
on the run the trigger started, so a tool anyone may use knows of its caller only what the model passes it: never let
such a tool act on a customer's records.

- A tool marked `verified_sender` should still check *which* customer: read `workflow.sender.verified` in the workflow
  it runs, such as `where email = {{workflow.sender.verified.email}}`, and take no identity input the model could
  fill. `lint` warns when that workflow never reads `workflow.sender` (`chat_tool_sender_unread`).
- `verified_sender` admits a sender any method proved, and not every method proves an address: a `site` token may
  carry no `email`, and an SMS sender is proved by phone. A search filter on a template that renders empty matches
  the records whose field holds empty text, so check the address first. A Decision reads `workflow.sender`, as in
  `when("e_has_email", { "!!": [{ "var": "workflow.sender.verified.email" }] })`, with `otherwise` going to an End
  that returns nothing.
- A filter `eq` compares text exactly, case included (`contains`, `starts_with` and `ends_with` ignore case), and a
  `site` token's or a `channel` sender's `email` arrives as written, where `email_code` and `agentflow` lowercase it. So store
  addresses lowercased (a step writes `{{ <the typed value> | lower }}`) and filter on
  `{{ workflow.sender.verified.email | lower }}`.
- A sandbox's `message-in` vouches for a sender's address with `--verified-email` and for a number with
  `--verified-phone`, so both cases are testable there (`sandbox-testing.md` of the `agentflow-app-release` skill,
  "Testing inbound messages"). Its `--to` names the business address the customer wrote to: without it a thread has
  no business end, so it never follows a connection that serves the address and `continues_channel_thread_id` stays
  `null`.

**When a conversation ends.** A `connected_app` trigger on `message.thread_closed` starts a run when a channel thread
closes, to resolve a ticket, stop a clock or send a survey, rather than learning it from a reply that fails
`MESSAGE_THREAD_CLOSED`. `trigger.reason` says why: `idle` (the customer wrote nothing for the deployment's idle
horizon, 30 days by default), `expired` (a website chat 24 hours after its last message, or 7 days after it opened) or `closed_by_visitor` (the
visitor pressed End chat), and `trigger.closed_at` says when. `trigger.channel_thread_id` names the thread, and
`trigger.from_value` and `trigger.to_value` its customer and business address. The package names platform `2028.02`,
which the builder raises.

- A close is told within minutes of it (End chat at once), never for a thread that received no message (most website chats where nobody
  wrote) and never for a connection an admin removed.
- Do not reply from such a run: the thread is closed, so a Message step on it fails `MESSAGE_THREAD_CLOSED`. Write to
  the customer on a new thread (`to`) if you must. On a conversation bound to a channel that new thread gets its own
  thread record; `channel` is a literal (`email`, `sms`, `whatsapp`, `messenger`, …), never a template, so write one step per
  channel behind a Decision; a set with two connections that can open the thread fails `MESSAGE_CHANNEL_AMBIGUOUS`;
  and a website chat's visitor has no address to write to.
- To test such a workflow in a sandbox, end a website chat (the release skill's `sandbox-testing.md`, "Testing website
  chat"); a messaging or email thread closes only after the idle horizon.
- A close is not ordered against the messages. When the customer writes again, the new thread's `message.received`,
  whose `continues_channel_thread_id` names the closed thread, can arrive first. An app that joins the two threads to
  one ticket compares `trigger.closed_at` with the ticket's newest message before acting, so a stale close does not end
  a conversation that has resumed.
- A module reads a website chat's `closed_reason` from `GET /app/chat-threads/{thread_id}`; `open`, not
  `closed_reason`, says whether the visitor can still write.

**Putting the chat on a website.** A `chat` connection is website chat. Its page in AgentFlow (**Admin →
Integrations**, the connection) shows its public key and the snippet the website's developer pastes into each page:

```html
<script src="https://<your AgentFlow>/embed/chat.js" async></script>
<agentflow-chat connection="pub_…"></agentflow-chat>
```

- `connection` is the public key, and the only attribute the element needs. `lang` picks the window's language, `en` or `vi`
  (a tag such as `vi-VN` works too). Without it, or with a language the connection does not offer, the window takes the
  first of the browser's languages that the connection offers, or else the connection's first. Write it in the markup:
  a change made once the chat has loaded may not be picked up.
  `api-base` is the address of AgentFlow's API, needed only when the API is served from another origin than the
  script.
- The website's origin must be one of the connection's `origins` (at least one, at most 20). A page served from
  any other origin is refused (`CHAT_ORIGIN_REFUSED`).
- **In a frame on another site**, list the origin of the page that holds the element, not that of the site around it. A
  frame with a `sandbox` attribute needs `allow-scripts`, `allow-same-origin` and `allow-forms` in it, and
  `allow-popups` where visitors confirm with an AgentFlow sign-in. Without `allow-same-origin` the browser sends the
  origin `null`, which is refused; without `allow-forms` the Send button and the forms that confirm a visitor do nothing. Where the browser blocks a framed site's storage, the chat works but is
  forgotten when the page is left.
- To tell AgentFlow who a signed-in visitor is (the `site` method), the website's server signs a token and sets
  it as `identity-token`: a JWT, HS256, keyed with the connection's identity secret
  as text, exactly as AgentFlow shows it (its UTF-8 bytes; do not decode it),
  with `sub` (required, not blank), `exp` (at most ten minutes ahead) and, optionally, `email` and `name`. `sub`,
  `email` and `name` are each at most 256 bytes, with no character of Unicode's control, format, line-separator or
  paragraph-separator categories, except the zero-width joiner and non-joiner (U+200D, U+200C) and the tag
  characters (U+E0020 to U+E007F) that flag emoji use. The connection's `verify_methods` must list `site`.
  AgentFlow shows the identity secret once: when the connection is made with `site`, or when its secret is rotated
  (a connection made without `site` gets its first secret that way).
- The element uses the token when the visitor first writes, not when the page loads, and again mid-chat: a chat
  opened without it is given the token through `POST session/identity` before the visitor's next message (at once
  if messages are waiting for the visitor to confirm), not as soon as the attribute is set. It reads
  the attribute each time, so the website keeps it fresh (a new token before the old one expires; about 5 minutes
  ahead is enough) and sets it before the launcher can be used: opening the panel with no token on the page ends a
  chat the site verified. A token AgentFlow refuses (it does not verify, has expired or breaks a limit, 401
  `CHAT_IDENTITY_INVALID`) opens the chat unverified with a `console.warn`, and that token is not sent again. The
  element sends no token to a connection whose `verify_methods` lacks `site`.
- The window keeps the visitor's session in the site's `localStorage` (the entries `agentflow-chat:<public key>` and
  `agentflow-chat:<public key>:marks`), shared by the site's pages on one origin, or in `sessionStorage` when the
  element has `storage="session"`, so the window forgets the chat when the tab closes. The element reads the
  `storage` attribute once, when it is first connected, so write it in the markup (or call
  `setAttribute('storage', 'session')` before the element is added; there is no `storage` property); changing it later
  does nothing. Closing a tab sends nothing: the thread stays open in AgentFlow until it expires, and then, if it
  received a message, `message.thread_closed` comes with reason `expired`. `endChat()` closes it at once, with reason
  `closed_by_visitor`. A thread keeps the first identity it was given (a
  second is refused, `CHAT_IDENTITY_ALREADY_SET`, and the element then ends that chat and starts a new one). A chat
  the site verified ends when the page's token is removed or names another user, so a shared computer does not hand
  one user's chat to the next. At sign-out the site calls the element's `endChat()`, which ends the chat and clears
  the window, log and unsent messages included; that also covers a chat the visitor verified by an email code or an
  AgentFlow sign-in, which a token change does not end.
- An admin may turn on `verify_before_first_message` on the connection (or `sandbox.json` may, `sandbox-json.md`):
  AgentFlow then refuses any message from a visitor not yet verified (`409 CHAT_VERIFICATION_REQUIRED`), so every
  `message.received` on that connection carries `from.verified`, and a workflow needs no step that asks an anonymous
  visitor to confirm first. The window holds the visitor's message, asks them to confirm, and sends it once they
  have; with `site` as the only method, a visitor the site has not signed in sees "Sign in on this website to chat."
  The setting is the connection's, not the package's: nothing in `config/` sets or requires it, and `lint` cannot see
  it. An app that must never act on an unverified visitor asks for it in the parameter's `help` and the admin message
  (the release skill's `admin-message.md`), and filters its `message.received` trigger on the sender, which also holds
  if the connection is changed later: `filter: { "==": [{ "var": "properties.from.verified.method" }, "site"] }` admits
  only visitors the site signed in (`from.verified` is null for a sender nobody proved, `message-events.md`). To admit
  every method, test `{ "!!": [{ "var": "workflow.sender.verified" }] }` in a Decision: as a filter, `!!` is dropped when
  someone saves the trigger in AgentFlow's designer ("Write a `connected_app` filter", above). A message the filter
  turns away starts nothing, and nothing starts it again once the visitor confirms.
- When the run answering a chat fails and nothing was sent after the visitor's message it answers, AgentFlow writes "We
  couldn't answer your message. Please try again." into the chat, in the window's language. A run that
  completes or is cancelled gets none, so a workflow that ends without replying says nothing. Only the thread's
  answering run writes it, never a Call child, and only on a website chat: SMS, Messenger, relay and email threads
  get nothing. A start that is skipped (`conversation_write_failed`, `already_answered`, a held message never linked)
  runs nothing, so it writes nothing either. A run-outcome trigger
  that sends its own apology on a website chat's thread shows after that notice: keep such an apology for the other
  channels, where AgentFlow writes nothing.
- **The page can offer a capture itself**, where the connection takes captures. `chat.captureScreen()`, called in the click
  of the site's own button, starts one; `chat.canCapture`, with the event `agentflow-chat:capture-ready`, says when to show
  that button (no event says that it can no longer capture, and a click then does no harm: it opens the chat, or does nothing
  where an admin has turned files or captures off); and `chat.setPageContext({ release: "…", order: "…" })` adds up to 20 texts and the site's release, 3 KB in
  all, which arrive in `trigger.channel_data.capture.site`. They stay until the next call, `chat.endChat()` included, so
  the page calls it again when the user or the view changes. The page must be on https, a frame needs
  `allow="display-capture"`, and a phone cannot capture: `captureScreen()` opens the chat there. The README of
  `@reflexify/agentflow-elements` ("Website chat") has an example to paste.
- The window's logo, colour and greeting are the connection's, set by an admin on the chat connection's form in
  AgentFlow: a logo is uploaded there (PNG, JPEG, GIF or WebP, at most 256 KiB) or given as an `https` URL. A
  package does not set them.
- The page's Content-Security-Policy lets AgentFlow's origin in `script-src`, the API's origin in `connect-src`,
  and in `img-src` the API's origin for an uploaded logo or the logo URL's host. It needs no `style-src` entry: the
  window draws with a constructed stylesheet, and only a browser without them (Safari before 16.4) falls back to
  a `<style>` element, which a `style-src` without `'unsafe-inline'` refuses, so the window draws unstyled there.
- **A visitor who goes quiet is not an event.** A visitor's End chat closes the thread, and a thread takes no more
  messages 24 hours after its latest one or 7 days after it opened; both emit `message.thread_closed` (reason
  `closed_by_visitor` or `expired`, platform `2028.02`; "When a conversation ends" above), but nothing marks a
  visitor who stops writing sooner. On a chat connection each `message.received` carries
  `channel_data.given_email` (the address the visitor typed, which nobody checked, or `null`) and `origin`, and
  `from.verified` when a verification proved who they are (`message-events.md`). To follow up with a visitor who
  went quiet, save the time of each message on a record and act from a schedule trigger. The app's own code (a
  module through `host.api`, or its server on the app's token) can read the thread as it is now with
  `GET /app/chat-threads/{thread_id}` (`get_chat_thread`): `open`, `given_email`, `verified` and `last_seen_at`,
  a time that stops moving once the visitor left. It is told only on a chat connection that a trigger of the app
  listens to for `message.received`, and a package whose code calls it names `minPlatformVersion` `2027.12`.
  Write to `verified.email`, never to `given_email`, when the email must reach the person who chatted.

### Who can read a sent message afterwards

On every channel the text of a Message step stays readable to:

- whoever has it outside AgentFlow: everybody it was sent to (each `cc` of an email, everybody in a chat app's channel), the
  channel's provider and, on a webhook connection, the relay. When an Agent step wrote it, or reads the conversation, the
  model's provider has it too;
- whoever may open the run: anybody with `instance.admin` or `instance.read.any`, and the person who started it (nobody, for a run
  that a message started). In an installed app's run they are shown a value only when they may read the record it came from;
- everybody who reads the entity, when the conversation is bound to the channel: the message is a record there ("A conversation bound
  to a channel").

A workflow of the organization that starts on `message.sent` of the same connection does not get the text. It gets who the message
went to, when, which run and step sent it and, for an email, the subject. AgentFlow's webhooks to other systems have no event for
messages.

### A question with choices

A Message step may offer up to five short answers under its text:

```js
message("ask", "Ask for the office", {
  connection: "channels",
  channelThread: "{{ trigger.channel_thread_id }}",
  text: "Which office should we book?",
  choices: [{ key: "office_north", label: "North office" }, { key: "office_south", label: "South office" }],
}),
```

**Choices do not pause the run.** The step sends the question and the run goes on to its end. The answer is the
person's next message, so it starts the next run on the thread, from the same `message.received` trigger. In a Slack
channel typed words do so only when they mention the app ("A channel of a chat app", below). Keep what the next run
needs on a record.

**`trigger.choice` is there only when somebody pressed a button.** It is then `{ key, label, message_id }`, with the
label in `trigger.text` too. It is empty when the person typed an answer, and on every channel that shows the choices
as a list below the text:

| shown as | where |
|---|---|
| buttons | website chat, Messenger, a chat app such as Slack |
| a list | email, a webhook relay, Messenger when a label is over 20 characters or the step also sends a file; a Slack channel shared with another company, where nobody can answer ("A channel of a chat app", below), or one AgentFlow cannot read |

The list is one `- label` line for each choice, without numbers. A reply by email often quotes the message it answers, the
list included, and `trigger.text` then holds the quote too: tell the step that reads the words to read only what stands above it.

So branch on the key, and send every message that arrives without one to a step that reads its words:

```js
decision("which", "Which office?", [
  when("e_north", { "==": [{ var: "trigger.choice.key" }, "office_north"] }),
  when("e_south", { "==": [{ var: "trigger.choice.key" }, "office_south"] }),
  otherwise("e_words"),          // no button was pressed: read trigger.text
]),
```

`otherwise` takes words that answer the question, and also a message that answers nothing, such as the first one of a
conversation. An Agent step on that edge can tell them apart and say which office was meant.

- **`key`** is used as written: `{{ … }}` in it is not filled in. Without one the key is the whole label, before any
  cut, so give a key to a choice whose label holds a value or may be reworded. No two choices of a step share one.
  Different keys for different questions tell their answers apart; `trigger.choice.message_id` is also the
  `output.outbound_id` of the step that asked.
- **`label`** is a template, on one line. The build refuses one written out over 40 characters; one that a value makes
  longer is cut at 40. When the values leave a label blank, or give two choices one key, the step fails
  `MESSAGE_CHOICES_INVALID`.
- **The step needs a `text`**, the question, and takes no `draft` beside `choices` (`message.choices_invalid`).
- **A question takes one answer.** The first press counts, and words typed after the question close it too.
- **Ask one question at a time.** An answer to one, pressed or typed, closes every other question the thread shows, and
  a later press on one of those gives no `trigger.choice`. Send the next question from the run that the answer starts.
- **In a grouped run** `trigger.choice` is the newest message's. An earlier one's is in its entry of `trigger.events`. So a
  branch on the key alone drops what was typed just before the press: test `{ "<=": [{ var: "trigger.batch_size" }, 1] }`
  as well, and send a larger batch to the step that reads every message.
- **After a press `trigger.text` is the label alone**, not what the person had asked. When the next run needs that, such as
  a request to call somebody back, write it on a record in the run that sends the choices.
- **The next run's agent knows what was offered.** On a conversation bound to a channel (below) the question's record
  holds the list on every channel, so an Agent step that reads the conversation understands "the second one".
- **An answer with choices is not streamed.** An Agent step whose words go out in such a message shows the visitor its
  label alone, and the message appears whole ("Agent steps that stream", above).
- `choices` needs platform `2028.03`, which the builder writes. A deployment that has that month without the feature
  sends the text and no choices (`manifest.md`).

### A channel of a chat app

A `messaging` parameter may be bound to a chat app people work in, such as Slack (`message-events.md`, "Chat apps").
Five things differ there:

- **`to` is a channel's id, never a person's.** Take it as a `text` parameter, whose `help` says where to find the id,
  read it with `readParameters("alerts_channel")` and send with `to: "{{ vars.alerts_channel }}", channel: "slack"`.
  Each send opens a new thread in the channel.
- **In a channel only a message that mentions the app starts a run**, inside a thread too, the app's own included. A
  press on a button needs no mention, and neither does a private conversation with the app. Under a question with
  `choices` that `to` posts in a Slack channel, AgentFlow adds a line of its own: "To answer in words, mention @AgentFlow
  in this thread." (in Vietnamese on a Vietnamese connection). A post without `choices` gets no such line, so when it
  asks something, ask for the mention in its `text`.
  **A channel shared with another company starts no run at all**, with a mention or without: AgentFlow answers a mention
  there with a line that says so. A question posted there is drawn as a list, without the line above, and no answer to it
  ever arrives, so do not post one there; say so in the `help` of the channel's parameter.
- **A person is verified by a link they make themselves**, between their account in the chat app and their AgentFlow
  account ("A question about the person who asks", below). Until then `workflow.sender.verified` is `null`.
- **A mention added by editing a message gets no answer.** The person writes a new message that mentions the app.
- **Several people write in one conversation.** An Agent step that reads it (`conversation`) gets each message with its
  writer's name. Do not print `{{ trigger.text }}` in its prompt: the conversation already holds the words, and the copy
  has no name beside it. Leave the prompt to instructions, or `""`. The files come with the conversation only where it
  declares `attachments`; elsewhere the step still lists `{ message: true }` ("Files an Agent step sends", above).

A deployment may not offer the platform, so do not give a chat app a `connection_ref` of its own in a package that must
install everywhere. `"required": false` does not help: a workflow that names a parameter with no value blocks the install
(`APP_REFERENCE_UNRESOLVED`). Instead:

- **A workflow that answers messages** takes a `messaging` parameter that the admin can bind to any channel.
- **A workflow that posts to a chat app's channel** (`to` a channel's id, with `channel: "slack"`) goes in a package of
  its own. Bound to email or Messenger alone, every run of it fails with `MESSAGE_ADDRESS_UNROUTABLE`, and with
  `STEP_FAILED` on website chat; a webhook relay takes the message and decides where it goes. Its `text` parameter for the channel's id
  blocks the install too when it has no value and no default.

### A question about the person who asks

"How many days of leave do I have left?" may be answered only to the person who asked. Put the lookup in a workflow of
the package, offer it as a tool, and let the step say that it answers in private alone:

```js
toolSettings: { my_leave: { label: "Looking up your leave", requires: "private_sender" } },
```

The tool's workflow finds the person by the run's sender, and takes no name, number or email the model could fill:

```js
search("mine", "The profile of whoever asked", EMPLOYEE,
  [flt("user", "eq", ref("workflow.sender.verified.user_id"))], { limit: 1 }),
```

Check first that there is a `user_id`, with a Decision on `{ "!!": [{ "var": "workflow.sender.verified.user_id" }] }`,
and let the workflow answer why: with no value the filter finds nobody, which looks the same as a person who has no
profile. (The profiles that have no user are found with `flt("user", "is_empty", lit(null))`.)

- **Who is verified in a chat app.** A full member of the workspace who linked their account to their AgentFlow account:
  `verified` is `{ method: "agentflow", user_id }`, with no email or phone. It is so in private, and in a channel's
  thread where they were the first to write to AgentFlow, until somebody else writes to it there or presses one of its
  choices. It is never so in a thread under a message AgentFlow posted, nor when they first write to it, or take it up
  again after it went quiet, in a thread that is too old or began before the workspace was connected. A guest is never
  verified.
- **What the others are told.** The call is `not_available`, and its message tells the model what to say: ask in a
  private message, link the account, or ask again. AgentFlow also sends a button for linking in private, at most once an
  hour. Do not write these words into the prompt; ask it to pass on what a tool says.
- **How long a link lasts.** 30 days, and the person can renew it. It ends earlier when they remove it (their notification
  preferences, "Chat accounts"), when an administrator does (the connection's page, "Linked people"), when the workspace is disconnected, or when the person
  is deactivated in AgentFlow. **Closing the account at the identity provider alone does not end it.** Tell the administrator to
  deactivate somebody who leaves in AgentFlow too, or to turn off their account in the chat app.
- **A lookup of personal data must be a workflow tool.** `toolSettings` is about workflow tools alone. The agent's
  built-in tools and those of an MCP server run whoever asks, and with the access of the run.
- **Ask for a verified person at the tool, not in the trigger's filter.** A message the filter leaves out starts
  nothing, so somebody who has not linked their account reads that AgentFlow is not set up to answer, and gets no button.
- **`verified_sender` in a channel answers in front of everybody there.** Setup warns the admin of each such tool
  (`answers_in_channels`), but not of one the organization gave an agent of the package that a step uses: the note at
  the trigger in AgentFlow's designer lists those too. Use it for what the whole channel may read.
- **Group the trigger by the thread** (`{{ event.properties.channel_thread_id }}`). A run answers one verified person,
  and their messages are not batched with anybody else's. In a lane grouped by the channel their question is therefore
  answered apart from the others', one after the other.
- **What such a run reads.** In the conversation AgentFlow writes (`channel`), an Agent step reads the person's own part:
  what stands before the first message somebody else wrote to AgentFlow. A conversation your app writes itself is read
  whole, and so are messages that a step or a tool searches as records. Once others are in the thread, the tools of a
  step that read such a conversation whole refuse.
- **An answer the app saves itself** can be skipped as `superseded` when somebody else writes in the thread meanwhile,
  though the run never read that message ("Saving from an agent's answer", below).
- **Who can see it afterwards.** The record's agent activity shows what was looked up to that person alone. Only somebody with
  `instance.admin` (the built-in `admin` role has it) or `instance.read.any` opens a run that a message started, and in an
  installed app's run they are shown a value only when they may read the record it came from. So the grants on the entity decide
  who reads it: keep them few, and mind who is in the group of the workflow's service principal. The chat app keeps the
  answer as an ordinary message, and the model's provider is sent it.
- **Not in a conversation that is bound to a channel** (below). There the answer is a record too, and everybody who reads the
  conversation reads it.
- **Test it as yourself.** A test run from somebody else's message is not verified. In a sandbox, `sandbox message-in
  --linked-user` writes as a linked person (`sandbox-testing.md` of the `agentflow-app-release` skill, "A chat app's
  channel").

### A conversation bound to a channel

When an entity's conversation names a `channel` (`entities.md`), every message a customer sends on its connections
is a record of the customer's thread record, written before any run starts, and every reply the app's Message step
sends there is a record too. A workflow answers it like this:

```js
start({ subject: "${entity:conversation}" }),
node("answer", "Answer", "agent", {
  systemPrompt: "You answer the organization's customers. …",
  model: "${param:assistant_model}",
  conversation: { thread: "{{ subject.record_id }}", window: 30 },
  stream: { label: "Writing a reply" },
}),
message("reply", "Reply", {
  connection: "channels",
  conversation: "{{ subject.record_id }}",
  text: "{{ nodes.answer.output.text }}",
}),
```

with its trigger grouped by the channel thread:

```js
inbound: { workflow: "answer", kind: "connected_app", config: {
  connection: "${param:channels}", object_type: "message.received", change_kind: "created", filter: {},
  input_mappings: [], group: { by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" } } } },
```

`examples/chat-assistant` in the SDK is this app whole.

- **The run's subject is the thread record.** A `message.*` event (`message.received`, `message.sent`,
  `message.failed`, `message.thread_closed`, …) that starts a workflow whose Start takes one record of the bound
  entity gives the run the record the event's channel thread is linked to. `trigger.*` stays the event. An event
  with no linked record (a thread the binding never wrote, an Email step's outcome, a connection the entity is not
  bound to) starts nothing, recorded as `conversation_not_linked` in the trigger's fire history; a workflow that
  must hear such events declares no subject entity. A `message.received` workflow on a bound subject must listen
  only on connections the entity is bound to (setup's `conversation_not_bound`).
- **A visitor's file is on its message's record** when the conversation declares `attachments` (`entities.md`), and an
  Agent step that reads the conversation then gets it with nothing listed. Without the field the record holds the words
  alone, so list `attachments: [{ message: true }]` on the step. The record does not say that a picture was a capture,
  or its page: the run reads `trigger.channel_data` for that ("Tools in a workflow a message starts", above), and in a
  grouped run `trigger.channel_data` is the newest message's.
- **A start waits for its conversation.** A run never reads a conversation with a gap: a start whose message, or an
  earlier one, is still being written waits for it (`waiting_for_conversation`), and after the deployment's gap wait
  (120 s by default) reads without an earlier message that never arrived, which the needs-attention entry names. A
  start whose own message could not be written is skipped as `conversation_write_failed`.
- **Group the trigger by the thread.** A batch's run reads one thread's record, so a grouped `connected_app` trigger
  on a bound subject groups by `{{ event.properties.channel_thread_id }}` or not at all (`lint`'s
  `group_not_by_thread`, refused at install). Grouping is what makes a burst wait for the run already answering, and
  `lint` warns `message_trigger_not_grouped` when a `message.received` trigger whose workflow replies on the trigger's
  thread is not grouped.
- **The Message step's `conversation`** replies on the record's channel thread and writes the reply into it, in the
  transaction that sends it. The run must be able to read the record, its entity must be the app's own
  (`message.conversation_not_own` at publish, `MESSAGE_CONVERSATION_NOT_OWN` at run time) and bound to the
  connection the thread is on (`MESSAGE_CONVERSATION_NOT_LIVE`). A reply on `channelThread` writes into the app's
  conversation too when the thread is linked to one; a `to` send opens the thread's record with the opener in it.
- **A reply records what its agent read.** When `text` reads `nodes.<agent>.output.*` of exactly one Agent step, or
  `answers: "<agent step id>"` names it (for text that reaches the step through another step), the reply carries
  that agent's turn, so the next run replays the agent's lookups, and the point it had read up to. Publish warns
  `message.reply_without_agent` for an `author: agent` reply that names no agent: it covers nothing. `author: person`
  covers what had arrived when it was sent; `author: system` covers nothing.
- **Where each reply sits.** An Agent step reads the records in this order: an agent's reply right after the last
  message its agent read, every other reply at its send position, and the customer's messages that no reply covers
  last, in their own order. A message is covered when a reply's agent read it (or a person replied after it arrived).
  So a message that arrived while the agent wrote reads after the answer, and the window keeps it however late it was
  written. This applies to thread records that hold platform-written messages; a thread record the app writes alone
  keeps the plain `order`.
- **A start with nothing new to answer does not happen.** When every message of a start (one event, or a grouped
  batch as a whole) is covered by a reply already sent, the start is skipped as `already_answered`, and no run starts.
  This applies only to a workflow whose Start takes the bound entity, that `message.received` starts, and that holds
  an Agent step reading the conversation or a Message step on it. A triage or deadline workflow on the same subject
  starts for every message.
- **Drafts for review.** A drafting workflow saves the agent's answer as a draft record (key `draft:<thread record>`,
  with the conversation check). A Send action then claims it and sends it with
  `message(…, { conversation: "{{ subject.record_id }}", draft: "{{ nodes.claim.output.record.id }}", author: "person" })`:
  the send turns the draft into the reply instead of writing a second record, keeping its turn and what the drafting
  agent read, and `text` defaults to the draft's body. A record that is not a draft of that conversation fails
  `MESSAGE_DRAFT_INVALID`, and `draft` needs `conversation` (`message.draft_without_conversation`).
- **Delivery.** A reply's `delivery` is `queued` (relays) or `sent` (chat), then `sent` or `failed` as the channel
  reports. A failed reply is left out of what an agent reads and covers nothing, so the next start answers again.
- **Interrupted answers.** A streamed answer the chat visitor read but whose run then failed before its Message step
  is written when the run ends, with `delivery` `interrupted`, so the agent sees what the visitor saw. A retried run
  whose Message step sends an answer that begins with those words turns that record into the sent reply; an answer
  worded otherwise leaves both.
- **When a write fails.** A message or reply whose record cannot be written (an archived entity, a broken field)
  never fails the receipt or the send: it is retried for a while, and once its retries are given up the installation's
  needs attention shows a `conversation:` entry naming it, with a retry once the cause is fixed. A failing draft conversion is the
  exception: it fails the send, so a second Send does not send twice. A script reads the entry from
  `GET /app-installations/{installation_id}/attention` (its `writes`) and retries one with
  `POST /app-installations/{installation_id}/conversation/writes/{write_id}/retry`
  (`retry_app_installation_conversation_write` in the generated types). Both take only a person holding
  `integration.admin`: a service key (`afk_`) is refused `USER_IDENTITY_REQUIRED`. In a sandbox call them with the
  owner's `afs_` token (`people.<owner>.token` in `.agentflow/sandbox.json`); elsewhere AgentFlow has no personal key for
  a script, so it needs a person's sign-in token.
- **Keep an all-or-nothing pass short.** In an all-or-nothing workflow a reply names its conversation as
  `{{ subject.record_id }}` or its thread as `{{ trigger.channel_thread_id }}` (`message.recipient_not_static`), since
  the run takes the thread before its first step, and sends no `attachments` (`message.attachments_in_atomic`); a
  draft's own files are sent as they are. Such a run holds the conversation for its whole pass, so keep it to the
  claim and the Message step.
- **Email too.** `channel.connections` names a `messaging` parameter, and an admin may bind email connections to it,
  so each email of a customer is written into their thread record as a chat message is, and a reply by
  `conversation` goes out as an email on the thread ("Email as a channel", below).
- `channel`, a Message step's `conversation`, `draft` and `answers`, and an Agent or Entity Record step's
  `channelThread` need platform `2028.02`, which the builder writes.

### A conversation whose app creates its thread records

When the conversation sets `channel.thread_record: "app"` (`entities.md`, "The app creates the thread record"), the
platform holds a thread's messages until the app links a record to the thread. Build it as **two workflows**:

1. **The opening workflow links the record and answers nothing.** `message.received` starts it, its Start takes no
   entity (no record exists yet, so a Start that takes the thread entity would wait for a link nothing makes), and its
   Entity Record step creates the record with `channelThread`. Keep it small and quick: the answering workflow waits
   for its link.
2. **The answering workflow** is the one in "A conversation bound to a channel" above, unchanged: its Start takes the
   thread entity, its trigger is grouped by the channel thread, its Agent step reads `thread: "{{ subject.record_id }}"`,
   and a Message step replies on `conversation`. Its start for the thread's first message waits for the link
   (`waiting_for_conversation`) and then starts on the linked record, which already holds every held message; the
   rest of the burst is grouped behind it, and a start whose messages its reply already covered is skipped
   `already_answered`.

```js
// The opening workflow: one record per channel thread, the platform's old fill copied as ordinary values.
workflow("open_ticket", "Open a ticket", "Links each new conversation to a ticket",
  servicePrincipal("automation_principal_id"), restricted("support_group_id"),
  graph("Open a ticket", [
    start(),
    create("open", "Open the ticket", "${entity:ticket}", [
      bind("channel", tpl("{{ trigger.channel }}")),
      bind("customer", ref("trigger.from_value")),
      bind("subject", ref("trigger.text")),
    ], { channelThread: "{{ trigger.channel_thread_id }}" }),
    decision("returning", "Returning customer?", [
      when("e_chain", { "!==": [{ var: "nodes.open.output.continues_record_id" }, null] }),
      otherwise("e_done"),
    ]),
    update("chain", "Chain to the earlier ticket", "${entity:ticket}", "nodes.open.output.record.id",
      [bind("previous", ref("nodes.open.output.continues_record_id"))]),
    end("done", "Done"),
  ], edges(["e1", "start", "open"], ["e2", "open", "returning"], ["e_chain", "returning", "chain"],
           ["e_done", "returning", "done"], ["e3", "chain", "done"])),
);
```

with its trigger on the same connection parameter as the answering workflow's, no subject and no group:

```js
opens: { workflow: "open_ticket", kind: "connected_app", config: {
  connection: "${param:channels}", object_type: "message.received", change_kind: "created", filter: {},
  input_mappings: [] } },
```

**The step.** `create`, `update` and `upsert` take `channelThread` in their last argument (`update` beside `expect` and
`check`). It is one of two whole templates: `"{{ trigger.channel_thread_id }}"`, the thread of the message that
started the run, or `"{{ nodes.<id>.output.channel_thread_id }}"`, the thread the Message step `<id>` sent on with `to`
("A conversation that begins with the app's own message", below). It sits on a write of one record of an app-mode
thread entity of the package, never beside a conversation check, and the trigger's thread never in a For Each body.
`build` refuses each other case, as publish does: any other template, a step id with anything but letters, digits
and `_` included (`entity_record.channel_thread_not_trigger`), another operation (`_operation`), the trigger's thread
in a body (`_in_loop`), a conversation check (`_with_check`), an entity not in app mode (`_not_app`), an id that is
no Message step of the same graph whose only recipient is `to` (`_not_sent`), and a send that does not run before
the link on every path from the Start, or that sits in a loop the link does not share (`_not_before`); and a record
of another package's or the organization's entity, which only the app that binds its conversation may link
(`thread_record_not_app`, as AgentFlow's lint does). The
record is linked in the step's own transaction, so no record is left unlinked, and the held messages are written into
it before the step ends. Its output is `{ created, record, continues_record_id }`; `entities.md` says what each holds,
why a `create` with `created: false` writes nothing, and why `create` rather than an upsert keyed by the customer.
Every message starts an opening run, and all but the first find the record (`created: false`), so it costs a short
run per message.

At run time the step fails, and links nothing, with `ENTITY_RECORD_THREAD_UNRESOLVED` in a run no message started
(a test run started by hand, a Call or a tool child, whose `trigger.*` is not the message), and with
`ENTITY_RECORD_THREAD_NOT_LINKABLE` when the thread is gone (a revoke deleted a chat thread while the run was queued)
or has no connection, the entity is not bound in app mode on the thread's connection, or another app owns the
binding. A closed thread is still linked by its own run: a visitor who ends the chat while the opening run is queued
still gets a ticket holding every message.

**A conversation that begins with the app's own message.** A proactive text or email is a Message step's `to`. The run
that sends it links a record to the thread its send went on, in the step right after the send, so the record holds the
proactive message from the start and the customer's answers are written into it (`entities.md`, "A conversation that
begins with the app's own message", says which thread a send goes on, channel by channel):

```js
// Text the customer about their order, then open a ticket on the conversation the text went on.
workflow("reach_out", "Reach out about an order", "Texts the order's customer and opens a ticket on that conversation",
  INITIATOR, restricted("support_group_id"),
  graph("Reach out", [
    start({ subject: "${entity:order}" }),
    message("send", "Text the customer", { connection: "channels", to: "{{ subject.record.customer_phone }}",
      subject: "Your order {{ subject.record.code }} has shipped",
      text: "Your order {{ subject.record.code }} has shipped. Reply here with any questions." }),
    create("open", "Open the ticket", "${entity:ticket}", [
      bind("channel", ref("nodes.send.output.channel")),
      bind("customer", ref("subject.record.customer_phone")),
      bind("subject", tpl("Order {{ subject.record.code }} shipped")),
    ], { channelThread: "{{ nodes.send.output.channel_thread_id }}" }),
    end("done", "Done"),
  ], edges(["e1", "start", "send"], ["e2", "send", "open"], ["e3", "open", "done"])),
);
```

- **It runs as its initiator.** People start it from an order, so `lint` refuses any other `runAs`
  (`run_as_not_initiator`), and whoever starts it must be able to create a ticket ("Who a workflow runs as", above).
- **Send through the conversation's own connection.** The Message step's `connection` is the parameter the thread
  entity's `channel.connections` names, here `channels`: the link needs the conversation bound in app mode on the
  connection the send went through, and fails `ENTITY_RECORD_THREAD_NOT_LINKABLE` otherwise.
- **Write a `subject`.** A templated `to` may render as an email address, so the install's publish refuses the step
  with `message.subject_required` when the admin binds `channels` to a set holding an email connection. Lint cannot
  see that binding, so it only warns of a step with no `subject` (`message_subject_missing`), and the install still
  fails if the admin binds an email connection. A text ignores the subject. A set with two connections that can each take the address `to` renders, such as two
  relays for a phone number, fails the run `MESSAGE_CHANNEL_AMBIGUOUS` (and publish, when it holds two of each kind),
  so say in the parameter's description that the set holds one connection per kind of address.
- **Take `to` from a record, not from the start input,** unless the caller may choose the customer. `to` decides the
  thread, and the link writes that thread's held messages, the customer's earlier ones included, into the record. A
  workflow a person or a REST caller starts with `to: "{{ input.phone }}"` lets them pick whose conversation lands in
  the ticket; above, the Start takes the order and `to` is the order's customer.
- **Link right after the send,** on the same path. The send runs before the link on every path from the Start: a send
  inside a Decision's branch with the link after the branches meet, or on one arm of a Fork with the link after the
  Join, is refused (`_not_before`), so put the link on the send's own branch or arm. A send and an `update` may share a
  serial loop, each lap linking its own lap's thread; a `create` or `upsert` sits in no loop, so neither does its
  send. In a For Each body the link names a send of the same body, and each item gets its own thread and its own
  record, as a campaign wants.
- **`created: false`** comes from a found thread: a messaging `to` reuses the open thread to that number, so a second
  text while the first conversation is open finds the first ticket. On email every `to` opens a thread of its own, so
  two emails to one customer make two tickets.
- **`continues_record_id` is always `null`** here; set the app's own chain field from the order or whatever chose `to`.
- **The answer.** The customer's answer starts the answering workflow on the linked ticket, as on any conversation. On a
  webhook relay it joins the ticket's thread only when the relay posts it under the outbound envelope's `external_key`
  (`steps.md`, the `message` row); an email answer joins by its `In-Reply-To`.
- **Keep the opening workflow.** A customer can write first, and only an opening workflow links a thread the customer
  opened, so AgentFlow's lint still warns `thread_record_never_linked` for a package whose only links name a send.

At run time this form fails `ENTITY_RECORD_THREAD_UNRESOLVED`, and links nothing, when no send is proved: the Message
step completed with no thread (it failed under the `continue` error strategy), its latest visit wrote no row that sent
to `to` (a `default_output` naming a thread is not a send), or that row names another thread. A send whose output the
app's ceiling withholds is read as nothing, recorded `VALUE_WITHHELD`, and fails the same way. A test run sends
nothing, so its link step links nothing and does not fail.

**Pitfalls.**

- **Do not answer in the opening workflow.** The answering workflow answers the first burst too, so an Agent step and
  a reply in the opening workflow send the customer two answers. And an opening workflow that answers every message
  itself fails: in a burst, the first run's Agent step already reads and answers the later messages, so the next run's
  Agent step finds the conversation ending on its own reply and fails `AGENT_CONVERSATION_EMPTY`. Branching on
  `created` does not fix that, because every later message's run also reports `created: false`, so nothing would
  answer a message sent after the first reply.
- **Branch on `created` only for work done once per record**, such as assigning the ticket or telling the team:
  `when("e_new", { "===": [{ var: "nodes.open.output.created" }, true] })`. A step retried after its commit reports
  `created: false`, so such a branch is skipped rather than repeated, and may, rarely, not run at all.
- **An answer to a proactive message also starts the opening workflow,** on the send's thread, and its `create`
  finds the record the sending run linked (`created: false`). If the answer comes before that link, the opening run may
  link first, and the sending run's `create` is then the one that reports `created: false`. So do the once-per-record
  work in whichever run reports `created: true`, and nowhere that assumes which of the two it is.
- **The opening workflow must link.** If it is off, fails, or links later than the start's deadline (the
  deployment's gap wait, 120 s by default), the answering workflow's start is skipped `conversation_write_failed` and
  the message shows as `no_record` in needs attention. A link made later still writes the message and starts the
  skipped run again; a link never made leaves it there. Watch the opening workflow's failed runs, and keep it free of
  slow steps.
- **Set the record's fields in the `create`.** The platform fills nothing on an app's thread record; the copies of
  `channel`, the customer and the customer's name above are `entities.md`'s table. `continues_record_id` is set only
  on the run of the thread's opening message, so write the app's own reference from it with an `update`, as above,
  never from a later run.
- **A draft needs the record.** Link before a Message step drafts on the conversation: a `draft` on a thread with no
  record fails `MESSAGE_DRAFT_INVALID`.

### Email as a channel

Email is a channel of the message contract: an email connection (Resend, or a sandbox's `loopback`) records
`message.received`, `message.sent`, `message.delivered`, `message.failed`, `message.opted_out` and
`message.thread_closed` with `channel: "email"`, and a Message step answers an email on its thread. There is no
`email.*` event: `build` and upload refuse a trigger on one (`email_event_removed`, whose fix names the `message.*`
event). `examples/email-desk` in the SDK is a whole email app.

- **One parameter for the trigger and the reply.** A Message step names a `connection_ref` of category `messaging`,
  and setup takes an email connection for one, so an email app declares its mailbox as `messaging` and its trigger
  listens through the same parameter. (A `message.*` trigger on an `email` parameter reads email too, and needs
  `minPlatformVersion` `2028.02`, but a Message step cannot name that parameter.) Name it in `egress` by connection.
- **Threading is the standard headers.** AgentFlow keeps each email conversation as a channel thread keyed by its
  first Message-ID and finds the thread of each email by its `In-Reply-To` and `References`, with a check that the
  sender belongs to the thread (its customer, a participant of its first email, or a sender of it) and that the email
  reached the thread's address. A reply on `channelThread: "{{ trigger.channel_thread_id }}"` (or by `conversation`)
  goes to the thread's customer with `Re: ` and the thread's subject, `In-Reply-To` the newest email received and
  `References` the thread's chain, Cc the thread's participants (never one of the connection's own addresses), and
  the customer's answer comes back on the same thread. The HTML part is the text, escaped. A second delivery of one
  email (the same Message-ID and content) is recorded once.
- **The app matches the rest.** Which request, ticket or case an email is about is the app's to decide, from
  `trigger.channel_data` (`message-events.md`, "The email channel"): `subject`, `message_id`, `in_reply_to`,
  `references`, `to_all`, `cc`, `reply_to` and `plus_tags`, the `{ address, tag }` of each recipient address with a
  `+` (`desk+t42@…` gives `t42`). Look a record up by the channel thread first, for an answer that kept its headers,
  then by `trigger.continues_channel_thread_id` for an answer to a thread that has since closed, and only then by a tag
  or a token in the subject (`[#1042]`), for one whose mail client dropped them, which opens a new thread.
  `plus_tags` lists every tagged address in To and Cc, the customer's own among them, so take a tag only of the app's
  own form, never `plus_tags[0]`, and let an exact lookup paired with the sender decide. Pair what the sender wrote with the sender before trusting it: a tag or a token is only text anyone
  can copy.
- **Plus-tagged reply addresses.** `replyTo` on the Message step sets the Reply-To of that email, such as
  `"desk+{{ subject.record_id }}@acme.example"`, so the customer's answer goes to an address that names the record.
  AgentFlow adds it to the thread's reply addresses, so an answer to it that keeps its threading headers joins the
  thread: reply addresses count only once the headers have found the thread. An answer without them opens a new
  thread, and matching it to the record is the app's job. `serves` matches whole addresses or `*@<domain>`, never a
  plus tag: on a connection that serves only `desk@acme.example`, an answer to `desk+42@…` is received on
  `desk@acme.example`, so `to` holds no tag; read the tag from `channel_data.plus_tags`. Match such an answer
  whatever its `to`: when `serves` lists several exact addresses it does not cover `desk+…@`, so the answer arrives
  with `to_confirmed` false, and its reply still goes out From its thread's business address. Ask for a confirmed `to`
  only where the app builds on it, such as opening a record whose reply address comes from `to`; a new email to a
  tagged address is confirmed only when `serves` covers it (`*@<domain>`, or a single served address).
- **Never answer from an unconfirmed `to`.** `trigger.to.value` is the address the email reached only when the
  connection receives for it (an address its `serves` covers, or with no `serves` one on a domain it receives on), and
  then `trigger.channel_data.to_confirmed` is `true`. Otherwise `to` is the first To address, which the sender chose:
  do not build a reply address, a From or a routing decision on it. Test it where the app builds on it, with a
  Decision branch `{ "==": [{ "var": "trigger.channel_data.to_confirmed" }, true] }`, not with a trigger `filter`,
  which would drop the answers above too. AgentFlow's
  own reply goes out From the thread's business address only when the connection's `serves` covers it and the
  connection sends for its domain (a Resend domain verified for sending, a loopback's own), else from the connection's
  default From.
- **`serves` names the mailboxes.** On a Resend connection the admin sets it through the API (`resend.serves`); in a
  sandbox, on the `loopback` entry of `sandbox.json` (`"serves": ["desk@example.com"]`, the release skill's
  `sandbox-json.md`). A thread follows its business address to another email connection only through `serves`.
- **Opening a thread.** A Message step's `to` on an email connection opens a thread: `to` is exactly one mailbox
  (`message.to_invalid` at publish for one written out that is not, `MESSAGE_ADDRESS_UNROUTABLE` at run time), whose
  bare address is the thread's customer while the To header keeps the display name; `subject` is required
  (`message.subject_required` at publish where the step's set holds an email connection that may send it); `cc` adds
  copies, never one of the connection's own addresses. With no `channel`, or `channel: "email"`, any value with an `@` is an email address and goes to
  the email connection of the step's set (a set with two fails `MESSAGE_CHANNEL_AMBIGUOUS`; on a set with none, a
  well-formed one such as a Teams UPN passes publish and the run fails `MESSAGE_ADDRESS_UNROUTABLE`, since publish's
  `message.to_invalid` refuses only a written `to` that is not one mailbox); a written `channel` other than `email`
  decides the route instead, so name the `channel` for a handle that looks like an address, such as a Teams UPN on a
  relay. An email carries a Message-ID of AgentFlow's only where the provider keeps
  it (a sandbox's loopback does). Resend sends with its own, so a thread a `to` send opens there is keyed by its
  outbound row; AgentFlow reads the final Message-ID back within 5 s of the send and indexes it on the thread, so a
  customer's answer naming it in `In-Reply-To` joins the thread. When that read fails (a WARN in the worker's log), an
  answer threads only through its `References`, so an answer to the first email a `to` send opened, which names
  nothing else the thread holds, opens a thread of its own.
- **Email is not answered at chat speed.** Its events settle and dispatch on the default queue, not the live lane, and
  a sender is never verified, so a workflow an email starts carries `workflow.sender.verified: null` ("Tools in a
  workflow a message starts", above).
- `cc`, `subject`, `replyTo` and `channel` on a Message step, a `message.*` trigger on an `email` parameter, a trigger
  on `message.opted_out`, and a read of `message.failed`'s `permanent` need platform `2028.02`, which the builder
  writes.

### Saving from an agent's answer: the conversation check

A step that saves an agent's answer as a message can check it against what the agent read, so an answer is not
saved into a conversation that moved on while the model ran. On `update`, write `check: { step: "<agent step id>" }`;
a create or an upsert carries it as `conversationCheck` on the node:

```js
node("save", "Save the answer", "entity_record", {
  operation: "upsert", entityId: "${entity:message}", matchBy: "key", matchKey: "key",
  conversationCheck: { step: "answer" },
  body: [bind("body", ref("nodes.answer.output.reply"))],
}),
```

The write skips, writing nothing, when the thread or the record moved on since the agent's turn:
`nodes.save.output.skipped` is `true`, and `skip_reason` is `superseded` (a message joined the thread), `edited`
(the record being saved changed) or `changed` (an `expect` no longer held). Branch on `skipped`. The run's trace
shows the same reason as the step's `skip_reason`, so a skip is visible where the step's output is withheld.

A later workflow with no Agent step of its own that acts on the saved message (sending it, say) writes
`check: { linked: true }` on its update: it checks the turn the message was saved from, and skips as `superseded`
when a message joined the thread since. With an `expect` on a field the update changes
(`expect: { fields: { status: "draft" } }`), two runs cannot both act on the message.

The checked step writes one record of the conversation's messages entity, on that thread, and the named Agent step
has run earlier in the same run; otherwise the step fails with `ENTITY_RECORD_CONVERSATION_CHECK_UNRESOLVED`.
A step cannot both check a conversation and link a thread record with `channelThread`
(`entity_record.channel_thread_with_check`): link in one step and check in a later one.

### A file's text

A step's templates can read the text of a file the run holds, with `{{ content(<file>) }}` or
`{{ <file> | content }}` (the two are the same). A file reads as an object in a template, so
`{{ subject.record.contract.name }}` is its name and `.mime_type`, `.byte_size` and `.id` work too;
`content(...)` is its text.

```js
update("keep_text", "Keep the contract's text", CONTRACT, "subject.record_id", [
  bind("contract_text", tpl("{{ content(subject.record.contract) }}")),
]),
```

An email step's body takes the same template: `"{{ subject.record.contract.name }}:\n{{ subject.record.contract | content }}"`.

- **Where it works**: the templates a step renders inside the run. These are an email's addresses, subject and
  body, a webhook's URL and body, and a Document step's file name and field mapping. They also cover the values of
  Set Variable, record, relationship, integration, SQL and Call steps, a Code step's `tpl(...)` inputs, a Human or
  Signature task's name and
  description, an Auto Number's scope and code, and the End step's outputs. An Agent step's prompt reads files its
  own way and also accepts `content(...)`.
- **Where publish refuses it**:
  - a field that does not read text, such as a Decision's condition, a name or key beside a value, a record id, a
    timestamp, a signing step's documents (a Signature step's, or a Human step's `signing`, their `doc.template`
    field mapping included: a job renders them after the step), an agent's system prompt, memory's `about` or a
    Human review document's field mapping (`reference.content_not_available`). To sign a file's text, read it in a
    Document step and sign that step's PDF (`signing.md`, "A file a person uploaded");
  - an argument that is not a file, such as `content("abc")` or a text field (`reference.content_not_a_file`);
  - any step of an all-or-nothing workflow (`atomic.file_content`). Read the text in a workflow that calls it and
    pass it in.
  
  `build` does not check these. `lint` reports the first and the last as `workflow_invalid` at the step; the
  second, which reads the workflow's fields, only the install plan reports, on the workflow, like the other
  publish checks.
- **The step waits, then runs again from the start.** The first `content()` whose text is not ready stops the
  step, nothing is sent or written, and the run waits while the file is read. Then the step renders again from
  the beginning, so a branch is never taken on missing text. `content(<list>)` over a whole file field or folder
  reads every file in one batch and joins the texts in order. A `{% for f in files %}{{ content(f) }}{% endfor %}`
  loop waits once per file, unless a line before it reads the list: `{% set _ = content(files) %}`.
- **An empty file field reads as empty text**, at once, with no wait: `content()` of a field with no file is
  `""`. A step started by a `created` trigger sees the files the record was created with; a file attached later
  is read only by a step that runs after it.
- **To give a file to an Agent step, list it** ("Files an Agent step sends", above). Read it in the prompt only when the
  words around it matter, or when the step must not answer without it.
- **In an Agent step's prompt**, a bare `{{ subject.record.document }}` already renders the file's text, as
  `content(...)` does, and `{{ subject.record.document[0].name }}` its name. An image (PNG, JPEG, GIF or WebP, by
  default up to 5 MiB and 10 a step) is sent to the model as a picture beside the prompt, which reads
  `see the attached image` in its place: the model reads any text in the picture itself, with no OCR. Another image
  type (TIFF, SVG), an image over a limit, or a provider that cannot send images fails the step, and so does any file
  that cannot be read, even one the prompt reads only in a condition. A field with no
  file renders empty. An agent's `read_limit` does not judge
  the files themselves: the run's own access decides whether a file is read, and the limit needs `read` on the
  record's entity so the step can hand the agent the record.
- **A file that cannot be read fails the step, with no effect.** Outside an Agent step's prompt this covers an
  image, a type with no parser, a file over the limit, or a file the run may no longer read. The codes are
  `FILE_CONTENT_FAILED` or `FILE_NO_LONGER_READABLE`, and no error strategy turns the second into a skip.
- **Limits.** By default a file may hold 1 MiB of text, and one step 8 MiB and 200 files
  (`CONTENT_BUDGET_EXCEEDED`, `CONTENT_FILES_EXCEEDED`). A step's `settings.content_max_bytes` raises its own
  byte limit, up to 32 MiB. Text is never truncated.

### Variables: `setvar`

`setvar(id, name, [[target, binding]])` writes each binding into a variable. **The target is the bare name**: a
letter or underscore, then letters, digits and underscores. Not `"vars.first_status"`: a dot makes the target invalid
(`set_variable.target_invalid` at install, and `build` refuses it first). A later step reads it as `vars.<target>`.

```js
setvar("keep", "Keep the first status", [["first_status", ref("nodes.read.output.record.status")]]),
// later: { var: "vars.first_status" } in a Decision, {{ vars.first_status }} in a template, ref("vars.first_status")
```

A binding is `ref(path)`, `tpl(template)` or `lit(value)`, and a `lit([1, 2])` or `lit({ a: 1 })` stores the list or
object. Two assignments to one target keep the later one.

### Parameters inside text

A reference must be a whole string, so a template cannot hold `${param:…}`. Read the parameter into a
variable with a first step, `readParameters("inbound_domain", "company_name")`, and use
`{{ vars.inbound_domain }}` in the template. The helper's step id is always `params`, so name it in the edges
(`["e1", "start", "params"]`), and read every parameter a graph needs in one call.

### Calling another workflow: `call`

`call(id, name, "${workflow:<key>}", subjectSource?, inputs?, settings?)` starts one run of another workflow of the
package, the callee, and waits for it to end. The callee comes earlier in `ORDER`.

```js
call("signing", "Have the contract signed", "${workflow:sign_contract}", "subject.record_id",
  [["reason", ref("input.reason")]]),
```

- **The callee's Start decides what its run is about.** With `start({ subject: "${entity:contract}" })` the callee's
  run is about one contract, and `subjectSource` names it: a path, as a string, that reads that record's id in the
  caller's run. `"subject.record_id"` is the caller's own record; a reference field, `"subject.record.contract"`, is
  the record it points at; `"nodes.<id>.output.record.id"` is a record an earlier step read or wrote; `"input.<name>"`
  is an id in the caller's input. Leave it out (pass `undefined`) and the callee takes the caller's own subject when
  that is a record of the callee's entity. A callee whose Start names no subject (`start()` or
  `start({ params: true })`) runs about nothing, whatever `subjectSource` says, so it can hold no Notify step.
- **`subjectSource` is never an object or a list.** The builder refuses any other shape (`call step <id>`). At run
  time the Call step fails when the path reads no record id, when the record is of another entity, or when it is left
  out and the caller is about something else (`… set subjectSource`).
- **`inputs`** are `[input, binding]` pairs, each the callee's `input.<input>`. Every input the callee's
  `inputSchema` requires must be mapped, or publish refuses the caller.
- **What the caller reads back** is the callee's End outputs, `nodes.<id>.output.<name>`, for the End that finished
  it: `end("done_signed", "Signed", "signed", { result: lit("signed") })` is read as `nodes.signing.output.result`.
- **A callee that fails or is cancelled fails the Call step**, after its own steps have had their retries. With
  `continue` on the Call step (its sixth argument, `{ error_handling: { strategy: "continue" } }`), the caller goes on
  with the stand-in, which reads as empty: "When a step fails", below. The stand-in also follows the Call step's own
  failures, before or after the callee ran, so a step after it should read what the callee wrote, such as the
  record, rather than the Call step's output. `signing.md`, "When the envelope fails", does this to route a signing
  failure and a decline together.
- **The caller fails with its callee's code.** Without `continue`, a callee that failed fails the Call step at once
  with the callee's own `error_code` (`ENTITY_REFERENCE_INVALID`, `STAGE_TRANSITION_NOT_ALLOWED`, …). The calling run
  fails with that code and, where the callee has one, its `error_detail`; the Call step's entry in `node_runs[]`
  carries only the code. The callee has ended, so nothing is retried. In the caller, the detail's `step` is the Call
  step's id, not the callee's step, and it has no `item`; like every detail it is judged against the ceiling of the
  app that started the calling run, so an app is told none that would name a field its ceiling hides. A cancelled
  callee fails the step `SUBWORKFLOW_CANCELLED`, with no detail. A code passes up a chain of calls unchanged, so a run
  whose callee called a third workflow can fail with that workflow's `SUBWORKFLOW_CANCELLED`, or with
  `RUN_TICK_FAILED` for one of its steps that ran out of retries. To learn which of the callee's steps failed, and the
  record's position in a list write, read the callee's run. The calling run's `for_each_children[]` lists it, as the
  entry whose `parent_node_id` is the Call step's id, with its `child_instance_id`, `status`, `error_code` and
  `error_detail`; `GET /instances/{child_instance_id}` then shows its failed step. That is a person's read:
  `GET /instances/{id}` refuses an app a failed run. An app's own code reads the calling run's code and detail in the
  answer to the start it made, finds a callee that is about a record among the record's runs (`runtime.md`, "What a
  rolled-back run keeps"), and reads the callee's trace, `GET /instances/{id}/trace`, which names its steps and their
  status but no code.
- **A callee with a trigger cannot be called once the trigger is on** (`SUBWORKFLOW_TARGET_INELIGIBLE`), and an
  archived one never. Your triggers ship off, so the install takes the Call; the run fails once the admin turns the
  trigger on, and publishing the caller again, as an upgrade does, is refused `call_workflow.target_ineligible`.
  `build` refuses a Call to a workflow one of the package's triggers starts, as `lint` does (`call_target_triggered`): move the
  shared steps into a workflow no trigger starts and call it from both. A Call to itself is `call_cycle`. The callee runs as its own `runAs` (Who a workflow runs as), with the caller's principal as its
  initiator.

### When a step fails: an error strategy

A step that fails ends the run, unless its `settings` (the fifth argument of `node(...)`) hold an error strategy.
Without one, a transient failure (a service that does not answer, a database conflict) is first retried, and the run
fails only when it keeps failing. There is no failure edge: a step set to `continue` ends with a stand-in output and the run goes on along the step's
outbound edges, so a Decision right after it tells the two apart by a value only the real output carries:

```js
node("render", "Render the contract", "document", { documents: [/* … */] },
  { error_handling: { strategy: "continue" } }),
decision("rendered", "Rendered?", [
  when("e_rendered", { "!!": [{ var: "nodes.render.output.generated_files" }] }),
  otherwise("e_not_rendered"),
]),
```

- `strategy` is `fail` (the default) or `continue`. `default_output` sets the stand-in (`{ "error": true }` when
  left out), but in an installed app's run the stand-in reads as empty (`pitfalls.md`), so test the real output, as
  above, never the stand-in. A Webhook step that reached the send keeps its own output instead: `success` is false and
  `status` is the HTTP status, or null when nothing answered (null, or the 3xx code, when AgentFlow refused the
  address or a redirect), so test `nodes.<step>.output.success` or `.status` (`steps.md`, "Steps that need something
  outside the package"). Only a failure while preparing the request takes the stand-in: a template that does not
  render, a raw body that is not exactly one file, or a secret it cannot read.
- **To see that a step failed and continued, read its `error_code`, not its `status`.** Its entry in the run's
  `node_runs[]` is `completed` and carries the `error_code` and `error_meaning` of the failure, and the run's page
  draws it as "Failed, then continued". The run itself carries no error. In an installed app's run the entry's `error`
  is null and `withheld` names it, as for a failed step. A Webhook step that kept its own output has none of these:
  read its `success` and `status`.
- `continue` does not wait for those retries. The first failure, transient or not, takes the stand-in. So the branch
  after it means "this step did not produce its output", never "the person refused" or "the file has no text". Write
  nothing on it that says more, such as a status `declined`.
- `continue` takes **every** outbound edge of the step. Use it on a step with one outbound edge.
- A refusal of access is never continued: a file the run may no longer read (`FILE_NO_LONGER_READABLE`), a ceiling,
  grant or field that refuses the step, or a paused app stops the run as it would without a strategy.
  `FILE_CONTENT_FAILED`, a step's own failure, is continued.
- `signature(...)` takes no settings: spread it, `{ ...signature("sign", "Sign", { … }), settings: { error_handling: { strategy: "continue" } } }`,
  and read `signing.md`, "When the envelope fails", first.

## What `merge` checks

Unique node and edge ids; every edge joins two nodes of the graph; an End has no outbound edge; a plain
step has exactly one; a Signature step with a decline route owns the route's edge and has exactly one more, the
signed path; a Decision or Human step owns exactly the edges its branches or actions name, each edge named once, so two actions that lead to the same step take an edge each (a Human
step's `endWhen` branch, `signing` decline route and deadline's timeout branch included; an edge an action owns may not also be the route's,
and an `{ action }` route adds no edge);
a Fork owns exactly its arms' edges, one per arm, each to a step of its own; everything is reachable from `start`;
a loop is one publish runs ("Sending work back: a loop"; a For Each body is checked as a graph of its own); a Fork
reaches a Join, a Join has a Fork before it, and no Human, Decision or routed Signature step feeds a Join directly
("Parallel arms: Fork and Join"); a Human step's `endWhen` reads only `subject.record.<field>` and sits outside a For
each body; an all-or-nothing graph holds only the step kinds that run in one transaction, and a For each body declares
no transaction (`steps.md`, "An all-or-nothing graph"). The refusals name the workflow and the step:
`open_case: case (entity_record) has 0 outbound edges`, `unreachable x`, `d owns e2,e3 but has e2`,
`x (entity_record) is inside the loop through a, x`, `the loop through a, b is entered at a, b`,
`h (human) feeds Join j directly on e4`.

## Triggers

`export const triggers = { <name>: { workflow, kind, enabled?, config } }`. `workflow` is a workflow `key`.

**Every trigger arrives off.** The output has `enabled: false` whatever you write, the install leaves it off, and an
admin turns it on after installing (the install's receipt page, **Turn on triggers**). Until then the workflow does
not start, and a trigger reacts only to changes made after it is on. Design for that window: a field only a
trigger-started workflow writes (a "closed at" stamp) stays empty, so a figure over it counts nothing (a duration
leaves such records in `skipped`); a time a record already has needs no workflow (every record has `created_at`
and `updated_at`, `dashboards-and-launcher.md`). Put the triggers to turn on in the app's README and the message to
the admin (the release skill's "What to send your org admin"). Only a trigger arrives off: a person with start
access, a record action (`actions`), a Call step and a module's start work from the install, and `tool_enabled: true`
arrives on as written. So a stamp a person's action sets can be written by a record action's workflow, or by the
module itself, with no admin step.

- **A workflow has at most one trigger.** `build` refuses a second trigger naming one workflow, as the install
  does (`APP_STEP_FAILED on trigger:<key>`). To start the same steps two ways, make one workflow per trigger from
  one helper: a function in `config/build/` that returns the workflow for what differs (its key, the condition it
  checks), called once per trigger.
- **A trigger added in an upgrade also lands off**, and one already on stays on. Tell installers which triggers to
  turn on. A trigger the release renames or moves to another workflow lands off too: "Changing a trigger in an
  upgrade", below.
- **A workflow's write fires triggers too.** A record a step creates or updates fires the entity's triggers as a
  person's write does, so one workflow's `update` (a status moved to `awaiting_signature`) starts another workflow
  whose trigger matches it, as that workflow's service principal. Each run a trigger starts is one level deeper
  than the write that started it, and AgentFlow stops a chain past ten levels by default (the deployment's operator
  can change it) rather than loop: a trigger that
  matches its own workflow's writes needs a filter that stops it.
- `kind: "entity_record"`: `config` has `entity_id` (`${entity:…}`, or `${relationship:…}` to watch the links of a
  relationship, `relationships.md`, "A workflow that a link starts"), `change_kind` (`created`, `updated`), a
  `filter`, `input_mappings` and, only to group events, `group` (below). Every mapping's `from` starts with `event.`: a field is `event.<field>`, a
  value before the change is `event.event.previous.<field>`, and the run reads it as `input.<to>`. A `filter`
  reads the changed fields as `event.changed` and a value before the change as `event.previous.<field>`; this
  one runs when an item's status enters or leaves `done`:

  ```js
  config: {
    entity_id: "${entity:item}", change_kind: "updated", input_mappings: [],
    filter: { and: [
      { in: ["status", { var: "event.changed" }] },
      { or: [{ "==": [{ var: "status" }, "done"] }, { "==": [{ var: "event.previous.status" }, "done"] }] },
    ] },
  },
  ```

  "A status becomes X" is the filter that names the field among the changed ones and tests the new value; this one
  starts a run when a request enters `submitted`:

  ```js
  filter: { and: [
    { in: ["status", { var: "event.changed" }] },
    { "==": [{ var: "status" }, "submitted"] },
  ] },
  ```

  `event.previous` holds **only the fields that changed**: on any other update `event.previous.<field>` is absent, and
  an absent value reads as `0` in a comparison, so always pair a test of a before-value with the field's `in` over
  `event.changed`. A filter may compare two variables, the new value with the old one; this one starts a run only when
  `qty_reserved` falls:

  ```js
  filter: { and: [
    { in: ["qty_reserved", { var: "event.changed" }] },
    { "<": [{ var: "qty_reserved" }, { var: "event.previous.qty_reserved" }] },
  ] },
  ```

  A rollup fires the parent's `updated` trigger too: its recompute writes the rollup with the field in `changed` and its
  old value in `previous`, and only when the value moved.

  **The record the event is about is always the run's `subject`**, with no mapping: `start({ subject: "${entity:x}" })`
  on the trigger's entity reads it as `subject.record_id` (and `subject.record.<field>`). Leave `input_mappings` empty
  when the run needs nothing else; map only extra values (`input.<to>`).

  **What the run knows about the write.** Every run a record trigger starts, grouped or not, carries `trigger.*`,
  metadata about the change: `trigger.record_id`, `trigger.entity_id`, `trigger.entity_key`, `trigger.change_kind`,
  `trigger.changed` (the names of the changed fields, never their values), `trigger.occurred_at` and
  `trigger.actor_user_id`, the person whose write fired it. A write by a person, or by a workflow that runs as its
  initiator, names that person; a write by a workflow that runs as a service principal, or made with a service key,
  names nobody. A Notify step's actor is read from it (`notifications.md`, "Who is the actor"). The values before
  the change are not there: map them (`event.event.previous.<field>`).

  **Ignoring your own sync.** When an entity source (`entities.md`, "A source on another package's entity") or a
  source writes a record, the change event carries `event.via_source`, an object (`id`, `package`, `key`), and the run
  reads it as `trigger.via_source`; it is absent for every other writer, so a trigger that must not fire on the sync
  filters on it: `{ "==": [{ "var": "event.via_source" }, null] }`. To ignore one package's sync only, use
  `{ "!=": [{ "var": "event.via_source.package" }, "acme/app1-odoo"] }`. A trigger with no such filter fires on sync
  writes too. The marker is on the record events of the mapping job's writes (the header, its lines, a reference's
  back-fill, the clears and rollups a trash causes, deletes); a **public event or a webhook does not carry it**, and a write that is no sync's (an upsert, a restore
  from the trash) carries none.

  **`group`** runs one run at a time per key instead of one run per event. `group: { by: { kind: "record" } }` keys
  by the record; `{ kind: "field", field: "<key>" }` by a field's value (a reference, plain text (not rich text),
  choice, number or auto-number field that is not secured). Events for a key that arrive while its run works wait, and when the run
  ends the next run takes up to `max_batch` of them (1 to 200, default 50) as one batch; `linger_ms` (0 to 10000)
  makes an idle key wait that long for company before its run starts. The wait counts from the first event, a later one does
  not extend it, and events that arrived during a run start the next one at once: a person who types for longer gets a second
  answer. A batch's run is about the newest event's
  record, its `trigger.*` and `input.*` describe the newest event, and `trigger.events`, `trigger.batch_size` and
  `input.events` carry the whole batch, oldest first. Each entry of `trigger.events` holds that event's own `trigger.*`
  keys (`record_id` among them), and each of `input.events` that event's mapped `input`. When a step
  reads `input.events`, declare `events` in the `inputSchema`, as an array of objects. On an older release of
  AgentFlow a closed schema (`additionalProperties: false`) without it installs, and every run of the group fails with
  `START_INPUT_INVALID`, or `RUN_TICK_FAILED` on a release before 0.37. A For Each over
  `trigger.events` works the batch's records (`steps.md`, "How many items run at once"). An event whose key is blank runs on its own. A grouped workflow
  may not wait on people (a Human or Signature step, or a Call into a workflow that has one) unless the group sets
  `hold_while_waiting: true`, which keeps the key through the wait: `lint` reports `group_hold_missing`, and the
  install refuses it with `trigger.group_waiting_step`.
  A connected-app trigger whose workflow's Start takes one record of an entity whose `conversation` declares a
  `channel` groups by the channel thread or not at all, `by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" }`,
  since a batch's run reads one thread's record: `lint` reports any other key as `group_not_by_thread`, and the
  install refuses it with `trigger.group_not_by_thread`. A held Human step there keeps the runs for the customer's next
  messages waiting until a person answers, so for a reply a person approves, end the message workflow with a draft and let a
  person send it from a record action ("A conversation bound to a channel", "Drafts for review").
- `kind: "schedule"`: `config` has `cron`, `timezone` and `input_template`, and nothing else:
  ```js
  evening: { workflow: "tidy", kind: "schedule", config: { cron: "0 18 * * 1-6", timezone: "${param:timezone}", input_template: {} } },
  // Every five minutes from minute 5 is "5-59/5 * * * *"; the shortcut "5/5 * * * *" is refused.
  ```
  `cron` is five fields, minute hour day month weekday, with ranges (`9-17`), lists (`1,15`), steps over `*` or a
  range, and names (`MON-FRI`); a step after a single number is refused, so write the range it means. `cron` may
  also be a `${param:…}` whose value is such a rule. `timezone` is required: an IANA name as written
  (`"Europe/Paris"`, not `"europe/paris"`) or a `${param:…}` whose value is one. `input_template` is an object, `{}`
  when left out, that the run reads as `input.*`, and the run also reads when it was due as `trigger.scheduledFor`.
  `build` refuses a cron of another length, a shortcut step, a missing time zone, one it does not know or that
  differs in letter case, and any other member, which AgentFlow would drop. The install refuses a cron its parser
  cannot read (`SCHEDULE_CRON_INVALID`) and a time zone `build` cannot judge, such as one a parameter gave, that is
  not one (`SCHEDULE_TIMEZONE_INVALID`).
- `kind: "connected_app"`: `config.connection` is a `${param:…}`, a `connection_ref` parameter: one of category
  `messaging` for a `message.*` event, which an admin may bind to an email connection too ("Email as a channel",
  above), or the one an Email step names (category `email`); without it the trigger is refused. The builder writes it as the trigger's `account`.
  `config.provider` and `config.external_account_id` are refused, naming `connection`. On an email connection it starts a run on a `message.*` event with `channel: "email"`, as every channel's are:
  `message.received`, `message.sent`, `message.delivered`, `message.failed` (a bounce, a failure or a suppression,
  `permanent` true when retrying cannot help) or `message.opted_out` (a spam complaint). Upload refuses an `email.*`
  event (`email_event_removed`), and one on an email connection needs `minPlatformVersion` `2028.02`.
  `message.sent` fires once per message the provider accepts (a send that goes out as separate messages fires once
  for each). `message-events.md` lists each event's fields, what an email carries in `channel_data`, and which
  provider sends which event. Its `config` also takes `object_type` (the event),
  `change_kind: "created"`, `filter` and `input_mappings`; "A worked example: mail in, an answer out, and replies on
  the same thread", below, writes one and says what a mapping and a filter read.
- `kind: "run_outcome"`: starts its workflow, a cleanup, when a run of a workflow it watches ends badly, so the
  cleanup can set back what that run left half done (a record still marked as being worked on, say). `config` has
  `workflows`, the package's own workflows it watches, each `"${workflow:<key>}"` or its key, at least one and none
  twice, and `outcomes`, some of `failed`, `paused_on_access` (the run parked because its account may not do a step)
  and `cancelled`. `outcomes` is `["failed"]` when left out, and a cancel starts the cleanup only when listed. The
  builder writes both lists out, the outcomes sorted, and raises `minPlatformVersion` to `2027.11`. Only a package
  declares this kind: the organization may turn it on or off, and nothing else.

  ```js
  export const triggers = {
    reset_case: { workflow: "reset_case", kind: "run_outcome",
      config: { workflows: ["${workflow:process_case}"], outcomes: ["failed", "paused_on_access"] } },
  };
  ```

  - **Only a top-level run fires.** A For Each body run, a Call's child and a workflow tool's run fire nothing when
    they fail or park; the run that holds them fires when it fails itself (a Call whose callee failed fails its caller
    unless the step's error strategy continues). A top-level run waiting on a child that parked has neither failed
    nor parked, so it does not fire. A park fires once per park, and a resumed run that fails again fires again. A
    completed run, a pause by hand and an ordinary wait never fire.
  - **A cleanup never fires one.** A run a run-outcome trigger started fires no run-outcome trigger, its own
    included, so cleanups neither chain nor loop. And while a workflow's trigger is on, a hand start, an entity
    action's launch included, is refused with `WORKFLOW_STARTS_FROM_TRIGGER`; only a batch run over records still
    starts it, and its runs fire. So a trigger that watches its own cleanup fires for it only for a batch run's runs,
    and one that watches another trigger's cleanup fires for it only while that trigger is off or for a batch run's
    runs: `build` and `lint` warn `run_outcome_watches_cleanup`. Leave cleanups out of `config.workflows`.
  - **The cleanup is about the ended run's record.** It starts as the app's own run, so it runs as
    `servicePrincipal(...)` like every triggered workflow, about the ended run's subject when that is one record and
    about nothing otherwise. Its start takes a record of the watched workflow's entity (`start({ subject })`), an
    external object, or no subject. A start that takes a set of records is refused on every fire. One that takes an
    external object is refused for each watched workflow whose runs are about a record, since that record is the one
    subject a fire hands on, and starts with no subject for the others. One that takes a record is refused for each
    watched workflow whose runs are about a record of another entity or a set. Each refusal is
    `SUBJECT_BINDING_MISMATCH` on every fire, which `build` refuses and `lint` reports as
    `run_outcome_subject_mismatch`. A start that declares no subject is not judged, nor is a watched workflow whose
    start takes an external object: started by hand with no subject, its run takes the first record it creates as its
    subject, and a fire hands that record on.
  - **What the cleanup knows.** Nine `trigger.*` keys, readable to every step: `trigger.run_id`, `trigger.workflow_key`,
    `trigger.outcome`, `trigger.step` (the step the run failed or parked at; none for a cancel),
    `trigger.error_code` and `trigger.error_detail` for a failure, `trigger.blocked_reason` and
    `trigger.blocked_detail` for a park, and `trigger.occurred_at`. A code is there only when AgentFlow's catalogue
    records it, and a detail only when the app's ceiling hides nothing it names. Write the cleanup to work from the
    record alone, reading these keys only to say what happened.
  - **Only runs that end after the trigger is on fire.** Records that runs before it left marked stay marked: set
    them back once, with a batch run or a record action, after the admin turns the trigger on.

### Changing a trigger in an upgrade

**Keep each trigger's key stable.** The key is the trigger's name in `triggers`, and AgentFlow follows a trigger from
one release to the next by that key alone. A renamed key is a new trigger, and a new trigger lands off. What each
change does to the installed app:

| The release | The installed trigger |
|---|---|
| keeps the key and the workflow, and changes the `filter`, the mappings, `group`, the `cron` or the `timezone` | is updated in place, and stays on or off as the admin left it |
| keeps the key and changes the `kind`, the entity, the `change_kind`, or a `connected_app` trigger's `object_type` or connection (the provider and account its `connection` names) | stays on or off as it was, but is a new trigger to AgentFlow: it gets a new id, and reacts only to changes made after the upgrade |
| keeps the key and names another workflow | leaves the old workflow and lands off on the new one |
| renames the key and keeps the workflow | is deleted, and the trigger under the new key lands off. An edit the organization made to the old trigger is lost |
| drops the key | is turned off and kept, so its workflow starts no more runs from it |

- **The install plan lists each trigger it turns off.** Before the admin approves, the setup page's panel
  **Triggers this plan turns off** lists each trigger that is on now, by key, with a sentence saying why. In the
  plan's `disarmed_triggers` the reason is `retired` (the release dropped it), `replaced` (the release dropped it and
  a trigger of the release, named in `by`, took its workflow: the key it was renamed to, or a trigger moved onto that
  workflow), `moved` (to another workflow) or `feature_off` (its optional feature was turned off). After the install
  the receipt lists the triggers to turn on, and **Turn on triggers** arms them.
  Name in the manifest's `changelog` each trigger a release renames, moves or adds, so the admin knows which to turn
  on.
- **A dropped trigger stays turned off.** Its page shows "Paused by the system: the app <package> <version> retired this trigger". An admin who
  turns it back on has it turned off again at the next upgrade or reconfiguration of the app that still drops it. The
  installed app's page lists it on its **Retired objects** card, where the admin removes it. A later release that
  ships the same key again leaves the kept trigger as it is: one still off stays off and is listed among the triggers
  to turn on, and one the admin turned back on stays on.
- **Rename only when you mean a new trigger.** To change what a trigger listens to, keep its key and change its
  `filter`, its mappings or its entity, and the admin's choice to keep it on stays.
- **A workflow holds one trigger.** A key the release renames on the same workflow, or a trigger it moves onto a
  workflow whose own trigger it drops, takes the place of the old trigger, which is deleted. Only a trigger this app
  retired gives way. If the organization put a trigger of its own on the workflow, the plan is refused with "the
  workflow already has a trigger the organization added; delete it or move it to another workflow, then plan
  again".

## Actions

A button on an entity's records that starts a workflow:
`export const actions = { <name>: { entity, action } }`. `entity` is an entity key; `action` has `workflow_id`
(`${workflow:…}`), `key` (required), `label`, `scope`, `mode`, `visible_when`, `input_map`, `tone`, `icon`.
`icon` is one of the Lucide names AgentFlow's action editor offers, such as `sparkles`, `send` or `file-text`, not
the launcher's names (`dashboards-and-launcher.md`). Another name draws the default play icon, and neither `build`
nor AgentFlow refuses it. A "Summarize" button on each row of an entity's list:

```js
export const actions = {
  summarize: { entity: "item", action: {
    workflow_id: "${workflow:summarize_item}", label: "Summarize", key: "summarize",
    scope: "row", mode: "sync", input_map: [{ from: "record.id", to: "subject" }], icon: "sparkles" } },
};
```

An action that adds records from a folder is the same shape: the workflow starts on the record (`start({ subject: BATCH, params: true })`),
and the action's input map makes the record the subject.

```js
export const actions = {
  add_dossiers: { entity: "batch", action: {
    workflow_id: "${workflow:add_dossiers}", label: "Add dossiers", key: "add_dossiers",
    scope: "row", mode: "async", input_map: [{ from: "record.id", to: "subject" }], icon: "folder" } },
};
```

- **One declaration, two screens.** AgentFlow's batch page shows the button, and a UI module launches the same action with
  `<agentflow-start-form entity="batch" record="…" action="add_dossiers">`. Both read the action's workflow contract and
  start the run with the record as the subject. A file field that takes a folder is asked for on both, as a choice of
  files, a folder from the person's computer or a watched folder, whether the workflow's start step binds a form or its
  input is only an `inputSchema`, as here. The other params of an `inputSchema` are not asked for, so bind them in the
  `input_map` or leave them optional: `build` warns for a required one that has no `default` and that the map leaves out. The app writes no picker (`agentflow-ui-module`, `records-api.md`, "Records from a
  folder").
- **The file field says whether it takes a folder.** A start-form file field that a Group files step or a For Each reads
  takes a folder, at the Group files step's depth (`steps.md`, "Looping over files"); the workflow's published input
  contract tells the screens, and neither draws a folder choice for a field nothing groups.
- **File what the loop creates with `destinationUnit: { from: "trigger" }`**: inside a For Each over folders or files it
  follows the loop out to the record the run is about (in a loop over records it is the item: `steps.md`), so each
  dossier lands in the batch's unit whoever started the run. Name a unit with
  `from: "unit"` only to file somewhere else (`steps.md`, "The unit a created record is filed in").
- `examples/court-batches` is the package; its `batch` entity declares `add_dossiers` as above.

## A worked example: mail in, an answer out, and replies on the same thread

A desk takes requests by email (`examples/email-desk` in the SDK). Each new email is filed as a request and answered on its
thread; a customer's answer is added to the request it answers, not filed as a new one. The request has `subject`,
`customer`, `thread` (the channel thread it is answered on, filterable), `reply_address` and `latest` text fields, and two natural
keys, `by_thread` over `thread` and `customer` and `by_reply` over `reply_address` and `customer`. The package declares `mail_connection_id` (`connection_ref`,
`category: "messaging"`, named in `egress` by connection), which the admin binds to the desk's email connection, and
the automation principal and group of "Who a workflow runs as".

**The trigger** takes every email, and is grouped by the thread, so a second email waits for the answer to the
first:

```js
export const triggers = {
  intake: { workflow: "answer", kind: "connected_app", config: {
    connection: "${param:mail_connection_id}",
    object_type: "message.received", change_kind: "created",
    filter: {}, input_mappings: [],
    group: { by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" } } } },
};
```

The run reads the email as `trigger.*` with no mapping: `trigger.from.value`, `trigger.text`,
`trigger.channel_thread_id` and `trigger.channel_data.<name>` (`message-events.md`), all but `channel_data.html` and
`channel_data.headers`, which a mapping copies from `event.properties.channel_data` when a run needs them.

**How an answer finds its request.** Always paired with the sender, so only the request's customer adds to it, and
in this order:

1. **By its thread.** An answer that kept its threading headers arrives on the request's own channel thread, so
   `trigger.channel_thread_id` is the request's `thread` (natural key `by_thread`, over `thread` and `customer`).
2. **By the thread it continues.** An answer to a thread that has since closed arrives on a new thread, whose
   `trigger.continues_channel_thread_id` is the closed one. The request is found by that and follows its customer to
   the new thread, which takes the next answers.
3. **By a reply address.** One whose mail client dropped the headers opens a new thread, but went to the request's
   reply address, `desk+req-<thread>@…` (natural key `by_reply`, over `reply_address` and `customer`). Take the first
   recipient, To or Cc, whose tag has the app's own form (`req-`), whatever `to` is: `plus_tags` lists every tagged
   address, a customer's own `bob+billing@…` among them, so never `plus_tags[0]`, and an unconfirmed `to` is the
   sender's choice. The exact lookup decides; one that finds nothing is **unmatched**.
4. Otherwise it is **a new request**, filed only when its `to` is confirmed and its thread holds no request yet.

**A participant is not the customer.** Someone Cc'd on the customer's email who answers it with its headers lands on
the customer's thread, and finds no request of their own there. An acknowledgement on that thread would go to the
customer, so the desk files nothing there: the email ends **unmatched**. Adding a participant's answer to the
customer's request is the app's choice, made by matching participants too.

That rule has two limits:

- **The example's `unmatched` end is silent.** The sender gets no reply and nobody is told, which also happens to a
  customer writing from another address. A real app routes such an email to a person.
- **Only the customer's own answer carries a request across a close.** If a participant is the first to answer after
  the thread closed, the new thread is theirs and so is the request filed on it. The customer's request stays on the
  closed thread, still found through its tagged reply address.

```js
const REQUEST = "${entity:request}";

// A request's reply address is the desk's address the email reached, any plus tag taken off, tagged `req-<thread>`.
// Only an email whose `to` is confirmed, an address the connection receives for, opens a request, so it is always one
// of the desk's own addresses.
const REPLY_ADDRESS = "{%- set addr = trigger.to.value | lower -%}" +
  "{%- set local = addr | split('@') | first | split('+') | first -%}{%- set domain = addr | split('@') | last -%}" +
  "{{ local ~ '+req-' ~ trigger.channel_thread_id ~ '@' ~ domain }}";

// The first recipient tagged `req-`, To or Cc, whatever the email's `to` is. Any other tagged recipient (a customer's
// own `bob+billing@…`, a desk published as `desk+web@…`) is not a reply address; the lookup by_reply, exact on the
// address and the sender, decides whether this one is.
const DESK_REPLY =
  "{%- set ns = namespace(address='') -%}{%- for t in trigger.channel_data.plus_tags -%}" +
  "{%- if not ns.address and t.tag[:4] == 'req-' -%}{%- set ns.address = t.address -%}{%- endif -%}" +
  "{%- endfor -%}{{ ns.address }}";

// Which request an email belongs to is the app's to find, from what the email carries, always paired with its sender,
// so only the request's customer adds to it:
// - an answer that kept its threading headers arrives on the request's own channel thread;
// - one that answers a thread that has since closed arrives on a new thread that continues it;
// - one whose mail client dropped them opens a new thread, but went to the request's reply address.

graph("Answer an email", [
  start(),
  getByKey("on_thread", "Find the request of this thread", REQUEST, "by_thread", [
    bind("thread", ref("trigger.channel_thread_id")), bind("customer", ref("trigger.from.value")),
  ]),
  decision("route", "An answer on its thread?", [
    when("e_known", { "==": [{ var: "nodes.on_thread.output.found" }, true] }),
    when("e_continues", { "!!": [{ var: "trigger.continues_channel_thread_id" }] }),
    otherwise("e_other"),
  ]),
  getByKey("on_earlier", "Find the request of the thread it continues", REQUEST, "by_thread", [
    bind("thread", ref("trigger.continues_channel_thread_id")), bind("customer", ref("trigger.from.value")),
  ]),
  decision("earlier", "An answer to a closed thread?", [
    when("e_earlier", { "==": [{ var: "nodes.on_earlier.output.found" }, true] }), otherwise("e_not_earlier"),
  ]),
  update("follow", "Move the request to the new thread", REQUEST, "nodes.on_earlier.output.record.id", [
    bind("thread", ref("trigger.channel_thread_id")),
  ]),
  setvar("desk_tag", "Read the desk's reply address", [["desk_reply", tpl(DESK_REPLY)]]),
  decision("tagged", "Sent to a request's reply address?", [
    when("e_tagged", { "!!": [{ var: "vars.desk_reply" }] }),
    when("e_fresh", { "==": [{ var: "trigger.channel_data.to_confirmed" }, true] }),
    otherwise("e_unconfirmed"),
  ]),
  getByKey("by_tag", "Find the request of this address", REQUEST, "by_reply", [
    bind("reply_address", ref("vars.desk_reply")), bind("customer", ref("trigger.from.value")),
  ]),
  decision("matched", "Is it the sender's request?", [
    when("e_matched", { "==": [{ var: "nodes.by_tag.output.found" }, true] }), otherwise("e_unmatched"),
  ]),
  search("held", "Does the thread hold a request?", REQUEST, [flt("thread", "eq", ref("trigger.channel_thread_id"))], { limit: 1 }),
  decision("taken", "Another sender's thread?", [
    when("e_taken", { ">": [{ var: "nodes.held.output.returnedCount" }, 0] }), otherwise("e_new"),
  ]),
  // of_thread, of_earlier and of_tag: setvar the found record's id as `request` and its reply_address as `reply_to`
  update("note", "Add the answer", REQUEST, "vars.request", [bind("latest", ref("trigger.text"))]),
  message("noted", "Confirm the answer", {
    connection: "mail_connection_id", channelThread: "{{ trigger.channel_thread_id }}", replyTo: "{{ vars.reply_to }}",
    text: "Thank you, we have added your message to your request.",
  }),
  create("file", "File the request", REQUEST, [
    bind("subject", ref("trigger.channel_data.subject")), bind("customer", ref("trigger.from.value")),
    bind("thread", ref("trigger.channel_thread_id")), bind("reply_address", tpl(REPLY_ADDRESS)),
    bind("latest", ref("trigger.text")),
  ]),
  message("ack", "Acknowledge the request", {
    connection: "mail_connection_id", channelThread: "{{ trigger.channel_thread_id }}", replyTo: REPLY_ADDRESS,
    text: "Thank you for writing to us. We have your request, and answering this email adds to it.",
  }),
  end("added", "Added to its request", "added"), end("filed", "Filed", "filed"),
  end("unmatched", "No request of this sender", "unmatched"),
  end("unconfirmed", "Not sent to the desk's own address", "unconfirmed"),
], edges(/* the example's config/build/desk.mjs lists every edge */))
```

- **The reply is AgentFlow's to compose.** To the thread's customer, Cc its participants, `Re: ` and its subject,
  `In-Reply-To` and `References` from the thread, `Auto-Submitted` set, From the thread's business address when the
  connection's `serves` covers it and the connection sends for its domain. The step adds only the text and, here, the
  Reply-To.
- **Only opening a request needs a confirmed `to`.** The filing branch takes only an email that names no desk reply
  address and whose `to` is confirmed, so the reply address built from `trigger.to.value`, its tag taken off, is one
  of the desk's own addresses. An answer needs
  none: with `serves` listing `desk@` and `sales@`, an answer to `desk+req-<thread>@…` arrives with `to_confirmed` false
  and still lands on its request, its reply From the thread's business address.
- **A `getByKey` with a blank key member fails the step** (`INTEGRATION_MISSING_KEY`): here both are always set. A
  sender nobody has a request under gives `found: false`, not an error.
- **Unit:** the run is about no record, so on an entity filed in a unit `from: "trigger"` has nothing to follow and
  the principal has no unit of its own. File what it creates with a `unit_ref` parameter the admin answers:
  `{ destinationUnit: { from: "unit", unit: "${param:mail_office}" } }`. Nothing reads who owns the mailbox.
- **Keep every message.** To keep each email, its text and files, as a record of the request, bind an entity's
  conversation to the mailbox parameter ("A conversation bound to a channel"): AgentFlow writes every email and every
  reply into it, and the workflow takes the thread's record as its subject.
- **Test it** in a sandbox with an email `loopback` that `serves` the desk's address, `sandbox mail-in` and
  `sandbox mail-out` (`agentflow-app-release`, `sandbox-testing.md`, "Testing inbound mail"): give the message a
  `Message-ID` header written `<id@host>`, and the customer's answer an `In-Reply-To` and a `References` naming the
  desk's reply (`mail-out` lists its `message_id`). `examples/email-desk/e2e/email.sandbox.test.ts` does both.

## A worked example: only one group moves the status

A loan desk: anyone in `app_users` asks to borrow equipment; **only `it_group` decides**, and nobody else may move
a loan out of `requested`, by workflow or by editing the record. This is the whole design; the files are an
excerpt of a package that builds and lints clean.

1. **The movers are the rule.** A stage model says who may move the status (`rules-and-stages.md`), judged on
   whoever writes. Here the only mover is the automation group, so no person can move a loan, whatever
   grants they hold.
2. **The decision is a Human step assigned to `it_group`.** Only its members can claim and complete it.
3. **The workflow that records the decision runs as the service principal**, which is in the automation group and so
   passes the mover. It is started by a **trigger**, not by people (`lint` would refuse a people-started workflow
   that runs as a service principal). People only create the loan record; they hold `create` and a read of their
   own loans, and no `update`.

Parameters (`package-manifest.json`; `requires.permissions` lists the groups whose members are people who sign in:
`app_users` and `it_group`, never the automation group):

```json config
{ "parameters": [
  { "key": "app_users", "type": "group_ref", "required": true, "label": "Loan desk users",
    "help": "Everyone who asks to borrow equipment. Give its members a role with entity.read, entity.list and entity.write." },
  { "key": "it_group", "type": "group_ref", "required": true, "label": "IT",
    "help": "The people who approve or decline loans. Give them the same role as Loan desk users." },
  { "key": "automation_principal", "type": "service_principal_ref", "required": true, "label": "Automation principal",
    "help": "The service principal the decision workflow runs as. Give it a role with entity.read, entity.list and entity.write, add it to the automation group, and issue it no credential." },
  { "key": "automation_group", "type": "group_ref", "required": true, "label": "Automation group",
    "help": "Holds the automation principal and no one else: its members may move any loan." }
] }
```

The loan entity file, first its fields, display field, a view and its create form (the equipment entity is a
plain one with a `name`; formats are as in `entities.md`):

```json config
{
  "key": "loan", "name": "Loan", "icon": "package", "accent": "sky",
  "fields": [
    { "key": "number", "label": "Number", "type": "auto_number",
      "auto_number_scope": "loan:{{ year() }}", "auto_number_format": "LN-{{ year() }}-{{ value | pad(4) }}" },
    { "key": "item", "label": "Item", "type": "reference", "target_entity_id": "${entity:equipment}", "required": true },
    { "key": "due_date", "label": "Due date", "type": "date" },
    { "key": "status", "label": "Status", "type": "enum", "facetable": true,
      "enum_values": [ { "value": "requested", "label": "Requested", "color": "sky" },
                       { "value": "approved", "label": "Approved", "color": "emerald" },
                       { "value": "declined", "label": "Declined", "color": "rose" } ],
      "default": { "kind": "literal", "value": "requested" } },
    { "key": "borrower", "label": "Borrower", "type": "reference", "target_entity_id": "ffffffff-0000-0000-0000-000000000001",
      "default": { "kind": "creator" } }
  ],
  "natural_key": [], "display_field": "number",
  "views": [ { "key": "all", "name": "Loans", "columns": ["number", "item", "due_date", "status", "borrower"] } ],
  "create_form": { "name": "Loan", "schema": { "type": "object", "properties": {
    "item": { "type": "string", "format": "entity", "x-entity": "equipment", "x-entityField": "item" },
    "due_date": { "type": "string", "format": "date", "x-entityField": "due_date" } } } }
}
```

The same file's `access` and `stage_model`, the parts that decide who may do what:

```json config
{
  "access": { "mode": "restricted", "grants": [
    { "principal": { "kind": "group", "id": "${param:app_users}" }, "design": false, "operations": [
      { "operation": "create", "scope": "organization" },
      { "operation": "read", "record_scopes": [{ "kind": "field", "field": "borrower" }] },
      { "operation": "list", "record_scopes": [{ "kind": "field", "field": "borrower" }] } ] },
    { "principal": { "kind": "group", "id": "${param:it_group}" }, "design": false, "operations": [
      { "operation": "read", "scope": "organization" }, { "operation": "list", "scope": "organization" } ] },
    { "principal": { "kind": "group", "id": "${param:automation_group}" }, "design": false, "operations": [
      { "operation": "read", "scope": "organization" }, { "operation": "list", "scope": "organization" },
      { "operation": "update", "scope": "organization" } ] } ] },
  "stage_model": { "status_field": "status", "initial_statuses": ["requested"], "transitions": [
    { "from": "requested", "to": "approved", "required_fields": [], "movers": [{ "kind": "in_group", "group_id": "${param:automation_group}" }] },
    { "from": "requested", "to": "declined", "required_fields": [], "movers": [{ "kind": "in_group", "group_id": "${param:automation_group}" }] }
  ] }
}
```

(`borrower` is a reference to Users with `"default": { "kind": "creator" }`, so each loan names the person who
created it, and the record scope above lets them read it. A loan made with a service key has no creator, so
`borrower` stays empty and that scope matches nobody: `entities.md`, `default`.) The workflow module, in `config/build/`:

```js
import {
  NOBODY, bind, edges, end, graph, lit, node, servicePrincipal, start, update, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const LOAN = "${entity:loan}";

export const workflows = {
  decide_loan: workflow(
    "decide_loan", "Decide a loan",
    "Asks IT to approve or decline a new loan request, then records the decision.",
    servicePrincipal("automation_principal"), NOBODY,
    graph("Decide a loan", [
      start({ subject: LOAN }),
      node("decision", "IT decides", "human", {
        assignment: { candidates: [{ kind: "group", id: "${param:it_group}" }] },
        actions: [
          { id: "approve", label: "Approve", edgeIds: ["e_approve"], tone: "primary" },
          { id: "decline", label: "Decline", edgeIds: ["e_decline"] },
        ],
      }),
      update("approved", "Mark approved", LOAN, "subject.record_id", [bind("status", lit("approved"))]),
      update("declined", "Mark declined", LOAN, "subject.record_id", [bind("status", lit("declined"))]),
      end("done_approved", "Approved", "approved"),
      end("done_declined", "Declined", "declined"),
    ], edges(
      ["e_start", "start", "decision"],
      ["e_approve", "decision", "approved"], ["e_decline", "decision", "declined"],
      ["e_approved", "approved", "done_approved"], ["e_declined", "declined", "done_declined"],
    )),
  ),
};

// No input_mappings: the trigger itself hands the new loan to the run as `subject`.
export const triggers = {
  decide_loan: {
    workflow: "decide_loan",
    kind: "entity_record",
    config: { entity_id: LOAN, change_kind: "created", filter: {}, input_mappings: [] },
  },
};

export const actions = {};
```

and `agentflow.app.mjs`:

```js
export default defineApp({
  sections: merge([decideLoan], ["decide_loan"]),
  exposedSteps: { decide_loan: ["decision"] },
});
```

What happens: a person creates a loan (status `requested`); the trigger starts `decide_loan` on that record; the
task appears in My Work for every active member of IT; one claims it and presses Approve or Decline; the
workflow, as the service principal, moves the status. A person cannot edit a loan at all (no `update`: 403), and
anyone who is later given `update` still cannot move the status: 422 `STAGE_TRANSITION_NOT_ALLOWED`, which names the
group. Tell installers to **turn the trigger on** after installing:
a trigger always ships off.

If IT should also be able to move a loan by hand, add `{ "kind": "in_group", "group_id": "${param:it_group}" }` to
each mover list **beside** the automation group's, and give `it_group` `update`. A person group may be a mover
alongside the automation group: movers are alternatives, and whoever passes any one makes the move. Keep the
automation group in every transition the workflow's update step makes, because a run's write is judged like a
person's, on the service principal, which passes only `in_group`; without it that step fails with
`STAGE_TRANSITION_NOT_ALLOWED`. (A transition with no movers lets anyone who may update the record make the move, the
workflow included, so there is nothing to list; the point of the model above is that it names who may.) A person
in `it_group` who edits `status` in the record then passes the mover and, holding `update`, the move is made; a
person who holds `update` but is in neither group is refused with 422 `STAGE_TRANSITION_NOT_ALLOWED`; anyone without `update`, a mover-group member included, is refused with 403.

## Limits to design around

- A workflow replaces a list field, appends to it, or removes items from it by id. Append and remove are for an
  `update` step on a `list` field only: `{ ...bind("checklist", tpl("{{ subject.record.checklist[0].id }}")),
  listMode: "remove" }` (or `listMode: "append"` with one item or an array of items). A remove's value is one item
  id or an array of them, and an item stands for its `id`; `null` or `[]` removes nothing and an id already gone is
  not an error. In one step a replace of the field comes first, then the removes, then the appends. No platform month
  says whether a deployment has remove. One without it refuses the package, and its designer saves the step as a replace, so
  name the AgentFlow release you need in the `changelog`.
- **One item of a list field reads wherever a path or a template reads**, not only in an update step (what a
  condition reads is under "Decisions"): the record's
  field is a list of objects, each with its columns' keys and an `id`. `ref("nodes.<step>.output.record.<list field>[0].<member>")`
  reads the first item's member, and so does `{{ nodes.<step>.output.record.<list field>[0].<member> }}` in a Webhook
  URL, a Code step's `tpl(...)` input or a Set Variable (`subject.record.<list field>[0].<member>` the same). Counting
  starts at 0, in the stored order. **A list with no item at that index reads as nothing, and nothing fails**: a
  `ref(...)` and a template that is only `{{ … }}` give `null`, and a template with text around the hole renders it
  as empty text, so a URL loses that part. Test the list before the step that needs the item
  (`{ "!!": [{ var: "nodes.<step>.output.record.<list field>" }] }` in a Decision), or pass the list to a Code step;
  for every item, loop with a For Each.
- A workflow reads a record's rollups as fields, shown as is. Its run-as principal must be able to read every
  entity a formula of the record reads through: otherwise the whole record is withheld from its decisions,
  which take the default branch, for a get step and for trigger input alike. Grant that principal's group
  read on those entities (an automation group reads `tag` for a formula through `item.tag`). A workflow that acts on a status
  should read the record and decide on the status it has when it runs, not on the change that started it, so
  a run that lands late still leaves the record right (a `freeze_on_close` and an `unfreeze_on_reopen` that
  both read the team before they act). An AgentFlow release before rollups were read as fields withheld any record with a
  rollup, so a package that reads one names the release it needs in its changelog.
- A workflow a trigger starts runs as a service principal, which passes only `in_group` in rules and movers: see
  Who a workflow runs as, and `rules-and-stages.md`.
- A package can carry a Learn step (`node_type: "learn"`). It learns the package's own memory types and
  relationships, written `${memory_type:<key>}` and `${memory_relationship:<key>}` in `learn.types` and
  `learn.relationships`, and it uses the package's own agent, whose `read_limit` covers what the step reads
  including each type it learns. See `memory.md`.
