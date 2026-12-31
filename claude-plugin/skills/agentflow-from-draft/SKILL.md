---
name: agentflow-from-draft
description: "Use when moving an app built in AgentFlow's designers into code: converting a draft zip from Admin → Apps → Pack with agentflow-app init --from, then rewriting the converted workflows with the ./workflow helpers."
---

# Moving a designer-built app into code

The guide page for readers without an agent is `<AGENTFLOW_URL>/guides/en/xay-dung-ung-dung/tu-trinh-thiet-ke` (Vietnamese `<AGENTFLOW_URL>/guides/xay-dung-ung-dung/tu-trinh-thiet-ke`). `<AGENTFLOW_URL>` is the address your team opens AgentFlow at.

An app made in AgentFlow's designers can be packed into a **draft**: a zip of the package's files, not signed.
`agentflow-app init --from` turns that draft into an SDK project whose `config/` builds the same package. You then rewrite
the converted workflows with the builder's helpers, one at a time, proving after each one that the package has not changed.

What goes in `config/` is the `agentflow-app-authoring` skill; building and sealing is `agentflow-app-release`.

## 1. Download the draft

In AgentFlow, an admin opens **Admin → Apps → Pack**, packs the app, and downloads it **with no signing
key**. That gives the draft zip. Pack asks for an **overlay**, a JSON file with the members only a person writes
(id, version, publisher, requirements). When the app has a `launcher`, write its targets with `@obj:` references,
`@obj:entity_view:leave_request/all`: the `${entity_view:…}` form is the config's, not the overlay's, and the pack
answers `manifest_invalid  PACKAGE_MANIFEST_INVALID: manifest.json` without naming a place. Pack does not raise the overlay's `minPlatformVersion`: an app whose emails have buttons, or one with a view, a metric, a tile, a trigger or a Start step over a relationship's links, needs `2028.03` there, or Pack reports `platform_too_old` and gives no draft.

