// Gives each document of a page its number in one spelling, or says why it gets none.
function main(inputs) {
  const taken = new Map(inputs.taken.map((document) => [document.number_key, document.id]));
  // A link names a document by at most 1,000 bytes of JSON.
  const tooLong = (key) => encodeURIComponent(JSON.stringify([key])).replace(/%../g, " ").length > 1000;
  const keys = [];
  const problems = [];
  inputs.documents.forEach(({ id, metadata: { version } }, i) => {
    const key = inputs.keys[i];
    // Another run gave it this number meanwhile.
    if (taken.get(key) === id) return;
    if (key === "") {
      problems.push({ id, version, problem: "Nothing is left of the number. Correct it, then empty this field." });
    } else if (tooLong(key)) {
      problems.push({ id, version, problem: "The number is too long for a link. Correct it, then empty this field." });
    } else if (taken.has(key)) {
      problems.push({ id, version, problem: `Another document has the number ${key}. If this is not a copy, correct its number, then empty this field.` });
    } else {
      taken.set(key, id);
      keys.push({ id, version, key });
    }
  });
  return { keys, problems };
}
