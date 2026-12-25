# Access: who may do what

An entity's `access` is `{ "mode", "grants" }`. Nobody reaches a record except through a grant: there is no
bypass for organization admins, and a workflow a trigger starts, which runs as a service principal, needs a grant for that principal's group too.

## `mode`

`restricted` or `everyone`, and it is required: a file without it is refused
(`entities/case.json#/access/mode: one of everyone, restricted`), because the installer would otherwise
default the entity to Everyone. Every example uses `restricted`.

## A grant

`{ "principal", "design"?, "operations" }`:

- **`principal`** is `{ "kind": "group", "id": "${param:<group_ref parameter>}" }`,
  `{ "kind": "app_permission", "id": "${app_permission:<key>}" }` (one of the package's own permissions: "Grants to
  the package's own permissions", below) or `{ "kind": "everyone" }`. Nothing else: not a user, not a service
  principal (`a package grants to a group, everyone or one of its own permissions only`). An Everyone grant has no
  `id`, and an entity has at most one.
- **`design`** is absent or `false` (`a package grant never carries design authority`).
- **`operations`** is a list of `{ "operation", "scope"?, "record_scopes"? }`, each operation at most once per
  grant. `operation` is `read`, `list`, `create`, `update`, `delete` or `assign`. An entry needs `scope`,
  `record_scopes`, or both.
  - `scope` is a string such as `organization` (every record) or `own`, or one of the unit scopes below.
  - `record_scopes` limits the operation to records the caller is tied to (below).

Each grant becomes an entry of the manifest's `grants`, keyed `<entity>_<recipient>`: the parameter's key
without a trailing `_group_id`, the permission's key, or `everyone`. The case desk's grant is `case_app_users`. AgentFlow takes a grant key
of at most 40 characters, so keep the entity's key and the parameter's short enough: the build refuses a longer one,
naming both (`pitfalls.md`).

## Units: `placement`, `unit` and `subtree`

A grant's `scope` can follow the organization's units, on an entity that says `"requires_unit_classification": true`
(`entities.md`, "Records filed in a unit"), whose records each sit in one unit:

| `scope` | Reaches |
|---|---|
| `"placement"` | the records in the unit the person is placed in |
| `"placement_subtree"` | the records in the person's unit and in the units below it |
| `{ "scope": "unit", "anchor": "${param:<unit_ref parameter>}" }` | the records in one unit, which the admin picks when the app is installed |
| `{ "scope": "subtree", "anchor": "${param:<unit_ref parameter>}" }` | the records in that unit and the units below it |

`placement` and `placement_subtree` are relative to whoever acts, so one grant gives each person their own unit's
records, and a package needs no unit named in it. The other two name one unit through a `unit_ref` parameter
(`manifest.md`): a package never writes an organization's unit id, and the build refuses a scope anchored at anything
that is not a `${param:…}` of a `unit_ref` parameter. All four are refused on an entity that does not declare the member
(`entities/case.json#/access/grants/0/operations/0/scope: a grant scoped to a unit needs …`; `grant_unit_scope_unclassified`
at `lint`): the records of such an entity have no unit to match. `own` and `organization` name no unit and work on any
entity.

**Worked example: a court's cases.** The people in the users group see and change the cases of their own court; the
admins group sees every case. A user is placed in a unit by the organization, so the same package serves every court.

```json config
{ "requires_unit_classification": true,
  "access": { "mode": "restricted", "grants": [
    { "principal": { "kind": "group", "id": "${param:case_users}" }, "design": false, "operations": [
      { "operation": "read", "scope": "placement" },
      { "operation": "list", "scope": "placement" },
      { "operation": "create", "scope": "placement" },
      { "operation": "update", "scope": "placement" } ] },
    { "principal": { "kind": "group", "id": "${param:case_admins}" }, "design": false, "operations": [
      { "operation": "read", "scope": "organization" },
      { "operation": "list", "scope": "organization" },
      { "operation": "update", "scope": "organization" } ] } ] } }
```

- **A person with no placement reaches nothing** at `placement` or `placement_subtree`, and files no record. Say in the
  README that the organization places everyone in the users group in a unit before they use the app.
- **An unattended run's service principal needs a placement too.** A workflow a trigger starts runs as a service
  principal, which reaches records at `placement` only once an admin places it in a unit. Until then its steps find
  nothing to read or write; `lint` prints `unattended_placement_only` as a warning (`lint-problems.md`). Either place
  the principal, or give the automation group `organization`, and name the unit a record is filed in with
  `destinationUnit` on the step that creates it (`steps.md`, "The unit a created record is filed in").
- **Everyone is not a service principal.** A grant to `everyone` reaches active people only, so it does not help an
  unattended run. To let an unattended run, or a service with an `afk_` key, read the records that name its group, give that
  group's grant a `read` and `list` record scope ("Record scopes", below); the admin adds the principal to the group.
  The install plan counts the grants it writes by their classic scopes only, so it warns `run_account_access_missing`
  for an automation account that is in the group and reads only through a record scope on that group's grant, when
  this same plan writes the grant. The step will find its records, and the warning can be ignored. A grant already
  stored draws no warning. An account that is not in the group yet is warned for real: add it to the group.

## Record scopes

- `{ "kind": "field", "field": "<people field>" }`: the caller is in that field of the record. The field is
  a reference or reference list to Users, Groups or Units that the entity declares (not one its `work`
  seeds). A group in it stands for its members, and a unit for the people placed in exactly that unit. For `read` and
  `list` the members include service principals, so a group in the field reaches the services in it and a unit the
  services placed in exactly it. No field names a service itself.
- `{ "kind": "parent_field", "field": "<reference>", "parent_field": "<people field>" }`: the caller is in a
  people field of the record's parent. `field` is a single reference to another entity of the package.
- A person's own profile (`entities.md`, "A person's profile") is `{ "kind": "field", "field": "user" }`, and a
  record that references the profile is `{ "kind": "parent_field", "field": "employee", "parent_field": "user" }`.
- `{ "kind": "work" }`: the caller holds work on the record. The entity needs `work.assignable`.
- On `create`, only a `parent_field` scope is allowed.
- A service reads through a record scope only when it is a `read` or `list` scope of kind `field` or `parent_field` on
  a grant to a group the service is in. A write, a `work` scope and an `everyone` grant never reach a service, and a
  record scope on a grant to a service principal is refused at save and reaches nobody.

No record scope tests what a record holds, such as "records with a service line": see "How to design access",
below, for the field that stands in for it.

## Grants to the package's own permissions

**Prefer a grant to one of the package's own permissions for record access by role.** A group parameter makes the
admin who installs the app choose a group, and decides access apart from the organization's roles. A permission is
given to roles (Admin -> Roles), so who reads and changes the records is decided where roles are edited, beside what
else each role allows. Declare the permission in `config/app_permissions/<key>.json` ("App permissions", below) and
grant to it:

```json config
{ "access": { "mode": "restricted", "grants": [
  { "principal": { "kind": "app_permission", "id": "${app_permission:manage_intents}" }, "operations": [
    { "operation": "read", "scope": "organization" },
    { "operation": "list", "scope": "organization" },
    { "operation": "update", "scope": "organization" } ] },
  { "principal": { "kind": "app_permission", "id": "${app_permission:handle_intents}" }, "operations": [
    { "operation": "read", "record_scopes": [{ "kind": "work" }] },
    { "operation": "update", "record_scopes": [{ "kind": "work" }] } ] } ] } }
```

- **Who it reaches.** Everyone whose roles carry the permission, their own or a group's. A service principal whose
  roles carry it is reached too, for every operation at `organization`, a unit scope or `own`; of the record scopes,
  only `read` and `list` ones reach a service, as on a group grant.
- **What it takes.** The same `scope` and `record_scopes` a group grant takes. The `id` is one of the package's own
  permissions, written `${app_permission:<key>}`: never a permission by key, another package's, a platform
  permission, a group parameter, or one the package ships `deprecated`. `design` stays refused. One grant per
  permission on an entity. The grant's key is `<entity>_<permission key>` (`intent_manage_intents`), at most 40
  characters, and `build` refuses a key another grant of the entity also forms. `build` refuses the rest at
  `entities/<entity>.json#/access/grants/<i>/principal/id`, and `lint` at `/grants/<i>/to`
  (`grant_permission_invalid`).
- **Platform permissions still bound every operation.** A holder updates a record only if a role of theirs also
  carries the platform permission the operation needs: `entity.read` for `read`, `entity.list` for `list`,
  `entity.write` for `create`, `update` and `assign`, `entity.delete` for `delete`. The built-in viewer role carries
  none. Put them in the suggested role beside the permission:
  `"permissions": ["${app_permission:manage_intents}", "entity.read", "entity.list", "entity.write"]`. A suggested role
  may carry a platform permission only when `requires.permissions` lists it or an entity grant to one of the package's
  permissions needs it (`suggested_role_permission_invalid`). The administrator sees the platform permissions before
  applying the role. Applying one never adds `instance.read.any`, `entity.records.restore`, `dashboard.manage.any` or
  `sandbox.create`, which an administrator grants a role by hand, and it cannot add `entity.delete` to a role a group
  carries, so suggest delete in a role of its own. Setup lists an item for each permission whose holders, people and
  services, lack a platform permission its grants need, with how many; it never blocks the install.
- **Nobody holds it on a fresh install**, so its grant reaches nobody until an administrator gives a role that
  carries the permission, or applies the suggested role. Always suggest one, and keep a group grant beside it when
  someone must use the records before roles are given.
- **An unattended run** still runs as the service principal its setup names. Give that principal's group its grant as
  before: a role that carries the permission reaches the principal too, but only once the admin gives it one.
- **Platform `2028.02`.** `build` raises `minPlatformVersion` to `2028.02` for an
  entity grant to a permission, and `lint` reports `platform_too_old` on an older value.

### Moving an installed app off a group parameter

One release does it. Replace the group grant with a grant to a permission on the same entity, declare the permission,
suggest a role that carries it with the platform permissions its grants need, and drop the group parameter and its
`requires.permissions` entry if nothing else uses them. Then ship.

The upgrade's plan says the group's grant is *carried*: the installation keeps the group's rows on that entity, which
grant exactly what they did, beside the new grant, so nobody loses access when the release activates. The plan's
review shows the carried grants before the administrator approves, and needs attention lists them until an
administrator gives the role and drops each one; nothing drops one on its own. The installed app's page shows each
carried grant and drops it, on an installed app as on a detached one; on an installed app it also shows the permissions
that replace the grant and how many hold them (a detached app grants none, since detach removes its permission grants). Carried grants stay through a detach and a reattach; only undoing the install removes them. A later release that grants the same group on that
entity again makes its row an ordinary grant.

- Only a group grant the release no longer declares is carried, and only on an entity where the same release grants
  one of the package's permissions, whether that grant is new or was there before. A group grant dropped from any other
  entity is removed at activation.
- A carry comes only from the release. A group the administrator rebinds a parameter away from, clears or redirects
  away from loses its grant at activation, as before.
- Do not split the move into two releases (add the permission, then drop the group). The second release removes the
  group's grant at once, before anyone checked that roles were given.
- Move the audience in the same release if it is the same group: drop `audience` and add `audiencePermissions`
  (`manifest.md`), which AgentFlow carries the same way.

## Fields only some people may read

A package never secures a field and never decides who reads one. Securing a field is the organization's
decision, made on AgentFlow's Field access page, where it also gives field security profiles to the users and
groups that may read or write the field. This is deliberate, not a gap to work around: any sealed package
installs, so a package that could grant access to a secured field would let its publisher decide who in the
organization sees that data. The install plan only warns; the admin decides. Mark the field `"recommendedSecured": true` (`entities.md`): the install
plan warns about it until the organization secures it. Add `"recommendedReaders": ["${app_permission:<key>}"]` beside
it to name the package's permissions whose holders should keep reading the field: setup shows them on the warning. It
is advice only, as the mark is: no profile is made and nobody is given the field, and `build` refuses it on a field
that is not `recommendedSecured` (platform `2028.02`). Say in the parameter help or the README which groups should
hold the profile. An admin may also do it from code: AgentFlow publishes the Field access page's operations under
`/field-access` to a person holding `field_access.admin`, a sandbox's owner included, and its field list names the
apps that recommend securing each field (`agentflow-app-release`, `sandbox-testing.md`, "What a sandbox holds").

- A profile lets its holders read a secured field, and may also let them set it on create, change it on update, or both.
  Nobody can write it without reading it. Somebody without the create level leaves it empty, and a person whose profile
  has the update level fills it in later.
- Once the field is secured, everyone else gets the record without it. One entity with a secured price does what
  a second, one-to-one entity holding only the price would, with one record to read and write.
- A workflow reads a secured field as the identity it runs as. A step that names the field and runs as a service
  principal without a profile holding it parks the run: with `field_not_writable` where it writes the field (the
  body of a create, update, upsert, `create_many`, `update_many` or `update_each`), and with `field_not_readable`
  where it reads it (filters, sort, `fields` or `expect` of an Entity Record step, the key a get by key binds, an
  upsert's match key, a Human step's view filters or bound form, a Start step's form, a Learn step's fields, a
  `subject.record.<field>` path). The install plan lists each of these as a `run_identity` warning, except a Start
  step's form, which only the run checks. A step that names other fields only, such as a get by id or a search
  without `fields`, gets the record without the secured field and does not park. Granting the profile does not resume the run: someone resumes it, and the resume checks again. One that
  runs as the initiator reads what that person may.
- A UI module reads as the person, so a figure it computes from a secured field is the person's to see.
- A secured field cannot be searched or faceted, and cannot be named in a record scope, a rule's actor test or a
  stage-model mover. A rule's field leaf may read it. Filters, sorts and dashboard tiles over it are refused to
  whoever cannot read it.

Mark the fields your module filters or sorts on with `"queriedByApp": true` (`entities.md`). Because the organization
decides who reads a field, any field the module queries may be secured later, and the screen built on it then fails to
load for the people who cannot read it. AgentFlow cannot see that from the module's code. The mark lets it warn the
admin who secures the field, on the field editor and the Field access page, and name your app, so the admin knows
that people who use the app must still be able to read it. It never stops the admin, and it is not a request to secure
the field: a field cannot carry both `queriedByApp: true` and `recommendedSecured: true`. Say in the README which
groups must keep reading the field.

## Worked examples

**One group, organization-wide, with changes limited to the opener.** The case desk
(`config/entities/case.json`): everyone in `app_users` reads, lists and creates cases, and changes the cases
they opened.

```json config
{ "access": { "mode": "restricted", "grants": [
  { "principal": { "kind": "group", "id": "${param:app_users}" }, "design": false, "operations": [
    { "operation": "read", "scope": "organization" },
    { "operation": "list", "scope": "organization" },
    { "operation": "create", "scope": "organization" },
    { "operation": "update", "record_scopes": [ { "kind": "field", "field": "opened_by" } ] } ] } ] } }
```

**Membership on the record, roles by group.** A team: an Everyone grant scoped to the team's own people
fields, then one group grant per role.

```json config
{ "access": { "mode": "restricted", "grants": [
  { "principal": { "kind": "everyone" }, "operations": [
    { "operation": "read", "record_scopes": [{ "kind": "field", "field": "managers" }, { "kind": "field", "field": "members" }] },
    { "operation": "list", "record_scopes": [{ "kind": "field", "field": "managers" }, { "kind": "field", "field": "members" }] },
    { "operation": "update", "record_scopes": [{ "kind": "field", "field": "managers" }] } ] },
  { "principal": { "kind": "group", "id": "${param:team_creators}" }, "design": false,
    "operations": [{ "operation": "create", "scope": "organization" }] },
  { "principal": { "kind": "group", "id": "${param:automation_group}" }, "design": false,
    "operations": [{ "operation": "read", "scope": "organization" }, { "operation": "list", "scope": "organization" }] },
  { "principal": { "kind": "group", "id": "${param:admin_group}" }, "design": false, "operations": [
    { "operation": "read", "scope": "organization" }, { "operation": "list", "scope": "organization" },
    { "operation": "update", "scope": "organization" }, { "operation": "delete", "scope": "organization" } ] }
] } }
```

**Membership on the parent.** An item reaches its people through its `team`, and names `assign` apart from
`update`, so only managers assign:

```json config
{ "access": { "mode": "restricted", "grants": [
  { "principal": { "kind": "everyone" }, "operations": [
    { "operation": "read", "record_scopes": [
      { "kind": "parent_field", "field": "team", "parent_field": "managers" },
      { "kind": "parent_field", "field": "team", "parent_field": "members" },
      { "kind": "field", "field": "collaborators" } ] },
    { "operation": "create", "record_scopes": [
      { "kind": "parent_field", "field": "team", "parent_field": "managers" },
      { "kind": "parent_field", "field": "team", "parent_field": "members" } ] },
    { "operation": "assign", "record_scopes": [{ "kind": "parent_field", "field": "team", "parent_field": "managers" }] },
    { "operation": "delete", "record_scopes": [{ "kind": "parent_field", "field": "team", "parent_field": "managers" }] } ] }
] } }
```

(Abridged: a full file also grants `list` and `update`, and grants to the automation and admin groups.)

## How to design access

1. Make a table: one row per entity, one column per operation (`read`, `list`, `create`, `update`,
   `assign`, `delete`), and in each cell who may do it.
2. **Membership** ("the people on this project") becomes one Everyone grant with `record_scopes` per
   operation: `field` for a people field on the record, `parent_field` for one on the parent.
3. **Organization-wide roles** ("project admins see everything") become a grant to one of the package's
   permissions with `"scope": "organization"` ("Grants to the package's own permissions"), or a group grant to a
   group parameter. Organization admins get nothing implicitly: give them a role
   group, and add it as a stage-model mover where they move records.
4. **Workflows a trigger starts** run as a service principal and need a grant to the group that holds it, for
   each operation their steps perform. A workflow people start runs as the person, who needs the grants for what
   its steps do.
5. Name `assign` explicitly wherever it differs from `update`.
6. What a grant cannot say (only the owner edits the title; a closed parent takes no new children) becomes a
   rule: see `rules-and-stages.md`.
   **Records only some groups see, by what the record holds** ("one team sees only the requests that need it")
   is not a scope: no scope tests a field's value. Give the entity a reference list to Groups (`visible_to`, with
   `group` in the manifest's `requires.entities`), let the workflow that sets the deciding value write the groups too
   (`bind("visible_to", lit(["${param:<group parameter>}"]))`), and give `read` and `list` through the Everyone
   grant with `{ "kind": "field", "field": "visible_to" }`. The field is data: whoever may update the record may
   change it, so guard it with a rule when people edit such records. The person who creates the record can pick the
   groups on the create form instead, with `x-entity: "group"` on the property (`entities.md`, "The create form").
7. Grants judge the stored parent. A person who may update a record and manages another parent can move
   the record there. Unless moving is a feature, fix the parent after create with a rule
   (`team_is_fixed` in `rules-and-stages.md`).
8. **People a step names need `read` on the record**, even when nothing else in the brief lets them see it. A Notify
   step tells no one who cannot read the record (`notifications.md`). A signer gets their task without a grant, but
   in an installed app's run the signing frame opens only for someone who may read every record the step read to
   prepare it, the run's record among them when a field names the signer (`signing.md`, "Where people sign"). The people
   a Human step is assigned to are the same: the task is theirs without a grant (it is in My Work for the people it
   names, who claim it and choose an action), but the record it is about opens only through the entity's grants, and in
   an installed app's run the task shows no value taken from a record they may not read. A
   screen that lists the records a person is named on needs `list` too. Give them `read` (and `list`) through a field
   record scope on the field that names them, in the Everyone grant: they read the records that name them and no
   others, and change nothing. For people a `group_ref` parameter names, add `read` to that group's grant. A person a
   `user_ref` parameter names has no grant of their own: put them in a field of the record, or they cannot read it.

## App permissions

An app may declare permissions of its own, verbs of its work such as "approve an invoice", which the organization's
administrator gives to roles after the install. **Nobody holds one when the app is installed**, and nothing in the
package gives one to anyone, so design every use of a permission for the day after the install, when nobody holds it.
A package names only its own permissions, never another package's or a platform role.

Declare each in its own file, `config/app_permissions/<key>.json`:

```json
{ "key": "invoice_approve",
  "label": { "en": "Approve invoices", "vi": "Duyệt hóa đơn" },
  "description": { "en": "Approve or reject an invoice sent for approval." } }
```

`key` equals the file name: lower-case letters, digits and single `_`, starting with a letter, up to 40 characters.
`label` (up to 80 characters) and `description` (up to 500) are maps from language tag to text, which the
administrator reads on the role page. `"deprecated": true` marks one a release no longer uses. It installs as
`<prefix>_<name>__<key>`.

A permission is used in eight places, and nowhere else:

- **Who may read and change records.** An entity grant to the permission ("Grants to the package's own permissions",
  above). Prefer it to a group parameter.

- **Who may open the app.** The manifest's `audiencePermissions`, `["${app_permission:invoice_approve}"]`, admits the
  holders of the listed permissions to the app's audience, beside or in place of the group `audience` names
  (`manifest.md`, "`audiencePermissions`"): its sidebar row and entries, its modules and its token. Only the
  permissions listed count, and only people: a service principal that holds one is never in the audience. Nobody is
  in it on a fresh install until a role carries one, so suggest a role that does.
- **Who is offered a view.** A view's `audience`, `["${app_permission:invoice_approve}"]` (`entities.md`, "Views"),
  offers the view only to the holders of the listed permissions, people and service principals whose roles carry
  one. It hides the view from everyone else in the record browser and the launcher, and grants no records: a holder
  still needs the entity's grants. Through another app, the permission does not count. The organization may change the audience, and
  an upgrade keeps its change.
- **Suggested roles.** The manifest's `suggestedRoles` offers the administrator bundles to create as roles, or to add
  to roles they have: `[{ "key": "approver", "label": { "en": "Invoice approver" }, "permissions":
  ["${app_permission:invoice_approve}"] }]`. Each has its own key, a label, and one or more of the package's
  permissions, none twice. Beside them it may carry the platform permissions its holders need for the package's
  grants (`"entity.read"`), each one `requires.permissions` lists or an entity grant to one of the package's
  permissions needs.
- **Who may start a workflow.** `restrictedTo({ groups: ["accountants"], permissions: ["invoice_approve"] })` from
  `@reflexify/agentflow-app-builder/workflow`, in place of `restricted(...)`, lets the permission's holders start it beside the group's members (a
  start grant keyed `start_<workflow>_p`). A workflow people start runs as `initiator`, so each step runs as the
  holder who started it (lint's `run_as_not_initiator`), and the holder needs the entity's grants for those steps:
  grant the operations they need to the same permission (lint warns `start_access_not_granted` otherwise). For work a
  holder may not do, the run writes a value whose record trigger starts a workflow that runs as the service principal
  (`workflows.md`, "Handing work to the service principal: a record, then a trigger"). **Neither protects the record
  by itself:** whoever holds the entity grant can make the same write directly, and whoever may write the value starts
  the hand-off, holder or not. To keep a change to the holders, refuse it to everyone else with a rule that tests
  the permission (next item), or have the service principal's workflow ask the holders at a Human step (`workflows.md`,
  "Who may start the hand-off"). A start grant that names only the permission matters once such a rule exempts the
  app's runs: then it decides who makes the change through the workflow. A package cannot add an engine-only move.
- **Who may make a write or a move.** A rule's actor leaf or a stage mover tests
  `{ "kind": "holds_permission", "permission_id": "${app_permission:invoice_approve}" }`, and
  `{ "kind": "is_app_run" }` tests for a run of the app's own workflows, whoever started it (`rules-and-stages.md`,
  "Keeping a field to a permission's holders"). Two things keep a field to holders: **no exemption on the protected
  field**, so a holder's own workflow, which runs as the holder, passes, anyone else's run of it is refused, and no
  triggered workflow can write it; or, when a triggered workflow must make the change, an `is_app_run` exemption on
  the field with every path to it kept to holders: **a create rule on the request entity** (`is_new` and not
  `holds_permission`), and a start access naming only the permission on each workflow people start that writes the
  field. An exemption alone does not stop a hand-off: the app's runs make whatever change a request record asks,
  whoever created it, and a person's run of the app's workflow passes it, holder or not.
