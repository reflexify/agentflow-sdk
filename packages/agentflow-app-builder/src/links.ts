import path from "node:path";
import { at, clip, isObject, kindOf, LINKS_ID, readJson, refuse, type ObjectEntry } from "./core.js";
import { metricBody, viewBody } from "./entity.js";
import { fieldOf, nameableKeysOf, SYSTEM_FIELD_TYPES, SYSTEM_FIELDS, type EntitySource } from "./invariants.js";
import { targetOf } from "./view-filters.js";
import { eachNode } from "./workflow.js";

type Field = Record<string, unknown> & { key: string; type: string };
type Json = Record<string, unknown>;

const PEOPLE = ["created_by", "owner"];
const SCOPE = "relationship.";
const SCOPED = /^@obj:(entity_view|entity_metric):relationship\.([a-z0-9_]+)\/.+$/;

const objects = (value: unknown): Json[] => (Array.isArray(value) ? value : []).map((item) => (isObject(item) ? item : {}));

const optionsOf = (schema: Json): { value: unknown }[] =>
  Array.isArray(schema.oneOf) ? objects(schema.oneOf).map((option) => ({ value: option.const })) : (Array.isArray(schema.enum) ? schema.enum : []).map((value) => ({ value }));

function attributeField(key: string, schema: Json): Field | undefined {
  const offers = "oneOf" in schema || "enum" in schema;
  if (schema.type === "array") return { key, type: "multi_select", enum_values: optionsOf(isObject(schema.items) ? schema.items : {}) };
  if (offers && (schema.type === undefined || schema.type === "string")) return { key, type: "enum", enum_values: optionsOf(schema) };
  if (schema.type === "string") return { key, type: schema.format === "date" ? "date" : schema.format === "date-time" ? "datetime" : "text" };
  if (schema.type === "number" || schema.type === "boolean") return { key, type: schema.type };
  return undefined;
}

const KEPT = ["id", "metadata", "unit", "event", "ref", "record", ...SYSTEM_FIELDS];

// The attribute whose name a record keeps for itself, if the relationship has one: its links then have no records.
// Mirrors refused_attribute_key in backend/crates/agentflow-core/src/entities/links.rs.
export function keptAttribute(relationship: Json): string | undefined {
  const schema = isObject(relationship.attribute_schema) ? relationship.attribute_schema : {};
  return Object.keys(isObject(schema.properties) ? schema.properties : {}).find((key) => KEPT.includes(key) || key.startsWith("link_"));
}

function refuseWithoutRecords(key: string, relationship: Json, where: string, pointer: string): void {
  const kept = keptAttribute(relationship);
  if (kept !== undefined) refuse(where, pointer, `${key} keeps no records of its links, since a record keeps the name of its attribute ${kept} for itself`);
}

// The fields of the links of a relationship, from its file or its built body. Mirrors link_shape in
// backend/crates/agentflow-app-packages/src/links.rs.
export function linkFields(relationship: Json): Field[] {
  const schema = isObject(relationship.attribute_schema) ? relationship.attribute_schema : {};
  const properties = isObject(schema.properties) ? schema.properties : {};
  const order = Array.isArray(schema["x-order"]) ? schema["x-order"].filter((key): key is string => typeof key === "string") : [];
  const attributes = [...new Set([...order, ...Object.keys(properties)])].flatMap((key) => {
    const field = isObject(properties[key]) ? attributeField(key, properties[key]) : undefined;
    return field ? [field] : [];
  });
  return [
    { key: "link_start", type: "reference", target_entity_id: relationship.start_entity },
    { key: "link_end", type: "reference", target_entity_id: relationship.end_entity },
    ...("end_match" in relationship ? [{ key: "link_end_key", type: "text" }, { key: "link_waiting", type: "boolean" }] : []),
    ...attributes,
    { key: "link_ended_at", type: "datetime" },
    ...SYSTEM_FIELD_TYPES,
  ];
}

const linksOf = (key: string): string => `the links of ${key}`;

