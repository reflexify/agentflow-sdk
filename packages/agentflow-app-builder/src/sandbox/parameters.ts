import fs from "node:fs";
import path from "node:path";
import { clip } from "../core.js";
import { CliError } from "../errors.js";
import { nearest } from "../suggest.js";
import { readDependencies, type Dependency } from "./dependencies.js";
import { connectionKinds, EMAIL_KINDS, LOOPBACK_MESSAGING, type SandboxSpec } from "./spec.js";

type Rec = Record<string, unknown>;
type Declared = { key: string; type: string; category?: string; multiple: boolean; required: boolean; hasDefault: boolean; options: string[] };

const REFERENCE_KINDS: Record<string, { kind: string; write: string }> = {
  group_ref: { kind: "group", write: "@group:<key>" },
  user_ref: { kind: "person", write: "@person:<handle>" },
  unit_ref: { kind: "unit", write: "@unit:<key>" },
  service_principal_ref: { kind: "principal", write: "@principal:<key>" },
  connection_ref: { kind: "connection", write: "@connection:<key>" },
  sla_policy_ref: { kind: "sla_policy", write: "@sla_policy:<key>" },
  escalation_policy_ref: { kind: "escalation_policy", write: "@escalation_policy:<key>" },
};
// References the sandbox cannot create: there is no `@kind:` form for them, and a sandbox holds none an id could name.
const ID_ONLY: Record<string, string> = { secret_ref: "a secret" };
// The connection categories a sandbox cannot make a connection for: it makes email connections (resend or loopback),
// messaging connections (a loopback with a channel, or chat) and ERP connections (sandbox_erp or odoo) only.
const NO_SANDBOX_CONNECTION = new Set(["crm", "database", "data_warehouse", "file_storage"]);
const ERP_KINDS: ReadonlySet<string> = new Set(["sandbox_erp", "odoo"]);
// Setup takes an email connection for a messaging parameter, since email is a channel of the message contract.
const MESSAGING_KINDS: ReadonlySet<string> = new Set([LOOPBACK_MESSAGING, "chat", ...EMAIL_KINDS]);
const CATEGORY_KINDS: Record<string, { kinds: ReadonlySet<string>; noun: string; write: string }> = {
  email: { kinds: EMAIL_KINDS, noun: "an email connection", write: "a resend connection or a loopback without a channel" },
  erp: { kinds: ERP_KINDS, noun: "an erp connection", write: "a sandbox_erp or odoo connection" },
  messaging: { kinds: MESSAGING_KINDS, noun: "a messaging connection", write: "a loopback, a chat connection or a resend connection" },
};
const SEE = `the release skill's reference/sandbox-json.md, "What a sandbox cannot hold"`;
const SEE_DEPENDENCIES = `the release skill's reference/sandbox-json.md, "Dependencies"`;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHOWN_KINDS: Record<string, string> = {
  group: "a group",
  person: "a person",
  unit: "a unit",
  principal: "a principal",
  connection: "a connection",
  sla_policy: "an SLA policy",
  escalation_policy: "an escalation policy",
};

const isObject = (value: unknown): value is Rec => typeof value === "object" && value !== null && !Array.isArray(value);
const show = (value: unknown): string => (typeof value === "string" ? `\`${clip(value)}\`` : clip(JSON.stringify(value) ?? String(value)));

function builtManifest(cwd: string): Rec | undefined {
  try {
    const manifest: unknown = JSON.parse(fs.readFileSync(path.join(cwd, "package", "manifest.json"), "utf8"));
    return isObject(manifest) ? manifest : undefined;
  } catch {
    return undefined;
  }
}

function declaredParameters(manifest: Rec | undefined): Declared[] | undefined {
  if (!manifest || !Array.isArray(manifest.parameters)) return undefined;
  return manifest.parameters.flatMap((parameter: unknown): Declared[] =>
    isObject(parameter) && typeof parameter.key === "string" && typeof parameter.type === "string"
      ? [{
          key: parameter.key,
          type: parameter.type,
          ...(typeof parameter.category === "string" ? { category: parameter.category } : {}),
          multiple: parameter.multiple === true,
          required: parameter.required === true,
          hasDefault: "default" in parameter,
          options: Array.isArray(parameter.options) ? parameter.options.filter((o): o is string => typeof o === "string") : [],
        }]
      : [],
  );
}

