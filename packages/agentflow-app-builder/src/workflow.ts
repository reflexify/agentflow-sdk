import path from "node:path";
import { listedRelationships } from "./agent-relationships.js";
import { at, clip, isObject, linksReference, members, onlyMembers, parameterOf, readEmbeddedText, refuse, relationshipReference, translate, REQUIRED_ENTITIES, type ObjectEntry } from "./core.js";
import { undeclaredInputs } from "./code-inputs.js";
import { CONFIG_MEMBERS, kindsOf } from "./members.js";
import { grantKey, xEntity, type Grant } from "./entity.js";
import { checkConnectionUse, classifiedByUnit, nameableKeysOf, SYSTEM_FIELDS, type Connections, type EntitySource } from "./invariants.js";
import { checkDocumentNarrowing } from "./document-narrowing.js";
import { checkMessageActions } from "./message-actions.js";
import { checkMessageChoices, type MessageChoice } from "./message-choices.js";
import { openDefect } from "./notifications.js";
import { RUN_OUTCOME, runOutcomeWatch } from "./run-outcome.js";
import { appCreatesThreadRecords } from "./conversation.js";
import { appPermission } from "./app-permissions.js";
import { windowIsValid } from "./view-filters.js";

export { RUN_OUTCOME_PLATFORM, RUN_OUTCOMES, type RunOutcome } from "./run-outcome.js";
export { CONVERSATION_CHANNEL_PLATFORM } from "./conversation.js";
export { messageActions, type MessageActionsOptions, type Text } from "./message-actions.js";
export type { MessageChoice } from "./message-choices.js";
export { APP_ACTOR_TESTS_PLATFORM, APP_PERMISSIONS_PLATFORM, appPermission, holdsPermission, permissionCandidate } from "./app-permissions.js";

export interface WorkflowSource {
  key: string;
  name: string;
  description: string;
  run_as: any;
  start_access: any;
  input_schema?: unknown;
  output_schema?: unknown;
  // Ships the workflow switched on as a tool for MCP and A2A clients. Only an installation's first copy takes it:
  // after that the organization owns the switch.
  tool_enabled?: boolean;
  graph: any;
}

export interface TriggerSource {
  workflow: string;
  kind: string;
  enabled?: boolean;
  config: Record<string, unknown>;
}

export interface ActionSource {
  entity: string;
  action: Record<string, any>;
}

export const INITIATOR = { policy: "initiator" };
export const NOBODY = { mode: "restricted", group_ids: [] };

export const servicePrincipal = (paramKey: string) => ({
  policy: "service_principal",
  service_principal_id: `\${param:${paramKey}}`,
});

export const restricted = (...groupParams: string[]) => ({
  mode: "restricted",
  group_ids: groupParams.map((p) => `\${param:${p}}`),
});

// Start access for the people in group parameters and the people whose roles carry the package's permissions. Each
// permission becomes a start grant to it, which reaches nobody until an administrator gives the permission to a role.
export const restrictedTo = ({ groups = [], permissions = [] }: { groups?: string[]; permissions?: string[] }) => ({
  mode: "restricted",
  group_ids: groups.map((p) => `\${param:${p}}`),
  ...(permissions.length ? { permission_ids: permissions.map(appPermission) } : {}),
});

export const ref = (value: string) => ({ kind: "reference", value });
export const tpl = (value: string) => ({ kind: "template", value });
// An empty string is also sent as `valueJson`: a literal whose `value` is blank
// reads as a binding nobody filled in.
export const lit = (v: unknown) =>
  typeof v === "string"
    ? v === ""
      ? { kind: "literal", value: v, valueJson: v }
      : { kind: "literal", value: v }
    : { kind: "literal", valueJson: v };
// `copy` gives the record its own copy of a file another record holds; without it such a file is refused.
export const bind = (field: string, b: object, options: { copy?: boolean } = {}) => ({
  field,
  ...b,
  ...(options.copy ? { copy: true } : {}),
});
export const NOW = tpl("{{ now() }}");

export function node(id: string, name: string, nodeType: string, params?: Record<string, unknown>, settings?: Record<string, unknown>) {
  return { id, name, node_type: nodeType, parameters: { id, label: name, ...params } as Record<string, any>, settings: settings ?? {} };
}

export function start({ subject, params }: { subject?: string; params?: boolean } = {}) {
  return node("start", "Start", "start", {
    inputContract: {
      subject: subject ? { kind: "entity", entityId: subject, arity: "single" } : { kind: "none" },
      params: params ? { kind: "schema" } : { kind: "none" },
    },
  });
}

// An End output's value is a string the platform emits, resolves or renders; a literal carried only as JSON
// (lit(true), lit(3)) has none, and the install refuses the step.
export function end(id: string, name: string, outcome?: string, outputs?: unknown) {
  const where = `end step ${id}`;
  if (outputs !== undefined) {
    if (!isObject(outputs)) refuse(where, "/parameters/outputMapping", "an object of named outputs");
    for (const [key, output] of Object.entries(outputs)) {
      const here = at("/parameters/outputMapping", key);
      if (isObject(output) && output.kind === "literal" && typeof output.value !== "string") {
        refuse(where, here, `an End output is a string, so write lit("${String(output.valueJson)}"), not lit(${JSON.stringify(output.valueJson)})`);
      }
      if (!isObject(output) || typeof output.value !== "string") refuse(where, here, "ref(...), tpl(...) or a string lit(...)");
    }
  }
  const p: Record<string, unknown> = {};
  if (outcome) p.outcomeLabel = outcome;
  if (outputs) p.outputMapping = outputs;
  return node(id, name, "end", p);
}

export const getById = (id: string, name: string, entity: string, idPath: string) =>
  node(id, name, "entity_record", { operation: "get", entityId: entity, recordIdExpr: ref(idPath) });

// One record found through an alternate key, without a write: `body` binds the key's fields. Its output is
// `nodes.<id>.output.found` and `.record`.
export const getByKey = (id: string, name: string, entity: string, matchKey: string, body: unknown) =>
  node(id, name, "entity_record", { operation: "get", entityId: entity, matchBy: "key", matchKey, body });

// The key an object of package `packageId` gets when it is installed. A path names a profile inverse, or a field
// the package adds to another package's entity, by it, since nothing rewrites a key inside a path at install.
export function installedKey(packageId: string, key: string): string {
  if (typeof packageId !== "string" || !packageId.includes("/")) refuse("installedKey", "", `${JSON.stringify(packageId)} is not a package id`);
  return `${packageId.replace(/[/-]/g, "_")}__${key}`;
}

const SEARCH_MODES = ["keyword", "semantic", "hybrid"];
// AgentFlow cuts a larger limit to this without a word (ENTITY_SEARCH_MAX_LIMIT).
const SEARCH_LIMIT_MAX = 5000;

// A bare string would reach AgentFlow as a context path, so `q: "late payment"` would search for whatever
// a path of that name holds: nothing.
function wordsOf(where: string, q: unknown): object {
  if (!isObject(q) || !["reference", "template", "literal"].includes(q.kind as string)) {
    refuse(where, "/parameters/q", `q is ref(...), tpl(...) or lit(...), not ${shown(q)}`);
  }
  return q;
}

export function search(
  id: string,
  name: string,
  entity: string,
  filters: unknown,
  { sort, dir, limit, fields, q, mode }: {
    sort?: unknown; dir?: unknown; limit?: number; fields?: string[]; q?: unknown; mode?: "keyword" | "semantic" | "hybrid";
  } = {},
) {
  const where = `search step ${id}`;
  const p: Record<string, unknown> = { operation: "search", entityId: entity, filters };
  // Users, Groups and Units match words without ranking them: there words keep last-update order, and dir with it.
  const directory = Object.hasOwn(REQUIRED_ENTITIES, entity);
  if (q !== undefined) p.q = wordsOf(where, q);
  if (mode !== undefined) {
    oneOf(where, "/parameters/mode", "mode", SEARCH_MODES, mode);
    if (mode !== "keyword") {
      if (directory) refuse(where, "/parameters/mode", "Users, Groups and Units are searched by words only, not by meaning: leave mode out");
      if (q === undefined) refuse(where, "/parameters/mode", `a ${mode} search reads q: pass the words to search by meaning`);
      if (sort || dir) refuse(where, "/parameters/sort", `a ${mode} search is ordered by relevance: leave sort and dir out`);
      p.mode = mode;
    }
  }
  // Words with no sort are ordered by relevance, best match first whatever dir says, so `sort: "relevance"`
  // writes nothing, as the designer does, and an AgentFlow built before relevance orders it by last update.
  if (sort === "relevance" && q === undefined) {
    refuse(where, "/parameters/sort", `sort: "relevance" ranks the words of q: pass q, or sort by a date or a field`);
  }
  if (sort === "relevance" && directory) {
    refuse(where, "/parameters/sort", "Users, Groups and Units do not rank words: a search by q there is ordered by last update, so leave sort out or sort by a date or a field");
  }
  const ranked = q !== undefined && (!sort || sort === "relevance") && !directory;
  if (ranked && dir) refuse(where, "/parameters/dir", "a search by q with no sort is ordered by relevance, best match first: leave dir out, or name a sort");
  if (sort && sort !== "relevance") p.sort = sort;
  if (dir) p.dir = dir;
  if (limit !== undefined && limit > SEARCH_LIMIT_MAX) {
    refuse(where, "/parameters/limit", `a search returns at most ${SEARCH_LIMIT_MAX} records, not ${limit}: narrow it with filters`);
  }
  if (limit) p.limit = limit;
  // Only the named fields come back, and only they count against an agent that reads the result.
  if (fields) p.fields = fields;
  return node(id, name, "entity_record", p);
}

export const flt = (field: string, op: string, value: unknown) => ({ field, op, value });

// Where a record an Entity Record step creates is filed, on an entity classified by unit. The creator's unit is the
// default and writes nothing; a trigger's record passes its own unit on; a unit comes from a context path holding one
// or a unit_ref parameter, never from an id, which is one organization's.
export type DestinationUnit =
  | { from: "creator" }
  | { from: "trigger" }
  | { from: "unit"; unit: string };

export interface DestinationOptions {
  destinationUnit?: DestinationUnit;
}

const UNIT_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const UNIT_PARAMETER = /^\$\{param:[a-z][a-z0-9_-]*\}$/;
const DESTINATION_SOURCES = ["creator", "trigger", "unit"];

function destinationOf(where: string, options: unknown): { destinationUnit: Record<string, unknown> } | Record<string, never> {
  checkOptions(where, "", options, ["destinationUnit"]);
  const destination = (options as DestinationOptions).destinationUnit ?? { from: "creator" };
  const pointer = "/parameters/destinationUnit";
  if (!isObject(destination) || !("from" in destination)) {
    refuse(where, pointer, `write { from: "creator" | "trigger" | "unit" }, not ${shown(destination)}`);
  }
  onlyMembers(destination, CONFIG_MEMBERS.destination_unit!, where, pointer);
  if (!DESTINATION_SOURCES.includes(destination.from as string)) refuse(where, at(pointer, "from"), `one of ${DESTINATION_SOURCES.join(", ")}`);
  if (destination.from !== "unit") {
    if ("unit" in destination) refuse(where, at(pointer, "unit"), `from: "${destination.from as string}" names no unit`);
    return destination.from === "creator" ? {} : { destinationUnit: { mode: "inherit_trigger" } };
  }
  const unit = destination.unit;
  const unitAt = at(pointer, "unit");
  if (typeof unit !== "string" || unit === "") refuse(where, unitAt, "name the unit: a context path such as nodes.batch.output.record.unit, or ${param:key} of a unit_ref parameter");
  if (UNIT_ID.test(unit)) refuse(where, unitAt, "a package never names an organization's unit: bind a context path or a unit_ref parameter");
  if (unit.includes("${") && !UNIT_PARAMETER.test(unit)) refuse(where, unitAt, `a unit is a context path or \${param:key}, not ${clip(unit)}`);
  return { destinationUnit: { mode: "unit", unitId: UNIT_PARAMETER.test(unit) ? lit(unit) : ref(unit) } };
}

// What a create or an upsert takes beside its body: where its record is filed, and `channelThread`, which links the
// record, on an entity whose conversation's app creates its thread records, to the thread of the message that started
// the run (`"{{ trigger.channel_thread_id }}"`) or to the thread the Message step `<id>` sent on with `to`
// (`"{{ nodes.<id>.output.channel_thread_id }}"`).
export interface RecordWriteOptions extends DestinationOptions {
  channelThread?: string;
}

// The record step `id` with its `channelThread`, judged as publish judges the step alone; the graph pass judges the
// rest.
function linked(step: ReturnType<typeof node>, channelThread: unknown, where: string): ReturnType<typeof node> {
  if (channelThread === undefined) return step;
  step.parameters.channelThread = channelThread;
  checkRecordChannelThread(where, "/parameters", step);
  return step;
}

export function create(id: string, name: string, entity: string, body: unknown, options: RecordWriteOptions = {}) {
  const where = `create step ${id}`;
  checkOptions(where, "", options, ["destinationUnit", "channelThread"]);
  const { channelThread, destinationUnit } = options;
  const step = node(id, name, "entity_record", {
    operation: "create",
    entityId: entity,
    body,
    ...destinationOf(where, destinationUnit === undefined ? {} : { destinationUnit }),
  });
  return linked(step, channelThread, where);
}

export function update(
  id: string,
  name: string,
  entity: string,
  idPath: string,
  body: unknown,
  { expect, check, channelThread }: { expect?: unknown; check?: unknown; channelThread?: string } = {},
) {
  const where = `update step ${id}`;
  const p: Record<string, unknown> = { operation: "update", entityId: entity, recordIdExpr: ref(idPath), body };
  if (expect) {
    checkExpectation(where, expect, false);
    p.expect = expect;
  }
  if (check) p.conversationCheck = check;
  return linked(node(id, name, "entity_record", p), channelThread, where);
}

// `q` narrows the records it updates to those holding the words, as a search's does. Only a search takes a mode.
export const updateMany = (id: string, name: string, entity: string, filters: unknown, body: unknown, { q }: { q?: unknown } = {}) =>
  node(id, name, "entity_record", {
    operation: "update_many",
    entityId: entity,
    filters,
    body,
    ...(q === undefined ? {} : { q: wordsOf(`updateMany step ${id}`, q) }),
  });

// The platform's cap on one Code step's source, counted in UTF-8 bytes (MAX_SOURCE_BYTES in the workflow engine's
// Code node). It is per step: a file two steps use is counted for each.
export const CODE_SOURCE_MAX_BYTES = 256 * 1024;

export interface CreateManyOptions extends DestinationOptions {
  itemAlias?: string;
  indexAlias?: string;
}

// One record per element of the list at `items`. The body reads the element as `item.<field>`, or under
// `itemAlias`; the platform caps a step at 5,000 elements and writes all of them or none.
export function createMany(id: string, name: string, entity: string, items: string, body: unknown, options: CreateManyOptions = {}) {
  const where = `create_many step ${id}`;
  checkOptions(where, "", options, ["itemAlias", "indexAlias", "destinationUnit"]);
  const { itemAlias, indexAlias, destinationUnit } = options;
  const p: Record<string, unknown> = { operation: "create_many", entityId: entity, items: ref(items), body };
  if (itemAlias !== undefined) p.itemAlias = itemAlias;
  if (indexAlias !== undefined) p.indexAlias = indexAlias;
  return node(id, name, "entity_record", { ...p, ...destinationOf(where, destinationUnit === undefined ? {} : { destinationUnit }) });
}

export interface UpdateEachOptions {
  itemAlias?: string;
  indexAlias?: string;
  expect?: unknown;
}

// Each element of the list at `items` names one record, by the path `idPath`, and the values to write to it. The
// element is read as `item.<field>`, or under `itemAlias`, in `idPath`, the body and `expect`. The step writes all of
// them or none: a record named twice, one not found, or an `expect` that no longer holds fails it. It shares
// update_many's cap of 5,000. `expect.each` names a path on the element (`item.expect`) to that element's own
// expectations, field key to value, beside `expect.version` and `expect.fields`; an element whose member is null or {}
// adds none, and one without the member fails the step.
export function updateEach(
  id: string,
  name: string,
  entity: string,
  items: string,
  idPath: string,
  body: unknown,
  options: UpdateEachOptions = {},
) {
  const where = `update_each step ${id}`;
  checkOptions(where, "", options, ["itemAlias", "indexAlias", "expect"]);
  const { itemAlias, indexAlias, expect } = options;
  if (expect !== undefined && expect !== null) checkExpectation(where, expect, true);
  if (isObject(expect) && expect.each !== undefined && expect.each !== null) {
    const item = typeof itemAlias === "string" && itemAlias.trim() !== "" ? itemAlias.trim() : "item";
    const path = typeof expect.each === "string" ? expect.each.trim() : "";
    if (!path.startsWith(`${item}.`) || path.length === item.length + 1 || path.includes("{{")) {
      refuse(where, "/expect/each", `expected a path on the element, such as ${item}.expect, not ${shown(expect.each)}`);
    }
  }
  const p: Record<string, unknown> = { operation: "update_each", entityId: entity, items: ref(items), recordIdExpr: ref(idPath), body };
  if (itemAlias !== undefined) p.itemAlias = itemAlias;
  if (indexAlias !== undefined) p.indexAlias = indexAlias;
  if (expect !== undefined) p.expect = expect;
  return node(id, name, "entity_record", p);
}

// AgentFlow reads an expectation's version and each expected value as a template, so as text: publish refuses a
// boolean or a number there as unreadable, and an expectation that names nothing, and drops a member it does not know.
function checkExpectation(where: string, expect: unknown, onEach: boolean): void {
  const members = onEach ? ["version", "fields", "each"] : ["version", "fields"];
  if (!isObject(expect)) refuse(where, "/expect", `expected { ${members.join(", ")} }, not ${shown(expect)}`);
  for (const member of Object.keys(expect)) {
    if (members.includes(member)) continue;
    if (member === "each" && (expect.each === null || (typeof expect.each === "string" && expect.each.trim() === ""))) continue;
    const why = member === "each" ? "each element's own expectation belongs to updateEach" : `an expectation takes ${members.join(", ")}`;
    refuse(where, at("/expect", member), `${why}, not ${member}`);
  }
  const { version, fields } = expect;
  if (version !== undefined && version !== null && typeof version !== "string") {
    refuse(where, "/expect/version", `write the version as text, such as "3" or "{{ input.version }}", not ${shown(version)}`);
  }
  if (fields !== undefined && !isObject(fields)) refuse(where, "/expect/fields", `expected { <field key>: <value> }, not ${shown(fields)}`);
  for (const [key, value] of Object.entries(fields ?? {})) {
    if (key.trim() === "") refuse(where, "/expect/fields", "a field key is blank");
    if (typeof value !== "string") {
      const text = typeof value === "boolean" || typeof value === "number" ? `, such as ${JSON.stringify(String(value))}` : "";
      refuse(where, at("/expect/fields", key), `write the expected value as text${text}, not ${shown(value)}`);
    }
  }
  const named =
    (typeof version === "string" && version.trim() !== "") ||
    Object.keys(fields ?? {}).length > 0 ||
    (onEach && expect.each !== undefined && expect.each !== null);
  if (!named) refuse(where, "/expect", `an expectation names a version, a field${onEach ? " or each" : ""}; leave expect out to write without one`);
}

// A parameter is a whole string value, never part of one. A text parameter that a template needs, such as
// the inbound domain in a Reply-To, is read into a variable by this first step, and the template reads
// `{{ vars.<name> }}`. A variable's declared default is not used because a workflow started by a Call
// Workflow step does not seed its declared variables. The value is a literal, so a name holding `{{` is
// never rendered as a template.
export const readParameters = (...names: string[]) =>
  node("params", "Read the app's parameters", "set_variable", {
    assignments: names.map((name) => ({ target: name, kind: "literal", valueJson: `\${param:${name}}` })),
  });

export const decision = (id: string, name: string, branches: unknown[]) => node(id, name, "decision", { branches });
export const when = (edge: string, cond: unknown) => ({ edgeIds: [edge], when: cond });
export const otherwise = (edge: string) => ({ edgeIds: [edge], default: true });

// A Fork starts all its arms at once, one edge each, named arm_1, arm_2 and so on. Publish pairs it with the nearest
// Join that every arm reaches; the Join waits for all of them and has no options.
export function fork(id: string, name: string, armEdges: string[]) {
  const where = `fork step ${id}`;
  if (!Array.isArray(armEdges) || armEdges.length < 2 || armEdges.some((e) => typeof e !== "string" || e === "")) {
    refuse(where, "/parameters/arms", `a Fork has at least two arms, each one edge id, not ${shown(armEdges)}`);
  }
  const twice = armEdges.find((e, i) => armEdges.indexOf(e) !== i);
  if (twice !== undefined) refuse(where, "/parameters/arms", `edge ${twice} is named twice; each arm has an edge of its own`);
  return node(id, name, "fork", { arms: armEdges.map((edge, i) => ({ id: `arm_${i + 1}`, edgeIds: [edge] })) });
}

export const join = (id: string, name: string) => node(id, name, "join");

export type SigningDocument =
  | { id: string; source: "renderDocumentTemplate"; documentTemplateId: string; fieldMapping: Record<string, unknown>; filenameTemplate?: string }
  | { id: string; source: "upstreamFile"; attachment: { nodeId: string; documentId: string } }
  | { id: string; source: "reviewDocument"; reviewDocumentId: string };

const shown = (value: unknown): string => clip(JSON.stringify(value) ?? String(value));

// A build module is plain JavaScript, so the types protect no one, and an option the builder has no rule for
// would be dropped silently. A name the wire format uses is refused with the option that means it.
type Refusal = [member: string, message: string];
const wireName = (wire: string, option: string): Refusal => [wire, `write ${option}, not ${wire}`];

function checkOptions(where: string, pointer: string, options: unknown, allowed: readonly string[], refused: Refusal[] = []): void {
  if (!isObject(options)) refuse(where, pointer, `expected { ${allowed.join(", ")} }, not ${shown(options)}`);
  for (const [member, message] of refused) {
    if (Object.hasOwn(options, member) && !allowed.includes(member)) refuse(where, at(pointer, member), message);
  }
  onlyMembers(options, allowed, where, pointer);
}

export const doc = {
  template: (
    id: string,
    templateRef: string,
    options: { fieldMapping?: Record<string, unknown>; filename?: string } = {},
  ): SigningDocument => {
    checkOptions("doc.template", "", options, ["fieldMapping", "filename"], [wireName("filenameTemplate", "filename")]);
    const { fieldMapping, filename } = options;
    return {
      id,
      source: "renderDocumentTemplate",
      documentTemplateId: templateRef,
      fieldMapping: fieldMapping ?? {},
      ...(filename === undefined ? {} : { filenameTemplate: filename }),
    };
  },
  upstream: (id: string, nodeId: string, documentId: string): SigningDocument => ({
    id,
    source: "upstreamFile",
    attachment: { nodeId, documentId },
  }),
  review: (id: string, reviewDocumentId: string): SigningDocument => ({ id, source: "reviewDocument", reviewDocumentId }),
};

