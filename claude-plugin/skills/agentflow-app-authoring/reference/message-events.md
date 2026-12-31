<!-- Generated from the backend messaging contract. Do not edit: the message_reference test of agentflow-integrations rewrites it, and its failure message says how. -->

# Message events

A `connected_app` trigger on a messaging or email connection starts a run on a `message.*` event. Every field sits under `properties` and is addressed as `properties.<name>`. "Sensitive by default" marks personal data or message content: a run reads it in full, as it reads every field, so copy it only where the people who read it may see it. Empty means absent or null.

`channel` is one of `chat`, `sms`, `whatsapp`, `messenger`, `slack`, `teams`, `voice`, `webhook`, `email`.

## Identities

`from` and `to` are each an identity, `{kind, value, display, verified}`. `kind` is one of `email`, `phone`, `handle`, `visitor`; a `phone` value is E.164, and a `visitor` value is the chat thread's id. `to` is one identity, not a list: on email it is the address the connection received the message on, and every To address is in `channel_data.to_all`. `from_value`, `from_kind` and `to_value` repeat the identities' `value` and `kind` as plain text: filter a sender on those. `display` is the name the channel shows, or null. `verified` is null for a sender nobody proved, else an object whose `method` is one of `site`, `email_code`, `agentflow`, `channel`, with what that method proved:

| method | `verified` |
|---|---|
| `site` | `{method, sub, email, name}` |
| `email_code` | `{method, email}` |
| `agentflow` | `{method, sub, email, user_id?}`: never a name, which the account holder chose. In a chat app ("Chat apps", below) `{method, user_id}` alone, for a member whose account there is linked to their AgentFlow person, in private or in a thread where nobody else had written to AgentFlow or answered a question by its buttons; else null, as in a thread AgentFlow began or cannot vouch for |
| `channel` | `{method, phone}`, `{method, email}` or `{method, user_id, email?}` |

## `message.received`

Message received

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `text` | text | yes | the message carries no text; on a website chat a file sent with no words has `""`, not null |
| `attachments` | attachment_list | yes | an empty list when no attachment was stored; it holds names and ids, and an Agent step sends the files with `{ message: true }` in its `attachments` (`workflows.md`) |
| `reply_window_ends_at` | datetime | no | the channel imposes no reply window |
| `channel_data` | object | yes | an empty object when the channel adds nothing |
| `continues_channel_thread_id` | text | no | null when no closed conversation with the same channel, business address and customer still exists, and always on chat |
| `choice` | object | yes | the person wrote words, or pressed a choice of a question already answered; else `{key, label, message_id}`, the choice of a Message step's `choices` they pressed, with its label also in `text` and that step's `outbound_id` as `message_id` |

## `message.sent`

Message sent

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `sent_by_workflow_id` | workflow_ref | no | the message was not sent by a workflow step |
| `sent_by_instance_id` | text | no | the message was not sent by a workflow step |
| `sent_by_node_id` | text | no | the message was not sent by a workflow step |
| `outbound_id` | text | no | never |
| `channel_data` | object | yes | the channel adds nothing |

## `message.delivered`

Message delivered

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `sent_by_workflow_id` | workflow_ref | no | the message was not sent by a workflow step |
| `sent_by_instance_id` | text | no | the message was not sent by a workflow step |
| `sent_by_node_id` | text | no | the message was not sent by a workflow step |
| `outbound_id` | text | no | the message was not sent through a connection by this platform |
| `reason` | text | no | the provider gives no detail |
| `channel_data` | object | yes | the channel adds nothing |

## `message.read`

Message read

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `sent_by_workflow_id` | workflow_ref | no | the message was not sent by a workflow step |
| `sent_by_instance_id` | text | no | the message was not sent by a workflow step |
| `sent_by_node_id` | text | no | the message was not sent by a workflow step |
| `outbound_id` | text | no | the message was not sent through a connection by this platform |
| `reason` | text | no | the provider gives no detail |
| `channel_data` | object | yes | the channel adds nothing |

## `message.failed`

