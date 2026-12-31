import fs from 'node:fs';
import { buildPackage, loadApp } from '@reflexify/agentflow-app-builder';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// The package as the built builder writes it from config/, without writing it.
const { options } = await loadApp(fileURLToPath(new URL('..', import.meta.url)));
const files = buildPackage(options);
const object = (rel: string) => JSON.parse(files[`objects/${rel}.json`]!);
const file = (rel: string) => fs.readFileSync(new URL(rel, import.meta.url), 'utf8');

it('spells a number as the app that the links are for does', () => {
  expect(file('../config/code/spelling.js')).toBe(file('../../document-relations/config/code/spelling.js'));
  const [spell] = /^function spell[^]*?^}$/m.exec(file('../config/code/spelling.js'))!;
  expect(file('../config/code/compare.js')).toContain(spell);
});

it('knows the types and the statuses that the link has', () => {
  const { properties } = JSON.parse(file('../config/relationships/document_relation.json')).attribute_schema;
  const declared = (name: string) => JSON.parse(new RegExp(`^const ${name} = (.*);$`, 'm').exec(file('../config/code/plan.js'))![1]!);
  const options = (attribute: string) => properties[attribute].oneOf.map((option: { const: string }) => option.const);
  expect([declared('TYPES'), declared('STATUSES')]).toEqual([options('type'), options('status')]);
});

it('ships both triggers off, and does not start a relation again for what the move itself writes', () => {
  const { enabled, config } = object('trigger/carry_relation');
  expect([enabled, object('trigger/ask_to_move').enabled]).toEqual([false, false]);
  expect(config.group).toMatchObject({ by: { kind: 'record' }, hold_while_waiting: true });
  const heard = config.filter.or.map((rule: { in: [string] }) => rule.in[0]);
  const fields = object('entity/relation').fields.map((field: string) => field.split('/').at(-1));
  expect(fields.filter((key: string) => !heard.includes(key))).toEqual(['link_id', 'move_problem']);
});

it('leaves a text on the relation when a step that goes on was refused', () => {
  const { nodes, edges } = object('workflow/carry_relation');
  type Step = { id: string; node_type: string; settings?: { error_handling?: unknown } };
  const goesOn = (nodes as Step[]).filter(({ settings }) => settings?.error_handling);
  expect(goesOn.map(({ id }) => id)).toEqual(['links', 'drop', 'make', 'change', 'retire']);
  const after = (from: string) => (edges as { from: string; to: string }[]).filter((edge) => edge.from === from).map(({ to }) => to);
  expect(after('links')).toEqual(['plan']);
  expect(after('plan')).toEqual(['which']);
  expect(after('which')).toContain('refused');
  for (const { id } of goesOn.slice(1)) {
    const [decision, ...more] = after(id);
    expect(more).toEqual([]);
    expect(after(decision!), id).toContain('refused');
  }
});

it('writes a link and its id on the relation together, or neither', () => {
  const { transaction, nodes } = object('workflow/make_link');
  type Step = { id: string; settings?: { error_handling?: unknown }; parameters?: { expect?: unknown } };
  expect(transaction).toBe('atomic');
  expect((nodes as Step[]).filter(({ settings }) => settings?.error_handling)).toEqual([]);
  expect((nodes as Step[]).find(({ id }) => id === 'name')!.parameters!.expect).toEqual({ version: '{{ input.version }}' });
});
