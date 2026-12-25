import { at, clip, isObject, kindOf, members, refuse, type ObjectEntry } from "./core.js";
import { fieldOf, SYSTEM_FIELDS, type EntitySource } from "./invariants.js";
import { CONFIG_MEMBERS } from "./members.js";
import { chars, checkLabel, LANGUAGE_TAG, MAX_BODY_CHARS, MAX_LABEL_CHARS, MAX_TITLE_CHARS } from "./notifications.js";
import { eachNode } from "./workflow.js";

// The first platform month whose builds read a Human step's messageActions, which an older one drops unread, and an
// entity's work.message_actions, which an older one refuses.
export const MESSAGE_ACTIONS_PLATFORM = "2028.03";

// The limits and is_summary_field of backend/crates/agentflow-app-packages/src/message_actions/.
const MAX_STEP_ACTIONS = 4;
const MAX_SUMMARY_FIELDS = 8;
const MAX_WORK_ACTIONS = 12;
const MAX_ACTIONS_AT_A_STATUS = 4;
const ACTION_TONES = ["neutral", "primary", "success", "danger", "warning"];
const ACTION_KEY = /^[a-z](?:[a-z0-9]|_(?!_)){0,39}$/;
const SUMMARY_TYPES = ["text", "number", "boolean", "date", "datetime", "enum", "reference", "auto_number", "formula"];

// Whether a message can show the field: one plain value.
const isSummaryField = (field: Record<string, unknown>): boolean => field.format !== "richtext" && SUMMARY_TYPES.includes(field.type as string);

// Each name between braces in `text`, in order; one whose brace never closes is what follows it. "{{" is a literal
// brace.
function* placeholders(text: string): Generator<{ name: string; closed: boolean }> {
  let rest = text;
  for (let brace = rest.indexOf("{"); brace !== -1; brace = rest.indexOf("{")) {
    const after = rest.slice(brace + 1);
    if (after.startsWith("{")) {
      rest = after.slice(1);
      continue;
    }
    const inside = after.split("{", 1)[0]!;
    const close = inside.indexOf("}");
    yield close === -1 ? { name: inside, closed: false } : { name: inside.slice(0, close), closed: true };
    rest = after.slice(inside.length);
  }
}

// One text, or a map from language tag to text.
export type Text = string | Record<string, string>;

export interface MessageActionsOptions {
  // The step's actions the message carries, by id; every action of the step when left out. A label replaces the
  // action's own on the button.
  actions?: { action: string; label?: Text }[];
  // Fields of the record the Start of the step's own graph binds, in the order they are shown.
  summary?: string[];
  // These two may hold {app}, {record} and any field of summary, as {vendor}.
  subject?: Text;
  intro?: Text;
}

// A Human step's messageActions: the notification about its task carries the step's buttons. The build checks it, since
// only there are the step and its graph at hand.
export const messageActions = (options: MessageActionsOptions = {}): MessageActionsOptions => options;

// Whether any step, at any loop depth, carries messageActions.
export function holdsMessageActions(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    if (node.parameters?.messageActions != null) found = true;
  }, "");
  return found;
}

// Every step that carries messageActions, with the subject the Start of its own graph binds: a For Each body runs about
// its item, never about the outer run's record. A set of records is no subject.
function eachMessage(nodes: unknown, visit: (node: any, pointer: string, subject: { entityId?: unknown } | undefined) => void, pointer = "/graph/nodes"): void {
  if (!Array.isArray(nodes)) return;
  const bound = nodes.find((node) => node?.node_type === "start")?.parameters?.inputContract?.subject;
  const subject = bound?.kind === "entity" && bound.arity !== "multiple" ? bound : undefined;
  nodes.forEach((node, i) => {
    const here = at(pointer, i);
    if (node?.parameters?.messageActions != null) visit(node, `${here}/parameters/messageActions`, subject);
    if (node?.node_type === "for_each") eachMessage(node.parameters?.body?.nodes, visit, `${here}/parameters/body/nodes`);
  });
}

const NO_RECORD = "the Start of the step's own workflow or loop body binds no single record";

// The action a signed envelope follows, which only signing can take: signedActionId, or a signing step's sole action.
function signatureAction(parameters: any, own: string[]): string | undefined {
  if (parameters.signing == null) return undefined;
  const { signedActionId } = parameters.signing;
  return typeof signedActionId === "string" ? signedActionId : own.length === 1 ? own[0] : undefined;
}