Pack derives what the draft requires from its use, and the fields it names are empty: a dependency's `access` entry
carries `fields: []` and a required entity `fields: {}`. A workflow or trigger that names a field of such an entity
(a step's body, filter or sort, a bound form, a trigger's filter or mapping) is therefore refused `ceiling_uncovered`
until the overlay lists the fields, in `requires.packages[].access[<entity>].fields` (and `requires.entities[].fields`
for an organization's entity); the release skill's `lint-problems.md` says what the code means.

**When the app keeps links between records**, read `reference/links-in-a-draft.md` before you pack: which views and metrics of the links come along, and what Pack refuses.

A package sealed with a key is refused:

```
DRAFT_INVALID: this is a sealed package, not a draft: use Admin → Apps → Pack with no key
```

## 2. Convert it

```bash
pnpm dlx --package "github:reflexify/agentflow-sdk#sdk-v0.30.0&path:packages/agentflow-app-builder" \
  agentflow-app init my-app --from ./draft.zip
cd my-app && pnpm install && pnpm build && pnpm check
```

`pnpm dlx` fetches the builder from GitHub, so it needs the network. Offline, in any project where `pnpm install`
has run, the builder is in `node_modules`: `pnpm exec agentflow-app init ../my-app --from ./draft.zip` does the same.

- The folder must be new or empty (`INIT_DIR_NOT_EMPTY` otherwise).
- `--from` takes no `--prefix`, `--key`, `--no-ui` or `--no-site` (a usage error, exit 2): the draft holds the package
  id and its module (section 6 takes a module out), and a converted project has no standalone site.
- **It checks itself.** It builds the converted project and compares the result with the draft, and writes the folder only if
  every file comes back the same. That proves a rebuild, not an install: `lint` and the install plan still judge it.
- **It is a new app.** Installed where the draft came from, it adds its own entities, workflows and forms beside the
  designer-built ones, under its installed keys, and moves no record into them; its auto-numbers start again at 1. A workflow or agent whose name the
  organization already uses, archived ones included, is refused (`APP_NAME_HELD`), and the designer-built ones hold them unless renamed: `init --from` prints them (`names:`) for your README and the admin (`admin-message.md` in the `agentflow-app-release` skill). Rename one of the two first; an archived workflow keeps its name for good, so rename yours. Both apps may take the same connection, and each one's triggers then start runs for the same events: turn the designer-built ones off when the new app takes over.
- It prints `created /abs/my-app from /abs/draft.zip (91 files)` and the next commands. The count is every file now in
  the new folder (the config, `agentflow.app.mjs`, the built `package/`, the module's `ui/` files and the starter's
  project files), not the draft's own entries, so it is larger than the zip's list. Your number differs.

The folder is not a git repository. Run `git init` in it, then commit the converted project as it is, before you
change anything: it is your baseline.

**`pnpm test` in the converted project is only the build check.** Its `test` script is `agentflow-app build --check`: it
runs no tests, because the draft brings none and the project has no test runner (no `vitest`, no `vitest.config.ts`),
so a green `pnpm test` says only that `package/` still matches `config/`. Add what you need as you change the app:
`vitest` as a development dependency, a `vitest.config.ts`, your tests under `test/`, and the script
`vitest run && agentflow-app build --check` (plus `agentflow-app types --check` if you commit generated types). Tests
against a sandbox go in their own folder and script, so `pnpm test` stays offline: `sandbox-testing.md` in the
`agentflow-app-release` skill.

## 3. What the project holds

| Draft | Project |
|---|---|
| `manifest.json` | `config/package-manifest.json`, with `"configVersion": 1` first and without the members the builder generates (`objects`, `grants`, `features`); `exports` stays, as `[]` |
| an entity, its fields, views and create form, and its grants | `config/entities/<key>.json`; an entity filed in a unit comes back with `requires_unit_classification: true`, and its `placement`, `placement_subtree` and anchored grant scopes as written; the buttons its Work tab sets under **Message actions** are `work.message_actions` in it |
| an entity extension, an entity source | none: a draft carries neither, so a converted project has no `config/entity_extensions/` or `config/entity_sources/` |
| a workflow and its start grants | `config/build/workflows/<key>.mjs`, exporting `workflows`; a start grant to an app permission, keyed `start_<workflow>_p` or `start_<workflow>_p<n>`, comes back in its start access's `permission_ids`; the buttons a Human step's **Message** section sets are `messageActions` in that step's `parameters` |
| a trigger | `config/build/triggers/<name>.mjs`, exporting `triggers` |
| an entity action | `config/build/actions/<entity>__<key>.mjs`, exporting `actions` |
| a Code step's source | `config/code/<workflow>-<step>.js`, which the step reads with `{ "$file": "code/<workflow>-<step>.js" }` |
| an agent | `config/agents/<key>.json` |
| a skill | `config/skills/<key>.SKILL.md`, whose `name` is the key |
| a relationship between two entities (not one a reference field makes), a memory type, a memory relationship | `config/relationships/<key>.json` (a step, a tile, a trigger and a Start step name it `${relationship:<key>}`), with the draft's saved views and metrics of its links in its `views` and `metrics`; `config/memory_types/<key>.json`, `config/memory_relationships/<key>.json` (definitions only: a draft carries no memory) |
| a dashboard | `config/dashboards/<key>.json` |
| a document template | `config/document_templates/<key>.json` |
| an app permission | `config/app_permissions/<key>.json`; the manifest's `suggestedRoles` and `audiencePermissions`, and an entity grant's `principal` (`{ "kind": "app_permission" }`), name it `${app_permission:<key>}`; a suggested role keeps its platform permissions |
| the UI module, if any | `ui/built/`, byte for byte, with `ui/README.md` saying it is built output |

Beside them: `agentflow.app.mjs`, which imports every module, lists `ORDER`, `entityOrder` and a workflow's
`exposedSteps`, and adds `ui: { prebuilt: "ui/built" }` when there is a module; the built `package/`; and the project files from the
starter (`package.json`, `pnpm-workspace.yaml`, `.gitignore`, `.gitattributes`, `README.md`, `AGENTS.md`, `CLAUDE.md`).
`.gitattributes` is the starter's, `* text=auto eol=lf`: it keeps a Windows checkout LF. `seal` hashes the module's files as
bytes, so a CRLF checkout of `ui/built/` seals the same version to another digest than an LF one. Commit it with the rest.
There is no `sandbox.json`: write one before `sandbox check` or `deploy --sandbox` (`sandbox-json.md` in the `agentflow-app-release` skill).

- Every `@obj:…` and `@param:…` in the draft comes back as a reference, `${entity:task}` or `${param:x}`.
- An Email step's and a `connected_app` trigger's connection come back as `connection: "${param:<key>}"`, with no provider. If the draft's `egress` lists an email provider's host, `lint` warns `email_egress_not_by_connection`: replace it with `{ "connection": "${param:<key>}", "purpose": "…" }` in `config/package-manifest.json`.
- Each `.mjs` module is the graph as it was packed: `export const workflows = { … };` holding plain JSON. It is valid builder input, ready to be rewritten.
- The draft lists the manifest's objects and grants sorted by key, so `entityOrder` and the grants come out sorted,
  and `ORDER` is sorted with each workflow after the workflows it calls. The build lists `objects` in its own order
  (an entity's fields as the entity has them), which a diff of the two `manifest.json` files shows; both comparisons
  here match objects and grants by key. That is expected.

## 4. When the conversion is refused

- **`DRAFT_INVALID`**: the file is not a draft. It cannot be read, it is not a zip, it has no `manifest.json`,
  or it is a sealed package. Download it again from Pack, with no key.
- **`DRAFT_UNSUPPORTED`**: the draft holds something the builder cannot write. The message names the draft
  file and the place, `<file>#<pointer>: <reason>`. For example:
  `objects/entity/case.json#/access: the entity has no access member; the builder writes access as "everyone" or "restricted": …`. The builder does
  not write a `client`; non-empty `exports` or `features`; a create form with a layout other
  than a plain vertical one, or whose key is not its entity's (Pack makes the key from the form's name without its accented letters, so give the form a name that makes the entity's key, such as `Leave request` for `leave_request`; with a `pack-keys.json`, correct the form's line there; then pack again); a document template with an image; a condition that reads a list item with a bracket (`links[0]`, which always reads `null`: write `links.0`, or for a list of the record itself set a variable first); a Call to a workflow that a trigger of the package starts, also when that trigger is off; or a sentinel it never writes in that place.
  Change the app in the designers so that it no longer uses the form named, pack it again, and convert again. For the `access` above, set the entity to **Restricted** on its **Access** tab, whatever the message says: a pack leaves the member out of an entity set to **Everyone**, so that one never converts. In **Restricted** only grants give access, so grant each group that needs the entity, with the service accounts in one too, or Everyone. No grant may carry Design, which Pack refuses (`grant_unpackable`): AgentFlow adds one for an admin without `entity.admin` who makes the switch, so let an admin with that permission do it. When the app should be open to everyone after all, set `access.mode` in the converted entity's file. The designers are an org admin's: ask the admin who packed the draft. Do not patch the zip yourself, since the converted app would then not be the admin's app.
- **`DRAFT_REBUILD_DIFFERS`**: the converted project builds, but not into the same package; the message lists where it differs, as `manifest.json#/grants` (a few members, then "and N more"). Nothing was written. When `manifest.json#/grants` is all it lists, the draft may hold no grant at all: give one on an entity's **Access** tab and pack again. Otherwise report it to the AgentFlow team with that list; do not try to convert by hand.

## 5. Rewrite one workflow with the helpers

The converted modules work, but they are hard to read and to change. Rewrite them with
`@reflexify/agentflow-app-builder/workflow`, one module at a time, keeping the package exactly the same.

**Before you start**, run `pnpm build && pnpm check` and commit `config/` and `package/`. The comparison reads
`package/` as it stands, so that is what you compare against: do not run `pnpm build` again until it passes.

**Then, for one module:**

1. Open `config/build/workflows/<key>.mjs`.
2. Replace the JSON with helper calls (the table below). Keep every step id, step name, edge id, value and order exactly as they are.
3. Run `pnpm exec agentflow-app build --check --values`. It builds the config in memory and compares the result
   with `package/` as JSON values, writing nothing. The builder writes members in the order your source gives
   them, so the bytes change while the values must not.
4. `package/ holds the values the config builds`: run `pnpm build` and `pnpm check` (it prints `package/ matches
   the config`), commit `config/` and `package/` together, and go on to the next module. `PACKAGE_DIFFERS`: the
   message names the members that differ, as `objects/workflow/<key>.json#/nodes/2/name`, five then "and N more";
   fix those and go back to step 3, which names the rest. If you ran `pnpm build` before it passed, `git checkout -- package` brings back what you
   compare against.

**A rewrite needs no new version.** The package's digest hashes each JSON file outside `ui/` (the manifest and
`objects/`) in its canonical form, so member order is not part of it: the rewritten package has the digest the converted one had, and AgentFlow takes it as the
same content. Sealed with the same key, `pnpm seal` prints `unchanged:` for a version you already sealed, and leaves
that archive as it is; the proof is step 3's `--values`, so you need not seal the converted package first. A rewrite that changes a value is another package: `--values` refuses it before it gets that far.

