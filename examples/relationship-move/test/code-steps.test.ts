import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { describe, expect, it } from 'vitest';

// An input the step did not declare throws, as it does in AgentFlow.
const strict = (data: Record<string, unknown>) =>
  new Proxy(data, {
    get(target, prop, receiver) {
      if (typeof prop === 'symbol' || ['then', 'toJSON', 'constructor'].includes(prop) || Object.hasOwn(target, prop)) {
        return Reflect.get(target, prop, receiver);
      }
      throw new Error(`no input named '${prop}'`);
    },
  });

async function runCode(file: string, inputs: Record<string, unknown>) {
  const source = fs.readFileSync(path.join(import.meta.dirname, '../config/code', file), 'utf8');
  const realm = vm.createContext({});
  vm.runInContext(source, realm, { filename: file });
  const answer = await vm.runInContext('main', realm)(strict(JSON.parse(JSON.stringify(inputs))));
  return JSON.parse(JSON.stringify(answer));
}

describe('the numbers of a page', () => {
  const page = (numbers: string[]) => numbers.map((number, i) => ({ id: `d${i}`, number, metadata: { version: i + 1 } }));

  it('gives each number once, to the first document of the page, and says why the others get none', async () => {
    const texts = ['ab 1', 'AB  1', 'ab 2', ' ', 'AB 3'];
    const { keys } = await runCode('spelling.js', { texts });
    const answer = await runCode('give.js', {
      documents: page(texts), keys, taken: [{ id: 'other', number_key: 'AB 2' }],
    });
    expect(answer.keys).toEqual([{ id: 'd0', version: 1, key: 'AB 1' }, { id: 'd4', version: 5, key: 'AB 3' }]);
    expect(answer.problems).toEqual([
      { id: 'd1', version: 2, problem: expect.stringContaining('AB 1') },
      { id: 'd2', version: 3, problem: expect.stringContaining('AB 2') },
      { id: 'd3', version: 4, problem: expect.stringContaining('Nothing is left') },
    ]);
  });

  it('leaves a document alone that another run gave its number meanwhile', async () => {
    const answer = await runCode('give.js', {
      documents: page(['AB 1', 'ab 1']), keys: ['AB 1', 'AB 1'], taken: [{ id: 'd0', number_key: 'AB 1' }],
    });
    expect(answer).toEqual({ keys: [], problems: [{ id: 'd1', version: 2, problem: expect.stringContaining('AB 1') }] });
  });

  // A link names its end by at most 1,000 bytes of JSON, and `["` and `"]` are 4 of them.
  it.each([
    ['A'.repeat(996), true], ['A'.repeat(997), false], ['Đ'.repeat(498), true], ['Đ'.repeat(499), false], [`"${'A'.repeat(995)}`, false],
  ])('gives no number that a link cannot name', async (key, fits) => {
    const { keys, problems } = await runCode('give.js', { documents: page([key]), keys: [key], taken: [] });
    expect([keys.length, problems.length]).toEqual(fits ? [1, 0] : [0, 1]);
    if (!fits) expect(problems[0].problem).toContain('too long');
  });

  it('has nothing to write for an empty page', async () => {
    expect(await runCode('give.js', { documents: [], keys: [], taken: [] })).toEqual({ keys: [], problems: [] });
  });
});

describe('what a relation needs', () => {
  const relation = { source: 'a', target_number: 'ab 2', type: 'amends', clause: 'clause 4', quote: 'as amended', status: 'approved' };
  const attributes = { type: 'amends', clause: 'CLAUSE 4', quote: 'as amended', status: 'approved' };
  const link = { id: 'l', startRecordId: 'a', endKey: 'AB 2', endedAt: null, attributes };
  const plan = async (changes: Record<string, unknown>, links: object[] = [], targets: object[] = []) => {
    const now: Record<string, unknown> = { ...relation, metadata: { version: 7 }, ...changes };
    const { keys } = await runCode('spelling.js', { texts: [now.target_number, now.clause] });
    return runCode('plan.js', { relation: now, keys, targets, links });
  };
  const moved = { link_id: 'l' };
  const ended = { ended_at: '2026-01-01T00:00:00Z' };
  const over = { ...link, endedAt: '2026-01-02T00:00:00Z' };
  const b = (number_key?: string) => [{ id: 'b', number_key }];

  it.each<[string, Record<string, unknown>, object[], object[], string, string | null]>([
    ['no link yet', {}, [], [], 'create', 'AB 2'],
    ['no link yet, the target is here', { target: 'b', target_number: 'said otherwise' }, [], b('AB 9'), 'create', 'AB 9'],
    ['a link that says the same', moved, [link], [], 'nothing', 'AB 2'],
    ['a link that says the same, with no clause and no quote', { ...moved, clause: '', quote: null },
      [{ ...link, attributes: { type: 'amends', status: 'approved' } }], [], 'nothing', 'AB 2'],
    ['another quote', { ...moved, quote: 'said again' }, [link], [], 'update', 'AB 2'],
    ['a quote that was emptied', { ...moved, quote: '' }, [link], [], 'update', 'AB 2'],
    ['another clause', { ...moved, clause: '5' }, [link], [], 'update', 'AB 2'],
    ['the clause in another case', { ...moved, clause: ' CLAUSE  4' }, [link], [], 'nothing', 'AB 2'],
    ['another type', { ...moved, type: 'revokes' }, [link], [], 'update', 'AB 2'],
    ['another status', { ...moved, status: 'refused' }, [link], [], 'update', 'AB 2'],
    ['another number', { ...moved, target_number: 'AB 3' }, [link], [], 'replace', 'AB 3'],
    ['another citing document', { ...moved, source: 'c' }, [link], [], 'replace', 'AB 2'],
    ['the number of the target was corrected', { ...moved, target: 'b' }, [link], b('AB 7'), 'replace', 'AB 7'],
    ['its link was ended', moved, [over], [], 'create', 'AB 2'],
    ['ended, and its link is live', { ...moved, ...ended }, [link], [], 'end', null],
    ['ended, and its link too', { ...moved, ...ended }, [over], [], 'nothing', null],
    ['ended before it had a link', ended, [], [], 'nothing', null],
    ['ended, with a type the link has not', { ...moved, ...ended, type: 'supplements' }, [link], [], 'end', null],
  ])('%s', async (_, changes, links, targets, action, key) => {
    expect(await plan(changes, links, targets)).toMatchObject({ action, key, problem: null });
  });

  it.each<[string, Record<string, unknown>, object[], string]>([
    ['neither a target nor a number', { target_number: ' ' }, [], 'names no document'],
    ['a target without a number', { target: 'b' }, b(), 'has no number in one spelling'],
    ['a target that is not found', { target: 'b' }, [], 'target cannot be found'],
    ['a type the link has not', { type: 'supplements' }, [], '"supplements"'],
    ['no status', { status: null }, [], 'no status ""'],
    ['no citing document', { source: null }, [], 'comes from'],
    ['a link that is not found', moved, [], '"Link" cannot be found'],
    ['ended, with a link that is not found', { ...moved, ...ended }, [], '"Link" cannot be found'],
  ])('tells: %s', async (_, changes, targets, words) => {
    const { action, problem } = await plan(changes, [], targets);
    expect([action, problem]).toEqual(['tell', expect.stringContaining(words)]);
    expect(problem).toMatch(/Then set "Move asked at" to now\.$/);
  });

  it('does not take a look that failed for a link that is not there', async () => {
    const looked = (link_id: string | null) =>
      runCode('plan.js', { relation: { ...relation, metadata: { version: 7 }, link_id }, keys: ['AB 2', ''], targets: [], links: null });
    expect(await looked('l')).toMatchObject({ action: 'unknown', problem: null });
    expect(await looked(null)).toMatchObject({ action: 'create' });
  });

  it('hands on what the link must say, with null for an empty text', async () => {
    expect(await plan({ clause: ' ', quote: '' })).toEqual({
      action: 'create', version: 7, link: null, start: 'a', key: 'AB 2', problem: null, attributes: { ...attributes, clause: null, quote: null },
    });
  });
});

