# Relationship move

`acme/relationship-move` moves the relations between documents that an app kept as records of an entity of its own into links of a relationship. People go on working while it runs. It holds only what the move needs: the documents, the old relations, the relationship, and six workflows. The app that uses the links afterwards is `examples/document-relations`.

The authoring skill explains the move in five steps, in `reference/relationships-example.md`, "Move links out of an entity of your own".

The package needs AgentFlow v0.37.0 or later. It has no view, tile or trigger over links, so it does not need the newer release that `examples/document-relations` names.

## What is in it

| Workflow | Who starts it | What it does |
|---|---|---|
| `number_documents` | a person, until a run finds no document | Gives up to 200 documents their number in one spelling, which the links go by. It says in **Number problem** why a document gets none. |
| `ask_to_move` | a schedule, every five minutes | Asks for the move of up to 200 old relations that have no link and no problem. |
| `carry_relation` | a trigger on the old relations | Brings the link of one relation to what the relation says now: makes it, changes it or ends it. It says in **Move problem** why there is none. |
| `make_link` | only `carry_relation` | Makes one link and writes its id on the relation, or does neither. |
| `ask_again` | a person, until a run finds no relation | Asks again for the relations that have a link and were not asked for since a time they give: up to 200 that were asked for before it, and up to 200 that never were. |
| `compare_relations` | a person, for one type | Says which live relations and live links do not say the same. It changes nothing. |

`make_link` is an all-or-nothing workflow, so it runs on the queue for those runs. Every deployment serves it by default.

**Old relation** keeps the id of its link in **Link**. That field is a key, so two relations cannot name one link.

Do not retry a failed run of the move. Set **Move asked at** of its relation to now: a new run reads the relation as it is.

One type of the old relations, **Supplements**, is on purpose not a type of the link. Such a relation gets a **Move problem** and waits for a person.

## Installing it

- **Put the automation principal into both groups first.** Setup is refused with `APP_SETUP_INCOMPLETE` until it is in them.
- **The document team** holds everyone who files documents and relations, and the automation principal, which reads every document and relation through this group's grant. Each member needs a role with `entity.read`, `entity.list` and `entity.write`.
- **The automation group** holds the automation principal and nobody else. A later release takes `create` and `update` on the old relations from the document team. The principal then keeps `update` through this group.
- **Number the documents first.** Start `number_documents` until a run ends with `found: 0`. The person who starts it must be able to read and change every document.
- **Then turn the triggers on**, `carry_relation` before `ask_to_move`. Both arrive off. With only the second one on, relations are asked for and nothing moves them. With only the first one on, set **Move asked at** of one relation to now and see it move, before all of them do.
- **The package gives nobody the right to delete a document or an old relation.** An organization that wants it for documents grants `delete` on **Document** itself. An old relation is ended and not deleted, because nothing ends the link of a deleted one.
- **`compare_relations` tells the truth only to somebody who may read every document.** It leaves out the links whose documents they may not read.

`lint` reports no problem and no warning.

## Commands

From the SDK's root folder, run `pnpm install && pnpm build` once, to build the builder this example uses. Then run these in this folder:

| Command | What it does |
|---|---|
| `pnpm build` | Writes `package/` from `config/`. |
| `pnpm check` | Checks that the committed `package/` is what `config/` builds, and changes nothing. |
| `pnpm test` | Runs the Code steps' files over a table of cases, checks the built package, then does the same check as `pnpm check`. |
| `pnpm typecheck` | Checks the types of the tests. |
