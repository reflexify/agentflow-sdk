import path from "node:path";
import { at, clip, isObject, kindOf, objectPath, onlyMembers, readJson, refuse, translate, type ObjectEntry } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";

// The first platform month whose builds know the app_permission kind and the manifest's suggestedRoles. An older
// build refuses either as PACKAGE_MANIFEST_INVALID, which names neither; the month makes it a clear PLATFORM_TOO_OLD.
export const APP_PERMISSIONS_PLATFORM = "2028.02";

// The first platform month whose builds read the manifest's audiencePermissions. An older build refuses the member as
// PACKAGE_MANIFEST_INVALID, which does not name it.
export const APP_AUDIENCE_PERMISSIONS_PLATFORM = "2028.02";

// The first platform month whose builds read holds_permission and is_app_run in a package's rules and stage movers.
// An older build refuses either as PACKAGE_BODY_INVALID, which names the test but not the month.
export const APP_ACTOR_TESTS_PLATFORM = "2028.02";
const APP_ACTOR_TESTS = ["holds_permission", "is_app_run"];

// The first platform month whose builds read a view's audience and a field's recommendedReaders. An older build
// refuses either as PACKAGE_BODY_INVALID, which names the member but not the month.
export const VIEW_AUDIENCE_PLATFORM = "2028.02";
export const RECOMMENDED_READERS_PLATFORM = "2028.02";

// The first platform month whose builds take an entity grant to one of the package's permissions, and a suggested
// role carrying platform permissions. An older build refuses either as PACKAGE_MANIFEST_INVALID, which names neither.
// A suggested role already needs APP_PERMISSIONS_PLATFORM, the same month, so only the grant raises it.
export const PERMISSION_GRANTS_PLATFORM = "2028.02";

// The platform permission an operation of an entity grant needs its holders to have through some role.
const OPERATION_PERMISSION: Readonly<Record<string, string>> = {
  read: "entity.read",
  list: "entity.list",
  create: "entity.write",
  update: "entity.write",
  assign: "entity.write",
  delete: "entity.delete",
};

// The member of an object, at its top, that lists the package's permissions by id: a view's audience and a field's
// recommendedReaders.
const LISTING_MEMBERS: Readonly<Record<string, [string, string]>> = {
  entity_view: ["audience", "a view's audience"],
  entity_field: ["recommendedReaders", "a field's recommendedReaders"],
};

const MANIFEST = "package-manifest.json";
const LOCAL_KEY = /^[a-z](?:[a-z0-9]|_(?!_)){0,39}$/;
const LANGUAGE_TAG = /^[a-z]{2,3}(-[A-Za-z0-9]{1,8})*$/;
const ID_FORM = "@obj:app_permission:";
const KEY_FORM = "@obj.key:app_permission:";
const VISIBILITY_RULES = ["visible_when", "visibleWhen"];
const VIEWER_PERMISSIONS = "viewer.permissions";
const MAX_ROLES = 32;
const MAX_ROLE_PERMISSIONS = 64;
const KEY_RULE = "lower-case letters, digits and single underscores, starting with a letter, up to 40 characters";
const ONE_FORM = `{ in: ["\${app_permission.key:<key>}", { var: "${VIEWER_PERMISSIONS}" }] }, which holdsPermission(<key>) writes`;

// One of the package's permissions by id, as a suggested role, a start grant (restrictedTo's permissions) and a Human
// step's permission candidate name it.
export const appPermission = (key: string): string => `\${app_permission:${key}}`;

// A visibility rule that holds when the viewer's roles carry the package's permission: the one form in which a rule
// may read the viewer's permissions. Combine several with and or or.
export const holdsPermission = (key: string) => ({ in: [`\${app_permission.key:${key}}`, { var: VIEWER_PERMISSIONS }] });

// A Human step's candidate: everyone whose roles carry the package's permission. Nobody holds a freshly installed
// app's permission until an administrator gives it to a role, so the step is offered to `fallback` meanwhile, and
// whenever no active person holds it.
export function permissionCandidate(key: string, fallback: unknown[]): { kind: "permission"; id: string; fallback: unknown[] } {
  if (!Array.isArray(fallback) || fallback.length === 0) {
    refuse(`permissionCandidate(${JSON.stringify(key)})`, "/fallback", "needs at least one candidate to fall back to, such as { kind: \"group\", id: \"${param:<key>}\" }");
  }
  return { kind: "permission", id: appPermission(key), fallback };
}

