# Chat assistant

`acme/chat-assistant` is a small AgentFlow app that answers customers who write on a messaging channel (website
chat, SMS or a webhook relay) with the whole conversation in view. It has no site and no UI module. It is the app
package, described by `config/`.

Its Conversation entity's conversation is **bound to a channel**: the `channel` member names the `channels`
connection parameter, so AgentFlow itself writes every message a customer sends on those connections, and every
answer the app sends, as Message records of the customer's Conversation record. The app copies nothing. Each
`message.received` starts the "Answer a customer" workflow, which:

1. starts with the customer's Conversation record as its subject, the message already written into it;
2. reads the conversation (`conversation: { thread: "{{ subject.record_id }}", window: 30 }`), the customer's
   messages and the earlier answers, and writes an answer, streamed to a chat visitor as it is written;
3. replies on the conversation (`conversation: "{{ subject.record_id }}"`), which sends the answer on the
   conversation's channel thread and writes it into the record, after the messages the agent read.

## What to read

| File | What it shows |
|---|---|
| `config/entities/conversation.json` | The thread entity and its `conversation`, with `channel`: the connections, the author options the platform writes (`authors`), the status of every record it writes (`sent`), and the fields it fills (`fill`): the channel, the customer's address and name, the conversation this one continues, and each answer's delivery. |
| `config/entities/message.json` | The messages entity: a plain number `order`, which the platform fills from the channel thread's own sequence, the author, body, files, status and key roles, and the delivery field. |
| `config/build/answer.mjs` | The workflow and its trigger. The trigger is grouped by the channel thread, so a message that arrives while a run answers waits for it. |
| `config/package-manifest.json` | The manifest: `channels` is a `multiple` messaging `connection_ref`, also listed in `egress` by connection. |
| `package/` | What `config/` builds into. Committed, so a reviewer reads what ships. |

Things to notice:

- **The records keyed `in:` and `out:` are the platform's.** Their role fields and the `fill` fields are written by
  AgentFlow, and any other writer that changes one is refused (`CONVERSATION_FIELD_PLATFORM_OWNED`). The app's own
  records (a draft, a note) are ordinary.
- **A burst is answered once.** A message that arrives while the conversation is being answered waits on the group.
  When its run would start, a start whose messages an answer already covered (the agent read them) does not
  happen, and is recorded as `already_answered`.
- **Nothing sits between the Agent step and the Message step**, so a chat visitor reads the answer as it is written.
  An app that lets a person take over decides before the Agent step, with a Decision on a field of `subject.record`.
- **The service principal reads both entities organization-wide**, through the Conversation readers group, which the
  admin adds it to: the platform's records have no creator or owner, so a grant scoped to either would hide them.

## Commands

From the SDK's root folder, run `pnpm install && pnpm build` once, to build the builder this example uses. Then run
these in this folder:

| Command | What it does |
|---|---|
| `pnpm build` | Writes `package/` from `config/`. |
| `pnpm check` | Checks that the committed `package/` is what `config/` builds, and changes nothing. |
| `pnpm test` | Builds the package from `config/` with the built builder and checks the binding, the reply and the trigger's group, then the same check as `pnpm check`. |

The builder's README documents `config/` and the other commands (`seal`, `lint`, `deploy`).