const PARAM_SLOT = /^@param:(.+)$/;

function slotsIn(value: unknown, found: Set<string>): void {
  if (typeof value === "string") {
    const key = PARAM_SLOT.exec(value)?.[1];
    if (key) found.add(key);
  } else if (Array.isArray(value)) {
    for (const item of value) slotsIn(item, found);
  } else if (isObject(value)) {
    for (const item of Object.values(value)) slotsIn(item, found);
  }
}

// Each parameter some object under package/objects names, with the first such object's key (`workflow:review`; a
// file's `__` is the `/` of a key like `entity_field:case/title`). A sandbox turns every optional feature on, and the
// builder writes none, so every object is enabled. Undefined when package/ holds no objects folder to read.
function usersOfParameters(cwd: string): Map<string, string> | undefined {
  const root = path.join(cwd, "package", "objects");
  const users = new Map<string, string>();
  try {
    for (const kind of fs.readdirSync(root).sort()) {
      if (!fs.statSync(path.join(root, kind)).isDirectory()) continue;
      for (const file of fs.readdirSync(path.join(root, kind)).sort()) {
        if (!file.endsWith(".json")) continue;
        const found = new Set<string>();
        slotsIn(JSON.parse(fs.readFileSync(path.join(root, kind, file), "utf8")), found);
        for (const key of found) if (!users.has(key)) users.set(key, `${kind}:${file.slice(0, -".json".length).replaceAll("__", "/")}`);
      }
    }
  } catch {
    return undefined;
  }
  return users;
}

// Why no value in sandbox.json can work for this parameter, when none can: setup looks the value up among what the
// sandbox holds, and a sandbox holds no secret, and email connections (resend or loopback), messaging connections (a
// loopback with a channel, or chat) and ERP connections (sandbox_erp or odoo) only, the last two only when sandbox.json
// declares one.
function ungivable(parameter: Declared, kinds: Map<string, string>): string | undefined {
  if (parameter.type === "secret_ref") return "a sandbox holds no secret, so no id can name one there";
  if (parameter.type !== "connection_ref" || parameter.category === undefined) return undefined;
  if (parameter.category === "erp" && ![...kinds.values()].some((kind) => ERP_KINDS.has(kind))) {
    return 'sandbox.json declares no sandbox_erp or odoo connection, so there is no erp connection to name: add { "key": "erp", "kind": "sandbox_erp" } to its connections';
  }
  if (parameter.category === "messaging" && ![...kinds.values()].some((kind) => MESSAGING_KINDS.has(kind))) {
    return 'sandbox.json declares no loopback, chat or resend connection, so there is no messaging connection to name: add { "key": "sms", "kind": "loopback", "channel": "sms" }, { "key": "site_chat", "kind": "chat" } or { "key": "mail", "kind": "loopback", "settings": { "from": "desk@example.com" } } to its connections';
  }
  if (NO_SANDBOX_CONNECTION.has(parameter.category)) {
    return `a sandbox holds email connections (resend or loopback), messaging connections (a loopback with a channel, or chat) and ERP connections (sandbox_erp or odoo) only, so there is no ${parameter.category} connection to name`;
  }
  return undefined;
}

// A connection reference whose connection is of a kind the parameter's category cannot take.
function wrongKind(parameter: Declared, value: string, kinds: Map<string, string>): string | undefined {
  if (parameter.type !== "connection_ref" || parameter.category === undefined || !value.startsWith("@connection:")) return undefined;
  const kind = kinds.get(value.slice("@connection:".length));
  const takes = Object.hasOwn(CATEGORY_KINDS, parameter.category) ? CATEGORY_KINDS[parameter.category] : undefined;
  if (kind === undefined || takes === undefined || takes.kinds.has(kind)) return undefined;
  const noun = kind === LOOPBACK_MESSAGING ? "messaging loopback" : `${kind} connection`;
  return `${show(value)} is a ${noun}, but ${parameter.key} is ${takes.noun}: name ${takes.write}`;
}

