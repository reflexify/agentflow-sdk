import { ok, recordRelationships } from '@reflexify/agentflow-sdk';
import { as, idsByKey, waitForRun } from '@reflexify/agentflow-sdk/testing';
import { expect, it } from 'vitest';

const ids = idsByKey();
const dora = as('dora');
// The sandbox keeps the documents of earlier runs, so this one uses numbers of its own.
const number = (name: string) => `${name}-${Date.now()}`;
const soon = { timeout: 60_000, interval: 1000 };

async function start(workflow: string, params: Record<string, unknown>, record_id?: string) {
  const started = await ok(dora.POST('/workflows/{workflow_id}/instances', {
    params: { path: { workflow_id: ids[`workflow:${workflow}`]! } },
    body: { name: workflow, params, ...(record_id && { subject: { kind: 'record', record_id } }) },
  }));
  const run = await waitForRun(dora, started.id, { timeout: 60_000 });
  expect(run.status, JSON.stringify(run)).toBe('completed');
}

async function file(written: string) {
  await start('file_document', { number: written });
  const entity_id = ids['entity:document']!;
  let id = '';
  await expect.poll(async () => {
    const page = await ok(dora.POST('/entities/{entity_id}/records/query', {
      params: { path: { entity_id } },
      body: { filter: { field_filters: [{ field: 'number_key', op: 'eq', value: written.toUpperCase() }] } },
    }));
    id = page.items[0]?.id ?? '';
    return id;
  }, soon).not.toBe('');
  return id;
}

const validity = async (record_id: string) =>
  (await ok(dora.GET('/entities/{entity_id}/records/{record_id}', {
    params: { path: { entity_id: ids['entity:document']!, record_id } },
  }))).body.validity;

it('a relation waits for its document, joins it, and changes its validity once it is approved', async () => {
  const cited = number('cited');
  const citing = await file(number('citing'));
  await start('record_citations', { citations: [{ number: ` ${cited} `, type: 'amends', clause: 'Clause 4' }] }, citing);

  const relation = async () => {
    const { items } = await recordRelationships(dora, ids['entity:document']!, citing, { direction: 'outgoing' });
    expect(items).toHaveLength(1);
    return items[0]!;
  };
  expect((await relation()).other).toMatchObject({ waiting: true, record_id: null });

  const document = await file(cited);
  await expect.poll(async () => (await relation()).other.record_id, soon).toBe(document);
  expect(await validity(document)).toBe('in_force');

  await start('review_relation', { link: (await relation()).id, decision: 'approve' });
  await expect.poll(() => validity(document), soon).toBe('amended');
});
