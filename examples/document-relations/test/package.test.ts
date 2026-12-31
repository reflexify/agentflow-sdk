import { buildPackage, loadApp } from '@reflexify/agentflow-app-builder';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// The package as the built builder writes it from config/, without writing it.
const { options } = await loadApp(fileURLToPath(new URL('..', import.meta.url)));
const files = buildPackage(options);
const object = (rel: string) => JSON.parse(files[`objects/${rel}.json`]!);
type Step = { id: string; parameters: Record<string, unknown> };
const nodes = (workflow: string): Step[] => object(`workflow/${workflow}`).nodes;
/** The steps, and the ones in the bodies of its loops. */
const everyStep = (steps: Step[]): Step[] =>
  steps.flatMap((step) => [step, ...everyStep((step.parameters.body as { nodes?: Step[] } | undefined)?.nodes ?? [])]);

it('writes the validity in its two workflows only, with the same steps', () => {
  const same = ['documents', 'links', 'work_out', 'write'];
  const steps = (workflow: string) => nodes(workflow).filter((n) => same.includes(n.id));
  const [some, all] = [steps('validity_on_change'), steps('validity_all')];
  expect(some.map((n) => n.id)).toEqual(same);
  expect(some.slice(1)).toEqual(all.slice(1));

  const writes = (workflow: string) => everyStep(nodes(workflow)).some(({ parameters }) => {
    const { operation, body } = parameters as { operation?: string; body?: { field: string }[] };
    return operation !== 'search' && Array.isArray(body) && body.some(({ field }) => field === 'validity');
  });
  const workflows = Object.keys(files).flatMap((file) => /^objects\/workflow\/(.+)\.json$/.exec(file)?.[1] ?? []);
  expect(workflows.filter(writes).sort()).toEqual(['validity_all', 'validity_on_change']);
});

it('records every relation as one to review', () => {
  const record = everyStep(nodes('record_citations')).find((n) => n.id === 'record')!;
  expect(record.parameters).toMatchObject({
    operation: 'create',
    attributes: expect.arrayContaining([{ attribute: 'status', value: { kind: 'literal', value: 'pending' } }]),
  });
});

it('ships both triggers off, and starts on what changed and not on its new value', () => {
  const { enabled, config } = object('trigger/validity_on_change');
  expect([enabled, object('trigger/validity_all').enabled]).toEqual([false, false]);
  expect(config.filter).toEqual({
    or: ['status', 'type', 'link_end', 'link_ended_at'].map((field) => ({ in: [field, { var: 'event.changed' }] })),
  });
});
