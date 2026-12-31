// What counts more comes first.
const EFFECTS = [["revokes", "revoked"], ["replaces", "replaced"], ["amends", "amended"]];

function main(inputs) {
  // Half an answer is a wrong one, so the run fails instead.
  if (inputs.more_documents) throw new Error("there are more documents than one search returns");
  if (inputs.total > inputs.links.length) throw new Error("there are more relations than one find returns");

  const types = new Map();
  for (const link of inputs.links) {
    // A document can come to cite itself, when its number is corrected to one that it cites.
    if (link.startRecordId === link.endRecordId) continue;
    if (!types.has(link.endRecordId)) types.set(link.endRecordId, new Set());
    types.get(link.endRecordId).add(link.attributes.type);
  }
  const validityOf = (id) => EFFECTS.find(([type]) => types.get(id)?.has(type))?.[1] ?? "in_force";
  return {
    items: inputs.documents
      .map(({ id, validity }) => ({ id, was: validity, validity: validityOf(id) }))
      .filter(({ was, validity }) => was !== validity)
      .map(({ id, validity }) => ({ id, validity })),
  };
}
