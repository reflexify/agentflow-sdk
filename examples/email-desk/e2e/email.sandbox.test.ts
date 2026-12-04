// Runs against the sandbox `agentflow-app deploy --sandbox` made from this folder: it injects email on the sandbox's
// email loopback `mail` with `sandbox mail-in`, and reads the desk's answers with `sandbox mail-out`.
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';

const folder = fileURLToPath(new URL('..', import.meta.url));
const cli = path.join(folder, 'node_modules', '.bin', 'agentflow-app');

type Sent = { to: string; subject: string; text_body: string; message_id: string | null; in_reply_to: string | null; references: string | null };

function sandbox(...args: string[]): unknown {
  return JSON.parse(execFileSync(cli, ['sandbox', ...args, '--json'], { cwd: folder, encoding: 'utf8' }));
}

/** Delivers `mail` to the desk's mailbox as received email. */
function mailIn(mail: Record<string, unknown>): void {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'email-desk-')), 'message.json');
  fs.writeFileSync(file, JSON.stringify(mail));
  expect(sandbox('mail-in', '--connection', 'mail', '--file', file)).toMatchObject({ recorded: true });
}

/** The desk's answer to the email whose Message-ID is `id`, once it has been sent. */
async function answerTo(id: string): Promise<Sent> {
  const deadline = Date.now() + 120_000;
  for (;;) {
    const { sends } = sandbox('mail-out', '--connection', 'mail') as { sends: Sent[] };
    const answer = sends.find((send) => send.in_reply_to === id);
    if (answer) return answer;
    if (Date.now() > deadline) throw new Error(`no answer to ${id} within 120 s: ${JSON.stringify(sends)}`);
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
}

it('files a new email, answers it on its thread, and takes the customer\'s answer as the same request', async () => {
  const first = `<${randomUUID()}@customer.example>`;
  mailIn({
    from: 'Ada Lovelace <ada@customer.example>',
    to: ['desk@example.com'],
    subject: 'Where is my order?',
    text: 'It was due on Monday.',
    headers: { 'Message-ID': first },
  });
  const ack = await answerTo(first);
  expect(ack.to).toBe('ada@customer.example');
  expect(ack.subject).toBe('Re: Where is my order?');
  expect(ack.references).toContain(first);

  // Her answer keeps the threading headers, so it arrives on the request's own thread.
  const second = `<${randomUUID()}@customer.example>`;
  mailIn({
    from: 'Ada Lovelace <ada@customer.example>',
    to: ['desk@example.com'],
    subject: 'Re: Where is my order?',
    text: 'The order number is 1042.',
    headers: { 'Message-ID': second, 'In-Reply-To': ack.message_id!, References: `${first} ${ack.message_id}` },
  });
  const noted = await answerTo(second);
  expect(noted.text_body).toContain('added your message to your request');
  expect(noted.references).toContain(first);
});