interface UserSigner {
  kind: "user";
  id: string;
}

interface DynamicSigner {
  kind: "dynamic";
  source: { type: "initiator" } | { type: "fieldUser"; path: string } | { type: "taskActor"; nodeId: string } | { type: "previousTaskActor" };
  relation: { type: "direct" } | { type: "manager"; levels: number };
  manager(levels: number): DynamicSigner;
}

export type Signer = UserSigner | DynamicSigner;

// The platform climbs at most this many supervisors and clamps a larger number silently.
const MAX_MANAGER_LEVELS = 5;

function dynamicSigner(source: DynamicSigner["source"], relation: DynamicSigner["relation"] = { type: "direct" }): DynamicSigner {
  const built = { kind: "dynamic", source, relation } as DynamicSigner;
  // Not enumerable: manager builds the signer and is never part of what is written.
  Object.defineProperty(built, "manager", {
    enumerable: false,
    value: (levels: number) => {
      if (!Number.isInteger(levels) || levels < 1 || levels > MAX_MANAGER_LEVELS) {
        refuse("signer", "/relation/levels", `levels must be a whole number from 1 to ${MAX_MANAGER_LEVELS}, not ${shown(levels)}`);
      }
      return dynamicSigner(source, { type: "manager", levels });
    },
  });
  return built;
}

export const signer = {
  initiator: () => dynamicSigner({ type: "initiator" }),
  field: (path: string) => {
    if (typeof path !== "string" || path.trim() === "") {
      refuse("signer", "/source/path", `signer.field needs the path of a person field, such as subject.record.owner, not ${shown(path)}`);
    }
    return dynamicSigner({ type: "fieldUser", path });
  },
  stepActor: (nodeId: string) => {
    if (typeof nodeId !== "string" || nodeId.trim() === "") {
      refuse("signer", "/source/nodeId", `signer.stepActor needs the id of an earlier step, not ${shown(nodeId)}`);
    }
    return dynamicSigner({ type: "taskActor", nodeId });
  },
  previousActor: () => dynamicSigner({ type: "previousTaskActor" }),
  user: (paramKey: string): UserSigner => ({ kind: "user", id: `\${param:${paramKey}}` }),
};

export type SignatureDecline = "fail" | { edge: string };
export type SigningDecline = SignatureDecline | { action: string };

export interface SignatureOptions {
  documents: SigningDocument[];
  signers: { role: string; who: Signer; order?: number }[];
  method?: "server_email" | "client_cert";
  routing?: "parallel" | "sequential";
  onDecline?: SignatureDecline;
  certVisible?: boolean;
  task?: { name?: string; description?: string };
}

export interface SigningOptions {
  documents?: SigningDocument[];
  method?: "server_email" | "client_cert";
  certVisible?: boolean;
  signedAction?: string;
  onDecline?: SigningDecline;
}

const SIGNING_METHODS = ["server_email", "client_cert"];
const SIGNING_ROUTINGS = ["parallel", "sequential"];

function oneOf(where: string, pointer: string, member: string, allowed: string[], value: unknown): void {
  if (typeof value !== "string" || !allowed.includes(value)) {
    refuse(where, pointer, `${member} must be ${allowed.map((a) => `"${a}"`).join(" or ")}, not ${shown(value)}`);
  }
}

function checkDocuments(where: string, pointer: string, documents: unknown, signatureStep: boolean): void {
  if (!Array.isArray(documents)) refuse(where, pointer, "documents must be a list of doc.template(...), doc.upstream(...) or doc.review(...)");
  if (signatureStep && documents.length === 0) {
    refuse(where, pointer, "a Signature step signs at least one document: pass doc.template(...) or doc.upstream(...)");
  }
  const seen = new Set<string>();
  documents.forEach((document: SigningDocument, i: number) => {
    if (signatureStep && document?.source === "reviewDocument") {
      refuse(where, at(pointer, i), "doc.review reads a Human step's review document, which a Signature step has none of: use doc.template or doc.upstream");
    }
    if (seen.has(document?.id)) refuse(where, at(at(pointer, i), "id"), `document id ${document.id} is used twice; each document needs its own id`);
    seen.add(document?.id);
  });
}

function declineRoute(where: string, pointer: string, decline: unknown, withAction: boolean): object | undefined {
  if (decline === undefined || decline === "fail") return undefined;
  const allowed = withAction ? '"fail", { edge: "<edge id>" } or { action: "<action id>" }' : '"fail" or { edge: "<edge id>" }';
  const keys = decline && typeof decline === "object" && !Array.isArray(decline) ? Object.keys(decline) : [];
  if (!withAction && keys.length === 1 && keys[0] === "action") {
    refuse(where, pointer, `a Signature step declines to ${allowed}; { action } belongs to a Human step's signing()`);
  }
  if (keys.length !== 1 || !(keys[0] === "edge" || (withAction && keys[0] === "action"))) {
    refuse(where, pointer, `onDecline must be ${allowed}, not ${shown(decline)}; the builder has no "continue"`);
  }
  const key = keys[0]!;
  const id = (decline as Record<string, unknown>)[key];
  if (typeof id !== "string" || id === "") {
    refuse(where, pointer, `onDecline { ${key} } names ${key === "edge" ? "an edge" : "an action"} id, not ${shown(id)}`);
  }
  return key === "edge" ? { kind: "branch", edgeIds: [id] } : { kind: "action", actionId: id };
}

export function signature(id: string, name: string, options: SignatureOptions) {
  const where = `signature step ${id}`;
  const base = "/parameters";
  checkOptions(where, base, options, ["documents", "signers", "method", "routing", "onDecline", "certVisible", "task"], [
    wireName("signingMethod", "method"),
    wireName("taskName", "task: { name }"),
    wireName("taskDescription", "task: { description }"),
    [
      "failOnSignerFailure",
      "the builder never writes failOnSignerFailure: a Signature step fails when its envelope fails, and onDecline: { edge } routes a decline",
    ],
  ]);
  const { documents, signers, method, routing, onDecline, certVisible, task } = options;
  checkDocuments(where, at(base, "documents"), documents, true);
  if (!Array.isArray(signers) || signers.length === 0) {
    refuse(where, at(base, "signers"), "a Signature step needs at least one signer: { role, who: signer.initiator() }");
  }
  if (method !== undefined) oneOf(where, at(base, "signingMethod"), "method", SIGNING_METHODS, method);
  if (routing !== undefined) oneOf(where, at(base, "routing"), "routing", SIGNING_ROUTINGS, routing);
  const route = declineRoute(where, at(base, "onDecline"), onDecline, false);
  const roles = new Set<string>();
  if (task !== undefined) checkOptions(where, at(base, "task"), task, ["name", "description"]);
  const written = signers.map((entry, i) => {
    const here = at(at(base, "signers"), i);
    checkOptions(where, here, entry, ["role", "who", "order"], [
      wireName("roleKey", "role"),
      wireName("routingOrder", "order"),
      wireName("recipient", "who"),
      wireName("signer", "who"),
    ]);
    const { role, who, order } = entry;
    if (typeof role !== "string" || role.trim() === "") {
      refuse(where, at(here, "roleKey"), "a signer's role is the template's signature-block role, and cannot be empty");
    }
    if (!isObject(who) || (who.kind !== "user" && who.kind !== "dynamic")) {
      refuse(
        where,
        at(here, "recipient"),
        `a signer's who is signer.initiator(), signer.field(path), signer.stepActor(nodeId), signer.previousActor() or signer.user(paramKey), not ${shown(who)}`,
      );
    }
    if (roles.has(role)) refuse(where, at(here, "roleKey"), `role ${role} is used twice; each signer needs its own role`);
    roles.add(role);
    if (order === undefined && routing === "sequential") {
      refuse(where, at(here, "routingOrder"), "sequential routing needs each signer's order, a positive whole number: { role, who, order: 1 }");
    }
    if (order !== undefined && (!Number.isInteger(order) || order < 1)) {
      refuse(where, at(here, "routingOrder"), `order must be a positive whole number, not ${shown(order)}`);
    }
    return {
      roleKey: role,
      routingOrder: order ?? 1,
      recipient: { kind: "internal", assignment: { candidates: [who] } },
    };
  });
  return node(id, name, "signature", {
    documents,
    signers: written,
    signingMethod: method ?? "server_email",
    routing: routing ?? "parallel",
    ...(certVisible === undefined ? {} : { certVisible }),
    ...(route ? { onDecline: route } : {}),
    ...(task?.name === undefined ? {} : { taskName: task.name }),
    ...(task?.description === undefined ? {} : { taskDescription: task.description }),
  });
}

export function signing(options: SigningOptions = {}) {
  const where = "signing";
  checkOptions(where, "", options, ["documents", "method", "certVisible", "signedAction", "onDecline"], [
    wireName("signingMethod", "method"),
    wireName("signedActionId", "signedAction"),
  ]);
  const { documents, method, certVisible, signedAction, onDecline } = options;
  checkDocuments(where, "/documents", documents ?? [], false);
  if (method !== undefined) oneOf(where, "/signingMethod", "method", SIGNING_METHODS, method);
  const route = declineRoute(where, "/onDecline", onDecline, true);
  if (signedAction !== undefined && typeof onDecline === "object" && "action" in onDecline && onDecline.action === signedAction) {
    refuse(where, "/onDecline", `onDecline { action } names ${shown(signedAction)}, which is the signedAction; a decline takes another action`);
  }
  return {
    documents: documents ?? [],
    signingMethod: method ?? "server_email",
    ...(certVisible === undefined ? {} : { certVisible }),
    ...(signedAction === undefined ? {} : { signedActionId: signedAction }),
    ...(route ? { onDecline: route } : {}),
  };
}

export const signedFiles = (stepId: string) => ref(`nodes.${stepId}.output.generated_files`);
export const signingStatus = (stepId: string) => ref(`nodes.${stepId}.output.status`);

export const setvar = (id: string, name: string, assignments: [string, object][]) =>
  node(id, name, "set_variable", { assignments: assignments.map(([target, b]) => ({ target, ...b })) });

// `subjectSource` is a path the engine reads as the called run's record id. Any other shape builds and installs, and
// then fails the step on every run, so it is refused here.
export function call(
  id: string,
  name: string,
  workflow: string,
  subjectSource?: string | null,
  inputs: [string, object][] = [],
  settings?: Record<string, unknown>,
) {
  if (subjectSource != null && typeof subjectSource !== "string") {
    refuse(
      `call step ${id}`,
      "/parameters/subjectSource",
      `subjectSource is the path of the called run's record id, such as "subject.record_id" or "nodes.<id>.output.record.id", or leave it out to pass the caller's own record; not ${shown(subjectSource)}`,
    );
  }
  const p: Record<string, unknown> = { workflowId: workflow, inputBindings: inputs.map(([target, b]) => ({ target, ...b })) };
  if (subjectSource) p.subjectSource = subjectSource;
  return node(id, name, "call_workflow", p, settings);
}

export interface CodeOptions {
  timeoutSecs?: number;
}

// The deployment cuts `timeoutSecs` to its ceiling (CODE_RUNNER_BUDGET_SECS, 20 by default), so a larger number
// builds. The platform reads 0 as no limit asked and gives the ceiling, as it does an absent one; AgentFlow's designer
// never writes 0, so a 0 here is a mistake, and a converted draft that holds one keeps its step as node().
export function code(id: string, name: string, file: string, inputs: [string, object][], outputSchema: unknown, options: CodeOptions = {}) {
  const where = `code step ${id}`;
  const base = "/parameters";
  checkOptions(where, base, options, ["timeoutSecs"], [["timeout", "write timeoutSecs, a whole number of seconds"]]);
  const { timeoutSecs = 10 } = options;
  if (!Number.isSafeInteger(timeoutSecs) || timeoutSecs < 1) {
    const zero = timeoutSecs === 0
      ? ": AgentFlow reads 0 as the deployment's ceiling, so write the seconds the code needs, or keep a step that holds 0 (a converted draft's) as node(id, name, \"code\", { ... })"
      : "";
    refuse(where, at(base, "timeoutSecs"), `timeoutSecs is a positive whole number of seconds, not ${shown(timeoutSecs)}${zero}`);
  }
  return node(id, name, "code", {
    language: "javascript",
    source: { $file: file },
    inputs: inputs.map(([n, b]) => ({ name: n, ...b })),
    outputSchema,
    timeoutSecs,
  });
}

type Binding = { kind?: unknown; value?: unknown; valueJson?: unknown };

export type WebhookAuth =
  | { kind: "bearer"; secret: string }
  | { kind: "api_key_header"; secret: string; header: string }
  | { kind: "basic"; secret: string; username: string };

export interface WebhookOptions {
  url: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: string | Record<string, Binding>;
  auth?: WebhookAuth;
  retries?: number;
}

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"];
const WEBHOOK_AUTH: Record<string, string[]> = {
  bearer: ["kind", "secret"],
  api_key_header: ["kind", "secret", "header"],
  basic: ["kind", "secret", "username"],
};

// The designer's words for a body row: a reference is a `variable`, a template a `literal`, and a typed
// literal a `literal_json`, which is sent as it is.
function bodyRow(where: string, pointer: string, key: string, binding: Binding): object {
  if (!isObject(binding) || !["reference", "template", "literal"].includes(binding.kind as string)) {
    refuse(where, pointer, `a body value is ref(...), tpl(...) or lit(...), not ${shown(binding)}`);
  }
  if (binding.kind === "reference") return { key, kind: "variable", value: binding.value };
  if (binding.kind === "template") return { key, kind: "literal", value: binding.value };
  const value = "valueJson" in binding ? binding.valueJson : binding.value;
  return { key, kind: "literal_json", value: JSON.stringify(value), valueJson: value };
}

// A secret is a `secret_ref` parameter of the package: the step sends its value and the package never holds it.
function webhookAuth(where: string, pointer: string, auth: unknown): object {
  const shapes = '{ kind: "bearer", secret }, { kind: "api_key_header", secret, header } or { kind: "basic", secret, username }';
  if (!isObject(auth) || typeof auth.kind !== "string" || !Object.hasOwn(WEBHOOK_AUTH, auth.kind)) {
    refuse(where, at(pointer, "kind"), `auth is ${shapes}, not ${shown(auth)}`);
  }
  const members = WEBHOOK_AUTH[auth.kind as string]!;
  onlyMembers(auth, members, where, pointer);
  for (const member of members.slice(1)) {
    if (typeof auth[member] !== "string" || auth[member] === "") refuse(where, pointer, `a ${auth.kind} auth names its ${member}: { ${members.join(", ")} }`);
  }
  return {
    kind: auth.kind,
    secretId: `\${param:${auth.secret}}`,
    ...(auth.kind === "api_key_header" ? { headerName: auth.header } : {}),
    ...(auth.kind === "basic" ? { username: auth.username } : {}),
  };
}

// An HTTP request, in the config the designer writes. `url` and header values are templates. A string body is
// sent as text and an object of bindings as JSON; none is sent without one. The output is
// `{ success, status, response, attempts }`, `response` the JSON answer (null past 1 MiB or when it is not JSON).
export function webhook(id: string, name: string, options: WebhookOptions, settings?: Record<string, unknown>) {
  const where = `webhook step ${id}`;
  const base = "/parameters";
  const config = at(base, "webhook");
  checkOptions(where, base, options, ["url", "method", "headers", "body", "auth", "retries"], [
    wireName("bodyMode", "body"),
    wireName("bodyTemplate", "body"),
    wireName("secretId", "auth: { secret }"),
  ]);
  const { url, method, headers, body, auth, retries } = options;
  if (typeof url !== "string" || url.trim() === "") {
    refuse(where, at(config, "url"), `a webhook sends to a URL, such as "https://api.example.com/v1/{{ subject.record.code }}", not ${shown(url)}`);
  }
  if (method !== undefined) oneOf(where, at(config, "method"), "method", HTTP_METHODS, method);
  if (headers !== undefined && (!isObject(headers) || Object.values(headers).some((v) => typeof v !== "string"))) {
    refuse(where, at(config, "headers"), `headers map a header's name to a string or a template, not ${shown(headers)}`);
  }
  if (retries !== undefined && (!Number.isInteger(retries) || retries < 0)) {
    refuse(where, at(base, "retries"), `retries is a whole number of attempts after the first, not ${shown(retries)}`);
  }
  const written: Record<string, unknown> = { url, method: method ?? "POST" };
  if (headers !== undefined) written.headers = headers;
  if (body === undefined) written.bodyMode = "none";
  else if (typeof body === "string") Object.assign(written, { bodyMode: "text", body });
  else if (isObject(body)) {
    const rows = at(config, "bodyTemplate");
    written.bodyMode = "object";
    written.bodyTemplate = Object.entries(body).map(([key, binding], i) => bodyRow(where, at(rows, i), key, binding as Binding));
  } else refuse(where, at(config, "body"), `body is a string or an object of ref(...), tpl(...) and lit(...), not ${shown(body)}`);
  if (auth !== undefined) written.auth = webhookAuth(where, at(config, "auth"), auth);
  return node(id, name, "webhook", { webhook: written, ...(retries === undefined ? {} : { retries }) }, settings);
}

export interface ExtractTextOptions {
  mode?: "single" | "multi";
  format?: "markdown" | "text";
  onOversize?: "fail" | "truncate";
}

// A file's text as the step's output: `text` for one file (`mode: "single"`, the default), `items[].text` for a
// list. A template that only needs the text can read `{{ content(<file>) }}` without a step.
export function extractText(id: string, name: string, source: string, options: ExtractTextOptions = {}, settings?: Record<string, unknown>) {
  const where = `extract_text step ${id}`;
  const base = "/parameters";
  checkOptions(where, base, options, ["mode", "format", "onOversize"], [wireName("on_oversize", "onOversize")]);
  if (typeof source !== "string" || source.trim() === "") {
    refuse(where, at(base, "source"), `extract_text reads the file at a path, such as subject.record.<file field> or input.item, not ${shown(source)}`);
  }
  const { mode, format, onOversize } = options;
  if (mode !== undefined) oneOf(where, at(base, "mode"), "mode", ["single", "multi"], mode);
  if (format !== undefined) oneOf(where, at(base, "format"), "format", ["markdown", "text"], format);
  if (onOversize !== undefined) oneOf(where, at(base, "onOversize"), "onOversize", ["fail", "truncate"], onOversize);
  return node(id, name, "extract_text", {
    source,
    mode: mode ?? "single",
    ...(format === undefined ? {} : { format }),
    ...(onOversize === undefined ? {} : { onOversize }),
  }, settings);
}

// The first platform month whose builds read an Auto Number step's floor. An older build ignores the member, so the
// scope would start at 1 and repeat the numbers the floor keeps out.
export const AUTO_NUMBER_FLOOR_PLATFORM = "2027.10";

export interface AutoNumberOptions {
  scopeKey: string;
  codeTemplate: string;
  floor?: number | string;
}

const WHOLE_NUMBER = /^(\d+)(\.0+)?$/;
const isTemplate = (text: string): boolean => text.includes("{{") || text.includes("{%");

// Why AgentFlow would refuse this floor, or undefined. The largest floor is Number.MAX_SAFE_INTEGER, the platform's
// MAX_FLOOR, so a floor written as a number is exact. A decimal with a zero fraction is that whole number, as there.
function floorRefusal(floor: unknown): string | undefined {
  if (floor === undefined) return undefined;
  const notWhole = `floor is a whole number of 0 or more, or a template that renders one, such as "{{ input.last_code }}", not ${shown(floor)}`;
  const tooLarge = `floor is at most ${Number.MAX_SAFE_INTEGER}, the largest floor, not ${shown(floor)}`;
  if (typeof floor === "number") {
    if (!Number.isInteger(floor) || floor < 0) return notWhole;
    return floor > Number.MAX_SAFE_INTEGER ? tooLarge : undefined;
  }
  if (typeof floor !== "string") return notWhole;
  if (isTemplate(floor)) return undefined;
  const whole = WHOLE_NUMBER.exec(floor.trim());
  if (!whole) return notWhole;
  return BigInt(whole[1]!) > BigInt(Number.MAX_SAFE_INTEGER) ? tooLarge : undefined;
}

// The next number of the counter `scopeKey` names, formatted by `codeTemplate`, which reads it as `{{ value }}`.
// AgentFlow prefixes the scope with the app's key and lowercases it. `floor`, a whole number or a template that
// renders one, makes the number greater than it: a scope that continues another system's numbering starts after
// that system's highest number.
export function autoNumber(id: string, name: string, options: AutoNumberOptions, settings?: Record<string, unknown>) {
  const where = `auto_number step ${id}`;
  const base = "/parameters";
  checkOptions(where, base, options, ["scopeKey", "codeTemplate", "floor"], [
    wireName("scope_key", "scopeKey"),
    wireName("code_template", "codeTemplate"),
    ["startAt", "write floor, the number the first code comes after, not startAt"],
  ]);
  const { scopeKey, codeTemplate, floor } = options;
  if (!written(scopeKey)) {
    refuse(where, at(base, "scopeKey"), `scopeKey is the template that names the counter, such as "order:{{ year() }}", not ${shown(scopeKey)}`);
  }
  if (!written(codeTemplate)) {
    refuse(where, at(base, "codeTemplate"), `codeTemplate is the template that formats the number, such as "TM-{{ value }}", not ${shown(codeTemplate)}`);
  }
  const refusal = floorRefusal(floor);
  if (refusal !== undefined) refuse(where, at(base, "floor"), refusal);
  return node(id, name, "auto_number", { scopeKey, codeTemplate, ...(floor === undefined ? {} : { floor }) }, settings);
}

// Whether any Auto Number step, at any loop depth, sets a floor.
export function holdsAutoNumberFloor(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const floor = node.node_type === "auto_number" ? node.parameters?.floor : undefined;
    if (floor !== undefined && floor !== null && !(typeof floor === "string" && floor.trim() === "")) found = true;
  }, "");
  return found;
}

export interface IntegrationOptions {
  connection: string;
  operation: "get" | "search" | "upsert";
  objectType: string;
  identityField?: string;
  mappings?: ([string, object] | [string, object, string])[];
  delivery?: "queued" | "inline";
  captureTo?: string;
  associations?: { toObjectType: string; idSource: string }[];
  safeFieldPaths?: string[];
}

const SEARCH_OPERATORS = ["eq", "neq", "contains", "starts_with", "gt", "lt", "known", "unknown"];

