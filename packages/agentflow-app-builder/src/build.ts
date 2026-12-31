import fs from "node:fs";
import path from "node:path";
import { AGENT_RELATIONSHIPS_PLATFORM, holdsListedRelationships } from "./agent-relationships.js";
import { agentObject, skillObject } from "./assets.js";
import {
  APP_ACTOR_TESTS_PLATFORM,
  APP_AUDIENCE_PERMISSIONS_PLATFORM,
  APP_PERMISSIONS_PLATFORM,
  appPermissionObject,
  audiencePermissionsOf,
  carriedPlatformPermissions,
  checkPermissionReferences,
  holdsAppActorTest,
  holdsAppPermissions,
  holdsPermissionGrant,
  holdsRecommendedReaders,
  holdsViewAudience,
  PERMISSION_GRANTS_PLATFORM,
  RECOMMENDED_READERS_PLATFORM,
  suggestedRolesOf,
  VIEW_AUDIENCE_PLATFORM,
} from "./app-permissions.js";
import { dashboardObject } from "./dashboard.js";
import { documentTemplateObject } from "./document-template.js";
import { checkRange } from "./dependency-range.js";
import { at, checkReferences, checkVarPaths, isObject, kindOf, parameterOf, readJson, refuse, refuseLinksInManifest, renderFiles, translate, writeFiles, type ObjectEntry } from "./core.js";
import { entityObjects, entitySource, RECORD_PAGE_PLATFORM, type Grant } from "./entity.js";
import {
  checkModulePage,
  EXTENSIONS_PLATFORM,
  entitySourceBody,
  entitySourcesTogether,
  extensionBody,
  nameableKeysOf,
  QUERIED_BY_APP_PLATFORM,
  usesQueriedByApp,
  type AccessEntry,
  type EntitySourceContext,
  type PackageAccess,
} from "./invariants.js";
import { CONVERSATION_CHANNEL_PLATFORM, holdsConversationChannel } from "./conversation.js";
import { checkDocumentNarrowings, DOCUMENT_NARROWING_PLATFORM, holdsDocumentNarrowing } from "./document-narrowing.js";
import { checkDocumentScopes, holdsDocumentScope } from "./document-scope.js";
import { checkMemory, memoryRelationshipObject, memoryTypeObject } from "./memory.js";
import { checkEndMatches, checkRelationshipSteps, holdsLinkIdentity, RELATIONSHIP_FIND_PLATFORM, RELATIONSHIP_LINKS_PLATFORM, relationshipObject } from "./relationship.js";
import { assistantOf } from "./assistant.js";
import { checkLinkUses, holdsRelationshipLinks, linkObjects, relationshipSources } from "./links.js";
import { launcherOf } from "./launcher.js";
import { DOCUMENT_PLATFORM, DOCUMENT_SCOPE_PLATFORM, holdsDocumentContract } from "./document-contract.js";
import { checkMessageSummaries, holdsMessageActions, holdsWorkMessageActions, MESSAGE_ACTIONS_PLATFORM } from "./message-actions.js";
import { holdsMessageChoices, MESSAGE_CHOICES_PLATFORM } from "./message-choices.js";
import { holdsPercentileOrDuration, MEASURES_PLATFORM, METRICS_PLATFORM } from "./measures.js";
import { notificationsOf, openDefect } from "./notifications.js";
import { checkRunOutcomeSubjects, holdsRunOutcome, RUN_OUTCOME_PLATFORM } from "./run-outcome.js";
import { CONNECTION_SET_PLATFORM, MANIFEST_MEMBERS, manifestSource, OPTIONAL_MEMBERS, usesConnectionSet } from "./manifest.js";
import {
  actionObject,
  AGENT_FILES_PLATFORM,
  CHAT_CAPTURE_PLATFORM,
  AUTO_NUMBER_FLOOR_PLATFORM,
  CHANNEL_THREAD_PLATFORM,
  checkChannelThreadEntities,
  checkGraph,
  checkNotify,
  checkWorkflowTools,
  checkToolSettings,
  checkStream,
  checkCallTargets,
  checkIdFilters,
  checkSearchFields,
  checkTaskPages,
  checkUnitWrites,
  DECLINE_ROUTE_PLATFORM,
  EXPECT_EACH_PLATFORM,
  holdsAgentFiles,
  holdsChatCapture,
  readsChatCapture,
  readsSenderPlace,
  holdsAutoNumberFloor,
  holdsChannelThreadNames,
  holdsConversationReply,
  holdsDeclineRoute,
  holdsExpectEach,
  holdsMessage,
  holdsKnowledgeRecall,
  holdsPrivateSender,
  holdsToolSettings,
  messageStarted,
  holdsNotify,
  holdsTaskPage,
  NOTIFICATIONS_PLATFORM,
  installedKey,
  readsChannelThreadId,
  THREAD_CLOSED_PLATFORM,
  EMAIL_CHANNEL_PLATFORM,
  holdsEmailMessageMembers,
  readsEmailChannel,
  triggersOnThreadClosed,
  MESSAGE_PLATFORM,
  PRIVATE_SENDER_PLATFORM,
  TOOL_SETTINGS_PLATFORM,
  KNOWLEDGE_RECALL_PLATFORM,
  WORKFLOW_TOOL_ORDER_PLATFORM,
  startGrants,
  TASK_PAGES_PLATFORM,
  triggerObject,
  workflowObject,
  type ActionSource,
  type TriggerSource,
  type WorkflowSource,
} from "./workflow.js";