function checkActions(entries: unknown, parameters: any, where: string, pointer: string): void {
  const steps: unknown[] = Array.isArray(parameters.actions) ? parameters.actions : [];
  const own = steps.flatMap((action) => (isObject(action) && typeof action.id === "string" ? [action.id] : []));
  const signature = signatureAction(parameters, own);
  const all = entries == null;
  if (!all && !Array.isArray(entries)) refuse(where, pointer, 'must be a list of { action: "<action id>", label? }; leave it out for every action of the step');
  if (all && own.length === 0) refuse(where, pointer, "the step has no actions for its message to carry: give it one, or drop messageActions");
  const carried: unknown[] = all ? own : (entries as unknown[]).map((entry, i) => {
    if (!isObject(entry)) refuse(where, at(pointer, i), 'must be an object: { action: "<action id>", label? }');
    members(entry, ["action", "label"], where, at(pointer, i));
    return entry.action;
  });
  if (carried.length === 0) refuse(where, pointer, "names at least one of the step's actions; leave it out for every action of the step");
  if (carried.length > MAX_STEP_ACTIONS) {
    refuse(where, pointer, `${all ? "is left out, so the message would carry all" : "holds"} ${carried.length} actions, and a message carries at most ${MAX_STEP_ACTIONS}: name the ones it needs`);
  }
  carried.forEach((id, i) => {
    const here = all ? pointer : at(at(pointer, i), "action");
    if (typeof id !== "string" || !own.includes(id)) {
      refuse(where, here, `must be the id of one of the step's actions (${own.join(", ") || "it has none"}), not ${clip(JSON.stringify(id) ?? "nothing")}`);
    }
    if (carried.indexOf(id) !== i) refuse(where, here, all ? `two of the step's actions have the id ${id}: give each its own` : `${id} is listed twice`);
    if (id === signature) refuse(where, here, `only signing takes ${id}, so a message cannot carry it: name the step's other actions, or drop messageActions`);
  });
}

function checkSummary(summary: unknown, hasSubject: boolean, where: string, pointer: string): string[] {
  if (summary == null) return [];
  if (!Array.isArray(summary)) refuse(where, pointer, "must be a list of field keys");
  if (summary.length > MAX_SUMMARY_FIELDS) refuse(where, pointer, `holds ${summary.length} fields, and a message shows at most ${MAX_SUMMARY_FIELDS}`);
  summary.forEach((field, i) => {
    if (typeof field !== "string" || field.trim() === "") refuse(where, at(pointer, i), "must be the key of a field of the run's record");
    if (summary.indexOf(field) !== i) refuse(where, at(pointer, i), `${field} is listed twice`);
  });
  if (summary.length > 0 && !hasSubject) refuse(where, pointer, `${NO_RECORD}: bind one there, or drop the summary`);
  return summary;
}

// Checks one text of the block, each language on its own; `judge` hears each name between braces, or undefined for a
// brace that never closes.
function checkText(text: unknown, min: number, max: number, where: string, pointer: string, judge: (name: string | undefined, here: string) => void): void {
  if (text == null) return;
  checkLabel(text, pointer, min, max, false, where);
  const texts: [string, string][] =
    typeof text === "string" ? [[text, pointer]] : Object.entries(text as Record<string, string>).map(([tag, value]) => [value, at(pointer, tag)]);
  for (const [value, here] of texts) {
    if (value.includes("{{")) refuse(where, here, "takes no template, so {{ cannot be in it: the subject and the intro take placeholders such as {record}");
    for (const { name, closed } of placeholders(value)) judge(closed ? name : undefined, here);
  }
}