- **Who a Human step asks.** `permissionCandidate("invoice_approve", [{ kind: "group", id: "${param:accountants}" }])`
  is a candidate: everyone whose roles carry the permission may claim the task. While no active person holds it, the
  task goes to the fallback, so the fallback is required: the helper refuses an empty one, and `build` refuses a
  permission candidate in a step whose other candidates reach nobody on a fresh install, as AgentFlow's publish
  does. The fallback is a person or a group (a `user_ref` or `group_ref` parameter), never a rule such as a field of
  the record: `build` refuses one (`human.assignee_fallback_not_static`). To ask a record's person as well, make that
  rule a candidate of its own beside the permission; it is then asked whoever holds the permission. Only people are asked; a service principal that holds the permission never is. A Signature step's signer is
  one person and never names a permission.
- **Which actions show.** `holdsPermission("invoice_approve")` is the rule
  `{ "in": ["${app_permission.key:invoice_approve}", { "var": "viewer.permissions" }] }`, for a Human step action's
  `visibleWhen`, an entity action's `visible_when`, and the record page's `visible_when`: a block's, or a
  `field_visibility` entry's in a `detail` view's `config.layout` (`entities.md`, "Views"). Combine it with other
  tests through `and` and `or`. On the record page it only hides: the API still returns the field's value to anyone
  who may read the record, so a value only holders may read needs the organization to secure the field
  ("Fields only some people may read"). A Human step's action it hides is refused at
  submit too. A Human step's `endWhen`, or an escalation's `autoAdvance`, may not take an action a permission
  gates: AgentFlow refuses the workflow at install, since the engine takes those actions with no viewer to hold it.

