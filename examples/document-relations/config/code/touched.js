// The documents a batch of changed relations is about: the ones they name now and the ones they left.
function main(inputs) {
  const changes = inputs.events ?? [{ document: inputs.document, previous: inputs.previous }];
  const ids = changes.flatMap((change) => [change.document, change.previous]);
  return { documents: [...new Set(ids.filter(Boolean))] };
}
