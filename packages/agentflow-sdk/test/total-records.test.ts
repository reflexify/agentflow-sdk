import { describe, expect, it, vi } from 'vitest';
import { AgentFlowError, bearerAdapter, createAgentFlowClient, PlatformTooOldError, TotalRecordsError, totalRecords, type TotalsRequest } from '../src/index.js';

const BASE = 'http://af.test/api/v1';
const E1 = '0190f8f4-0000-7000-8000-0000000000e1';

type Json = any;

const OBJECTS = {
  objects: [
    { logical_key: 'entity:ticket', kind: 'entity', parent: null, key: null, id: E1, state: 'live', customized: false, contract: null, contract_version: '1.0.0', source: 'own', feature: null },
    { logical_key: 'entity:off', kind: 'entity', parent: null, key: null, id: null, state: 'off', customized: false, contract: null, contract_version: '1.0.0', source: 'own', feature: null },
  ],
  parameters: {},
  revision: 1,
};

const RESULT = { groups: [{ keys: [{ value: 'open' }], measures: { n: 3 } }], more: false, unavailable: null };

const REQUEST: TotalsRequest = { group_by: [{ field: 'status' }], measures: [{ key: 'n', fn: 'count' }] };

function fake(totals: () => Response = () => Response.json(RESULT)) {
  const posts: { path: string; body: Json }[] = [];
  let objectRequests = 0;
  const fetch = vi.fn(async (req: Request) => {
    const path = new URL(req.url).pathname;
    if (path.endsWith('/app/objects')) {
      objectRequests++;
      return Response.json(OBJECTS);
    }
    if (/\/entities\/[^/]+\/records\/totals$/.test(path) && req.method === 'POST') {
      posts.push({ path, body: await req.json() });
      return totals();
    }
    return new Response('unexpected', { status: 500 });
  });
  const client = createAgentFlowClient({ baseUrl: BASE, auth: bearerAdapter(async () => 't'), fetch });
  return { client, posts, objectRequests: () => objectRequests };
}

describe('totalRecords', () => {
  it('resolves_an_entity_key_to_its_id_and_sends_the_request_as_given', async () => {
    const keyed = fake();
    const r = await totalRecords(keyed.client, 'ticket', REQUEST);
    expect(r).toEqual(RESULT);
    expect(keyed.posts).toEqual([{ path: `/api/v1/entities/${E1}/records/totals`, body: REQUEST }]);
    expect(keyed.objectRequests()).toBe(1);

    const byId = fake();
    await totalRecords(byId.client, E1, REQUEST);
    expect(byId.posts[0]!.path).toBe(`/api/v1/entities/${E1}/records/totals`);
    expect(byId.objectRequests()).toBe(0);
  });

  it('refuses_a_key_it_cannot_resolve_before_asking_for_totals', async () => {
    for (const key of ['nope', 'off']) {
      const { client, posts } = fake();
      const failure = await totalRecords(client, key, REQUEST).catch((e) => e);
      expect(failure).toBeInstanceOf(TotalRecordsError);
      expect(failure).toMatchObject({ code: 'ENTITY_NOT_FOUND', message: expect.stringContaining(`no entity "${key}"`) });
      expect(posts).toHaveLength(0);
    }
  });

  it('turns_a_405_into_platform_too_old', async () => {
    const answers = [
      () => Response.json({ type: 'METHOD_NOT_ALLOWED', title: 'Method Not Allowed', status: 405 }, { status: 405 }),
      () => new Response(null, { status: 405 }),
    ];
    for (const answer of answers) {
      const { client } = fake(answer);
      const failure = await totalRecords(client, E1, REQUEST).catch((e) => e);
      expect(failure).toBeInstanceOf(PlatformTooOldError);
      expect(failure).toMatchObject({ operation: 'total_records', status: 405 });
    }
  });

  it('surfaces_any_other_refusal_with_the_servers_code', async () => {
    const { client } = fake(() =>
      Response.json({ type: 'VALIDATION_ERROR', title: 'Unprocessable Entity', status: 422, detail: 'group_by[0]: no field "x"', request_id: 'req-1' }, { status: 422 }),
    );
    const failure = await totalRecords(client, E1, REQUEST).catch((e) => e);
    expect(failure).toBeInstanceOf(AgentFlowError);
    expect(failure).not.toBeInstanceOf(PlatformTooOldError);
    expect(failure).toMatchObject({ status: 422, code: 'VALIDATION_ERROR', detail: 'group_by[0]: no field "x"', requestId: 'req-1' });
  });
});
