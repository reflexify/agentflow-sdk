import fs from "node:fs";
import path from "node:path";

export interface Manifest {
  parameters: { key: string }[];
  requires: { entities: { key: string }[]; packages?: { id: string }[] };
  [k: string]: unknown;
}

export type ObjectEntry = [key: string, body: unknown];

export type Special = Record<string, (value: unknown, where: string, pointer: string) => unknown>;

export const REQUIRED_ENTITIES: Record<string, "user" | "group" | "org_unit"> = {
  "ffffffff-0000-0000-0000-000000000001": "user",
  "ffffffff-0000-0000-0000-000000000002": "group",
  "ffffffff-0000-0000-0000-000000000003": "org_unit",
};

const REFERENCE = /^\$\{(entity|workflow|agent|skill|param|dashboard|document_template|memory_type|memory_relationship|app_permission):([a-z][a-z0-9_-]*)\}$/;
// A permission named by its key, which only a visibility rule takes: the installer writes the installed key there,
// which is what the viewer's permission list carries.
const PERMISSION_KEY_REFERENCE = /^\$\{app_permission\.key:([a-z][a-z0-9_-]*)\}$/;
// A package id as the platform reads it: a prefix of 2 to 16 lower-case letters and digits, a slash, and a name of
// up to 40 lower-case letters, digits and single hyphens that starts with a letter and does not end with a hyphen.
export const DEP_REFERENCE = /^\$\{dep:([a-z][a-z0-9]{1,15}\/(?=[a-z0-9-]{1,40}#)[a-z][a-z0-9]*(?:-[a-z0-9]+)*)#entity:([a-z][a-z0-9_]*)\}$/;
// A relationship of the package. The member that takes one says whether the package carries its id or its key.
const RELATIONSHIP_REFERENCE = /^\$\{relationship:([a-z][a-z0-9_]*)\}$/;
const DEP_RELATIONSHIP = /^\$\{dep:[^#}]*#(?:relationship:|entity_(?:view|metric):relationship\.)[^}]*\}$/;
// A view or a metric of an entity, or of a relationship's links.
const SCOPED_REFERENCE = /^\$\{(entity_view|entity_metric):((?:relationship\.)?[a-z][a-z0-9_]*\/[a-z][a-z0-9_]*)\}$/;

export function refuse(where: string, pointer: string, message: string): never {
  throw new Error(`${where}#${pointer}: ${message}`);
}

export const clip = (text: string): string => (text.length > 80 ? `${text.slice(0, 80)}...` : text);

export const at = (pointer: string, key: string | number): string =>
  `${pointer}/${String(key).replaceAll("~", "~0").replaceAll("/", "~1")}`;

// Refuses a condition that reads one item of a list where it cannot, at any depth of `value`. JSONLogic splits a path on
// dots alone, so a bracket reads null: AgentFlow takes the condition, and the run the wrong branch. With a dot it reads
// an item of a step's output, and AgentFlow refuses one of a record's own list. `ofRecord`: the paths are the record's fields.
export function checkVarPaths(value: unknown, where: string, pointer: string, ofRecord = false): void {
  if (Array.isArray(value)) value.forEach((item, i) => checkVarPaths(item, where, at(pointer, i), ofRecord));
  else if (isObject(value)) {
    for (const [key, arg] of Object.entries(value)) {
      const path = key === "var" ? (Array.isArray(arg) ? arg[0] : arg) : undefined;
      if (typeof path === "string") {
        const record = ofRecord || path.startsWith("subject.record.");
        const bracket = /\[-?\d+\]/.test(path);
        if (record && (bracket || /\.\d+(\.|$)/.test(path))) {
          refuse(
            where,
            at(pointer, key),
            `a condition cannot read ${path}, one item of a list the record holds: with a bracket it always reads as null, and with a dot AgentFlow refuses it. ` +
              (ofRecord ? "Test a field of the record" : "Put the value in a variable with setvar, as a tpl(...) with a bracket, and test the variable"),
          );
        }
        if (bracket) {
          const dotted = path.replace(/\[(\d+)\]/g, ".$1");
          const instead = dotted.includes("[") ? "Put the value in a variable with setvar and test the variable" : `Write ${dotted}, with a dot`;
          refuse(where, at(pointer, key), `a condition cannot read ${path}: with a bracket it always reads as null, and nothing fails. ${instead}`);
        }
      }
      checkVarPaths(arg, where, at(pointer, key), ofRecord);
    }
  }
}

export const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

export function readJson(file: string): any {
  const text = fs.readFileSync(file, "utf8");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`${file}: ${(error as Error).message}`);
  }
}

// A text file the build embeds in an object: a Code step's source and a skill. The object carries LF, so a checkout
// that turned the file's line endings into CRLF builds the same object, and seals to the same digest.
export function readEmbeddedText(file: string): string {
  return fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}

export function onlyMembers(value: object, allowed: readonly string[], where: string, pointer: string): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) refuse(where, at(pointer, key), "a member the builder has no rule for");
  }
}

