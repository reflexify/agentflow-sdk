import { describe, expect, it, vi } from 'vitest';
import {
  AgentFlowError,
  bearerAdapter,
  createAgentFlowClient,
  PlatformTooOldError,
  recordRelationships,
  RecordRelationshipsError,
} from '../src/index.js';

const BASE = 'http://af.test/api/v1';
const DOCUMENT = '0190f8f4-0000-7000-8000-0000000000e1';
const RECORD = '0190f8f4-0000-7000-8000-0000000000a1';
const PATH = `/api/v1/entities/${DOCUMENT}/records/${RECORD}/relationships`;

const object = (logical_key: string, key: string | null, id: string | null, state = 'live') => ({
  logical_key,
  kind: logical_key.split(':')[0],
  parent: null,
  key,
  id,
  state,
  customized: false,
  contract: null,
  contract_version: '1.0.0',
  source: 'own',
  feature: null,
});

const OBJECTS = {
  objects: [
    object('entity:document', 'acme_docs__document', DOCUMENT),
    object('entity:hidden', null, null, 'off'),
    // An older AgentFlow gives a relationship no id; its key is enough here.
    object('relationship:document_relation', 'acme_docs__document_relation', null),
    object('relationship:approval', 'acme_docs__approval', null, 'deprecated'),
    object('relationship:switched_off', null, null, 'off'),
  ],
  parameters: {},
  revision: 1,
};

const link = (relationship: string) => ({
  id: '0190f8f4-0000-7000-8000-0000000000b1',
  relationship,
  direction: 'outgoing',
  other: { entity_id: DOCUMENT, record_id: null, label: 'Document', key: '35/2024 ', waiting: true },
  attributes: { status: 'pending' },
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
  ended_at: null,
});

const page = (...relationships: string[]) => ({ items: relationships.map(link), next_cursor: 'c2', prev_cursor: null });

const refusal = (status: number, type: string) => Response.json({ type, title: type, status, detail: 'why', request_id: 'req-1' }, { status });

function fake(
  links: () => Response = () => Response.json(page('acme_docs__document_relation')),
  objects: () => Response = () => Response.json(OBJECTS),
) {
  const reads: URL[] = [];
  let objectRequests = 0;
  const fetch = vi.fn(async (req: Request) => {
    const url = new URL(req.url);
    if (url.pathname.endsWith('/app/objects')) {
      objectRequests++;
      return objects();
    }
    if (url.pathname.endsWith('/relationships') && req.method === 'GET') {
      reads.push(url);
      return links();
    }
    return new Response('unexpected', { status: 500 });
  });
  const client = createAgentFlowClient({ baseUrl: BASE, auth: bearerAdapter(async () => 't'), fetch });
  return { client, reads, objectRequests: () => objectRequests };
}

