import path from "node:path";
import { at, clip, isObject, kindOf, objectPath, onlyMembers, readJson, refuse, translate } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";
// The first platform month whose builds know the app_permission kind and the manifest's suggestedRoles. An older
// build refuses either as PACKAGE_MANIFEST_INVALID, which names neither; the month makes it a clear PLATFORM_TOO_OLD.
export const APP_PERMISSIONS_PLATFORM = "2028.02";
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
export const appPermission = (key) => `\${app_permission:${key}}`;
// A visibility rule that holds when the viewer's roles carry the package's permission: the one form in which a rule
// may read the viewer's permissions. Combine several with and or or.
export const holdsPermission = (key) => ({ in: [`\${app_permission.key:${key}}`, { var: VIEWER_PERMISSIONS }] });
// A Human step's candidate: everyone whose roles carry the package's permission. Nobody holds a freshly installed
// app's permission until an administrator gives it to a role, so the step is offered to `fallback` meanwhile, and
// whenever no active person holds it.
export function permissionCandidate(key, fallback) {
    if (!Array.isArray(fallback) || fallback.length === 0) {
        refuse(`permissionCandidate(${JSON.stringify(key)})`, "/fallback", "needs at least one candidate to fall back to, such as { kind: \"group\", id: \"${param:<key>}\" }");
    }
    return { kind: "permission", id: appPermission(key), fallback };
}
// A map from language tag to text of 1 to `max` characters with no space at either end, as the package schema reads
// a permission's or a suggested role's words.
function localized(value, where, pointer, max) {
    if (!isObject(value))
        refuse(where, pointer, "must be a map from language tag to text, such as { \"en\": \"…\" }");
    const tags = Object.keys(value);
    if (tags.length === 0)
        refuse(where, pointer, "names at least one language");
    for (const tag of tags) {
        if (!LANGUAGE_TAG.test(tag))
            refuse(where, at(pointer, tag), "not a language tag");
        const text = value[tag];
        if (typeof text !== "string" || text.trim() === "" || text.trim() !== text || [...text].length > max) {
            refuse(where, at(pointer, tag), `must be text of 1 to ${max} characters, with no space at either end`);
        }
    }
    return value;
}
// `config/app_permissions/<key>.json`: a permission the package declares, which an administrator gives to roles.
export function appPermissionObject(configDir, key) {
    const where = `app_permissions/${key}.json`;
    if (!LOCAL_KEY.test(key))
        refuse(where, "", `${key} is not a permission key: ${KEY_RULE}`);
    const file = readJson(path.join(configDir, where));
    if (!isObject(file))
        refuse(where, "", "must be an object");
    onlyMembers(file, CONFIG_MEMBERS.app_permission, where, "");
    if (file.key !== key)
        refuse(where, "/key", `is ${String(file.key)}, not ${key}`);
    for (const member of ["label", "description"])
        if (!(member in file))
            refuse(where, `/${member}`, "missing");
    const body = {
        label: localized(file.label, where, "/label", 80),
        description: localized(file.description, where, "/description", 500),
    };
    if ("deprecated" in file) {
        if (typeof file.deprecated !== "boolean")
            refuse(where, "/deprecated", "must be true or false");
        body.deprecated = file.deprecated;
    }
    return [`app_permission:${key}`, body];
}
// The manifest's suggestedRoles: bundles of the package's own permissions an administrator may create as a role, or
// add to one, after the install. `permissions` holds the logical keys of the permissions the package declares.
export function suggestedRolesOf(value, permissions) {
    const base = "/suggestedRoles";
    if (!Array.isArray(value))
        refuse(MANIFEST, base, "must be a list of roles");
    if (value.length > MAX_ROLES)
        refuse(MANIFEST, base, `a package suggests at most ${MAX_ROLES} roles`);
    const keys = new Set();
    return value.map((role, i) => {
        const here = at(base, i);
        if (!isObject(role))
            refuse(MANIFEST, here, "must be an object");
        onlyMembers(role, CONFIG_MEMBERS.suggested_role, MANIFEST, here);
        for (const member of CONFIG_MEMBERS.suggested_role)
            if (!(member in role))
                refuse(MANIFEST, at(here, member), "missing");
        if (typeof role.key !== "string" || !LOCAL_KEY.test(role.key))
            refuse(MANIFEST, at(here, "key"), `must be ${KEY_RULE}`);
        if (keys.has(role.key))
            refuse(MANIFEST, at(here, "key"), `another suggested role has the key ${role.key}`);
        keys.add(role.key);
        const label = localized(role.label, MANIFEST, at(here, "label"), 80);
        const listAt = at(here, "permissions");
        if (!Array.isArray(role.permissions) || role.permissions.length === 0) {
            refuse(MANIFEST, listAt, "must list at least one of the package's permissions, each ${app_permission:<key>}");
        }
        if (role.permissions.length > MAX_ROLE_PERMISSIONS)
            refuse(MANIFEST, listAt, `a suggested role carries at most ${MAX_ROLE_PERMISSIONS} permissions`);
        const named = role.permissions.map((item, j) => {
            const out = translate(item, MANIFEST, at(listAt, j));
            if (typeof out !== "string" || !out.startsWith(ID_FORM))
                refuse(MANIFEST, at(listAt, j), "must be one of the package's permissions, written ${app_permission:<key>}");
            const logical = out.slice("@obj:".length);
            if (!permissions.has(logical))
                refuse(MANIFEST, at(listAt, j), `${logical} is not a permission of the package: declare it in config/app_permissions/`);
            return out;
        });
        named.forEach((item, j) => {
            if (named.indexOf(item) !== j)
                refuse(MANIFEST, at(listAt, j), `${item.slice("@obj:".length)} is listed twice`);
        });
        return { key: role.key, label, permissions: named };
    });
}
// Whether a Human step's candidates reach someone on a fresh install, where nobody holds a permission yet, as
// publish judges it: a person or a group, or a rule with a fallback. A unit pool is taken as reaching someone, since
// one anchored on a literal unit does and publish judges the rest.
const reachesSomeone = (candidates) => candidates.some((c) => isObject(c) && (c.kind === "user" || c.kind === "group" || c.kind === "unit" || (Array.isArray(c.fallback) && c.fallback.length > 0)));
// The permission candidates of a workflow's Human steps, at any depth of For Each bodies, which alone take a
// permission by id in a body, each with whether its step reaches someone without it; and a Signature step's signer
// that asks one, which nothing takes.
function candidatesOf(nodes, pointer, out, where) {
    if (!Array.isArray(nodes))
        return;
    nodes.forEach((node, i) => {
        if (!isObject(node) || !isObject(node.parameters))
            return;
        const here = at(at(pointer, i), "parameters");
        const params = node.parameters;
        if (node.node_type === "human" && isObject(params.assignment) && Array.isArray(params.assignment.candidates)) {
            const candidates = params.assignment.candidates;
            const safe = reachesSomeone(candidates);
            for (const candidate of candidates)
                if (isObject(candidate) && candidate.kind === "permission")
                    out.set(candidate, safe);
        }
        if (node.node_type === "signature" && Array.isArray(params.signers)) {
            params.signers.forEach((signer, s) => {
                const candidates = isObject(signer) && isObject(signer.recipient) && isObject(signer.recipient.assignment) ? signer.recipient.assignment.candidates : undefined;
                if (!Array.isArray(candidates))
                    return;
                candidates.forEach((candidate, j) => {
                    if (isObject(candidate) && candidate.kind === "permission") {
                        refuse(where, at(at(at(at(at(at(here, "signers"), s), "recipient"), "assignment"), "candidates"), j), "a signer is one person, so a Signature step cannot ask a permission's holders");
                    }
                });
            });
        }
        if (node.node_type === "for_each" && isObject(params.body))
            candidatesOf(params.body.nodes, at(at(here, "body"), "nodes"), out, where);
    });
}
function checkCandidate(candidate, safe, where, pointer) {
    const id = candidate.id;
    if (typeof id !== "string" || !id.startsWith(ID_FORM)) {
        refuse(where, at(pointer, "id"), "a permission candidate names one of the package's permissions, written ${app_permission:<key>}");
    }
    if (!safe) {
        refuse(where, at(pointer, "fallback"), "a permission candidate needs a fallback: nobody holds a freshly installed app's permission until an administrator gives it to a role, so the step would reach nobody. Give it a group or user parameter, as permissionCandidate(<key>, [{ kind: \"group\", id: \"${param:<key>}\" }]) does");
    }
}
// Where a body names a permission: by id only as a Human step's permission candidate (the manifest's suggestedRoles
// and start grants are the builder's own), and by key only inside a visibility rule.
function checkPositions(value, where, pointer, inRule, candidates) {
    if (typeof value === "string") {
        if (value.startsWith(ID_FORM)) {
            refuse(where, pointer, `${clip(value)} names a permission by id, which only a Human step's permission candidate, a suggested role and a start grant take; inside a visibility rule name it by key, written \${app_permission.key:<key>}`);
        }
        if (value.startsWith(KEY_FORM) && !inRule) {
            refuse(where, pointer, `${clip(value)} names a permission by key, which only a visibility rule (visible_when, visibleWhen) takes`);
        }
        return;
    }
    if (Array.isArray(value)) {
        value.forEach((item, i) => checkPositions(item, where, at(pointer, i), inRule, candidates));
        return;
    }
    if (!isObject(value))
        return;
    const candidate = candidates.has(value);
    if (candidate)
        checkCandidate(value, candidates.get(value), where, pointer);
    for (const [name, item] of Object.entries(value)) {
        if (candidate && name === "id")
            continue;
        checkPositions(item, where, at(pointer, name), inRule || VISIBILITY_RULES.includes(name), candidates);
    }
}
// A platform permission's slug: two or more dot-separated words of lower-case letters, digits and _.
const isSlug = (text) => text.split(".").length >= 2 && text.split(".").every((word) => /^[a-z][a-z0-9_]*$/.test(word));
const readsViewer = (path) => path === "viewer" || path.startsWith("viewer.") || path.startsWith("viewer[");
function checkNeedle(needle, where, pointer) {
    if (typeof needle !== "string")
        refuse(where, pointer, `the viewer's permissions are searched only for a literal: a platform permission or one of the package's, as ${ONE_FORM}`);
    if (needle.startsWith(KEY_FORM))
        return;
    if (needle.startsWith("@"))
        refuse(where, pointer, `${clip(needle)} is not one of the package's permissions by key: ${ONE_FORM}`);
    if (needle.includes("__"))
        refuse(where, pointer, `${clip(needle)} could name another app's installed permission: name the package's own as ${ONE_FORM}`);
    if (!isSlug(needle))
        refuse(where, pointer, `${clip(needle)} is not a permission`);
}
const ITERATION_OPS = ["map", "filter", "some", "all", "none", "reduce"];
function literalPath(value, elementScope, out) {
    if (typeof value === "string" && value === "" && elementScope)
        return;
    if (typeof value === "string" && value !== "")
        out.paths.push(value);
    else if (typeof value === "number")
        out.paths.push(String(value));
    else
        out.unclassifiable = true;
}
function readPathArg(args, varForm, elementScope, out) {
    if (!Array.isArray(args))
        return literalPath(args, elementScope, out);
    if (args.length === 0) {
        out.unclassifiable = true;
        return;
    }
    literalPath(args[0], elementScope, out);
    if (varForm) {
        if (args.length > 2 || (args.length === 2 && (Array.isArray(args[1]) || isObject(args[1]))))
            out.unclassifiable = true;
    }
    else if (args.slice(1).some((item) => typeof item !== "string" && typeof item !== "number")) {
        out.unclassifiable = true;
    }
}
function readPathList(args, out) {
    if (Array.isArray(args))
        for (const item of args)
            literalPath(item, false, out);
    else
        literalPath(args, false, out);
}
// Every path a JSONLogic rule reads, as AgentFlow's upload works it out: through var, val, exists, missing and
// missing_some. A read whose path is worked out only when the rule runs makes the whole rule unclassifiable.
function collectReads(node, elementScope, out) {
    if (Array.isArray(node)) {
        for (const item of node)
            collectReads(item, elementScope, out);
        return;
    }
    if (!isObject(node))
        return;
    for (const [op, args] of Object.entries(node)) {
        if (op === "var" || op === "val")
            readPathArg(args, op === "var", elementScope, out);
        else if (op === "exists")
            readPathArg(args, false, elementScope, out);
        else if (op === "missing")
            readPathList(args, out);
        else if (op === "missing_some") {
            if (Array.isArray(args) && args.length === 2)
                readPathList(args[1], out);
            else
                out.unclassifiable = true;
        }
        if (Array.isArray(args) && ITERATION_OPS.includes(op))
            args.forEach((item, i) => collectReads(item, elementScope || i === 1, out));
        else
            collectReads(args, elementScope, out);
    }
}
const isViewerPermissions = (value) => isObject(value) && Object.keys(value).length === 1 && value.var === VIEWER_PERMISSIONS;
// The rule with each permission check taken out, each needle judged on the way.
function withoutChecks(rule, where, pointer) {
    if (Array.isArray(rule))
        return rule.map((item, i) => withoutChecks(item, where, at(pointer, i)));
    if (!isObject(rule))
        return rule;
    const args = rule.in;
    if (Object.keys(rule).length === 1 && Array.isArray(args) && args.length === 2 && isViewerPermissions(args[1])) {
        checkNeedle(args[0], where, at(at(pointer, "in"), 0));
        return true;
    }
    return Object.fromEntries(Object.entries(rule).map(([name, item]) => [name, withoutChecks(item, where, at(pointer, name))]));
}
const QUOTED = /'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"/g;
function checkRule(rule, where, pointer) {
    if (isObject(rule) && Object.keys(rule).length === 1 && typeof rule.expr === "string") {
        const code = rule.expr.replace(QUOTED, "''");
        if (/\bdebug\s*\(/.test(code))
            refuse(where, pointer, "an expression rule may not call debug(), since what it reads of the viewer cannot then be checked");
        if (/(?<![.\w])viewer\b/.test(code)) {
            refuse(where, pointer, `an expression rule may not read the viewer, whose literals the installer never rewrites: write the check as JSONLogic, ${ONE_FORM}`);
        }
        return;
    }
    const reads = { paths: [], unclassifiable: false };
    collectReads(withoutChecks(rule, where, pointer), false, reads);
    if (reads.unclassifiable) {
        refuse(where, pointer, "the rule reads a path worked out only when it runs, or the whole of its data, so what it reads of the viewer cannot be checked: read each value by a literal path");
    }
    if (reads.paths.some(readsViewer))
        refuse(where, pointer, `a rule reads the viewer only as the list side of in, the one form a package may use: ${ONE_FORM}`);
}
function eachRule(value, where, pointer) {
    if (Array.isArray(value)) {
        value.forEach((item, i) => eachRule(item, where, at(pointer, i)));
        return;
    }
    if (!isObject(value))
        return;
    for (const [name, item] of Object.entries(value)) {
        if (VISIBILITY_RULES.includes(name)) {
            if (item !== null && item !== undefined)
                checkRule(item, where, at(pointer, name));
        }
        else {
            eachRule(item, where, at(pointer, name));
        }
    }
}
// Every body the build wrote, judged as AgentFlow's verification and its upload judge a package's permissions: where
// a body names one, and how a visibility rule reads the viewer's.
export function checkPermissionReferences(objects) {
    for (const [key, body] of objects) {
        const where = objectPath(key);
        const candidates = new Map();
        if (kindOf(key) === "workflow" && isObject(body))
            candidatesOf(body.nodes, "/nodes", candidates, where);
        checkPositions(body, where, "", false, candidates);
        eachRule(body, where, "");
    }
}
// Whether the package declares a permission or suggests a role, either of which needs APP_PERMISSIONS_PLATFORM.
export const holdsAppPermissions = (objects, suggestedRoles) => objects.some(([key]) => kindOf(key) === "app_permission") || (Array.isArray(suggestedRoles) && suggestedRoles.length > 0);
//# sourceMappingURL=app-permissions.js.map