export interface Sections {
  workflows: Record<string, WorkflowSource>;
  order: string[];
  triggers: Record<string, TriggerSource>;
  actions: Record<string, ActionSource>;
}

export interface BuildOptions {
  configDir: string;
  sections: Sections;
  exposedSteps?: Record<string, string[]>;
  entityOrder?: string[];
}

// The sections merged, with the workflows' build-local names in publish order (a workflow comes after
// every workflow it calls). Every graph passes its checks, or this throws.
export function merge(sectionModules: Partial<Sections>[], order: string[]): Sections {
  const merged: Omit<Sections, "order"> = { workflows: {}, triggers: {}, actions: {} };
  for (const s of sectionModules) {
    for (const kind of ["workflows", "triggers", "actions"] as const) {
      for (const [name, item] of Object.entries(s[kind] ?? {})) {
        if (Object.hasOwn(merged[kind], name)) refuse("sections", at(`/${kind}`, name), "defined twice");
        (merged[kind] as Record<string, unknown>)[name] = item;
      }
    }
  }
  const ordered = order.filter((k) => k in merged.workflows);
  const missing = Object.keys(merged.workflows).filter((k) => !ordered.includes(k));
  if (missing.length) throw new Error(`add ${missing} to ORDER`);
  for (const k of ordered) {
    const w = merged.workflows[k]!;
    checkGraph(k, w.graph, false, undefined, "/graph", typeof w.key === "string" ? `workflow ${w.key}` : k);
  }
  return { ...merged, order: ordered };
}

// The longest name an MCP or A2A client is offered a tool under. A workflow's tool is named by its installed key.
const TOOL_NAME_LIMIT = 64;

// One line per workflow shipped switched on as a tool whose installed key is too long to be offered as one. The
// package still installs, with the workflow switched on; only clients outside AgentFlow cannot call it.
export function toolWarnings(packageId: unknown, sections: Sections): string[] {
  if (typeof packageId !== "string" || !packageId.includes("/")) return [];
  return sections.order.flatMap((name) => {
    const w = sections.workflows[name];
    if (w?.tool_enabled !== true) return [];
    const installed = installedKey(packageId, w.key);
    if ([...installed].length <= TOOL_NAME_LIMIT) return [];
    return [`workflow "${w.key}": its installed key "${installed}" is longer than ${TOOL_NAME_LIMIT} characters, so MCP and A2A clients are not offered it as a tool of its own`];
  });
}

// The input_map sources only a launch from a selection fills, which AgentFlow never offers a row-only action.
const SELECTION_SOURCE = /^(selection|parent\.id|related\.[^.]+\.selection)$/;

// One line per start parameter an action's workflow requires that nothing gives it. From an inputSchema, AgentFlow's
// record-action dialog and <agentflow-start-form> draw only the file lists that may take a folder, so such a
// parameter is never asked for, and every run the action starts fails at its Start step. A file list is left out,
// since whether it takes a folder depends on the steps that read it. A "default" binding gives nothing but the
// property's own default. A record.* binding counts on a bulk-only action, which <agentflow-start-form> starts as a row.
export function actionInputWarnings(sections: Sections): string[] {
  return Object.keys(sections.actions).sort().flatMap((name) => {
    const action = sections.actions[name]!.action;
    const key = /^\$\{workflow:(.+)\}$/.exec(String(action.workflow_id))?.[1];
    const schema = Object.values(sections.workflows).find((w) => w.key === key)?.input_schema as Record<string, any> | null | undefined;
    const properties = schema?.properties;
    if (!Array.isArray(schema?.required) || !isObject(properties)) return [];
    const rowOnly = (action.scope ?? "row") === "row";
    const gives = (from: unknown) => from !== "default" && !(rowOnly && typeof from === "string" && SELECTION_SOURCE.test(from));
    const inputMap: { from?: unknown; to?: unknown }[] = Array.isArray(action.input_map) ? action.input_map : [];
    const bound = new Set(inputMap.filter((b) => gives(b?.from)).map((b) => b?.to));
    return schema.required.flatMap((param: unknown) => {
      const property = properties[param as string];
      if (typeof param !== "string" || !isObject(property) || bound.has(`params.${param}`)) return [];
      if ("default" in property || "x-defaultExpr" in property) return [];
      if (property.type === "array" && isObject(property.items) && property.items.format === "attachment") return [];
      return [
        `action "${name}": workflow ${key} requires ${param}, which neither AgentFlow's button nor <agentflow-start-form> asks for, so every run the action starts fails at its Start step: bind it in input_map ({ from: "record.<field>", to: "params.${param}" }), give it a default, or leave it out of required`,
      ];
    });
  });
}