// A map from language tag to text of 1 to `max` characters with no space at either end, as the package schema reads
// a permission's or a suggested role's words.
function localized(value: unknown, where: string, pointer: string, max: number): Record<string, string> {
  if (!isObject(value)) refuse(where, pointer, "must be a map from language tag to text, such as { \"en\": \"…\" }");
  const tags = Object.keys(value);
  if (tags.length === 0) refuse(where, pointer, "names at least one language");
  for (const tag of tags) {
    if (!LANGUAGE_TAG.test(tag)) refuse(where, at(pointer, tag), "not a language tag");
    const text = value[tag];
    if (typeof text !== "string" || text.trim() === "" || text.trim() !== text || [...text].length > max) {
      refuse(where, at(pointer, tag), `must be text of 1 to ${max} characters, with no space at either end`);
    }
  }
  return value as Record<string, string>;
}

// `config/app_permissions/<key>.json`: a permission the package declares, which an administrator gives to roles.
export function appPermissionObject(configDir: string, key: string): ObjectEntry {
  const where = `app_permissions/${key}.json`;
  if (!LOCAL_KEY.test(key)) refuse(where, "", `${key} is not a permission key: ${KEY_RULE}`);
  const file = readJson(path.join(configDir, where));
  if (!isObject(file)) refuse(where, "", "must be an object");
  onlyMembers(file, CONFIG_MEMBERS.app_permission!, where, "");
  if (file.key !== key) refuse(where, "/key", `is ${String(file.key)}, not ${key}`);
  for (const member of ["label", "description"]) if (!(member in file)) refuse(where, `/${member}`, "missing");
  const body: Record<string, unknown> = {
    label: localized(file.label, where, "/label", 80),
    description: localized(file.description, where, "/description", 500),
  };
  if ("deprecated" in file) {
    if (typeof file.deprecated !== "boolean") refuse(where, "/deprecated", "must be true or false");
    body.deprecated = file.deprecated;
  }
  return [`app_permission:${key}`, body];
}

// The platform permissions a suggested role may carry: those the manifest's requires.permissions lists, and those the
// operations of an entity grant to one of the package's permissions need its holders to have.
export function carriedPlatformPermissions(
  requires: unknown,
  grants: readonly { to: string; entity?: string; operations?: object; record_scopes?: object }[],
): Set<string> {
  const out = new Set<string>();
  const listed = isObject(requires) && Array.isArray(requires.permissions) ? requires.permissions : [];
  for (const entry of listed) {
    if (isObject(entry) && Array.isArray(entry.permissions)) for (const slug of entry.permissions) if (typeof slug === "string") out.add(slug);
  }
  for (const grant of grants) {
    if (grant.entity === undefined || !grant.to.startsWith(ID_FORM)) continue;
    for (const operation of [...Object.keys(grant.operations ?? {}), ...Object.keys(grant.record_scopes ?? {})]) {
      const slug = OPERATION_PERMISSION[operation];
      if (slug) out.add(slug);
    }
  }
  return out;
}

