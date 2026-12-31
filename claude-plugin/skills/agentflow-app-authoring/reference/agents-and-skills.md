# Agents and skills

An agent is an AI worker a workflow step calls. A skill is a Markdown document an agent carries: loaded when the
model asks for it, or put in every call.

## An agent: `config/agents/<key>.json`

`key` equals the file name. The other members are carried to the `agent:<key>` object with references
translated: `name`, `description`, `chat_enabled`, `profile`, `access`, `read_limit` and `document_scope`.

- `profile.systemPrompt`: the agent's instructions.
- `profile.skills`: the skills it carries, each `{ "skillId": "${skill:<name>}", "activation": "on_demand" }` or
  `"activation": "always"`. The model loads an `on_demand` skill with `load_skill` when it decides to; an `always`
  skill's body is in every call ("A skill in every call, or loaded when asked", below).
- `profile.relationships`: the relationships of the package whose links it may read, each `"${relationship:<key>}"`
  ("Following links between records", below).
- `profile.budget.maxTokens` and `profile.maxIterations`: how long each answer may be and how many times a step calls
  the model. Leave them out and a step gets 8192 tokens per answer and 8 calls ("How long an answer may be, and how
  many calls", below).
- `profile.model`: the model, as a `${param:…}` of type `text`, so each organization chooses its own. Its value
  is `<provider>/<model>`, with a provider the deployment has, such as `"openai/gpt-5.4"` or
  `"anthropic/claude-sonnet-5-5"`; the providers are on the Model tab of AgentFlow's agent builder. A bare model id
  is reported on the setup page as `model_without_provider`, because it would run on whatever provider the
  deployment defaults to. When a step must see pictures, choose a model that is sent them: no Claude model
  used with an Anthropic key or as an Anthropic model of the gateway is, and some others are not (`workflows.md`, "Files an
  Agent step sends"). Nothing checks that the provider serves the model, and the id is matched as written,
  case included, so copy it exactly. Give it in `sandbox.json` and in the parameters you deploy with. A sandbox
  runs on the deployment's own models with nothing to set up: name one the deployment offers every organization
  (an id with no organization prefix). A model the deployment does not serve fails the run at the Agent step.
- `access`: `{ "mode": "restricted", "groups": ["${param:<group_ref>}"] }`, the groups that may use the agent;
  restricted access names at least one group, and `{ "mode": "everyone" }` names none. Access is asked of the
  person who publishes a workflow using the agent or starts a draft of one, never of a run: a workflow started by a
  trigger or run by your service principal runs the agent without that principal being in the groups. At install
  the person asked is the admin who approves it, who holds `agent.publish` and passes every agent's access, so
  `access` never stops an install: it decides who may put the agent in their own workflows afterwards.
- The parameters that hold the agent's `model` (type `text`) and its access groups (type `group_ref`) must be
  `"required": true`, or `lint` reports `agent_parameter_optional`. A literal model or group id is refused
  (`slot_not_parameter`).
- `name` and `description` carry no space at either end. A package's agent has no MCP servers or knowledge
  documents (`agent_profile_mcp`, `agent_profile_knowledge`): the organization attaches its own after installing.
  Nor has it workflow tools, which `build` refuses at `/profile/workflowTools` and `lint` reports as
  `agent_profile_workflow_tools`: the installer drops them, and the organization gives the installed agent its own.
  An agent step may not carry built-in tools (`tools`), MCP servers or knowledge either (`agent_inline_tools`,
  `agent_inline_mcp`, `agent_inline_knowledge`), and names its agent as `{ "agentId": "${agent:<key>}" }`. The one
  thing a step may narrow is the agent's documents (`narrowing.documents`, "Searching only some of the agent's documents"
  below); any other `narrowing` is refused (`agent_ref_not_sentinel`). A step that names an agent takes its whole profile from it, so `build`
  refuses one that also sets `systemPrompt`, `model`, `workflowTools`, `relationships` or another profile setting
  (`agent.step_mixed_source`). It may replace `temperature`, `reasoningEffort`, `verbosity`, `budget` or
  `maxIterations` for itself in `agentRef.overrides` (below), never the model (`agent_ref_not_sentinel`). A step that offers
  the package's own workflows as tools names no agent: `workflows.md`, "Tools in a workflow a message starts".

A drafting agent, with its prompt shortened:

```json
{
  "key": "assistant",
  "name": "Reply assistant",
  "description": "Drafts every reply to a person who wrote in.",
  "profile": {
    "systemPrompt": "You draft replies on behalf of our team. …",
    "skills": [
      { "skillId": "${skill:returns}", "activation": "on_demand" },
      { "skillId": "${skill:account-access}", "activation": "on_demand" }
    ],
    "model": "${param:assistant_model}"
  },
  "access": { "mode": "restricted", "groups": ["${param:app_users}"] }
}
```

### How long an answer may be, and how many calls

Three settings bound what one Agent step spends. Each has a default when the profile leaves it out:

| Setting | What it bounds | Default | When it runs out |
|---|---|---|---|
| `profile.budget.maxTokens` | the length of each model response. The input is not counted, and a step that calls the model several times applies it to each response. | 8192 | an `outputSchema` step whose answer is cut off, or that runs out before it answers at all, fails with `AGENT_OUTPUT_TRUNCATED`, and the run's `error_detail` has the reason `agent_output_ceiling_reached`. A step with no `outputSchema` does not fail: its `output.text` is the answer as far as it got, and the step's agent call on the run's detail says `stop_reason: "max_tokens"` |
| `profile.maxIterations` | how many times the step calls the model. A step with no tools calls it once. A step with tools calls it again after each round of tool results, and `load_skill` is a tool. | 8 | the step fails with `AGENT_ITERATION_LIMIT_EXCEEDED` |
| `profile.budget.maxToolCalls` | how many tools the step runs, across all its calls. `load_skill`, `knowledge_search`, `memory_search`, `memory_get` and the call that returns the `outputSchema` answer do not count. | no limit | the step fails with `AGENT_TOOL_LIMIT_EXCEEDED` before the extra tools run |

Raise `maxTokens` for an agent whose answer is long, such as an extraction with many fields or a drafted letter.
Publish refuses a value below 256 (`agent.max_tokens_too_small`). Raise `maxIterations` for an agent that calls
several tools before it answers. An installed agent takes a raised value with the next release, unless the
organization has edited that agent too: the upgrade then reports a conflict for the admin to decide.

```json
"profile": {
  "systemPrompt": "…",
  "model": "${param:extract_model}",
  "budget": { "maxTokens": 16000 },
  "maxIterations": 12
}
```

**One step can change them for itself.** A step that names an agent takes its profile whole, so `budget` or
`maxIterations` written on the step beside `agentRef` is refused (`agent.step_mixed_source`). Put them in
`agentRef.overrides`. Each value there replaces the agent's for that step only. `budget` is merged member by member,
so a step that overrides `maxTokens` keeps the agent's `maxToolCalls`:

```js
node("extract", "Read the invoice", "agent", {
  agentRef: { agentId: "${agent:extractor}", overrides: { budget: { maxTokens: 16000 }, maxIterations: 4 } },
  promptTemplate: "…",
  outputSchema: { … },
}),
```

`overrides` also takes `temperature`, `reasoningEffort` and `verbosity`. It never takes `model`
(`agent_ref_not_sentinel`): the model is the organization's choice, through the agent's `model` parameter.

## What the agent may read

**Leave `read_limit` out unless you mean to restrict the agent.** An agent without one reads whatever the run, or
the person chatting, may read. An agent with one reads only the entities it lists, and every Agent step that uses it
fails when it runs, before the model is called, if the step gives it a record of an entity the limit leaves out:

```
agent step classify failed: AGENT_CEILING_DENIED: Document classifier cannot read Case
```

So a limit lists every entity each of the agent's steps hands it: the run's subject (a record trigger's record, an
entity action's record) and what its `subject.record` paths walk through, a `record("<key>", …)` lookup in the prompt,
an Entity Record step's output and a ForEach over it, a record whose file the step lists in `attachments`, the input of a workflow an entity trigger starts, and a record
thread the step names through the subject. Give each entity `read`, and `list` too when a step lists or searches it.
`lint` reports a step that gives the agent the run's subject when the limit lacks `read` on the subject's entity
(`agent_read_limit_uncovered`). The other ways a step hands over records need the organization's entities, so only
the install plan sees them: it warns `read_limit_step_uncovered` and installs anyway, and the step fails at run time.

**The limit stays on once installed.** The first release that declares a `read_limit` turns the agent's limit on, and
no upgrade turns it off: a later release that drops `read_limit` leaves the installed agent limited to whatever it was
granted. To widen an installed agent, release a limit that lists the missing entities, or have an admin grant them on
the entity's Access tab (the agents section) or turn the agent's limit off.

An agent's `read_limit` lists the records it may read, as `{ "entities": [{ "entity": "${entity:<key>}", "operations": ["read", "list"] }] }`.
`read` opens a record by id, `list` searches and lists records, and nothing else is a valid operation. An entity is a
`${entity:<key>}` of an entity the package declares (never a literal id or a parameter; the package format also accepts
required and dependency entities, which the builder does not write from this file), is named
once with all its operations, and has at least one operation. At most 200 entities. `{ "entities": [] }` is a limit that
lets the agent read no record, so every Agent step that gives it one fails. The limit itself is not refused: it is
right for an agent no step gives a record to, and `lint` reports the steps that do give it one. The builder refuses a member other than `entities`, `memory_types`, `entity` and `operations`
(`fields` among them: a limit is by entity, not by field).

```json
{
  "key": "triage",
  "name": "Triage agent",
  "profile": { "systemPrompt": "…", "model": "${param:triage_model}" },
  "access": { "mode": "restricted", "groups": ["${param:app_users}"] },
  "read_limit": {
    "entities": [
      { "entity": "${entity:ticket}", "operations": ["read", "list"] },
      { "entity": "${entity:customer}", "operations": ["read"] }
    ]
  }
}
```

- Installing a package whose agent has a `read_limit` turns the agent's limit on and grants exactly those pairs; an
  agent without one is left as the organization has it. An upgrade merges the release's limit with what the
  organization has done since: what the admin removed stays removed, and the plan says so (`read_limit_withheld`).
- A secured field is the organization's decision. The limit says which entities the agent reads, never which
  fields: a field the organization secures reaches the agent only through a profile the organization grants it, and
  the plan warns (`agent_read_limit`) where a step needs a field no profile gives.
- A Learn step learns through an agent of the package itself (`@obj:agent:`), and that agent's limit must cover
  everything the step reads: the source entity and each About entity with `read`, each related child with `list`
  and `read`. Lint reports a Learn step that names another agent (`learn_agent_not_own`), an agent with no limit
  (`learn_read_limit_missing`) and each pair the limit lacks (`learn_read_limit_uncovered`). The limit also covers the memory a step learns: each type in `learn.types` must be in
  `read_limit.memory_types`, and a Learn step is allowed in a package (`memory.md`).
- `memory_reference_invalid` reports a `memory_types` entry that is no memory type of the package.
- `read_limit_invalid` is lint's report of an entry naming a built-in directory entity (users, groups, units), an
  entity twice, an empty or repeated operations list, or a 201st entity. The builder refuses most of these before
  lint runs.

### What a search hands the agent

In a run of an installed app, before the model is called, AgentFlow judges everything the prompt's inputs were built
from. A search step's output was built from every field of every record it returned (or from the `fields` it names),
and a Code step's output, or a
For Each item, carries everything its own inputs were built from: passing records through Code does not hide them.
The step fails with `AGENT_CEILING_DENIED` when any of them is:

- a record of an entity the limit does not grant;
- a secured field the organization has given the agent no profile for;
- a rollup, formula or auto-number field made from an entity or field the limit does not grant;
- a search's filter or sort field that is one of these.

Users, groups and units are always readable. The message names the field and says which it is: `cannot read the
secured field <Entity>.<field>` for a secured one, `cannot read <Entity>.<field>, a computed field made from records or
fields its read limit does not grant` for a computed one. A limit has no `fields` member, but a search can name the fields it returns:
`search(id, name, entity, filters, { fields: ["title", "status"] })` returns each record's `id`, `metadata` and those
fields only, and only they count, beside the fields the search filters, sorts or searches on, which chose the records.
Leave a secured or computed field out of `fields` and the agent is not judged on it. Otherwise list every entity the
chain reaches with `read` (a rollup's source entity too), or keep records with such fields out of what the prompt reads.
Naming `fields` needs an AgentFlow build from 2026-10-30 or later.

**The run's own record never fails the step for a secured field.** `{{ subject.record.<field> }}` reads that field
alone, and `{{ subject.record }}` or `{{ subject }}` reads every field. Either way, a secured field the agent has no
profile for, or a computed field made of one, is left out before the prompt is built: a prompt that names it renders it
blank, and the step goes on. The limit must still grant `read` on the record's entity. `subject.selection` is the
exception: it needs a profile for every secured field. The same record reached another way (a search result, a For Each
item, a Code step's output, a variable copied from it) carries its secured fields, and the step is judged on everything
the value was read from, so a prompt that names only one field is still refused. It is judged as above. Narrow it where
it is read: give the search `fields`, or copy or pass only the fields you need
(`ref("subject.record.<field>")` into the variable or the Code step's input).

An agent's `read_limit` may also list `memory_types`: `"memory_types": ["${memory_type:<key>}"]`, the package's own
types it may read (at most 200, none twice; `entities` stays required, and may be empty only for an agent no step
gives a record to). An agent that saves memory
carries `profile.memorySave`, and its `read_limit.memory_types` must cover every type it saves into
(`memory_save_read_limit_uncovered` in lint; the builder refuses it too). The members of `memorySave` (`types`,
`relationships`, `about`, `orgWide`, `review`, `instructions`), the types and their grants are in `memory.md`.
The agent reads an item only when its limit has both `read` and `list` on the record the item is about and on
each record it was learned from, so give those entities both operations.

A workflow calls an agent with an `agent` step:

```js
node("triage", "Triage", "agent", {
  agentRef: { agentId: "${agent:triage}" },
  conversation: { thread: "{{ subject.record_id }}", window: 10 },
  promptTemplate: "",
  outputSchema: { type: "object", properties: { intent: { type: "string" }, confidence: { type: "number" } } },
}),
```

`outputSchema` is the JSON Schema of what the agent returns, read by later steps as
`nodes.<id>.output.<member>`. AgentFlow checks only that the members the root lists as `required` are there (one
retry, then the step fails with `AGENT_STRUCTURED_OUTPUT_INVALID`); it does not check `enum`, types or nested
members, though an Anthropic model generates within the schema. Before a step writes an answer into an `enum` field,
check it, with a Decision step, or the write fails the run on a value the field does not take.

Leave `outputSchema` out and the step answers in text: later steps read `nodes.<id>.output.text`, with token counts
under `nodes.<id>.output.usage`. A `knowledge` block sends the step the passages of the agent's knowledge that best
match a query before the model starts. With its `searchTool: false`, and `memory: { searchTool: false }` when the
agent's `read_limit` lists memory types, the model is offered no search, and a text answer that uses no other tool is
one model call (`workflows.md`, "Agent steps that recall knowledge").

When the step has sources to cite (the agent's knowledge sources, or file text placed in its prompt) and
`outputSchema` is an object, the output also carries `_citations`: a map from a JSON pointer into the output to the
ids of the chunks that support it, such as `{ "/summary": ["<chunk id>"] }`, possibly `{}`. AgentFlow adds it to the
schema; do not declare it, and expect it in the object when you pass the whole output on rather than its members.
A step in text mode has none.

**A field's source travels with the record** only when an Entity Record step that writes the record binds the
field with a `ref(...)` straight to the agent's output: `nodes.<agent>.output.<member>`, or `nodes.<agent>.output` for
the whole output. The field then carries the chunk ids of every `_citations` key at or under the bound member (`/total`
and `/total/amount` both reach a binding to `output.total`; a key outside it, such as `/other`, or above it, such as
the whole output's `""`, does not), and a module reads them with `provenance.forField` (the UI module skill's
`records-api.md`, "Where a field's value came from"). AgentFlow works this out when the step writes, from what the run
held then, so nothing is re-derived later.
- A binding through a template (`tpl(...)`), a Code step or a Decision carries no source, and neither does a literal or a
  formula field (a write skips a formula field). Bind the field to the agent's member itself, and do the shaping in the
  agent's `outputSchema`.
- A member the agent cited nothing for carries none, and a malformed `_citations` key is dropped on its own, never
  failing the write.
- When two bindings name one field, the last one decides, citation and origin both.
- A later write of the field without a citation clears the source: another step bound to something else, or a person
  editing the field.
- The same binding records the field's origin, so a module can say who or what wrote the value. A binding that names
  exactly one step, a reference or a template over that one step, takes the step's kind: an Agent, Image or Learn
  step is `ai` (a template that names only one such step still is, though it carries no source), a Human or Signature
  step is `human`, an Integration, SQL or Webhook step is `integration`, and every other step (a Code step among them)
  is `workflow`. Anything else is `workflow` too: a literal, a template over several steps, `input.`, `vars.`,
  `trigger.` or `subject.`.

### Offering the agent in chat

`"chat_enabled": true` on the agent file switches chat on when the release installs (AgentFlow publishes the agent, then
sets its chat switch). `build` refuses a value that is not `true` or `false`; left out, the agent is not offered in chat, and
it needs no platform month of its own.

- **Who sees it:** whoever its `access` admits. The picker lists each active, chat-enabled agent the person may use, and a message to
  one they may not use is refused as if it did not exist. Restricted access reaches only the groups named.
- **What it can look up:** it has no tool that searches or opens records. It reads the records and pages the person attaches
  or mentions with `@`, the files they attach to a message, the documents of its `document_scope`, the links of its `relationships` for a record it was given, its
  memory, and the knowledge, MCP servers and workflow tools the organization gives it after the install. When questions begin
  with a record's name or number, offer a skill to the assistant instead ("Offering a skill to the assistant", below): it
  searches and opens records as the person asking, and follows links.
- **Where staff find it:** where a conversation is started, the assistant is the default and an agent is chosen
  before the first message: a labelled row on the landing page, the title of the docked panel while no conversation is
  open, and a chip in Home's chat bar whose menu lists the assistant and each agent with its description. The agent
  cannot be changed once the conversation exists. Conversations with agents need the organization's AI mode.
- **With a `document_scope`** the chat's document tools run as the person chatting, held to their access and the agent's
  `read_limit` ("Searching the documents of records", below).
- **An upgrade** keeps a chat switch the organization changed; a release that changes it while the organization left it
  alone sets it. If the release also changes the agent, the plan reports a conflict.

## Searching the documents of records: `document_scope`

An entity that declares `document` (`work.md`) gives each record one file read into passages. An agent whose
`document_scope` names the entity searches those passages: `search_passages` finds them by meaning and words,
`read_file` and `search_in_file` open a file from a result's handle. In a chat the tools run as the person chatting,
in an Agent step as the run. An agent with no scope binds none of the three. Needs platform `2028.02`, which `build`
raises `minPlatformVersion` to (`manifest.md`).

```json
{
  "key": "legal_helper",
  "name": "Legal helper",
  "profile": { "systemPrompt": "Answer from the documents, cite the page.", "model": "${param:model}" },
  "document_scope": {
    "sources": [
      { "entity": "${entity:legal_doc}", "filters": [{ "field_key": "status", "op": "eq", "values": ["effective"] }] }
    ]
  }
}
```

- `sources` is a list of at most 200. A source is an `entity` and optional `filters`; no filters means every record.
  A source is `${entity:<key>}` of the package's own entity, or a dependency entity (`${dep:...#entity:<key>}`);
  the built-in directories (users, groups, units) are refused. There is no member for record
  ids: ids differ per organization, so a package names records only by filters.
- A filter is `{ field_key, op, values? }`. `op` is one of `eq`, `in`, `between`, `is_empty`; passage search runs no
  other. On a source over the package's own entity, `build` also refuses an entity that is not in the package or declares
  no `document`, a field the entity does not declare, and a reference or
  reference_list field compared by anything but `eq` with one value or `in` with at least one. A source over a required or
  dependency entity gets the operator check only: its fields and contract are not known to the package.
- **It only narrows.** The reader must already be able to read the records: the tools are held to the agent's
  `read_limit` (a source on an entity the limit leaves out is kept and marked on the agent's page, and finds nothing until the limit allows it) and to the person's or
  the run's own access.
- **Where it is written.** Only as the agent's `document_scope`. `build` refuses `profile.documentScope` on an agent and an
  Agent step's own `documentScope`, as lint does (`agent_document_scope_misplaced`).
- **The organization may add sources** after installing; they stay on upgrade. The package's sources are rewritten at each
  upgrade, so an organization that edits or removes one customizes the agent and may meet a conflict when the release
  changes the sources.
- An Agent step's `knowledge` block recalls from the same scope (`workflows.md`, "Agent steps that recall knowledge").
- An Agent step may search only part of the scope, chosen by values of its run (the next section).
- When the index cannot answer (no search engine, index building, model down, index busy) the search tool answers `documents_unavailable`
  rather than an empty list.

Which to use for a file's text:

- `document_scope`: the agent answers from the files of records of the package, across many records, with the file's
  fields filtering which records count.
- a `knowledge` block over uploaded knowledge documents: a package's agent carries none (`agent_profile_knowledge`), so
  the organization uploads them after installing; the scope's passages never reach `knowledge_search`.
- an **Extract Text step** (`steps.md`): a workflow needs one file's text at one point of a run.

**Summarising the file of the record a step runs on.** List the file on the Agent step:
`attachments: [{ fromExpr: "subject.record.document_file" }]` (`workflows.md`, "Files an Agent step sends"). Or write
`{{ subject.record.document_file }}` in the `promptTemplate`, when the step must fail rather than answer without the file
(`workflows.md`, "A file's text"). Use an Extract Text step on the file only when you want the
page count, an `onOversize` cap, or one read shared by several steps (`steps.md`). The agent's document tools cannot be
pointed at one record: `document_scope` is for searching across records.

### Following links between records

A passage says what one document says, not that another one amends or replaces it. When the package keeps that as links
(`relationships.md`), list the relationships and the agent can ask for them:

```json
{ "profile": { "systemPrompt": "…", "model": "${param:model}", "relationships": ["${relationship:document_relation}"] } }
```

An Agent step with its own `systemPrompt` and `model` takes the same `relationships` beside them. A step that names an
agent uses the agent's list, and `build` refuses one of its own.

- **What it gives.** The tool `get_entity_context`: the model names records and gets their links, each with the other
  record's name, the link's attributes, and the value a waiting link names. With the tool on, each passage says which
  record it is from. Tell the agent in `systemPrompt` when to follow links ("before you answer, ask whether the document
  was amended or replaced").
- **It opens no record by itself**, in a step as in a chat. Put the fields it needs into the prompt, or give a step with its own
  `systemPrompt` a workflow of the package that looks them up (`workflows.md`, "Shipping a workflow as a tool").
- **One level for each call.** To learn what amended the document that amended this one, the model asks again with the
  record it was given. A call takes up to 20 records and gives up to 20 links for each, or up to 50 when the model asks, with
  a token to read on. It can filter by the attributes. Ended links are left out unless the model asks for them, and a
  long value is cut: at 300 characters, or 1,200 in a call for one record.
- **What it does not give.** The links of reference fields are not in the answer. A record whose title the reader may not
  see is named by its entity.
- **A document scope does not limit it.** `document_scope` and `narrowing.documents` say which documents are searched. A
  link can name a document outside them.
- **What it may read.** Both entities of the relationship need `read`: for the app, in the agent's `read_limit` when it
  has one, and for the person chatting or the run's account. One of those two who may read the start alone gets only
  the links that wait for their end, on a relationship with an `end_match`. A relationship that is closed is left out
  with no word, and the run goes on. `lint` warns when the `read_limit` misses an end
  (`relationship_read_limit_uncovered`). When the app's own access misses an end, or a field of the relationship's
  `end_match`, for an Agent step that lists the relationship itself or through its agent, `lint` reports
  `ceiling_uncovered` and the upload is refused.
- **What `build` refuses**: an empty list (leave the member out), more than 20, a name twice, and anything but
  `${relationship:<key>}` of the package. Another app's relationship cannot be listed yet.
- **Not the memory members.** `profile.memorySave.relationships` and a Learn step's `relationships` name
  `${memory_relationship:<key>}` (`memory.md`).
- An organization that edits the list customizes the agent, and may meet a conflict when a release changes the agent.
- Needs platform `2028.03`, which `build` raises `minPlatformVersion` to. A `2028.03` deployment from before it refuses a
  package whose agent has a list (`PACKAGE_BODY_INVALID`). One that has the list only on a step may install there, and
  the step then runs without the tool.

### Searching only some of the agent's documents

`agentRef.narrowing.documents` limits one Agent step to the records its run chose: the regulation the person picked, the
documents of one collection. The agent's `document_scope` filters are fixed when you write them; these conditions read
their values from the run. Without the member the step searches the agent's whole scope, as it always has. Needs platform
`2028.03`, which `build` raises `minPlatformVersion` to.

```js
node("answer", "Answer from the chosen document", "agent", {
  agentRef: {
    agentId: "${agent:legal_helper}",
    narrowing: {
      documents: {
        files: false,
        sources: [
          { entityId: "${entity:legal_doc}", anyOf: [[{ field: "id", op: "eq", value: ref("input.document") }]] },
        ],
      },
    },
  },
  promptTemplate: "{{ input.question }}",
}),
```

- `files` is required: whether the step also searches the files uploaded to the agent. A package's agent ships none, so
  `false` keeps the organization's own uploads out of this step, and `true` lets them in.
- `sources` lists what the step keeps, each entity once. An entity of the agent's scope that is not listed is not
  searched, and `[]` searches no record. `build` refuses an entity the agent has no source over.
- A source without `anyOf` keeps every record the agent has there. With it, `anyOf` is a list of groups: a record is
  searched when **every** condition of **at least one** group holds. At most 20 groups a source, 10 conditions a group.
- A condition is `{ field, op, value }`. `field` is a field of the entity, or `id` for the record itself. `value` is
  `ref("…")`, `tpl("{{ … }}")` or `lit(…)`; `between` also takes `to`, and `is_empty` takes no value.

  | The field | The operators |
  |---|---|
  | `id` | `eq`, `in` |
  | text, enum, boolean | `eq`, `in`, `is_empty` |
  | number | `eq`, `in`, `between`, `is_empty` |
  | date, datetime | `eq`, `between`, `is_empty` |
  | multi_select | `in`, `is_empty` |
  | reference, reference_list | `eq`, `in` (record ids) |

  A file or list field, and a field the organization secured, cannot be used.
- **An empty value matches nothing.** When a value is null, blank or an empty list (or one end of `between` is), its whole
  group is left out; with no group left the step finds no passage. It never falls back to the whole scope. The step still
  runs, so say in the prompt what to answer without passages, or branch before it.
- **It only narrows.** The agent's own filters, its `read_limit` and the run's access still apply. A field the run may not
  read makes that source answer nothing.
- The values are read once, when the step starts: a retry searches the same scope. A For Each reads them again for each item.
- A value of the wrong kind (text for a number, something that is not a record's id), more than 1,000 different record ids
  or more than 500 other values fails the step with `AGENT_DOCUMENT_SCOPE_INVALID`, which names the field and is not
  retried. A `lit(…)` of the wrong kind is refused when the workflow is published. A source without `anyOf` is not counted;
  one with it counts the records the agent's own scope lists too, so an agent that lists more than 1,000 cannot be
  narrowed by a field alone.
- A template may read the date: `today()` is the organization's day. For a range with no end, give `to` as
  `lit("9999-12-31")`.
- **Results name their record.** In a step with this member, each passage `search_passages` returns carries `record.id`
  and `record.label`, and each recalled passage carries `record` (the id) and `title`, so an answer can say which records
  it used: ask for the ids in `outputSchema` and save them. Name `record.id` in the prompt, because `record.ref` beside it
  (`r1`) means nothing outside that step. To get the ids without limiting anything, list each source with no `anyOf`.
- An article a passage cites is followed only when its record is in the scope too.
- It narrows `knowledge` recall and the three document tools of this step, not a workflow the agent calls as a tool, nor a
  file you put in the prompt yourself. A step that reads a conversation also still sees the passages found in its earlier
  turns, which may be from documents this turn does not search.

`workflows.md`, "An answer from one document, a collection or everything", shows a whole flow.

## A skill: `config/skills/<file>.SKILL.md`

The file is read the way the installer reads it: a frontmatter between the first two `---` lines, then the
body, kept exactly.

```
---
name: account-access
description: How to answer a customer who cannot log in or reach their account, and what you must never ask for or confirm.
---

# Login and account access
```

- The frontmatter holds exactly `name` and `description`, each a plain `name: value` line. A value may not
  start with a quote or another YAML character (`[`, `{`, `|`, `>`, `&`, `*`, `!`, `#`, `%`, `@`, `?`, `:`, `,`, `-`),
  and may not hold `: ` or ` #` or end with `:`, because YAML would read the rest as a new key or a comment.
  A quote in the middle of a value is fine. A description such as `Answers "what have I booked": rooms` fails on
  its `: `: write `Answers "what have I booked" for rooms`.
- The file is named for the skill with each `-` in `name` written `_`: `name: account-access` is
  `account_access.SKILL.md`, the object `skill:account_access`.
- References use the name as written: `${skill:account-access}`. A skill name is the only key that may hold a
  hyphen.
- Write the description so the agent knows when to load it: what the customer asks, and what the skill
  settles.

### A skill in every call, or loaded when asked

The agent's `profile.skills` says how each skill reaches the model:

- **`on_demand`** lists the skill by name and description, and offers the model the `load_skill` tool to read its
  body. The model decides whether to load it. Use it for an agent with several skills where each question needs one
  or none, such as a reply assistant with a skill per topic.
- **`always`** puts the skill's whole body in the system prompt of every call. Use it for a skill every run needs,
  such as the rules an extraction step follows. The body is sent on every call, so keep such a skill short.

**An agent whose skills are all `always` gets no `load_skill` tool.** That matters for a step with an
`outputSchema`. A step offered no tool makes one model call, which returns the structured answer. An `on_demand`
skill brings `load_skill`, so the step becomes a tool loop of at least two calls: one to load the skill, one to
answer. The other tools a step can be offered are in "Agent steps that recall knowledge" in `workflows.md`.

Some models call `load_skill` again and again instead of answering. Each call uses one of the step's
`maxIterations`, so the step fails with `AGENT_ITERATION_LIMIT_EXCEEDED`. If an agent's steps meet that, make the
skill it keeps loading `always`.

```json
"skills": [{ "skillId": "${skill:invoice-rules}", "activation": "always" }]
```

### Offering a skill to the assistant

Any skill of the package, used by its own agents or by none, is something the organization's assistant (the
chat panel) can load, when `assistant.skills` in the manifest lists it (`manifest.md`). A skill with no agent is
fine: activation links it to the organization's default agent, which is the assistant. The assistant is the organization's
default agent: it reads records as the person asking and proposes changes as confirmation cards, and an
offered skill is how it learns your app's vocabulary and rules. Write such a skill for that reader:
what a person asks (in their words), which entity and fields it concerns, what the assistant should
propose and what it should refuse to guess. A skill guides and grants nothing: the assistant still acts as the
person asking, so it can only do what that person may. In the manifest the key is the local key with
underscores (`create_team`), never the hyphenated skill `name`. Keep one subject per skill; the assistant loads a skill when
its description matches the question. The assistant is open to everybody in the organization while its AI mode is on, and so is
an offered skill: neither the app's `audience` nor a grant narrows it. An admin can take it off the assistant.

What the assistant can call, so a skill names only these:

- **Reads**: `find_work`, `get_task_detail`, `find_runs`, `get_run_status`, `list_entities`, `search_records`,
  `get_record`, `get_dashboard`, `describe_entity`, `find_workflows`, `get_workflow_form`,
  `get_entity_create_form` and `get_task_form`; `search_content` and `search_passages` where the deployment has content
  search, for a person who may list and read records; and `get_entity_context`, which gives the links of the records it names, when the organization has a relationship. It
  draws a chart with `draw_chart` and asks the person a question with `ask_user`.
- **Proposals** (a confirmation card the person presses): `propose_record_create`, `propose_records_create`,
  `propose_record_update`, `propose_bulk_update`, `propose_task_submit`, `propose_workflow_launch`,
  `propose_dashboard_create`, `propose_tile_add`, `propose_view_create` and `propose_metric_create`, and
  `offer_workflow_picker` to let the person choose a workflow.
- `load_skill`, for the skills it carries.

**A filter cannot name the person asking yet.** The assistant knows the person's name, not their id, and a
record filter has no "me" value. So lean on access: when a grant narrows a person to their own records (a `field`
record scope, `access.md`), `search_records` already returns only theirs. For people who see everything, tell the
skill to say so and to ask whose records they mean, rather than filter by a guessed id. Not yet supported:
"my records" for a person whose grants reach everyone's.

A skill that leads the assistant to a card names the tool it calls (`propose_records_create` for several related
records, `propose_bulk_update` for one change to many), the limits your app keeps, the calls to make first
(`get_entity_create_form` for each entity), and what must never be guessed: a holder nobody named, a person a
search did not find, a weekday where a date belongs. The card can set only the fields the entity's create form
binds, so bind the ones the skill writes. When a skill repeats data your app also holds (a skill that lists
the team templates the app also stores), keep the two in step with a test that parses the SKILL.md.

A skill that has the assistant name a repeat sets `duplicate_of` on the row it proposes (on each row of
`propose_records_create`, at the top level of `propose_record_create`) to the id of the existing record the new one
repeats. Write into it:

- what "the same" means for your entity, in your app's terms. For a task in a team: the same team, still open, and the
  same outcome, so "Thiết kế logo trang chủ" repeats "Thiết kế logo" and "In logo lên áo" does not; sharing a few words
  is not enough. Say which records count as open (for example status `todo` or `doing`); the card shows only a match that is
  open and that the person may read, so a skill must not tell the assistant to mention one the card leaves out;
- how to find candidates, and that the id is always one a search returned and never guessed. Use `search_records`
  with filters alone (the same team, still open) and compare titles in the skill's own words. A word search misses a
  title worded differently, so give one only as a narrowing step, when the filters leave more records than one page.
  On a deployment that searches in Postgres it finds nothing until an admin turns on the field's indexing;
- that the assistant never refuses or drops the row because of a repeat, and never writes the warning itself: the
  card names the existing record, leaves the row unticked and lets the person tick it back ("Vẫn tạo"). The assistant
  says in its reply which two records look alike, by name.

Names a skill cites (statuses, templates, who may do what) go out of date silently, so keep them in step with the app
by a test that parses the SKILL.md and compares each name with the app's own config.

### Teaching the assistant to cite a place in a record

When the assistant names a record it links it as `[its name](ref:record/<entity id>/<record id>)`. The link may end in a place on the
page the record opens at (`record_page`, `entities.md`): `ref:record/<entity id>/<record id>#sick-leave`. The person then lands on the
passage the answer cites. The assistant adds a place only when its instructions or a result say how places are named, and never makes one up,
so the skill has to teach it. For a handbook whose articles have sections:

```
When you cite an article, end its link in the section's anchor. The article's `sections` field lists each section as
`{ "title": "Sick leave", "anchor": "sick-leave" }`: copy the anchor of the section you used, exactly. If no section fits,
link the article with no anchor. Link the same article again for another section you cite.
```

- **Store the list of places on the record, rather than describe the rule that makes them.** A model copies a listed anchor reliably and
  makes mistakes when it has to derive one from a title. Write the field when the record is saved, with the function the module draws its
  anchors with, so the two agree.
- **A place is ASCII:** 1 to 128 characters from letters, digits and `. _ ~ : -`. Give a heading with other letters an ASCII anchor
  (`Nghỉ ốm` as `nghi-om`). A place with any other character is dropped and the link opens the record at its top.
- A place that the page does not have should open it at the top, so the module must not treat an unknown one as an error.
- Teach places only once the deployment opens them: an older AgentFlow draws such a link as plain text. Try one in Ask AI first.
- **An Agent step whose answer your module shows** is not told of `ref:` links, and a prompt can hold the entity id of the run's
  own record only (`{{ subject.entity_id }}`). Name a
  scheme of your own in the prompt, such as `acme-article:<record id>#<anchor>`, put the ids and anchors in the prompt too, and
  open the links from `af-markdown` (`kit-in-react.md` of the `agentflow-ui-module` skill, "Text").

### Tying a skill to context the module attaches

A module can attach data of its own to a question (the `agentflow-ui-module` skill's `assistant.md`): a kind of item
named `<package>:<name>`, such as the state of a board's layout. A skill that explains it loads with the item, so the
assistant reads the values rather than guessing what they mean. Declare the kind beside the skill that explains it,
in `assistant.context_kinds`:

```json
"assistant": {
  "skills": ["board_layout"],
  "context_kinds": { "board-layout": { "skill": "board_layout" } }
}
```

- **The kind's name is lower case with hyphens** (`board-layout`, at most 40 characters), and a package declares at
  most 16. The module sends `<package id>:board-layout`.
- **The skill must be one `assistant.skills` offers.** The builder refuses a kind whose skill the package does not
  offer to the assistant, because a skill the assistant is never given explains nothing.
- **The skill loads on the questions that attach the item**, in full, while the item is attached. It is not listed
  for the assistant to pick, so its `description` does not decide whether it loads: write the body, and keep it to what
  the item's `data` means. Its description still serves a question that attaches nothing.
- **A kind the package declares is the only one the assistant accepts from this app.** An item of another name
  reaches the assistant as unavailable.
- **The skill is inlined only where the assistant carries it.** If an admin took the skill off the assistant, it is
  not loaded. An agent's thread gets the item and not the skill.

For the board: the skill says that `data.groupBy` names the field the columns come from, that
`data.completedWithinDays` hides completed tasks older than that many days (so a task the person says is missing may be
completed and hidden: read it, check its completion date, and tell the person which setting shows it), and which
settings the person can change. Without the item the assistant can say only that the task is completed.

## The refusals you will meet

```
BUILD_REFUSED: skills#: triage.md is not a .SKILL.md file: a skill's file is <name>.SKILL.md
BUILD_REFUSED: skills/account-access.SKILL.md#: is named for account-access, so it must be account_access.SKILL.md
BUILD_REFUSED: skills/account_access.SKILL.md#: frontmatter line is not a plain "name: value" or "description: value", because it has a value that starts with a quote, which is YAML syntax: begin the value with a plain word and leave the quotes out: description: "How."
BUILD_REFUSED: objects/agent/a.json#/profile/skills/0/skillId: @obj:skill:account_acess names no object, parameter or required entity of the package
```

- Only `.SKILL.md` files go in the skills folder.
- Rename the file for its `name`, with `_` for each `-`.
- The refusal says which rule broke (a value that starts with a quote or other YAML syntax, holds `: ` or ` #`,
  or ends with `:`, or a key other than `name` and `description`): reword that line, keeping `name` and
  `description` each on one plain line.
- A reference that names nothing is reported against the built object (`objects/agent/<key>.json`); fix it at the
  same pointer in `config/agents/<key>.json`. Check the spelling, and the `-` and `_` rule.