// A read or a write on the connection the `connection_ref` parameter `connection` names. A mapping is
// [provider field, binding], and on a search [field, binding, operator] (eq when left out).
export function integration(id: string, name: string, options: IntegrationOptions, settings?: Record<string, unknown>) {
  const where = `integration step ${id}`;
  const base = "/parameters";
  checkOptions(
    where,
    base,
    options,
    ["connection", "operation", "objectType", "identityField", "mappings", "delivery", "captureTo", "associations", "safeFieldPaths"],
    [
      ["provider", "a package names the account with connection: \"<connection_ref parameter>\"; the installer writes the provider"],
      wireName("externalAccountId", "connection"),
    ],
  );
  const { connection, operation, objectType, identityField, mappings, delivery, captureTo, associations, safeFieldPaths } = options;
  if (typeof connection !== "string" || connection === "" || connection.includes("{")) {
    refuse(where, at(base, "connection"), `connection is the key of a connection_ref parameter, such as "erp", not ${shown(connection)}`);
  }
  oneOf(where, at(base, "operation"), "operation", ["get", "search", "upsert"], operation);
  if (typeof objectType !== "string" || objectType === "") refuse(where, at(base, "objectType"), `objectType is the provider's object, such as "vendor", not ${shown(objectType)}`);
  if (operation !== "search" && (typeof identityField !== "string" || identityField === "")) {
    refuse(where, at(base, "identityField"), "a get and an upsert name the field they key on, such as identityField: \"email\"");
  }
  if (delivery !== undefined) {
    if (operation !== "upsert") refuse(where, at(base, "delivery"), "only an upsert has a delivery; a read always answers inside the step");
    oneOf(where, at(base, "delivery"), "delivery", ["queued", "inline"], delivery);
  }
  const written = (mappings ?? []).map((entry, i) => {
    const here = at(at(base, "mappings"), i);
    if (!Array.isArray(entry) || typeof entry[0] !== "string" || !isObject(entry[1])) {
      refuse(where, here, `a mapping is [provider field, ref(...) | tpl(...) | lit(...)], not ${shown(entry)}`);
    }
    const [target, binding, operator] = entry;
    if (operator !== undefined) {
      if (operation !== "search") refuse(where, at(here, "operator"), "only a search compares with an operator; a get and an upsert key on equality");
      oneOf(where, at(here, "operator"), "operator", SEARCH_OPERATORS, operator);
    }
    return { target, ...binding, ...(operator === undefined ? {} : { operator }) };
  });
  // An upsert finds the provider's record by the value it writes to its identity field.
  if (operation === "upsert" && !written.some((m) => m.target === identityField)) {
    refuse(where, at(base, "mappings"), `an upsert maps a value to its identity field ${identityField}: [${shown(identityField)}, ref(...)]`);
  }
  if (captureTo !== undefined && (typeof captureTo !== "string" || !/^(vars|input)\./.test(captureTo))) {
    refuse(where, at(base, "captureTo"), `captureTo is a path under vars. or input., such as "vars.vendor", not ${shown(captureTo)}`);
  }
  return node(id, name, "integration", {
    connection: `\${param:${connection}}`,
    operation,
    objectType,
    ...(identityField === undefined ? {} : { identityField }),
    ...(written.length ? { mappings: written } : {}),
    ...(delivery === undefined ? {} : { delivery }),
    ...(associations === undefined ? {} : { associations }),
    ...(captureTo === undefined ? {} : { captureTo }),
    ...(safeFieldPaths === undefined ? {} : { safeFieldPaths }),
  }, settings);
}

interface RelationshipWriteOptions {
  attributes?: Record<string, object>;
  expectedUpdatedAt?: string | object;
  idempotencyKey?: string | object;
  captureTo?: string;
}

// The value of the relationship's end_match by which a step names the end of a link: the value itself when end_match has
// one field, or each field's value by its key. Each is a context path, or ref(...), tpl(...) or lit(...).
export type RelationshipEndKey = string | object | Record<string, string | object>;

// The link a step writes: the one between two records, or for an update and a retire the one `link` names by its id. A
// create may name its end by `endKey`, and its link then waits while no record has the value.
export type RelationshipOptions = RelationshipWriteOptions &
  (
    | { start: string | object; end: string | object; endKey?: undefined; link?: undefined }
    | { start: string | object; endKey: RelationshipEndKey; end?: undefined; link?: undefined }
    | { link: string | object; start?: undefined; end?: undefined; endKey?: undefined }
  );

export interface RelationshipFilter {
  field: string;
  op: string;
  value?: unknown;
}

// What a find asks of the links it returns: at least one of `start`, `end`, `endKey` and `link`. `endKey` stands in
// place of `end`; each of the others reads one id or a list of ids.
export interface RelationshipFindOptions {
  start?: string | object;
  end?: string | object;
  endKey?: RelationshipEndKey;
  link?: string | object;
  where?: RelationshipFilter[];
  ended?: "exclude" | "include" | "only";
  sort?: string;
  dir?: "asc" | "desc";
  limit?: number;
  captureTo?: string;
}

const isBinding = (value: unknown): value is Record<string, unknown> =>
  isObject(value) && ["reference", "template", "literal"].includes(value.kind as string);

// Whether a binding holds nothing to resolve, which AgentFlow reads as a member nobody bound. Mirrors
// FieldBinding::is_empty in backend/crates/reflexify-workflows/src/nodes/binding.rs.
const isBlank = (binding: Record<string, unknown>): boolean =>
  !(binding.kind === "literal" && binding.valueJson !== undefined) && String(binding.value ?? "").trim() === "";

const RELATIONSHIP_WRITES = ["attributes", "expectedUpdatedAt", "idempotencyKey"] as const;
const RELATIONSHIP_FINDS = ["where", "ended", "sort", "dir", "limit"] as const;
// Mirrors FilterOp in backend/crates/reflexify-workflows/src/nodes/entity_record.rs: a step whose operator AgentFlow
// does not know cannot be read when it runs.
const FILTER_OPERATORS = [
  "eq", "ne", "gt", "gte", "lt", "lte", "contains", "not_contains", "starts_with", "ends_with", "in", "not_in",
  "between", "within", "range_any", "is_empty", "is_not_empty",
];

// The settings of a find that are not what AgentFlow does without them.
function findSettings(where: string, base: string, { where: filters, ended, sort, dir, limit }: RelationshipFindOptions): Record<string, unknown> {
  const p: Record<string, unknown> = {};
  if (filters !== undefined) {
    const here = at(base, "where");
    if (!Array.isArray(filters)) refuse(where, here, `a list of flt(attribute, operator, value), not ${shown(filters)}`);
    filters.forEach((filter: unknown, i: number) => {
      const pointer = at(here, i);
      if (!isObject(filter)) refuse(where, pointer, `flt(attribute, operator, value), not ${shown(filter)}`);
      onlyMembers(filter, CONFIG_MEMBERS.filter!, where, pointer);
      if (typeof filter.field !== "string" || filter.field.trim() === "") refuse(where, at(pointer, "field"), `an attribute of the relationship, not ${shown(filter.field)}`);
      oneOf(where, at(pointer, "op"), "op", FILTER_OPERATORS, filter.op);
      const empty = filter.op === "is_empty" || filter.op === "is_not_empty";
      if (!(empty && filter.value === undefined) && !isBinding(filter.value)) refuse(where, at(pointer, "value"), `ref(...), tpl(...) or lit(...), not ${shown(filter.value)}`);
      if (filter.op === "within") {
        const { kind, value, valueJson = value } = filter.value as Record<string, unknown>;
        if (kind !== "literal" || typeof valueJson !== "string" || !windowIsValid(valueJson.trim())) {
          refuse(where, at(pointer, "value"), `within takes a date window written out, such as lit("this_month") or lit("last_30_days")`);
        }
      }
    });
    if (filters.length) p.where = filters;
  }
  if (ended !== undefined) oneOf(where, at(base, "ended"), "ended", ["exclude", "include", "only"], ended);
  if (ended !== undefined && ended !== "exclude") p.ended = ended;
  if (sort !== undefined && (typeof sort !== "string" || sort.trim() === "")) refuse(where, at(base, "sort"), `"updated_at", "created_at" or an attribute of the relationship, not ${shown(sort)}`);
  if (sort !== undefined && sort !== "updated_at") p.sort = sort;
  if (dir !== undefined) oneOf(where, at(base, "dir"), "dir", ["asc", "desc"], dir);
  if (dir === "asc") p.dir = dir;
  if (limit !== undefined && !(Number.isInteger(limit) && limit >= 1 && limit <= SEARCH_LIMIT_MAX)) {
    refuse(where, at(base, "limit"), `a find returns from 1 to ${SEARCH_LIMIT_MAX} links, not ${shown(limit)}; its total counts them all`);
  }
  if (limit !== undefined) p.limit = limit;
  return p;
}

// Creates, updates or retires a link of the relationship `key`, or finds and counts links and writes nothing. `key` is
// the key of a file of relationships/. A string option is a context path; anything else is ref(...), tpl(...) or
// lit(...). `endKey` names an end by the value of the relationship's end_match in place of `end`, on a create and a
// find: the value, or an object by field. An update between two records writes every attribute anew; one by `link` writes only those it binds.
// `attributes: {}` writes the empty list the designer saves.
export function relationship(id: string, name: string, key: string, operation: "find", options: RelationshipFindOptions, settings?: Record<string, unknown>): ReturnType<typeof node>;
export function relationship(id: string, name: string, key: string, operation: "create" | "update" | "retire", options: RelationshipOptions, settings?: Record<string, unknown>): ReturnType<typeof node>;
export function relationship(id: string, name: string, key: string, operation: string, options: RelationshipOptions | RelationshipFindOptions, settings?: Record<string, unknown>) {
  const where = `relationship step ${id}`;
  const base = "/parameters";
  const finds = operation === "find";
  checkOptions(
    where, base, options,
    ["start", "end", "endKey", "link", ...(finds ? RELATIONSHIP_FINDS : RELATIONSHIP_WRITES), "captureTo"],
    (finds ? RELATIONSHIP_WRITES : RELATIONSHIP_FINDS).map((member) => [member, finds ? "a find writes nothing" : "only a find takes it"]),
  );
  const reference = `\${relationship:${key}}`;
  if (relationshipReference(reference) === undefined) refuse(where, at(base, "relationshipTypeKey"), `the key of a relationship of the package, such as "case_contact", not ${shown(key)}`);
  oneOf(where, at(base, "operation"), "operation", ["create", "update", "retire", "find"], operation);
  const { attributes, expectedUpdatedAt, idempotencyKey, captureTo } = options as RelationshipWriteOptions;
  const bound = (member: string, value: unknown): object => {
    const here = at(base, member);
    if (typeof value === "string" && value.trim() !== "" && !value.includes("{")) return ref(value);
    if (!isBinding(value)) refuse(where, here, `a context path such as "subject.record_id", ref(...), tpl(...) or lit(...), not ${shown(value)}`);
    return value;
  };
  const named = (member: "start" | "end" | "link"): object => {
    const binding = bound(member, options[member]) as Record<string, unknown>;
    if (isBlank(binding)) refuse(where, at(base, member), "names no record: leave it out, or bind it");
    if (!finds && Array.isArray(binding.valueJson)) refuse(where, at(base, member), `takes one id, not a list: only a find reads a list of ids, so ${operation} the links one at a time, in a For Each`);
    return binding;
  };
  // One entry of `endKey`: the value a field has.
  const valued = (value: unknown, here: string): object => {
    const binding = typeof value === "string" && value.trim() !== "" && !value.includes("{") ? ref(value) : value;
    if (!isBinding(binding) || isBlank(binding)) refuse(where, here, `a context path such as "input.number", ref(...), tpl(...) or lit(...), not ${shown(value)}`);
    if (Array.isArray(binding.valueJson)) refuse(where, here, "takes one value, not a list");
    return binding;
  };
  const keyed = (endKey: unknown): object[] => {
    const here = at(base, "endKey");
    if (!isObject(endKey) || isBinding(endKey)) return [{ value: valued(endKey, here) }];
    if (Object.keys(endKey).length === 0) refuse(where, here, "names no field: leave it out, or give each field of the end_match its value");
    return Object.entries(endKey).map(([field, value]) => ({ field, value: valued(value, at(here, field)) }));
  };
  if (options.endKey !== undefined) {
    if (operation === "update" || operation === "retire") refuse(where, at(base, "endKey"), `${operation === "update" ? "an update" : "a retire"} names the link: pass link, which a find returns as id`);
    if (options.end !== undefined) refuse(where, at(base, "endKey"), "stands in place of end: leave end out");
    if (idempotencyKey !== undefined && !finds) refuse(where, at(base, "idempotencyKey"), "a link that names its end by a value is found again by that value: leave idempotencyKey out");
  }
  if (options.link !== undefined && !finds) {
    if (operation === "create") refuse(where, at(base, "link"), "a create makes a new link between start and end: only an update, a retire and a find name one by its id");
    if (options.start !== undefined || options.end !== undefined) refuse(where, at(base, "link"), "names the link in place of its two records: leave start and end out");
  }
  if (finds && options.start === undefined && options.end === undefined && options.endKey === undefined && options.link === undefined) {
    refuse(where, at(base, "start"), "a find names a start, an end or a link");
  }
  if (operation === "retire" && isObject(attributes) && Object.keys(attributes).length) refuse(where, at(base, "attributes"), "a retire writes no attributes");
  if (operation === "create" && expectedUpdatedAt !== undefined) refuse(where, at(base, "expectedUpdatedAt"), "only an update and a retire compare it with the link");
  if (attributes !== undefined && !isObject(attributes)) refuse(where, at(base, "attributes"), `an object of attribute key to ref(...), tpl(...) or lit(...), not ${shown(attributes)}`);
  const written = Object.entries(attributes ?? {}).map(([attribute, value]) => {
    if (!isBinding(value)) refuse(where, at(at(base, "attributes"), attribute), `ref(...), tpl(...) or lit(...), not ${shown(value)}`);
    return { attribute, value };
  });
  if (captureTo !== undefined && (typeof captureTo !== "string" || !/^(vars|input)\../.test(captureTo))) {
    refuse(where, at(base, "captureTo"), `captureTo is a path under vars. or input., such as "vars.link", not ${shown(captureTo)}`);
  }
  const byEnds = !finds && options.link === undefined;
  return node(id, name, "entity_relationship", {
    operation,
    relationshipTypeKey: reference,
    ...(byEnds || options.start !== undefined ? { startRecord: named("start") } : {}),
    ...(options.endKey !== undefined ? { endKey: keyed(options.endKey) } : byEnds || options.end !== undefined ? { endRecord: named("end") } : {}),
    ...(options.link === undefined ? {} : { link: named("link") }),
    ...(finds ? findSettings(where, base, options as RelationshipFindOptions) : {}),
    ...(attributes === undefined ? {} : { attributes: written }),
    ...(expectedUpdatedAt === undefined ? {} : { expectedUpdatedAt: bound("expectedUpdatedAt", expectedUpdatedAt) }),
    ...(idempotencyKey === undefined ? {} : { idempotencyKey: bound("idempotencyKey", idempotencyKey) }),
    ...(captureTo === undefined ? {} : { captureTo }),
  }, settings);
}

export type NotifySource =
  | { type: "field"; path: string }
  | { type: "user"; user_id: string }
  | { type: "group"; group_id: string }
  | { type: "initiator" };

// The first platform month whose builds read a package's notification kinds and its Notify steps.
export const NOTIFICATIONS_PLATFORM = "2026.11";

export const recipient = {
  field: (path: string): NotifySource => ({ type: "field", path }),
  user: (paramKey: string): NotifySource => ({ type: "user", user_id: `\${param:${paramKey}}` }),
  group: (paramKey: string): NotifySource => ({ type: "group", group_id: `\${param:${paramKey}}` }),
  initiator: (): NotifySource => ({ type: "initiator" }),
};

export const notify = (id: string, name: string, notification: string, recipients: NotifySource[], options: { except?: NotifySource[] } = {}) =>
  node(id, name, "notify", { notification, recipients, except: options.except ?? [] });

// The first platform month whose builds run a Message step.
export const MESSAGE_PLATFORM = "2027.08";

// A file a Message step sends: one an upstream Document step rendered, or every file the path's value holds.
export type MessageAttachment = { nodeId: string; documentId: string; format?: "docx" | "pdf" } | { fromExpr: string };

export interface MessageOptions {
  connection: string;
  channelThread?: string;
  conversation?: string;
  draft?: string;
  answers?: string;
  to?: string;
  text?: string;
  choices?: MessageChoice[];
  attachments?: MessageAttachment[];
  typing?: boolean;
  author?: MessageAuthor;
  authorDisplay?: string;
  cc?: string;
  subject?: string;
  replyTo?: string;
  channel?: MessageChannel;
}

// The first platform month whose builds record email as message.* on the email channel and send a Message step on
// an email connection with its cc, subject, replyTo and channel. An older build records email as email.*, so a
// message.* trigger on an email connection never starts there, and it drops the four members.
export const EMAIL_CHANNEL_PLATFORM = "2028.02";

// The channels a Message step's `channel` may name: every channel of the message contract but chat, which a message to
// `to` never opens.
export type MessageChannel = "email" | "sms" | "whatsapp" | "messenger" | "slack" | "teams" | "voice" | "webhook";
const MESSAGE_CHANNELS: readonly MessageChannel[] = ["email", "sms", "whatsapp", "messenger", "slack", "teams", "voice", "webhook"];

const literalTemplate = (value: string): boolean => !value.includes("{{") && !value.includes("{%");

// Whether a Reply-To written out is one mailbox, as AgentFlow's Email step and Message step read it: an address, or a
// display name and an address in angle brackets, whose local part has no stray dot and whose domain has a dot and is
// not an address literal. A list, or anything outside the brackets that could be a second address, is not.
export function isOneMailbox(value: string): boolean {
  const typed = value.trim();
  const open = typed.lastIndexOf("<");
  const bracketed = typed.endsWith(">") && open >= 0;
  const address = bracketed ? typed.slice(open + 1, -1) : typed;
  const display = bracketed ? typed.slice(0, open).replace(/"(?:[^"\\]|\\.)*"/g, "") : "";
  if (/[<>@,;]/.test(display)) return false;
  const parts = address.split("@");
  if (parts.length !== 2 || /\s/.test(address)) return false;
  const [local, domain] = parts as [string, string];
  if (local === "" || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  return domain.includes(".") && !domain.startsWith("[") && !domain.startsWith(".") && !domain.endsWith(".") && !domain.includes("..");
}

// Who a chat connection's log says wrote the message. On email `author` sets Auto-Submitted (auto-replied for agent,
// auto-generated for system, none for person); other connections read neither author nor authorDisplay.
export type MessageAuthor = "agent" | "person" | "system";
const MESSAGE_AUTHORS: readonly MessageAuthor[] = ["agent", "person", "system"];

const written = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// One message on the messaging connection the `connection_ref` parameter `connection` names (category messaging): a
// reply on `channelThread`, such as "{{ trigger.channel_thread_id }}", a reply on the channel thread of a conversation
// record bound to a channel, `conversation`, such as "{{ subject.record_id }}", which the platform also writes into
// that conversation, or, with no thread yet, a message to `to` (an address, an E.164 number or a handle, as a
// template; on a chat app, such as Slack, a channel's id, and each send opens a new thread there). `text` is a template; a message carries text, attachments or both, or with `typing: true` neither, which
// only shows the customer that a reply is being written. `draft` names a draft reply of `conversation` that the send
// turns into the reply, its body the text unless `text` says otherwise. `answers` names the Agent step whose answer
// the reply sends, when `text` reaches the step through another step. `choices` are up to five short answers `text` offers:
// buttons where the channel has them, else a list below the text. They do not pause the run; the answer is the next message.
export function message(id: string, name: string, options: MessageOptions, settings?: Record<string, unknown>) {
  const where = `message step ${id}`;
  const base = "/parameters";
  checkOptions(
    where,
    base,
    options,
    [
      "connection", "channelThread", "conversation", "draft", "answers", "to", "text", "choices", "attachments", "typing", "author", "authorDisplay",
      "cc", "subject", "replyTo", "channel",
    ],
    [
      ["thread", renamedThread("thread", "channelThread")],
      ["provider", "a package names the connection with connection: \"<connection_ref parameter>\"; the installer writes its provider and account"],
      wireName("externalAccountId", "connection"),
    ],
  );
  const { connection, channelThread, conversation, draft, answers, to, text, choices, attachments, typing, author, authorDisplay, cc, subject, replyTo, channel } = options;
  if (typeof connection !== "string" || connection === "" || connection.includes("{")) {
    refuse(where, at(base, "connection"), `connection is the key of a connection_ref parameter of category messaging, such as "chat", not ${shown(connection)}`);
  }
  const templates = [
    ["channelThread", channelThread], ["conversation", conversation], ["draft", draft], ["to", to], ["text", text], ["authorDisplay", authorDisplay],
    ["cc", cc], ["subject", subject], ["replyTo", replyTo],
  ] as const;
  for (const [member, value] of templates) {
    if (value !== undefined && typeof value !== "string") refuse(where, at(base, member), `${member} is a template string, not ${shown(value)}`);
  }
  const places = (["channelThread", "conversation", "to"] as const).filter((member) => written(options[member]));
  if (places.length === 0) {
    refuse(
      where,
      at(base, "channelThread"),
      "a Message step replies on a channel thread, such as channelThread: \"{{ trigger.channel_thread_id }}\", on a conversation bound to a channel, such as conversation: \"{{ subject.record_id }}\", or sends to someone with to",
    );
  }
  if (places.length > 1) {
    refuse(where, at(base, places[1]!), `${places[0]} and ${places[1]} both say where the message goes, which AgentFlow refuses (message.recipient_ambiguous): keep one of channelThread, conversation and to`);
  }
  if (written(draft) && !written(conversation)) {
    refuse(where, at(base, "draft"), "draft is a draft reply of the conversation the step replies on, which AgentFlow refuses without one (message.draft_without_conversation): set conversation, such as \"{{ subject.record_id }}\"");
  }
  if (answers !== undefined && (typeof answers !== "string" || !/^[^\s{}]+$/.test(answers))) {
    refuse(where, at(base, "answers"), `answers is the id of the Agent step whose answer the reply sends, such as "answer", not ${shown(answers)}`);
  }
  if (attachments !== undefined && !Array.isArray(attachments)) refuse(where, at(base, "attachments"), `attachments is a list, not ${shown(attachments)}`);
  if (typing !== undefined && typeof typing !== "boolean") refuse(where, at(base, "typing"), `typing is true or false, not ${shown(typing)}`);
  if (!written(text) && !attachments?.length && !typing && !written(draft)) {
    refuse(where, at(base, "text"), "a Message step sends text, an attachment or both, or with typing: true only shows that a reply is being written");
  }
  checkMessageChoices(where, base, id, options);
  if (author !== undefined && !MESSAGE_AUTHORS.includes(author)) {
    refuse(where, at(base, "author"), `author is "agent", "person" or "system", not ${shown(author)}`);
  }
  if (channel !== undefined && (typeof channel !== "string" || (channel.trim() !== "" && !MESSAGE_CHANNELS.includes(channel.trim() as MessageChannel)))) {
    refuse(where, at(base, "channel"), `channel is the channel a message to \`to\` opens, one of ${MESSAGE_CHANNELS.join(", ")}, which AgentFlow refuses otherwise (message.params_invalid), not ${shown(channel)}`);
  }
  const emailTo = typeof to === "string" && literalTemplate(to) && to.includes("@") && (channel === undefined || channel.trim() === "" || channel.trim() === "email");
  if (emailTo && !isOneMailbox(to)) {
    refuse(
      where,
      at(base, "to"),
      `${shown(to)} reads as an email address and is not one mailbox, which AgentFlow refuses (message.to_invalid): write one address, ` +
        `such as "ada@example.com" or "Ada <ada@example.com>", or, for a handle, name the step's channel, such as teams or slack`,
    );
  }
  if (typeof replyTo === "string" && replyTo.trim() !== "" && literalTemplate(replyTo) && !isOneMailbox(replyTo)) {
    refuse(where, at(base, "replyTo"), `replyTo is one email address, such as "support+{{ subject.record_id }}@acme.example", which AgentFlow refuses otherwise (message.reply_to_invalid), not ${shown(replyTo)}`);
  }
  return node(id, name, "message", {
    connection: `\${param:${connection}}`,
    ...(channelThread === undefined ? {} : { channelThread }),
    ...(conversation === undefined ? {} : { conversation }),
    ...(draft === undefined ? {} : { draft }),
    ...(answers === undefined ? {} : { answers }),
    ...(to === undefined ? {} : { to }),
    text: text ?? "",
    ...(choices?.length ? { choices } : {}),
    ...(attachments?.length ? { attachments } : {}),
    ...(typing ? { typing } : {}),
    ...(author === undefined ? {} : { author }),
    ...(authorDisplay === undefined ? {} : { authorDisplay }),
    ...(cc === undefined ? {} : { cc }),
    ...(subject === undefined ? {} : { subject }),
    ...(replyTo === undefined ? {} : { replyTo }),
    ...(channel === undefined ? {} : { channel }),
  }, settings);
}

