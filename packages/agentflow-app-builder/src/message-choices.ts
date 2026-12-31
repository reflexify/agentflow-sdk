import { at, clip, isObject, members, refuse } from "./core.js";
import { eachNode } from "./workflow.js";

// The first platform month whose builds offer a Message step's choices. An older build ignores the member and sends the
// text alone.
export const MESSAGE_CHOICES_PLATFORM = "2028.03";

// One answer a Message step offers. `key` is what the workflow knows it by, `trigger.choice.key`, used as written; without
// one it is the whole label. `label` is a template of the words a person reads.
export type MessageChoice = { key?: string; label: string };

// The rules of choices_refused in backend/crates/reflexify-workflows/src/validate/message.rs and of
// backend/crates/agentflow-integrations/src/messaging/choices.rs.
const MAX_CHOICES = 5;
const MAX_LABEL_CHARS = 40;
const LINE_BREAK = /\r\n|[\n\r\v\f\u0085\u2028\u2029]/g;
// Rust's `trim`, which keeps U+FEFF and takes U+0085, unlike JavaScript's.
const EDGE_SPACE = /^\p{White_Space}+|\p{White_Space}+$/gu;
const SHOWS_NOTHING = /^[\p{White_Space}\p{Cc}\p{Cf}\u2800\u3164\u115f\u1160\uffa0]*$/u;

const trimmed = (value: unknown): string => (typeof value === "string" ? value.replace(EDGE_SPACE, "") : "");
const shown = (value: unknown): string => clip(JSON.stringify(value) ?? String(value));

// Whether any step, at any loop depth, is a Message step that offers choices.
export function holdsMessageChoices(graph: unknown): boolean {
  let found = false;
  eachNode(graph, (node) => {
    const choices = node.node_type === "message" ? node.parameters?.choices : undefined;
    if (Array.isArray(choices) && choices.length > 0) found = true;
  }, "");
  return found;
}

// What publish refuses of a Message step's choices (message.choices_invalid), and a shape it cannot read. One refusal is
// the builder's alone: publish ignores a member other than `key` and `label`, which hides a misspelt `key`. `base` points
// at the step's parameters.
export function checkMessageChoices(where: string, base: string, id: string, step: { text?: unknown; draft?: unknown; choices?: unknown }): void {
  const { choices } = step;
  if (choices === undefined) return;
  const pointer = at(base, "choices");
  if (!Array.isArray(choices)) refuse(where, pointer, `choices is a list of { key?, label }, not ${shown(choices)}`);
  if (choices.length === 0) return;
  const invalid = (here: string, why: string): never => refuse(where, here, `${id} ${why} (message.choices_invalid)`);
  if (trimmed(step.draft)) invalid(pointer, "offers choices beside a draft, which is sent as it was written: take the choices or the draft out");
  if (!trimmed(step.text)) invalid(pointer, "offers choices but has no text: write the question they answer");
  if (choices.length > MAX_CHOICES) invalid(pointer, `offers ${choices.length} choices. A message takes at most ${MAX_CHOICES}`);
  const keys = new Set<string>();
  choices.forEach((choice: unknown, i: number) => {
    const here = at(pointer, i);
    if (!isObject(choice)) refuse(where, here, `a choice is { key?, label }, not ${shown(choice)}`);
    members(choice, ["key", "label"], where, here);
    if (choice.key != null && typeof choice.key !== "string") refuse(where, at(here, "key"), `key is a string, not ${shown(choice.key)}`);
    if (choice.label != null && typeof choice.label !== "string") refuse(where, at(here, "label"), `label is a template string, not ${shown(choice.label)}`);
    const label = trimmed((choice.label ?? "").replace(LINE_BREAK, " "));
    if (SHOWS_NOTHING.test(label)) invalid(at(here, "label"), `has no label on choice ${i + 1}: write what it says`);
    const literal = !label.includes("{{") && !label.includes("{%");
    if (literal && [...label].length > MAX_LABEL_CHARS) {
      invalid(at(here, "label"), `has a label of more than ${MAX_LABEL_CHARS} characters on choice ${i + 1}: shorten it`);
    }
    const key = trimmed(choice.key) || label;
    if (keys.has(key)) {
      invalid(here, `has two choices with the key ${shown(key)}, so an answer would not say which was meant: give each its own key. A choice without a key is known by its label`);
    }
    keys.add(key);
  });
}