// The entities a filter reaches through an end, with the fields the platform gives every record.
const reached = (sources: ReadonlyMap<string, EntitySource>): Map<string, EntitySource> =>
  new Map([...sources].map(([key, file]) => [key, { ...file, fields: [...file.fields, { key: "name", type: "text" }, ...SYSTEM_FIELD_TYPES] }]));

// What a view, a metric, a tile or a trigger may do with the fields of one relationship's links. Mirrors
// link_field_faults in the same links.rs, and the platform's own rule that a view of links is a list.
class LinkRules {
  private readonly links: EntitySource;
  private readonly name: string;

  constructor(
    key: string,
    relationship: Json,
    private readonly sources: ReadonlyMap<string, EntitySource>,
    private readonly where: string,
  ) {
    this.links = { key, fields: linkFields(relationship) };
    this.name = linksOf(key);
  }

  field(value: unknown, pointer: string): void {
    if (typeof value === "string" && !fieldOf(this.links, value)) refuse(this.where, pointer, `${this.name} have no field ${clip(value)}`);
  }

  // A field named directly or through one reference, as `link_end.status`.
  fieldOrHop(value: unknown, pointer: string): void {
    if (typeof value !== "string" || !value.includes(".")) return this.field(value, pointer);
    const through = value.slice(0, value.indexOf("."));
    const target = value.slice(through.length + 1);
    this.field(through, pointer);
    const reference = fieldOf(this.links, through)!;
    if (reference.type !== "reference") refuse(this.where, pointer, `${through} of ${this.name} is no reference, so it has no field ${clip(target)}`);
    const reached = targetOf(reference, this.sources);
    if (reached && !nameableKeysOf(reached.file).has(target) && !SYSTEM_FIELDS.includes(target)) {
      refuse(this.where, pointer, `${through} of ${this.name} names a record of ${reached.entityKey}, which has no field ${clip(target)}`);
    }
  }

  private list(rules: unknown, pointer: string): void {
    objects(rules).forEach((rule, i) => this.field(rule.field, at(at(pointer, i), "field")));
  }

  metric(metric: Json, pointer: string): void {
    this.field(metric.field, at(pointer, "field"));
    for (const [member, names] of [["group_by", ["field"]], ["ratio", ["of", "per"]], ["duration", ["from", "to"]]] as const) {
      const value = metric[member];
      if (isObject(value)) for (const name of names) this.field(value[name], at(at(pointer, member), name));
    }
    this.list(metric.filter, at(pointer, "filter"));
  }

  view(view: Json, pointer: string): void {
    const list = "a view of a relationship's links is a list";
    if ("type" in view && view.type !== "grid") refuse(this.where, at(pointer, "type"), `${list}: its type must be grid`);
    if (isObject(view.config)) {
      const other = Object.keys(view.config).find((member) => member !== "presets" && member !== "summary");
      if (other !== undefined) refuse(this.where, at(pointer, "config"), `${list}: it cannot have ${clip(other)}, only presets and summary`);
      const { summary } = view.config;
      if (isObject(summary)) objects(summary.metrics).forEach((metric, i) => this.metric(metric, at(`${pointer}/config/summary/metrics`, i)));
    }
    (Array.isArray(view.columns) ? view.columns : []).forEach((column, i) => this.fieldOrHop(column, at(at(pointer, "columns"), i)));
    const sort = isObject(view.sort) ? view.sort.key : undefined;
    if (typeof sort !== "string") return;
    const sortAt = `${pointer}/sort/key`;
    const through = sort.split(".")[0]!;
    if (sort !== through && PEOPLE.includes(through)) refuse(this.where, sortAt, `${this.name} cannot be sorted by a field of the person ${through} names`);
    this.fieldOrHop(sort, sortAt);
    if (sort === "link_waiting" || fieldOf(this.links, sort)?.type === "multi_select") refuse(this.where, sortAt, `${this.name} cannot be sorted by ${sort}`);
  }

