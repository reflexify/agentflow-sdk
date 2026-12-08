import { at, isObject, onlyMembers, refuse } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";
import { checkConnectionUse, classifiedByUnit, fieldOf } from "./invariants.js";
// The first platform month whose builds write a conversation bound to a channel, and read a Message step's
// conversation, draft and answers and an Agent step's conversation.channelThread. An older build refuses the
// conversation's channel member and drops the steps' members.
export const CONVERSATION_CHANNEL_PLATFORM = "2028.02";
// What a reply's delivery fill can hold, so the options an enum field filling it must offer.
const DELIVERY_STATES = ["queued", "sent", "delivered", "read", "failed", "interrupted"];
const PARAM = /^\$\{param:([a-z][a-z0-9_-]*)\}$/;
const ENTITY = /^\$\{entity:([a-z][a-z0-9_-]*)\}$/;
const options = (field) => (Array.isArray(field?.enum_values) ? field.enum_values : []).flatMap((o) => isObject(o) && typeof o.value === "string" ? [o.value] : []);
// Whether an entity's conversation is bound to a channel.
export const holdsConversationChannel = (file) => isObject(file.conversation) && file.conversation.channel != null;
// Who creates a bound conversation's thread record: the platform (the default) or the app's own workflow, through an
// Entity Record step's channelThread.
const THREAD_RECORD_MODES = ["platform", "app"];
// Whether the app creates the entity's thread records itself: its conversation is bound to a channel with
// thread_record "app".
export const appCreatesThreadRecords = (file) => isObject(file.conversation) && isObject(file.conversation.channel) && file.conversation.channel.thread_record === "app";
// A conversation's channel as AgentFlow verifies it in a package: the connections are a messaging connection_ref
// parameter, one or a set, and each thread fill is a field the entity declares. When the messages entity is the
// package's own, also what the platform's own writes need of it, which AgentFlow refuses at install: the order a
// plain number, the authors and the sent status options of the right fields, the delivery fill a field of its own,
// and no unit classification on either side.
export function checkConversationChannel(file, sources, connections, where) {
    const conversation = file.conversation;
    const channel = conversation.channel;
    const base = "/conversation/channel";
    const bad = (pointer, why) => refuse(where, pointer, `${why} (entity.conversation_channel_invalid)`);
    if (!isObject(channel))
        bad(base, "channel is an object with connections, authors, sent and an optional fill");
    const c = channel;
    onlyMembers(c, CONFIG_MEMBERS.conversation_channel, where, base);
    const param = typeof c.connections === "string" ? PARAM.exec(c.connections)?.[1] : undefined;
    if (param === undefined) {
        bad(at(base, "connections"), "connections is a connection_ref parameter of category messaging, written ${param:<key>}; a multiple one binds several connections");
    }
    if (!connections.has(param))
        bad(at(base, "connections"), `${param} is not a connection_ref parameter of the package`);
    checkConnectionUse(connections, "conversation_channel", param, where, at(base, "connections"));
    if (!isObject(c.authors))
        bad(at(base, "authors"), "authors names the author options the platform writes: { customer, agent, person } and an optional system");
    const authors = c.authors;
    onlyMembers(authors, CONFIG_MEMBERS.channel_authors, where, at(base, "authors"));
    for (const who of ["customer", "agent", "person", "system"]) {
        const option = authors[who];
        if (option === undefined && who === "system")
            continue;
        if (typeof option !== "string" || option === "")
            bad(at(at(base, "authors"), who), `authors.${who} is an option of the author field`);
    }
    if (typeof c.sent !== "string" || c.sent === "")
        bad(at(base, "sent"), "sent is the status option of every record the platform writes");
    if (c.thread_record !== undefined && !THREAD_RECORD_MODES.includes(c.thread_record)) {
        bad(at(base, "thread_record"), `thread_record is "platform", the default, or "app", not ${JSON.stringify(c.thread_record)}`);
    }
    const appThread = c.thread_record === "app";
    const fill = c.fill === undefined ? {} : c.fill;
    if (!isObject(fill))
        bad(at(base, "fill"), "fill is an object naming the fields the platform fills");
    const fills = fill;
    onlyMembers(fills, CONFIG_MEMBERS.channel_fill, where, at(base, "fill"));
    for (const member of ["channel", "customer", "customer_name", "continues"]) {
        const key = fills[member];
        if (key === undefined)
            continue;
        const here = at(at(base, "fill"), member);
        if (appThread) {
            bad(here, `the app creates the thread record when thread_record is app, so the platform fills nothing on ${file.key}; the app sets its own fields, and fill may name only delivery`);
        }
        const field = typeof key === "string" ? fieldOf(file, key) : undefined;
        if (field === undefined)
            bad(here, `${String(key)} is not a field of ${file.key}: fill.${member} names a field the thread entity declares`);
        const fits = member === "continues"
            ? field.type === "reference" && field.target_entity_id === `\${entity:${file.key}}`
            : field.type === "text";
        if (!fits)
            bad(here, `${String(key)} must be ${member === "continues" ? `a reference to ${file.key} itself` : "a text field"}`);
    }
    const messagesKey = isObject(conversation.messages) && typeof conversation.messages.entity_id === "string"
        ? ENTITY.exec(conversation.messages.entity_id)?.[1]
        : undefined;
    const messages = messagesKey === undefined ? undefined : sources.get(messagesKey);
    // An app files its own thread record; the platform still creates every message record.
    if (!appThread && classifiedByUnit(file))
        bad(base, `${file.key} requires unit classification, and the platform has no unit to file a customer's message in`);
    // A messages entity another package exports is the platform's to judge at install.
    if (messages === undefined)
        return;
    if (classifiedByUnit(messages))
        bad(base, `${messages.key} requires unit classification, and the platform has no unit to file a customer's message in`);
    const order = typeof conversation.order === "string" ? fieldOf(messages, conversation.order) : undefined;
    if (order !== undefined && order.type !== "number") {
        bad("/conversation/order", `${String(conversation.order)} is a ${String(order.type)} field, and a conversation bound to a channel orders by a plain number field the platform fills from the channel thread's own sequence`);
    }
    const author = isObject(conversation.author) ? conversation.author : {};
    const authorField = typeof author.field === "string" ? fieldOf(messages, author.field) : undefined;
    const speakers = isObject(author.speakers) ? author.speakers : {};
    if (authorField !== undefined) {
        for (const [who, wants] of [["customer", "user"], ["agent", "assistant"], ["person", "assistant"], ["system", undefined]]) {
            const option = authors[who];
            if (typeof option !== "string")
                continue;
            const here = at(at(base, "authors"), who);
            if (!options(authorField).includes(option))
                bad(here, `${option} is not an option of ${String(author.field)}`);
            if (wants !== undefined && speakers[option] !== wants)
                bad(here, `the ${who} option ${option} must be spoken as ${wants} in author.speakers`);
        }
    }
    const status = isObject(conversation.status) ? conversation.status : {};
    const statusField = typeof status.field === "string" ? fieldOf(messages, status.field) : undefined;
    if (statusField !== undefined && (!options(statusField).includes(c.sent) || c.sent === status.draft)) {
        bad(at(base, "sent"), `${String(c.sent)} must be an option of ${String(status.field)} other than the draft option`);
    }
    const delivery = fills.delivery;
    if (delivery !== undefined) {
        const here = at(at(base, "fill"), "delivery");
        const field = typeof delivery === "string" ? fieldOf(messages, delivery) : undefined;
        if (field === undefined)
            bad(here, `${String(delivery)} is not a field of ${messages.key}: fill.delivery names a field of the messages entity`);
        const roles = [conversation.order, author.field, conversation.body, conversation.attachments, status.field, conversation.key,
            isObject(conversation.messages) ? conversation.messages.via : undefined];
        if (roles.includes(delivery))
            bad(here, `${String(delivery)} already plays a role; delivery needs a field of its own`);
        const fits = field.type === "text" || (field.type === "enum" && DELIVERY_STATES.every((state) => options(field).includes(state)));
        if (!fits)
            bad(here, `${String(delivery)} must be a text field, or an enum field offering ${DELIVERY_STATES.join(", ")}`);
    }
}
//# sourceMappingURL=conversation.js.map