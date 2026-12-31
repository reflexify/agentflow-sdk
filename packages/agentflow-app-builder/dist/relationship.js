import path from "node:path";
import { at, isObject, kindOf, onlyMembers, readJson, refuse, targetEntity, translate } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";
import { eachNode } from "./workflow.js";
const KEY = /^[a-z][a-z0-9_]*$/;
// A local key as the package manifest takes one.
const LOCAL_KEY = /^[a-z](?:[a-z0-9]|_(?!_)){0,39}$/;
// The first platform month whose AgentFlow reads a relationship's `identity` and `end_match`, and a step's `find`,
// `link` and `endKey`. A deployment that reports the month from before them refuses the first two as
// `PACKAGE_BODY_INVALID`.
export const RELATIONSHIP_FIND_PLATFORM = "2028.03";
// The first platform month whose AgentFlow lets a package name a relationship's links: a view or a metric of them, and a
// tile, a trigger or a Start step over them.
export const RELATIONSHIP_LINKS_PLATFORM = "2028.03";
const MAX_IDENTITY_ATTRIBUTES = 8;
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
// What tells two links between the same records apart: attributes whose value is written one way only. Mirrors
// identity_issues in backend/crates/agentflow-core/src/context_graph/link_identity.rs.
function checkIdentity(value, schema, where) {
    const pointer = "/identity";
    if (!Array.isArray(value))
        refuse(where, pointer, "must be a list of attribute keys");
    if (value.length > MAX_IDENTITY_ATTRIBUTES)
        refuse(where, pointer, `names at most ${MAX_IDENTITY_ATTRIBUTES} attributes`);
    const properties = (schema?.properties ?? {});
    value.forEach((key, i) => {
        const here = at(pointer, i);
        if (typeof key !== "string" || !Object.hasOwn(properties, key))
            refuse(where, here, `${String(key)} is not an attribute of the relationship`);
        if (value.indexOf(key) !== i)
            refuse(where, here, `${key} is listed twice`);
        const { type, format } = properties[key];
        if (type === "number" || type === "array" || format === "date-time") {
            refuse(where, here, `${key} is ${type === "number" ? "a number" : type === "array" ? "a list" : "a date and time"}: identity takes text, one option, a boolean or a date`);
        }
    });
}
// The word a find's `where` asks by whether a link waits for its end.
const WAITING = "waiting";
// The fields an `end_match` names, in either form it is written in, or undefined for one that does not read.
function endMatchFields(value) {
    if (!isObject(value) || Object.keys(value).length !== 1)
        return undefined;
    const fields = "field" in value ? [value.field] : value.fields;
    return Array.isArray(fields) && fields.length > 0 && fields.every((field) => typeof field === "string") ? fields : undefined;
}
function checkEndMatchForm(value, schema, where) {
    const pointer = "/end_match";
    const forms = 'must be { "field": "<field>" }, or { "fields": ["<field>", …] } for a key of several fields';
    if (!isObject(value))
        refuse(where, pointer, forms);
    onlyMembers(value, CONFIG_MEMBERS.relationship_end_match, where, pointer);
    if (endMatchFields(value) === undefined)
        refuse(where, pointer, forms);
    if (Object.hasOwn(schema?.properties ?? {}, WAITING)) {
        refuse(where, at("/attribute_schema/properties", WAITING), `a relationship with end_match cannot have an attribute named ${WAITING}: a find asks by that word whether a link waits`);
    }
}
// The fields of an `end_match` are one natural key of the end entity. Of a required package's entity only what the
// manifest lists is known here, and the install judges the rest. Mirrors end_match_faults in
// backend/crates/agentflow-app-packages/src/end_match.rs.
export function checkEndMatches(objects, access) {
    const bodies = new Map(objects);
    for (const [key, body] of objects) {
        if (kindOf(key) !== "relationship" || !isObject(body) || body.end_match === undefined)
            continue;
        const where = `relationships/${key.slice("relationship:".length)}.json`;
        const fields = endMatchFields(body.end_match);
        const here = (i) => (isObject(body.end_match) && "field" in body.end_match ? "/end_match/field" : at("/end_match/fields", i));
        const end = String(body.end_entity);
        const own = end.startsWith("@obj:entity:") ? end.slice("@obj:entity:".length) : undefined;
        if (own === undefined) {
            const [dependency = "", entity = ""] = end.slice("@dep:".length).split("#");
            const listed = access.get(dependency)?.get(entity)?.fields;
            fields.forEach((field, i) => {
                if (!listed?.has(field))
                    refuse(where, here(i), `the package does not list ${field} among the fields it reads of ${entity}: list it in requires.packages[].access`);
            });
            continue;
        }
        fields.forEach((field, i) => {
            const declared = bodies.get(`entity_field:${own}/${field}`);
            if (declared === undefined)
                refuse(where, here(i), `${field} is not a field of ${own}`);
            if (!["text", "enum", "date"].includes(declared.type))
                refuse(where, here(i), `${field} is a ${String(declared.type)} field: end_match takes text, enum and date fields`);
            if (declared.recommendedSecured === true)
                refuse(where, here(i), `${field} is recommendedSecured, and a link would show its value: take that off the field, or name another key`);
        });
        const keys = bodies.get(`entity:${own}`)?.natural_key;
        const named = [...fields].sort().join();
        const isKey = (Array.isArray(keys) ? keys : []).some((set) => Array.isArray(set?.fields) && [...set.fields].sort().join() === named);
        if (!isKey)
            refuse(where, "/end_match", `${fields.join(", ")} is no natural key of ${own}: name the fields of one of its natural_key entries, all of them and no other`);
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
    // Its links' views and metrics are objects of their own.
    const { views, metrics, ...definition } = rest;
    const body = translate({ allow_self_reference: false, ...definition }, where, "", { start_entity: endpoint, end_entity: endpoint });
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
    if (body.identity !== undefined)
        checkIdentity(body.identity, body.attribute_schema, where);
    if (Array.isArray(body.identity) && body.identity.length === 0)
        delete body.identity;
    if (body.end_match !== undefined)
        checkEndMatchForm(body.end_match, body.attribute_schema, where);
    return [`relationship:${key}`, body];
}
const STEP_KEY = "@obj.key:relationship:";
const namesLink = ({ link }) => typeof link === "string" ? link.trim() !== "" : isObject(link) && (link.valueJson !== undefined || String(link.value ?? "").trim() !== "");
// Whether a relationship of the package names an identity or an end_match, or a step of it finds links, names one by
// its id or names an end by its key, any of which needs RELATIONSHIP_FIND_PLATFORM.
export function holdsLinkIdentity(objects) {
    let held = false;
    for (const [key, body] of objects) {
        if (kindOf(key) === "relationship")
            held ||= isObject(body) && ("identity" in body || "end_match" in body);
        if (kindOf(key) !== "workflow")
            continue;
        eachNode(body.nodes, (node) => {
            if (node.node_type === "entity_relationship")
                held ||= node.parameters?.operation === "find" || (node.parameters?.link ?? null) !== null || (node.parameters?.endKey ?? null) !== null;
        }, "");
    }
    return held;
}
// Whether a filter on a link's waiting compares it with a yes or a no. What the run gives is judged by the run.
function asksWaiting({ op, value }) {
    if (op !== "eq" && op !== "ne")
        return false;
    if (!isObject(value) || value.kind !== "literal")
        return true;
    return ["true", "false"].includes(String(value.valueJson ?? value.value).trim());
}
// A step's endKey gives each field of the relationship's end_match one value. The one field of a single key need not be
// named.
function checkEndKey(endKey, endMatch, relationship, where, pointer) {
    if (!Array.isArray(endKey) || endKey.length === 0)
        return;
    const members = endMatchFields(endMatch);
    if (members === undefined)
        refuse(where, pointer, `the relationship ${relationship} has no end_match, so a link names its end record: pass end`);
    const given = endKey.map((entry) => String(entry?.field ?? "").trim() || (members.length === 1 ? members[0] : ""));
    given.forEach((field, i) => {
        if (field === "")
            refuse(where, at(pointer, i), `names no field: give an object by field, of ${members.join(", ")}`);
        if (!members.includes(field))
            refuse(where, at(pointer, i), `${field} is not a field of the end_match of ${relationship}: it has ${members.join(", ")}`);
        if (given.indexOf(field) !== i)
            refuse(where, at(pointer, i), `${field} is given twice`);
    });
    for (const member of members)
        if (!given.includes(member))
            refuse(where, pointer, `gives no ${member}: every field of the end_match has a value`);
}
// What a relationship step asks of the relationship it names. A create, and an update between two records, write every
// attribute, so each required one is bound; AgentFlow finds that mistake, and an unknown attribute, only when the step
// runs. An unknown attribute in a find, a link named by its records where several can join them, and an endKey that is
// not the relationship's end_match are refused at publish: that part mirrors relationship_step_issues in backend/crates/reflexify-workflows/src/validate.rs.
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
            if (!relationship)
                return;
            const where = `workflow ${key.slice("workflow:".length)}`;
            const parameters = at(pointer, "parameters");
            const schema = relationship.attribute_schema ?? {};
            const declared = (name, here) => {
                if (!Object.hasOwn(schema.properties ?? {}, name))
                    refuse(where, here, `${name} is not an attribute of the relationship ${named}`);
            };
            checkEndKey(node.parameters.endKey, relationship.end_match, named, where, at(parameters, "endKey"));
            if (operation === "find") {
                const { where: filters, sort } = node.parameters;
                (Array.isArray(filters) ? filters : []).forEach((filter, i) => {
                    const here = at(at(parameters, "where"), i);
                    const field = String(filter?.field).trim();
                    if (field !== WAITING || Object.hasOwn(schema.properties ?? {}, WAITING))
                        return declared(field, at(here, "field"));
                    if (!asksWaiting(filter))
                        refuse(where, here, `${WAITING} is asked with eq or ne, and true or false`);
                });
                const order = typeof sort === "string" ? sort.trim() : "";
                if (!["", "updated_at", "created_at"].includes(order))
                    declared(order, at(parameters, "sort"));
                return;
            }
            const byLink = operation !== "create" && namesLink(node.parameters);
            if (operation !== "create" && !byLink && relationship.identity?.length) {
                refuse(where, at(parameters, "link"), `two records can have several ${named} links, so step ${String(node.id)} names the one to ${String(operation)} by its id: pass link in place of start and end`);
            }
            if (operation === "retire")
                return;
            const here = at(parameters, "attributes");
            const bound = (Array.isArray(attributes) ? attributes : []).map((entry) => String(entry?.attribute).trim());
            bound.forEach((name, i) => declared(name, at(here, i)));
            for (const name of byLink ? [] : (schema.required ?? [])) {
                if (!bound.includes(name))
                    refuse(where, here, `step ${String(node.id)} binds no ${name}, which the relationship ${named} requires on every ${String(operation)}`);
            }
        }, "/graph/nodes");
    }
}
//# sourceMappingURL=relationship.js.map