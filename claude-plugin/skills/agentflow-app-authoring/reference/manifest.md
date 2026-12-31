# `config/package-manifest.json`

The package's identity, what it needs from the organization, and its parameters. The builder copies these
members into `package/manifest.json` in the platform's order, and adds three of its own.

## The members

Required: `configVersion`, `formatVersion`, `id`, `version`, `name`, `summary`, `publisher`, `license`,
`dataHandling`, `changelog`, `contentLocale`, `minPlatformVersion`, `requires`, `parameters`, `ceiling`, `egress`,
`tests`, and `audience`, `audiencePermissions` or both (below). Optional: `exports`, `suggestedRoles` (`access.md`,
"App permissions"), `ui`, `launcher`, `notifications` and `assistant`.

- A missing member is refused: `package-manifest.json#/egress: missing`.
- Three members are generated: `features`, `objects`, `grants`. Writing one is refused with
  `a member the builder does not take from here`.
- The builder checks that the members are there and that each sentinel in them resolves. It does not check
  what they hold: copy the shapes below.
- This file is not translated, except `launcher`, `exports`, `suggestedRoles`, `audiencePermissions` and the
  `connection` of an `egress` entry. Write sentinels directly: `"@param:app_users"`.

The case desk's manifest, whole (`config/package-manifest.json` in the starter):

```json config
{
  "configVersion": 1,
  "formatVersion": 1,
  "id": "acme/case-desk",
  "version": "0.1.0",
  "name": "Case desk",
  "summary": "Open a case, review it, and approve or reject it.",
  "publisher": { "name": "Acme", "contact": "apps@acme.example", "support": "https://acme.example/support" },
  "license": "Proprietary",
  "dataHandling": {
    "purpose": "Recording cases and their review",
    "storage": "In the organization's AgentFlow",
    "retention": "As long as the organization keeps its cases",
    "privacy": "https://acme.example/privacy",
    "recipients": []
  },
  "changelog": "First release: the Case entity, the Open a case workflow and the Cases screen.",
  "contentLocale": "en",
  "minPlatformVersion": "2026.10",
  "requires": {
    "platformCapabilities": [],
    "entities": [{ "key": "user", "access": "read", "fields": {} }],
    "permissions": [
      { "group": "@param:app_users", "permissions": ["entity.read", "entity.list", "entity.write"] }
    ]
  },
  "parameters": [
    { "key": "app_users", "type": "group_ref", "required": true, "label": "Case desk users",
      "help": "Everyone who opens, reviews and reads cases. Give its members a role with entity.read, entity.list and entity.write: a role does not come from a group." }
  ],
  "audience": "@param:app_users",
  "egress": [],
  "ceiling": { "narrow": {} },
  "ui": { "kind": "module", "entry": "ui/index.js", "contract": 1 },
  "launcher": {
    "entries": [
      { "key": "cases", "label": { "en": "Cases", "vi": "Hồ sơ" }, "icon": "inbox", "target": { "module": "/" } }
    ]
  },
  "tests": []
}
```

`init` keeps the starter's text in `summary`, `dataHandling` (`purpose`, `retention`, `privacy`), `publisher`,
`changelog` and each parameter's `help`. Rewrite all of them for your app: the admin reads them on the setup page.

## Member by member

- **`configVersion`**: `1`, first in the file. It is the version of the `config/` format, not of your
  package. The builder refuses a file without it (`CONFIG_VERSION_MISSING`) or with one newer than it reads
  (`CONFIG_VERSION_UNKNOWN: … 2 is newer than this SDK (0.30.0 reads up to 1); install a newer SDK release`).
- **`formatVersion`**: `1`, the version of the package format.
- **`id`**: `<prefix>/<key>`. The prefix is your package prefix: you choose it. It is 2 to 16
  lowercase letters and digits, starting with a letter. The key is 1 to 40 lowercase letters, digits and
  hyphens, starting with a letter, with no double or trailing hyphen.
- **`version`**: SemVer 2.0 (`1.0.0`). Raise it for every release you seal: `seal` refuses to replace an
  `.afpkg` of the same version that holds other contents (`SEAL_OUT_EXISTS`).
- **`name`**, **`summary`**, **`changelog`**: text the installer reads. Write `changelog` for each release.
- **`publisher`**: `name`, `contact`, `support`.
- **`license`**: a string, such as `Proprietary`.
- **`dataHandling`**: `purpose`, `storage`, `retention`, `privacy` (a URL) and `recipients`: a list of plain
  strings, one for each other party that receives the data, such as `"the model provider"` or `"the email service"`,
  and `[]` for none. They are shown to people as plain text; an object in the list is refused when the
  package is uploaded.