  // A view as an entity's file has one, after what only a view of links is refused for.
  viewBody(view: Json, pointer: string): unknown {
    this.view(view, pointer);
    return viewBody(this.name, view, this.links, this.where, pointer, reached(this.sources), null)[1];
  }

  tile(tile: Json, pointer: string): void {
    const queryAt = at(pointer, "query");
    const query = tile.query as Json;
    objects(query.measures).forEach((measure, i) => this.metric(measure, at(at(queryAt, "measures"), i)));
    const filterAt = at(queryAt, "filter");
    const filter = isObject(query.filter) ? query.filter : {};
    for (const member of ["field_filters", "relative_dates"]) this.list(filter[member], at(filterAt, member));
    objects(filter.ref_filters).forEach((hop, i) => {
      const here = at(at(filterAt, "ref_filters"), i);
      if ((hop.inverse_entity_id ?? null) !== null) refuse(this.where, at(here, "inverse_entity_id"), "no field points at a relationship's links");
      if (typeof hop.ref_field === "string" && typeof hop.target_field === "string") this.fieldOrHop(`${hop.ref_field}.${hop.target_field}`, at(here, "target_field"));
    });
    for (const member of ["split_by", "stack_by"]) {
      const split = tile[member];
      if (!isObject(split)) continue;
      if ((split.via ?? null) !== null) {
        refuse(this.where, at(at(pointer, member), "via"), "a chart of a relationship's links is split by a field of the link itself, not of a record it joins");
      }
      this.field(split.field, at(at(pointer, member), "field"));
    }
  }

  trigger(config: Json): void {
    if (config.change_kind === "deleted") refuse(this.where, "/config/change_kind", "a link is ended, not deleted: use updated and link_ended_at");
    for (const field of filterFields(config.filter)) this.field(field, "/config/filter");
    objects(config.input_mappings).forEach((mapping, i) => {
      const from = typeof mapping.from === "string" && mapping.from.startsWith("event.") ? mapping.from.slice("event.".length) : undefined;
      if (from !== undefined) this.field(eventField(from), at(at("/config/input_mappings", i), "from"));
    });
    const by = isObject(config.group) && isObject(config.group.by) ? config.group.by.field : undefined;
    if (typeof by !== "string") return;
    const byAt = "/config/group/by/field";
    this.field(by, byAt);
    if (!["reference", "text", "enum", "number"].includes(String(fieldOf(this.links, by)!.type))) {
      refuse(this.where, byAt, `${by} of ${this.name} is no reference, text, choice or number to group by`);
    }
  }
}

// The field a path of a record trigger reads: `status`, or the before-value `event.previous.status`. Any other path
// under `event.` is metadata.
function eventField(path: string): string | undefined {
  const field = path.startsWith("event.previous.") ? path.slice("event.previous.".length) : path === "event" || path.startsWith("event.") ? "" : path;
  return field.split(".")[0] || undefined;
}

const varPath = (node: unknown): unknown => (isObject(node) ? (Array.isArray(node.var) ? node.var[0] : node.var) : undefined);

// The fields a trigger's filter reads, and those whose change it asks about. Mirrors filter_field_refs in
// backend/crates/agentflow-core/src/entities/trigger_refs.rs.
function filterFields(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(filterFields);
  if (!isObject(node)) return [];
  return Object.entries(node).flatMap(([op, args]) => {
    if (op === "var") {
      const read = varPath(node);
      const field = typeof read === "string" ? eventField(read) : undefined;
      return field === undefined ? [] : [field];
    }
    if (op === "in" && Array.isArray(args) && args.length === 2 && varPath(args[1]) === "event.changed") return typeof args[0] === "string" ? [args[0]] : [];
    return filterFields(args);
  });
}

// Each relationship's file as its author wrote it, by key.
export const relationshipSources = (configDir: string, keys: readonly string[]): Map<string, Json> =>
  new Map(keys.map((key) => [key, readJson(path.join(configDir, `relationships/${key}.json`)) as Json]));

