// Compares the live relations of one type with the live links of that type.

// The one spelling of spelling.js.
function spell(text) {
  return String(text ?? "").normalize("NFC").toUpperCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

const first = (ids) => ({ count: ids.length, ids: ids.slice(0, 1000) });

function says(relation, link) {
  return link.startRecordId === relation.source
    && (relation.target ? link.endRecordId === relation.target : link.endKey === spell(relation.target_number))
    && (link.attributes.clause || "") === spell(relation.clause)
    && (link.attributes.quote || "") === (relation.quote || "")
    && link.attributes.status === relation.status;
}

function main(inputs) {
  // Half an answer is a wrong one, so the run fails instead.
  if (inputs.more_documents) throw new Error("there are more documents than one search returns");
  if (inputs.more_relations) throw new Error("there are more relations of this type than one search returns");
  if (inputs.total > inputs.links.length) throw new Error("there are more links of this type than one find returns");

  const links = new Map(inputs.links.map((link) => [link.id, link]));
  const linked = inputs.relations.filter(({ link_id }) => link_id);
  const named = new Set(linked.map(({ link_id }) => link_id));
  const ids = (records) => first(records.map(({ id }) => id));
  return {
    relations: linked.length,
    links: links.size,
    relations_without_link: ids(inputs.relations.filter(({ link_id }) => !link_id)),
    links_without_relation: ids(inputs.links.filter(({ id }) => !named.has(id))),
    different: ids(linked.filter((relation) => !links.has(relation.link_id) || !says(relation, links.get(relation.link_id)))),
  };
}