// What one workflow alone shows of its messageActions: every rule but whether the record has the summary's fields.
export function checkMessageActions(nodes: unknown, where: string): void {
  eachMessage(nodes, (node, pointer, subject) => {
    if (node.node_type !== "human") refuse(where, pointer, "messageActions belongs on a Human step");
    const block = node.parameters.messageActions;
    if (!isObject(block)) refuse(where, pointer, "must be an object, written with messageActions({ actions, summary, subject, intro })");
    members(block, ["actions", "summary", "subject", "intro"], where, pointer);
    checkActions(block.actions, node.parameters, where, at(pointer, "actions"));
    const fields = checkSummary(block.summary, subject !== undefined, where, at(pointer, "summary"));
    ((block.actions ?? []) as { label?: unknown }[]).forEach((entry, i) => {
      checkText(entry.label, 1, MAX_LABEL_CHARS, where, at(at(at(pointer, "actions"), i), "label"), (_name, here) =>
        refuse(where, here, "a button takes no placeholder: write its text without braces"),
      );
    });
    const filled = (name: string | undefined, here: string): void => {
      if (name === undefined) refuse(where, here, "opens a brace that never closes: write a placeholder as {record}");
      if (name === "app") return;
      if (subject === undefined) {
        refuse(where, here, `nothing fills {${clip(name)}}: only {app} can be used without a record, while {record} or a field listed in summary needs one, and ${NO_RECORD}`);
      }
      if (name !== "record" && !fields.includes(name)) {
        refuse(where, here, `nothing fills {${clip(name)}}: use {app}, {record} or a field listed in summary`);
      }
    };
    checkText(block.subject, 1, MAX_TITLE_CHARS, where, at(pointer, "subject"), filled);
    checkText(block.intro, 0, MAX_BODY_CHARS, where, at(pointer, "intro"), filled);
  });
}

// What the package alone shows of the fields those summaries name, for the entities it declares. An entity of another
// package is judged when the workflow is published.
export function checkMessageSummaries(objects: ObjectEntry[]): void {
  const bodies = new Map(objects);
  for (const [key, workflow] of objects) {
    if (kindOf(key) !== "workflow") continue;
    eachMessage((workflow as { nodes?: unknown }).nodes, (node, pointer, subject) => {
      const local = /^@obj:entity:(.+)$/.exec(String(subject?.entityId))?.[1];
      const entity = bodies.get(`entity:${local}`);
      if (local === undefined || !isObject(entity)) return;
      ((node.parameters.messageActions.summary ?? []) as string[]).forEach((name, i) => {
        const field = bodies.get(`entity_field:${local}/${name}`) ?? fieldOf({ ...entity, key: local, fields: [] }, name);
        // The platform adds these to an entity that does not declare them, and each holds one plain value.
        if (field === undefined && [...SYSTEM_FIELDS, "name"].includes(name)) return;
        const where = `workflow ${key.slice("workflow:".length)}`;
        const here = at(at(pointer, "summary"), i);
        if (!isObject(field)) refuse(where, here, `the entity ${local} has no field ${clip(name)}`);
        if (!isSummaryField(field)) {
          refuse(where, here, `a message cannot show ${field.format === "richtext" ? "rich text" : `a ${String(field.type)}`}: choose a field that holds one plain value`);
        }
      });
    });
  }
}

// Whether an entity body declares work.message_actions.
export const holdsWorkMessageActions = (entity: unknown): boolean =>
  isObject(entity) && isObject(entity.work) && entity.work.message_actions != null;

interface WorkMessageAction {
  key: string;
  kind: "move" | "claim";
  to?: string | null;
  label?: Text | null;
  tone?: string | null;
}

interface WorkMessageActions {
  actions?: WorkMessageAction[] | null;
  summary?: string[] | null;
  subject?: Text | null;
  intro?: Text | null;
}

const isText = (value: unknown): boolean =>
  typeof value === "string" || (isObject(value) && Object.values(value).every((text) => typeof text === "string"));

function readWorkMessageActions(block: unknown, where: string, pointer: string): WorkMessageActions {
  const malformed: (here: string) => never = (here) =>
    refuse(
      where,
      here,
      "message_actions cannot be read, so keep only actions, summary, subject and intro in it, and only key, kind (move or claim), to, label and tone in each action, and give each a value of the type it takes.",
    );
  const object = (value: unknown, allowed: readonly string[], here: string): Record<string, unknown> => {
    if (!isObject(value)) malformed(here);
    for (const member of Object.keys(value)) if (!allowed.includes(member)) malformed(at(here, member));
    return value;
  };
  const optional = (value: Record<string, unknown>, member: string, reads: (item: unknown) => boolean, here: string): void => {
    if (value[member] != null && !reads(value[member])) malformed(at(here, member));
  };
  const isString = (value: unknown): boolean => typeof value === "string";

  const declared = object(block, CONFIG_MEMBERS.message_actions!, pointer);
  optional(declared, "actions", Array.isArray, pointer);
  ((declared.actions ?? []) as unknown[]).forEach((item, i) => {
    const here = at(at(pointer, "actions"), i);
    const action = object(item, CONFIG_MEMBERS.message_action!, here);
    if (typeof action.key !== "string") malformed(at(here, "key"));
    if (action.kind !== "move" && action.kind !== "claim") malformed(at(here, "kind"));
    optional(action, "to", isString, here);
    optional(action, "label", isText, here);
    optional(action, "tone", isString, here);
  });
  optional(declared, "summary", (summary) => Array.isArray(summary) && summary.every(isString), pointer);
  optional(declared, "subject", isText, pointer);
  optional(declared, "intro", isText, pointer);
  return declared;
}