- **`contentLocale`**: the language the package's own text is written in, such as `en`. AgentFlow's pages show the
  names, field and status labels, step actions and rule messages of a package in that one language to everybody.
  These take one text per language: the launcher, an app permission's `label` and `description`, a suggested role's
  `label`, app notices, the emails with buttons (`messageActions`, `message_actions`), `assistant.labels` (the
  assistant's cards only) and your own module.
- **`minPlatformVersion`**: `2026.10`, as the starter carries it, until the package uses something newer. The platform
  version is now `2028.03`. The lowest month for each feature that needs one:

  | The package uses | `minPlatformVersion` |
  |---|---|
  | `ui.contract` 2, `assistant.skills`, the rest of `assistant` (`proposal_ttl_minutes`, `labels`) | `2026.10` |
  | `ui.contract` 3 or 4, `assistant.context_kinds` | `2026.11` |
  | `notifications` or a Notify step, an entity extension, a signing step's decline route | `2026.11` (the builder raises it) |
  | a site that uploads a file through the app's token, with a target | `2026.11` |
  | a site that reads groups, units or identities through the app's token | `2026.11` (every build of that month has them, and so do the last builds of `2026.10`) |
  | a module that calls `computeTiles` (`POST /analytics/tiles/compute`) | `2026.12` |
  | a dashboard or a view with a percentile or a duration measure, or a module that sends one to `computeTiles` | `2027.01` (the builder raises it for a dashboard or a view, not for a module) |
  | a field with `queriedByApp` (either value) | `2027.01` (the builder raises it) |
  | a Human step with a task `page` | `2027.02` (the builder raises it; lint reports `task_pages_platform_too_old` below it) |
  | an entity metric (an entity file's `metrics`), or a dashboard tile that follows one by `metric` | `2027.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a module that reads a record's provenance (`GET …/provenance`) | `2027.04` (the builder does not raise it for a module) |
  | a module that reads a record's activity (`GET …/activity`, which `<agentflow-record-activity>` and `activity.list` do) | `2027.07` (the builder does not raise it for a module) |
  | an entity that declares `document` (the document contract, its own member since `2027.06`) | `2027.06` (the builder raises it; lint reports `platform_too_old` below it) |
  | a Message step (`message()`) | `2027.08` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Agent step with `toolSettings` | `2027.08` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Agent step with `knowledge` or `memory.searchTool` | `2027.08` (the builder raises it; lint reports `platform_too_old` below it) |
  | a workflow tool listed after the workflow whose Agent step offers it, in `ORDER` | `2027.09` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Auto Number step with a `floor` | `2027.10` (the builder raises it; lint reports `platform_too_old` below it) |
  | an `updateEach` whose `expect` sets `each` (each element's own expectation) | `2027.10` (the builder raises it; lint reports `platform_too_old` below it) |
  | a trigger of `kind: "run_outcome"` (a cleanup when a run fails, parks on its access or is cancelled) | `2027.11` (the builder raises it; lint reports `platform_too_old` below it) |
  | code that reads a website chat thread (`GET /app/chat-threads/{thread_id}`) | `2027.12` (nothing raises it: name it yourself) |
  | code that follows a run: `host.realtime.followRun` (with `ui.contract` 7), `follow` on `GET /events/stream`, or `GET /instances/{instance_id}/stream` | `2028.01` (nothing raises it: name it yourself; `build` warns for `ui.contract` 7 below it) |
  | the channel thread's new names: a Message step's `channelThread`, `trigger.channel_thread_id`, `workflow.sender.channel_thread_id`, a Message step's `output.channel_thread_id` or `output.channel`, a `message.*` trigger's `properties.channel_thread_id`; the thread a new one continues, `trigger.continues_channel_thread_id` (`trigger.events[i].` too) or a `message.*` trigger's `properties.continues_channel_thread_id` | `2028.02` (the builder raises it; lint reports `platform_too_old` below it) |
  | a `connection_ref` parameter with `"multiple": true` (a set of connections) | `2028.02` (the builder raises it; lint reports `platform_too_old` below it) |
  | a `connected_app` trigger on `message.thread_closed` (a conversation's close) | `2028.02` (the builder raises it; lint reports `platform_too_old` below it) |
  | an agent's `document_scope` (a source on any entity) | `2028.02` (the builder raises it; lint reports `platform_too_old` below it) |
  | an app permission (`config/app_permissions/<key>.json`) or `suggestedRoles`, and so anything that names one (a Human step's permission candidate, a start access); an entity grant to a permission, `audiencePermissions`, a view's `audience`, a field's `recommendedReaders`, a rule or stage move testing `holds_permission` or `is_app_run` | `2028.02` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Agent step with `agentRef.narrowing.documents` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a Human step with `messageActions` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | an entity's `work.message_actions` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Agent step with `attachments` (the files it sends) | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | an Agent step's tool that `requires: "private_sender"`, or a read of `workflow.sender.place` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a Message step with `choices` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a read of a website chat message's `channel_data.captured` or `channel_data.capture`, in a trigger or a step | `2028.03` (the builder raises it, except under an input that copies the event's `properties`; lint reports `platform_too_old` below it) |
  | an agent's `profile.relationships`, or `relationships` on an Agent step | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | an entity with `record_page` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a relationship with `identity` or `end_match`, or a relationship step that finds links, names one by `link` or names an end by `endKey` | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |
  | a relationship's `views` or `metrics`, or a tile, a trigger or a Start step over its links | `2028.03` (the builder raises it; lint reports `platform_too_old` below it) |

  The month tells a deployment the feature is there only for these: the decline route (`2026.11`), the tiles
  operation (`2026.12`), the percentile and duration measures and `queriedByApp` (`2027.01`), a Human step's task
  page (`2027.02`), entity metrics (`2027.03`), the record provenance operation (`2027.04`), the document contract as
  the entity's own member (`2027.06`), the record activity operation (`2027.07`), and the Message step and an Agent
  step's `toolSettings`, `knowledge` and `memory.searchTool` (`2027.08`), the install order of workflow tools
  (`2027.09`), an Auto Number step's `floor` and an `update_each` step's `expect.each` (`2027.10`), a run-outcome trigger
  (`2027.11`), following a run (`2028.01`), and an Agent step's
  `agentRef.narrowing.documents` (`2028.03`). Every other row shares its month with
  deployments that lack the feature, so the deployment takes the month and then does this with the package:

  | A package of `2028.03` with | A deployment that reports the month without the feature |
  |---|---|
  | a Human step's `messageActions` | takes it and sends no buttons |
  | a Message step's `choices` | takes it and sends the text alone, with no buttons and no list |
  | an Agent step's `attachments` | takes it, and the agent answers as if there were no file |
  | a read of a website chat message's `channel_data.captured` or `channel_data.capture` | takes it; the value is never there, so a filter on it never matches |
  | a step that finds links | takes it, and the step fails in every run |
  | an Agent step's own `relationships` | some refuse it as `PACKAGE_BODY_INVALID`; others take it and run the step without the tool |
  | a tile, a trigger or a Start step over a relationship's links | takes it at upload and refuses the install, with a message that does not say why |
  | an entity's `work.message_actions` or `record_page`, a relationship's `identity` or `end_match`, the relationships an agent lists | refuses it as `PACKAGE_BODY_INVALID` |
  | a step that names a link by `link` | refuses it as `workflow_invalid` |
  | a view or a metric of a relationship's links | refuses it as `PACKAGE_MANIFEST_INVALID` |
  | a `private_sender` tool, or a read of `workflow.sender.place` | refuses it |
  | the document fields of a required package's entity | refuses it as a field the release does not export |

  `2028.02` is shared in the same way by an agent's document scope, the channel thread's
  new names, connection sets and app permissions (with each member above that names one): a deployment whose build has the document scope alone reports `2028.02`, takes
  a package with the new names or a `multiple` parameter, and then fails it (a Message step there names no thread, and
  `multiple` is refused as `PACKAGE_MANIFEST_INVALID`). Install such a package only on a deployment whose build has
  the rename, or the sets. Such a deployment reports the same month, so it takes the package and then
  refuses the member by its schema (`manifest_invalid` at lint, `PACKAGE_MANIFEST_INVALID` at upload), or refuses the
  call a route lacks, and not as `platform_too_old`. The month still keeps out deployments before it, which is all
  `minPlatformVersion` can do for those. A package
  newer than the deployment is `platform_too_old` at lint and `PLATFORM_TOO_OLD` at upload.
- **`requires`**:
  - `platformCapabilities`: `[]`.
  - `packages`: the other packages this one builds on, each `{ "id", "range", "access" }`. `range` follows Rust
    semver: comparators separated by commas, as in `">=0.2.5, <1.0.0"` (a space-separated `>=0.2.5 <1.0.0` is refused
    at build). Leave it out when there are none. See "Depending on another package" below.
  - `entities`: the platform entities the package uses, each `{ "key", "access": "read", "fields": {} }`.
    The keys are `user`, `group` and `org_unit`. List `user` when a field refers to people, and `org_unit` when a
    field refers to units or work is assigned to units. List `group` when a field refers to Groups, and
    with `{ "name": "text" }` when a screen reached through the app's token reads a group's name or members, beside
    `user` for the members' names. `lint` reports an
    entity that is used and not listed, and one that is listed and not used (`requirement_undeclared`,
    `requirement_unused`), but never the second for a package with a `ui` module, since lint cannot see what the
    module reads. A built-in `user`, `group` or `org_unit` that only a body uses needs no entry for
    `requirement_undeclared`, but a workflow step that reads one is judged against its entry (`ceiling_uncovered`). A package with no module cannot list an entity only its standalone site reads: lint calls it
    unused and `deploy` is refused (the release skill's `lint-problems.md`).
    - **What the admin sees.** Each listed entity is a row on the setup page, `Entity <key>` (`Entity user`), with the
      hint `An entity user of your organization`, followed by `with the fields name (text), email (text)` when you
      list fields. It is a binding with an optional picker, not a question: with nothing picked, `user` resolves to
      the built-in Users entity (its key is `user`), and the row is satisfied. Say so in the admin message when
      the admin may wonder (`admin-message.md` in the release skill).
    - **`fields` decides what the app is told about people.** Under the app's ceiling (the app's own token, as a
      standalone site calls) a person's name is told only while `user` is listed with `name`, and the email only
      with `email`; with `fields: {}` a label beside a record, a task's assignee, a comment's author and the `@`
      menu come back empty or refused. List `{ "name": "text" }` for any screen that shows people by name, and
      `"email": "text"` when it shows or searches by address (a module embedded in AgentFlow calls as the person
      and is not cut; `pitfalls.md`). Setup also checks that the organization's entity has each field you list, at
      that type (a miss is a blocked row, `APP_REQUIRED_OBJECT_INCOMPATIBLE`), so list a field only at its type:

      | Key | Fields, with the type to list |
      |---|---|
      | `user` | `name` and `email` (`text`), `is_active` (`boolean`), `gender` (`enum`) |
      | `group` | `name` and `description` (`text`), `member_count` (`number`) |
      | `org_unit` | `name` and `code` (`text`), `parent` (`reference`), `archived` (`boolean`) |

      Through the app's token a group's or a unit's answer carries only the fields listed, and a group's members only
      while `user` is listed too. A unit search (`q` on `GET /units`) needs `name` and `code`; `include_archived`
      needs `archived`. The `agentflow-ui-module` skill's `records-api.md` ("People, groups and units") has the calls.
  - `permissions`: for each group parameter whose members **sign in and use the app**, the coarse permissions
    they need: `{ "group": "@param:…", "permissions": ["entity.read", "entity.list", "entity.write"] }`. Add
    `entity.delete` if they delete records. A role does not come from a group, so say in the
    parameter's `help` that its members need a role with these permissions. This is a **check, never a grant**:
    setup warns about the people in the group who lack a permission, and nothing more. Only people are read, so
    it says nothing about a service principal. **Nothing compares the list with the grants**: not the builder (it
    checks the shape: a declared `group_ref` parameter, each named once, permission slugs), not `lint` (it has no
    rule on `requires.permissions`), not setup (it reads the roles of the group's people, never the grants). A group with a grant
    that is not listed here, or a listed group whose grants do not need what you listed, is silent. Keep the two in
    step yourself: list `entity.delete` for a group whose grants delete, and list a group only when its members
    sign in. A group with no grant still belongs here when its members sign in. **Do not list the automation group**: nobody in it signs in. The principal's role (`entity.read`, `entity.list`, `entity.write`
    as its steps need) goes in the principal parameter's `help`.
    A suggested role may carry any permission listed here beside the package's own (`access.md`, "App
    permissions"). A grant to one of the package's permissions needs no entry: a suggested role may carry what its
    operations need anyway, and setup compares those grants with the holders' roles itself ("Grants to the package's
    own permissions").
- **`parameters`**: a list of `{ "key", "type", "required", "label", "help" }`, and for a `number`, `text` or
  `enum` parameter also `default`, and `options` (a list of strings) for an `enum` (below).
- **`audience`**: `"@param:<group parameter>"`, the one group of people the app is for. It decides three things and
  grants nothing: whether the app has a row in a person's sidebar and its entries as tabs, whether its module opens for
  them (otherwise AgentFlow says they are not assigned), and whether a call made with the app's own token, by
  a standalone site that signed them in, is admitted (`403 APP_NOT_ASSIGNED`). What a person can read or write
  is decided by the grants, so someone in the audience without a grant opens an app with no records in it.
  **The reverse is silent too: a group that holds grants but whose members are not in the audience gets no app
  row in the sidebar and no module** ("not assigned"), though the grants are there. When the module opens, the
  Records page does not list the app's entities to them either: an app with its own pages is reached only through its
  entries, for everyone (`dashboards-and-launcher.md`, "The `launcher` member"), though a record still opens from a
  link, search and Home. `lint` does not warn about any of this: it has no rule that compares the audience with
  the groups that hold grants. The only warning is on the
  admin's setup page, at install time: each group parameter's item says `members_outside_audience` (a count and up to
  20 names) for the chosen group's active people who are not in the audience group. It never blocks, and it sees
  the groups the admin chose, not your design, so check the design yourself, group by group, and say in each group's
  `help` that its members must also be in the audience group. The exception is the automation group: its dedicated
  account is not a user and is never in the audience, so setup's `members_outside_audience` on it is harmless.
  Membership is direct: a group does not contain other groups, so a lab manager is in the audience only when
  they are a member of the audience group itself. With several role groups, choose one of two shapes:
  - **A group of its own** (here `app_users`; in the starter that name is both the audience and the holder of the
    grants, so this shape adds a separate group beside the role groups) that carries no grant. List it in
    `requires.permissions` with the permissions every user needs (`entity.read`, `entity.list`, `entity.write`):
    it is the one group that holds them all, and setup checks the roles of its members, not grants. It holds
    everyone who uses the app, whatever role groups they are also in. The admin puts each person in it as well
    as in their role group; say so in the `help` of every role group. A group with no grant cannot collide with
    the others (below).
  - **One of the role groups**, the one every user belongs to (for example Staff, when managers are also
    staff). Then every other role group's `help` must say its members are in that one too: a person in only
    the other group does not see the app.

  **An app for the whole organization.** The audience is still one group, or the holders of a permission
  (`audiencePermissions`, below): a packaged app cannot be open to everyone. Make the audience parameter's `help` say "a group that holds everyone in the organization who uses
  the app (all staff)". Give the records to `{ "kind": "everyone" }` grants (`access.md`). Someone outside that
  group still holds the Everyone grant and reaches the records in AgentFlow's own pages, but sees no app entry
  and no module.
- **`audiencePermissions`**: the package's own permissions whose holders are in the audience, beside the group
  `audience` names: `["${app_permission:case_approve}"]` (`access.md`, "App permissions"). A person is in it when one
  of their roles, their own or one given to a group they are in, carries a permission listed; only the permissions
  listed count, never every permission of the app, so one given only so someone is asked at a Human step does not
  open the app. It decides the same three things `audience` does and grants nothing. **Prefer it to a group
  parameter** for a new app: who opens the app is then decided where roles are edited, beside what the roles let
  them do, and the admin who installs it chooses no group. The catch is day one: nobody holds a permission on a fresh
  install, so an app whose only audience is its permissions opens to nobody until a role admin gives a role that
  carries one. Setup lists that (`no_permission_holder` on the item "Who may open the app") without blocking the
  install, and a `suggestedRoles` entry that carries the permission is the admin's one-step fix: always suggest one.
  Keep `audience` beside it when someone must use the app before roles are given. One to 64 entries, none twice,
  none of a permission the package ships `deprecated`; `build` refuses the rest at `/audiencePermissions/<i>`, and
  raises `minPlatformVersion` to `2028.02`.

  **Moving an installed app off `app_users` takes one release.** Drop `audience` and the `app_users` parameter, add
  `audiencePermissions` (and a suggested role that carries it), and ship. AgentFlow does not cut the group off: the
  upgrade's plan says the group is *carried* and how many hold the permission today, and the installation keeps the
  group in its audience beside the holders. The installed app's page lists it, and needs attention, until an
  administrator gives the role and drops the carried group there; nothing drops it on its own. A later release that
  names a group `audience` again makes the group an ordinary audience. Do not split the move into two releases (add
  the permission, then drop the group): the second release would cut the group off at once, before anyone checked
  that roles were given. Do not keep `requires.permissions` entries for a group parameter you dropped. Move the
  group's entity grants to the permission in the same release: AgentFlow carries them the same way (`access.md`,
  "Moving an installed app off a group parameter").
- **`egress`**: the hosts the package reaches, each `{ "host", "purpose" }`. `[]` for none. A
  package that reads an ERP, or sends and receives email, through a connection the admin chooses cannot name the
  host, so an entry may instead be
  `{ "connection": "${param:erp}", "purpose": "Reading the ERP's records" }`: the package reaches the hosts of
  whatever connection the admin binds to that parameter, and setup shows the admin each concrete host to approve
  when the app is installed. Setup admits the connection's hosts for any use through that parameter (sources,
  Integration steps), including a host the connection reports later. Write it with `${param:…}`; the builder
  writes `@param:erp` and refuses a parameter that is not a `connection_ref`. Email goes through whichever email
  provider the admin connects, so name the parameter an Email step or an email trigger uses by connection, for
  example `{ "connection": "${param:mail_connection_id}", "purpose": "Reading and sending mail through the chosen
  connection" }`, and write no provider's host: an app that lists one provider's host is refused at setup once the
  admin points it at another, and `lint` warns `email_egress_not_by_connection`. Lint still wants a literal `host`
  entry for a Webhook step's URL.
- **`ceiling`**: `{ "narrow": {} }`, as the starter has it.
- **`mcp`** is not a member any more. Do not write it: the builder refuses a `config/package-manifest.json` that has
  one, and `lint` reports `manifest_mcp_removed` on a package that still carries it. To ship a workflow switched on
  as a tool for agents, MCP clients and A2A clients, set `tool_enabled` on the workflow itself (`workflows.md`,
  "Shipping a workflow as a tool").
- **`tests`**: `[]`.
- **`ui`**: only when the package ships a UI module: `{ "kind": "module", "entry": "ui/index.js",
  "contract": 1 }`, as the case desk has it, or `"contract": 2` for a module that calls `host.assistant`, or `"contract": 3` for one that calls `host.signing`, or `"contract": 4` for one that sends a list of items to the assistant or calls `host.assistant.open`, or `"contract": 5` for one that calls `host.tasks` or uses `<agentflow-task>` to work a Human step's task page, or `"contract": 6` for one that calls `host.files` to preview files, or `"contract": 7` for one that calls `host.realtime.followRun` to follow a run as it happens (with `minPlatformVersion` `2028.01`, which the follow needs; the contract has no month of its own). Then `pnpm build` builds the module into `package/ui` with Vite (the starter's
  `vite.module.config.ts`). `contract` is the host contract the module was written for, not the contract version
  of any object: 1 to 7 (3 adds `signing`, 4 the assistant's item list and `open`, 5 `host.tasks`, 6 `host.files` and 7 `host.realtime.followRun`, and an AgentFlow built before contract 3, 4, 5, 6 or 7 refuses a package that declares it, as `manifest_invalid` at lint and `PACKAGE_MANIFEST_INVALID` at upload). A package with a task `page` and `ui.contract` 5 names `minPlatformVersion` `2027.02` for the page; the contract has no month of its own. Declare 2 when the module calls `host.assistant` (it tells the assistant which record is
  open). **No platform version and no route tells a build that reads contract 2 from one that does not**:
  both report platform `2026.10`, so leave `minPlatformVersion` at the month the package already needs. An
  AgentFlow built before contract 2 refuses the package at `lint` and at upload, as `manifest_invalid` at
  `manifest.json` (it does not say `platform_too_old` and does not name `ui.contract`). AgentFlow reads
  contract 2 from its release `v0.4.0` (AgentFlow's own tag, not the SDK's `sdk-v0.4.0`). To find out whether a deployment knows it, run `lint` with `"contract": 2` and then
  with `"contract": 1`: if only 1 passes, the deployment predates contract 2, so declare 1. An installed version cannot be replaced by a lower one, so once
  an organization has installed a contract-2 package it cannot go back to an AgentFlow that knows only contract 1. Leave it out, and every `module` launcher entry, when there is no module.
- **`launcher`**: see `dashboards-and-launcher.md`.
- **`notifications`**: only when the app's workflows tell people about a record: `{ "kinds": [ … ] }`, each kind
  `{ "key", "label", "title", "body"?, "open"?, "default_channels"? }`, at most 50. A package that declares it, or holds
  a `notify` step, needs platform `2026.11`; the builder raises `minPlatformVersion` to that month for you, and an earlier
  November build refuses the member. The words, the placeholders and the limits are in `notifications.md`.
- **`assistant`**: only when the package wants a different card lifetime. `{ "proposal_ttl_minutes": 15 }`
  is the longest, in minutes (a whole number from 1 to 1440), that a confirmation card for one of the app's
  records stays pressable. A card touching records of several apps takes the shortest lifetime among them.
  An upgrade changes new cards only. A deployment without the member refuses it, so set `minPlatformVersion`
  as the table above says. `labels` names your entities and their fields for the assistant's cards in
  other languages: `{ "vi": { "task": { "name": "Công việc", "fields": { "due": "Hạn" } } } }`, a locale, then
  an entity's local key, then its `name` and a label per field key (1 to 80 characters). The builder refuses
  an entity or a field the package does not build. A person whose language the package names its records in
  sees those names on a card, a regional tag such as `vi-VN` falls back to `vi`, and any name left out keeps
  the entity's own. Cards are the only place they appear today: the record pages keep the entity's names.
  `skills` lists the package's own skills the organization's assistant should be able to load, by key
  (`"skills": ["create_team"]`, the name of a `.SKILL.md` file in the config's `skills` folder without its
  extension, distinct, at most 32). On install each is added to the assistant as an on-demand skill; a skill you leave out
  stays with your own agents. Write each description for the assistant, not for a package agent: what the
  person asks, and what the skill settles (see `agents-and-skills.md`). An admin can take a skill off the
  assistant, and an upgrade respects that. The builder refuses a key with no skill file.
  `context_kinds` declares the kinds of item the module attaches to a question, each explained by one of those skills
  (`{ "board-layout": { "skill": "board_layout" } }`, at most 16; `agents-and-skills.md`). The builder refuses a kind whose
  skill `skills` does not list. A deployment without it refuses the member, and the module that sends the kind declares `ui.contract` 4.

## Parameters

A parameter is anything that differs per organization. The installer fills them in. Its `type` tells the
builder where it may be used; a parameter used for the wrong purpose is refused (`ghost is not a group_ref
parameter`).

| `type` | Holds | Used by |
|---|---|---|
| `group_ref` | a group | a grant's `principal.id`, a workflow's `restricted(...)`, an `in_group` test, a group assignee, `audience`, `requires.permissions` |
| `user_ref` | a person | a `user` assignee |
| `unit_ref` | a unit | a `unit` assignee's `anchor.unit_id`, a grant scope anchored at a unit (`access.md`, "Units"), a step's `destinationUnit` (`steps.md`, "The unit a created record is filed in") |
| `service_principal_ref` | a service principal | a workflow's `servicePrincipal(...)` run-as |
| `connection_ref` | a connected account, such as an email provider's or HubSpot's; may declare `category` (`crm`, `database`, `data_warehouse`, `file_storage`, `email`, `erp`, `messaging`) | an email step's connection (`email`), an integration step's `connection` (`crm`, `erp`; the category is required), a `connected_app` trigger (`crm`, `email`, `erp`, `messaging`), a Message step's `connection` and a conversation's `channel` (`messaging`, which setup also binds to an email connection, so one `messaging` parameter is an email app's mailbox), an entity's `source` (`crm`, `erp`) |
| `secret_ref` | a stored secret | a webhook step's `auth.secretId` |
| `sla_policy_ref` | an SLA policy | a deadline clock's `sla_policy` |
| `escalation_policy_ref` | an escalation policy | a deadline clock's `escalation_policy` |
| `text` | a string | values read by `readParameters` (a chat app's channel id a Message step sends to, say), an agent's model, a schedule's timezone |
| `number`, `enum` | a number; one of `options` | values read by `readParameters` |

**A `connection_ref` may hold several connections** with `"multiple": true`, so one workflow serves every channel
the admin binds: `{ "key": "channels", "type": "connection_ref", "category": "messaging", "multiple": true,
"required": true, "label": "Channels" }`. The admin picks one connection or several, and `required` means at least
one; emptying the list removes the value. Only a `connected_app` trigger's `connection` and a Message step's
`connection` take one: the trigger listens to every connection, and the step sends on them. An Email step, an
Integration step and a source take one connection, so `pnpm build` refuses a `multiple` parameter there, and
`lint` does too (`connection_set_not_accepted`). The package needs `minPlatformVersion` `2028.02`, which the builder
writes (`platform_too_old` below it). `multiple` is written only as `true`, and only on a `connection_ref`.
A release may make an existing single `connection_ref` `multiple`: an upgrade carries the connection the
installation holds as a list of that one. A Message step's set is written in the order a trigger's set is stored
(by provider, then account), so the admin reordering the same connections changes nothing installed.
Setup judges each connection the admin picked, and names a problem with one by its place in the list
(`set_member`); a `{ "connection": "${param:channels}" }` egress entry covers the hosts of every one.

A parameter that holds an agent's model or access group must be `required: true` (`lint`:
`agent_parameter_optional`). The values an admin gives each type, and where to find an id, are in the release
skill ("The parameters file"). A parameter you leave out of `parameters.json` is answered by the admin on the
setup page.

Choose them this way:

- **The audience group**: everyone who uses the app (`app_users` in the case desk). With several role groups, see `audience` above.
- **One group per role** that needs organization-wide access, such as creators or admins. There is no admin
  bypass: an admin reaches records only through a grant.
- **For workflows a trigger starts** (nobody starts them by hand): a `service_principal_ref` they run as, and a
  `group_ref` that holds it, so rules, movers and grants can let the workflow's writes through (`workflows.md` names them
  `automation_principal` and `automation_group`). Workflows people start run as the person and need neither
  (`workflows.md`, "Who a workflow runs as"). Say in the group's `help` that it holds the service principal and no one else: setup
  counts the principal as a member of a group used only for grants and for rules or stage moves that test membership.
  If setup still reports the group empty (`group_empty`) with the principal in it, see `pitfalls.md`, Rules, "The automation group cannot be set up with only the service principal in it".
- Write each `help` for the installer: what to choose, and the role its members need.
- Two group parameters that each carry a grant on the same entity must be answered with different groups: the
  setup page refuses one group for both (`APP_GRANT_RECIPIENT_COLLISION`). Say so in each one's `help`, naming the
  other, and that members may overlap (`pitfalls.md`, Access).

## Depending on another package

A package may read entities another package installs, such as the ERP records of `rfx/erp-core` (its entities and
their fields are listed in `apps/erp-core/README.md`). Three things carry that. An Integration step is not one of
them: it reaches the ERP through its connection parameter (`steps.md`, "A vendor bill"), so an app that only writes
or reads bills that way requires nothing of erp-core. With no `ui` module, lint reports a `requires.packages` entry
that no `${dep:…}` names as `dependency_unused`.

**`requires.packages`** lists each package, and the builder passes it through as written:

```json
"requires": {
  "platformCapabilities": [],
  "entities": [],
  "packages": [
    { "id": "rfx/erp-core", "range": "^1.0.0",
      "access": { "entity:purchase_order_line": { "access": "read", "fields": ["qty_ordered", "qty_received"] } } }
  ]
}
```

`access` maps each entity you use, written `entity:<key>`, to `{ "access": "read" | "write", "fields": [...] }`
(a plain `"read"` is refused). **`fields` must name every field of that entity the package's workflows and triggers
read**: a field a step names in a body, a filter or a sort, a search's `fields`, a bound form's fields, and what a
record trigger's filter, input mappings and group key read. The ceiling bounds what the app's screens and the runs it
launches may reach, and the runs its own automation starts: a record or connected-app trigger, a schedule and a work
escalation of its workflows. Such a run meets the same ceiling as a launched one, so a field it names that `fields` does
not list parks the run (`field_not_readable`), an entity or an operation the entry does not cover fails it
(`APP_CEILING_DENIED`), and a field it reads any other way is left out of the record. A record trigger's filter and
mappings read the record cut the same way, so a field you did not list reads as absent there. `lint` checks the
declaration: it reports a field that is missing as `ceiling_uncovered`, at the step or the trigger member that names it,
so list a field before a workflow uses it. `fields: []` is for a package that names none; the access level alone does
not cover a named field, and `read` covers reading while `write` also covers create and update. An Entity Relationship step that writes a link needs `write` on both ends of its relationship. One that only finds links needs `read` on both. When the relationship has an `end_match`, a create by `endKey`, and an update or a retire by `link` of a link made by `endKey`, need `write` on the start and only `read` on the end, with the fields of the `end_match` listed. A link made by `end` needs `write` on both, and only the run finds out (`APP_CEILING_DENIED`). The id is
`<prefix>/<name>`: a prefix of 2 to 16 lower-case letters and digits, then a name of lower-case letters, digits and
single hyphens.

The same holds for the organization's entities in `requires.entities`: a field a workflow names on one is listed in
that entry's `fields`, the built-in `user`, `group` and `org_unit` included: a step that gets, searches or lists one
needs its entry, and every field it reads of one listed there. A package of your own
entities needs nothing declared: they are covered whole, less `ceiling.narrow`.

**The document of another package's record.** When the required package's entity declares `document`, its seeded fields
(`work.md`, "The fields work seeds") are listed in `fields` like any other:
`"fields": ["name", "document_file", "document_status", "document_page_count"]`. `write` on the entry lets the app set
`document_file`; the other two stay the platform's. List `document_status` beside `document_file`, or the app cannot
tell when the file has been read. This needs platform `2028.03`, and the builder does not raise the month for it: write
`"minPlatformVersion": "2028.03"` yourself, or lint reports `platform_too_old`. The first reading replaces what the
entity's `extract_fields` held, so set the file first, wait for `document_status` to become `ready`, and only then write
your own values. No step waits for that: save the other record's id on your own record first, set the file as the first
workflow's last write, and let a record trigger on the other package's entity start the second. (Set the file earlier and
the reading may end before your record names the other one, so the second workflow finds nothing and does not run again.)
It starts for every record of that entity, so begin the second workflow with a search for your own record that names this
one, and end when there is none:

```json
{ "workflow": "after_reading", "kind": "entity_record", "config": {
  "entity_id": "${dep:rfx/erp-core#entity:contract}", "change_kind": "updated",
  "filter": { "and": [
    { "in": ["document_status", { "var": "event.changed" }] },
    { "in": [{ "var": "document_status" }, ["ready", "failed"]] }
  ] },
  "input_mappings": [{ "from": "event.document_status", "to": "document_status" }] } }
```

**`${dep:<package id>#entity:<key>}`** names one of its entities, wherever the package takes an entity reference:
a reference field's `target_entity_id`, and a source's `ref` and `lines.entity`. The builder writes
`@dep:<package id>#entity:<key>`, and refuses one whose package is not in `requires.packages`. The key follows
the entity key rule (no hyphen); the hyphen belongs to the package id only.

```json
{ "key": "po_line", "type": "reference", "target_entity_id": "${dep:rfx/erp-core#entity:purchase_order_line}" }
```

The builder has no copy of the other package, so it cannot tell whether that package exports the key, or what
fields the entity has. A source that writes into a required package's entity is not checked against its fields
either. Setup checks the export and the range when the admin installs.

**`exports`** is the reverse: the entities this package offers its dependents, a list of `${entity:<key>}`,
written `entity:<key>` in the manifest. The builder refuses a key that names no entity of the package, and one
listed twice. A view or a metric of a relationship's links stays in the package and cannot be listed either. Leave it out for `[]`. **Exporting grants no access**: a dependent's person reads the records through
the grants the base package gives its own groups, and the dependent's `access` only declares what the package
itself will reach.

## Building on another package

The syntax above says how to reach another package's entities. This is how to use them. It holds for any package
that exports entities; the parts for a sourced package and for `rfx/erp-core` follow.

**Keep your own data in your own entity, pointing at the other package's record.** A dependent adds fields to
another package's record only through an extension of a sourced entity (below, and `entities.md`), and writes its
records only with `access: write` (below), which creates and updates but never deletes.
For data that is not in the ERP it declares its own entity with a reference to the record it is about, and holds its
own fields there: notes, scores, approvals, anything the base package does not carry. For example, a review on each
purchase order line:

```json
{
  "key": "line_review",
  "name": "Line review",
  "fields": [
    { "key": "line", "label": "PO line", "type": "reference",
      "target_entity_id": "${dep:rfx/erp-core#entity:purchase_order_line}", "on_target_delete": "clear" },
    { "key": "score", "label": "Supplier score", "type": "number" },
    { "key": "approval", "label": "Approval", "type": "enum",
      "enum_values": [{ "value": "pending", "label": "Pending" }, { "value": "approved", "label": "Approved" },
                      { "value": "rejected", "label": "Rejected" }] },
    { "key": "notes", "label": "Notes", "type": "text" }
  ],
  "display_field": "notes",
  "create_form": { "name": "Line review", "schema": { "type": "object", "properties": {
    "line": { "type": "string", "format": "entity",
              "x-entity": "${dep:rfx/erp-core#entity:purchase_order_line}", "x-entityField": "line" },
    "score": { "type": "number", "x-entityField": "score" },
    "approval": { "type": "string", "x-entityField": "approval" },
    "notes": { "type": "string", "x-entityField": "notes" } } } }
}
```

with `requires.packages` naming `rfx/erp-core` and `entity:purchase_order_line` in its `access` (above), and the
entity's own `access` block for the people who write reviews. People create and edit these records like any other; the
other package's records are left alone.

- **Who sees the other record.** Your package reaches what its `access` declares. A person opens the linked record only
  through a grant on that entity: the ones the other package gives its own groups, so the people who use your app must
  also be in that group (for `rfx/erp-core`, its ERP readers), or one the admin adds for your users' group, `read` and
  `list` on the entity's Access card. That holds for filing too: the reference field's picker lists the other entity's records as the
  person, so someone who cannot read that entity picks nothing (the write itself checks only that the id exists).
  Either way everyone who files a record of yours that points at the entity reads **the whole entity**, every record of
  it and not only those that concern them: "anyone in the organization may file" then means "anyone may read the base
  entity". If that is too much, let only the readers file, and say so in the `help` of the parameter that names your
  users.
- **A workflow a trigger starts reads it as its service principal**, and two things must hold. The `access` entry
  names the entity (`read` is enough) and the fields the workflow reads. The run is bounded by what the manifest declares
  as well as by its service principal's access (a field the entry does not list parks it or reads as absent); `lint`
  checks the declaration (`ceiling_uncovered`). And the
  principal holds a grant on the entity, which your grants cannot give: the other package grants its own groups, and
  Everyone never covers a service principal. The admin therefore adds **the principal itself** to that group (`rfx/erp-core`'s
  ERP readers), or gives your automation group a `read` and `list` grant on the entity on its Access card. Putting
  your automation group into the other package's group does nothing, since a group never holds another group.
  Say which in the principal parameter's `help`. Without it a step that reads the record is blocked
  (`STEP_ACCESS_BLOCKED`: grant it, then resume the run), and a record of yours whose formula reads through a
  reference to it reaches the run with none of its fields, so a decision takes its default branch (`pitfalls.md`,
  "A workflow's decisions take the default branch").
- **Writing the other package's records.** `"access": "write"` lets your package create and update records of an
  export, never delete them: delete is never granted through `requires`. A person still needs the other package's
  grants to do it, and the owning package's rules and stage models still apply to the write. Prefer your own entity
  unless the other package means its records to be written by dependents.
- **Install order.** The other package is installed first, or in the same install. Setup refuses a range it does not
  meet and an entity it does not export.

**When the other package fills an entity from a synced stream** (a `source`: ERP records, CRM contacts):

- Its records are written by the sync alone, so `"write"` access to it does nothing for a workflow, and a plain field
  you added to it would stay empty. To fill some of its records yourself from a stream, with an entity source, see
  "A source on another package's entity" below. A field that is filled from the ERP's custom fields is an extension (below); data that is not in
  the ERP goes in your own entity with a reference.
- Do not declare a second source for a stream it already maps. The platform allows it, but every record is then synced
  and stored twice and the two copies are unrelated.
- A provider's custom fields (Odoo `x_…`) are read as `custom.<key>` in a source, and the organization maps each key
  on the ERP connection first. An admin maps an ERP field to a key, on a record's header or on its lines, in the
  connection's Custom fields, and setup refuses a connection that does not map a key your source reads
  (`custom_field_not_mapped`) or maps it with a type the entity field cannot hold (`custom_field_type_mismatch`).
  That is for **your own** sourced entity (`entities.md`, "A source").
- **A custom field on another package's record is an extension.** To add a vendor's risk rating to `rfx/erp-core`'s
  vendor, write `config/entity_extensions/<key>.json` (`entities.md`, "An extension"): it adds the field to that
  entity and copies it from the `custom.<key>` of the ERP record, and the base package is never changed. Your package
  needs `rfx/erp-core` in `requires.packages` with an `access` entry for the entity (read is enough), and setup refuses
  a connection that does not map the key. Give your own sourced entity on the same stream only when you need a record
  of your own, not a field of the base package's.
- If the other package flags a record the provider deleted instead of trashing it (`rfx/erp-core` sets
  `deleted_in_erp`), your references keep working; `on_target_delete: "clear"` only matters for a record it trashes.

**`rfx/erp-core` in particular.** Read `apps/erp-core/README.md` in the SDK for its twelve entities and the fields of
each before you design a reference to one. An entity the README does not list is not there: it has no customer, for
one, and its only party is `vendor`. Never stand a vendor in for a customer; keep such records in an entity of your own
and ask the AgentFlow team for the entity in `rfx/erp-core`. A standard ERP field it does not map yet belongs in
`rfx/erp-core` itself too, as a minor release every app then gets: ask for it rather than mapping it in your app. It
never renames or removes a field within 1.x, so `"range": "^1.0.0"` is safe. `steps.md`, "A vendor bill", has the write
of a draft bill back to the ERP. **A package that requires `rfx/erp-core` can be tested in a sandbox**: give `sandbox.json` a
`sandbox_erp` connection (an ERP connection that calls no ERP), erp-core's sealed file in `dependencies` (which
`deploy --sandbox` uploads before your package), and erp-core's answers as `@` references in
`install.decisions.parameters["rfx/erp-core"]` (`"erp": "@connection:erp"`, `"erp_readers": "@group:<key>"`). The
connection reads nothing by itself: a test injects the ERP records it needs with `sandbox records-in`, reads the
draft bills the app wrote with `sandbox records-out`, and makes a bill read back posted, cancelled or gone with
`sandbox record-status` and `sandbox record-remove`. To run against a real Odoo instead, declare an `odoo`
connection, whose drafts are real and stay in Odoo. The release skill's `sandbox-json.md` ("Connections" and
"Dependencies") and `sandbox-testing.md` ("Testing an app on `rfx/erp-core`") have the details.

## What the builder adds

- `objects`: every object the build makes, as `{ key, kind }`: each entity with its fields, views and form
  (in `entityOrder`, else sorted), then skills, agents, workflows (in `ORDER`), triggers, actions, dashboards.
- `grants`: the entities' grants, then each workflow's start grants.
- `features`: `{}`. `exports` is `[]` unless you list some.

## A source on another package's entity needs write access

An entity source (`entities.md`, "A source on another package's entity: fill its records") fills records of an entity
the other package owns, so the package's `requires.packages` entry for that package must declare write access to the
entity, with every field the source touches:

```json
{ "id": "rfx/standard", "range": "^1.0.0",
  "access": { "entity:vendor": { "access": "write", "fields": ["name", "inactive"] } } }
```

- **`fields` lists every field the source maps** (each key of `fields`, and of `lines.fields`), **matches on**
  (`match_key`) **or flags** (`on_delete.flag`). A key outside the list is refused at `/fields/<key>`, a `match_key`
  item at `/match_key/<index>`, and the flag at `/on_delete/flag`.
- **`"read"` is not enough:** an entity source whose entry is `read`, or has no entry, is refused at `/entity`. A lines
  entity that belongs to the other package needs its own entry with `write`, listing its `parent` and every mapped field.
- **The other package must export the entity** (`exports`, above) and have the fields. The builder has no copy of the
  other package, so it checks your keys only against your own `fields` list; setup checks the export and the fields
  when the admin installs. Ask the owner to export the entity, and read its entity file for the field keys.
- **The source itself is never exported and never named in `access`:** the manifest refuses the key
  `entity_source:<key>` in both.
- A workflow of yours that reads these records needs the same entry to list the fields it reads; one list serves both.