// As onlyMembers, for a value whose few members are worth naming in the refusal.
export function members(value: Record<string, unknown>, allowed: string[], where: string, pointer: string): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) refuse(where, at(pointer, key), `is not a member here; it takes ${allowed.join(", ")}`);
  }
}

function sentinel(kind: string, key: string, where: string, pointer: string): string {
  if (kind !== "skill" && key.includes("-")) refuse(where, pointer, `${kind} key ${key} holds a hyphen`);
  if (kind === "param") return `@param:${key}`;
  if (kind === "skill") return `@obj:skill:${key.replaceAll("-", "_")}`;
  return `@obj:${kind}:${key}`;
}

// A string that is a whole `${kind:key}` reference becomes its sentinel. `special` maps a member name to a
// function that translates that member's value instead, wherever the member occurs.
export function translate(value: unknown, where: string, pointer: string, special: Special = {}): unknown {
  if (typeof value === "string") {
    const reference = REFERENCE.exec(value) ?? SCOPED_REFERENCE.exec(value);
    if (reference) return sentinel(reference[1]!, reference[2]!, where, pointer);
    const byKey = PERMISSION_KEY_REFERENCE.exec(value);
    if (byKey) return `@obj.key:${sentinel("app_permission", byKey[1]!, where, pointer).slice("@obj:".length)}`;
    const dependency = DEP_REFERENCE.exec(value);
    if (dependency) return `@dep:${dependency[1]}#entity:${dependency[2]}`;
    if (RELATIONSHIP_REFERENCE.test(value)) {
      refuse(where, pointer, "a relationship is named only as the entity of a tile, of a trigger and of a Start step's subject, in a relationship step, and in the relationships an agent or an Agent step lists");
    }
    if (DEP_RELATIONSHIP.test(value)) refuse(where, pointer, "a package reads the links of its own relationships; another app's cannot be read yet");
    const written = /\$\{[^}]*\}?/.exec(value)?.[0];
    if (written !== undefined) {
      const place = value.trim() === written ? "has space around it" : "stands inside a longer text";
      const rule = written === value ? "" : ` ${place}; a reference is the whole value, and a text in this place cannot hold \${`;
      refuse(where, pointer, `an authoring reference the builder does not know: ${clip(written)}${rule}`);
    }
    if (value.startsWith("@")) refuse(where, pointer, `a string starting with @ reads as a sentinel: ${clip(value)}`);
    return value;
  }
  if (Array.isArray(value)) return value.map((item, index) => translate(item, where, at(pointer, index), special));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key.includes("${")) refuse(where, at(pointer, key), "a member name holding a reference");
      out[key] = Object.hasOwn(special, key)
        ? special[key]!(item, where, at(pointer, key))
        : translate(item, where, at(pointer, key), special);
    }
    return out;
  }
  return value;
}

// The key form of a relationship reference, which the installer writes as the key the relationship installs as.
export function relationshipReference(value: unknown): string | undefined {
  const key = typeof value === "string" ? RELATIONSHIP_REFERENCE.exec(value)?.[1] : undefined;
  return key === undefined ? undefined : `@obj.key:relationship:${key}`;
}

export const LINKS_ID = "@obj:relationship:";