| Converted JSON | Helper |
|---|---|
| `"run_as": { "policy": "initiator" }` | `INITIATOR` |
| `"run_as": { "policy": "service_principal", "service_principal_id": "${param:x}" }` | `servicePrincipal("x")` |
| `"start_access": { "mode": "restricted", "group_ids": [] }` | `NOBODY` |
| `"start_access": { "mode": "restricted", "group_ids": ["${param:a}"] }` | `restricted("a")` |
| a start step with an entity `subject` | `start({ subject: "${entity:task}" })` |
| a start step with `"params": { "kind": "schema" }` | `start({ params: true })`, and the `input_schema` as `workflow()`'s last argument. AgentFlow draws no form for these inputs, folder fields aside, so plan how people start it (`workflows.md` of the authoring skill, "Start forms") |
| a start step with both | `start({ subject: "${entity:task}", params: true })`; a subject with `"arity": "multiple"` has no helper (`start()` writes `single`) |
| an `entity_record` step, `"operation": "get"` | `getById(id, name, entity, "subject.record_id")` |
| an `entity_record` step, `"operation": "search"` | `search(id, name, entity, [flt(field, op, …)], { sort, dir, limit, fields })`, each option only when the JSON has it |
| `"operation": "create"` with a `body` | `create(id, name, entity, [bind(field, …)])`; a `destinationUnit` of `{ "mode": "inherit_trigger" }` is `{ destinationUnit: { from: "trigger" } }`, and a `unit` mode with a `unitId` that is a `reference` or a `${param:…}` literal is `{ destinationUnit: { from: "unit", unit: <the path or the reference> } }` |
| `"operation": "update"` with a `body` | `update(id, name, entity, idPath, [bind(field, …)])` |
| `"operation": "upsert"` with `"matchBy": "key"`, a `matchKey` and a `body` | `upsert(id, name, entity, matchKey, [bind(field, …)])`, with the same `destinationUnit` option as a `create` |
| a body item `{ "field", "kind": "reference", "value" }` | `bind(field, ref(value))`; `template` is `tpl`, `literal` is `lit` |
| a body item `{ "field", "kind": "literal", "value": "text" }` (a string) | `bind(field, lit("text"))` |
| a body item `{ "field", "kind": "literal", "valueJson": 5 }` (a number, boolean, null, array or object) | `bind(field, lit(5))`: `lit` writes `value` for a string and `valueJson` for anything else, so write the JSON value, not its text |
| a body item with `"copy": true` | `bind(field, ref(value), { copy: true })`; without it the converted step drops `copy` and the comparison names it |
| `"operation": "update_many"` with `filters` and a `body` | `updateMany(id, name, entity, [flt(field, op, ref(...))], [bind(field, …)])`; each filter is `{ "field", "op", "value" }` and `flt(field, op, value)` writes it as is, so a filter value read from the run is `ref(path)`'s object |
| a `decision` with branches | `decision(id, name, [when(edge, condition), otherwise(edge)])` |
| an `entity_relationship` step | `relationship(id, name, key, operation, { start, end, endKey, link, attributes, expectedUpdatedAt, idempotencyKey, captureTo }, settings)`, or for the operation `"find"` `{ start, end, endKey, link, where, ended, sort, dir, limit, captureTo }`, each only when the JSON has it and it is bound (`startRecord` is `start`, `endRecord` is `end`; a `where` entry is `flt(field, op, value)`); `"attributes": []`, which the designer saves on a step that writes none, is `attributes: {}`. `key` is the one inside `${relationship:<key>}` (`relationships.md` of the authoring skill) |
| an `end` with `outcomeLabel`, `outputMapping` or both | `end(id, name, outcome, { <output>: ref(…) })`; `undefined` for an outcome the JSON does not have |
| a `join` step; a `fork` step | `join(id, name)`; keep the fork as `node(id, name, "fork", { arms })`: `fork()` names its arms `arm_1`, `arm_2`, and the designer gives them other ids, which the comparison names as changed |
| an `extract_text` step | `extractText(id, name, source, { mode, format, onOversize })`, each option only when the JSON has it; `mode` left out is written as `single` |
| a `webhook` step whose parameters are its `webhook` config and nothing else, the config holding only `url`, `method`, `headers`, `bodyMode` with `body` or `bodyTemplate`, and `auth` | `webhook(id, name, { url, method, headers, body, auth })`: `body` is the text, or `{ key: ref(value) }` for a `variable` row, `tpl` for a `literal` row and `lit` for a `literal_json` row; `auth` names the parameter in `secretId` as `secret`. Keep any other config as JSON |
| `"edges": [{ "id", "from", "to" }]` | `edges([id, from, to], …)` |
| a `code` step with `"language": "javascript"`, a `"timeoutSecs"` and empty `settings`; a `call_workflow` step | `code(id, name, "code/<file>.js", [[name, binding], …], outputSchema)`, the file `init --from` wrote, with `{ timeoutSecs }` last when the JSON's is a whole number other than 10 (a `0`, the deployment's ceiling, has no helper: `code()` refuses it and any other number is another package, so keep that step as `node(...)`); `call(id, name, workflowId, subjectSource, [[target, binding], …], settings)`, `subjectSource` and `settings` only when the JSON has them; each binding is `ref`, `tpl` or `lit` as the input's `kind` says |
| any other step | `node(id, name, nodeType, parameters, settings)`, with `parameters` less its `id` and `label`. A `human` step's `messageActions` is `messageActions: messageActions({ … })` there: the helper returns what it is given, so pass the JSON's members as they are, every language included (the authoring skill's `workflows.md`, "The email about the step's task"). An entity's `work.message_actions` is config already and has no helper: leave it |

`graph(name, nodes, edges)` writes `start: "start"` and lists every End step as `end`, so it fits a graph whose start step's
id is `start`. Its `name` labels the graph in your config only: the package takes the workflow's name from `workflow()`. `workflow()` writes `output_schema: null`; for a workflow with an output schema, spread its result and set
`output_schema`. When a helper cannot say what the JSON says, keep that part as JSON: the comparison is what counts.

**Keep a whole module as converted when** its start step's id is not `start` (a draft's may be `s`: the helpers
cannot write another, and the comparison names the id as changed); or the workflow has no `name` or `description`
(`workflow()` always writes both, so the comparison names them as added; AgentFlow names such a workflow by its
key, which is what the converted JSON gives it); or its start step carries members `start()` does not write; or
any other step or member has no helper. A module left as JSON is valid builder input and builds the same package.
You may still replace a single step inside it with `node(...)` once the comparison passes for that edit.

