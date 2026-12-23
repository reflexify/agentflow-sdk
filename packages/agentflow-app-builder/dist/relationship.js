import path from "node:path";
import { at, isObject, kindOf, onlyMembers, readJson, refuse, targetEntity, translate } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";
import { eachNode } from "./workflow.js";
const KEY = /^[a-z][a-z0-9_]*$/;
// A local key as the package manifest takes one.
const LOCAL_KEY = /^[a-z](?:[a-z0-9]|_(?!_)){0,39}$/;
const SCALARS = ["string", "number", "boolean"];
const FORMATS = ["date", "date-time"];
function text(value, where, pointer) {
    if (typeof value !== "string" || value.trim() === "")
        refuse(where, pointer, "must be text that is not blank");
}
// Users, Groups and Units have no records of their own for a relationship to join.
function endpoint(value, where, pointer) {
    if (typeof value !== "string")
        refuse(where, pointer, "must be an entity, written ${entity:<key>}");
    const out = targetEntity(value, where, pointer);
    if (out.startsWith("@req:"))
        refuse(where, pointer, "Users, Groups and Units cannot be an end of a relationship: use a reference field");
    return out;
}
function cardinalityOf(value, where) {
    const pointer = "/cardinality";
    if (!isObject(value))
        refuse(where, pointer, "must be an object");
    onlyMembers(value, CONFIG_MEMBERS.relationship_cardinality, where, pointer);
    for (const member of CONFIG_MEMBERS.relationship_cardinality) {
        const here = at(pointer, member);
        const count = value[member];
        if (!isObject(count))
            refuse(where, here, "must be { minimum, maximum }");
        onlyMembers(count, CONFIG_MEMBERS.relationship_occurrence, where, here);
        const { minimum, maximum } = count;
        if (!Number.isInteger(minimum) || minimum < 0)
            refuse(where, at(here, "minimum"), "must be a whole number from 0");
        if (maximum === null || maximum === undefined)
            continue;
        if (!Number.isInteger(maximum) || maximum < 1 || maximum < minimum) {
            refuse(where, at(here, "maximum"), "must be null or left out for no limit, or a whole number from 1 that is at least minimum");
        }
    }
}
function choices(list, labelled, where, pointer) {
    if (!Array.isArray(list) || list.length === 0)
        refuse(where, pointer, "must list at least one option");
    const seen = new Set();
    list.forEach((option, i) => {
        const here = at(pointer, i);
        if (labelled) {
            if (!isObject(option))
                refuse(where, here, "must be { const, title }");
            onlyMembers(option, CONFIG_MEMBERS.relationship_choice, where, here);
        }
        const value = labelled ? option.const : option;
        text(value, where, labelled ? at(here, "const") : here);
        if (seen.has(value))
            refuse(where, here, `${String(value)} is listed twice`);
        seen.add(value);
    });
}
// Whether the schema names its options, checking them when it does.
function optionsOf(schema, where, pointer) {
    if ("oneOf" in schema && "enum" in schema)
        refuse(where, pointer, "holds both oneOf and enum: name the options once");
    const member = "oneOf" in schema ? "oneOf" : "enum" in schema ? "enum" : undefined;
    if (member === undefined)
        return false;
    choices(schema[member], member === "oneOf", where, at(pointer, member));
    return true;
}
// One attribute, as AgentFlow reads it: text, a number, a yes/no, a date, a date and time, or one or several options.
function attribute(value, where, pointer) {
    if (!isObject(value))
        refuse(where, pointer, "must be a schema object");
    onlyMembers(value, CONFIG_MEMBERS.relationship_attribute, where, pointer);
    text(value.title, where, at(pointer, "title"));
    if (value.type === "array") {
        for (const member of ["format", "oneOf", "enum"])
            if (member in value)
                refuse(where, at(pointer, member), "belongs to a single value: an array names its options in items");
        const here = at(pointer, "items");
        if (!isObject(value.items))
            refuse(where, here, "must name the options, as oneOf or enum");
        onlyMembers(value.items, CONFIG_MEMBERS.relationship_items, where, here);
        if (value.items.type !== undefined && value.items.type !== "string")
            refuse(where, at(here, "type"), "must be string");
        if (!optionsOf(value.items, where, here))
            refuse(where, here, "must name the options, as oneOf or enum: a list of free values is not supported");
        return;
    }
    for (const member of ["items", "uniqueItems"])
        if (member in value)
            refuse(where, at(pointer, member), "belongs to an array");
    const options = optionsOf(value, where, pointer);
    if (!(options && value.type === undefined) && !SCALARS.includes(value.type)) {
        refuse(where, at(pointer, "type"), "must be string, number, boolean or array");
    }
    if (value.type === "number" || value.type === "boolean") {
        if (options)
            refuse(where, pointer, `a ${value.type} takes no options`);
        if ("format" in value)
            refuse(where, at(pointer, "format"), `a ${value.type} takes no format`);
    }
    if ("format" in value) {
        if (options)
            refuse(where, at(pointer, "format"), "an attribute with options takes no format");
        if (!FORMATS.includes(value.format))
            refuse(where, at(pointer, "format"), `must be ${FORMATS.join(" or ")}`);
    }
}
function attributeSchema(value, where) {
    const pointer = "/attribute_schema";
    if (!isObject(value))
        refuse(where, pointer, "must be a schema object");
    onlyMembers(value, CONFIG_MEMBERS.relationship_attributes, where, pointer);
    if (value.type !== "object")
        refuse(where, at(pointer, "type"), "must be object");
    if (value.additionalProperties !== undefined && value.additionalProperties !== false)
        refuse(where, at(pointer, "additionalProperties"), "must be false");
    const properties = value.properties ?? {};
    if (!isObject(properties))
        refuse(where, at(pointer, "properties"), "must be an object");
    for (const [key, schema] of Object.entries(properties)) {
        const here = at(at(pointer, "properties"), key);
        if (!KEY.test(key))
            refuse(where, here, "an attribute key starts with a lowercase letter and holds lowercase letters, digits and _");
        attribute(schema, where, here);
    }
    for (const member of ["required", "x-order"]) {
        const list = value[member];
        if (list === undefined)
            continue;
        if (!Array.isArray(list))
            refuse(where, at(pointer, member), "must be a list of attribute keys");
        list.forEach((key, i) => {
            const here = at(at(pointer, member), i);
            if (typeof key !== "string" || !Object.hasOwn(properties, key))
                refuse(where, here, `${String(key)} is not an attribute of the relationship`);
            if (list.indexOf(key) !== i)
                refuse(where, here, `${key} is listed twice`);
        });
    }
}
export function relationshipObject(configDir, key) {
    const where = `relationships/${key}.json`;
    const file = readJson(path.join(configDir, where));
    if (!isObject(file))
        return refuse(where, "", "must be an object");
    const { key: own, ...rest } = file;
    if (own !== key)
        refuse(where, "/key", `is ${own}, not ${key}`);
    if (!LOCAL_KEY.test(key))
        refuse(where, "/key", "a key starts with a lowercase letter and holds up to 40 lowercase letters, digits and single _");
    onlyMembers(rest, CONFIG_MEMBERS.relationship.filter((member) => member !== "key"), where, "");
    for (const member of ["display_name", "start_entity", "end_entity", "cardinality"]) {
        if (!(member in rest))
            refuse(where, at("", member), "missing");
    }
    const body = translate({ allow_self_reference: false, ...rest }, where, "", { start_entity: endpoint, end_entity: endpoint });
    text(body.display_name, where, "/display_name");
    if (body.description !== undefined && typeof body.description !== "string")
        refuse(where, "/description", "must be text");
    for (const member of ["allow_self_reference", "deprecated"]) {
        if (body[member] !== undefined && typeof body[member] !== "boolean")
            refuse(where, at("", member), "must be true or false");
    }
    if (body.start_entity === body.end_entity && body.allow_self_reference !== true) {
        refuse(where, "/allow_self_reference", "must be true when both ends are the same entity; a record may then also be related to itself");
    }
    cardinalityOf(body.cardinality, where);
    if (body.attribute_schema !== undefined)
        attributeSchema(body.attribute_schema, where);
    return [`relationship:${key}`, body];
}
const STEP_KEY = "@obj.key:relationship:";
// What a relationship step binds against the relationship it names. A create and an update write every attribute, so
// each required one is bound; AgentFlow finds either mistake only when the step runs.
export function checkRelationshipSteps(objects) {
    const bodies = new Map(objects);
    for (const [key, workflow] of objects) {
        if (kindOf(key) !== "workflow")
            continue;
        eachNode(workflow.nodes, (node, pointer) => {
            if (node.node_type !== "entity_relationship")
                return;
            const { relationshipTypeKey, operation = "create", attributes } = node.parameters;
            const named = String(relationshipTypeKey).slice(STEP_KEY.length);
            const relationship = bodies.get(`relationship:${named}`);
            if (!relationship || operation === "retire")
                return;
            const where = `workflow ${key.slice("workflow:".length)}`;
            const here = at(at(pointer, "parameters"), "attributes");
            const bound = (Array.isArray(attributes) ? attributes : []).map((entry) => String(entry?.attribute).trim());
            const schema = relationship.attribute_schema ?? {};
            bound.forEach((name, i) => {
                if (!Object.hasOwn(schema.properties ?? {}, name))
                    refuse(where, at(here, i), `${name} is not an attribute of the relationship ${named}`);
            });
            for (const name of schema.required ?? []) {
                if (!bound.includes(name))
                    refuse(where, here, `step ${String(node.id)} binds no ${name}, which the relationship ${named} requires on every ${String(operation)}`);
            }
        }, "/graph/nodes");
    }
}
//# sourceMappingURL=relationship.js.map