// The manifest's suggestedRoles: bundles of the package's own permissions an administrator may create as a role, or
// add to one, after the install. `permissions` holds the logical keys of the permissions the package declares, and
// `platform` the platform permissions a role may carry beside them (carriedPlatformPermissions).
export function suggestedRolesOf(value: unknown, permissions: ReadonlySet<string>, platform: ReadonlySet<string> = new Set()): unknown[] {
  const base = "/suggestedRoles";
  if (!Array.isArray(value)) refuse(MANIFEST, base, "must be a list of roles");
  if (value.length > MAX_ROLES) refuse(MANIFEST, base, `a package suggests at most ${MAX_ROLES} roles`);
  const keys = new Set<string>();
  return value.map((role: unknown, i: number) => {
    const here = at(base, i);
    if (!isObject(role)) refuse(MANIFEST, here, "must be an object");
    onlyMembers(role, CONFIG_MEMBERS.suggested_role!, MANIFEST, here);
    for (const member of CONFIG_MEMBERS.suggested_role!) if (!(member in role)) refuse(MANIFEST, at(here, member), "missing");
    if (typeof role.key !== "string" || !LOCAL_KEY.test(role.key)) refuse(MANIFEST, at(here, "key"), `must be ${KEY_RULE}`);
    if (keys.has(role.key)) refuse(MANIFEST, at(here, "key"), `another suggested role has the key ${role.key}`);
    keys.add(role.key);
    const label = localized(role.label, MANIFEST, at(here, "label"), 80);
    const listAt = at(here, "permissions");
    if (!Array.isArray(role.permissions) || role.permissions.length === 0) {
      refuse(MANIFEST, listAt, "must list at least one of the package's permissions, each ${app_permission:<key>}");
    }
    if (role.permissions.length > MAX_ROLE_PERMISSIONS) refuse(MANIFEST, listAt, `a suggested role carries at most ${MAX_ROLE_PERMISSIONS} permissions`);
    const named = role.permissions.map((item: unknown, j: number) => {
      const out = translate(item, MANIFEST, at(listAt, j));
      if (typeof out === "string" && isSlug(out)) {
        if (!platform.has(out)) {
          refuse(
            MANIFEST,
            at(listAt, j),
            `${out} is a platform permission the package neither lists in requires.permissions nor needs for an entity grant to one of its permissions, so a suggested role may not carry it`,
          );
        }
        return out;
      }
      if (typeof out !== "string" || !out.startsWith(ID_FORM)) {
        refuse(MANIFEST, at(listAt, j), "must be one of the package's permissions, written ${app_permission:<key>}, or a platform permission it may carry, such as entity.read");
      }
      const logical = out.slice("@obj:".length);
      if (!permissions.has(logical)) refuse(MANIFEST, at(listAt, j), `${logical} is not a permission of the package: declare it in config/app_permissions/`);
      return out;
    });
    named.forEach((item: string, j: number) => {
      if (named.indexOf(item) !== j) refuse(MANIFEST, at(listAt, j), `${item.startsWith(ID_FORM) ? item.slice("@obj:".length) : item} is listed twice`);
    });
    if (!named.some((item: string) => item.startsWith(ID_FORM))) {
      refuse(MANIFEST, listAt, "must list at least one of the package's permissions, each ${app_permission:<key>}, beside the platform permissions it carries");
    }
    return { key: role.key, label, permissions: named };
  });
}

// The manifest's audiencePermissions: the package's own permissions whose holders may open the app, beside the group
// `audience` names. `permissions` maps each permission the package declares, by logical key, to whether it ships
// deprecated. Nobody holds a permission on a fresh install, so the app opens to nobody until an administrator gives a
// role that carries one, unless `audience` names a group too.
export function audiencePermissionsOf(value: unknown, permissions: ReadonlyMap<string, boolean>): string[] {
  const base = "/audiencePermissions";
  if (!Array.isArray(value) || value.length === 0) {
    refuse(MANIFEST, base, "must list at least one of the package's permissions, each ${app_permission:<key>}");
  }
  if (value.length > MAX_ROLE_PERMISSIONS) refuse(MANIFEST, base, `an audience names at most ${MAX_ROLE_PERMISSIONS} permissions`);
  const named = value.map((item: unknown, i: number) => {
    const out = translate(item, MANIFEST, at(base, i));
    if (typeof out !== "string" || !out.startsWith(ID_FORM)) refuse(MANIFEST, at(base, i), "must be one of the package's permissions, written ${app_permission:<key>}");
    const logical = out.slice("@obj:".length);
    const deprecated = permissions.get(logical);
    if (deprecated === undefined) refuse(MANIFEST, at(base, i), `${logical} is not a permission of the package: declare it in config/app_permissions/`);
    if (deprecated) refuse(MANIFEST, at(base, i), `${logical} ships deprecated, so nobody may be given it to open the app`);
    return out;
  });
  named.forEach((item: string, i: number) => {
    if (named.indexOf(item) !== i) refuse(MANIFEST, at(base, i), `${item.slice("@obj:".length)} is listed twice`);
  });
  return named;
}

