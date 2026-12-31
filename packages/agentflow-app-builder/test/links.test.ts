import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage, merge } from "../src/build.js";
import { keptAttribute } from "../src/links.js";
import { edges, end, graph, INITIATOR, relationship, restricted, start, workflow } from "../src/workflow.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const many = { minimum: 0, maximum: null };
const relation = (key: string, members: object = {}) => ({
  key,
  display_name: key,
  start_entity: "${entity:note}",
  end_entity: "${entity:contact}",
  cardinality: { ends_per_start: many, starts_per_end: many },
  attribute_schema: { type: "object", properties: { role: { type: "string", title: "Role", enum: ["owner", "guest"] }, pages: { type: "number", title: "Pages" } } },
  ...members,
});
const all = { key: "all", name: "All", columns: ["link_start", "role"] };
const pages = { key: "pages", label: "Pages", fn: "sum", field: "pages" };
const position = { row: 0, col: 0, w: 6, h: 5 };
const LINKS = "${relationship:owns}";
const VIEW = "${entity_view:relationship.owns/all}";
const read = (files: Record<string, string>, file: string) => JSON.parse(files[file]!);

interface Parts {
  relations?: object[];
  tiles?: object[];
  entity?: (note: any) => void;
  manifest?: (manifest: any) => void;
  agent?: object;
  permission?: object;
  workflows?: any;
  triggers?: any;
  actions?: any;
}

function build({ relations = [relation("owns", { views: [all], metrics: [pages] })], tiles, entity, manifest, agent, permission, workflows, triggers = {}, actions = {} }: Parts = {}) {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "links-")), "config");
  fs.cpSync(mini, dir, { recursive: true });
  const write = (rel: string, value: any) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), JSON.stringify(value));
  };
  const change = (rel: string, edit?: (value: any) => void) => {
    if (!edit) return;
    const value = JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8"));
    edit(value);
    write(rel, value);
  };
  for (const item of relations as { key: string }[]) write(`relationships/${item.key}.json`, item);
  if (tiles) write("dashboards/links.json", { key: "links", name: "Links", tiles });
  if (agent) write("agents/reader.json", { key: "reader", ...agent });
  if (permission) write("app_permissions/see_links.json", permission);
  change("entities/note.json", entity);
  change("package-manifest.json", manifest);
  const works = workflows ?? (Object.keys(triggers).length || Object.keys(actions).length ? { watch: run() } : {});
  return buildPackage({ configDir: dir, sections: merge([{ workflows: works, triggers, actions }], Object.keys(works)) });
}

const run = (subject?: string, step?: any, key = "watch") =>
  workflow(key, "Watch", "Runs about a link.", INITIATOR, restricted("support_group_id"),
    step
      ? graph("Watch", [start({ subject }), step, end("done", "Done")], edges(["a", "start", step.id], ["b", step.id, "done"]))
      : graph("Watch", [start({ subject }), end("done", "Done")], edges(["a", "start", "done"])));
const trigger = (config: object) => ({ watched: { workflow: "watch", kind: "entity_record", enabled: false, config: { change_kind: "updated", filter: {}, input_mappings: [], ...config } } });
const number = (query: object) => ({ id: "t1", kind: "number", label: "Links", position, query: { measures: [{ id: "m1", fn: "count", primary: true }], ...query } });