// The moves of the stage model a person can make: not the engine's alone, not only for movers that are all runs, and
// not from a status to itself, which changes nothing.
function humanMoves(model: Record<string, unknown>): { from: unknown; to: unknown }[] {
  const isRun = (mover: unknown): boolean => isObject(mover) && (mover.kind === "is_elevated_run" || mover.kind === "is_app_run");
  return (Array.isArray(model.transitions) ? model.transitions : []).filter(
    (transition) =>
      isObject(transition) &&
      transition.engine_only !== true &&
      !(Array.isArray(transition.movers) && transition.movers.length > 0 && transition.movers.every(isRun)) &&
      transition.from !== transition.to,
  );
}

function checkWorkActions(actions: WorkMessageAction[], lifecycle: unknown, stageModel: unknown, where: string, pointer: string): void {
  if (actions.length === 0) refuse(where, pointer, "message_actions has no actions, so add at least one to actions or remove message_actions.");
  if (actions.length > MAX_WORK_ACTIONS) refuse(where, pointer, `message_actions has too many actions, so keep at most ${MAX_WORK_ACTIONS}.`);
  const { status_field: statusField, categories: declared } = isObject(lifecycle) ? lifecycle : {};
  const categories = isObject(declared) ? declared : {};
  const hasStageModel = isObject(stageModel) && stageModel.status_field === statusField;
  const moves = isObject(stageModel) ? humanMoves(stageModel) : [];
  const keys = actions.map((action) => action.key);
  const targets = actions.map((action) => action.to);
  const refuseFirst = (fails: (action: WorkMessageAction, i: number) => boolean, member: string, problem: (action: WorkMessageAction) => string): void => {
    const i = actions.findIndex(fails);
    if (i !== -1) refuse(where, at(at(pointer, i), member), problem(actions[i]!));
  };

  refuseFirst(
    ({ key }) => !ACTION_KEY.test(key),
    "key",
    ({ key }) => `The message action key "${key}" is not valid, so use up to 40 lowercase letters, digits and single underscores, starting with a letter.`,
  );
  refuseFirst(({ key }, i) => keys.indexOf(key) !== i, "key", ({ key }) => `Two message actions have the key "${key}", so give each its own key.`);
  refuseFirst(
    ({ kind, to }) => (kind === "move" ? to == null || !Object.hasOwn(categories, to) : to != null),
    "to",
    ({ key }) => `The to of message action "${key}" is not valid, so name one of the entity's statuses for a move and leave to out for a claim.`,
  );
  refuseFirst(
    ({ to }, i) => to != null && targets.indexOf(to) !== i,
    "to",
    ({ to }) => `Two message actions move to "${to}", so keep one move for each status.`,
  );
  refuseFirst(
    ({ kind }, i) => kind === "claim" && actions.findIndex((action) => action.kind === "claim") !== i,
    "kind",
    () => "Two message actions are a claim, so keep one of them.",
  );
  refuseFirst(
    ({ kind }) => kind === "move" && !hasStageModel,
    "kind",
    ({ key }) => `Message action "${key}" is a move, but the entity has no stage_model on the status field of its lifecycle, so declare one or remove the action.`,
  );
  refuseFirst(
    ({ kind, to }) => kind === "move" && !moves.some((move) => move.to === to),
    "to",
    ({ key }) => `Message action "${key}" moves to a status no person can move a record to, so add a transition to it that people can make or remove the action.`,
  );
  const crowded = Object.keys(categories).sort().find((status) => {
    const live = categories[status] === "active" || categories[status] === "waiting";
    const applying = actions.filter(({ kind, to }) => (kind === "claim" ? live : moves.some((move) => move.from === status && move.to === to)));
    return applying.length > MAX_ACTIONS_AT_A_STATUS;
  });
  if (crowded !== undefined) {
    refuse(
      where,
      pointer,
      `More than ${MAX_ACTIONS_AT_A_STATUS} message actions could apply at "${crowded}", so remove some, counting a claim at every active or waiting status.`,
    );
  }
  refuseFirst(
    ({ tone }) => tone != null && !ACTION_TONES.includes(tone),
    "tone",
    ({ key }) => `The tone of message action "${key}" is not valid, so use one of ${ACTION_TONES.join(", ")}.`,
  );
}

