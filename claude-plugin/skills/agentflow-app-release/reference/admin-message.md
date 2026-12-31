# The message to your org admin

Send it once, before the first `deploy`, and again with the link when `deploy` prints `awaiting approval:`. Fill in the
angle brackets from your `config/package-manifest.json` (`parameters`, `changelog`) and from what `seal` printed.
Leave out the paragraph for the keys when your organization already has them.

```
Subject: <app name> <version>: please approve its install

Hi <name>,

I am about to deploy <package id> <version> (<one line of what the app is for>) to <organization>. You approve the
install; nothing installs until you do. The page for it is <AGENTFLOW_URL>/guides/en/quan-tri/cai-dat-ung-dung.

1. Keys (only if we have none yet): a service principal whose role holds integration.admin (the Admin role does) and a key for our CI
   deploys, and a second key that can only lint, for pull requests.

2. Setup answers. On the setup page the form asks for these; the ones I know are filled in already.
   - <parameter label> (<parameter key>): <what to choose>. Its members need a role with <permissions>.
   - <the run-as service principal parameter>: give its role <permissions>, put it in <automation group label>, and
     issue it no key.
   - <automation group label>: only the service principal. If the setup page says the group has no active members, add one
     dedicated account that never signs in, and no one else.
   - <two group parameters that carry grants on the same entity> must be different groups (people may be in both).
   - <If a parameter takes a website chat:> The chat connection for <parameter label>: Allowed websites <the site's
     origins>; How visitors prove who they are: <Signed in on your website / A code by email / AgentFlow sign-in>;
     <and Verify visitors before their first message turned on>.
     <If the app reads what visitors send:> Turn on Visitors can attach files, so that <what the app does with a file:
     the assistant reads a visitor's invoice>. <If it handles captures:> Turn on Visitors can capture their screen too, which
     needs files on, so that <what the app does with one>. Both are off until you turn them on. Please send <the web
     developer> its public key and, when it offers website sign-in, its identity secret, which AgentFlow shows once.
   - Names: the app creates the workflows <workflow names> and the agents <agent names>. An organization holds one
     workflow and one agent per name, whatever the case and even archived ones. If one of those names is taken, the
     setup page shows that workflow or agent as Blocked, naming who holds the name, and cannot be approved: rename the old one if it is live; if it is archived, tell me and I will rename mine.
   - <If the manifest requires `user`:> The setup page lists a row "Entity user". It is the built-in Users entity,
     already chosen: leave it as it is.

3. After you approve, turn on the app's triggers: Admin -> Apps, the app's receipt, "Turn on triggers"
   (<the trigger keys, from config/build/>). They install off, and the app's workflows do nothing until they are on.
   A trigger only reacts to changes made after it is on (for a created-record trigger, records created after it), so please turn
   them on before anyone creates a record, and tell me when you have: I cannot see from my side whether they are on.
   <Also: share the dashboards <names> with <audience group label>.>
   <If the app declares permissions:> Please give the app's permissions to the roles of the people who need them:
   Admin -> Roles, the role, "Installed apps' permissions" (<permission label>: <who>), or create the suggested roles
   <role labels>. Nobody holds them after the install, so until then <workflow> starts only for <group labels>, its
   <step> goes to <fallback group label>, and <action> shows to nobody.
   <If a step declares messageActions or an entity work.message_actions:> The app emails people the work it gives them,
   with buttons: <which work, and the buttons>. A button decides nothing by itself: it opens a page where the person signs in
   and confirms <, or the task itself for <the steps with a form, documents, a signature or a page of the app>>. These emails
   start for everyone who gets that work, without anyone asking for them, once Email is on under Settings ->
   Notifications. They show no record values until you turn on "Show record values in messages" there: the record's name, and
   <the fields it would show>. You can change the subject, the intro and the button labels: Admin -> Apps, <app name>, Messages. Each person can
   turn the emails off in their notification preferences.
   <If an agent declares chat_enabled:> People chat with <agent name> only while the organization's AI mode is on.
   No screen changes it: if the agent is not offered in chat, ask whoever runs the deployment to turn it on.
   <Only if an agent should read documents beyond its document_scope (one with only a scope needs none):>
   Please give the agent <agent name> its documents: Admin -> Agents, <agent name>,
   the Knowledge tab, add <which documents>, and once each has finished indexing, Publish. Until then it answers from nothing. Publish it again after a
   document is indexed again: it reads the documents as they were when it was published.
   <If one launch may loop over more than 1,000 folders or files:> Please ask the deployment's operator to set
   FOREACH_FAN_OUT_MAX, on the API and on every worker, to at least <the largest batch> (the default is 1,000, the
   most is 50,000). Until then a launch of a larger batch is refused.

4. The release: <package id>, version <version>, digest <digest from `seal`>, signed by <signer>. It needs AgentFlow
   platform <minPlatformVersion from package/manifest.json> or later.

5. The check after the install, which is yours (my key is not a person and cannot do it): as a <role of the people
   who start it>, start one <record>; as a <role of the deciders>, decide its task; and tell me what the record shows.

The link: <approve link>. If it does not open for you, use <your AgentFlow address>/admin/apps/deployments/<deployment id>.
```