describe("a relationship's links", () => {
  it("have the views and metrics of the relationship's file, which are no part of the relationship", () => {
    const files = build();
    expect(read(files, "manifest.json").objects.map((o: any) => o.key).filter((key: string) => key.includes("owns"))).toEqual([
      "relationship:owns", "entity_view:relationship.owns/all", "entity_metric:relationship.owns/pages",
    ]);
    expect(read(files, "objects/relationship/owns.json")).not.toHaveProperty("views");
    expect(read(files, "objects/entity_view/relationship.owns__all.json")).toEqual({
      name: "All", type: "grid", columns: ["link_start", "role"], sort: { key: "updated_at", dir: "desc" },
    });
    expect(read(files, "objects/entity_metric/relationship.owns__pages.json")).toEqual({ label: "Pages", fn: "sum", field: "pages" });
  });

  it("are named by their id in a tile, a trigger and a start, and by their key in a step and an agent's list", () => {
    const step = relationship("find", "Find", "owns", "find", { start: "subject.record_id" });
    const files = build({
      tiles: [
        number({ entity_id: LINKS, measures: [{ id: "m1", metric: "pages", primary: true }] }),
        { id: "t2", kind: "list", label: "All", position, entity_id: LINKS, view_id: "${entity_view:relationship.owns/all}" },
        { ...number({ entity_id: "${entity:note}" }), transform: { target: { entity_id: LINKS, key_field: "link_start", value_field: "pages" } } },
      ],
      agent: { name: "Reader", profile: { systemPrompt: "Read.", model: "m", relationships: [LINKS] } },
      workflows: { watch: run(LINKS, step) },
      triggers: trigger({ entity_id: LINKS }),
    });
    const { tiles } = read(files, "objects/dashboard/links.json");
    expect(tiles[0].query.entity_id).toBe("@obj:relationship:owns");
    expect(tiles[1]).toMatchObject({ entity_id: "@obj:relationship:owns", view_id: "@obj:entity_view:relationship.owns/all" });
    expect(tiles[2].transform.target.entity_id).toBe("@obj:relationship:owns");
    expect(read(files, "objects/trigger/watched.json").config.entity_id).toBe("@obj:relationship:owns");
    const { nodes } = read(files, "objects/workflow/watch.json");
    expect(nodes[0].parameters.inputContract.subject).toEqual({ kind: "entity", entityId: "@obj:relationship:owns", arity: "single" });
    expect(nodes[1].parameters.relationshipTypeKey).toBe("@obj.key:relationship:owns");
    expect(read(files, "objects/agent/reader.json").profile.relationships).toEqual(["@obj.key:relationship:owns"]);
  });

  it("have a view of the same key as an entity's, where the two share a key", () => {
    const files = build({ relations: [relation("note", { views: [all] })], entity: (note) => (note.views = [{ key: "all", name: "Notes", columns: ["name"] }]) });
    expect(read(files, "objects/entity_view/relationship.note__all.json").columns).toEqual(["link_start", "role"]);
    expect(read(files, "objects/entity_view/note__all.json").columns).toEqual(["name"]);
  });

  it("take a view's audience, a filter through an end and a summary of their own metrics", () => {
    const summary = { metric_ids: ["${entity_metric:relationship.owns/pages}"], metrics: [{ id: "m1", label: "Links", fn: "count" }] };
    const filters = [{ field: "link_end.created_at", op: "is_not_empty" }];
    const view = { ...all, config: { summary }, filters, audience: ["${app_permission:see_links}"] };
    const files = build({ relations: [relation("owns", { views: [view], metrics: [pages] })], permission: { key: "see_links", label: { en: "See links" }, description: { en: "See the links." } } });
    expect(read(files, "objects/entity_view/relationship.owns__all.json").audience).toEqual(["@obj:app_permission:see_links"]);
    expect(read(files, "objects/entity_view/relationship.owns__all.json").config.summary.metric_ids).toEqual(["@obj:entity_metric:relationship.owns/pages"]);
  });

  it("are named as links where a run-outcome trigger's workflow takes a record of an entity", () => {
    const after = { after: { workflow: "after", kind: "run_outcome", enabled: false, config: { workflows: ["${workflow:watch}"], outcomes: ["failed"] } } };
    expect(() => build({ workflows: { watch: run(LINKS), after: run("${entity:note}", undefined, "after") }, triggers: after })).toThrow("runs of watch are about a link of owns");
  });

  it.each<[string, Parts]>([
    ["a view", { relations: [relation("owns", { views: [all] })] }],
    ["a metric", { relations: [relation("owns", { metrics: [pages] })] }],
    ["a tile", { relations: [relation("owns")], tiles: [number({ entity_id: LINKS })] }],
    ["a trigger", { relations: [relation("owns")], triggers: trigger({ entity_id: LINKS }) }],
    ["a run about a link", { relations: [relation("owns")], workflows: { watch: run(LINKS) } }],
  ])("raise the platform month for %s", (_, parts) => {
    expect(read(build(parts), "manifest.json").minPlatformVersion).toBe("2028.03");
  });

  it("raise no month for a relationship alone", () => {
    expect(read(build({ relations: [relation("owns")] }), "manifest.json").minPlatformVersion).not.toBe("2028.03");
  });

  describe("with an attribute named as a link's record names a field", () => {
    const kept = (members: object = {}) => relation("owns", { attribute_schema: { type: "object", properties: { owner: { type: "string", title: "Owner" }, pages: { type: "number", title: "Pages" } } }, ...members });

    it("keeps the names the platform keeps", () => {
      const named = (key: string) => keptAttribute({ attribute_schema: { properties: { [key]: { type: "string" } } } });
      const kept = ["link_start", "link_anything", "id", "metadata", "event", "ref", "record", "created_at", "updated_at", "created_by", "owner", "unit"];
      expect(kept.filter((key) => named(key) !== key)).toEqual([]);
      expect(["type", "status", "linked", "refs"].filter((key) => named(key) !== undefined)).toEqual([]);
    });

    it("are none, and the relationship builds", () => {
      expect(read(build({ relations: [kept()] }), "objects/relationship/owns.json").attribute_schema.properties).toHaveProperty("owner");
    });

    it.each<[string, Parts, string]>([
      ["a view", { relations: [kept({ views: [{ key: "all", name: "All" }] })] }, "relationships/owns.json#/views/0"],
      ["a metric", { relations: [kept({ metrics: [pages] })] }, "relationships/owns.json#/metrics/0"],
      ["a tile", { relations: [kept()], tiles: [number({ entity_id: LINKS })] }, "dashboards/links.json#/tiles/0/query/entity_id"],
      ["the target of a tile", { relations: [kept()], tiles: [{ ...number({ entity_id: "${entity:note}" }), transform: { target: { entity_id: LINKS } } }] }, "dashboards/links.json#/tiles/0/transform/target/entity_id"],
      ["a trigger", { relations: [kept()], triggers: trigger({ entity_id: LINKS }) }, "trigger watched#/config/entity_id"],
      ["a run about a link", { relations: [kept()], workflows: { watch: run(LINKS) } }, "workflow watch#/graph/nodes/0/parameters/inputContract/subject/entityId"],
    ])("are refused to %s", (_, parts, pointer) => {
      expect(() => build(parts)).toThrow(`${pointer}: owns keeps no records of its links, since a record keeps the name of its attribute owner for itself`);
    });
  });

  it.each([
    ["the lines between its steps", (graph: any) => (graph.edges[0].label = VIEW), "workflow watch#/graph/edges/0/label"],
    ["its variables", (graph: any) => (graph.variables = { list: VIEW }), "workflow watch#/graph/variables/list"],
  ])("have no view named in a workflow in %s", (_, change, pointer) => {
    const watch = run();
    change(watch.graph);
    expect(() => build({ workflows: { watch } })).toThrow(`${pointer}: a view of a relationship's links is named only in a list tile`);
  });

  const PLACES = /the entity of a tile, of a trigger and of a Start step's subject.*a relationship step.*an agent or an Agent step/;
  const STAYS = /a view or a metric of a relationship's links stays in the package: it cannot be exported, required or opened from the launcher/;
  const OWN = /a package reads the links of its own relationships; another app's cannot be read yet/;
  const OTHER = "${dep:acme/crm#relationship:owns}";
  it.each<[string, Parts, string, RegExp]>([
    ["as an Entity Record step's entity", { workflows: { watch: run("${entity:note}", { id: "get", name: "Get", node_type: "entity_record", parameters: { id: "get", label: "Get", operation: "get", entityId: LINKS, recordIdExpr: { kind: "ref", value: "subject.record_id" } }, settings: {} }) } }, "workflow watch#/graph/nodes/1/parameters/entityId", PLACES],
    ["as a field's target", { entity: (note) => note.fields.push({ key: "link", type: "reference", label: "Link", target_entity_id: LINKS }) }, "entities/note.json#", PLACES],
    ["of another package in a tile", { tiles: [number({ entity_id: OTHER })] }, "dashboards/links.json#/tiles/0/query/entity_id", OWN],
    ["of another package in a trigger", { triggers: trigger({ entity_id: OTHER }) }, "trigger watched#/config/entity_id", OWN],
    ["of another package in an agent's list", { agent: { name: "Reader", profile: { relationships: [OTHER] } } }, "agents/reader.json#/profile/relationships/0", OWN],
    ["from the launcher", { manifest: (m) => (m.launcher = { entries: [{ key: "links", label: "Links", target: { object: LINKS } }] }) }, "package-manifest.json#/launcher/entries/0/target/object", /the launcher opens no relationship's links/],
    ["by a view from the launcher", { manifest: (m) => (m.launcher = { entries: [{ key: "links", label: "Links", target: { object: VIEW } }] }) }, "package-manifest.json#/launcher/entries/0/target/object", STAYS],
    ["by a view in exports", { manifest: (m) => (m.exports = [VIEW]) }, "package-manifest.json#/exports/0", STAYS],
    ["by a metric in exports", { manifest: (m) => (m.exports = ["${entity_metric:relationship.owns/pages}"]) }, "package-manifest.json#/exports/0", STAYS],
    ["by a view in requires", { manifest: (m) => (m.requires.packages = [{ id: "acme/crm", range: "^1.0.0", access: { "entity_view:relationship.owns/all": { access: "read" } } }]) }, "package-manifest.json#/requires/packages/0/access/entity_view:relationship.owns~1all", STAYS],
    ["by a view the organization is to give", { manifest: (m) => (m.requires.entity_views = [{ key: "relationship.owns/all", access: "read" }]) }, "package-manifest.json#/requires/entity_views/0/key", STAYS],
    ["in an agent's read_limit", { agent: { name: "Reader", profile: {}, read_limit: { entities: [{ entity: LINKS, operations: ["read"] }] } } }, "agents/reader.json#/read_limit/entities/0/entity", /list the two entities here and name the relationship in profile.relationships/],
    ["in a record action", { actions: { open: { entity: "owns", action: { key: "open", label: "Open", workflow_id: "${workflow:watch}" } } } }, "action open#/entity", /a record action, and a package gives them only views and metrics/],
    ["in a record action by reference", { actions: { open: { entity: LINKS, action: { key: "open", label: "Open", workflow_id: "${workflow:watch}" } } } }, "action open#/entity", /a record action, and a package gives them only views and metrics/],
    ["under a key no relationship has, in a tile", { tiles: [number({ entity_id: "${relationship:ownz}" })] }, "dashboards/links.json#/tiles/0/query/entity_id", /ownz is not a relationship of the package/],
    ["in a tile's drill", { tiles: [{ ...number({ entity_id: "${entity:note}" }), drill: { entity_id: LINKS } }] }, "dashboards/links.json#/tiles/0/drill/entity_id", PLACES],
    ["in a tile's measure", { tiles: [number({ entity_id: "${entity:note}", measures: [{ id: "m1", fn: "count", entity_id: LINKS }] })] }, "dashboards/links.json#/tiles/0/query/measures/0/entity_id", PLACES],
    ["in a tile's filter", { tiles: [number({ entity_id: LINKS, filter: { value: { entity_id: LINKS } } })] }, "dashboards/links.json#/tiles/0/query/filter/value/entity_id", PLACES],
    ["by a metric they do not have in a tile", { tiles: [number({ entity_id: LINKS, measures: [{ id: "m1", metric: "none", primary: true }] })] }, "dashboards/links.json#/tiles/0/query/measures/0/metric", /the links of owns do not define/],
    ["by a view of an entity in a list", { entity: (note) => (note.views = [all].map((view) => ({ ...view, columns: ["name"] }))), tiles: [{ id: "t", kind: "list", label: "L", position, entity_id: LINKS, view_id: "${entity_view:note/all}" }] }, "dashboards/links.json#/tiles/0/view_id", /no view of the links of owns/],
    ["by a view under an entity", { tiles: [{ id: "t", kind: "list", label: "L", position, entity_id: "${entity:note}", view_id: VIEW }] }, "dashboards/links.json#/tiles/0/view_id", /entity_id does not name that relationship/],
    ["by a metric in an entity's view", { entity: (note) => (note.views = [{ key: "all", name: "All", config: { summary: { metric_ids: ["${entity_metric:relationship.owns/pages}"] } } }]) }, "entities/note.json#/views/0/config/summary/metric_ids/0", /only in the summary of a view of the same links/],
    ["by a view in an agent", { agent: { name: "Reader", profile: {}, knowledge: { entity: VIEW } } }, "agents/reader.json#/knowledge/entity", /named only in a list tile/],
    ["by a view in a relationship's own text", { relations: [relation("owns", { views: [all], description: VIEW })] }, "relationships/owns.json#/description", /named only in a list tile/],
    ["by a view in a field", { entity: (note) => note.fields.push({ key: "extra", type: "text", label: "Extra", description: VIEW }) }, "entities/note.json#/fields/5/description", /named only in a list tile/],
    ["by a view outside a list", { triggers: trigger({ entity_id: "${entity:note}", filter: { "==": [{ var: "name" }, VIEW] } }) }, "trigger watched#/config/filter/==/1", /named only in a list tile/],
  ])("are refused %s", (_, parts, pointer, message) => {
    expect(() => build(parts)).toThrow(pointer);
    expect(() => build(parts)).toThrow(message);
  });
});