// The views and metrics of a relationship's links, which its file holds in the form an entity's file has.
export function linkObjects(key: string, relationship: Json, sources: ReadonlyMap<string, EntitySource>): ObjectEntry[] {
  const where = `relationships/${key}.json`;
  const rules = new LinkRules(key, relationship, sources, where);
  const listed = (member: string): unknown[] => {
    const value = relationship[member] ?? [];
    if (!Array.isArray(value)) refuse(where, at("", member), "must be a list");
    return value;
  };
  return [
    ...listed("views").map((view, i): ObjectEntry => {
      const pointer = at("/views", i);
      if (!isObject(view)) refuse(where, pointer, "must be an object");
      refuseWithoutRecords(key, relationship, where, pointer);
      return [`entity_view:${SCOPE}${key}/${String(view.key)}`, rules.viewBody(view, pointer)];
    }),
    ...listed("metrics").map((metric, i): ObjectEntry => {
      const pointer = at("/metrics", i);
      refuseWithoutRecords(key, relationship, where, pointer);
      const entry = metricBody(`${SCOPE}${key}`, metric, where, pointer);
      rules.metric(metric as Json, pointer);
      return entry;
    }),
  ];
}

// Where a workflow's author writes the members its graph does not hold.
const WORKFLOW_MEMBERS: Record<string, string> = { name: "/name", description: "/description", inputSchema: "/input_schema", outputSchema: "/output_schema" };

// The file an object's author wrote it in, and where in that file its body starts.
function authored(key: string, relationships: ReadonlyMap<string, Json>, sources: ReadonlyMap<string, EntitySource>): [where: string, pointer: string] {
  const kind = kindOf(key);
  const [scope, member] = key.slice(kind.length + 1).split("/") as [string, string?];
  if (kind === "entity_action") return [`action ${member} of ${scope}`, "/action"];
  const links = scope.startsWith(SCOPE) ? scope.slice(SCOPE.length) : undefined;
  const list = { entity_field: "fields", entity_metric: "metrics" }[kind];
  if (list !== undefined) {
    const file = (links === undefined ? sources.get(scope) : relationships.get(links)) as Json | undefined;
    const pointer = at(at("", list), objects(file?.[list]).findIndex((item) => item.key === member));
    return [links === undefined ? `entities/${scope}.json` : `relationships/${links}.json`, pointer];
  }
  return [kind === "entity" ? `entities/${scope}.json` : `${kind}s/${scope}.json`, ""];
}