// Whether a Human step's candidates reach someone on a fresh install, where nobody holds a permission yet, as
// publish judges it: a person or a group, or a rule with a fallback. A unit pool is taken as reaching someone, since
// one anchored on a literal unit does and publish judges the rest.
const reachesSomeone = (candidates: unknown[]): boolean =>
  candidates.some(
    (c) => isObject(c) && (c.kind === "user" || c.kind === "group" || c.kind === "unit" || (Array.isArray(c.fallback) && c.fallback.length > 0)),
  );

// The permission candidates of a workflow's Human steps, at any depth of For Each bodies, which alone take a
// permission by id in a body, each with whether its step reaches someone without it; and a Signature step's signer
// that asks one, which nothing takes.
function candidatesOf(nodes: unknown, pointer: string, out: Map<object, boolean>, where: string): void {
  if (!Array.isArray(nodes)) return;
  nodes.forEach((node: unknown, i: number) => {
    if (!isObject(node) || !isObject(node.parameters)) return;
    const here = at(at(pointer, i), "parameters");
    const params = node.parameters;
    if (node.node_type === "human" && isObject(params.assignment) && Array.isArray(params.assignment.candidates)) {
      const candidates: unknown[] = params.assignment.candidates;
      const safe = reachesSomeone(candidates);
      for (const candidate of candidates) if (isObject(candidate) && candidate.kind === "permission") out.set(candidate, safe);
    }
    if (node.node_type === "signature" && Array.isArray(params.signers)) {
      params.signers.forEach((signer: unknown, s: number) => {
        const candidates = isObject(signer) && isObject(signer.recipient) && isObject(signer.recipient.assignment) ? signer.recipient.assignment.candidates : undefined;
        if (!Array.isArray(candidates)) return;
        candidates.forEach((candidate: unknown, j: number) => {
          if (isObject(candidate) && candidate.kind === "permission") {
            refuse(where, at(at(at(at(at(at(here, "signers"), s), "recipient"), "assignment"), "candidates"), j), "a signer is one person, so a Signature step cannot ask a permission's holders");
          }
        });
      });
    }
    if (node.node_type === "for_each" && isObject(params.body)) candidatesOf(params.body.nodes, at(at(here, "body"), "nodes"), out, where);
  });
}

function checkCandidate(candidate: Record<string, unknown>, safe: boolean, where: string, pointer: string): void {
  const id = candidate.id;
  if (typeof id !== "string" || !id.startsWith(ID_FORM)) {
    refuse(where, at(pointer, "id"), "a permission candidate names one of the package's permissions, written ${app_permission:<key>}");
  }
  if (!safe) {
    refuse(
      where,
      at(pointer, "fallback"),
      "a permission candidate needs a fallback: nobody holds a freshly installed app's permission until an administrator gives it to a role, so the step would reach nobody. Give it a group or user parameter, as permissionCandidate(<key>, [{ kind: \"group\", id: \"${param:<key>}\" }]) does",
    );
  }
}

// The actor tests of an entity's rules and stage movers, each with its pointer, as AgentFlow reads them: a rule's
// only from a write leaf of op actor.
function actorTestsOf(body: unknown): [string, Record<string, unknown>][] {
  if (!isObject(body)) return [];
  const out: [string, Record<string, unknown>][] = [];
  if (Array.isArray(body.rules)) {
    body.rules.forEach((rule: unknown, r: number) => {
      const leaves = isObject(rule) && isObject(rule.condition) && Array.isArray(rule.condition.leaves) ? rule.condition.leaves : [];
      leaves.forEach((leaf: unknown, l: number) => {
        const test = isObject(leaf) && leaf.kind === "write" && isObject(leaf.write) && leaf.write.op === "actor" ? leaf.write.test : undefined;
        if (isObject(test)) out.push([`/rules/${r}/condition/leaves/${l}/write/test`, test]);
      });
    });
  }
  const transitions = isObject(body.stage_model) && Array.isArray(body.stage_model.transitions) ? body.stage_model.transitions : [];
  transitions.forEach((transition: unknown, t: number) => {
    const movers = isObject(transition) && Array.isArray(transition.movers) ? transition.movers : [];
    movers.forEach((mover: unknown, m: number) => {
      if (isObject(mover)) out.push([`/stage_model/transitions/${t}/movers/${m}`, mover]);
    });
  });
  return out;
}