describe('recordRelationships', () => {
  it('resolves_names_both_ways', async () => {
    const { client, reads, objectRequests } = fake(() => Response.json(page('acme_docs__document_relation', 'acme_docs__approval', 'made_by_hand')));

    const r = await recordRelationships(client, 'document', RECORD, { relationships: 'document_relation' });
    expect(reads[0]!.pathname).toBe(PATH);
    expect(reads[0]!.searchParams.getAll('relationship')).toEqual(['acme_docs__document_relation']);
    expect(r).toEqual(page('document_relation', 'approval', 'made_by_hand'));

    const byId = await recordRelationships(client, DOCUMENT, RECORD, { relationships: ['acme_docs__approval'] });
    expect(reads[1]!.pathname).toBe(PATH);
    expect(reads[1]!.searchParams.getAll('relationship')).toEqual(['acme_docs__approval']);
    expect(byId.items[0]!.relationship).toBe('document_relation');
    expect(objectRequests()).toBe(1);
  });

  it('sends_each_option_once_and_repeats_the_relationship', async () => {
    const { client, reads } = fake();
    await recordRelationships(client, 'document', RECORD, {
      relationships: ['document_relation', 'approval'],
      direction: 'incoming',
      ended: 'include',
      limit: 20,
      cursor: 'c1',
    });
    expect([...reads[0]!.searchParams].sort()).toEqual([
      ['cursor', 'c1'],
      ['direction', 'incoming'],
      ['ended', 'include'],
      ['limit', '20'],
      ['relationship', 'acme_docs__approval'],
      ['relationship', 'acme_docs__document_relation'],
    ]);

    await recordRelationships(client, 'document', RECORD, { cursor: null });
    expect(reads[1]!.search).toBe('');
  });

  it('refuses_a_name_it_cannot_resolve_before_asking', async () => {
    const { client, reads } = fake();
    for (const entity of ['nope', 'hidden']) {
      const failure = await recordRelationships(client, entity, RECORD).catch((e) => e);
      expect(failure).toBeInstanceOf(RecordRelationshipsError);
      expect(failure).toMatchObject({ code: 'ENTITY_NOT_FOUND', message: expect.stringContaining(`no entity "${entity}"`) });
    }
    for (const name of ['nope', 'switched_off']) {
      const failure = await recordRelationships(client, 'document', RECORD, { relationships: ['approval', name] }).catch((e) => e);
      expect(failure).toBeInstanceOf(RecordRelationshipsError);
      expect(failure).toMatchObject({ code: 'RELATIONSHIP_NOT_FOUND', message: expect.stringContaining(`no relationship "${name}"`) });
    }
    expect(reads).toHaveLength(0);
  });

  it('works_with_installed_keys_for_a_client_that_is_no_app', async () => {
    for (const code of ['APP_CALLER_REQUIRED', 'APP_NOT_INSTALLED']) {
      const { client, reads } = fake(undefined, () => refusal(403, code));
      const r = await recordRelationships(client, DOCUMENT, RECORD, { relationships: 'acme_docs__document_relation' });
      expect(reads[0]!.searchParams.getAll('relationship')).toEqual(['acme_docs__document_relation']);
      expect(r).toEqual(page('acme_docs__document_relation'));

      await expect(recordRelationships(client, 'document', RECORD)).rejects.toMatchObject({ status: 403, code });
      expect(reads).toHaveLength(1);
    }

    // An app registered without a package is answered, with nothing in the list.
    const registered = fake(undefined, () => Response.json({ objects: [], parameters: {}, revision: 1 }));
    const r = await recordRelationships(registered.client, DOCUMENT, RECORD, { relationships: 'acme_docs__document_relation' });
    expect(registered.reads[0]!.searchParams.getAll('relationship')).toEqual(['acme_docs__document_relation']);
    expect(r).toEqual(page('acme_docs__document_relation'));
    await expect(recordRelationships(registered.client, 'document', RECORD)).rejects.toMatchObject({ code: 'ENTITY_NOT_FOUND' });
    expect(registered.reads).toHaveLength(1);

    const { client, reads } = fake(undefined, () => refusal(403, 'APP_NOT_ASSIGNED'));
    await expect(recordRelationships(client, DOCUMENT, RECORD)).rejects.toMatchObject({ code: 'APP_NOT_ASSIGNED' });
    expect(reads).toHaveLength(0);
  });

  it('turns_an_unknown_path_into_platform_too_old_and_a_missing_record_not', async () => {
    const old = await recordRelationships(fake(() => refusal(404, 'ROUTE_NOT_FOUND')).client, DOCUMENT, RECORD).catch((e) => e);
    expect(old).toBeInstanceOf(PlatformTooOldError);
    expect(old).toMatchObject({ operation: 'list_record_relationships', status: 404, code: 'ROUTE_NOT_FOUND', requestId: 'req-1' });

    for (const [status, code] of [[404, 'NOT_FOUND'], [400, 'INVALID_QUERY_PARAMETER']] as const) {
      const failure = await recordRelationships(fake(() => refusal(status, code)).client, DOCUMENT, RECORD).catch((e) => e);
      expect(failure).toBeInstanceOf(AgentFlowError);
      expect(failure).not.toBeInstanceOf(PlatformTooOldError);
      expect(failure).toMatchObject({ status, code, detail: 'why', requestId: 'req-1' });
    }
  });
});