// Whether any step, at any loop depth, is a Message step that names cc, subject, replyTo or channel, which a build
// before EMAIL_CHANNEL_PLATFORM drops.
export function holdsEmailMessageMembers(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const p = node.parameters;
    if (node.node_type === "message" && isObject(p) && ["cc", "subject", "replyTo", "channel"].some((member) => p[member] != null)) found = true;
  }, "");
  return found;
}

// Whether any step, at any loop depth, is a Message step.
export function holdsMessage(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    if (node.node_type === "message") found = true;
  }, "");
  return found;
}

// Whether any step, at any loop depth, is a Message step that names a conversation, a draft or the Agent step it
// answers, an Agent step that reads the conversation through the trigger's channel thread, or an Entity Record step
// that links its record to a channel thread: a build before CONVERSATION_CHANNEL_PLATFORM drops each.
export function holdsConversationReply(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const p = node.parameters;
    if (!isObject(p)) return;
    if (node.node_type === "message" && ["conversation", "draft", "answers"].some((member) => p[member] != null)) found = true;
    if (node.node_type === "agent" && isObject(p.conversation) && p.conversation.channelThread != null) found = true;
    if (node.node_type === "entity_record" && typeof p.channelThread === "string" && p.channelThread.trim() !== "") found = true;
  }, "");
  return found;
}

// The first platform month whose builds read the channel thread by its new names: a Message step's channelThread,
// trigger.channel_thread_id, workflow.sender.channel_thread_id, a Message step's output channel_thread_id and channel,
// and a message trigger's properties.channel_thread_id; and the thread a new one continues,
// trigger.continues_channel_thread_id. An older build drops the member and reads null for the paths.
export const CHANNEL_THREAD_PLATFORM = "2028.02";

const renamedThread = (old: string, now: string): string =>
  `${old} is the channel thread's old name, which AgentFlow's lint refuses (channel_thread_renamed): write ${now}`;

// The ids of a graph's Message steps, at any loop depth.
function messageStepIds(graph: unknown): string[] {
  const ids: string[] = [];
  eachNode(graph, (node) => {
    if (node.node_type === "message" && typeof node.id === "string") ids.push(node.id);
  }, "");
  return ids;
}

// Each old name of the channel thread a workflow may read, as matched on a path with its subscripts erased and as a
// refusal shows it with its new name, and the new names alone as matched, the thread a new one continues among them.
function threadNames(steps: string[]): { renames: [read: string, old: string, now: string][]; added: string[] } {
  const parents: [read: string, shown: string][] = [
    ["trigger.", "trigger."],
    ["workflow.sender.", "workflow.sender."],
    ["trigger.events.", "trigger.events[i]."],
    ...steps.map((id): [string, string] => [`nodes.${id}.output.`, `nodes.${id}.output.`]),
  ];
  return {
    renames: parents.map(([read, shown]) => [`${read}thread_id`, `${shown}thread_id`, `${shown}channel_thread_id`]),
    added: [
      ...parents.map(([read]) => `${read}channel_thread_id`),
      "trigger.continues_channel_thread_id",
      "trigger.events.continues_channel_thread_id",
      ...steps.map((id) => `nodes.${id}.output.channel`),
    ],
  };
}

// Every string of `value` with its pointer. Member names are not visited.
function eachString(value: unknown, visit: (text: string, pointer: string) => void, pointer: string): void {
  if (typeof value === "string") visit(value, pointer);
  else if (Array.isArray(value)) value.forEach((item, i) => eachString(item, visit, at(pointer, i)));
  else if (isObject(value)) for (const [key, item] of Object.entries(value)) eachString(item, visit, at(pointer, key));
}

// An expression as AgentFlow's lint reads its paths: a quoted subscript is a member, every other subscript is erased,
// and every other quoted string is no path.
const plainPaths = (expr: string): string =>
  withoutSubscripts(withoutStrings(expr.replace(/\[\s*(['"])(\w+)\1\s*\]/g, ".$2")));

// `text` with each quoted string, its backslash escapes honoured, replaced by '', in one pass. A quote that never
// closes leaves every later quote of its kind open too, so it is not tried again.
function withoutStrings(text: string): string {
  let out = "";
  let from = 0;
  const open = { "'": true, '"': true };
  for (let i = 0; i < text.length; i++) {
    const quote = text[i];
    if ((quote !== "'" && quote !== '"') || !open[quote]) continue;
    let end = i + 1;
    while (end < text.length && text[end] !== quote) end += text[end] === "\\" ? 2 : 1;
    if (end >= text.length) {
      open[quote] = false;
      continue;
    }
    out += `${text.slice(from, i)}''`;
    from = end + 1;
    i = end;
  }
  return out + text.slice(from);
}

// `text`, its string literals already erased, with each bracketed span erased through the `]` that matches its `[`, the
// brackets, parentheses and braces inside it counted. A `[` that never closes leaves the rest as it is.
function withoutSubscripts(text: string): string {
  let out = "";
  let from = 0;
  for (;;) {
    const open = text.indexOf("[", from);
    if (open < 0) return out + text.slice(from);
    let depth = 0;
    let close = open;
    for (; close < text.length; close++) {
      if ("([{".includes(text[close]!)) depth++;
      else if (")]}".includes(text[close]!) && --depth === 0) break;
    }
    if (close >= text.length) return out + text.slice(from);
    out += text.slice(from, open);
    from = close + 1;
  }
}

// A block of a template and the names it binds: a name bound to a path reads as that path, and one bound to null reads
// as nothing, hiding the same name bound further out. A set inside a passing block binds in the scope around it, so a
// passing block binds no name of its own.
type Scope = { block: string; names: Set<string>; passing: boolean };

// What a member of a name bound to nothing is rewritten to: no name the matcher looks for can follow it.
const UNBOUND = "\u0000";
const BLOCK_TAG = /^\s*(for|if|with|macro|call|filter|block|autoescape|set|elif|else|end(?:for|if|with|macro|call|filter|block|autoescape|set))\b([\s\S]*)$/;

// `text` split at each comma outside parentheses and braces, its string literals and subscripts already erased: a square
// bracket left after the erase is unbalanced, so it is not counted.
function topLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if ("({".includes(c)) depth++;
    else if (")}".includes(c)) depth--;
    else if (c === "," && depth === 0) {
      parts.push(text.slice(from, i));
      from = i + 1;
    }
  }
  parts.push(text.slice(from));
  return parts;
}

// Where `text` first assigns with `=` outside parentheses and braces, `==`, `!=`, `<=` and `>=` aside, or -1.
function assignAt(text: string): number {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if ("({".includes(c)) depth++;
    else if (")}".includes(c)) depth--;
    else if (c === "=" && depth === 0 && text[i + 1] !== "=" && !"=!<>".includes(text[i - 1] ?? " ")) return i;
  }
  return -1;
}

// The names an assignment target binds: `a`, `a, b` or `(a, b)`. A namespace's `ns.n` binds none.
const targetNames = (target: string): string[] => (/^[\w\s,()]*$/.test(target) ? [...target.matchAll(/\w+/g)].map((m) => m[0]) : []);

// The names a parenthesised parameter list binds: `a, b=x` binds a and b.
function parameters(list: string): string[] {
  return topLevel(list).flatMap((part) => {
    const at = assignAt(part);
    return targetNames(at < 0 ? part : part.slice(0, at));
  });
}

// Where the parenthesis or brace opened at `open` closes, or -1.
function closing(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if ("({".includes(text[i]!)) depth++;
    else if (")}".includes(text[i]!) && --depth === 0) return i;
  }
  return -1;
}

// A template's tags as minijinja's lexer finds them, each with its whitespace control taken off: comments and raw
// blocks dropped, and a string literal never ending a tag. Null when the template does not lex.
function templateTags(text: string): { body: string; statement: boolean }[] | null {
  const tags: { body: string; statement: boolean }[] = [];
  const opener = /\{[{%#]/g;
  let i = 0;
  for (;;) {
    opener.lastIndex = i;
    const start = opener.exec(text)?.index;
    if (start === undefined) return tags;
    const kind = text[start + 1];
    if (kind === "#") {
      const end = text.indexOf("#}", start + 2);
      if (end < 0) return null;
      i = end + 2;
      continue;
    }
    const close = kind === "{" ? "}}" : "%}";
    let j = start + 2;
    while (j < text.length && !text.startsWith(close, j)) {
      const quote = text[j];
      if (quote === "'" || quote === '"') {
        for (j++; j < text.length && text[j] !== quote; j++) if (text[j] === "\\") j++;
        if (j >= text.length) return null;
      }
      j++;
    }
    if (j >= text.length) return null;
    const body = text.slice(start + 2, j).replace(/^[+-]/, "").replace(/[+-]$/, "");
    i = j + 2;
    if (kind === "%" && /^\s*raw\s*$/.test(body)) {
      const end = /\{%[+-]?\s*endraw\s*[+-]?%\}/.exec(text.slice(i));
      if (!end) return null;
      i += end.index + end[0].length;
      continue;
    }
    tags.push({ body, statement: kind === "%" });
  }
}

// What AgentFlow's lint reads a string's paths in: a template's {{ }} and {% %}, a loop's variable read as the path it
// walks while minijinja's scoping binds it, or else the whole string as one path when it holds no whitespace, so prose
// that names a path is not judged. A template that does not lex, or whose block tags do not match, reads nothing.
function pathText(text: string): { text: string; bare: boolean } {
  if (!text.includes("{{") && !text.includes("{%")) {
    const bare = text.trim();
    return { text: /\s/.test(bare) ? "" : plainPaths(bare), bare: true };
  }
  const unreadable = { text: "", bare: false };
  const tags = templateTags(text);
  if (!tags) return unreadable;
  const scopes: Scope[] = [{ block: "root", names: new Set(), passing: false }];
  // Each name's bindings, innermost last, each with the depth of the scope that holds it.
  const bindings = new Map<string, { depth: number; path: string | null }[]>();
  const bind = (depth: number, name: string, path: string | null = null) => {
    let stack = bindings.get(name);
    if (!stack) bindings.set(name, (stack = []));
    const innermost = stack[stack.length - 1];
    if (innermost?.depth === depth) innermost.path = path;
    else {
      stack.push({ depth, path });
      scopes[depth]!.names.add(name);
    }
  };
  const push = (block: string, passing = false): number => scopes.push({ block, names: new Set(), passing }) - 1;
  const unbind = (scope: Scope) => {
    for (const name of scope.names) bindings.get(name)!.pop();
    scope.names.clear();
  };
  const assigning = (): number => {
    let depth = scopes.length - 1;
    while (scopes[depth]!.passing) depth--;
    return depth;
  };
  // Each bound name's members in `expr` rewritten to its path, or to UNBOUND, by the innermost scope that binds it.
  const bound = (expr: string): string =>
    expr.replace(/(?<![\w.])(\w+)\./g, (whole, name: string) => {
      const stack = bindings.get(name);
      const innermost = stack?.[stack.length - 1];
      return innermost ? `${innermost.path ?? UNBOUND}.` : whole;
    });
  const read: string[] = [];
  for (const { body, statement } of tags) {
    const expr = plainPaths(body);
    const tag = statement ? BLOCK_TAG.exec(expr) : null;
    if (!tag) {
      read.push(bound(expr));
      continue;
    }
    const [, keyword, rest] = tag as unknown as [string, string, string];
    const top = scopes[scopes.length - 1]!;
    if (keyword === "for") {
      const at = /\bin\b/.exec(rest);
      const targets = at ? targetNames(rest.slice(0, at.index)) : [];
      if (!at || targets.length === 0) return unreadable;
      const tail = rest.slice(at.index + 2);
      const split = /\b(?:if|recursive)\b/.exec(tail);
      const iterable = split ? tail.slice(0, split.index) : tail;
      const walked = /^\s*([\w.]+)\s*$/.exec(iterable)?.[1];
      const resolved = walked === undefined ? "" : bound(`${walked}.`).slice(0, -1);
      const single = targets.length === 1 && !rest.slice(0, at.index).includes(",");
      const path = single && /^[\w.]+$/.test(resolved) ? resolved : null;
      read.push(bound(iterable));
      const depth = push("for");
      for (const target of targets) bind(depth, target, path);
      if (split) read.push(bound(tail.slice(split.index)));
    } else if (keyword === "with") {
      const depth = push("with");
      for (const part of topLevel(rest)) {
        const at = assignAt(part);
        if (at < 0) return unreadable;
        read.push(bound(part.slice(at + 1)));
        for (const name of targetNames(part.slice(0, at))) bind(depth, name);
      }
    } else if (keyword === "macro") {
      const name = /^\s+(\w+)\s*\(/.exec(rest);
      const end = rest.lastIndexOf(")");
      if (!name || end < name[0].length) return unreadable;
      bind(assigning(), name[1]!);
      const list = rest.slice(name[0].length, end);
      const depth = push("macro");
      for (const parameter of [...parameters(list), "caller"]) bind(depth, parameter);
      read.push(bound(list));
    } else if (keyword === "call") {
      const open = rest.search(/\S/);
      const end = rest[open] === "(" ? closing(rest, open) : -1;
      if (rest[open] === "(" && end < 0) return unreadable;
      const list = end < 0 ? "" : rest.slice(open + 1, end);
      const call = end < 0 ? rest : rest.slice(end + 1);
      if (!/\)\s*$/.test(call)) return unreadable;
      read.push(bound(call));
      const depth = push("call");
      for (const parameter of [...parameters(list), "caller"]) bind(depth, parameter);
      read.push(bound(list));
    } else if (keyword === "set") {
      const at = assignAt(rest);
      const target = at < 0 ? rest.split("|")[0]! : rest.slice(0, at);
      const subscripted = at >= 0 && body.slice(0, body.indexOf("=")).includes("[");
      if (subscripted || !/^(?:[\w\s,()]*|\s*\w+\.\w+\s*)$/.test(target)) return unreadable;
      read.push(bound(at < 0 ? rest : rest.slice(at + 1)));
      const depth = assigning();
      for (const name of targetNames(target)) bind(depth, name);
      if (at < 0) push("set", true);
    } else {
      read.push(bound(expr));
      if (keyword === "if" || keyword === "filter" || keyword === "autoescape") push(keyword, true);
      else if (keyword === "block") push(keyword);
      else if (keyword === "else" || keyword === "elif") {
        if (keyword === "else" && top.block === "for") {
          unbind(top);
          top.passing = true;
        } else if (top.block !== "if") return unreadable;
      } else if (top.block === keyword.slice(3)) unbind(scopes.pop()!); else return unreadable;
    }
  }
  return scopes.length === 1 ? { text: read.join(" "), bare: false } : unreadable;
}

// Whether `text` reads the path `name`, or any of several, or a member of it, behind any number of `scope` prefixes (a
// loop body's `parent.`, an event's `event.`). A bare string is one whole path, so it is read from its start and the
// name must end it or be followed by a member or a subscript.
const escaped = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// A string is asked for many names in a row, so the paths last read are kept for the next ask.
let lastRead: { text: string; paths: { text: string; bare: boolean } } | null = null;
const readsPath = (text: string, name: string | string[], scope: string): boolean => {
  if (lastRead?.text !== text) lastRead = { text, paths: pathText(text) };
  const paths = lastRead.paths;
  const [before, after] = paths.bare ? ["^", "(?=$|[.\\[])"] : ["(?<![\\w.])", "(?![\\w])"];
  const names = (Array.isArray(name) ? name : [name]).map(escaped).join("|");
  if (names === "") return false;
  return new RegExp(`${before}(?:${escaped(scope)})*(?:${names})${after}`).test(paths.text);
};

// Whether a workflow names the channel thread by a name a build before CHANNEL_THREAD_PLATFORM reads as nothing,
// in any string of it, as AgentFlow's lint reads every string of the workflow: its steps, its variables' defaults and
// its schemas alike.
export function holdsChannelThreadNames(workflow: WorkflowSource): boolean {
  const { added } = threadNames(messageStepIds(workflow));
  let found = false;
  eachNode(workflow, (node) => {
    if (node.node_type === "message" && node.parameters?.channelThread != null) found = true;
  }, "");
  eachString(workflow, (text) => {
    if (readsPath(text, added, "parent.")) found = true;
  }, "");
  return found;
}

// AgentFlow's lint refuses the channel thread's old names in any string of a workflow: a Message step's thread, and a
// read of trigger.thread_id, trigger.events[i].thread_id, workflow.sender.thread_id or a Message step's output thread_id.
// A read under an input that copies the event's properties is left to the lint, which sees the workflow's triggers.
function checkChannelThreadNames(workflow: WorkflowSource, where: string): void {
  eachNode(workflow, (node, here) => {
    if (node.node_type === "message" && isObject(node.parameters) && Object.hasOwn(node.parameters, "thread")) {
      refuse(where, at(at(here, "parameters"), "thread"), renamedThread("thread", "channelThread"));
    }
  }, "");
  const { renames } = threadNames(messageStepIds(workflow));
  eachString(workflow, (text, here) => {
    const hit = readsPath(text, renames.map(([read]) => read), "parent.") ? renames.find(([read]) => readsPath(text, read, "parent.")) : undefined;
    if (hit) refuse(where, here, renamedThread(hit[1], hit[2]));
  }, "");
}

// The first platform month whose builds read an Agent step's toolSettings. An older build ignores the member, so a tool
// that needs a verified sender would run there for anyone.
export const TOOL_SETTINGS_PLATFORM = "2027.08";

// Whether any Agent step, at any loop depth, sets toolSettings.
export function holdsToolSettings(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const settings = node.node_type === "agent" ? node.parameters?.toolSettings : undefined;
    if (settings && typeof settings === "object" && Object.keys(settings).length > 0) found = true;
  }, "");
  return found;
}

// An Agent step's toolSettings entry, under the name the model calls the tool by: what the visitor reads while it runs,
// and whom it answers. `private_sender` is `verified_sender` in a private conversation alone.
export type ToolSetting = { label?: string; requires?: "verified_sender" | "private_sender" | "none" };

// The first platform month whose builds may read a tool's `requires: "private_sender"` and write workflow.sender.place.
// An older build refuses both.
export const PRIVATE_SENDER_PLATFORM = "2028.03";

// Whether any Agent step, at any loop depth, has a tool that answers only in private.
export function holdsPrivateSender(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const settings = node.node_type === "agent" ? node.parameters?.toolSettings : undefined;
    if (isObject(settings) && Object.values(settings).some((setting) => isObject(setting) && setting.requires === "private_sender")) found = true;
  }, "");
  return found;
}

// Whether a workflow reads where the message was written, workflow.sender.place, in any string of it.
export function readsSenderPlace(workflow: WorkflowSource): boolean {
  let found = false;
  eachString(workflow, (text) => {
    if (readsPath(text, "workflow.sender.place", "parent.")) found = true;
  }, "");
  return found;
}

// A file an Agent step sends to the model: the files of the message that started the run, one an upstream Document step
// rendered, or every file the path's value holds.
export type AgentFile = { message: true } | MessageAttachment;

// The first platform month whose builds read an Agent step's attachments. An older build ignores the member, so the
// agent would answer as if there were no file.
export const AGENT_FILES_PLATFORM = "2028.03";

// Whether any Agent step, at any loop depth, lists files to send.
export function holdsAgentFiles(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const files = node.node_type === "agent" ? node.parameters?.attachments : undefined;
    if (Array.isArray(files) && files.length > 0) found = true;
  }, "");
  return found;
}

const FILE_ENTRIES = '{ "message": true }, { "fromExpr": "input.<file>" } or { "nodeId", "documentId", "format"? }';

// The steps whose output holds documents by id: publish refuses a document of any other step.
const DOCUMENT_STEPS = ["document", "human", "signature", "call_workflow"];