// An entity's holds_permission tests, judged as verification judges them: each names a permission the package
// declares and does not retire, since no new test may name a retired one. Returns the tests, whose permission_id is
// then a permission by id in its place.
function permissionTestsOf(body: unknown, where: string, permissions: ReadonlyMap<string, unknown>): Set<object> {
  const tests = new Set<object>();
  for (const [pointer, test] of actorTestsOf(body)) {
    if (test.kind !== "holds_permission" || typeof test.permission_id !== "string" || !test.permission_id.startsWith(ID_FORM)) continue;
    const logical = test.permission_id.slice("@obj:".length);
    const here = at(pointer, "permission_id");
    if (!permissions.has(logical)) refuse(where, here, `${logical} is not a permission of the package: declare it in config/app_permissions/`);
    const declared = permissions.get(logical);
    if (isObject(declared) && declared.deprecated === true) {
      refuse(where, here, `${logical} is deprecated, so no rule or move may test it: drop the test, or keep the permission`);
    }
    tests.add(test);
  }
  return tests;
}

// A view's audience or a field's recommendedReaders, judged as verification judges them: each names a permission the
// package declares and does not retire. Returns the list, whose entries are then permissions by id in their place.
function listedPermissionsOf(key: string, body: unknown, where: string, permissions: ReadonlyMap<string, unknown>): unknown {
  const listing = LISTING_MEMBERS[kindOf(key)];
  if (!listing || !isObject(body) || !Array.isArray(body[listing[0]])) return undefined;
  const [member, what] = listing;
  const list: unknown[] = body[member] as unknown[];
  list.forEach((entry: unknown, i: number) => {
    if (typeof entry !== "string" || !entry.startsWith(ID_FORM)) return;
    const logical = entry.slice("@obj:".length);
    const here = at(at("", member), i);
    if (!permissions.has(logical)) refuse(where, here, `${logical} is not a permission of the package: declare it in config/app_permissions/`);
    const declared = permissions.get(logical);
    if (isObject(declared) && declared.deprecated === true) {
      refuse(where, here, `${logical} is deprecated, so ${what} may not name it: drop it from the list, or keep the permission`);
    }
  });
  return list;
}

