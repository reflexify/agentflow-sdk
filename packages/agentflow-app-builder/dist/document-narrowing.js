import { at, clip, isObject, kindOf, members, refuse } from "./core.js";
import { eachNode } from "./workflow.js";
// The first platform month whose builds read an Agent step's agentRef.narrowing.documents. An older build refuses the
// package.
export const DOCUMENT_NARROWING_PLATFORM = "2028.03";
// Mirrors MAX_GROUPS and MAX_CONDITIONS in backend/crates/reflexify-workflows/src/document_narrowing.rs.
const MAX_GROUPS = 20;
const MAX_CONDITIONS = 10;
const OPS = ["eq", "in", "between", "is_empty"];
// Mirrors passage_search_ops_of in backend/crates/agentflow-app-packages/src/document_scope.rs. A type not listed has
// its operators judged when the workflow is published.
const OPS_OF = {
    text: ["eq", "in", "is_empty"],
    enum: ["eq", "in", "is_empty"],
    boolean: ["eq", "in", "is_empty"],
    date: ["eq", "between", "is_empty"],
    datetime: ["eq", "between", "is_empty"],
    multi_select: ["in", "is_empty"],
    reference: ["eq", "in"],
    reference_list: ["eq", "in"],
    file: [],
    list: [],
};
// Whether any Agent step, at any loop depth, narrows the documents of its agent.
export function holdsDocumentNarrowing(graph) {
    let found = false;
    eachNode(graph, (node) => {
        if (node.node_type === "agent" && node.parameters?.agentRef?.narrowing?.documents !== undefined)
            found = true;
    }, "");
    return found;
}
function checkValue(value, where, pointer) {
    // lit() of anything but text writes valueJson alone.
    const written = isObject(value) && value.kind === "literal" && value.valueJson !== undefined ? value.valueJson : isObject(value) ? value.value : undefined;
    if (!isObject(value) || !["reference", "template", "literal"].includes(value.kind) || written === undefined || (value.value !== undefined && typeof value.value !== "string")) {
        refuse(where, pointer, `must be ref("…"), tpl("{{ … }}") or lit(…), not ${clip(JSON.stringify(value) ?? "nothing")}`);
    }
    members(value, ["kind", "value", "valueJson"], where, pointer);
    const blank = (v) => v === null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.every(blank));
    if (blank(written))
        refuse(where, pointer, "is empty, so its group would never match a record");
}
function checkCondition(condition, where, pointer) {
    if (!isObject(condition))
        refuse(where, pointer, "must be a condition: { field, op, value }");
    members(condition, ["field", "op", "value", "to"], where, pointer);
    const { field, op } = condition;
    if (typeof field !== "string" || field.trim() === "")
        refuse(where, at(pointer, "field"), "must be the key of a field of the entity, or id for the record itself");
    if (typeof op !== "string" || !OPS.includes(op))
        refuse(where, at(pointer, "op"), `passage search runs only ${OPS.join(", ")}, not ${clip(JSON.stringify(op) ?? "nothing")}`);
    if (field === "id" && op !== "eq" && op !== "in")
        refuse(where, at(pointer, "op"), `id, the record itself, is compared with eq or in, not ${op}`);
    for (const [member, taken] of [["value", op !== "is_empty"], ["to", op === "between"]]) {
        const here = at(pointer, member);
        if (taken)
            checkValue(condition[member], where, here);
        else if (condition[member] !== undefined)
            refuse(where, here, `${op} takes no ${member}`);
    }
}
// What one step's agentRef.narrowing alone shows. The only member a package may set there is `documents`.
export function checkDocumentNarrowing(narrowing, where, base) {
    if (!isObject(narrowing))
        refuse(where, base, "must be an object");
    for (const key of Object.keys(narrowing)) {
        if (key !== "documents") {
            refuse(where, at(base, key), "a package narrows only an agent's documents: its skills are the package's own to give, and its MCP servers and workflow tools are the organization's (agent_ref_not_sentinel)");
        }
    }
    if (narrowing.documents === undefined)
        return;
    const pointer = at(base, "documents");
    const { documents } = narrowing;
    if (!isObject(documents))
        refuse(where, pointer, "must be an object: { files, sources }");
    members(documents, ["files", "sources"], where, pointer);
    if (typeof documents.files !== "boolean")
        refuse(where, at(pointer, "files"), "must be true or false: whether the step also searches the files uploaded to the agent");
    const sourcesAt = at(pointer, "sources");
    if (!Array.isArray(documents.sources))
        refuse(where, sourcesAt, "must be a list of sources");
    const seen = new Set();
    documents.sources.forEach((source, i) => {
        const here = at(sourcesAt, i);
        if (!isObject(source))
            refuse(where, here, "must be an object");
        members(source, ["entityId", "anyOf"], where, here);
        const { entityId, anyOf } = source;
        if (typeof entityId !== "string" || !/^@(obj|dep):/.test(entityId))
            refuse(where, at(here, "entityId"), "must be an entity reference, written ${entity:<key>}");
        if (seen.has(entityId))
            refuse(where, at(here, "entityId"), "an earlier source already names this entity: put every group in one source");
        seen.add(entityId);
        if (anyOf === undefined)
            return;
        const groupsAt = at(here, "anyOf");
        if (!Array.isArray(anyOf) || anyOf.length === 0)
            refuse(where, groupsAt, "must be a list of groups with at least one; leave anyOf out to keep the whole source");
        if (anyOf.length > MAX_GROUPS)
            refuse(where, groupsAt, `holds ${anyOf.length} groups, and a source takes at most ${MAX_GROUPS}`);
        anyOf.forEach((group, g) => {
            const groupAt = at(groupsAt, g);
            if (!Array.isArray(group) || group.length === 0)
                refuse(where, groupAt, "must be a list of conditions with at least one");
            if (group.length > MAX_CONDITIONS)
                refuse(where, groupAt, `holds ${group.length} conditions, and a group takes at most ${MAX_CONDITIONS}`);
            group.forEach((condition, c) => checkCondition(condition, where, at(groupAt, c)));
        });
    });
}
// What the package alone shows of the fields those conditions name, for the entities it declares. An entity of another
// package is judged when the workflow is published.
export function checkDocumentNarrowings(objects) {
    const bodies = new Map(objects);
    for (const [key, workflow] of objects) {
        if (kindOf(key) !== "workflow")
            continue;
        const where = `workflow ${key.slice("workflow:".length)}`;
        eachNode(workflow.nodes, (node, pointer) => {
            const documents = node.node_type === "agent" ? node.parameters?.agentRef?.narrowing?.documents : undefined;
            if (documents === undefined)
                return;
            const sourcesAt = `${pointer}/parameters/agentRef/narrowing/documents/sources`;
            const agent = /^@obj:agent:(.+)$/.exec(String(node.parameters.agentRef.agentId))?.[1];
            const scope = bodies.get(`agent:${agent}`)?.document_scope?.sources;
            documents.sources.forEach((source, i) => {
                const here = at(sourcesAt, i);
                // Allowed by AgentFlow, which ignores it with a warning since the organization may add the source. In a
                // package it is a slip: the agent and the step ship together.
                if (agent !== undefined && !(Array.isArray(scope) && scope.some((s) => s.entity === source.entityId))) {
                    refuse(where, at(here, "entityId"), `the agent ${agent} has no source over this entity in its document_scope, so the step would search nothing there: add the source to the agent, or drop it here`);
                }
                const local = /^@obj:entity:(.+)$/.exec(source.entityId)?.[1];
                if (local === undefined)
                    return;
                (source.anyOf ?? []).forEach((group, g) => group.forEach((condition, c) => {
                    if (condition.field === "id")
                        return;
                    const conditionAt = at(at(at(here, "anyOf"), g), c);
                    const field = bodies.get(`entity_field:${local}/${condition.field}`);
                    if (!isObject(field) || typeof field.type !== "string") {
                        refuse(where, at(conditionAt, "field"), `the entity ${local} declares no field ${condition.field}`);
                    }
                    const ops = Object.hasOwn(OPS_OF, field.type) ? OPS_OF[field.type] : OPS;
                    if (!ops.includes(condition.op)) {
                        refuse(where, at(conditionAt, "op"), ops.length === 0
                            ? `a ${field.type} field cannot choose documents`
                            : `a ${field.type} field is compared with ${ops.join(", ")}, not ${condition.op}`);
                    }
                }));
            });
        }, "/graph/nodes");
    }
}
//# sourceMappingURL=document-narrowing.js.map