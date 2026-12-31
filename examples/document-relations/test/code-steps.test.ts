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

describe('the one spelling', () => {
  it.each([
    ['one case', 'ab-12/c', 'AB-12/C'],
    ['no spaces at the ends', '  AB 12\n', 'AB 12'],
    ['single spaces inside', 'AB \t 12\u00a0\u00a0C', 'AB 12 C'],
    ['composed letters', 'QĐ-1 HÒA'.normalize('NFD'), 'QĐ-1 HÒA'.normalize('NFC')],
    ['composed letters in lower case', 'hòa 1'.normalize('NFD'), 'HÒA 1'.normalize('NFC')],
    ['nothing left', ' \t ', ''],
    ['nothing given', null, ''],
  ])('%s', async (_, number, key) => {
    expect(await runCode('spelling.js', { number })).toEqual({ key });
  });

  it('spells a list, one key for each text', async () => {
    expect(await runCode('spelling.js', { texts: ['ab  1', null, ' '] })).toEqual({ keys: ['AB 1', '', ''] });
  });

  it('keeps each citation once and drops the ones that name nothing or the document itself', async () => {
    const cite = (number: string | null, type = 'amends', clause: string | null = null, quote: string | null = null) => ({ number, type, clause, quote });
    const { citations } = await runCode('spelling.js', {
      own_number: 'AB 1',
      citations: [
        cite('ab  2', 'amends', ' clause 4 ', ' as amended '),
        cite('AB 2', 'amends', 'CLAUSE  4', 'said again'),
        cite('AB 2', 'amends', '  '),
        cite('AB 2', 'replaces', 'Clause 4'),
        cite(' ab 1 '), cite('  '), cite(null),
        { number: 'AB 3', type: 'refers_to' },
      ],
    });
    expect(citations).toEqual([
      cite('AB 2', 'amends', 'CLAUSE 4', 'as amended'),
      cite('AB 2', 'amends'),
      cite('AB 2', 'replaces', 'CLAUSE 4'),
      cite('AB 3', 'refers_to'),
    ]);
  });

  it('returns a full list of the longest citations within the 1 MiB a Code step may return', async () => {
    const file = path.join(import.meta.dirname, '../package/objects/workflow/record_citations.json');
    const { maxItems, items } = JSON.parse(fs.readFileSync(file, 'utf8')).inputSchema.properties.citations;
    // Three bytes a letter, as most Vietnamese letters with two marks have.
    const longest = (member: string, end = '') => 'ệ'.repeat(items.properties[member].maxLength - end.length) + end;
    const citations = Array.from({ length: maxItems }, (_, i) => ({
      number: longest('number', String(i).padStart(4, '0')), type: 'refers_to', clause: longest('clause'), quote: longest('quote'),
    }));
    const answer = await runCode('spelling.js', { own_number: 'AB 1', citations });
    expect(answer.citations).toHaveLength(maxItems);
    expect(Buffer.byteLength(JSON.stringify(answer))).toBeLessThanOrEqual(1024 * 1024);
  });
});

describe('the documents a batch is about', () => {
  it.each([
    ['one change', { events: null, document: 'a', previous: null }, ['a']],
    ['a change that left a document', { events: null, document: 'b', previous: 'a' }, ['b', 'a']],
    ['a link that waits', { events: null, document: null, previous: null }, []],
    ['a batch, each document once and not only the newest', {
      events: [{ document: 'a', previous: null }, { document: null, previous: 'b' }, { document: 'a' }, {}], document: 'x', previous: null,
    }, ['a', 'b']],
  ])('%s', async (_, inputs, documents) => {
    expect(await runCode('touched.js', inputs)).toEqual({ documents });
  });
});

describe('the validity', () => {
  const work = (documents: Record<string, string>, links: [end: string, type: string, start?: string][], more: Record<string, unknown> = {}) =>
    runCode('validity.js', {
      documents: Object.entries(documents).map(([id, validity]) => ({ id, validity })),
      more_documents: false,
      links: links.map(([endRecordId, type, startRecordId = 'other']) => ({ startRecordId, endRecordId, attributes: { type } })),
      total: links.length,
      ...more,
    });

  it.each([
    ['amended', ['amends'], 'amended'],
    ['replaced goes before amended', ['amends', 'replaces'], 'replaced'],
    ['revoked goes before both', ['amends', 'revokes', 'replaces'], 'revoked'],
    ['a mention counts for nothing', ['refers_to'], 'in_force'],
    ['no link left', [], 'in_force'],
  ])('%s', async (_, types, validity) => {
    expect(await work({ a: 'unknown' }, types.map((type) => ['a', type]))).toEqual({ items: [{ id: 'a', validity }] });
  });

  it('returns only the documents whose value differs', async () => {
    const items = await work({ a: 'amended', b: 'in_force', c: 'replaced', d: 'in_force' }, [['a', 'amends'], ['b', 'revokes']]);
    expect(items).toEqual({ items: [{ id: 'b', validity: 'revoked' }, { id: 'c', validity: 'in_force' }] });
  });

  it('leaves out a relation of a document to itself', async () => {
    expect(await work({ a: 'in_force' }, [['a', 'revokes', 'a']])).toEqual({ items: [] });
  });

  it('has nothing to do for no documents', async () => {
    expect(await work({}, [])).toEqual({ items: [] });
  });

  it.each([
    ['relations', { total: 2 }, 'more relations'],
    ['documents', { more_documents: true }, 'more documents'],
  ])('fails when not all %s came back', async (_, more, message) => {
    await expect(work({ a: 'in_force' }, [['a', 'amends']], more)).rejects.toThrow(message);
  });
});
