import {
  NOBODY, bind, create, decision, edges, end, flt, getByKey, graph, message, otherwise, ref, search, servicePrincipal, setvar, start, tpl, update,
  when, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const REQUEST = "${entity:request}";

// A request's reply address is the desk's address the email reached, any plus tag taken off, tagged `req-<thread>`.
// Only an email whose `to` is confirmed, an address the connection receives for, opens a request, so it is always one
// of the desk's own addresses.
const REPLY_ADDRESS = "{%- set addr = trigger.to.value | lower -%}" +
  "{%- set local = addr | split('@') | first | split('+') | first -%}{%- set domain = addr | split('@') | last -%}" +
  "{{ local ~ '+req-' ~ trigger.channel_thread_id ~ '@' ~ domain }}";

// The first recipient tagged `req-`, To or Cc, whatever the email's `to` is. Any other tagged recipient (a customer's
// own `bob+billing@…`, a desk published as `desk+web@…`) is not a reply address; the lookup by_reply, exact on the
// address and the sender, decides whether this one is.
const DESK_REPLY =
  "{%- set ns = namespace(address='') -%}{%- for t in trigger.channel_data.plus_tags -%}" +
  "{%- if not ns.address and t.tag[:4] == 'req-' -%}{%- set ns.address = t.address -%}{%- endif -%}" +
  "{%- endfor -%}{{ ns.address }}";

// Which request an email belongs to is the app's to find, from what the email carries, always paired with its sender,
// so only the request's customer adds to it:
// - an answer that kept its threading headers arrives on the request's own channel thread;
// - one that answers a thread that has since closed arrives on a new thread that continues it;
// - one whose mail client dropped them opens a new thread, but went to the request's reply address.
export const workflows = {
  answer: workflow(
    "answer",
    "Answer an email",
    "Files a new email as a request and acknowledges it, or adds a customer's answer to their request.",
    servicePrincipal("automation_principal_id"),
    NOBODY,
    graph(
      "Answer an email",
      [
        start(),
        getByKey("on_thread", "Find the request of this thread", REQUEST, "by_thread", [
          bind("thread", ref("trigger.channel_thread_id")),
          bind("customer", ref("trigger.from.value")),
        ]),
        decision("route", "An answer on its thread?", [
          when("e_known", { "==": [{ var: "nodes.on_thread.output.found" }, true] }),
          when("e_continues", { "!!": [{ var: "trigger.continues_channel_thread_id" }] }),
          otherwise("e_other"),
        ]),
        getByKey("on_earlier", "Find the request of the thread it continues", REQUEST, "by_thread", [
          bind("thread", ref("trigger.continues_channel_thread_id")),
          bind("customer", ref("trigger.from.value")),
        ]),
        decision("earlier", "An answer to a closed thread?", [
          when("e_earlier", { "==": [{ var: "nodes.on_earlier.output.found" }, true] }),
          otherwise("e_not_earlier"),
        ]),
        // The closed thread takes no more email, so the request follows its customer to the new one.
        update("follow", "Move the request to the new thread", REQUEST, "nodes.on_earlier.output.record.id", [
          bind("thread", ref("trigger.channel_thread_id")),
        ]),
        setvar("desk_tag", "Read the desk's reply address", [["desk_reply", tpl(DESK_REPLY)]]),
        decision("tagged", "Sent to a request's reply address?", [
          when("e_tagged", { "!!": [{ var: "vars.desk_reply" }] }),
          when("e_fresh", { "==": [{ var: "trigger.channel_data.to_confirmed" }, true] }),
          otherwise("e_unconfirmed"),
        ]),
        getByKey("by_tag", "Find the request of this address", REQUEST, "by_reply", [
          bind("reply_address", ref("vars.desk_reply")),
          bind("customer", ref("trigger.from.value")),
        ]),
        decision("matched", "Is it the sender's request?", [
          when("e_matched", { "==": [{ var: "nodes.by_tag.output.found" }, true] }),
          otherwise("e_unmatched"),
        ]),
        // A Cc'd participant who answers with headers lands on the customer's thread, and an acknowledgement there would
        // go to the customer: a thread that already holds a request takes no second one.
        search("held", "Does the thread hold a request?", REQUEST, [flt("thread", "eq", ref("trigger.channel_thread_id"))], { limit: 1 }),
        decision("taken", "Another sender's thread?", [
          when("e_taken", { ">": [{ var: "nodes.held.output.returnedCount" }, 0] }),
          otherwise("e_new"),
        ]),
        setvar("of_thread", "The thread's request", [
          ["request", ref("nodes.on_thread.output.record.id")],
          ["reply_to", ref("nodes.on_thread.output.record.reply_address")],
        ]),
        setvar("of_earlier", "The continued thread's request", [
          ["request", ref("nodes.on_earlier.output.record.id")],
          ["reply_to", ref("nodes.on_earlier.output.record.reply_address")],
        ]),
        setvar("of_tag", "The address's request", [
          ["request", ref("nodes.by_tag.output.record.id")],
          ["reply_to", ref("nodes.by_tag.output.record.reply_address")],
        ]),
        update("note", "Add the answer", REQUEST, "vars.request", [bind("latest", ref("trigger.text"))]),
        // A reply on the email's channel thread: AgentFlow writes To, Cc, Subject, In-Reply-To and References from the
        // thread. replyTo keeps the customer's next answer on the request's reply address.
        message("noted", "Confirm the answer", {
          connection: "mail_connection_id",
          channelThread: "{{ trigger.channel_thread_id }}",
          replyTo: "{{ vars.reply_to }}",
          text: "Thank you, we have added your message to your request.",
        }),
        create("file", "File the request", REQUEST, [
          bind("subject", ref("trigger.channel_data.subject")),
          bind("customer", ref("trigger.from.value")),
          bind("thread", ref("trigger.channel_thread_id")),
          bind("reply_address", tpl(REPLY_ADDRESS)),
          bind("latest", ref("trigger.text")),
        ]),
        message("ack", "Acknowledge the request", {
          connection: "mail_connection_id",
          channelThread: "{{ trigger.channel_thread_id }}",
          replyTo: REPLY_ADDRESS,
          text: "Thank you for writing to us. We have your request, and answering this email adds to it.",
        }),
        end("added", "Added to its request", "added"),
        end("filed", "Filed", "filed"),
        end("unmatched", "No request of this sender", "unmatched"),
        end("unconfirmed", "Not sent to the desk's own address", "unconfirmed"),
      ],
      edges(
        ["e_start", "start", "on_thread"],
        ["e_thread", "on_thread", "route"],
        ["e_known", "route", "of_thread"],
        ["e_continues", "route", "on_earlier"],
        ["e_other", "route", "desk_tag"],
        ["e_on_earlier", "on_earlier", "earlier"],
        ["e_earlier", "earlier", "follow"],
        ["e_not_earlier", "earlier", "desk_tag"],
        ["e_follow", "follow", "of_earlier"],
        ["e_desk_tag", "desk_tag", "tagged"],
        ["e_tagged", "tagged", "by_tag"],
        ["e_by_tag", "by_tag", "matched"],
        ["e_matched", "matched", "of_tag"],
        ["e_unmatched", "matched", "unmatched"],
        ["e_fresh", "tagged", "held"],
        ["e_held", "held", "taken"],
        ["e_taken", "taken", "unmatched"],
        ["e_new", "taken", "file"],
        ["e_of_thread", "of_thread", "note"],
        ["e_of_earlier", "of_earlier", "note"],
        ["e_of_tag", "of_tag", "note"],
        ["e_note", "note", "noted"],
        ["e_noted", "noted", "added"],
        ["e_file", "file", "ack"],
        ["e_ack", "ack", "filed"],
        ["e_unconfirmed", "tagged", "unconfirmed"],
      ),
    ),
  ),
};

export const triggers = {
  // Every email: an answer is matched whatever its `to`, and only a new request needs a confirmed one. Grouped by the
  // channel thread, so a customer's second email waits for the answer to their first.
  intake: {
    workflow: "answer",
    kind: "connected_app",
    config: {
      connection: "${param:mail_connection_id}",
      object_type: "message.received",
      change_kind: "created",
      filter: {},
      input_mappings: [],
      group: { by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" } },
    },
  },
};

export const actions = {};
