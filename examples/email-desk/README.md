# Email desk

`acme/email-desk` is a small AgentFlow app that answers email. It files each new email a customer sends to the desk as
a Request, acknowledges it on the email's own thread, and adds the customer's later answers to the same request. It
has no Agent step, no site and no UI module. It is the app package, described by `config/`.

Email is a channel of AgentFlow's messages: an email connection records `message.received` with `channel: "email"`,
and a Message step answers on the email's channel thread. AgentFlow threads email by its standard headers: the
answer goes to the customer with `Re: ` and the thread's subject, `In-Reply-To` the newest email it received and
`References` the thread's chain, and a customer's answer that keeps those headers arrives on the same thread. Which
request an email belongs to is the app's to decide, from what the email carries (`properties.channel_data`).

The "Answer an email" workflow:

1. takes every email the mailbox receives, and looks for its request, always paired with the sender, so only the
   request's customer adds to it: first by its channel thread (`by_thread`), since an answer that kept its headers
   arrives on the request's thread; then by the thread it continues (`continues_channel_thread_id`), since an answer
   to a thread that has since closed arrives on a new one, and the request then follows to it; then by the request's
   own reply address, `desk+req-<thread>@…` (`by_reply`), for one whose mail client dropped the headers. It takes that
   address from the first recipient, To or Cc, whose tag starts `req-`, whatever the email's `to` is:
   `channel_data.plus_tags` lists every tagged address, a customer's own `bob+billing@…` among them, and the exact
   lookup decides;
2. adds the customer's answer to their request and says so, on the thread;
3. files any other email whose receiving address is confirmed as a new request, and acknowledges it on its thread
   with `replyTo` set to the request's reply address, so the customer's next answer comes back to it;
4. leaves alone an email sent to a reply address that names no request of its sender (a stranger who copies one finds
   nothing), a new email whose receiving address is not confirmed, and a new email on a thread that already holds a
   request (below).

**A participant is not the customer.** Someone Cc'd on the customer's first email who answers it with its headers
lands on the customer's thread. The desk adds nothing of theirs to the customer's request, and files no request for
them there, since its acknowledgement would go to the customer: the email ends `unmatched`. Matching participants is
an app's choice.

Two limits follow from that rule:

- **`unmatched` is silent.** The sender gets no reply and nobody at the desk is told. The same happens to a
  customer who writes from another address. A real desk would route such an email to a person.
- **Only the customer's own answer carries a request across a close.** If a participant is the first to answer
  after the customer's thread has closed, the new thread is theirs: they get a request of their own, and the
  customer's request stays on the closed thread. A later answer of the customer's to the desk's tagged reply
  address still finds it; one to the plain desk address ends `unmatched`.

## What to read

| File | What it shows |
|---|---|
| `config/build/desk.mjs` | The workflow and its trigger: `message.received` on the mailbox, grouped by the channel thread; only the branch that opens a request asks for a confirmed receiving address (`channel_data.to_confirmed`). |
| `config/entities/request.json` | The Request entity and its two keys, each paired with the customer: the thread it is answered on, and the reply address. |
| `config/package-manifest.json` | The manifest: `mail_connection_id` is a `messaging` `connection_ref`, which an admin binds to an email connection, listed in `egress` by connection. |
| `sandbox.json` | A sandbox with an email `loopback` that serves `desk@example.com`, bound to the mailbox. |
| `e2e/email.sandbox.test.ts` | The sandbox test: it injects email on the loopback and reads the desk's answers. |
| `package/` | What `config/` builds into. Committed, so a reviewer reads what ships. |

Things to notice:

- **The mailbox parameter is `messaging`.** A Message step sends through a messaging `connection_ref`, and setup takes
  an email connection for one. A `message.*` trigger on a parameter of category `email` reads email too, but a Message
  step cannot name that parameter.
- **Never answer from an unconfirmed `to`.** `to` is the address the email reached only when the connection receives
  for it (its `serves`, or a domain it receives on); otherwise it is the first To address, which the sender chose,
  and `channel_data.to_confirmed` is false. Only a new request needs a confirmed `to`, since its reply address is built
  from it; an answer is matched whatever its `to`, because its reply goes out From its thread's business address. So
  with `serves` listing several exact addresses, an answer to `desk+req-<thread>@…` still lands on its request, but a new
  email to a plus-tagged address opens a request only when `serves` covers that address too (`*@<domain>`, or a single
  served address).
- **`serves` names the desk's mailboxes.** On a sandbox's `loopback` it is set in `sandbox.json`; on a Resend
  connection, through the API. With `serves`, the receiving address is one it covers, or the one address it serves.
- **The sender is never verified.** An email's `from` carries `verified: null`, since a passing DMARC check proves a
  domain, not a mailbox, so the key pairs the tag with the sender rather than trusting either alone. An Agent step on
  such a workflow offers a workflow tool only where its `toolSettings` says `requires: "none"`, and only a tool anyone
  may use should say so.

## Commands

From the SDK's root folder, run `pnpm install && pnpm build` once, to build the builder this example uses. Then run
these in this folder:

| Command | What it does |
|---|---|
| `pnpm build` | Writes `package/` from `config/`. |
| `pnpm check` | Checks that the committed `package/` is what `config/` builds, and changes nothing. |
| `pnpm test` | Builds the package from `config/` with the built builder and checks the trigger and the replies, then the same check as `pnpm check`. |
| `pnpm test:sandbox` | After `agentflow-app deploy --sandbox` (with `AGENTFLOW_URL` and `AGENTFLOW_SANDBOX_KEY` set): injects an email on the sandbox's loopback with `agentflow-app sandbox mail-in`, waits for the desk's answer with `sandbox mail-out`, then injects the customer's answer on the thread and waits for that one too. |

AgentFlow's own tests install this `package/` as committed and drive the same conversation on a Resend connection,
the answer that lost its headers and a stranger's copied tag included (`email_desk_example.rs` in the API's tests).
The builder's README documents `config/` and the other commands (`seal`, `lint`, `deploy`).
