import path from "node:path";
import { at, clip, isObject, LINKS_ID, linksReference, onlyMembers, readJson, refuse, targetEntity, translate } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";
import { nearest } from "./suggest.js";
import { installedKey } from "./workflow.js";
// Where a tile may name a relationship: what it measures, what it lists and the target it compares with.
const LINKS_PLACES = /^\/tiles\/\d+\/(?:query\/|transform\/target\/)?entity_id$/;
const TILE_KINDS = ["number", "chart", "list", "text"];
// A measure follows a metric of its tile's entity, or of the relationship whose links it measures, by key. A package
// cannot know the id the organization will give the metric, so it names none, and the key must be a metric this build
// ships there (`metrics` holds the logical keys, `entity_metric:<entity>/<key>` and
// `entity_metric:relationship.<relationship>/<key>`, of every one it does).
function checkFollowedMetrics(tiles, metrics, where) {
    if (!Array.isArray(tiles))
        return;
    tiles.forEach((tile, t) => {
        if (!isObject(tile) || !isObject(tile.query) || !Array.isArray(tile.query.measures))
            return;
        const [, kind, key] = /^@obj:(entity|relationship):(.+)$/.exec(String(tile.query.entity_id)) ?? [];
        const scope = kind === "relationship" ? `relationship.${key}` : key;
        const name = typeof tile.label === "string" && tile.label !== "" ? `the tile ${JSON.stringify(clip(tile.label))}` : `tile ${t}`;
        const measuresAt = at(at(at("/tiles", t), "query"), "measures");
        tile.query.measures.forEach((measure, m) => {
            if (!isObject(measure))
                return;
            const here = at(measuresAt, m);
            if ("entity_metric_id" in measure) {
                refuse(where, at(here, "entity_metric_id"), "a package follows a metric by its key: write metric, since an id belongs to one organization's metric");
            }
            if (!("metric" in measure))
                return;
            const keyAt = at(here, "metric");
            if (typeof measure.metric !== "string")
                refuse(where, keyAt, "must be a metric key");
            const follows = `${name} follows the metric ${clip(measure.metric)}`;
            if (scope === undefined)
                refuse(where, keyAt, `${follows}, but measures no entity of the package`);
            if (!metrics.has(`entity_metric:${scope}/${measure.metric}`)) {
                const prefix = `entity_metric:${scope}/`;
                const near = nearest(measure.metric, [...metrics].filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length)));
                refuse(where, keyAt, `${follows}, which ${kind === "relationship" ? `the links of ${key} do not define` : `${key} does not define`}${near ? ` (did you mean ${near}?)` : ""}`);
            }
            const extra = Object.keys(measure).find((member) => !CONFIG_MEMBERS.followed_measure.includes(member));
            if (extra !== undefined) {
                refuse(where, at(here, extra), `${follows} in measure ${m}, which carries only id, primary, key and color beside it, not ${extra}`);
            }
        });
    });
}
// A split reaches a related record's field over a relationship, which AgentFlow names by the installed key of the
// entity whose reference field makes it. Lint refuses the package's own installed keys and no reference form stands for
// one here, so only a relationship of a required package can be named.
function splitVia(packageId) {
    const own = packageId && `reference:${installedKey(packageId, "")}`;
    return (value, where, pointer) => {
        if (value === null)
            return value;
        if (typeof value === "string" && /^reference:[a-z0-9_]+__[a-z0-9_]+:[a-z0-9_]+$/.test(value) && !(own && value.startsWith(own)))
            return value;
        return refuse(where, pointer, "a package cannot split across a relationship of its own entities: leave via out and split by a field of the measured entity, such as the reference field itself");
    };
}
export function dashboardObject(configDir, fileName, entities, metrics = new Set(), packageId = "", relationships = []) {
    const where = `dashboards/${fileName}`;
    const file = readJson(path.join(configDir, where));
    if (!isObject(file))
        return refuse(where, "", "must be an object");
    onlyMembers(file, CONFIG_MEMBERS.dashboard, where, "");
    if ("filter_bar" in file)
        refuse(where, "/filter_bar", "a package cannot install a filter bar yet");
    const stem = fileName.slice(0, -".json".length);
    if (file.key !== stem)
        refuse(where, "/key", `is ${String(file.key)}, not ${stem}`);
    if (!Array.isArray(file.tiles))
        refuse(where, "/tiles", "must be an array");
    file.tiles.forEach((tile, i) => {
        const here = at("/tiles", i);
        if (!isObject(tile))
            refuse(where, here, "must be an object");
        if (!TILE_KINDS.includes(tile.kind))
            refuse(where, at(here, "kind"), `a tile kind the builder has no rule for: ${String(tile.kind)}`);
    });
    const entity = (value, w, pointer) => {
        const links = LINKS_PLACES.test(pointer) ? linksReference(value) : undefined;
        if (links !== undefined) {
            const named = links.slice(LINKS_ID.length);
            if (!relationships.includes(named))
                refuse(w, pointer, `${named} is not a relationship of the package`);
            return links;
        }
        const out = targetEntity(value, w, pointer);
        const key = out.slice("@obj:entity:".length);
        if (out.startsWith("@obj:entity:") && !entities.includes(key))
            refuse(w, pointer, `${key} is not an entity of the package`);
        return out;
    };
    const body = { name: file.name };
    if ("description" in file)
        body.description = file.description;
    body.tiles = translate(file.tiles, where, "/tiles", { entity_id: entity, via: splitVia(packageId) });
    checkFollowedMetrics(body.tiles, metrics, where);
    return [`dashboard:${stem}`, body];
}
//# sourceMappingURL=dashboard.js.map