### Before and after: "Stamp completion"

This is an example, not a template to paste: its keys (`stamp_completion`, the entity `item`, the parameter
`automation_principal`) come from one draft. Your draft has its own workflows, entity keys, fields and steps, so write
yours from the module your conversion made, with its own keys, and let the comparison judge. A pasted copy of this
module in a project whose entity is `ticket` is refused (`${entity:item}` names nothing), or builds a different package.

Converted from a draft, `config/build/workflows/<key>.mjs` for the key `stamp_completion` begins
like this (abridged):

```js
export const workflows = {
  "stamp_completion": {
    "key": "stamp_completion",
    "name": "Stamp completion",
    "description": "Sets an item's completed_at when it enters done, and clears it when it leaves done.",
    "run_as": { "policy": "service_principal", "service_principal_id": "${param:automation_principal}" },
    "start_access": { "mode": "restricted", "group_ids": [] },
    "input_schema": null,
    "output_schema": null,
    "graph": {
      "schemaVersion": "1.0",
      "start": "start",
      "end": ["finish"],
      "nodes": [
        { "id": "item", "name": "Read the item", "node_type": "entity_record",
          "parameters": { "entityId": "${entity:item}", "id": "item", "label": "Read the item", "operation": "get",
            "recordIdExpr": { "kind": "reference", "value": "subject.record_id" } }, "settings": {} }
      ]
    }
  }
};
```