export const CONFIG_FOLDERS = ["entities", "entity_extensions", "entity_sources", "relationships", "memory_types", "memory_relationships", "agents", "skills", "dashboards", "document_templates", "app_permissions", "code", "build"];
const CONFIG_FILES = ["package-manifest.json"];
const FOLDERS = `the folders are ${CONFIG_FOLDERS.slice(0, -1).join(", ")} and ${CONFIG_FOLDERS.at(-1)}`;

// Dotfiles and the files an operating system leaves behind are never read and never refused.
const skipped = (name: string): boolean => name.startsWith(".") || /^(desktop\.ini|thumbs\.db)$/i.test(name);
// Notes an author keeps beside the config. In skills/ a .md is skill content, so only a .txt is a note there.
// A skill file is never a note, so one put in the wrong place is refused rather than left out unseen.
const isSkillFile = (name: string): boolean => /\.skill\.md$/i.test(name);
const isNote = (name: string): boolean => /\.(md|txt)$/i.test(name) && !isSkillFile(name);
const SKILLS_HOME = "a skill: skills go in config/skills/";
const isSkillNote = (name: string): boolean => /\.txt$/i.test(name);

const caseOf = (name: string, known: readonly string[]): string | undefined =>
  known.find((k) => k !== name && k.toLowerCase() === name.toLowerCase());

function isFolder(dir: string, name: string, where: string): boolean {
  try {
    return fs.statSync(path.join(dir, name)).isDirectory();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") refuse(where, "", `${name} is a link to nothing`);
    throw error;
  }
}

// The first file under `rel` (relative to `dir`) that is not skipped and not a note.
function firstOther(dir: string, rel: string, where: string, note: (name: string) => boolean): string | undefined {
  for (const name of fs.readdirSync(path.join(dir, rel))) {
    if (skipped(name)) continue;
    const child = `${rel}/${name}`;
    if (isFolder(dir, child, where)) {
      const found = firstOther(dir, child, where, note);
      if (found) return found;
    } else if (!note(name)) return child;
  }
  return undefined;
}

// A misnamed folder or a stray object file would otherwise be left out of the package without a word.
function checkLayout(configDir: string): void {
  for (const name of fs.readdirSync(configDir)) {
    if (skipped(name)) continue;
    const folder = isFolder(configDir, name, "config");
    if (CONFIG_FOLDERS.includes(name)) {
      if (!folder) refuse("config", "", `${name} is a file, where the builder reads a folder`);
    } else if (folder) {
      const found = firstOther(configDir, name, "config", isNote);
      const near = caseOf(name, CONFIG_FOLDERS);
      if (found && near) refuse("config", "", `${name}/ is not a folder the builder reads; did you mean ${near}/? Names are case-sensitive`);
      if (found && isSkillFile(found)) refuse("config", "", `${name}/ is not a folder the builder reads (it holds ${found}, ${SKILLS_HOME})`);
      if (found) refuse("config", "", `${name}/ is not a folder the builder reads (it holds ${found}); ${FOLDERS}`);
    } else if (isSkillFile(name)) {
      refuse("config", "", `${name} is ${SKILLS_HOME}`);
    } else if (!CONFIG_FILES.includes(name) && !isNote(name)) {
      const near = caseOf(name, CONFIG_FILES);
      if (near) refuse("config", "", `${name} is not a file the builder reads; did you mean ${near}? Names are case-sensitive`);
      refuse("config", "", `${name} is not a file the builder reads; the files are package-manifest.json and notes (.md, .txt)`);
    }
  }
}

// The files of a folder the builder reads, without notes. A subfolder of notes is skipped; one holding
// anything else is refused as a folder.
function filesOf(configDir: string, where: string, note: (name: string) => boolean, holds: string): string[] {
  const dir = path.join(configDir, where);
  if (!fs.existsSync(dir)) return [];
  const files: string[] = [];
  for (const name of fs.readdirSync(dir)) {
    if (skipped(name)) continue;
    if (isFolder(dir, name, where)) {
      const found = firstOther(dir, name, where, note);
      if (found) refuse(where, "", `${name}/ is a folder holding ${found}; ${where}/ holds ${holds} only`);
    } else if (!note(name)) files.push(name);
  }
  return files.sort();
}

