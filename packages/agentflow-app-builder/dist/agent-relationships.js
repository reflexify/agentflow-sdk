import { at, clip, isObject, refuse, relationshipReference, translate } from "./core.js";
import { eachNode } from "./workflow.js";
// The first platform month whose AgentFlow reads the relationships an agent or an Agent step lists.
export const AGENT_RELATIONSHIPS_PLATFORM = "2028.03";
// Mirrors MAX_LISTED_RELATIONSHIPS in backend/crates/agentflow-app-packages/src/body.rs.
const MAX_LISTED = 20;
// The relationships an agent's profile, or an Agent step with its own settings, may read. The member of the same name
// under an agent's memorySave and on a Learn step names memory relationships, which are not these.
export function listedRelationships(value, where, pointer) {
    if (!Array.isArray(value))
        refuse(where, pointer, "must be a list of relationships, each written ${relationship:<key>}");
    if (value.length === 0)
        refuse(where, pointer, "names no relationship: leave the member out");
    if (value.length > MAX_LISTED)
        refuse(where, pointer, `names ${value.length} relationships, and an agent or a step reads at most ${MAX_LISTED}`);
    const out = [];
    value.forEach((item, i) => {
        const key = relationshipReference(item);
        if (key === undefined) {
            // Another package's relationship is refused with its own sentence.
            if (typeof item === "string" && item.startsWith("${dep:"))
                translate(item, where, at(pointer, i));
            refuse(where, at(pointer, i), `name a relationship of the package with \${relationship:<key>}, not ${clip(JSON.stringify(item) ?? "nothing")}`);
        }
        if (out.includes(key))
            refuse(where, at(pointer, i), "this relationship is named twice");
        out.push(key);
    });
    return out;
}
const lists = (settings) => isObject(settings) && Array.isArray(settings.relationships) && settings.relationships.length > 0;
// Whether an agent of the package or an Agent step, in a loop's body too, lists relationships.
export function holdsListedRelationships(objects) {
    return objects.some(([key, body]) => {
        if (!isObject(body))
            return false;
        if (key.startsWith("agent:"))
            return lists(body.profile);
        if (!key.startsWith("workflow:"))
            return false;
        let held = false;
        eachNode(body.nodes, (node) => {
            held ||= node.node_type === "agent" && lists(node.parameters);
        }, "");
        return held;
    });
}
//# sourceMappingURL=agent-relationships.js.map