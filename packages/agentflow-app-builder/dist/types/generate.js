import { CliError, SealError } from "../errors.js";
import { keptAttribute, linkFields } from "../links.js";
import { parseJsonFile } from "../seal/payload.js";
import { byKey, docLine, literal, propertyName, quote, schemaToTs } from "./schema.js";
const record = (value) => (typeof value === "object" && value !== null && !Array.isArray(value) ? value : {});
const OBJECT_FILE = /^objects\/([^/]+)\/(.+)\.json$/;
/** The manifest and each object's body by logical key (`objects/entity_field/case__title.json` is `entity_field:case/title`). */
export function payloadObjects(files) {
    const manifestBytes = files.get("manifest.json");
    if (!manifestBytes)
        throw new SealError("SEAL_MANIFEST_MISSING", "manifest.json is missing", ["manifest.json"]);
    const objects = new Map();
    for (const [file, bytes] of files) {
        const match = OBJECT_FILE.exec(file);
        if (match)
            objects.set(`${match[1]}:${match[2].replaceAll("__", "/")}`, parseJsonFile(file, bytes));
    }
    return { manifest: parseJsonFile("manifest.json", manifestBytes), objects };
}
const SCALAR_FIELDS = {
    text: "string",
    long_text: "string",
    email: "string",
    url: "string",
    phone: "string",
    date: "string",
    datetime: "string",
    reference: "string",
    number: "number",
    integer: "number",
    currency: "number",
    decimal: "number",
    boolean: "boolean",
};
const enumUnion = (body) => {
    const values = Array.isArray(body.enum_values) ? body.enum_values.map((option) => record(option).value) : [];
    return values.length ? values.map(literal).join(" | ") : "never";
};
function fieldType(body) {
    const type = body.type;
    if (typeof type !== "string")
        return "unknown";
    if (SCALAR_FIELDS[type])
        return SCALAR_FIELDS[type];
    switch (type) {
        case "enum":
            return enumUnion(body);
        case "multi_select":
            return `(${enumUnion(body)})[]`;
        case "reference_list":
            return "string[]";
        case "formula":
            return typeof body.formula_result_type === "string" ? (SCALAR_FIELDS[body.formula_result_type] ?? "unknown") : "unknown";
        // Code mode renders the number into text; Number mode stores the integer.
        case "auto_number":
            return typeof body.auto_number_format === "string" ? "string" : "number";
        default:
            return "unknown";
    }
}
const deprecated = (body) => record(body).deprecated === true;
const keyUnion = (keys) => (keys.length ? keys.map(quote).join(" | ") : "never");
function block(lines) {
    return lines.length ? `{\n${lines.join("\n")}\n}` : "{}";
}
const FIELD_REF = "@obj:entity_field:";
/** `GET /app/objects` never lists these, so a key for one could only ever resolve to nothing. */
const UNLISTED = new Set(["agent", "skill", "memory_type", "memory_relationship", "entity_extension", "entity_source", "app_permission"]);
/** The installer derives no contract for these, so the server reports a null `contract_version`. */
const NO_CONTRACT = new Set(["dashboard", "trigger", "client", "entity_metric"]);
/** The text of `src/generated/app.ts` for a package: its manifest and each object's body by logical key. */
export function generateTypes(manifest, objects) {
    const m = record(manifest);
    if (typeof m.id !== "string" || typeof m.version !== "string") {
        throw new SealError("SEAL_MANIFEST_INVALID", "manifest.json has no string id and version", ["manifest.json"]);
    }
    const { id, version } = m;
    const listed = (Array.isArray(m.objects) ? m.objects : [])
        .map((object) => record(object))
        .filter((object) => typeof object.key === "string" && typeof object.kind === "string")
        .sort((a, b) => byKey(a.key, b.key));
    const body = (key) => {
        if (!objects.has(key))
            throw new CliError("PACKAGE_MISSING", `package/ has no body for ${key}: run pnpm build`);
        return record(objects.get(key));
    };
    const entries = [];
    const entities = [];
    const workflows = [];
    const relationships = [];
    for (const { key, kind } of listed) {
        if (UNLISTED.has(kind))
            continue;
        if (deprecated(body(key)))
            entries.push("  /** @deprecated */");
        entries.push(`  ${quote(key)}: { kind: ${quote(kind)}, contractVersion: ${NO_CONTRACT.has(kind) ? "null" : quote(version)} },`);
        const local = key.slice(key.indexOf(":") + 1);
        if (kind === "entity")
            entities.push(local);
        if (kind === "workflow")
            workflows.push(local);
        if (kind === "relationship")
            relationships.push(local);
    }
    const entityLines = [];
    for (const entity of entities) {
        const entityBody = body(`entity:${entity}`);
        const fieldKeys = (Array.isArray(entityBody.fields) ? entityBody.fields : [])
            .filter((ref) => typeof ref === "string" && ref.startsWith(FIELD_REF))
            .map((ref) => ref.slice(FIELD_REF.length))
            .sort(byKey);
        const fields = [];
        const lines = new Map();
        for (const fieldKey of fieldKeys) {
            const fieldBody = body(`entity_field:${fieldKey}`);
            const key = fieldKey.slice(fieldKey.lastIndexOf("/") + 1);
            const type = fieldType(fieldBody);
            lines.set(key, [
                ...(deprecated(fieldBody) ? ["    /** @deprecated */"] : []),
                `    ${propertyName(key)}?: ${type === "unknown" ? type : `${type} | null`};`,
            ]);
        }
        // The platform adds `unit` to an entity classified by unit, so no field body backs it.
        if (entityBody.requires_unit_classification === true)
            lines.set("unit", ["    unit?: string | null;"]);
        for (const key of [...lines.keys()].sort(byKey))
            fields.push(...lines.get(key));
        if (deprecated(entityBody))
            entityLines.push("  /** @deprecated */");
        entityLines.push(`  ${propertyName(entity)}: ${fields.length ? `{\n${fields.join("\n")}\n  }` : "{}"};`);
    }
    const linkLines = [];
    for (const relationship of relationships) {
        const relationshipBody = body(`relationship:${relationship}`);
        if (keptAttribute(relationshipBody) !== undefined)
            continue;
        const fields = linkFields(relationshipBody).map((field) => `    ${propertyName(field.key)}?: ${fieldType(field)} | null;`);
        if (deprecated(relationshipBody))
            linkLines.push("  /** @deprecated */");
        linkLines.push(`  ${propertyName(relationship)}: {\n${fields.sort(byKey).join("\n")}\n  };`);
    }
    const workflowLines = [];
    for (const workflow of workflows) {
        const workflowBody = body(`workflow:${workflow}`);
        const schema = workflowBody.inputSchema;
        if (deprecated(workflowBody))
            workflowLines.push("  /** @deprecated */");
        workflowLines.push(`  ${propertyName(workflow)}: ${schema === undefined || schema === null ? "Record<string, never>" : schemaToTs(schema, "  ")};`);
    }
    return [
        `// Generated by \`agentflow-app types\` from ${id} ${version}. Do not edit; run \`agentflow-app types\` again.`,
        ...(listed.some(({ kind }) => kind === "memory_type" || kind === "memory_relationship")
            ? [
                "// Agents, skills, memory types and memory relationships are not listed: `getAppObjects` never answers for",
                "// them. A dashboard, an entity metric, a trigger or a client has no contract, so its `contractVersion` is",
                "// null and `satisfies` is false for it.",
            ]
            : [
                "// Agents and skills are not listed: `getAppObjects` never answers for them. A dashboard, an entity metric,",
                "// a trigger or a client has no contract, so its `contractVersion` is null and `satisfies` is false for it.",
            ]),
        "",
        `export const PACKAGE = { id: ${quote(id)}, version: ${quote(version)} } as const;`,
        "",
        docLine("Every object of the package, with the version of the contract this code was written against."),
        `export const OBJECTS = ${block(entries)} as const;`,
        "",
        "export type LogicalKey = keyof typeof OBJECTS;",
        `export type EntityKey = ${keyUnion(entities)};`,
        `export type WorkflowKey = ${keyUnion(workflows)};`,
        "",
        docLine("The value of each field of each entity, as a record carries it."),
        `export interface EntityFields ${block(entityLines)}`,
        "",
        ...(linkLines.length
            ? [
                docLine("The value of each field of each relationship's links, as a trigger's filter, a view's columns or a tile names it."),
                `export interface LinkFields ${block(linkLines)}`,
                "",
            ]
            : []),
        docLine("What starting each workflow takes."),
        `export interface WorkflowInputs ${block(workflowLines)}`,
        "",
    ].join("\n");
}
//# sourceMappingURL=generate.js.map