// What publish refuses of the list (agent.attachments_invalid) and of the steps it names
// (attachment.document_unavailable), and an entry publish would let through that finds no file. Mirrors list_problem and
// document_problems in backend/crates/reflexify-workflows/src/validate/agent_attachments.rs.
function checkAgentFiles(where: string, pointer: string, n: any, nodes: any[], upstream: Set<string>, outer: Around | undefined): void {
  const files: unknown = n.parameters.attachments;
  if (!Array.isArray(files)) refuse(where, pointer, `the files ${n.id} sends are a list, [] for none, of ${FILE_ENTRIES}, not ${shown(files)}`);
  let message = false;
  files.forEach((file: unknown, i: number) => {
    const here = at(pointer, i);
    if (isObject(file) && file.message === true && Object.keys(file).length === 1) {
      if (message) refuse(where, here, `${n.id} lists the message more than once: keep one { "message": true }, which sends every file of it`);
      message = true;
      return;
    }
    const document = isObject(file) && typeof file.nodeId === "string" && typeof file.documentId === "string" && [undefined, "docx", "pdf"].includes(file.format as any);
    if (!isObject(file) || "message" in file || !(document || typeof file.fromExpr === "string")) {
      refuse(where, here, `entry ${i + 1} of the files ${n.id} sends is ${clip(JSON.stringify(file) ?? "nothing")}: write one of ${FILE_ENTRIES}`);
    }
    if (document) {
      members(file, ["nodeId", "documentId", "format"], where, here);
      const from = file.nodeId as string;
      const maker = nodes.find((step) => step.id === from);
      if (!maker) {
        const hint = outer?.ids.includes(from) ? `; a loop's body reads the step around it by path: { "fromExpr": "parent.nodes.${from}.output" }` : "";
        refuse(where, at(here, "nodeId"), `${n.id} sends a file of ${from}, and ${from} is not a step of this graph${hint}`);
      }
      if (!DOCUMENT_STEPS.includes(maker.node_type)) {
        refuse(where, at(here, "nodeId"), `${n.id} sends a document of ${from}, and ${from} (${maker.node_type}) makes no documents: name a Document, Human, Signature or Call step, or list a file ${from} holds by its path, as { "fromExpr" }`);
      }
      if (!upstream.has(from)) refuse(where, at(here, "nodeId"), `${n.id} sends a file of ${from}, but no edge path leads from ${from} to ${n.id}, so ${from} has not run when ${n.id} reads it`);
      return;
    }
    members(file, ["fromExpr"], where, here);
    const written = file.fromExpr as string;
    const fromAt = at(here, "fromExpr");
    const braced = /^\s*\{\{-?([\s\S]*?)-?\}\}\s*$/.exec(written)?.[1];
    const read = (braced ?? written).trim();
    // Empty segments are skipped, as AgentFlow skips them when it resolves a path.
    // A filter finds no file by path, so the path is judged without it.
    const segments = read.split(/[|\s]/)[0]!.split(/[.[]/).filter((segment) => segment !== "");
    const own = segments.findIndex((segment) => segment !== "parent");
    const [root, member] = own < 0 ? [] : segments.slice(own);
    if (root !== "trigger" || !(member === undefined || member === "attachments" || member === "events")) {
      if (braced !== undefined) refuse(where, fromAt, `fromExpr is a path, not a template: write ${shown(read)}`);
      return;
    }
    refuse(
      where,
      fromAt,
      own > 0 || outer
        ? `${n.id} reads ${read}, but a step inside a loop has no message: list the files on an Agent step outside the loop, or loop over the files and list the loop's item, { "fromExpr": "input.<itemAlias>" }`
        : `${n.id} reads ${read}: write { "message": true } for the message's files, since in a grouped run a path reads one message alone`,
    );
  });
}

// The first platform month whose builds read an Agent step's knowledge block and memory.searchTool. An older build drops
// the block, so a step that turned knowledge_search off silently keeps knowledge_search and recalls nothing.
export const KNOWLEDGE_RECALL_PLATFORM = "2027.08";

// Whether any Agent step, at any loop depth, sets knowledge or memory.searchTool.
export function holdsKnowledgeRecall(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    if (node.node_type !== "agent") return;
    const memory = node.parameters?.memory;
    const searchTool = memory && typeof memory === "object" && "searchTool" in memory;
    if ((node.parameters?.knowledge !== undefined && node.parameters?.knowledge !== null) || searchTool) found = true;
  }, "");
  return found;
}

// The first platform month whose builds read an update_each step's expect.each. An older build drops the member, so
// each element's own expectation would go unchecked and a record changed meanwhile would be written over.
export const EXPECT_EACH_PLATFORM = "2027.10";

// Whether any Entity Record step, at any loop depth, sets expect.each.
export function holdsExpectEach(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const each = node.node_type === "entity_record" ? node.parameters?.expect?.each : undefined;
    if (typeof each === "string" && each.trim() !== "") found = true;
  }, "");
  return found;
}

export const edges = (...triples: [string, string, string][]) => triples.map(([id, from, to]) => ({ id, from, to }));

export function upsert(id: string, name: string, entity: string, matchKey: string, body: unknown, options: RecordWriteOptions = {}) {
  const where = `upsert step ${id}`;
  checkOptions(where, "", options, ["destinationUnit", "channelThread"]);
  const { channelThread, destinationUnit } = options;
  const step = node(id, name, "entity_record", {
    operation: "upsert",
    entityId: entity,
    matchBy: "key",
    matchKey,
    body,
    ...destinationOf(where, destinationUnit === undefined ? {} : { destinationUnit }),
  });
  return linked(step, channelThread, where);
}

export function graph(name: string, nodes: { id: string; node_type: string }[], edgeList: unknown[], transaction?: unknown) {
  const g: Record<string, unknown> = {
    schemaVersion: "1.0",
    name,
    start: "start",
    end: nodes.filter((n) => n.node_type === "end").map((n) => n.id),
    nodes,
    edges: edgeList,
  };
  if (transaction) g.transaction = transaction;
  return g;
}

export const workflow = (
  key: string,
  name: string,
  description: string,
  runAs: unknown,
  startAccess: unknown,
  g: unknown,
  inputSchema: unknown = null,
): WorkflowSource => ({
  key,
  name,
  description,
  run_as: runAs,
  start_access: startAccess,
  input_schema: inputSchema,
  output_schema: null,
  graph: g,
});

const DECOMPILABLE = new Set(["==", "!=", "<", "<=", ">", ">=", "!!", "!", "===", "!=="]);

// The literals each strict operator is read back against, as the designer's "is null", "is not null", "is true" and
// "is false". A strict comparison with anything else has no row, so the designer cannot open its Decision.
const STRICT_LITERALS: Record<string, readonly unknown[]> = { "===": [null, true, false], "!==": [null] };

function checkLeaf(where: string, c: any): void {
  const [[op, args]] = Object.entries(c) as [string, any][];
  if (!DECOMPILABLE.has(op!)) {
    throw new Error(`${where}: operator ${op} is not one the designer round-trips; a Decision tests a var with ${[...DECOMPILABLE].join(", ")}, and joins such tests with one and or one or`);
  }
  if (!Array.isArray(args) || !args[0] || !("var" in args[0])) throw new Error(`${where}: compare a var: ${JSON.stringify(c)}`);
  const strict = STRICT_LITERALS[op!];
  if (strict && (args.length !== 2 || !strict.includes(args[1]))) {
    throw new Error(
      `${where}: the designer reads back {"===":[var,null]}, {"!==":[var,null]}, {"===":[var,true]} and {"===":[var,false]}, and no other === or !==: ${JSON.stringify(c)}`,
    );
  }
  if (op !== "!!" && op !== "!" && args[1] && typeof args[1] === "object" && "var" in args[1]) {
    throw new Error(
      `${where}: two vars compared, which the designer cannot show; compute the comparison in a Set Variable step as one template, such as setvar(id, name, [["over", tpl("{{ subject.record.cost > vars.limit }}")]]), and test {"===":[{"var":"vars.over"},true]}: ${JSON.stringify(c)}`,
    );
  }
}

export function checkCondition(where: string, cond: any): void {
  const [[op, args]] = Object.entries(cond) as [string, any][];
  if (op === "and" || op === "or") args.forEach((a: unknown) => checkLeaf(where, a));
  else checkLeaf(where, cond);
}

// Every literal `var` path a JSONLogic condition names, at any depth.
function varPaths(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) for (const item of value) varPaths(item, out);
  else if (value && typeof value === "object") {
    for (const [key, arg] of Object.entries(value)) {
      const path = key === "var" ? (Array.isArray(arg) ? arg[0] : arg) : undefined;
      if (typeof path === "string" && path !== "") out.push(path);
      else varPaths(arg, out);
    }
  }
  return out;
}

// A candidate's fallback is asked when the candidate reaches nobody, so it must name someone: publish refuses a rule
// there (human.assignee_fallback_not_static), a permission candidate's fallback included.
function checkFallbacks(where: string, pointer: string, candidates: unknown): void {
  if (!Array.isArray(candidates)) return;
  candidates.forEach((candidate: unknown, c: number) => {
    const fallback = isObject(candidate) && Array.isArray(candidate.fallback) ? candidate.fallback : [];
    fallback.forEach((backup: unknown, f: number) => {
      if (!isObject(backup) || !["dynamic", "unit", "permission"].includes(backup.kind as string)) return;
      refuse(
        where,
        `${pointer}/${c}/fallback/${f}`,
        `a fallback is a person or a group, never a rule (a ${backup.kind} candidate here), which AgentFlow refuses as human.assignee_fallback_not_static: give a user or group parameter, { kind: "group", id: "\${param:<key>}" }. To ask that rule's people as well, make it a candidate of its own, which is asked beside the others and not only when they reach nobody`,
      );
    });
  });
}

// What publish refuses of a Human step's end condition that the graph alone shows: a step inside a loop's body (its
// run is about the item, not the record), and a read of anything but a top-level field of the run's record. Unlike a
// Decision's, the condition may use any JSONLogic operator: AgentFlow's designer shows it read only.
function checkEndWhen(where: string, n: any, inBody: boolean): void {
  const endWhen = n.parameters?.endWhen;
  if (!endWhen) return;
  if (inBody) throw new Error(`${where}: ${n.id} has an endWhen, which a step inside a For each body cannot have`);
  for (const path of varPaths(endWhen.condition)) {
    const field = /^subject\.record\.([^.[\]]+)$/.exec(path)?.[1];
    if (field === undefined || field === "id" || field === "metadata") {
      throw new Error(`${where}: ${n.id}'s endWhen reads ${path}; an end condition may read only a field of the run's record, as subject.record.<field> (not id or metadata)`);
    }
  }
}

// The first platform month whose builds follow a signing step's decline route; an older one drops it unread.
export const DECLINE_ROUTE_PLATFORM = "2026.11";

const routedEdges = (route: any): string[] => (route?.kind === "branch" && Array.isArray(route.edgeIds) ? route.edgeIds : []);

// A Signature step with a decline route owns those edges, and has exactly one more: the signed path.
function checkSignedPath(where: string, n: any, outbound: Set<string>): void {
  const routed = routedEdges(n.parameters.onDecline);
  for (const e of routed) {
    if (!outbound.has(e)) throw new Error(`${where}: ${n.id} routes a decline to ${e}, which is not an edge leaving it`);
  }
  const signed = [...outbound].filter((e) => !routed.includes(e));
  if (signed.length !== 1) {
    throw new Error(`${where}: ${n.id} (signature) has its decline route ${routed} and ${signed.length} other outbound edges; the signed path is exactly one`);
  }
}

// The step kinds publish admits inside a loop (`loop_kind_allowed` in the engine's execution plan). The others
// repeat a write on a second lap, start runs of their own, or cannot sit inside a loop.
const LOOP_KINDS = [
  "human", "agent", "decision", "document", "email", "webhook", "set_variable", "fork", "join", "extract_text",
  "image", "learn", "entity_relationship", "code", "notify", "message", "entity_record",
];

// The operations an Entity Record step may have inside a loop (`loop_record_operation` in the engine), none of them
// with a conversation check. A lap re-run after a failure repeats its write: an update guarded by `expect` skips the
// second, and a create or a bulk write would repeat.
const LOOP_RECORD_OPERATIONS = ["get", "search", "update"];

// A write checked against a conversation turn is refused inside a loop as well: with its Agent step before the loop,
// every lap after the first finds the write already made from that turn and writes nothing.
const recordOperation = (n: any): string =>
  (n.parameters?.conversationCheck != null ? `${n.parameters?.operation ?? "get"} with a conversation check` : n.parameters?.operation ?? "get");

// Whether a step follows one of several edges on each visit, so an edge it owns is not followed every time.
const chooses = (n: any): boolean =>
  n.node_type === "decision" || n.node_type === "human" || (n.node_type === "signature" && n.parameters?.onDecline?.kind === "branch");

// Tarjan's strongly connected components of the steps `ids` names, the grouping publish finds loops by.
function stronglyConnected(ids: string[], out: Map<string, any[]>): string[][] {
  const inside = new Set(ids);
  let next = 0;
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const held = new Set<string>();
  const groups: string[][] = [];
  const connect = (v: string): void => {
    index.set(v, next);
    low.set(v, next);
    next += 1;
    stack.push(v);
    held.add(v);
    for (const e of out.get(v) ?? []) {
      if (!inside.has(e.to)) continue;
      if (!index.has(e.to)) {
        connect(e.to);
        low.set(v, Math.min(low.get(v)!, low.get(e.to)!));
      } else if (held.has(e.to)) low.set(v, Math.min(low.get(v)!, index.get(e.to)!));
    }
    if (low.get(v) !== index.get(v)) return;
    const group: string[] = [];
    let w: string;
    do {
      w = stack.pop()!;
      held.delete(w);
      group.push(w);
    } while (w !== v);
    groups.push(group);
  };
  for (const id of ids) if (!index.has(id)) connect(id);
  return groups;
}

const cyclic = (ids: string[], out: Map<string, any[]>): boolean =>
  stronglyConnected(ids, out).some((group) => group.length > 1 || (out.get(group[0]!) ?? []).some((e) => e.to === group[0]));

// A loop publish runs: entered at one step, the header, and with no second loop inside it.
function checkLoops(where: string, g: any, ids: string[], out: Map<string, any[]>): void {
  const kinds = new Map<string, string>(g.nodes.map((n: any) => [n.id, n.node_type]));
  for (const group of stronglyConnected(ids, out)) {
    if (!cyclic(group, out)) continue;
    const members = new Set(group);
    const through = ids.filter((id) => members.has(id));
    const named = through.join(", ");
    for (const id of through) {
      const kind = kinds.get(id)!;
      if (!LOOP_KINDS.includes(kind)) {
        throw new Error(
          `${where}: ${id} (${kind}) is inside the loop through ${named}; a loop holds only ${LOOP_KINDS.join(", ")} steps: ` +
            "move it out of the loop, or repeat it over items with a For Each",
        );
      }
      const step = g.nodes.find((n: any) => n.id === id);
      if (kind === "entity_record" && !LOOP_RECORD_OPERATIONS.includes(recordOperation(step))) {
        throw new Error(
          `${where}: ${id} (entity_record ${recordOperation(step)}) is inside the loop through ${named}; a record step in a loop ` +
            `gets, searches or updates one record (${LOOP_RECORD_OPERATIONS.join(", ")}) with no conversation check, since a lap run again after a failure ` +
            "would repeat it: move it out of the loop, or repeat it over items with a For Each",
        );
      }
    }
    const entries = new Set<string>();
    for (const e of g.edges) if (members.has(e.to) && !members.has(e.from)) entries.add(e.to);
    for (const id of through) if (id === g.start || !g.edges.some((e: any) => e.to === id)) entries.add(id);
    if (entries.size !== 1) {
      throw new Error(`${where}: the loop through ${named} is entered at ${through.filter((id) => entries.has(id)).join(", ")}; route every entry through one step`);
    }
    const [header] = entries;
    const forward = new Map<string, any[]>();
    for (const e of g.edges) {
      if (!members.has(e.from) || !members.has(e.to) || e.to === header) continue;
      if (!forward.has(e.from)) forward.set(e.from, []);
      forward.get(e.from)!.push(e);
    }
    if (cyclic(through, forward)) {
      throw new Error(`${where}: the loop through ${named} holds another loop; loops do not nest: flatten them, or repeat over items with a For Each`);
    }
  }
}

// What publish refuses of a Fork/Join region that needs no pairing to see. Publish also pairs each Fork with the
// Join that every arm reaches, and refuses arms that share a step or a Join step that does not run once per arm.
function checkRegions(where: string, g: any, out: Map<string, any[]>): void {
  const byId = new Map<string, any>(g.nodes.map((n: any) => [n.id, n]));
  const reached = (from: string): Set<string> => {
    const seen = new Set<string>();
    const queue = [from];
    while (queue.length) for (const e of out.get(queue.shift()!) ?? []) if (!seen.has(e.to)) seen.add(e.to), queue.push(e.to);
    return seen;
  };
  const forks = g.nodes.filter((n: any) => n.node_type === "fork");
  const afterForks = new Set(forks.flatMap((f: any) => [...reached(f.id)]));
  for (const f of forks) {
    if (![...reached(f.id)].some((id) => byId.get(id)?.node_type === "join")) {
      throw new Error(`${where}: Fork ${f.id} reaches no Join; a Fork's arms meet again at a Join`);
    }
  }
  for (const j of g.nodes.filter((n: any) => n.node_type === "join")) {
    if (!afterForks.has(j.id)) throw new Error(`${where}: Join ${j.id} has no Fork before it`);
    for (const e of g.edges.filter((edge: any) => edge.to === j.id)) {
      const from = byId.get(e.from);
      if (chooses(from)) {
        throw new Error(
          `${where}: ${from.id} (${from.node_type}) feeds Join ${j.id} directly on ${e.id}; let its edges meet at one plain step, such as a Set Variable, before the Join`,
        );
      }
    }
  }
}

// A Fork's arms, one edge each and each to a step of its own; their edges are the ones it owns.
function forkEdges(where: string, n: any, edgeTo: Map<string, string>): string[] {
  const arms: any[] = Array.isArray(n.parameters.arms) ? n.parameters.arms : [];
  if (arms.length < 2) throw new Error(`${where}: Fork ${n.id} has ${arms.length} arm${arms.length === 1 ? "" : "s"}; a Fork has at least two`);
  const armTo = new Map<string, string>();
  for (const arm of arms) {
    const wired: unknown[] = Array.isArray(arm?.edgeIds) ? arm.edgeIds : [];
    if (wired.length !== 1) throw new Error(`${where}: Fork ${n.id} arm ${arm?.id} wires ${wired.length} edges; an arm wires exactly one`);
    const to = edgeTo.get(wired[0] as string);
    if (to === undefined) continue;
    if (armTo.has(to)) throw new Error(`${where}: Fork ${n.id} sends arms ${armTo.get(to)} and ${arm.id} to ${to}; each arm goes to a step of its own`);
    armTo.set(to, arm.id);
  }
  return arms.map((arm) => arm.edgeIds[0]);
}

// The rules publish enforces that are easiest to break by hand: one outbound
// edge per plain step, branch, action and arm edges owned by their node, a
// routed Signature step's signed path beside its decline route, everything
// reachable, loops publish can run (see checkLoops), the Fork/Join refusals
// checkRegions can see, Decision conditions the designer can round-trip, and what an end condition may read.
// The paths publish reads as one path each and refuses when they name no step, or one not upstream: an Entity Record
// step's record id (get, update and update_each), a create_many or update_each step's list, body, filters and `q`; a Set Variable step's assignments; a Decision's
// conditions; a For each step's list; the files an Agent step lists by path; and an Email step's list when it sends one
// message per item (in single mode publish ignores a `listSource` the designer kept). A path anywhere else is left to publish, which judges some
// positions more loosely. Each comes with its pointer from the step.
function readPaths(n: any): [path: string, pointer: string][] {
  const p = n.parameters;
  if (!isObject(p)) return [];
  const one = (b: unknown, pointer: string): [string, string][] =>
    isObject(b) && b.kind === "reference" && typeof b.value === "string" ? [[b.value, at(pointer, "value")]] : [];
  const refs = (bindings: unknown, pointer: string): [string, string][] =>
    Array.isArray(bindings) ? bindings.flatMap((b, i) => one(b, at(pointer, i))) : one(bindings, pointer);
  switch (n.node_type) {
    case "entity_record":
      return [
        ...(p.operation === "get" || p.operation === "update" || p.operation === "update_each" ? refs(p.recordIdExpr, "/parameters/recordIdExpr") : []),
        ...(p.operation === "create_many" || p.operation === "update_each" ? refs(p.items, "/parameters/items") : []),
        ...refs(p.body, "/parameters/body"),
        ...(Array.isArray(p.filters) ? p.filters.flatMap((f: any, i: number) => refs(f?.value, `/parameters/filters/${i}/value`)) : []),
        ...refs(p.q, "/parameters/q"),
      ];
    case "set_variable":
      return refs(p.assignments, "/parameters/assignments");
    case "decision":
      return Array.isArray(p.branches)
        ? p.branches.flatMap((b: any, i: number) => (b?.when ? varPaths(b.when).map((v): [string, string] => [v, `/parameters/branches/${i}/when`]) : []))
        : [];
    case "for_each":
      return typeof p.listSource === "string" ? [[p.listSource, "/parameters/listSource"]] : [];
    case "agent":
      return Array.isArray(p.attachments)
        ? p.attachments.flatMap((f: any, i: number): [string, string][] => (typeof f?.fromExpr === "string" ? [[f.fromExpr, `/parameters/attachments/${i}/fromExpr`]] : []))
        : [];
    case "email":
      return isObject(p.email) && p.email.perItemMode === true && typeof p.email.listSource === "string"
        ? [[p.email.listSource, "/parameters/email/listSource"]]
        : [];
    default:
      return [];
  }
}

// The steps each step of a graph comes after on some path of its edges, a loop's back edge included. Publish resolves
// a step's output only for such a step: an upstream one on any path, even if this run did not take it. Mirrors
// compute_ancestors in backend/crates/reflexify-workflows/src/validate.rs.
function upstreamOf(g: any): Map<string, Set<string>> {
  const preds = new Map<string, string[]>();
  for (const e of g.edges) preds.set(e.to, [...(preds.get(e.to) ?? []), e.from]);
  return new Map(
    g.nodes.map((n: any) => {
      const seen = new Set<string>();
      const stack = [...(preds.get(n.id) ?? [])];
      while (stack.length) {
        const p = stack.pop()!;
        if (!seen.has(p)) seen.add(p), stack.push(...(preds.get(p) ?? []));
      }
      return [n.id, seen];
    }),
  );
}

// Whether every path of a graph's edges from its Start to `target` passes `step`: with `step` taken out, `target` is no
// longer reached. A Fork's arm is one such path although every arm runs. Mirrors node_dominates in
// backend/crates/reflexify-workflows/src/validate.rs.
function dominates(g: any, step: string, target: string): boolean {
  if (step === target) return false;
  const start: string | undefined = g.start || (g.nodes as any[]).find((n) => n.node_type === "start")?.id;
  if (start === undefined) return false;
  if (start === step) return true;
  const seen = new Set<string>([start]);
  const queue = [start];
  while (queue.length) {
    const at = queue.shift()!;
    if (at === target) return false;
    for (const e of g.edges) if (e.from === at && e.to !== step && !seen.has(e.to)) seen.add(e.to), queue.push(e.to);
  }
  return true;
}

// The graph around a loop's body: its steps, and the steps upstream of the For each step, which a `parent.nodes.<id>`
// in the body is judged against.
interface Around {
  ids: string[];
  upstream: Set<string>;
  loop: string;
}