Rewritten with the helpers:

```js
import {
  NOBODY, NOW, bind, decision, edges, end, getById, graph, otherwise, ref, servicePrincipal, start, update, when, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const ITEM = "${entity:item}";
const CLEAR = ref("");

export const workflows = {
  stamp_completion: workflow(
    "stamp_completion", "Stamp completion",
    "Sets an item's completed_at when it enters done, and clears it when it leaves done.",
    servicePrincipal("automation_principal"), NOBODY,
    graph("Stamp completion", [
      start({ subject: ITEM }),
      getById("item", "Read the item", ITEM, "subject.record_id"),
      decision("is_done", "Done?", [
        when("e_done", { "==": [{ var: "nodes.item.output.record.status" }, "done"] }),
        otherwise("e_not_done"),
      ]),
      update("stamp", "Stamp completion", ITEM, "subject.record_id", [bind("completed_at", NOW)]),
      update("clear", "Clear completion", ITEM, "subject.record_id", [bind("completed_at", CLEAR)]),
      end("finish", "Finish", "completed"),
    ], edges(
      ["e_start", "start", "item"], ["e_read", "item", "is_done"],
      ["e_done", "is_done", "stamp"], ["e_not_done", "is_done", "clear"],
      ["e_stamped", "stamp", "finish"], ["e_cleared", "clear", "finish"],
    )),
  ),
};
```