// What the tiles, triggers and starts over a relationship's links ask of them, and where a view or a metric of links
// is named.
export function checkLinkUses(built: readonly ObjectEntry[], relationships: ReadonlyMap<string, Json>, sources: ReadonlyMap<string, EntitySource>): void {
  if (relationships.size === 0) return;
  const rulesFor = (id: unknown, where: string, pointer: string): LinkRules | undefined => {
    const key = typeof id === "string" && id.startsWith(LINKS_ID) ? id.slice(LINKS_ID.length) : undefined;
    const relationship = key === undefined ? undefined : relationships.get(key);
    if (relationship) refuseWithoutRecords(key!, relationship, where, pointer);
    return relationship && new LinkRules(key!, relationship, sources, where);
  };
  const views = new Map<string, number>();
  for (const [key, body] of built) {
    const local = key.slice(kindOf(key).length + 1);
    if (!isObject(body)) continue;
    switch (kindOf(key)) {
      case "dashboard": {
        const where = `dashboards/${local}.json`;
        objects(body.tiles).forEach((tile, i) => {
          const here = at("/tiles", i);
          checkListTile(tile, where, here);
          rulesFor(tile.entity_id, where, `${here}/entity_id`);
          if (isObject(tile.query)) rulesFor(tile.query.entity_id, where, `${here}/query/entity_id`)?.tile(tile, here);
          const target = isObject(tile.transform) ? tile.transform.target : undefined;
          if (!isObject(target)) return;
          const rules = rulesFor(target.entity_id, where, `${here}/transform/target/entity_id`);
          for (const member of ["key_field", "value_field"]) rules?.field(target[member], `${here}/transform/target/${member}`);
        });
        checkPlaces(body, where, "", (pointer, metric) => !metric && /^\/tiles\/\d+\/view_id$/.test(pointer));
        break;
      }
      case "entity_view": {
        const [scope] = local.split("/") as [string];
        const index = views.get(scope) ?? 0;
        views.set(scope, index + 1);
        const own = scope.startsWith(SCOPE) ? scope.slice(SCOPE.length) : undefined;
        const where = own === undefined ? `entities/${scope}.json` : `relationships/${own}.json`;
        checkPlaces(body, where, at("/views", index), (pointer, metric, of) => metric && of === own && /\/config\/summary\/metric_ids\/\d+$/.test(pointer));
        break;
      }
      case "trigger": {
        const where = `trigger ${local}`;
        const config = isObject(body.config) ? body.config : {};
        rulesFor(config.entity_id, where, "/config/entity_id")?.trigger(config);
        checkPlaces(body, where, "");
        break;
      }
      case "workflow": {
        const where = `workflow ${local}`;
        eachNode(body.nodes, (node, pointer) => {
          const subject = node.node_type === "start" ? node.parameters?.inputContract?.subject : undefined;
          const subjectAt = `${pointer}/parameters/inputContract/subject`;
          if (rulesFor(subject?.entityId, where, `${subjectAt}/entityId`) && subject.arity === "multiple") {
            refuse(where, `${subjectAt}/arity`, `step ${String(node.id)} binds its subject to a set of a relationship's links: a run takes one link, not a set of them`);
          }
        }, "/graph/nodes");
        for (const [member, value] of Object.entries(body)) checkPlaces(value, where, WORKFLOW_MEMBERS[member] ?? at("/graph", member));
        break;
      }
      case "form":
        checkPlaces(body.schema_json, `entities/${local}.json`, "/create_form/schema");
        break;
      default:
        checkPlaces(body, ...authored(key, relationships, sources));
    }
  }
}

// A list tile names the entity and one of its views, each by itself.
function checkListTile(tile: Json, where: string, pointer: string): void {
  if (typeof tile.view_id !== "string") return;
  const over = typeof tile.entity_id === "string" && tile.entity_id.startsWith(LINKS_ID) ? tile.entity_id.slice(LINKS_ID.length) : undefined;
  const view = SCOPED.exec(tile.view_id);
  const of = view?.[1] === "entity_view" ? view[2] : undefined;
  if (over === of) return;
  const named = tile.view_id.replace(/^@obj:entity_view:/, "");
  refuse(
    where,
    at(pointer, "view_id"),
    over === undefined
      ? `${named} is a view of ${linksOf(of!)}, and the tile's entity_id does not name that relationship`
      : `the tile lists ${linksOf(over)}, and ${named} is no view of ${linksOf(over)}`,
  );
}

function checkPlaces(value: unknown, where: string, pointer: string, takes: (pointer: string, metric: boolean, of: string) => boolean = () => false): void {
  if (Array.isArray(value)) value.forEach((item, i) => checkPlaces(item, where, at(pointer, i), takes));
  else if (isObject(value)) for (const [key, item] of Object.entries(value)) checkPlaces(item, where, at(pointer, key), takes);
  const named = typeof value === "string" ? SCOPED.exec(value) : null;
  if (!named) return;
  const metric = named[1] === "entity_metric";
  if (takes(pointer, metric, named[2]!)) return;
  refuse(
    where,
    pointer,
    metric
      ? "a metric of a relationship's links is named only in the summary of a view of the same links, and followed by its key in a tile over them"
      : "a view of a relationship's links is named only in a list tile",
  );
}

// Whether the package ships a view or a metric of a relationship's links, or names the links by their id.
export const holdsRelationshipLinks = (built: readonly ObjectEntry[]): boolean =>
  built.some(([key, body]) => /^entity_(view|metric):relationship\./.test(key) || JSON.stringify(body).includes(`"${LINKS_ID}`));
