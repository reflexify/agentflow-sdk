import { buildPackage, loadApp } from '@reflexify/agentflow-app-builder';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

// The package as the built builder writes it from config/, without writing it.
const { options } = await loadApp(fileURLToPath(new URL('..', import.meta.url)));
const files = buildPackage(options);
const object = (rel: string) => JSON.parse(files[`objects/${rel}.json`]!);

it('binds the conversation to the channels parameter, so AgentFlow writes its messages', () => {
  const { conversation } = object('entity/conversation');
  expect(conversation.channel.connections).toBe('@param:channels');
  expect(conversation.order).toBe('order');
  expect(JSON.parse(files['manifest.json']!).minPlatformVersion).toBe('2028.02');
});

it('answers on the conversation it reads, one run at a time per channel thread', () => {
  const answer = object('workflow/answer');
  const [, agent, reply] = answer.nodes;
  expect(agent.parameters.conversation.thread).toBe('{{ subject.record_id }}');
  expect(reply.parameters).toMatchObject({ connection: '@param:channels', conversation: '{{ subject.record_id }}', text: '{{ nodes.answer.output.text }}' });
  expect(object('trigger/inbound').config.group.by.template).toBe('{{ event.properties.channel_thread_id }}');
});