## Why each part is there

- **The triggers.** A trigger always ships off (`lint`'s `trigger_enabled`). `deploy --sandbox` arms every trigger
  itself, so a sandbox test that is green says nothing about this step: on a real install nothing starts until an admin
  turns them on. Say it every time, and again for a trigger an upgrade adds (an upgrade never changes what is armed).
- **The names.** A plan that finds a new workflow's or agent's name already taken blocks that object
  (`APP_NAME_HELD`, its row **Blocked** with a fix naming the holder) and cannot be approved; a release that renames
  an installed one onto a taken name fails it with `APP_STEP_FAILED` and `DUPLICATE` instead. Neither a sandbox (it
  starts empty) nor `lint` can know the organization's names (`refusals.md`). Fill the names in from the `name` of
  each workflow and agent in `config/` (a converted draft's are the line `init --from` printed, `names:`), so the
  admin can look before approving. A converted draft usually goes back to the organization it came from, whose
  designer-built workflows hold those names unless they were renamed: ask before the first deploy.
- **The `Entity user` row.** A package that references the built-in Users entity requires `user`, and setup lists
  it as a row with an optional picker. The admin need not choose anything (`manifest.md` in the authoring
  skill); say so, because a row named after an entity the admin never made reads as a question.
- **The first records.** A trigger starts runs only for changes made after it is on (a `created` trigger, records made after it), and a key cannot read whether
  it is on (`after-deploy.md`). Asking the admin to say when they turned it on, and making your first records after
  that, is the only way to tell a trigger that is off from one that is slow. A record that reaches a stage only the
  app's workflow leaves while that workflow's trigger is off stays in it, and so do the records already in such a stage
  when an upgrade adds the trigger (`rules-and-stages.md` in the authoring skill, "A stage only the app's workflow
  leaves"): name that stage in the message, and for an upgrade, ask the admin to move its records on before approving.
- **The check after the install.** Starting a record as a person and deciding its task need a person's sign-in; a
  key is refused with `USER_IDENTITY_REQUIRED` (`after-deploy.md`). So the check in the real organization is the
  admin's, or someone's they name. The team tests the flow itself, as people, in a sandbox.
- **The parameters.** What each one is for is in its `help`; say it again here, because the admin may read your message
  and not the setup page first. The role a group's members need is not derived from the group (`manifest.md` in the
  authoring skill).
- **The permissions.** An app's permissions install held by no role, and neither the package nor a key can give one
  (`access.md` in the authoring skill, "App permissions"). A sandbox's roles hold them through `sandbox.json`'s
  `app_permissions`, so a green sandbox test says nothing about this step: name each permission and who needs it.
  A permission the package grants an entity to also needs its holders to have the platform permissions those grants
  use (`entity.read`, `entity.write`) through a role; say which, or point to the suggested role that carries them.
  An upgrade that moved a group's grants to a permission keeps the group's access, carried, until the admin drops it:
  ask them to give the roles first. The plan's review and needs attention list the carried grants, and the installed
  app's page shows them under "Carried access" and drops each one there. They stay through a detach and a reattach;
  only undoing the install removes them.
- **Visitors' files.** Both settings are the chat connection's (Admin → Integrations, the connection), off by default,
  and a package can neither turn them on nor see that they are off: nothing in `config/` names them, setup and `lint`
  say nothing, and a workflow whose trigger waits for a file never starts. `sandbox.json` turns them on for a sandbox,
  so a green sandbox test says nothing about this step. Say what the app does with a file, since the admin decides
  whether to take files from anyone on the website: they are not scanned for viruses, and the chat's own copy is deleted
  after 180 days. Leave the setting for captures out unless the app handles them.
- **The emails with buttons.** They go by default to people who never asked for email, and the organization's only switch
  for them is its whole Email channel, so tell the admin before the install, and again for an upgrade that adds the
  first of them. Both settings on that page need `deployment.admin`, which the person who approves the install may not
  hold. While Email is off, setup lists **Email for action messages** as missing, and tells a person without that
  permission that someone who can change Settings can turn it on. It is advice and holds nothing up. The Messages page
  needs only `integration.admin`. A sandbox sends none of these emails (`sandbox-testing.md`), so a green sandbox test says
  nothing about this step.
- **The agent's documents.** A package's agent carries no knowledge documents (`lint`'s `agent_profile_knowledge`),
  so an Agent step's `knowledge` block recalls nothing from uploaded documents until the organization adds them to the
  installed agent and publishes it. This is only for documents beyond the agent's `document_scope`: a scope that names the
  package's entities searches those records' files with nothing added, and a step recalls from both kinds.
  An upgrade keeps what they published. `sandbox.json` cannot add documents either.
- **An operator's setting.** `FOREACH_FAN_OUT_MAX` belongs to whoever runs the deployment, not to the organization, and
  neither the package nor `lint` can raise it or see it. The API checks a launch against it and each worker holds the
  loop to it: raised on the API alone, a launch passes and its loop step then fails; raised on the workers alone, the
  launch is still refused. A launch over the cap is refused with the setting's name, so ask for it before people bring
  their first large batch.
- **The release.** The admin reads the package id, version and digest on the setup page and can compare them with
  yours. The digest is what `seal` printed (and `deploy --json` prints in `package.digest`).
- **The AgentFlow it needs** is a platform month, never a release number: AgentFlow states what it runs as a month
  and nothing maps a month to a release name, so give the month. It is `minPlatformVersion` in `package/manifest.json`,
  which `pnpm build` raises above `config/`'s for a feature that needs a later one and prints why
  (`minPlatformVersion: 2028.02, raised from 2026.10 for …`). The `minPlatformVersion` in the SDK's changelog is
  the SDK's floor, the lowest month any package it builds names, not your package's. A deployment's own month is
  `platform_version` from `GET /platform`, which `lint` prints in its last line (`no problems (AgentFlow 2028.02)`):
  a package installs where that is the same month or later, and is refused `PLATFORM_TOO_OLD` elsewhere. A month is a
  label, not a date, and two builds of one month can differ (`manifest.md` in the authoring skill).

## When the link does not open

The link's origin may differ from your `AGENTFLOW_URL`. The API builds it from its own `HTTP_FRONTEND_BASE` setting
(`<HTTP_FRONTEND_BASE>/admin/apps/deployments/<id>`), which defaults to `http://localhost:4000`; the setup page's
link is built from the same setting. A deployment whose operator never set it prints a link that opens only on the
operator's own machine.

- Send the admin the path, `/admin/apps/deployments/<deployment id>`, and tell them to open it at the address they
  use for AgentFlow. The deployment id is in the printed link, and in `deploy --json` as `deployment.deployment_id`.
  That page forwards a person holding `integration.admin` to the app's setup page.
- Tell the deployment's operator, because every later link is wrong the same way: they set `HTTP_FRONTEND_BASE` for the
  API to the address people open AgentFlow at, and restart it. A key cannot change it.