const jsonStems = (
  configDir: string,
  where: "entities" | "entity_extensions" | "entity_sources" | "relationships" | "memory_types" | "memory_relationships" | "agents" | "dashboards" | "document_templates" | "app_permissions",
): string[] => {
  const names = filesOf(configDir, where, isNote, ".json files and notes");
  for (const name of names) if (isSkillFile(name)) refuse(where, "", `${name} is ${SKILLS_HOME}`);
  for (const name of names) if (!name.endsWith(".json")) refuse(where, "", `${name} is not a .json file`);
  return names.map((f) => f.slice(0, -".json".length)).sort();
};

// The entity files in the order the package lists them. `entityOrder` fixes that order and must name
// exactly the files found; without it they come sorted.
function entityKeys(configDir: string, entityOrder?: string[]): string[] {
  const found = jsonStems(configDir, "entities");
  if (!entityOrder) return found;
  if ([...entityOrder].sort().join() !== found.join()) {
    refuse("entities", "", `holds ${found} where entityOrder names ${[...entityOrder].sort()}`);
  }
  return entityOrder;
}

// The extensions of the package, each checked against the packages it requires. An extension is no entity: it is
// never among the entities or their sources, and a package extends each target once.
function extensionObjects(configDir: string, keys: readonly string[], access: PackageAccess): ObjectEntry[] {
  const extended = new Map<string, string>();
  return keys.map((key) => {
    const where = `entity_extensions/${key}.json`;
    const body = extensionBody(readJson(path.join(configDir, where)), key, where, access) as { extends: string };
    const earlier = extended.get(body.extends);
    if (earlier !== undefined) refuse(where, "/extends", `${body.extends} is already extended by ${earlier}`);
    extended.set(body.extends, key);
    return [`entity_extension:${key}`, body];
  });
}

// A required package's `access` as the builder reads it: each declared key with its level and fields. Nothing is
// validated here (the platform verifies the form); a level other than "write" reads as "read", and fields other than
// an array of strings as none.
function accessOf(value: unknown): ReadonlyMap<string, AccessEntry> {
  if (!isObject(value)) return new Map();
  return new Map(
    Object.entries(value).map(([key, entry]) => [
      key,
      {
        access: isObject(entry) && entry.access === "write" ? "write" : "read",
        fields: new Set(isObject(entry) && Array.isArray(entry.fields) ? entry.fields.filter((f): f is string => typeof f === "string") : []),
      } satisfies AccessEntry,
    ]),
  );
}

// The entity sources of the package, each a source on an entity of a required package that the manifest's access
// lets it write. A source is no entity: it is never among the entities, and it is never exported.
function entitySourceObjects(configDir: string, keys: readonly string[], access: PackageAccess, ctx: EntitySourceContext): ObjectEntry[] {
  const read = keys.map((key) => ({ stem: key, where: `entity_sources/${key}.json`, file: undefined as unknown }));
  const objects = read.map((item): ObjectEntry => {
    item.file = readJson(path.join(configDir, item.where));
    return [`entity_source:${item.stem}`, entitySourceBody(item.file, item.stem, item.where, access, ctx)];
  });
  entitySourcesTogether(read, access, ctx);
  return objects;
}

// The package's own entities an `exports` list names, as logical keys.
function exportsOf(value: unknown, entities: readonly string[]): string[] {
  const where = "package-manifest.json";
  if (value === undefined) return [];
  if (!Array.isArray(value)) refuse(where, "/exports", "must be an array of ${entity:key}");
  const out: string[] = [];
  value.forEach((item, i) => {
    const here = at("/exports", i);
    refuseLinksInManifest(item, where, here);
    const key = translate(item, where, here);
    if (typeof key !== "string" || !key.startsWith("@obj:entity:")) refuse(where, here, "must be an ${entity:key}");
    const logical = key.slice("@obj:".length);
    if (!entities.includes(logical.slice("entity:".length))) refuse(where, here, `${logical} names no entity of the package`);
    if (out.includes(logical)) refuse(where, here, `${logical} is listed twice`);
    out.push(logical);
  });
  return out;
}

// The egress translated. An entry naming a connection reaches the hosts of whatever connection the admin binds
// to that parameter, so the parameter must be a connection one.
function egressOf(value: unknown, connections: ReadonlyMap<string, unknown>): unknown {
  const where = "package-manifest.json";
  if (!Array.isArray(value)) return value;
  return value.map((entry, index) => {
    if (!entry || typeof entry !== "object" || !Object.hasOwn(entry, "connection")) return entry;
    const pointer = `/egress/${index}/connection`;
    const param = parameterOf((entry as Record<string, unknown>).connection, where, pointer);
    const key = param.slice("@param:".length);
    if (!connections.has(key)) refuse(where, pointer, `${key} is not a connection_ref parameter`);
    return { ...entry, connection: param };
  });
}

