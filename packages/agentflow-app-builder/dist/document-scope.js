import { at, clip, isObject, onlyMembers, refuse, targetEntity, translate } from "./core.js";
import { holdsDocumentContract } from "./document-contract.js";
import { CONFIG_MEMBERS } from "./members.js";
// Mirrors DOCUMENT_SCOPE_MAX_SOURCES and PASSAGE_SEARCH_OPS in
// backend/crates/agentflow-app-packages/src/document_scope.rs.
const MAX_SOURCES = 200;
const PASSAGE_SEARCH_OPS = ["eq", "in", "between", "is_empty"];
// Whether an agent body declares at least one source.
export const holdsDocumentScope = (body) => isObject(body) && isObject(body.document_scope) && Array.isArray(body.document_scope.sources) && body.document_scope.sources.length > 0;
// Reads an agent's `document_scope` as written and returns its body: entities become sentinels. It judges what the
// body alone shows; `checkDocumentScopes` judges the rest once every object of the package is known.
export function documentScopeOf(scope, where, base) {
    if (!isObject(scope))
        refuse(where, base, "must be an object");
    onlyMembers(scope, CONFIG_MEMBERS.document_scope, where, base);
    const sourcesAt = at(base, "sources");
    if (!Array.isArray(scope.sources))
        refuse(where, sourcesAt, "must be a list of sources");
    if (scope.sources.length > MAX_SOURCES)
        refuse(where, sourcesAt, `holds ${scope.sources.length} sources, and a package names at most ${MAX_SOURCES}`);
    const sources = scope.sources.map((entry, i) => {
        const here = at(sourcesAt, i);
        if (!isObject(entry))
            refuse(where, here, "must be an object");
        onlyMembers(entry, CONFIG_MEMBERS.document_scope_source, where, here);
        const entityAt = at(here, "entity");
        if (typeof entry.entity !== "string")
            refuse(where, entityAt, "must be an entity reference, written ${entity:<key>}");
        const entity = targetEntity(entry.entity, where, entityAt);
        if (entity === "@req:entity:user" || entity === "@req:entity:group" || entity === "@req:entity:org_unit") {
            refuse(where, entityAt, "the built-in people entities (users, groups, units) hold no documents to search");
        }
        const out = { entity };
        if (entry.filters !== undefined) {
            const filtersAt = at(here, "filters");
            if (!Array.isArray(entry.filters))
                refuse(where, filtersAt, "must be a list of filters");
            out.filters = entry.filters.map((filter, j) => {
                const f = at(filtersAt, j);
                if (!isObject(filter))
                    refuse(where, f, "must be an object");
                onlyMembers(filter, CONFIG_MEMBERS.document_scope_filter, where, f);
                if (typeof filter.field_key !== "string" || filter.field_key.trim() === "")
                    refuse(where, at(f, "field_key"), "must be the key of a field of the entity");
                if (typeof filter.op !== "string" || !PASSAGE_SEARCH_OPS.includes(filter.op)) {
                    refuse(where, at(f, "op"), `passage search runs only ${PASSAGE_SEARCH_OPS.join(", ")}, not ${clip(JSON.stringify(filter.op) ?? "nothing")}`);
                }
                if (filter.values !== undefined && !Array.isArray(filter.values))
                    refuse(where, at(f, "values"), "must be a list");
                return translate(filter, where, f);
            });
        }
        return out;
    });
    return { sources };
}
// What the package alone shows of a source over an entity it declares: the entity exists and declares `document`, each
// filter's field is declared and not shipped secured, and a reference field is compared by eq with one value or in with
// some. A source over a required or dependency entity is judged by its operators only, as the server does.
export function checkDocumentScopes(objects) {
    const bodies = new Map(objects);
    for (const [key, body] of objects) {
        if (!key.startsWith("agent:") || !holdsDocumentScope(body))
            continue;
        const where = `agents/${key.slice("agent:".length)}.json`;
        body.document_scope.sources.forEach((source, i) => {
            const here = `/document_scope/sources/${i}`;
            const local = /^@obj:entity:(.+)$/.exec(source.entity)?.[1];
            if (local === undefined)
                return;
            const entity = bodies.get(`entity:${local}`);
            if (entity === undefined)
                refuse(where, at(here, "entity"), `${local} is not an entity of the package: declare it, or drop the source`);
            if (!holdsDocumentContract(entity)) {
                refuse(where, at(here, "entity"), `the entity ${local} does not declare the document contract, so there is nothing to search: declare document on it, or drop the source`);
            }
            (source.filters ?? []).forEach((filter, j) => {
                const f = at(at(here, "filters"), j);
                const field = bodies.get(`entity_field:${local}/${filter.field_key}`);
                if (!isObject(field) || field.type === undefined) {
                    refuse(where, at(f, "field_key"), `the entity ${local} declares no field ${filter.field_key}`);
                }
                // Mirrors the server; entity_field bodies the builder writes never carry sensitive, so it is not reached from a build.
                if (field.sensitive === true) {
                    refuse(where, at(f, "field_key"), `the package ships ${local}.${filter.field_key} secured (sensitive), and a secured field cannot choose documents`);
                }
                if (field.type === "reference" || field.type === "reference_list") {
                    const count = Array.isArray(filter.values) ? filter.values.length : 0;
                    if (!((filter.op === "eq" && count === 1) || (filter.op === "in" && count > 0))) {
                        refuse(where, at(f, "op"), `a reference field is compared with eq and one value, or in with some, not ${filter.op} with ${count}`);
                    }
                }
            });
        });
    }
}
//# sourceMappingURL=document-scope.js.map