// Publish refuses such a path that names a step its graph does not have, as it renders nothing on every run, and one
// that names a step not upstream of its reader, whose output is not there yet. A loop's body is a graph of its own and
// reads the steps around the loop as `parent.nodes.<id>`.
function checkStepPaths(where: string, g: any, outer: Around | undefined, pointer: string, upstream: Map<string, Set<string>>): void {
  const ids: string[] = g.nodes.map((n: any) => n.id);
  g.nodes.forEach((n: any, i: number) => {
    for (const [path, from] of readPaths(n)) {
      const here = `${pointer}/nodes/${i}${from}`;
      const own = /^nodes\.([^.[\]]+)/.exec(path)?.[1];
      if (own !== undefined && !ids.includes(own)) {
        const hint = outer?.ids.includes(own) ? `; a loop's body reads the step around it as parent.nodes.${own}` : "";
        refuse(where, here, `${n.id} reads ${path}, and ${own} is not a step of this graph${hint}`);
      }
      if (own !== undefined && !upstream.get(n.id)!.has(own)) {
        refuse(where, here, `${n.id} reads ${path}, but no edge path leads from ${own} to ${n.id}, so ${own} has not run when ${n.id} reads it`);
      }
      const around = /^parent\.nodes\.([^.[\]]+)/.exec(path)?.[1];
      if (around !== undefined && outer !== undefined) {
        if (!outer.ids.includes(around)) refuse(where, here, `${n.id} reads ${path}, and ${around} is not a step of the graph around the loop`);
        if (!outer.upstream.has(around)) {
          refuse(where, here, `${n.id} reads ${path}, but no edge path leads from ${around} to the For each step ${outer.loop}, so ${around} has not run when the loop starts`);
        }
      }
    }
  });
}

const WAITS = "it waits, and an all-or-nothing run cannot hold its transaction open that long: run it in a workflow that calls this one and pass its result in";
const LEARN_WAITS = "it waits for the model, and an all-or-nothing run cannot hold its transaction open that long: run it in a workflow that calls this one";
const EACH_APART = "it runs every item as a run of its own, outside this workflow's transaction: write the records with createMany, updateMany or updateEach instead";
const CALL_APART = "the workflow it calls runs as a run of its own, outside this workflow's transaction: call this workflow from that one instead";
const UNDOABLE = "it does something a rollback cannot take back: run it in a workflow that calls this one, after the call";

// The step kinds publish refuses in an all-or-nothing workflow, each with why. The rest run in its one transaction.
const ATOMIC_REFUSED: Record<string, string> = {
  human: WAITS, signature: WAITS, agent: WAITS, extract_text: WAITS, learn: LEARN_WAITS,
  for_each: EACH_APART, call_workflow: CALL_APART,
  webhook: UNDOABLE, integration: UNDOABLE, sql_query: UNDOABLE, code: UNDOABLE, document: UNDOABLE, image: UNDOABLE,
  group_files: UNDOABLE, notify: UNDOABLE,
};

// `where` names the graph in a refusal that has no pointer, a loop's body as `<where>.<id>.body`; `rootWhere` names the
// workflow in one that has, as its pointer starts at the workflow's root.
export function checkGraph(where: string, g: any, inBody = false, outer?: Around, pointer = "/graph", rootWhere = where): void {
  const ids: string[] = g.nodes.map((n: any) => n.id);
  if (!inBody) checkStepIds(rootWhere, g, pointer);
  if (new Set(g.edges.map((e: any) => e.id)).size !== g.edges.length) throw new Error(`${where}: duplicate edge ids`);
  const out = new Map<string, any[]>();
  for (const e of g.edges) {
    if (!ids.includes(e.from) || !ids.includes(e.to)) throw new Error(`${where}: edge ${e.id} names a missing node`);
    if (!out.has(e.from)) out.set(e.from, []);
    out.get(e.from)!.push(e);
  }
  const edgeTo = new Map<string, string>(g.edges.map((e: any) => [e.id, e.to]));
  if (!inBody && g.transaction !== undefined && g.transaction !== "atomic" && g.transaction !== "per_step") {
    refuse(rootWhere, `${pointer}/transaction`, `transaction is ${JSON.stringify(g.transaction)}, and AgentFlow takes "atomic" or "per_step": leave it out for a workflow that runs step by step`);
  }
  const upstream = upstreamOf(g);
  const subjectEntity = !inBody && (g.nodes as any[]).some((n) => n.node_type === "start" && n.parameters?.inputContract?.subject?.kind === "entity");
  for (const [i, n] of (g.nodes as any[]).entries()) {
    const mine = new Set((out.get(n.id) ?? []).map((e) => e.id));
    if (g.transaction === "atomic" && Object.hasOwn(ATOMIC_REFUSED, n.node_type)) {
      refuse(rootWhere, `${pointer}/nodes/${i}/node_type`, `${n.id} (${n.node_type}) can't run in an all-or-nothing workflow: ${ATOMIC_REFUSED[n.node_type]}`);
    }
    if (n.node_type === "message" && isObject(n.parameters)) {
      checkMessageReply(rootWhere, `${pointer}/nodes/${i}/parameters`, n, g, g.transaction === "atomic");
      checkMessageChoices(rootWhere, `${pointer}/nodes/${i}/parameters`, n.id, n.parameters);
    }
    if (n.node_type === "agent" && isObject(n.parameters?.conversation)) {
      checkAgentConversation(rootWhere, `${pointer}/nodes/${i}/parameters/conversation`, n, inBody, subjectEntity);
    }
    if (n.node_type === "agent" && isObject(n.parameters) && n.parameters.attachments !== undefined) {
      checkAgentFiles(rootWhere, `${pointer}/nodes/${i}/parameters/attachments`, n, g.nodes, upstream.get(n.id)!, inBody ? outer : undefined);
    }
    if (n.node_type === "entity_record" && isObject(n.parameters)) checkRecordChannelThread(rootWhere, `${pointer}/nodes/${i}/parameters`, n, { g, upstream, inBody });
    if (n.node_type === "end") {
      if (mine.size) throw new Error(`${where}: End ${n.id} has outbound edges`);
      continue;
    }
    let owned: string[] | null = null;
    if (n.node_type === "decision") {
      owned = n.parameters.branches.flatMap((b: any) => b.edgeIds);
      n.parameters.branches.forEach((b: any) => b.when && checkCondition(`${where}.${n.id}`, b.when));
    }
    if (n.node_type === "human") {
      (n.parameters.actions as any[]).forEach((action, j) => {
        if (typeof action?.label !== "string") {
          refuse(rootWhere, `${pointer}/nodes/${i}/parameters/actions/${j}/label`, "an action of the step has one label, a string in the package's own language: only a button in messageActions takes one per language");
        }
      });
      checkEndWhen(where, n, inBody);
      checkFallbacks(rootWhere, `${pointer}/nodes/${i}/parameters/assignment/candidates`, n.parameters.assignment?.candidates);
      const then = n.parameters.endWhen?.then;
      const acted: string[] = n.parameters.actions.flatMap((a: any) => a.edgeIds);
      const declined = routedEdges(n.parameters.signing?.onDecline);
      for (const e of declined) {
        if (acted.includes(e)) throw new Error(`${where}: ${n.id} routes a decline to ${e}, which an action already owns`);
      }
      // A deadline's timeout branch owns its edges, as publish counts them.
      const timedOut: string[] = (n.parameters.escalation?.levels ?? []).flatMap((level: any) => {
        const target = level?.action?.kind === "autoAdvance" ? level.action.target : undefined;
        return target?.kind === "timeoutBranch" && Array.isArray(target.edgeIds) ? target.edgeIds : [];
      });
      owned = [...acted, ...declined, ...timedOut, ...(then?.kind === "branch" ? then.edgeIds ?? [] : [])];
    }
    if (n.node_type === "fork") owned = forkEdges(where, n, edgeTo);
    if (n.node_type === "join") {
      const extra = Object.keys(n.parameters ?? {}).find((member) => member !== "id" && member !== "label");
      if (extra !== undefined) throw new Error(`${where}: Join ${n.id} takes no ${extra}; a Join waits for every arm`);
    }
    if (n.node_type === "for_each") {
      const concurrency = n.parameters.concurrency;
      if (typeof concurrency === "number" && !(Number.isInteger(concurrency) && concurrency >= 1)) {
        refuse(rootWhere, `${pointer}/nodes/${i}/parameters/concurrency`, `${n.id} runs ${concurrency} items at a time, and a loop takes a whole number from 1: with 0 its run waits forever; leave concurrency out for no cap`);
      }
      const around = { ids, upstream: upstream.get(n.id)!, loop: n.id };
      const transaction = n.parameters.body.transaction;
      if (transaction !== undefined && transaction !== "per_step") {
        refuse(rootWhere, `${pointer}/nodes/${i}/parameters/body/transaction`, `${n.id}'s body runs each item as a run of its own, step by step, so only a workflow can be all-or-nothing: leave transaction out of the body`);
      }
      checkGraph(`${where}.${n.id}.body`, n.parameters.body, true, around, `${pointer}/nodes/${i}/parameters/body`, rootWhere);
    }
    if (owned) {
      const twice = owned.find((e, at) => owned!.indexOf(e) !== at);
      if (twice !== undefined) {
        throw new Error(`${where}: ${n.id} names edge ${twice} in more than one action or branch: give each its own edge (several edges may lead to the same step)`);
      }
      const same = owned.length === mine.size && owned.every((e) => mine.has(e));
      if (!same) throw new Error(`${where}: ${n.id} owns ${owned} but has ${[...mine]}`);
    } else if (n.node_type === "signature" && routedEdges(n.parameters?.onDecline).length) {
      checkSignedPath(where, n, mine);
    } else if (mine.size !== 1) {
      throw new Error(`${where}: ${n.id} (${n.node_type}) has ${mine.size} outbound edges`);
    }
  }
  const seen = new Set<string>([g.start]);
  const queue: string[] = [g.start];
  while (queue.length) for (const e of out.get(queue.shift()!) ?? []) if (!seen.has(e.to)) seen.add(e.to), queue.push(e.to);
  const unreachable = ids.filter((id) => !seen.has(id));
  if (unreachable.length) throw new Error(`${where}: unreachable ${unreachable}`);
  checkLoops(where, g, ids, out);
  checkRegions(where, g, out);
  checkStepPaths(rootWhere, g, inBody ? outer : undefined, pointer, upstream);
}

// Whether `template` is exactly `{{ path }}`, as publish compares a Message step's conversation and channel thread.
const namesOnly = (template: unknown, path: string): boolean =>
  typeof template === "string" && /^\{\{([\s\S]*)\}\}$/.exec(template)?.[1]?.trim() === path;

// Whether an Agent step's channelThread is the whole template {{ trigger.channel_thread_id }}, its tag trims allowed.
const isTriggerThread = (template: string): boolean =>
  /^\{\{-?\s*trigger\.channel_thread_id\s*-?\}\}$/.test(template.trim());

const writtenText = (value: unknown): boolean => typeof value === "string" && value.trim() !== "";

// A Message step's rules that need the graph around it: the Agent step `answers` names is one of the graph's, and in
// an all-or-nothing workflow, which takes the reply's thread before its first step, the step names its conversation
// or channel thread as the run's own and sends no files on one (their copies are stored before the transaction).
function checkMessageReply(where: string, pointer: string, n: any, g: any, atomic: boolean): void {
  const p = n.parameters;
  if (writtenText(p.answers) && !(g.nodes as any[]).some((m) => m.id === p.answers.trim() && m.node_type === "agent")) {
    refuse(where, at(pointer, "answers"), `${n.id} answers ${String(p.answers)}, which is not an Agent step of this graph, so its reply would record nothing an agent read: name the Agent step whose answer it sends`);
  }
  if (!atomic) return;
  for (const [member, path] of [["conversation", "subject.record_id"], ["channelThread", "trigger.channel_thread_id"]] as const) {
    if (writtenText(p[member]) && !namesOnly(p[member], path)) {
      refuse(where, at(pointer, member), `${n.id} is in an all-or-nothing workflow, which takes the reply's thread before its first step, so its ${member} must be "{{ ${path} }}" (message.recipient_not_static)`);
    }
  }
  if (Array.isArray(p.attachments) && p.attachments.length > 0 && (writtenText(p.conversation) || writtenText(p.channelThread))) {
    refuse(
      where,
      at(pointer, "attachments"),
      `${n.id} sends files on a channel thread in an all-or-nothing workflow, and their copies into the conversation are stored before the run's transaction, so a run that rolls back would leave them behind (message.attachments_in_atomic): ` +
        "send files from a workflow that is not all-or-nothing; a draft's own files need no copy",
    );
  }
}

// An Agent step's conversation names its thread one way: the thread record (`thread`, such as
// "{{ subject.record_id }}") or the trigger's channel thread (`channelThread`, exactly
// "{{ trigger.channel_thread_id }}"), which reads the record that thread is linked to in the conversation of the
// Start's subject entity, so it needs such a Start and is refused inside a For Each body, whose run has none.
function checkAgentConversation(where: string, pointer: string, n: any, inBody: boolean, subjectEntity: boolean): void {
  const c = n.parameters.conversation;
  const bad = (member: string, why: string): never => refuse(where, at(pointer, member), `${n.id} ${why} (agent.conversation_invalid)`);
  const record = writtenText(c.thread);
  const channel = writtenText(c.channelThread);
  if (record && channel) bad("channelThread", "names its thread record and a channel thread: keep one");
  if (!record && !channel) bad("thread", "reads a conversation and names no thread: set thread, such as \"{{ subject.record_id }}\"");
  if (!channel) return;
  if (!isTriggerThread(c.channelThread)) bad("channelThread", `names its channel thread as ${shown(c.channelThread)}: name it "{{ trigger.channel_thread_id }}"`);
  if (inBody) bad("channelThread", "names a channel thread inside a For Each body, whose run has no Start whose entity's conversation it is linked in: name the thread record instead");
  if (!subjectEntity) bad("channelThread", "reads the conversation a channel thread is linked in, and the Start declares no entity whose conversation that is: start({ subject: \"${entity:<conversation entity>}\" })");
}

// Which thread an Entity Record step's channelThread names, when it is one of the two whole templates a link is
// resolved through, either side allowed minijinja's whitespace control: the trigger's, or the id of the Message step
// whose send it links. The id takes letters, digits and _ alone, since minijinja reads a hyphen as a minus sign. Mirrors
// linked_thread in backend/crates/reflexify-workflows/src/conversation.rs.
function linkedThread(template: string): { trigger: true } | { sent: string } | undefined {
  const m = /^\{\{-?\s*(?:(trigger)\.channel_thread_id|nodes\.([A-Za-z0-9_]+)\.output\.channel_thread_id)\s*-?\}\}$/.exec(template.trim());
  if (!m) return undefined;
  return m[1] ? { trigger: true } : { sent: m[2]! };
}

// Whether `step` names a Message step of the graph whose only recipient is `to`: it names no channel thread (nor
// `thread`, its old name) and no conversation, either of which a run replies on before it reads `to`. A blank one is
// none, and a member that is not text does not decode. Mirrors sends_only_to in
// backend/crates/reflexify-workflows/src/conversation.rs.
function sendsOnlyTo(g: any, step: string): boolean {
  const m = (g.nodes as any[]).find((n) => n.id === step);
  if (m?.node_type !== "message" || !isObject(m.parameters)) return false;
  const p = m.parameters;
  const none = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "");
  return writtenText(p.to) && none(p.channelThread) && none(p.thread) && none(p.conversation);
}

// An Entity Record step's channelThread links the record it writes to a thread the run has: the thread of the message
// that started it, or the thread a Message step of the same graph sent on with `to`. Publish accepts one of those two
// whole templates alone, on a create, update or upsert of one record, and never beside a conversationCheck, which
// locks the thread record before the channel thread while the link locks the channel thread first. The message's
// thread is never named in a For Each body, whose run is the item's. A send is named only where it runs before the
// step in the same lap: on every path from the Start, and in the step's own loop or with neither in one, since a step
// reads a step of its own loop in the current lap and any other at its latest visit; a step is in a loop when it is
// upstream of itself, and two share one when each is upstream of the other. A blank one is none. `graph` is the graph
// around the step, which a step alone does not have.
const CHANNEL_THREAD_OPERATIONS = ["create", "update", "upsert"];

function checkRecordChannelThread(
  where: string,
  pointer: string,
  n: any,
  graph?: { g: any; upstream: Map<string, Set<string>>; inBody: boolean },
): void {
  const p = n.parameters;
  const thread = p.channelThread;
  if (thread === undefined || thread === null || (typeof thread === "string" && thread.trim() === "")) return;
  const bad = (why: string, rule: string): never => refuse(where, at(pointer, "channelThread"), `${n.id} ${why} (entity_record.${rule})`);
  const linkedTo = typeof thread === "string" ? linkedThread(thread) : undefined;
  if (linkedTo === undefined) {
    return bad(
      `names its channel thread as ${shown(thread)}: name it "{{ trigger.channel_thread_id }}" for the message that started the run, or ` +
        `"{{ nodes.<id>.output.channel_thread_id }}" for the thread a Message step sent on with to`,
      "channel_thread_not_trigger",
    );
  }
  if (graph && "trigger" in linkedTo && graph.inBody) {
    bad(
      "names the channel thread of the message that started the run inside a For Each body, which runs for its item and not for that message: " +
        "link the record in a step outside the loop, or link the thread a Message step of the body sent on",
      "channel_thread_in_loop",
    );
  }
  if (graph && "sent" in linkedTo) {
    const { g, upstream } = graph;
    const step = linkedTo.sent;
    if (!sendsOnlyTo(g, step)) {
      bad(
        `links the thread step ${step} sent on, but ${step} is no Message step of this workflow that sends to to alone: one that names no channel thread or conversation`,
        "channel_thread_not_sent",
      );
    }
    const inLoop = (id: string) => upstream.get(id)?.has(id) === true;
    const sameLap = upstream.get(n.id)?.has(step) === true && upstream.get(step)?.has(n.id) === true;
    if (!dominates(g, step, n.id) || !(sameLap || (!inLoop(step) && !inLoop(n.id)))) {
      bad(
        `links the thread step ${step} sent on, but ${step} does not run before it in the same lap: some path reaches ${n.id} without passing ${step}, ` +
          `a Fork's other arm included, or one of the two is in a loop the other is not in. Put the link right after the send, on the same path and in the same loop`,
        "channel_thread_not_before",
      );
    }
  }
  const operation = p.operation ?? "get";
  if (!CHANNEL_THREAD_OPERATIONS.includes(operation)) {
    bad(`is a ${String(operation)} and names a channel thread: only a create, update or upsert of one record links its record to the thread`, "channel_thread_operation");
  }
  if (p.conversationCheck != null) {
    bad("names a channel thread and checks a conversation: link the record in one step and check the conversation in a later one", "channel_thread_with_check");
  }
}