function misfit(parameter: Declared, value: unknown, kinds: Map<string, string>): string | undefined {
  if (value === null) return `null is not a value ${parameter.key} (${parameter.type}) takes: leave the key out to give it no value`;
  const idOnly = ID_ONLY[parameter.type];
  if (idOnly) {
    if (typeof value === "string" && UUID.test(value)) return undefined;
    const written = typeof value === "string" && value.startsWith("@") && !value.startsWith("@@");
    return written
      ? `${show(value)} cannot be resolved: a sandbox holds no ${idOnly.replace(/^an? /, "")} for ${parameter.key} to name`
      : `${show(value)} is not an id, and ${parameter.key} is a ${parameter.type}: a sandbox holds no ${idOnly.replace(/^an? /, "")} an id could name`;
  }
  const reference = REFERENCE_KINDS[parameter.type];
  if (reference) {
    if (typeof value === "string" && value.startsWith("@") && !value.startsWith("@@")) {
      const given = value.slice(1, value.indexOf(":") === -1 ? undefined : value.indexOf(":"));
      if (given === reference.kind) return wrongKind(parameter, value, kinds);
      return Object.hasOwn(SHOWN_KINDS, given)
        ? `${show(value)} is ${SHOWN_KINDS[given]}, but ${parameter.key} is a ${parameter.type}: write ${reference.write}`
        : `${show(value)} is not a reference sandbox.json knows, and ${parameter.key} is a ${parameter.type}: write ${reference.write}`;
    }
    if (typeof value === "string" && UUID.test(value)) return undefined;
    if (parameter.type === "connection_ref" && isObject(value)) return undefined;
    return `${show(value)} is not a reference, but ${parameter.key} is a ${parameter.type}: write ${reference.write}`;
  }
  if (parameter.type === "text") return typeof value === "string" ? undefined : `${show(value)} is not a string, which ${parameter.key} takes`;
  if (parameter.type === "number") return typeof value === "number" ? undefined : `${show(value)} is not a number, which ${parameter.key} takes`;
  if (parameter.type === "enum") {
    return typeof value === "string" && parameter.options.includes(value)
      ? undefined
      : `${JSON.stringify(value)} is not one of ${parameter.options.join(", ")}, which ${parameter.key} takes`;
  }
  return undefined;
}

// Where a value is refused, and why: at the parameter itself, or at one member of a set.
type Misfit = { at: string; message: string };

// A `multiple` connection parameter takes a list of connections, each checked as a single connection is, and each once;
// any other parameter takes one value and no list.
function misfitAt(parameter: Declared, value: unknown, kinds: Map<string, string>): Misfit | undefined {
  if (!parameter.multiple) {
    if (Array.isArray(value) && parameter.type === "connection_ref") {
      return { at: "", message: `a list is a set of connections, which only a multiple parameter holds, and ${parameter.key} holds one: write @connection:<key>` };
    }
    const message = misfit(parameter, value, kinds);
    return message === undefined ? undefined : { at: "", message };
  }
  if (!Array.isArray(value)) {
    const example = typeof value === "string" ? JSON.stringify([value]) : '["@connection:<key>"]';
    return { at: "", message: `${show(value)} is one connection, but ${parameter.key} holds a set (multiple): write a list, such as ${example}` };
  }
  const seen: string[] = [];
  for (let i = 0; i < value.length; i++) {
    const message = misfit(parameter, value[i], kinds);
    if (message) return { at: `[${i}]`, message };
    const shown = JSON.stringify(value[i]);
    if (seen.includes(shown)) return { at: `[${i}]`, message: `${show(value[i])} is listed twice` };
    seen.push(shown);
  }
  return undefined;
}

export interface ParameterFindings {
  problem: { field: string; message: string } | null;
  warnings: string[];
}

