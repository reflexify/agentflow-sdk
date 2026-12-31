// The one spelling of a number or a clause: NFC, one case, single spaces, none at the ends.
function spell(text) {
  return String(text ?? "").normalize("NFC").toUpperCase().normalize("NFC").replace(/\s+/g, " ").trim();
}

function main(inputs) {
  if ("number" in inputs) return { key: spell(inputs.number) };
  if ("texts" in inputs) return { keys: inputs.texts.map(spell) };

  const own = "own_number" in inputs ? spell(inputs.own_number) : "";
  const given = "citations" in inputs ? inputs.citations : [];
  const kept = new Map();
  for (const citation of given ?? []) {
    const number = spell(citation.number);
    if (number === "" || number === own) continue;
    // No clause is null: an empty text would be a value of its own in the relation's identity.
    const clause = spell(citation.clause) || null;
    const quote = String(citation.quote ?? "").trim() || null;
    const same = JSON.stringify([number, citation.type, clause]);
    if (!kept.has(same)) kept.set(same, { number, type: citation.type, clause, quote });
  }
  return { citations: [...kept.values()] };
}
