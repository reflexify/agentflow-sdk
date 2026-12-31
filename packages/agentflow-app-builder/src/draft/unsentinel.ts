import { at, clip, REQUIRED_ENTITIES } from "../core.js";
import { CliError } from "../errors.js";

export type Inverse = Record<string, (value: unknown, where: string, pointer: string) => unknown>;

const OBJECT = /^@obj:(entity|workflow|agent|skill|dashboard|document_template|memory_type|memory_relationship|app_permission):([a-z][a-z0-9_]*)$/;
const PERMISSION_KEY = /^@obj\.key:app_permission:([a-z][a-z0-9_]*)$/;
const RELATIONSHIP_KEY = /^@obj\.key:relationship:([a-z][a-z0-9_]*)$/;
const LINKS = /^@obj:relationship:([a-z][a-z0-9_]*)$/;
const SCOPED_OBJECT = /^@obj:(entity_view|entity_metric):((?:relationship\.)?[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*)$/;
const DEP_ENTITY = /^@dep:([^#]+#entity:[a-z][a-z0-9_]*)$/;
const PARAMETER = /^@param:([a-z][a-z0-9_]*)$/;

export const shown = (value: unknown): string => clip(JSON.stringify(value) ?? "nothing");

export function unsupported(where: string, pointer: string, message: string): never {
  throw new CliError("DRAFT_UNSUPPORTED", `${where}#${pointer}: ${message}`, [where]);
}

export function invalid(where: string, message: string): never {
  throw new CliError("DRAFT_INVALID", `${where}: ${message}`, [where]);
}

// The inverse of `translate`: a sentinel the builder writes for a `${kind:key}` reference becomes that
// reference again. Any other sentinel, and any string the builder would read as one, is a form the
// builder cannot write in this place.
export function unsentinel(value: unknown, where: string, pointer: string, special: Inverse = {}): unknown {
  if (typeof value === "string") {
    const object = OBJECT.exec(value) ?? SCOPED_OBJECT.exec(value);
    if (object) return `\${${object[1]}:${object[2]}}`;
    const permissionKey = PERMISSION_KEY.exec(value);
    if (permissionKey) return `\${app_permission.key:${permissionKey[1]}}`;
    const dependency = DEP_ENTITY.exec(value);
    if (dependency) return `\${dep:${dependency[1]}}`;
    const parameter = PARAMETER.exec(value);
    if (parameter) return `\${param:${parameter[1]}}`;
    if (value.startsWith("@")) unsupported(where, pointer, `a sentinel the builder never writes here: ${clip(value)}`);
    if (value.includes("${")) unsupported(where, pointer, `a string the builder would read as a reference: ${clip(value)}`);
    return value;
  }
  if (Array.isArray(value)) return value.map((item, index) => unsentinel(item, where, at(pointer, index), special));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key.includes("${")) unsupported(where, at(pointer, key), "a member name the builder would read as a reference");
      out[key] = Object.hasOwn(special, key)
        ? special[key]!(item, where, at(pointer, key))
        : unsentinel(item, where, at(pointer, key), special);
    }
    return out;
  }
  return value;
}

const REQUIRED_IDS = new Map(Object.entries(REQUIRED_ENTITIES).map(([id, key]) => [`@req:entity:${key}`, id]));

// The inverse of a relationship step's `relationshipTypeKey`.
export function relationshipKey(value: unknown, where: string, pointer: string): unknown {
  const key = typeof value === "string" ? RELATIONSHIP_KEY.exec(value)?.[1] : undefined;
  return key ? `\${relationship:${key}}` : unsentinel(value, where, pointer);
}

// The inverse of the relationships an agent or an Agent step lists. Elsewhere the member names memory relationships.
export function relationshipKeys(value: unknown, where: string, pointer: string): unknown {
  return Array.isArray(value) ? value.map((item, i) => relationshipKey(item, where, at(pointer, i))) : unsentinel(value, where, pointer);
}

// The inverse of `targetEntity`.
export function entityTarget(value: unknown, where: string, pointer: string): string {
  if (typeof value === "string" && REQUIRED_IDS.has(value)) return REQUIRED_IDS.get(value)!;
  const out = unsentinel(value, where, pointer);
  if (typeof out !== "string" || !/^\$\{(?:entity|dep):/.test(out)) {
    unsupported(where, pointer, `not an entity of the package, a required entity or a required package's: ${shown(value)}`);
  }
  return out;
}

// The inverse of an entity id's place that also takes a relationship's links. `other` reads any other value.
export const linksOr = (other: Inverse[string]): Inverse[string] => (value, where, pointer) => {
  const key = typeof value === "string" ? LINKS.exec(value)?.[1] : undefined;
  return key ? `\${relationship:${key}}` : other(value, where, pointer);
};

// A whole `@param:key`, as `parameterOf` writes it, back as `${param:key}`.
export function parameter(value: unknown, where: string, pointer: string): string {
  const key = typeof value === "string" ? PARAMETER.exec(value)?.[1] : undefined;
  if (!key) unsupported(where, pointer, `must be a parameter: ${shown(value)}`);
  return `\${param:${key}}`;
}