// The first way sandbox.json's answers disagree with the parameters package/manifest.json and each dependency's
// manifest declare, and the answers it leaves out. The platform refuses a required parameter with no default and no
// value only when an enabled object, a grant or the audience uses it, which the manifest alone cannot tell, so that is
// a warning. A secret, or a connection a sandbox cannot make, that an object uses is a refusal with a value as without
// one. Throws when a dependency's file cannot be read as a sealed package.
export function parameterFindings(spec: SandboxSpec, cwd: string): ParameterFindings {
  const dependencies = readDependencies(spec, cwd);
  const kinds = connectionKinds(spec);
  const own = packageFindings(spec, cwd, kinds, dependencies);
  if (own.problem) return own;
  const theirs = dependencyFindings(spec, dependencies, kinds);
  return { problem: theirs.problem, warnings: [...own.warnings, ...theirs.warnings] };
}

// Whether sandbox.json gives `parameter` a value, as the install reads it: an empty list given a multiple parameter is no
// value, so a required one without a default is missing.
function holdsValue(parameter: Declared, value: unknown): boolean {
  return value !== undefined && !(parameter.multiple && Array.isArray(value) && value.length === 0);
}

function packageFindings(spec: SandboxSpec, cwd: string, kinds: Map<string, string>, dependencies: Dependency[]): ParameterFindings {
  const manifest = builtManifest(cwd);
  const declared = declaredParameters(manifest);
  const found: ParameterFindings = { problem: null, warnings: [] };
  if (!declared) return found;
  const install = isObject(spec.install) ? spec.install : {};
  const given = isObject(install.parameters) ? install.parameters : {};
  // Where sandbox.json answers a parameter other than install.parameters: install.decisions.parameters["<package id>"].
  const decided = (parameter: Declared): string | undefined => {
    const decisions = decidedParameters(spec);
    const id = typeof manifest?.id === "string" ? manifest.id : undefined;
    const answers = id === undefined ? undefined : decisions[id];
    return id !== undefined && isObject(answers) && Object.hasOwn(answers, parameter.key) && holdsValue(parameter, answers[parameter.key])
      ? `install.decisions.parameters.${id}.${parameter.key}`
      : undefined;
  };
  const users = usersOfParameters(cwd);
  const keys = declared.map((parameter) => parameter.key);
  for (const name of Object.keys(given).sort()) {
    if (keys.includes(name)) continue;
    const near = nearest(name, keys);
    found.problem = {
      field: `install.parameters.${name}`,
      message: near
        ? `the manifest declares no parameter ${name}; did you mean ${near}?`
        : `the manifest declares no parameter ${name} (it declares ${keys.join(", ") || "none"})`,
    };
    return found;
  }
  for (const parameter of declared) {
    const field = `install.parameters.${parameter.key}`;
    const holds = Object.hasOwn(given, parameter.key) && holdsValue(parameter, given[parameter.key]);
    const supplied = holds ? field : decided(parameter);
    // A value cannot help a parameter a sandbox cannot hold, whatever sandbox.json gives; an unset one is refused when it
    // is required without a default. Either way only when an object uses it: the other cases are the warning below.
    // A value for an optional connection is left alone: setup does not block on an optional parameter, and a secret is
    // refused at publish (`ref.secret_unknown`) whether or not it is required.
    const why = ungivable(parameter, kinds);
    const user = why ? users?.get(parameter.key) : undefined;
    const valueRefused = supplied !== undefined && (parameter.required || parameter.type === "secret_ref");
    if (why && user && (valueRefused || (supplied === undefined && parameter.required && !parameter.hasDefault))) {
      const kind = `${parameter.type}${parameter.category ? `, category ${parameter.category}` : ""}`;
      found.problem = {
        field: valueRefused ? supplied! : field,
        message:
          valueRefused
            ? `${parameter.key} (${kind}) is given a value, but ${why}; ${user} uses it, so AgentFlow refuses the install. Test what needs it on a real installation (${SEE})`
            : `the manifest requires parameter ${parameter.key} (${kind}), which has no default and no value, and ${why}; ${user} uses it, so AgentFlow refuses the install. Test what needs it on a real installation (${SEE})`,
      };
      return found;
    }
    if (!holds) {
      if (parameter.required && !parameter.hasDefault) {
        found.warnings.push(
          `${field}: the manifest requires parameter ${parameter.key} (${parameter.type}), which has no default and no value in sandbox.json; AgentFlow refuses the install when an enabled object, a grant or the audience uses it`,
        );
      }
      continue;
    }
    const refused = misfitAt(parameter, given[parameter.key], kinds);
    if (refused) {
      found.problem = { field: `${field}${refused.at}`, message: refused.message };
      return found;
    }
  }
  const required = manifest?.requires;
  const packages = isObject(required) && Array.isArray(required.packages) ? required.packages : [];
  const uploaded = new Set(dependencies.map((dependency) => dependency.id));
  for (const entry of packages) {
    if (!isObject(entry) || typeof entry.id !== "string" || uploaded.has(entry.id)) continue;
    found.warnings.push(
      `requires.packages: ${entry.id} is not among sandbox.json's dependencies, so the install looks for it in the deployment's app catalog, and AgentFlow refuses the install when the catalog does not hold it (${SEE_DEPENDENCIES})`,
    );
  }
  return found;
}

