// What one old relation needs, so that its link says what it says now. The later steps read only this answer.
const TYPES = ["amends", "replaces", "revokes", "refers_to"];
const STATUSES = ["pending", "approved", "refused"];

function main(inputs) {
  const relation = inputs.relation;
  // An ended relation needs a link only to end it, and an empty text is no value of a link.
  const [number, clause] = inputs.keys;
  const attributes = { type: relation.type ?? null, clause: clause || null, quote: relation.quote || null, status: relation.status ?? null };
  const link = inputs.links?.[0] ?? null;
  const live = link !== null && !link.endedAt;
  const answer = (action, more) => ({ action, version: relation.metadata.version, link: link?.id ?? null, start: relation.source ?? null, key: null, attributes, problem: null, ...more });
  const tell = (problem) => answer("tell", { problem: `${problem} Then set "Move asked at" to now.` });

  // No list is a look that failed. An installed app's run may not read on from a failed step, so a text from here would not arrive.
  if (relation.link_id && !inputs.links) return answer("unknown");
  if (relation.link_id && link === null) {
    return tell('The link in "Link" cannot be found: one of its documents may be in the trash. Restore it, or empty "Link".');
  }
  if (relation.ended_at) return answer(live ? "end" : "nothing");

  const target = relation.target ? inputs.targets.find(({ id }) => id === relation.target) : null;
  if (relation.target && !target) return tell("The target cannot be found: it may be in the trash. Restore it, or choose another.");
  const key = target ? target.number_key : number;
  if (!key) {
    return tell(target
      ? "The target has no number in one spelling. Give that document one."
      : "This relation names no document. Give it a target or a target number.");
  }
  if (!relation.source) return tell("This relation has no document that it comes from. Give it one.");
  if (!TYPES.includes(relation.type)) return tell(`The new relation has no type "${relation.type ?? ""}". Choose one of ${TYPES.join(", ")}.`);
  if (!STATUSES.includes(relation.status)) return tell(`The new relation has no status "${relation.status ?? ""}". Choose one of ${STATUSES.join(", ")}.`);

  if (!live) return answer("create", { key });
  if (link.startRecordId !== relation.source || link.endKey !== key) return answer("replace", { key });
  const same = Object.entries(attributes).every(([name, value]) => (link.attributes[name] ?? null) === value);
  return answer(same ? "nothing" : "update", { key });
}