// Refuses, at any loop depth, an Entity Record step whose channelThread links a record of anything but an entity of the
// package that is a conversation bound to a channel with thread_record "app": the link has no conversation to join, and
// as an install's versions skip publish's check, AgentFlow refuses it only when the step runs. That includes an entity
// of another package or of the organization, since only the app that binds a conversation links its thread records,
// which AgentFlow's lint refuses at upload. An ${entity:key} naming no entity is left to the reference check.
export function checkChannelThreadEntities(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void {
  eachNode(
    nodes,
    (node, pointer) => {
      if (node.node_type !== "entity_record") return;
      const { entityId, channelThread } = node.parameters ?? {};
      if (typeof channelThread !== "string" || channelThread.trim() === "") return;
      const ownKey = typeof entityId === "string" && entityId.startsWith("@obj:entity:") ? entityId.slice("@obj:entity:".length) : undefined;
      const own = ownKey === undefined ? undefined : sources.get(ownKey);
      if (ownKey !== undefined && (!own || appCreatesThreadRecords(own))) return;
      const here = at(at(pointer, "parameters"), "channelThread");
      if (own) {
        refuse(
          where,
          here,
          `${node.id} links its record to a channel thread, and entity:${own.key} is not a conversation bound to a channel whose app creates its thread records: ` +
            `set conversation.channel.thread_record to "app" on it, or leave channelThread out (entity_record.channel_thread_not_app)`,
        );
      }
      refuse(
        where,
        here,
        `${node.id} links its record to a channel thread, and the entity it writes, ${shown(entityId)}, is not this package's: only the app that binds an entity's conversation links its thread records. ` +
          `Leave channelThread out, or link a record of an entity of this package whose conversation.channel.thread_record is "app" (thread_record_not_app)`,
      );
    },
    "/graph/nodes",
  );
}

// Publish refuses a step id the workflow already uses, in the same graph or in a loop's body at any depth: in one
// graph a run only ever runs the first of the two, and the designer finds a step by its id alone.
function checkStepIds(where: string, g: any, pointer: string): void {
  const first = new Map<string, string>();
  const walk = (graph: any, at: string, scope: string): void => {
    (graph.nodes as any[]).forEach((n, i) => {
      const place = `${scope}${n.id}`;
      const seen = first.get(n.id);
      if (seen === place) refuse(where, `${at}/nodes/${i}/id`, `two steps of this graph have the id ${n.id}`);
      if (seen !== undefined) {
        const hint = n.id === "start" ? "; graph() writes a body whose start step is start, so write the body as an object, as steps.md does" : "";
        refuse(where, `${at}/nodes/${i}/id`, `${place} has the id of ${seen}: give each step of the workflow, in a For each body too, an id of its own${hint}`);
      }
      first.set(n.id, place);
      if (n.node_type === "for_each" && isObject(n.parameters?.body)) walk(n.parameters.body, `${at}/nodes/${i}/parameters/body`, `${place}.body.`);
    });
  };
  walk(g, pointer, "");
}

export function eachNode(value: any, visit: (node: any, pointer: string) => void, pointer: string): void {
  if (Array.isArray(value)) value.forEach((item, i) => eachNode(item, visit, at(pointer, i)));
  else if (value && typeof value === "object") {
    if (typeof value.node_type === "string") visit(value, pointer);
    for (const [key, item] of Object.entries(value)) eachNode(item, visit, at(pointer, key));
  }
}

// Whether any step, at any loop depth, carries a decline route.
export function holdsDeclineRoute(nodes: unknown): boolean {
  let found = false;
  eachNode(
    nodes,
    (node) => {
      const holder = node.node_type === "signature" ? node.parameters : node.node_type === "human" ? node.parameters?.signing : undefined;
      if (holder?.onDecline != null) found = true;
    },
    "",
  );
  return found;
}

// The first platform month whose builds read a Human step's page; an older one drops it unread.
export const TASK_PAGES_PLATFORM = "2027.02";

// Every step, at any loop depth, that carries a page, with its pointer.
function pagedSteps(nodes: unknown): { node: any; pointer: string }[] {
  const found: { node: any; pointer: string }[] = [];
  eachNode(nodes, (node, pointer) => void (node.parameters?.page != null && found.push({ node, pointer })), "/graph/nodes");
  return found;
}

export const holdsTaskPage = (graph: unknown): boolean => pagedSteps(graph).length > 0;

// Refuses a page publish would refuse: one on a step that is not Human, without the package's ui, at a path that is
// no module path, or in a mode other than redirect (embedded is reserved).
export function checkTaskPages(nodes: unknown, hasUi: boolean, where: string): void {
  for (const { node, pointer } of pagedSteps(nodes)) {
    const here = at(at(pointer, "parameters"), "page");
    const page = node.parameters.page;
    if (node.node_type !== "human") refuse(where, here, "page belongs on a Human step");
    const defect = openDefect(typeof page?.path === "string" ? page.path : "", hasUi);
    if (defect !== undefined) refuse(where, here, defect);
    if (page.mode !== "redirect") refuse(where, here, "mode must be redirect");
  }
}

// Refuses an Entity Record step, at any loop depth, whose body binds unit on an entity of the package classified by
// unit, as AgentFlow refuses the package when it verifies it. On any other entity unit is a field like another.
export function checkUnitWrites(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void {
  eachNode(
    nodes,
    (node, pointer) => {
      if (node.node_type !== "entity_record") return;
      const { entityId, body } = node.parameters ?? {};
      const own = typeof entityId === "string" && entityId.startsWith("@obj:entity:") ? sources.get(entityId.slice("@obj:entity:".length)) : undefined;
      if (!own || !classifiedByUnit(own) || !Array.isArray(body)) return;
      body.forEach((binding: unknown, i: number) => {
        if (isObject(binding) && binding.field === "unit") {
          refuse(where, at(at(at(pointer, "parameters"), "body"), i), "`unit` is set by the platform from the creator's unit or the step's destinationUnit; a package never writes it");
        }
      });
    },
    "/graph/nodes",
  );
}

// Refuses a search, at any loop depth, on an entity of the package whose `fields` names a key the entity does not
// have, as publish refuses it. The entity has the fields it declares, the ones its work seeds, `name`, which the
// install adds when it declares none, the platform's system fields and, classified by unit, `unit`. A search on a
// dependency's entity or a built-in one is left to publish. Mirrors search_field_issues in
// backend/crates/reflexify-workflows/src/commands/workflows/publish.rs.
export function checkSearchFields(where: string, nodes: unknown, sources: ReadonlyMap<string, EntitySource>): void {
  eachNode(
    nodes,
    (node, pointer) => {
      if (node.node_type !== "entity_record" || node.parameters?.operation !== "search") return;
      const { entityId, fields } = node.parameters;
      const own = typeof entityId === "string" && entityId.startsWith("@obj:entity:") ? sources.get(entityId.slice("@obj:entity:".length)) : undefined;
      // A key that is no string fails the step's parse, and publish then checks none of its keys.
      if (!own || !Array.isArray(fields) || !fields.every((field) => typeof field === "string")) return;
      const known = new Set([...nameableKeysOf(own), ...SYSTEM_FIELDS]);
      fields.forEach((field: string, i: number) => {
        const key = field.trim();
        const here = at(at(at(pointer, "parameters"), "fields"), i);
        if (key === "id") refuse(where, here, `id is not a field of entity:${own.key}, and publish refuses it in fields: every record a search returns carries its id anyway, so leave id out`);
        if (key !== "" && !known.has(key)) {
          refuse(where, here, `${clip(key)} is not a field of entity:${own.key}, and a search returns only fields its entity has`);
        }
      });
    },
    "/graph/nodes",
  );
}

// Refuses a filter on `id` with an operator other than `eq` or `in`, on an Entity Record step of any operation at any
// loop depth, as publish refuses it (`entity_record.id_filter_op`): `id` names records, so it has no order and no text.
// A filter that names no operator is `eq`. Mirrors the id filter check in backend/crates/reflexify-workflows/src/validate.rs.
export function checkIdFilters(where: string, nodes: unknown): void {
  eachNode(
    nodes,
    (node, pointer) => {
      const filters = node.node_type === "entity_record" ? node.parameters?.filters : undefined;
      if (!Array.isArray(filters)) return;
      filters.forEach((filter: any, i: number) => {
        if (typeof filter?.field !== "string" || filter.field.trim() !== "id") return;
        const op = filter.op ?? "eq";
        if (op === "eq" || op === "in") return;
        refuse(
          where,
          at(at(at(at(pointer, "parameters"), "filters"), i), "op"),
          `a filter on id takes eq (one record) or in (a list of records), and publish refuses ${JSON.stringify(op)}: id names records, so it has no order or text to compare`,
        );
      });
    },
    "/graph/nodes",
  );
}

// Every Notify step, at any loop depth, with its pointer.
function notifySteps(nodes: unknown): { node: any; pointer: string }[] {
  const found: { node: any; pointer: string }[] = [];
  eachNode(nodes, (node, pointer) => void (node.node_type === "notify" && found.push({ node, pointer })), "/graph/nodes");
  return found;
}

export const holdsNotify = (nodes: unknown): boolean => notifySteps(nodes).length > 0;

const MAX_NOTIFY_SOURCES = 10;

// Refuses a Notify step publish would refuse for its source lists, one that names a kind the package does not
// declare, and a member the step or a source does not have: AgentFlow reads a stored step leniently, so a misspelt
// `except` would otherwise leave out nobody.
export function checkNotify(where: string, nodes: unknown, declared: ReadonlySet<string>): void {
  for (const { node, pointer } of notifySteps(nodes)) {
    const parameters = at(pointer, "parameters");
    if (isObject(node.parameters)) onlyMembers(node.parameters, CONFIG_MEMBERS.notify!, where, parameters);
    const kind = node.parameters?.notification;
    if (typeof kind !== "string" || !declared.has(kind)) {
      refuse(where, at(parameters, "notification"), `${clip(String(kind))} is not a notification kind of the package's notifications member`);
    }
    for (const [member, min] of [["recipients", 1], ["except", 0]] as const) {
      const sources = node.parameters?.[member];
      if (member === "except" && sources === undefined) continue;
      if (!Array.isArray(sources)) refuse(where, at(parameters, member), "must be an array of sources");
      if (sources.length < min) refuse(where, at(parameters, member), "names at least one source");
      if (sources.length > MAX_NOTIFY_SOURCES) refuse(where, at(parameters, member), `names ${sources.length} sources, at most ${MAX_NOTIFY_SOURCES}`);
      sources.forEach((source: unknown, i: number) => {
        const sourceAt = at(at(parameters, member), i);
        if (!isObject(source)) refuse(where, sourceAt, "must be a source object");
        const type = source.type;
        const types = kindsOf("notify_source");
        if (typeof type !== "string" || !types.includes(type)) {
          refuse(where, at(sourceAt, "type"), `${clip(String(type))} is not a source type: ${types.join(", ")}`);
        }
        onlyMembers(source, CONFIG_MEMBERS[`notify_source.${type}`]!, where, sourceAt);
      });
    }
  }
}

// The object_type of the event a messaging connection starts a workflow on.
export const MESSAGE_RECEIVED = "message.received";

// The workflows a connected_app trigger on message.received starts. Which channel the message comes on is known only
// once an admin binds the connection, so every such trigger counts.
export function messageStarted(triggers: Record<string, { workflow: string; kind: string; config?: any }>): Set<string> {
  return new Set(
    Object.values(triggers)
      .filter((t) => t.kind === "connected_app" && t.config?.object_type === MESSAGE_RECEIVED)
      .map((t) => t.workflow),
  );
}

const TOOL_KEY = /^@obj\.key:workflow:(.+)$/;

// The name the model calls a workflow tool by: its alias, else the key the workflow installs as.
function toolName(binding: Record<string, unknown>, packageId: string | undefined): string {
  if (typeof binding.alias === "string" && binding.alias !== "") return binding.alias;
  const own = TOOL_KEY.exec(String(binding.workflowKey));
  return own && packageId?.includes("/") ? installedKey(packageId, own[1]!) : String(binding.workflowKey);
}

// Refuses a workflow tool of an Agent step, at any loop depth, whose toolSettings entry under the name the model calls
// it by (its alias, else the key its workflow installs as, which needs `packageId`) has no requires, as AgentFlow's lint
// refuses it (chat_tool_unbound). Call it for a workflow a message starts: on such a run a tool with no requires runs
// only for a verified sender, so every tool must say whether anyone may use it. A step that uses an agent offers the
// agent's tools, which the organization gives it after installing.
export function checkToolSettings(where: string, nodes: unknown, packageId?: string): void {
  eachNode(
    nodes,
    (node, pointer) => {
      const parameters = node.node_type === "agent" ? node.parameters : undefined;
      if (!isObject(parameters) || parameters.agentRef != null || !Array.isArray(parameters.workflowTools)) return;
      const settings = isObject(parameters.toolSettings) ? parameters.toolSettings : {};
      parameters.workflowTools.forEach((binding: unknown, i: number) => {
        if (!isObject(binding)) return;
        const name = toolName(binding, packageId);
        const setting = Object.hasOwn(settings, name) ? settings[name] : undefined;
        if (isObject(setting) && setting.requires != null) return;
        refuse(
          where,
          at(at(at(pointer, "parameters"), "workflowTools"), i),
          `step ${String(node.id)} offers the tool ${clip(name)} in a workflow a message starts, and its toolSettings does not say who may use it: set toolSettings.${clip(name)}.requires to "verified_sender" for a tool only a verified customer may use, "private_sender" for one that answers them only in a private conversation, or "none" for one anyone may`,
        );
      });
    },
    "/graph/nodes",
  );
}

export function checkStream(where: string, nodes: unknown): void {
  eachNode(
    nodes,
    (node, pointer) => {
      const parameters = node.node_type === "agent" ? node.parameters : undefined;
      if (!isObject(parameters) || parameters.stream == null) return;
      const stream = at(at(pointer, "parameters"), "stream");
      if (isObject(parameters.stream) && parameters.stream.text === true && parameters.outputSchema != null) {
        refuse(
          where,
          stream,
          `step ${String(node.id)} streams its answer word by word, but it answers with an outputSchema, as JSON, so AgentFlow refuses it (agent.stream_text_structured): turn word-by-word off (leave out stream.text) and keep the label, or remove the outputSchema`,
        );
      }
      const paths = parameters.sensitiveFieldPaths;
      if ((Array.isArray(paths) || typeof paths === "string") && paths.length > 0) {
        refuse(
          where,
          stream,
          `step ${String(node.id)} shows its progress while it runs, but it marks fields sensitive (sensitiveFieldPaths), which are hidden only once its answer is saved, after live progress has shown them, so AgentFlow refuses it (agent.stream_redacted): remove stream, or the sensitive fields`,
        );
      }
    },
    "/graph/nodes",
  );
}

// The keys of the package's workflows that a workflow's Call steps call, at any loop depth.
function calleesIn(nodes: unknown, keys: Set<string>): string[] {
  const found: string[] = [];
  eachNode(nodes, (node) => {
    const m = node.node_type === "call_workflow" ? /^@obj:workflow:(.+)$/.exec(String(node.parameters?.workflowId)) : null;
    if (m && keys.has(m[1]!)) found.push(m[1]!);
  }, "");
  return found;
}

// Refuses a Call step, at any loop depth, whose workflow one of the package's triggers starts, as AgentFlow's lint does
// (call_target_triggered). `triggered` holds each such workflow's key and its trigger's name.
export function checkCallTargets(where: string, nodes: unknown, triggered: ReadonlyMap<string, string>): void {
  eachNode(
    nodes,
    (node, pointer) => {
      const callee = node.node_type === "call_workflow" ? /^@obj:workflow:(.+)$/.exec(String(node.parameters?.workflowId))?.[1] : undefined;
      const trigger = callee === undefined ? undefined : triggered.get(callee);
      if (trigger === undefined) return;
      refuse(
        where,
        at(at(pointer, "parameters"), "workflowId"),
        `step ${String(node.id)} calls ${callee}, which trigger ${trigger} starts, and a workflow that starts from a trigger cannot be called: once the trigger is on, every run of this step fails (SUBWORKFLOW_TARGET_INELIGIBLE). Move the steps both need into a workflow no trigger starts and call that one from both, or let the trigger start a workflow that only calls it`,
      );
    },
    "/graph/nodes",
  );
}

// The first platform month whose builds install a workflow after the workflows its Agent steps bind as tools, as they
// install it after the workflows its Call steps call. An older build installs them in ORDER, each moved after its
// callees, so a tool listed after the workflow that binds it fails that workflow's install (APP_REFERENCE_UNRESOLVED).
export const WORKFLOW_TOOL_ORDER_PLATFORM = "2027.09";

// Refuses a workflow tool of an Agent step, at any loop depth, that names a workflow of the package AgentFlow refuses
// at install: one that does not set tool_enabled: true, or the step's own workflow, which a first install cannot bind
// before the workflow itself is installed. Returns whether a build before WORKFLOW_TOOL_ORDER_PLATFORM would install a
// tool after the workflow that binds it. `workflows` holds each workflow's key and built body, in ORDER.
export function checkWorkflowTools(workflows: [key: string, body: Record<string, unknown>][]): boolean {
  const keys = new Set(workflows.map(([key]) => key));
  const bodies = new Map(workflows);
  // An older build's order: each pass takes, in the order given, every workflow whose callees are already in.
  const installed: string[] = [];
  let remaining = workflows.map(([key]) => key);
  while (remaining.length > 0) {
    const later = remaining.filter((key) => {
      const ready = calleesIn(bodies.get(key)!.nodes, keys).every((callee) => installed.includes(callee));
      if (ready) installed.push(key);
      return !ready;
    });
    if (later.length === remaining.length) break;
    remaining = later;
  }
  let needsOrder = false;
  for (const [key, body] of workflows) {
    eachNode(body.nodes, (node, pointer) => {
      const tools = node.node_type === "agent" ? node.parameters?.workflowTools : undefined;
      if (!Array.isArray(tools)) return;
      tools.forEach((binding: any, i: number) => {
        const tool = TOOL_KEY.exec(String(binding?.workflowKey))?.[1];
        if (tool === undefined || !keys.has(tool)) return;
        const here = at(at(at(pointer, "parameters"), "workflowTools"), i);
        const offers = `step ${String(node.id)} offers the workflow ${tool} as a tool`;
        if (bodies.get(tool)!.toolEnabled !== true) {
          refuse(`workflow ${key}`, here, `${offers}, which does not set tool_enabled: true, and AgentFlow's publish refuses a tool that is not switched on (WORKFLOW_TOOL_NOT_CALLABLE)`);
        }
        if (tool === key) {
          refuse(`workflow ${key}`, here, `${offers}, its own workflow, which a first install cannot bind before ${key} is installed, so AgentFlow fails it at the binding's workflowKey (APP_REFERENCE_UNRESOLVED)`);
        }
        const [t, k] = [installed.indexOf(tool), installed.indexOf(key)];
        if (t !== -1 && k !== -1 && t > k) needsOrder = true;
      });
    }, "/graph/nodes");
  }
  return needsOrder;
}

// Every signing method the steps use, at any loop depth: a Signature step, or a Human step with a signing block.
// A step that names none signs by server_email.
export function signingMethodsIn(nodes: unknown): Set<string> {
  const methods = new Set<string>();
  eachNode(
    nodes,
    (node) => {
      const holder = node.node_type === "signature" ? node.parameters : node.node_type === "human" ? node.parameters?.signing : undefined;
      if (node.node_type === "signature" || holder != null) methods.add(typeof holder?.signingMethod === "string" ? holder.signingMethod : "server_email");
    },
    "",
  );
  return methods;
}

// Every list of documents a step's documentTemplateId sits in, as the platform reads a graph's references, and
// whether only a document that renders a template names one.
const TEMPLATE_LISTS: Record<string, [string[], boolean][]> = {
  document: [[["documents"], false]],
  signature: [[["documents"], true]],
  human: [[["reviewDocuments"], false], [["signing", "documents"], true]],
};

// A Set Variable target as publish judges it: a letter or underscore, then letters, digits and underscores.
const VARIABLE_NAME = /^[A-Za-z_][A-Za-z0-9_]*$/;

// Runs on the translated nodes, so a Code source holding `${` is never read as a reference.
function finishNode(node: any, where: string, pointer: string, configDir: string, connections: Connections): void {
  for (const [list, renderedOnly] of TEMPLATE_LISTS[node.node_type] ?? []) {
    const documents = list.reduce((value: any, member) => value?.[member], node.parameters);
    if (!Array.isArray(documents)) continue;
    documents.forEach((document: any, i: number) => {
      // A signing document names a template only when it renders one; its other sources carry none.
      if (renderedOnly && document?.source !== "renderDocumentTemplate") return;
      const id = document?.documentTemplateId;
      if (id == null || (typeof id === "string" && id.startsWith("@obj:document_template:"))) return;
      const here = at(at([...list].reduce((p, member) => at(p, member), at(pointer, "parameters")), i), "documentTemplateId");
      refuse(where, here, `name the template with \${document_template:<key>}, not ${clip(typeof id === "string" ? id : JSON.stringify(id))}`);
    });
  }
  if (node.node_type === "set_variable" && Array.isArray(node.parameters?.assignments)) {
    node.parameters.assignments.forEach((assignment: any, i: number) => {
      const target = assignment?.target;
      if (typeof target === "string" && VARIABLE_NAME.test(target.trim())) return;
      const here = at(at(at(at(pointer, "parameters"), "assignments"), i), "target");
      const bare = typeof target === "string" && target.startsWith("vars.") ? target.slice("vars.".length) : undefined;
      refuse(
        where,
        here,
        bare !== undefined && VARIABLE_NAME.test(bare)
          ? `${shown(target)} names the variable with its prefix: write ${shown(bare)}, which a later step reads as vars.${bare}`
          : `${shown(target)} is not a variable name: a letter or underscore, then letters, digits and underscores, and no dot (publish refuses it as set_variable.target_invalid)`,
      );
    });
  }
  if (node.node_type === "email" && node.parameters?.email && "connection" in node.parameters.email) {
    const connection = node.parameters.email.connection;
    const here = at(at(at(pointer, "parameters"), "email"), "connection");
    if (typeof connection !== "string" || !connection.startsWith("@param:")) {
      refuse(where, here, "an Email step names its connection with connection: ${param:…}, a connection_ref parameter of the package");
    }
    checkConnectionUse(connections, "email_step", connection.slice("@param:".length), where, here);
  }
  if (node.node_type === "integration") {
    const parameters = at(pointer, "parameters");
    for (const member of ["provider", "externalAccountId"]) {
      if (member in (node.parameters ?? {})) {
        refuse(where, at(parameters, member), `a package names an Integration step's account with connection: \${param:…}, not ${member}`);
      }
    }
    const connection = node.parameters?.connection;
    const here = at(parameters, "connection");
    if (typeof connection !== "string" || !connection.startsWith("@param:")) {
      refuse(where, here, "an Integration step names its account with connection: ${param:…}, a connection_ref parameter of the package");
    }
    checkConnectionUse(connections, "integration_step", connection.slice("@param:".length), where, here);
  }
  if (node.node_type === "message") {
    const parameters = at(pointer, "parameters");
    if (isObject(node.parameters)) onlyMembers(node.parameters, CONFIG_MEMBERS.message!, where, parameters);
    const connection = node.parameters?.connection;
    const here = at(parameters, "connection");
    if (typeof connection !== "string" || !connection.startsWith("@param:")) {
      refuse(where, here, "a Message step names its connection with connection: ${param:…}, a connection_ref parameter of the package");
    }
    const key = connection.slice("@param:".length);
    if (!connections.has(key)) refuse(where, here, `${key} is not a connection_ref parameter, and a Message step sends through one of category messaging`);
    checkConnectionUse(connections, "message_step", key, where, here);
  }
  if (node.node_type === "entity_relationship") {
    const named = node.parameters?.relationshipTypeKey;
    if (typeof named !== "string" || !named.startsWith("@obj.key:relationship:")) {
      refuse(where, at(at(pointer, "parameters"), "relationshipTypeKey"), `name a relationship of the package with \${relationship:<key>}, not ${shown(named)}`);
    }
  }
  if (node.node_type === "agent" && isObject(node.parameters)) checkAgentSource(node, where, at(pointer, "parameters"));
  if (node.node_type === "code") {
    const here = at(at(pointer, "parameters"), "source");
    const source = node.parameters?.source;
    if (!source || typeof source !== "object" || Object.keys(source).join() !== "$file" || typeof source.$file !== "string") {
      refuse(where, here, "a Code source must be {\"$file\": \"code/…\"}");
    }
    node.parameters.source = readEmbeddedText(path.join(configDir, source.$file));
    const bytes = Buffer.byteLength(node.parameters.source, "utf8");
    if (bytes > CODE_SOURCE_MAX_BYTES) {
      refuse(
        where,
        here,
        `${source.$file} is ${bytes} bytes; a Code step's source may be at most ${CODE_SOURCE_MAX_BYTES.toLocaleString("en-US")} bytes (256 KiB), ` +
          `and the platform refuses a larger one when the workflow is published: bundle less into this step, or split it`,
      );
    }
    const declared = (Array.isArray(node.parameters.inputs) ? node.parameters.inputs : []).map((input: { name?: unknown }) => String(input?.name));
    const language = node.parameters.language === "python" ? "python" : "javascript";
    const missing = undeclaredInputs(node.parameters.source, language, declared);
    if (missing.length > 0) {
      refuse(
        where,
        here,
        `${source.$file} reads ${missing.join(", ")}, which the step does not declare (declared: ${declared.join(", ") || "none"}): ` +
          `declare each under inputs, or ask with "<name>" in inputs before reading it`,
      );
    }
  }
}

// The settings a step that uses an agent takes from the agent, each with whether a value counts as set: AgentFlow's
// publish refuses a step with agentRef that sets any of them (agent.step_mixed_source).
const INLINE_PROFILE: [member: string, set: (value: unknown) => boolean][] = [
  ...["systemPrompt", "model"].map((m): [string, (v: unknown) => boolean] => [m, (v) => typeof v === "string" && v.trim() !== ""]),
  ...["tools", "knowledgeRefs", "mcpServers", "workflowTools", "relationships"].map((m): [string, (v: unknown) => boolean] => [m, (v) => Array.isArray(v) && v.length > 0]),
  ["budget", (v) => isObject(v) && (v.maxTokens != null || v.maxToolCalls != null)],
  ...["maxIterations", "provider", "temperature", "reasoningEffort", "verbosity"].map((m): [string, (v: unknown) => boolean] => [m, (v) => v != null]),
];

// The settings a step that uses an agent may replace for itself, in agentRef.overrides. A package may not replace the
// model there (lint's agent_ref_not_sentinel).
const OVERRIDABLE = ["budget", "maxIterations", "temperature", "reasoningEffort", "verbosity"];

// An Agent step either uses an agent of the package (agentRef) or carries its own profile, never both, and only a
// step that uses an agent has memory to recall (agent.memory_needs_agent).
function checkAgentSource(node: any, where: string, parameters: string): void {
  const p = node.parameters;
  // The server refuses any `sources` that is not an empty array (carried.rs agent_document_scope_misplaced).
  const misplaced = isObject(p.documentScope) && Object.hasOwn(p.documentScope, "sources") && !(Array.isArray(p.documentScope.sources) && p.documentScope.sources.length === 0);
  if (misplaced) {
    refuse(
      where,
      at(parameters, "documentScope"),
      `step ${String(node.id)} names its own documentScope, which AgentFlow's lint refuses (agent_document_scope_misplaced): the documents an agent searches are declared on the agent, in its document_scope member (agents/<key>.json), and the step uses that agent with agentRef`,
    );
  }
  if (p.agentRef != null) {
    if (isObject(p.agentRef) && p.agentRef.narrowing != null) {
      checkDocumentNarrowing(p.agentRef.narrowing, where, at(at(parameters, "agentRef"), "narrowing"));
    }
    for (const [member, set] of INLINE_PROFILE) {
      if (!set(p[member])) continue;
      refuse(
        where,
        at(parameters, member),
        `step ${String(node.id)} uses an agent (agentRef) and also sets ${member}, which a step that uses an agent takes from the agent, so AgentFlow refuses it (agent.step_mixed_source): ` +
          (member === "workflowTools"
            ? "a step that offers the package's own workflow tools names no agent and carries its own systemPrompt and model, and an agent's workflow tools are the ones the organization gives it after installing"
            : OVERRIDABLE.includes(member)
              ? `move it to agentRef.overrides.${member}, which replaces the agent's value for this step`
              : member === "relationships"
                ? "list them in the agent's own profile (agents/<key>.json)"
                : `leave ${member} out, or leave out agentRef and give the step its own systemPrompt and model`),
      );
    }
  } else if (p.memory != null) {
    refuse(where, at(parameters, "memory"), `step ${String(node.id)} sets memory but uses no agent, and only an agent has memory (agent.memory_needs_agent): name an agent with agentRef, or leave memory out`);
  }
}

// An Agent step's workflow tool names a workflow of the package by `${workflow:<key>}`. AgentFlow binds a tool by the
// key the workflow installs as, so the package carries the key form, which the installer writes as that key; lint
// refuses the installed key written out (installed_key_literal).
function toolWorkflowKey(value: unknown, where: string, pointer: string): string {
  const out = typeof value === "string" && value.startsWith("${workflow:") ? translate(value, where, pointer) : undefined;
  if (typeof out === "string" && out.startsWith("@obj:workflow:")) return `@obj.key:workflow:${out.slice("@obj:workflow:".length)}`;
  return refuse(
    where,
    pointer,
    `a workflow tool names a workflow of the package with \${workflow:<key>}, not ${clip(String(JSON.stringify(value)))}: the package cannot know the key a workflow installs as`,
  );
}

const relationshipTypeKey = (value: unknown, where: string, pointer: string): unknown =>
  relationshipReference(value) ?? translate(value, where, pointer);

// The steps of a graph, those in a loop's body too. Only an Agent step's own `relationships` is a list of
// relationships: a Learn step's names memory relationships. Only a Start step's subject takes a relationship's links.
function stepsOf(nodes: unknown, where: string, pointer: string): unknown {
  const special = { entityId: stepEntity, workflowKey: toolWorkflowKey, relationshipTypeKey, nodes: stepsOf };
  if (!Array.isArray(nodes)) return translate(nodes, where, pointer, special);
  return nodes.map((node, i) => {
    const here = at(pointer, i);
    if (isObject(node) && node.node_type === "start") {
      const subject = `${here}/parameters/inputContract/subject/entityId`;
      const entityId = (value: unknown, w: string, p: string): unknown => (p === subject && linksReference(value)) || stepEntity(value, w, p);
      return translate(node, where, here, { ...special, entityId });
    }
    if (!isObject(node) || node.node_type !== "agent") return translate(node, where, here, special);
    const list = at(at(here, "parameters"), "relationships");
    const relationships = (value: unknown, w: string, p: string): unknown => (p === list && value !== undefined ? listedRelationships(value, w, p) : translate(value, w, p, special));
    return translate(node, where, here, { ...special, relationships });
  });
}

// A step names a built-in entity (Users, Groups, units) by its reserved id, as an entity's reference field does, and
// the package carries it as the required entity it is. Anything else is translated as every other string is.
function stepEntity(value: unknown, where: string, pointer: string): unknown {
  if (typeof value === "string" && Object.hasOwn(REQUIRED_ENTITIES, value)) return `@req:entity:${REQUIRED_ENTITIES[value]}`;
  return translate(value, where, pointer, { entityId: stepEntity });
}

// What `workflow.sender` holds: the customer a message run answers. Publish refuses a path past these leaves as a
// broken template reference. It also holds thread_id, the old name of channel_thread_id, which publish accepts and
// checkChannelThreadNames refuses where it reads the path as AgentFlow's lint does.
const SENDER_LEAVES = ["channel", "channel_thread_id", "thread_id", "place", "verified"];
const VERIFIED_LEAVES = ["method", "sub", "email", "name", "phone", "user_id"];

// Publish reads a string as a path only when it is one whole, and otherwise only inside {{ }} and {% %}, so prose
// that names a path, as in a systemPrompt, is not judged.
function senderPathsIn(text: string): string {
  if (/^\s*workflow\.sender[\w.]*\s*$/.test(text)) return text;
  return [...text.matchAll(/\{\{([\s\S]*?)\}\}|\{%([\s\S]*?)%\}/g)].map((m) => m[1] ?? m[2]).join(" ");
}

function checkSenderPaths(value: unknown, where: string, pointer: string): void {
  if (typeof value === "string") {
    for (const m of senderPathsIn(value).matchAll(/workflow\.sender((?:\.[A-Za-z_][A-Za-z0-9_]*)*)/g)) {
      const [first, second, ...rest] = m[1]!.split(".").slice(1);
      const known = first === undefined || (SENDER_LEAVES.includes(first) && second === undefined) ||
        (first === "verified" && VERIFIED_LEAVES.includes(second!) && rest.length === 0);
      if (!known) {
        refuse(where, pointer, `${m[0]} names nothing: workflow.sender holds channel, channel_thread_id, place and verified, and verified holds ${VERIFIED_LEAVES.join(", ")}; it holds no unproved identity`);
      }
    }
  } else if (Array.isArray(value)) value.forEach((item, i) => checkSenderPaths(item, where, at(pointer, i)));
  else if (isObject(value)) for (const [key, item] of Object.entries(value)) checkSenderPaths(item, where, at(pointer, key));
}

export function workflowObject(
  w: WorkflowSource,
  configDir: string,
  exposed: Record<string, string[]> = {},
  entities: readonly string[] = [],
  connections: Connections = new Map(),
): Record<string, unknown> {
  const where = `workflow ${w.key}`;
  onlyMembers(w, CONFIG_MEMBERS.workflow!, where, "");
  const g = w.graph;
  onlyMembers(g, CONFIG_MEMBERS.graph!, where, "/graph");
  if (w.tool_enabled !== undefined && typeof w.tool_enabled !== "boolean") refuse(where, "/tool_enabled", "must be true or false");

  let runAs: string;
  if (w.run_as?.policy === "initiator") runAs = "initiator";
  else if (w.run_as?.policy === "service_principal") runAs = parameterOf(w.run_as.service_principal_id, where, "/run_as/service_principal_id");
  else refuse(where, "/run_as", `a run-as policy the builder has no rule for: ${clip(JSON.stringify(w.run_as))}`);

  const nodes = stepsOf(g.nodes, where, "/graph/nodes") as any[];
  const edges = translate(g.edges, where, "/graph/edges");
  checkChannelThreadNames(w, where);
  // Before finishNode embeds a Code step's source, which is not read as templates.
  checkSenderPaths(nodes, where, "/graph/nodes");
  eachNode(nodes, (node, pointer) => finishNode(node, where, pointer, configDir, connections), "/graph/nodes");
  checkMessageActions(nodes, where);

  const exposedSteps = exposed[w.key] ?? [];
  for (const id of exposedSteps) {
    if (!nodes.some((n) => n.id === id && n.node_type === "human")) refuse(where, "/graph/nodes", `exposed step ${id} is not a human step`);
  }

  const body: Record<string, unknown> = { schemaVersion: g.schemaVersion, name: w.name, description: w.description, runAs, exposedSteps };
  if (w.tool_enabled === true) body.toolEnabled = true;
  if (w.input_schema) body.inputSchema = translate(w.input_schema, where, "/input_schema", { "x-entity": xEntity(entities) });
  if (w.output_schema) body.outputSchema = translate(w.output_schema, where, "/output_schema");
  if (g.variables) body.variables = translate(g.variables, where, "/graph/variables");
  if (g.transaction) body.transaction = g.transaction;
  return { ...body, start: g.start, end: g.end, nodes, edges };
}

export function startGrants(w: WorkflowSource): Grant[] {
  const where = `workflow ${w.key}`;
  onlyMembers(w.start_access, CONFIG_MEMBERS.start_access!, where, "/start_access");
  if (w.start_access.mode !== "restricted") {
    refuse(where, "/start_access/mode", "a package cannot let everyone start a workflow");
  }
  const groups: Grant[] = w.start_access.group_ids.map((id: unknown, i: number) => {
    const pointer = at("/start_access/group_ids", i);
    return {
      key: grantKey(`start_${w.key}${i ? `_${i + 1}` : ""}`, `workflow ${w.key}`, "the workflow key", where, pointer),
      to: parameterOf(id, where, pointer),
      workflow: `@obj:workflow:${w.key}`,
    };
  });
  const permissionIds: unknown = w.start_access.permission_ids;
  if (permissionIds === undefined) return groups;
  if (!Array.isArray(permissionIds)) refuse(where, "/start_access/permission_ids", "must be a list of the package's permissions, each ${app_permission:<key>}");
  const named: string[] = [];
  const permissions: Grant[] = permissionIds.map((id: unknown, i: number) => {
    const pointer = at("/start_access/permission_ids", i);
    const to = translate(id, where, pointer);
    if (typeof to !== "string" || !to.startsWith("@obj:app_permission:")) {
      refuse(where, pointer, "must be one of the package's permissions, written ${app_permission:<key>}, which appPermission(<key>) writes");
    }
    if (named.includes(to)) refuse(where, pointer, `${to.slice("@obj:".length)} is listed twice`);
    named.push(to);
    return {
      key: grantKey(`start_${w.key}_p${i ? i + 1 : ""}`, `workflow ${w.key}`, "the workflow key", where, pointer),
      to,
      workflow: `@obj:workflow:${w.key}`,
    };
  });
  return [...groups, ...permissions];
}

export function triggerObject(
  name: string,
  trigger: TriggerSource,
  workflowKeys: ReadonlySet<string>,
  connections: Connections = new Map(),
): Record<string, unknown> {
  const where = `trigger ${name}`;
  onlyMembers(trigger, CONFIG_MEMBERS.trigger!, where, "");
  if (!workflowKeys.has(trigger.workflow)) refuse(where, "/workflow", `${trigger.workflow} is not a workflow of the package`);
  const event = trigger.config?.object_type;
  if (typeof event === "string" && event.startsWith("email.")) {
    const now = event === "email.complained" ? "message.opted_out" : ["email.bounced", "email.failed", "email.suppressed"].includes(event) ? "message.failed" : "message.<type>";
    refuse(
      where,
      "/config/object_type",
      `${event} is no longer an event: email is recorded as message.*, so this trigger would never start, which AgentFlow's lint refuses (email_event_removed). ` +
        `Use ${now}: an email event is message.<type> on the email channel; email.complained is message.opted_out, and email.bounced, email.failed and email.suppressed are message.failed`,
    );
  }
  if (trigger.kind === RUN_OUTCOME) {
    const { watched, outcomes } = runOutcomeWatch(name, trigger, workflowKeys);
    const config = { workflows: watched.map((key) => `@obj:workflow:${key}`), outcomes };
    return { workflow: `@obj:workflow:${trigger.workflow}`, kind: trigger.kind, enabled: false, config };
  }
  if (trigger.kind === "schedule") checkSchedule(where, trigger.config);
  const connected = trigger.kind === "connected_app";
  const config: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(trigger.config)) {
    if (connected && (key === "provider" || key === "external_account_id")) {
      refuse(where, at("/config", key), `a connected_app trigger names its connection with connection: \${param:…}, not ${key}`);
    }
    if (connected && key === "connection") {
      config.account = parameterOf(value, where, at("/config", key));
      checkConnectionUse(connections, "trigger", (config.account as string).slice("@param:".length), where, at("/config", key));
    }
    else config[key] = (trigger.kind === "entity_record" && key === "entity_id" && linksReference(value)) || translate(value, where, at("/config", key));
  }
  if (connected && !("account" in config)) refuse(where, "/config", "a connected_app trigger names its connection with connection: ${param:…}");
  if (trigger.kind === "entity_record") checkMappingFroms(trigger.config?.input_mappings, where);
  if (isMessageTrigger(trigger)) {
    eachString(trigger.config, (text, here) => {
      if (readsPath(text, "properties.thread_id", "event.")) refuse(where, here, renamedThread("properties.thread_id", "properties.channel_thread_id"));
    }, "/config");
  }
  return { workflow: `@obj:workflow:${trigger.workflow}`, kind: trigger.kind, enabled: false, config };
}

function isMessageTrigger(trigger: TriggerSource): boolean {
  const event = trigger.config?.object_type;
  return trigger.kind === "connected_app" && typeof event === "string" && event.startsWith("message.");
}

// Whether a trigger on a message event reads the event's channel_thread_id or continues_channel_thread_id, which a
// build before CHANNEL_THREAD_PLATFORM does not write.
export function readsChannelThreadId(trigger: TriggerSource): boolean {
  let found = false;
  if (isMessageTrigger(trigger)) {
    eachString(trigger.config, (text) => {
      if (readsPath(text, ["properties.channel_thread_id", "properties.continues_channel_thread_id"], "event.")) found = true;
    }, "");
  }
  return found;
}

// The first platform month whose builds write captured and capture into the channel_data of a website chat message. An
// older build writes neither, so a filter on captured would never match there.
export const CHAT_CAPTURE_PLATFORM = "2028.03";

const CAPTURE_READS = ["channel_data.captured", "channel_data.capture"];

// Whether a workflow reads how a website chat visitor's picture was made, in any string of it. A read under an input
// that copies the event's properties is left to AgentFlow's lint, which sees the workflow's triggers.
export function holdsChatCapture(workflow: WorkflowSource): boolean {
  const names = ["trigger.", "trigger.events."].flatMap((parent) => CAPTURE_READS.map((member) => `${parent}${member}`));
  let found = false;
  eachString(workflow, (text) => {
    if (readsPath(text, names, "parent.")) found = true;
  }, "");
  return found;
}

// Whether a trigger on a message event reads how a website chat visitor's picture was made.
export function readsChatCapture(trigger: TriggerSource): boolean {
  let found = false;
  if (isMessageTrigger(trigger)) {
    eachString(trigger.config, (text) => {
      if (readsPath(text, CAPTURE_READS.map((member) => `properties.${member}`), "event.")) found = true;
    }, "");
  }
  return found;
}

// Whether a trigger reads email as the message contract records it, which a build before EMAIL_CHANNEL_PLATFORM does
// not: a message.* event on a connection parameter of category email, message.opted_out on any, or message.failed's
// permanent read in its filter or input mappings.
export function readsEmailChannel(trigger: TriggerSource, connections: Connections): boolean {
  const event = trigger.config?.object_type;
  if (typeof event !== "string") return false;
  const parameter = typeof trigger.config.connection === "string" ? /^\$\{param:([^}]+)\}$/.exec(trigger.config.connection)?.[1] : undefined;
  const onEmail = parameter !== undefined && connections.get(parameter)?.category === "email";
  const readsPermanent = ["filter", "input_mappings"].some((member) => JSON.stringify(trigger.config[member] ?? null).includes("properties.permanent"));
  return event === "message.opted_out" || (event.startsWith("message.") && onEmail) || (event === "message.failed" && readsPermanent);
}