function decidedParameters(spec: SandboxSpec): Rec {
  const install = isObject(spec.install) ? spec.install : {};
  return isObject(install.decisions) && isObject(install.decisions.parameters) ? install.decisions.parameters : {};
}

// A dependency's answers are install.decisions.parameters["<its id>"]: each is checked against its manifest as
// install.parameters is against the package's, except that what its objects use is not read, so a value a sandbox
// cannot hold is refused only for a required parameter.
function dependencyFindings(spec: SandboxSpec, dependencies: Dependency[], kinds: Map<string, string>): ParameterFindings {
  const found: ParameterFindings = { problem: null, warnings: [] };
  const decisions = decidedParameters(spec);
  for (const dependency of dependencies) {
    const declared = declaredParameters(dependency.manifest) ?? [];
    const at = `install.decisions.parameters.${dependency.id}`;
    const given = isObject(decisions[dependency.id]) ? (decisions[dependency.id] as Rec) : {};
    const keys = declared.map((parameter) => parameter.key);
    for (const name of Object.keys(given).sort()) {
      if (keys.includes(name)) continue;
      const near = nearest(name, keys);
      found.problem = {
        field: `${at}.${name}`,
        message: near
          ? `${dependency.id} declares no parameter ${name}; did you mean ${near}?`
          : `${dependency.id} declares no parameter ${name} (it declares ${keys.join(", ") || "none"})`,
      };
      return found;
    }
    for (const parameter of declared) {
      const field = `${at}.${parameter.key}`;
      if (!Object.hasOwn(given, parameter.key) || !holdsValue(parameter, given[parameter.key])) {
        if (parameter.required && !parameter.hasDefault) {
          found.warnings.push(
            `${field}: ${dependency.id} requires parameter ${parameter.key} (${parameter.type}), which has no default and no value in sandbox.json; AgentFlow refuses the install when an enabled object, a grant or the audience uses it`,
          );
        }
        continue;
      }
      const why = ungivable(parameter, kinds);
      if (why && (parameter.required || parameter.type === "secret_ref")) {
        const kind = `${parameter.type}${parameter.category ? `, category ${parameter.category}` : ""}`;
        found.problem = { field, message: `${parameter.key} (${kind}) is given a value, but ${why}, so AgentFlow refuses the install (${SEE})` };
        return found;
      }
      const refused = misfitAt(parameter, given[parameter.key], kinds);
      if (refused) {
        found.problem = { field: `${field}${refused.at}`, message: refused.message };
        return found;
      }
    }
  }
  return found;
}

// Throws on a refusal; returns the warnings otherwise.
export function requireParametersFit(spec: SandboxSpec, cwd: string): string[] {
  const { problem, warnings } = parameterFindings(spec, cwd);
  if (problem) throw new CliError("SANDBOX_SPEC_INVALID", `sandbox.json: ${problem.field}: ${problem.message}`, ["sandbox.json"]);
  return warnings;
}