// The id form of a relationship reference, which names its links as an entity's id names its records.
export function linksReference(value: unknown): string | undefined {
  const key = typeof value === "string" ? RELATIONSHIP_REFERENCE.exec(value)?.[1] : undefined;
  return key === undefined ? undefined : `${LINKS_ID}${key}`;
}

// Refuses a view or a metric of a relationship's links where the manifest would let another package or the launcher
// reach it.
export function refuseLinksInManifest(value: unknown, where: string, pointer: string): void {
  if (typeof value === "string" && /^(?:\$\{)?entity_(?:view|metric):relationship\./.test(value)) {
    refuse(where, pointer, "a view or a metric of a relationship's links stays in the package: it cannot be exported, required or opened from the launcher");
  }
}

export function parameterOf(value: unknown, where: string, pointer: string): string {
  const out = translate(value, where, pointer);
  if (typeof out !== "string" || !out.startsWith("@param:")) refuse(where, pointer, "must be a ${param:key}");
  return out;
}

export function targetEntity(value: unknown, where: string, pointer: string): string {
  if (Object.hasOwn(REQUIRED_ENTITIES, value as string)) return `@req:entity:${REQUIRED_ENTITIES[value as string]}`;
  const out = translate(value, where, pointer) as string;
  if (!out.startsWith("@obj:entity:") && !/^@dep:[^#]+#entity:/.test(out)) refuse(where, pointer, `not an entity reference or a reserved entity id: ${clip(value as string)}`);
  return out;
}

export const kindOf = (key: string): string => key.slice(0, key.indexOf(":"));

export const objectPath = (key: string): string =>
  `objects/${kindOf(key)}/${key.slice(kindOf(key).length + 1).replace("/", "__")}.json`;

// Every sentinel must name an object of the package, a declared parameter or a required entity.
export function checkReferences(objects: ObjectEntry[], manifest: Manifest): void {
  const keys = new Set(objects.map(([key]) => key));
  const parameters = new Set(manifest.parameters.map((p) => p.key));
  const required = new Set(manifest.requires.entities.map((e) => `entity:${e.key}`));
  const packages = new Set((manifest.requires.packages ?? []).map((p) => p.id));
  const scan = (value: unknown, where: string, pointer: string): void => {
    if (typeof value === "string") {
      if (!value.startsWith("@")) return;
      const dependency = /^@dep(?:\.key)?:([^#]+)#entity:.+$/.exec(value);
      if (dependency) {
        if (!packages.has(dependency[1]!)) refuse(where, pointer, `${clip(value)} names ${dependency[1]}, which the manifest's requires.packages does not list`);
        return;
      }
      const m = /^@(obj|obj\.key|req|req\.key|param):(.+)$/.exec(value);
      const known = m && (m[1] === "param" ? parameters : m[1]!.startsWith("obj") ? keys : required).has(m[2]!);
      if (!known) refuse(where, pointer, `${clip(value)} names no object, parameter or required entity of the package`);
    } else if (Array.isArray(value)) value.forEach((item, i) => scan(item, where, at(pointer, i)));
    else if (value && typeof value === "object") for (const [k, item] of Object.entries(value)) scan(item, where, at(pointer, k));
  };
  scan(manifest, "manifest.json", "");
  for (const [key, body] of objects) scan(body, objectPath(key), "");
}

export function renderFiles(manifest: object, objects: ObjectEntry[]): Record<string, string> {
  const files: Record<string, string> = {};
  const write = (rel: string, value: unknown): void => {
    files[rel] = `${JSON.stringify(value, null, 2)}\n`;
  };
  write("manifest.json", manifest);
  for (const [key, body] of objects) write(objectPath(key), body);
  return files;
}

export function writeFiles(packageDir: string, files: Record<string, string>): number {
  fs.rmSync(path.join(packageDir, "manifest.json"), { force: true });
  fs.rmSync(path.join(packageDir, "objects"), { recursive: true, force: true });
  for (const [rel, text] of Object.entries(files)) {
    const target = path.join(packageDir, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
  }
  return Object.keys(files).length;
}