`${app_permission:<key>}` names a permission by id, which only an entity grant's `principal`, those next five
places, a field's `recommendedReaders` and a rule's or a mover's `holds_permission` take, and
`${app_permission.key:<key>}` by key, which only a visibility rule takes. A rule reads the viewer's permissions only
as `holdsPermission` writes it, with the package's own key or a platform permission's slug (`entity.read`)
as the needle: `some`, `all` or `none` over the list, an indexed read, a needle read from data, a literal holding
`__` (which could be another app's installed key) and an expression rule (`{ "expr": … }`) that reads `viewer` are
refused, by `build`, at upload and by `lint` (`app_permission_reference_invalid`, `app_permission_rule_invalid`).
So is any visibility rule whose read path is worked out only when it runs. A package that declares a permission or
suggests a role, grants an entity to a permission, whose rule or mover tests `holds_permission` or `is_app_run`, or
whose view names an `audience` or field `recommendedReaders`, needs platform `2028.02`, which `build` writes into `minPlatformVersion`.

After the install, the administrator gives each permission to roles (Admin -> Roles, a role, "Installed apps'
permissions"), or creates the suggested roles. Until then nobody reaches records through its grants, nobody starts a
workflow through its permission, a permission
candidate's task goes to its fallback, and an action a permission gates shows to nobody. Say which permissions to give
to whom in `README.md` and in the message to the admin (the release skill's `admin-message.md`). In a sandbox, a
role in `sandbox.json` holds them through `app_permissions` (the release skill's `sandbox-json.md`).

## What a running app answers

When the installed app is tested as several people: a record outside the caller's record scopes answers
404, an operation no grant gives answers 403, and a rule refusal answers 422 `ENTITY_VALIDATION_RULE_FAILED`.
Test every cell of your access table this way.
