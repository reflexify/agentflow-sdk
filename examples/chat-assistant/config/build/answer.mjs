import {
  NOBODY, edges, end, graph, message, node, servicePrincipal, start, workflow,
} from "@reflexify/agentflow-app-builder/workflow";

const CONVERSATION = "${entity:conversation}";

// The conversation entity is bound to the channels parameter (its conversation's `channel`), so AgentFlow writes
// each customer message into the customer's Conversation record before any run starts, and gives the run that
// record as its subject. The Agent step reads the whole conversation from it, the customer's messages and the
// earlier answers, and the Message step replies on the record's channel thread and writes the answer into it.
export const workflows = {
  answer: workflow(
    "answer",
    "Answer a customer",
    "Answers the newest messages of a conversation, with the whole conversation in view.",
    servicePrincipal("automation_principal_id"),
    NOBODY,
    graph(
      "Answer a customer",
      [
        start({ subject: CONVERSATION }),
        node("answer", "Answer", "agent", {
          systemPrompt:
            "You answer the organization's customers. The conversation so far is above: answer what the customer " +
            "wrote since your last answer, in their language. When you do not know, say so and offer to have a " +
            "person follow up.",
          model: "${param:assistant_model}",
          conversation: { thread: "{{ subject.record_id }}", window: 30 },
          stream: { label: "Writing a reply" },
        }),
        // Nothing sits between the two steps, so a chat visitor reads the answer as the model writes it.
        message("reply", "Reply", {
          connection: "channels",
          conversation: "{{ subject.record_id }}",
          text: "{{ nodes.answer.output.text }}",
        }),
        end("done", "Answered", "answered"),
      ],
      edges(["e_start", "start", "answer"], ["e_answer", "answer", "reply"], ["e_reply", "reply", "done"]),
    ),
  ),
};

export const triggers = {
  // Grouped by the channel thread: a message that arrives while a run answers this conversation waits for it, and
  // the next run answers what is still unanswered. A run whose messages an answer already covered does not start.
  inbound: {
    workflow: "answer",
    kind: "connected_app",
    config: {
      connection: "${param:channels}",
      object_type: "message.received",
      change_kind: "created",
      filter: {},
      input_mappings: [],
      group: { by: { kind: "template", template: "{{ event.properties.channel_thread_id }}" } },
    },
  },
};

export const actions = {};