const PLATFORM_MONTH = /^\d{4}\.(0[1-9]|1[0-2])$/;

// The oldest platform month this SDK release writes for: the build refuses a `minPlatformVersion` below it, and the
// release's changelog section states the same month (the release check holds the two together).
export const PLATFORM_FLOOR = "2026.10";

// The platform month a package needs: its own, raised to the highest month any feature it uses requires. `needs`
// pairs each feature the package uses with its month and what to call it in the line that tells of a raise.
// A month below the SDK's floor is refused. A value that is no month is left for verification to refuse.
function platformFor(declared: unknown, needs: [string, string][], onRaise?: (line: string) => void): unknown {
  if (typeof declared !== "string" || !PLATFORM_MONTH.test(declared)) return declared;
  if (declared < PLATFORM_FLOOR) {
    refuse("package-manifest.json", "/minPlatformVersion", `${declared} is below this SDK's floor, ${PLATFORM_FLOOR}: set minPlatformVersion to ${PLATFORM_FLOOR} or later`);
  }
  if (needs.length === 0) return declared;
  const top = needs.reduce((high, [month]) => (month > high ? month : high), needs[0]![0]);
  if (declared >= top) return declared;
  const causes = needs.filter(([month]) => month === top).map(([, cause]) => cause);
  onRaise?.(`minPlatformVersion: ${top}, raised from ${declared} for ${causes.join(" and ")}`);
  return top;
}