Message failed

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `sent_by_workflow_id` | workflow_ref | no | the message was not sent by a workflow step |
| `sent_by_instance_id` | text | no | the message was not sent by a workflow step |
| `sent_by_node_id` | text | no | the message was not sent by a workflow step |
| `outbound_id` | text | no | the message was not sent through a connection by this platform |
| `reason` | text | no | the provider gives no explanation |
| `permanent` | boolean | no | the provider does not say whether retrying can help |
| `parts_confirmed` | number | no | the message was not sent in parts |
| `channel_data` | object | yes | the channel adds nothing |

## `message.opted_out`

Recipient opted out

The recipient asked not to be contacted on this channel again, as an email's spam complaint does. `outbound_id` and `sent_by_*` name the message it answers when the provider names one.

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `provider_message_id` | text | no | the provider names no id for the message |
| `channel_thread_id` | text | no | the message belongs to no channel thread |
| `thread_id` | text | no | the message belongs to no channel thread (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the provider reports no sender |
| `to` | object | yes | the provider reports no recipient |
| `from_value` | text | yes | the provider reports no sender |
| `from_kind` | text | no | the provider reports no sender |
| `to_value` | text | yes | the provider reports no recipient |
| `sent_at` | datetime | no | the provider reports no time for the message |
| `sent_by_workflow_id` | workflow_ref | no | the message was not sent by a workflow step |
| `sent_by_instance_id` | text | no | the message was not sent by a workflow step |
| `sent_by_node_id` | text | no | the message was not sent by a workflow step |
| `outbound_id` | text | no | the message was not sent through a connection by this platform |
| `reason` | text | no | the provider gives no explanation |
| `channel_data` | object | yes | the channel adds nothing |

## `message.thread_closed`

Conversation closed

A conversation thread closed. `reason` is `idle` (no message from the customer for the deployment's idle horizon, 30 days by default), `expired` (a website chat 24 hours after its last message, or 7 days after it opened) or `closed_by_visitor` (the visitor ended the chat). `closed_at` is when it closed, which can be a few minutes before the event is recorded. A thread that never received a message, or whose connection was removed, records none. The event is not ordered against the others: when the customer writes again, the new thread's `message.received`, whose `continues_channel_thread_id` names this thread, can arrive first. Compare `closed_at` with the newest message's `sent_at` before acting on a close, so a stale one does not end a conversation that has resumed.

| field | type | sensitive by default | empty when |
|---|---|---|---|
| `provider` | text | no | never |
| `channel` | text | no | never |
| `channel_thread_id` | text | no | never |
| `thread_id` | text | no | never (the old name of `channel_thread_id`, written beside it for one release) |
| `from` | object | yes | the conversation recorded no customer |
| `to` | object | yes | the conversation recorded no business address, and always on chat |
| `from_value` | text | yes | the conversation recorded no customer |
| `from_kind` | text | no | the conversation recorded no customer |
| `to_value` | text | yes | the conversation recorded no business address, and always on chat |
| `reason` | text | no | never |
| `closed_at` | datetime | no | never |

## The email channel

An email connection records its events with `channel: "email"`. `from` is the sender's address with the name in From as `display`, and its `verified` is always null: a passing DMARC check proves a domain, not a mailbox. `to` is the address the message was received on, the first the connection receives for (an address its `serves` covers, or with no `serves`, one on a domain it receives for): the delivery's own recipient (`Delivered-To`, else `X-Original-To`), then the To addresses, then the Cc ones; when none is, the one address the connection serves, if it serves exactly one (a blind copy, an alias). A header naming an address the connection does not receive for is ignored, since a sender can write any header. When nothing the connection receives for is found, `to` is the first To address, which the sender chose, and `channel_data.to_confirmed` is false: do not answer from it. `reply_window_ends_at` is null. A Resend bounce, failure or suppression is `message.failed`, its `permanent` true when retrying cannot help; a spam complaint is `message.opted_out`. Every email event but a close carries these members of `channel_data`, addressed as `properties.channel_data.<name>`. A run's `trigger.channel_data` leaves out `html` and `headers`, which can be large: map them from the event when a run needs them.

| member | type | sensitive by default | events | empty when |
|---|---|---|---|---|
| `subject` | text | yes | every event | the message has no subject |
| `message_id` | text | no | every event | the Message-ID is unknown |
| `to_all` | address_list | yes | every event | an empty list when the provider names no recipient |
| `cc` | address_list | yes | every event | an empty list when the message has no Cc |
| `reply_to` | address_list | yes | `message.received` | an empty list when the message names no Reply-To |
| `html` | text | yes | `message.received` | the message has no HTML part, or could not be read |
| `headers` | object | yes | `message.received` | an empty object when the message could not be read |
| `attachments_not_stored` | object | yes | `message.received` | an empty list when every attachment was stored |
| `attachments_unreadable` | boolean | no | `message.received` | never; false unless the attachment list could not be read |
| `to_confirmed` | boolean | no | `message.received` | never; false while `to` is only the first To address, which the sender chose |
| `in_reply_to` | text | no | `message.received` | the message is not a reply |
| `references` | text_list | no | `message.received` | an empty list when the message carries no References header |
| `plus_tags` | plus_tag_list | yes | `message.received` | an empty list when no recipient address carries a tag |
| `message_id_source` | text | no | `message.sent` | no Message-ID is known for the message |

## The website chat channel

A website chat connection's `message.received` carries these members of `channel_data`, beside `given_email` and `origin`, addressed as `properties.channel_data.<name>`. A trigger can filter on `message_type` and `captured`. `captured` says how the picture was made, not that something is wrong: people capture a page to ask about it too. `capture` is `{page, browser, window, language, site}`: `page` is the path of the page the visitor was on, with no query, and `site` is `{release, values}`, what the website passed with `setPageContext()`, or null. All of it comes from the visitor's browser and proves nothing.

| member | type | sensitive by default | empty when |
|---|---|---|---|
| `message_type` | enum | no | never; `image` for a picture, a capture included |
| `captured` | boolean | no | never; false unless the picture came from Capture screen |
| `capture` | object | yes | the message came with no capture |

## Chat apps

A connection to a chat platform people work in (`slack`) starts a run on a private message to AgentFlow, or on a message in a channel that mentions it, except in a channel shared with another company, where nothing starts a run. Such a connection can be made only where the AgentFlow deployment has set that platform up, so an app must not require one (`workflows.md`, "A channel of a chat app", says what to do instead). `from` is the sender's id on the platform and `to` the place's. Its `message.received` carries these members of `channel_data`, addressed as `properties.channel_data.<name>`, so one workflow can take one channel and another workflow the next. `sender_email` is what the workspace holds and proves nothing: an administrator of the workspace can set it to any address.

| member | type | sensitive by default | empty when |
|---|---|---|---|
| `place` | enum | no | never; a conversation of several people counts as a `channel` |
| `place_id` | text | no | never |
| `place_name` | text | no | the place has no name, as a private conversation, or it could not be read |
| `sender_kind` | enum | no | never |
| `sender_email` | text | yes | the platform gives no email for the sender |
| `attachments_not_stored` | object | yes | absent when every file was stored |

## Which provider sends which event

| provider | `message.received` | `message.sent` | `message.delivered` | `message.read` | `message.failed` | `message.opted_out` | `message.thread_closed` |
|---|---|---|---|---|---|---|---|
| `webhook` | ✓ | ✓ |  |  | ✓ |  | ✓ |
| `loopback_messaging` | ✓ | ✓ |  |  |  |  | ✓ |
| `messenger` | ✓ | ✓ | ✓ | ✓ | ✓ |  | ✓ |
| `slack` | ✓ | ✓ |  |  | ✓ |  | ✓ |
| `chat` | ✓ | ✓ |  |  |  |  | ✓ |
| `resend` | ✓ | ✓ | ✓ |  | ✓ | ✓ | ✓ |
| `loopback` | ✓ | ✓ |  |  |  |  | ✓ |