The comparison passes. Once every module is rewritten, you may move a workflow's trigger into its module and
rename the files: update the imports in `agentflow.app.mjs`, and the comparison must still pass.

### A Human step's task page

**A converted task's title.** A step's `taskName` or `taskDescription` that reads a record's value (`{{ subject.record.number }}`) shows those values in the designer-built workflow, but in an installed app's run the task shows the step's name and no description instead (the authoring skill's `workflows.md`, "The task's title and description"), and nothing warns: name the step for what the person decides, and let the page or the record show the values. The designers never set a Human step's `page`: they show one read-only and keep it on save, so a converted step has none unless the pack
carried one. A page comes from the package's config (the authoring skill's `workflows.md`, "A page for the step"), and the packer keeps a step's `page` only when the packed package has `ui`. Add it after section 5's
comparison passes, because a `page` changes the package and the builder raises `minPlatformVersion` to `2027.02`: put
`page: { path: "/…/{{ record_id }}", mode: "redirect" }` on the step in code, and raise `version`. The page needs a module with source and
`ui.contract: 5` (section 6; the `agentflow-ui-module` skill's `task-pages.md`), which a prebuilt module cannot give. Nothing
checks that the module draws the page: `build`, `seal` and `lint` take a `page` on any module, so open it in a sandbox (a `sandbox.json` first, above). The page finds the record the task is about in `state.step.subject` (the `agentflow-ui-module` skill's `task-pages.md`).

## 6. The prebuilt UI module

A draft carries its UI module only as built files, so the project copies `ui/built/` into `package/ui` on every build
(`ui: { prebuilt: "ui/built" }` in `agentflow.app.mjs`). It is not source: do not edit it. `ui/built/` ships exactly
as the draft carried it. Open it before you seal, and check that each `module` launcher entry has a screen behind it.

**A draft's module can be an empty stub.** A draft made without a screen carries a module such as
`function mount() { return () => {}; } export { mount };` (56 bytes, in the module's built file under `ui/built/`): it builds, `pnpm check`
and `seal` accept it, and every person in the audience gets a launcher entry that opens a blank page. The sidebar
then lists none of the app's entities either, as for any package whose module opens (the authoring skill's
`dashboards-and-launcher.md`, "The `launcher` member"), so people reach its records only from a link, search and My Work.
`init --from` prints `warning: the draft's UI module ui/index.js (56 bytes) is an empty stub` when it finds one, and `pnpm build` and `seal` print `warning: the UI module ui/index.js (56 bytes) is an empty stub` (in `warnings` with `--json`) each time, but still build and seal it.
Either replace it with a real module (below, and the `agentflow-ui-module` skill), or remove the `ui` member
and every `module` launcher entry from `config/package-manifest.json`, and `ui: { prebuilt: ... }` from
`agentflow.app.mjs`, then delete `ui/`. Any other `warning:` from `init --from` or `pnpm build` (a launcher icon AgentFlow does not draw, say) names the change to make in `config/`.

To change the module, replace it with source:

1. Write the module's source in the project, with a Vite config that builds it as one ES entry named
   `index.js` ending in `export { mount };`. The starter's `src/module/` and `vite.module.config.ts` are a
   working example: make a project with `agentflow-app init` to copy them from.
2. Add every entry of that project's `dependencies` and `devDependencies` yours lacks, written as there (React,
   the SDK and the kit, Vite and its React plugin, and what the tests use), and its scripts: the `agentflow-ui-module`
   skill's step 1, "Check that the project has a module", lists the files and scripts.
3. In `agentflow.app.mjs`, remove `ui: { prebuilt: "ui/built" }` (the build then uses
   `vite.module.config.ts`), or write `ui: { viteConfig: "<your config>" }`.
4. Delete `ui/built/` and `ui/README.md`, then `pnpm build`.

This is the one change that is meant to alter the package: the module is now yours. The comparison in section 5
compares the module's files byte for byte, so it names them until you run `pnpm build`. Raise `version` before you
seal it.