// `onRaise` hears the one line that says the build raised `minPlatformVersion`, and why; it is not called otherwise.
export function buildPackage(
  { configDir, sections, exposedSteps = {}, entityOrder }: BuildOptions,
  onRaise?: (line: string) => void,
): Record<string, string> {
  const { workflows, order, triggers, actions } = sections;
  const workflowKeys = new Set(order.map((name) => workflows[name]!.key));
  const objects: ObjectEntry[] = [];
  const grants: Grant[] = [];

  const source = manifestSource(configDir);
  checkLayout(configDir);
  const entities = entityKeys(configDir, entityOrder);
  const extensions = jsonStems(configDir, "entity_extensions");
  const entitySources = jsonStems(configDir, "entity_sources");
  const relationships = jsonStems(configDir, "relationships");
  const memoryTypes = jsonStems(configDir, "memory_types");
  const memoryRelationships = jsonStems(configDir, "memory_relationships");
  for (const key of memoryTypes) {
    if (memoryRelationships.includes(key)) {
      refuse("memory_relationships", "", `${key} is also a memory type: a type and a relationship share one key space, so give one of them another key`);
    }
  }
  const agents = jsonStems(configDir, "agents");
  const dashboards = jsonStems(configDir, "dashboards");
  const templates = jsonStems(configDir, "document_templates");
  const permissions = jsonStems(configDir, "app_permissions");
  const params = new Map(source.parameters.map((p) => [p.key, p.type]));
  const connections = new Map(
    source.parameters.filter((p) => p.type === "connection_ref").map((p) => [p.key, { category: p.category, multiple: p.multiple === true }]),
  );
  const requiredPackages = (source.requires as { packages?: unknown } | undefined)?.packages;
  if (Array.isArray(requiredPackages)) {
    requiredPackages.forEach((p, i) => {
      if (isObject(p)) checkRange(p.range, `/requires/packages/${i}/range`);
      const listed = isObject(p) && isObject(p.access) ? Object.keys(p.access) : [];
      for (const key of listed) refuseLinksInManifest(key, "package-manifest.json", at(`/requires/packages/${i}/access`, key));
    });
  }
  const requiredViews = (source.requires as { entity_views?: unknown } | undefined)?.entity_views;
  (Array.isArray(requiredViews) ? requiredViews : []).forEach((view: unknown, i: number) => {
    if (isObject(view)) refuseLinksInManifest(`entity_view:${String(view.key)}`, "package-manifest.json", `/requires/entity_views/${i}/key`);
  });
  const access: PackageAccess = new Map(
    (Array.isArray(requiredPackages) ? requiredPackages : []).flatMap((p) =>
      typeof p?.id === "string" ? [[p.id as string, accessOf(p.access)] as const] : [],
    ),
  );
  const packages = new Set(access.keys());
  const notifications = "notifications" in source ? notificationsOf(source.notifications, "ui" in source) : undefined;
  const sources = new Map(entities.map((key) => [key, entitySource(configDir, key)]));
  for (const key of permissions) objects.push(appPermissionObject(configDir, key));
  const declared = new Map(
    objects.filter(([key]) => kindOf(key) === "app_permission").map(([key, body]) => [key, isObject(body) && body.deprecated === true]),
  );
  for (const key of entities) {
    // A routing rule's `when` reads the record as it is saved, so it may take an item of a list the record holds.
    const { work, ...declaration } = sources.get(key)!;
    checkVarPaths(declaration, `entities/${key}.json`, "", true);
    checkVarPaths(work, `entities/${key}.json`, "/work");
    const entity = entityObjects(configDir, key, entities, params, sources, connections, packages, declared);
    checkModulePage(sources.get(key)!, "ui" in source, `entities/${key}.json`);
    const recordPage = sources.get(key)!.record_page;
    if (typeof recordPage === "string") {
      const defect = openDefect(recordPage, "ui" in source);
      if (defect) refuse(`entities/${key}.json`, "/record_page", defect);
    }
    objects.push(...entity.objects);
    grants.push(...entity.grants);
  }
  objects.push(...extensionObjects(configDir, extensions, access));
  objects.push(...entitySourceObjects(configDir, entitySources, access, { params, connections, entities: sources, packages }));
  for (const key of relationships) objects.push(relationshipObject(configDir, key));
  const links = relationshipSources(configDir, relationships);
  for (const [key, file] of links) objects.push(...linkObjects(key, file, sources));
  for (const key of memoryTypes) objects.push(memoryTypeObject(configDir, key, params));
  for (const key of memoryRelationships) objects.push(memoryRelationshipObject(configDir, key));
  const skillFiles = filesOf(configDir, "skills", isSkillNote, ".SKILL.md files and .txt notes");
  for (const name of skillFiles) {
    if (!name.endsWith(".SKILL.md")) refuse("skills", "", `${name} is not a .SKILL.md file: a skill's file is <name>.SKILL.md`);
  }
  for (const file of skillFiles) objects.push(skillObject(configDir, file));
  for (const key of agents) objects.push(agentObject(configDir, key));
  for (const key of templates) objects.push(documentTemplateObject(configDir, `${key}.json`, entities));
  const kindKeys = new Set(((notifications?.kinds ?? []) as { key: string }[]).map((kind) => kind.key));
  let sendsNotices = false;
  const messaged = messageStarted(triggers);
  const builtWorkflows: [string, Record<string, unknown>][] = [];
  for (const name of order) {
    const built = workflowObject(workflows[name]!, configDir, exposedSteps, entities, connections);
    checkNotify(`workflow ${workflows[name]!.key}`, built.nodes, kindKeys);
    if (messaged.has(workflows[name]!.key)) checkToolSettings(`workflow ${workflows[name]!.key}`, built.nodes, String(source.id));
    checkStream(`workflow ${workflows[name]!.key}`, built.nodes);
    checkTaskPages(built.nodes, "ui" in source, `workflow ${workflows[name]!.key}`);
    checkUnitWrites(`workflow ${workflows[name]!.key}`, built.nodes, sources);
    checkSearchFields(`workflow ${workflows[name]!.key}`, built.nodes, sources);
    checkChannelThreadEntities(`workflow ${workflows[name]!.key}`, built.nodes, sources);
    checkIdFilters(`workflow ${workflows[name]!.key}`, built.nodes);
    checkVarPaths(built.nodes, `workflow ${workflows[name]!.key}`, "/graph/nodes");
    sendsNotices ||= holdsNotify(built.nodes);
    builtWorkflows.push([workflows[name]!.key, built]);
    objects.push([`workflow:${workflows[name]!.key}`, built]);
  }
  const toolOrder = checkWorkflowTools(builtWorkflows);
  // A workflow has one trigger: the install refuses a second (the workflow already has a trigger).
  const triggered = new Map<string, string>();
  for (const name of Object.keys(triggers).sort()) {
    const first = triggered.get(triggers[name]!.workflow);
    if (first !== undefined) {
      refuse(`trigger ${name}`, "/workflow", `${triggers[name]!.workflow} already has trigger ${first}: a workflow has at most one trigger`);
    }
    triggered.set(triggers[name]!.workflow, name);
    checkVarPaths(triggers[name], `trigger ${name}`, "");
    objects.push([`trigger:${name}`, triggerObject(name, triggers[name]!, workflowKeys, connections)]);
  }
  for (const [key, built] of builtWorkflows) checkCallTargets(`workflow ${key}`, built.nodes, triggered);
  checkRunOutcomeSubjects(triggers, new Map(builtWorkflows));
  for (const name of Object.keys(actions).sort()) {
    checkVarPaths(actions[name], `action ${name}`, "", true);
    objects.push(actionObject(name, actions[name]!, workflowKeys, entities, relationships));
  }
  const metrics = new Set(objects.filter(([key]) => kindOf(key) === "entity_metric").map(([key]) => key));
  for (const key of dashboards) objects.push(dashboardObject(configDir, `${key}.json`, entities, metrics, String(source.id), relationships));
  for (const name of order) grants.push(...startGrants(workflows[name]!));

  checkMemory(objects);
  checkDocumentScopes(objects);
  checkDocumentNarrowings(objects);
  checkMessageSummaries(objects);
  checkEndMatches(objects, access);
  checkRelationshipSteps(objects);
  checkLinkUses(objects, links, sources);
  const seen = new Set<string>();
  for (const [key] of objects) {
    if (seen.has(key)) throw new Error(`${key} is built twice`);
    seen.add(key);
  }
  const grantKeys = new Set<string>();
  for (const { key } of grants) {
    if (grantKeys.has(key)) throw new Error(`grant ${key} is built twice`);
    grantKeys.add(key);
  }

  const added: Record<string, unknown> = {
    features: {},
    objects: objects.map(([key]) => ({ key, kind: kindOf(key) })),
    grants,
  };
  const valueOf = (key: string): unknown => {
    if (key in added) return added[key];
    switch (key) {
      case "exports":
        return exportsOf(source.exports, entities);
      case "egress":
        return egressOf(source.egress, connections);
      case "minPlatformVersion":
        return platformFor(
          source.minPlatformVersion,
          (
            [
              [order.some((name) => holdsDeclineRoute(workflows[name]!.graph)), DECLINE_ROUTE_PLATFORM, "a signing step's decline route"],
              [order.some((name) => holdsTaskPage(workflows[name]!.graph)), TASK_PAGES_PLATFORM, "a Human step's page"],
              [order.some((name) => holdsMessageActions(workflows[name]!.graph)), MESSAGE_ACTIONS_PLATFORM, "a Human step's messageActions"],
              [
                objects.some(([key, body]) => key.startsWith("entity:") && holdsWorkMessageActions(body)),
                MESSAGE_ACTIONS_PLATFORM,
                "an entity's work.message_actions",
              ],
              [notifications !== undefined, NOTIFICATIONS_PLATFORM, "the notifications member"],
              [sendsNotices, NOTIFICATIONS_PLATFORM, "a Notify step"],
              [order.some((name) => holdsMessage(workflows[name]!.graph)), MESSAGE_PLATFORM, "a Message step"],
              [order.some((name) => holdsMessageChoices(workflows[name]!.graph)), MESSAGE_CHOICES_PLATFORM, "a Message step's choices"],
              [order.some((name) => holdsToolSettings(workflows[name]!.graph)), TOOL_SETTINGS_PLATFORM, "an Agent step's toolSettings"],
              [order.some((name) => holdsPrivateSender(workflows[name]!.graph)), PRIVATE_SENDER_PLATFORM, 'a tool that requires "private_sender"'],
              [order.some((name) => readsSenderPlace(workflows[name]!)), PRIVATE_SENDER_PLATFORM, "a read of workflow.sender.place"],
              [order.some((name) => holdsAgentFiles(workflows[name]!.graph)), AGENT_FILES_PLATFORM, "an Agent step's attachments"],
              [order.some((name) => holdsKnowledgeRecall(workflows[name]!.graph)), KNOWLEDGE_RECALL_PLATFORM, "an Agent step's knowledge or memory searchTool"],
              [order.some((name) => holdsDocumentNarrowing(workflows[name]!.graph)), DOCUMENT_NARROWING_PLATFORM, "an Agent step's agentRef.narrowing.documents"],
              [toolOrder, WORKFLOW_TOOL_ORDER_PLATFORM, "a workflow tool listed after the workflow that binds it in ORDER"],
              [order.some((name) => holdsAutoNumberFloor(workflows[name]!.graph)), AUTO_NUMBER_FLOOR_PLATFORM, "an Auto Number step's floor"],
              [order.some((name) => holdsExpectEach(workflows[name]!.graph)), EXPECT_EACH_PLATFORM, "an update_each step's expect.each"],
              [holdsRunOutcome(triggers), RUN_OUTCOME_PLATFORM, "a run-outcome trigger"],
              [usesConnectionSet(source.parameters), CONNECTION_SET_PLATFORM, "a connection set"],
              [
                order.some((name) => holdsChannelThreadNames(workflows[name]!)) || Object.values(triggers).some(readsChannelThreadId),
                CHANNEL_THREAD_PLATFORM,
                "the channel thread's new names",
              ],
              [
                order.some((name) => holdsChatCapture(workflows[name]!)) || Object.values(triggers).some(readsChatCapture),
                CHAT_CAPTURE_PLATFORM,
                "a website chat message's captured or capture",
              ],
              [Object.values(triggers).some(triggersOnThreadClosed), THREAD_CLOSED_PLATFORM, "a trigger on message.thread_closed"],
              [
                Object.values(triggers).some((trigger) => readsEmailChannel(trigger, connections)),
                EMAIL_CHANNEL_PLATFORM,
                "a message.* trigger on an email connection, on message.opted_out, or reading message.failed's permanent",
              ],
              [order.some((name) => holdsEmailMessageMembers(workflows[name]!.graph)), EMAIL_CHANNEL_PLATFORM, "a Message step's cc, subject, replyTo or channel"],
              [[...sources.values()].some(holdsConversationChannel), CONVERSATION_CHANNEL_PLATFORM, "a conversation bound to a channel"],
              [
                order.some((name) => holdsConversationReply(workflows[name]!.graph)),
                CONVERSATION_CHANNEL_PLATFORM,
                "a Message step's conversation, draft or answers, or an Agent or Entity Record step's channelThread",
              ],
              [extensions.length > 0, EXTENSIONS_PLATFORM, "an entity extension"],
              [[...sources.values()].some(usesQueriedByApp), QUERIED_BY_APP_PLATFORM, "a field's queriedByApp"],
              [
                objects.some(([key, body]) => (key.startsWith("dashboard:") || key.startsWith("entity_view:")) && holdsPercentileOrDuration(body)),
                MEASURES_PLATFORM,
                "a percentile or duration measure",
              ],
              [
                objects.some(([key, body]) => key.startsWith("entity:") && holdsDocumentContract(body)),
                DOCUMENT_PLATFORM,
                "an entity's document contract",
              ],
              [
                objects.some(([key, body]) => key.startsWith("agent:") && holdsDocumentScope(body)),
                DOCUMENT_SCOPE_PLATFORM,
                "an agent's document_scope",
              ],
              [metrics.size > 0, METRICS_PLATFORM, "an entity metric"],
              [holdsAppPermissions(objects, source.suggestedRoles), APP_PERMISSIONS_PLATFORM, "an app permission or suggestedRoles"],
              [holdsAppActorTest(objects), APP_ACTOR_TESTS_PLATFORM, "a rule or a stage move that tests holds_permission or is_app_run"],
              ["audiencePermissions" in source, APP_AUDIENCE_PERMISSIONS_PLATFORM, "audiencePermissions"],
              [holdsViewAudience(objects), VIEW_AUDIENCE_PLATFORM, "a view's audience"],
              [holdsRecommendedReaders(objects), RECOMMENDED_READERS_PLATFORM, "a field's recommendedReaders"],
              [holdsPermissionGrant(grants), PERMISSION_GRANTS_PLATFORM, "an entity grant to an app permission"],
              [holdsListedRelationships(objects), AGENT_RELATIONSHIPS_PLATFORM, "the relationships an agent or an Agent step lists"],
              [holdsLinkIdentity(objects), RELATIONSHIP_FIND_PLATFORM, "a relationship's identity or end_match, or a relationship step's find, link or endKey"],
              [holdsRelationshipLinks(objects), RELATIONSHIP_LINKS_PLATFORM, "a relationship's views or metrics, or a tile, a trigger or a Start step over its links"],
              [[...sources.values()].some((file) => "record_page" in file), RECORD_PAGE_PLATFORM, "an entity's record_page"],
            ] as [boolean, string, string][]
          ).flatMap(([used, month, cause]) => (used ? [[month, cause] as [string, string]] : [])),
          onRaise,
        );
      case "suggestedRoles":
        return suggestedRolesOf(
          source.suggestedRoles,
          new Set(permissions.map((key) => `app_permission:${key}`)),
          carriedPlatformPermissions(source.requires, grants),
        );
      case "audiencePermissions":
        return audiencePermissionsOf(
          source.audiencePermissions,
          new Map(
            objects
              .filter(([key]) => kindOf(key) === "app_permission")
              .map(([key, body]) => [key, isObject(body) && body.deprecated === true]),
          ),
        );
      case "launcher":
        return launcherOf(source.launcher, "ui" in source);
      case "notifications":
        return notifications;
      case "assistant":
        return assistantOf(
          source.assistant,
          new Map(entities.map((name) => [name, nameableKeysOf(sources.get(name)!)])),
          new Set(skillFiles.map((file) => file.replace(/\.SKILL\.md$/, ""))),
        );
      default:
        return source[key];
    }
  };
  const manifest = Object.fromEntries(
    MANIFEST_MEMBERS.filter((key) => !OPTIONAL_MEMBERS.has(key) || key in source || key === "exports").map((key) => [key, valueOf(key)]),
  ) as { parameters: { key: string }[]; requires: { entities: { key: string }[] } };
  checkPermissionReferences(objects);
  checkReferences(objects, manifest);
  return renderFiles(manifest, objects);
}

export function writePackage(options: BuildOptions, packageDir: string, onRaise?: (line: string) => void): number {
  return writeFiles(packageDir, buildPackage(options, onRaise));
}