describe('the comparison of one type', () => {
  const relation = { id: 'r', source: 'a', target_number: 'ab 2', clause: 'clause 4', quote: 'as amended', status: 'approved', link_id: 'l' };
  const attributes = { type: 'amends', clause: 'CLAUSE 4', quote: 'as amended', status: 'approved' };
  const link = { id: 'l', startRecordId: 'a', endRecordId: null, endKey: 'AB 2', waiting: true, attributes };
  const joined = { ...link, endRecordId: 'b', waiting: false };
  const compare = (relations: object[], links: object[], more: object = {}) =>
    runCode('compare.js', { more_documents: false, more_relations: false, relations, links, total: links.length, ...more });
  const none = { count: 0, ids: [] };
  const one = (id: string) => ({ count: 1, ids: [id] });
  const equal = { relations: 1, links: 1, relations_without_link: none, links_without_relation: none, different: none };

  it.each<[string, object[], object[], object]>([
    ['nothing at all', [], [], { ...equal, relations: 0, links: 0 }],
    ['a relation and its link', [relation], [link], equal],
    ['a target that the link has joined', [{ ...relation, target: 'b', target_number: null }], [joined], equal],
    ['no clause and no quote', [{ ...relation, clause: '', quote: null }], [{ ...link, attributes: { type: 'amends', status: 'approved' } }], equal],
    ['a relation without a link', [{ ...relation, link_id: null }], [], { ...equal, relations: 0, links: 0, relations_without_link: one('r') }],
    ['a link that no relation names', [], [link], { ...equal, relations: 0, links_without_relation: one('l') }],
    ['two errors that leave the counts equal', [{ ...relation, link_id: 'gone' }], [link],
      { ...equal, links_without_relation: one('l'), different: one('r') }],
    ['another start', [{ ...relation, source: 'c' }], [link], { ...equal, different: one('r') }],
    ['another number', [{ ...relation, target_number: 'AB 3' }], [link], { ...equal, different: one('r') }],
    ['another target', [{ ...relation, target: 'c' }], [joined], { ...equal, different: one('r') }],
    ['a target, and the link waits', [{ ...relation, target: 'b' }], [link], { ...equal, different: one('r') }],
    ['another clause', [{ ...relation, clause: '5' }], [link], { ...equal, different: one('r') }],
    ['another quote', [{ ...relation, quote: 'said again' }], [link], { ...equal, different: one('r') }],
    ['another status', [{ ...relation, status: 'refused' }], [link], { ...equal, different: one('r') }],
  ])('%s', async (_, relations, links, answer) => {
    expect(await compare(relations, links)).toEqual(answer);
  });

  it('gives the first 1,000 ids and says how many there are', async () => {
    const { links_without_relation } = await compare([], Array.from({ length: 1001 }, (_, i) => ({ ...link, id: `l${i}` })));
    expect([links_without_relation.count, links_without_relation.ids.length]).toEqual([1001, 1000]);
  });

  it('refuses half of what there is', async () => {
    await expect(compare([], [], { more_documents: true })).rejects.toThrow('more documents than one search returns');
    await expect(compare([], [], { more_relations: true })).rejects.toThrow('more relations of this type than one search returns');
    await expect(compare([], [link], { total: 2 })).rejects.toThrow('more links of this type than one find returns');
  });
});