function checkWorkSummary(summary: string[], file: EntitySource, where: string, pointer: string): void {
  if (summary.length > MAX_SUMMARY_FIELDS) refuse(where, pointer, `The summary of message_actions has too many fields, so keep at most ${MAX_SUMMARY_FIELDS}.`);
  const own = (Array.isArray(file.fields) ? file.fields : []).filter(isObject);
  summary.forEach((key, i) => {
    const field = own.find((candidate) => candidate.key === key);
    if (summary.indexOf(key) !== i || field === undefined || !isSummaryField(field)) {
      refuse(
        where,
        at(pointer, i),
        `The summary of message_actions cannot show "${key}", so name only the entity's own fields, each once, and none that is rich text, a file, a list or holds several values.`,
      );
    }
  });
}

// One text: the length of every language before the placeholders of any, and the languages in alphabetical order. A
// label is the text with no `fills`.
function checkWorkText(text: Text | null | undefined, min: number, max: number, fills: readonly string[], where: string, pointer: string): void {
  if (text == null) return;
  const tags = typeof text === "string" ? [] : Object.keys(text).sort();
  const texts: [string, string][] = typeof text === "string" ? [[text, pointer]] : tags.map((tag) => [text[tag]!, at(pointer, tag)]);
  const invalid = (here: string): never =>
    refuse(
      where,
      here,
      `A text of message_actions is blank, too long or in an unknown language, so keep a label within ${MAX_LABEL_CHARS} characters, the subject within ${MAX_TITLE_CHARS} and the intro within ${MAX_BODY_CHARS}.`,
    );
  if (texts.length === 0) invalid(pointer);
  for (const tag of tags) if (!LANGUAGE_TAG.test(tag)) invalid(at(pointer, tag));
  for (const [value, here] of texts) if (chars(value) < min || chars(value) > max) invalid(here);
  const unfilled = (name: string, here: string): never =>
    refuse(
      where,
      here,
      `Nothing fills the placeholder "${name}" in a text of message_actions, so use only {app}, {record} and the fields in summary in the subject and the intro, and no placeholder in a label.`,
    );
  // Nothing fills a label, so a doubled brace would show as it is written.
  if (fills.length === 0) for (const [value, here] of texts) if (value.includes("{{")) unfilled("{{", here);
  for (const [value, here] of texts) {
    for (const { name, closed } of placeholders(value)) if (!closed || !fills.includes(name)) unfilled(name, here);
  }
}

// An entity's work.message_actions, judged as work_message_defect in
// backend/crates/agentflow-app-packages/src/message_actions/work.rs judges it: the same defects, looked for in the same
// order and told in the same words.
export function checkWorkMessageActions(file: EntitySource, where: string): void {
  const work = file.work;
  if (!isObject(work) || work.message_actions == null) return;
  const pointer = "/work/message_actions";
  if (work.work_surface == null) {
    refuse(where, pointer, "message_actions needs a work_surface in the entity's work, so declare work_surface or remove message_actions.");
  }
  const declared = readWorkMessageActions(work.message_actions, where, pointer);
  const actions = declared.actions ?? [];
  const summary = declared.summary ?? [];
  const actionsAt = at(pointer, "actions");
  checkWorkActions(actions, work.lifecycle, file.stage_model, where, actionsAt);
  checkWorkSummary(summary, file, where, at(pointer, "summary"));
  actions.forEach(({ label }, i) => checkWorkText(label, 1, MAX_LABEL_CHARS, [], where, at(at(actionsAt, i), "label")));
  const fills = ["app", "record", ...summary];
  checkWorkText(declared.subject, 1, MAX_TITLE_CHARS, fills, where, at(pointer, "subject"));
  checkWorkText(declared.intro, 0, MAX_BODY_CHARS, fills, where, at(pointer, "intro"));
}
