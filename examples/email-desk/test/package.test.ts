import { buildPackage, loadApp } from '@reflexify/agentflow-app-builder';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// The package as the built builder writes it from config/, without writing it.
const { options } = await loadApp(fileURLToPath(new URL('..', import.meta.url)));
const files = buildPackage(options);
const object = (rel: string) => JSON.parse(files[`objects/${rel}.json`]!);

it('starts on every message.received, one run at a time per thread', () => {
  const { config } = object('trigger/intake');
  expect(config).toMatchObject({ account: '@param:mail_connection_id', object_type: 'message.received' });
  expect(config.filter).toEqual({});
  expect(config.group.by.template).toBe('{{ event.properties.channel_thread_id }}');
  expect(JSON.parse(files['manifest.json']!).minPlatformVersion).toBe('2028.02');
});

it('replies on the thread with the request\'s own plus-tagged reply address', () => {
  const steps = Object.fromEntries(object('workflow/answer').nodes.map((n: { id: string }) => [n.id, n]));
  for (const id of ['ack', 'noted']) {
    expect(steps[id].parameters).toMatchObject({ connection: '@param:mail_connection_id', channelThread: '{{ trigger.channel_thread_id }}' });
  }
  expect(steps.ack.parameters.replyTo).toContain("local ~ '+req-' ~ trigger.channel_thread_id ~ '@' ~ domain");
  // An answer is matched by its thread first, and by a desk reply address only when it has none.
  expect(steps.on_thread.parameters).toMatchObject({ operation: 'get', matchBy: 'key', matchKey: 'by_thread' });
  expect(steps.by_tag.parameters).toMatchObject({ operation: 'get', matchBy: 'key', matchKey: 'by_reply' });
  // Only a new request needs a confirmed `to`, since its reply address is built from it.
  expect(steps.tagged.parameters.branches.map((b: { when?: unknown }) => b.when ?? 'otherwise')).toContainEqual({
    '==': [{ var: 'trigger.channel_data.to_confirmed' }, true],
  });
});