// Where a body names a permission: by id only as a Human step's permission candidate, an entity's holds_permission
// test, a view's audience and a field's recommendedReaders (the manifest's suggestedRoles and start grants are the
// builder's own), and by key only inside a visibility rule.
function checkPositions(
  value: unknown,
  where: string,
  pointer: string,
  inRule: boolean,
  candidates: Map<object, boolean>,
  tests: ReadonlySet<object>,
  listed?: unknown,
): void {
  if (typeof value === "string") {
    if (value.startsWith(ID_FORM)) {
      refuse(where, pointer, `${clip(value)} names a permission by id, which only a Human step's permission candidate, an entity's holds_permission test, a view's audience, a field's recommendedReaders, a suggested role and a start grant take; inside a visibility rule name it by key, written \${app_permission.key:<key>}`);
    }
    if (value.startsWith(KEY_FORM) && !inRule) {
      refuse(where, pointer, `${clip(value)} names a permission by key, which only a visibility rule (visible_when, visibleWhen) takes`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => checkPositions(item, where, at(pointer, i), inRule, candidates, tests));
    return;
  }
  if (!isObject(value)) return;
  const candidate = candidates.has(value);
  if (candidate) checkCandidate(value, candidates.get(value)!, where, pointer);
  for (const [name, item] of Object.entries(value)) {
    if (candidate && name === "id") continue;
    if (tests.has(value) && name === "permission_id") continue;
    if (listed !== undefined && item === listed) continue;
    checkPositions(item, where, at(pointer, name), inRule || VISIBILITY_RULES.includes(name), candidates, tests);
  }
}

// A platform permission's slug: two or more dot-separated words of lower-case letters, digits and _.
const isSlug = (text: string): boolean => text.split(".").length >= 2 && text.split(".").every((word) => /^[a-z][a-z0-9_]*$/.test(word));

const readsViewer = (path: string): boolean => path === "viewer" || path.startsWith("viewer.") || path.startsWith("viewer[");

function checkNeedle(needle: unknown, where: string, pointer: string): void {
  if (typeof needle !== "string") refuse(where, pointer, `the viewer's permissions are searched only for a literal: a platform permission or one of the package's, as ${ONE_FORM}`);
  if (needle.startsWith(KEY_FORM)) return;
  if (needle.startsWith("@")) refuse(where, pointer, `${clip(needle)} is not one of the package's permissions by key: ${ONE_FORM}`);
  if (needle.includes("__")) refuse(where, pointer, `${clip(needle)} could name another app's installed permission: name the package's own as ${ONE_FORM}`);
  if (!isSlug(needle)) refuse(where, pointer, `${clip(needle)} is not a permission`);
}

interface Reads {
  paths: string[];
  unclassifiable: boolean;
}

const ITERATION_OPS = ["map", "filter", "some", "all", "none", "reduce"];

function literalPath(value: unknown, elementScope: boolean, out: Reads): void {
  if (typeof value === "string" && value === "" && elementScope) return;
  if (typeof value === "string" && value !== "") out.paths.push(value);
  else if (typeof value === "number") out.paths.push(String(value));
  else out.unclassifiable = true;
}

function readPathArg(args: unknown, varForm: boolean, elementScope: boolean, out: Reads): void {
  if (!Array.isArray(args)) return literalPath(args, elementScope, out);
  if (args.length === 0) {
    out.unclassifiable = true;
    return;
  }
  literalPath(args[0], elementScope, out);
  if (varForm) {
    if (args.length > 2 || (args.length === 2 && (Array.isArray(args[1]) || isObject(args[1])))) out.unclassifiable = true;
  } else if (args.slice(1).some((item) => typeof item !== "string" && typeof item !== "number")) {
    out.unclassifiable = true;
  }
}

function readPathList(args: unknown, out: Reads): void {
  if (Array.isArray(args)) for (const item of args) literalPath(item, false, out);
  else literalPath(args, false, out);
}

// Every path a JSONLogic rule reads, as AgentFlow's upload works it out: through var, val, exists, missing and
// missing_some. A read whose path is worked out only when the rule runs makes the whole rule unclassifiable.
function collectReads(node: unknown, elementScope: boolean, out: Reads): void {
  if (Array.isArray(node)) {
    for (const item of node) collectReads(item, elementScope, out);
    return;
  }
  if (!isObject(node)) return;
  for (const [op, args] of Object.entries(node)) {
    if (op === "var" || op === "val") readPathArg(args, op === "var", elementScope, out);
    else if (op === "exists") readPathArg(args, false, elementScope, out);
    else if (op === "missing") readPathList(args, out);
    else if (op === "missing_some") {
      if (Array.isArray(args) && args.length === 2) readPathList(args[1], out);
      else out.unclassifiable = true;
    }
    if (Array.isArray(args) && ITERATION_OPS.includes(op)) args.forEach((item, i) => collectReads(item, elementScope || i === 1, out));
    else collectReads(args, elementScope, out);
  }
}

const isViewerPermissions = (value: unknown): boolean =>
  isObject(value) && Object.keys(value).length === 1 && value.var === VIEWER_PERMISSIONS;

// The rule with each permission check taken out, each needle judged on the way.
function withoutChecks(rule: unknown, where: string, pointer: string): unknown {
  if (Array.isArray(rule)) return rule.map((item, i) => withoutChecks(item, where, at(pointer, i)));
  if (!isObject(rule)) return rule;
  const args = rule.in;
  if (Object.keys(rule).length === 1 && Array.isArray(args) && args.length === 2 && isViewerPermissions(args[1])) {
    checkNeedle(args[0], where, at(at(pointer, "in"), 0));
    return true;
  }
  return Object.fromEntries(Object.entries(rule).map(([name, item]) => [name, withoutChecks(item, where, at(pointer, name))]));
}

const QUOTED = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;

function checkRule(rule: unknown, where: string, pointer: string): void {
  if (isObject(rule) && Object.keys(rule).length === 1 && typeof rule.expr === "string") {
    const code = rule.expr.replace(QUOTED, "''");
    if (/\bdebug\s*\(/.test(code)) refuse(where, pointer, "an expression rule may not call debug(), since what it reads of the viewer cannot then be checked");
    if (/(?<![.\w])viewer\b/.test(code)) {
      refuse(where, pointer, `an expression rule may not read the viewer, whose literals the installer never rewrites: write the check as JSONLogic, ${ONE_FORM}`);
    }
    return;
  }
  const reads: Reads = { paths: [], unclassifiable: false };
  collectReads(withoutChecks(rule, where, pointer), false, reads);
  if (reads.unclassifiable) {
    refuse(where, pointer, "the rule reads a path worked out only when it runs, or the whole of its data, so what it reads of the viewer cannot be checked: read each value by a literal path");
  }
  if (reads.paths.some(readsViewer)) refuse(where, pointer, `a rule reads the viewer only as the list side of in, the one form a package may use: ${ONE_FORM}`);
}

function eachRule(value: unknown, where: string, pointer: string): void {
  if (Array.isArray(value)) {
    value.forEach((item, i) => eachRule(item, where, at(pointer, i)));
    return;
  }
  if (!isObject(value)) return;
  for (const [name, item] of Object.entries(value)) {
    if (VISIBILITY_RULES.includes(name)) {
      if (item !== null && item !== undefined) checkRule(item, where, at(pointer, name));
    } else {
      eachRule(item, where, at(pointer, name));
    }
  }
}

// Every body the build wrote, judged as AgentFlow's verification and its upload judge a package's permissions: where
// a body names one, and how a visibility rule reads the viewer's.
export function checkPermissionReferences(objects: readonly ObjectEntry[]): void {
  const permissions = new Map(objects.filter(([key]) => kindOf(key) === "app_permission"));
  for (const [key, body] of objects) {
    const where = objectPath(key);
    const candidates = new Map<object, boolean>();
    if (kindOf(key) === "workflow" && isObject(body)) candidatesOf(body.nodes, "/nodes", candidates, where);
    const tests = kindOf(key) === "entity" ? permissionTestsOf(body, where, permissions) : new Set<object>();
    const listed = listedPermissionsOf(key, body, where, permissions);
    checkPositions(body, where, "", false, candidates, tests, listed);
    eachRule(body, where, "");
  }
}

// Whether an entity's rule or stage mover tests holds_permission or is_app_run, which needs APP_ACTOR_TESTS_PLATFORM.
export const holdsAppActorTest = (objects: readonly ObjectEntry[]): boolean =>
  objects.some(([key, body]) => kindOf(key) === "entity" && actorTestsOf(body).some(([, test]) => APP_ACTOR_TESTS.includes(test.kind as string)));

// Whether a view of the package names an audience, which needs VIEW_AUDIENCE_PLATFORM.
export const holdsViewAudience = (objects: readonly ObjectEntry[]): boolean =>
  objects.some(([key, body]) => kindOf(key) === "entity_view" && isObject(body) && "audience" in body);

// Whether a field of the package names recommendedReaders, which needs RECOMMENDED_READERS_PLATFORM.
export const holdsRecommendedReaders = (objects: readonly ObjectEntry[]): boolean =>
  objects.some(([key, body]) => kindOf(key) === "entity_field" && isObject(body) && "recommendedReaders" in body);

// Whether an entity grant goes to one of the package's permissions, which needs PERMISSION_GRANTS_PLATFORM.
export const holdsPermissionGrant = (grants: readonly { to: string; entity?: string }[]): boolean =>
  grants.some((grant) => grant.entity !== undefined && grant.to.startsWith(ID_FORM));

// Whether the package declares a permission or suggests a role, either of which needs APP_PERMISSIONS_PLATFORM.
export const holdsAppPermissions = (objects: readonly ObjectEntry[], suggestedRoles: unknown): boolean =>
  objects.some(([key]) => kindOf(key) === "app_permission") || (Array.isArray(suggestedRoles) && suggestedRoles.length > 0);
