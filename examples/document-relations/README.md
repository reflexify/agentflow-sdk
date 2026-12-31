# Document relations

`acme/document-relations` is a small AgentFlow app for documents that change each other. It files documents by their number, records which other documents each one amends, replaces, revokes or refers to, and keeps on every document whether it is still in force. A document may cite one that is not filed yet: the relation waits, and joins the document when somebody files it. The app is a package alone, with no site and no UI module.

The authoring skill explains each part and why it is so, in `reference/relationships-example.md`.

The app needs AgentFlow `v0.38.0` or newer, the first release that holds links in views and triggers.

## What is in it

| Workflow | Who starts it | What it does |
|---|---|---|
| `file_document` | a person | Files a document, or corrects the number of one. It writes nothing when the number is empty or another document has it. |
| `record_citations` | a person, about a document | Records a relation to review for each document that this one cites. |
| `review_relation` | a person, with a relation's id | Approves, refuses or ends one relation. |
| `validity_on_change` | a trigger on the relations | Works out again whether the documents they end at are in force. |
| `validity_all` | a schedule, at 2:00 each night | Does the same for every document. |
| `ask_about_document` | a person, about a document | An agent answers a question, and says which documents changed this one. |

The dashboard **Document relations** counts the approved relations by type, and lists the ones to review and the ones whose document is not in the repository.

## Installing it

- **The document team** holds everyone who files and reviews, and the automation principal. Each of them needs a role with `entity.read`, `entity.list` and `entity.write`. The principal must stay in the group. An account that may read no document pauses the run, which writes nothing and goes on only when somebody gives the access back and resumes it. An account that may read only some of them works out a wrong validity.
- **The two triggers arrive off.** Turn on the one of `validity_on_change` first. An organization that has relations already then runs `validity_all` once by hand, and turns its schedule on after that: a workflow whose trigger is on cannot be started by hand. Nobody has start access to it, so the person needs the permission `workflow.start.any`, which the built-in administrator role has.
- **The dashboard arrives private to the person who installs the app.** Share it with the document team. Whoever is outside the team sees its tiles as unavailable, the installer too.
- **The package gives nobody the right to delete a document.** An organization that wants it grants `delete` on **Document** itself.
- **Past 5,000 documents, or 5,000 approved relations, `validity_all` fails** instead of writing half an answer. Split it then by a field that every document has, or add a part for the documents where the field is empty.

`lint` reports no problem and no warning.

## Commands

From the SDK's root folder, run `pnpm install && pnpm build` once, to build the builder this example uses. Then run these in this folder:

| Command | What it does |
|---|---|
| `pnpm build` | Writes `package/` from `config/`. |
| `pnpm check` | Checks that the committed `package/` is what `config/` builds, and changes nothing. |
| `pnpm test` | Runs the Code steps' files over a table of cases, checks the built package, then does the same check as `pnpm check`. |
| `pnpm typecheck` | Checks the types of the tests. |
| `pnpm test:sandbox` | After `agentflow-app deploy --sandbox` (with `AGENTFLOW_URL` and `AGENTFLOW_SANDBOX_KEY` set): cites a document that is missing, files it, approves the relation and waits for the validity to change. Set `support_model` in `sandbox.json` to a model your deployment offers. |