// The first platform month whose builds record message.thread_closed, the event a conversation's close raises. An
// older build records no such event, so a trigger on it would install there and never fire.
export const THREAD_CLOSED_PLATFORM = "2028.02";

// Whether a trigger starts on a conversation's close.
export function triggersOnThreadClosed(trigger: TriggerSource): boolean {
  return trigger.kind === "connected_app" && trigger.config?.object_type === "message.thread_closed";
}

// What the install refuses of a schedule trigger: AgentFlow parses a five-field cron (minute hour day month weekday),
// refuses a shortcut step such as 5/5 in a rule being written, resolves the rule in an IANA time zone it requires, and
// starts the run with input_template, an object, as its input. It drops any other member.
const SCHEDULE_MEMBERS = CONFIG_MEMBERS.schedule_config!;
const CRON_FIELD_MAX = ["59", "23", "31", "12", "6"];

function checkSchedule(where: string, config: unknown): void {
  if (!isObject(config)) refuse(where, "/config", `expected { ${SCHEDULE_MEMBERS.join(", ")} }, not ${shown(config)}`);
  onlyMembers(config, SCHEDULE_MEMBERS, where, "/config");
  const { cron, timezone } = config;
  const fromParameter = typeof cron === "string" && cron.startsWith("${");
  const fields = typeof cron === "string" && !fromParameter ? cron.trim().split(/\s+/) : [];
  if (!fromParameter && fields.length !== 5) {
    refuse(where, "/config/cron", `a cron of five fields (minute hour day month weekday), such as "0 18 * * *", not ${shown(cron)}`);
  }
  fields.forEach((field, index) => {
    for (const part of field.split(",")) {
      const [start, step] = part.split("/");
      if (step === undefined) continue;
      const from = start!.replace(/^\+/, "");
      if (from === "*" || from === "?" || from.includes("-")) continue;
      refuse(where, "/config/cron", `the shortcut step ${part} is refused when the rule is written: write the range, as ${from}-${CRON_FIELD_MAX[index] ?? "max"}/${step}`);
    }
  });
  if (typeof timezone !== "string" || timezone.trim() === "") {
    refuse(where, "/config/timezone", `a schedule names the IANA time zone its cron is read in, such as "Europe/Paris" or \${param:timezone}, not ${shown(timezone)}`);
  }
  if (!timezone.startsWith("${")) {
    const zone = ianaZone(timezone);
    if (zone === undefined || /^[+-]\d/.test(timezone)) refuse(where, "/config/timezone", `${timezone} is not an IANA time zone, such as "Europe/Paris"`);
    if (zone.toLowerCase() === timezone.toLowerCase() && zone !== timezone) refuse(where, "/config/timezone", `AgentFlow reads a time zone's name as written: write ${zone}, not ${timezone}`);
  }
  if ("input_template" in config && !isObject(config.input_template)) {
    refuse(where, "/config/input_template", `the run's input, an object such as {}, not ${shown(config.input_template)}`);
  }
}

// The zone's name as the runtime spells it, or nothing for a name it does not know. Node's own list may lag the one
// AgentFlow reads, and takes names AgentFlow does not (an offset, another letter case), so both are judged apart.
function ianaZone(timeZone: string): string | undefined {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone }).resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

// The metadata of a record change a mapping may copy, as `event.event.<key>`.
const EVENT_META = ["record_id", "entity_id", "change_kind", "changed", "occurred_at", "trigger_depth"];

// What the install refuses of a record trigger's mapping: a `from` that is not under `event.`, the whole event, and an
// `event.event.<x>` that is neither a before-value nor one of the metadata keys. A connected_app trigger's mapping is
// read with or without the prefix, so it is not judged here.
function checkMappingFroms(mappings: unknown, where: string): void {
  if (!Array.isArray(mappings)) return;
  mappings.forEach((mapping, i) => {
    const here = at(at("/config/input_mappings", i), "from");
    const from = isObject(mapping) && typeof mapping.from === "string" ? mapping.from.trim() : undefined;
    if (from === undefined) refuse(where, here, "a mapping's from is a path under event.");
    if (from === "event" || from === "event.event" || from === "event.event.previous") {
      refuse(where, here, `${from} is not a value: map a field (event.<field>), a before-value (event.event.previous.<field>) or ${EVENT_META.map((key) => `event.event.${key}`).join(", ")}`);
    }
    const rest = from.startsWith("event.") ? from.slice("event.".length) : undefined;
    if (!rest) refuse(where, here, `${from} does not start with event.: a field is event.<field>, as event.${from}`);
    const meta = rest.startsWith("event.") ? rest.slice("event.".length) : undefined;
    if (meta !== undefined && !(meta.startsWith("previous.") && meta.length > "previous.".length) && !EVENT_META.includes(meta)) {
      refuse(where, here, `${from} names no field, before-value or event metadata: a before-value is event.event.previous.<field>, and the metadata is ${EVENT_META.map((key) => `event.event.${key}`).join(", ")}`);
    }
  });
}

export function actionObject(
  name: string,
  entry: ActionSource,
  workflowKeys: ReadonlySet<string>,
  entities: readonly string[],
  relationships: readonly string[] = [],
): ObjectEntry {
  const where = `action ${name}`;
  onlyMembers(entry, CONFIG_MEMBERS.action!, where, "");
  const action = entry.action;
  onlyMembers(action, CONFIG_MEMBERS.action_body!, where, "/action");
  const links = /^(?:relationship\.(.+)|\$\{relationship:(.+)\})$/.exec(String(entry.entity));
  if (!entities.includes(entry.entity) && relationships.includes(links?.[1] ?? links?.[2] ?? entry.entity)) {
    refuse(where, "/entity", `${entry.entity} is a relationship: this gives its links a record action, and a package gives them only views and metrics`);
  }
  if (!entities.includes(entry.entity)) refuse(where, "/entity", `${entry.entity} is not an entity of the package`);
  if (typeof action.key !== "string" || action.key === "") refuse(where, "/action/key", "a non-empty string");
  const body: Record<string, unknown> = { workflow: translate(action.workflow_id, where, "/action/workflow_id") };
  const target = /^@obj:workflow:(.+)$/.exec(body.workflow as string);
  if (!target || !workflowKeys.has(target[1]!)) refuse(where, "/action/workflow_id", `${action.workflow_id} is not a workflow of the package`);
  for (const member of ["label", "scope", "mode", "visible_when", "input_map", "tone", "icon"]) {
    if (member in action) body[member] = translate(action[member], where, at("/action", member));
  }
  return [`entity_action:${entry.entity}/${action.key}`, body];
}
