import { AgentFlowError, type SignOutcome } from '@reflexify/agentflow-sdk';
import { describe, expect, it, vi } from 'vitest';
import { CALLER, json, mount, problem, reportOf, settle, shadow, stubApi } from './support.js';

const E = '0190c0de-0000-7000-8000-0000000000e1';
const E2 = '0190c0de-0000-7000-8000-0000000000e2';
const ID = '0190c0de-0000-7000-8000-00000000t001';
const OTHER = '0190c0de-0000-7000-8000-00000000t002';
const FORM = {
  schema_json: {
    type: 'object',
    required: ['decision'],
    'x-order': ['decision', 'note'],
    properties: {
      decision: { oneOf: [{ const: 'ok', title: 'Approve' }, { const: 'no', title: 'Reject' }] },
      note: { type: 'string', title: 'Note' },
    },
  },
};
const step = (extra = {}) => ({
  record_id: ID, entity_id: E, kind: 'human', signs: false, step_status: 'open', signed: false,
  run: { id: 'run-1', workflow_id: 'w1', workflow_name: 'Claims', step_key: 'review', step_label: 'Review claim' },
  instance_name: 'Case 7', subject: null,
  actions: [], actions_gated_out: false, signed_action_id: null, form_definition: FORM, draft_payload: null, prefill: null,
  entity_view: null, ...extra,
});
const otherStep = (extra = {}) => step({ record_id: OTHER, run: { ...step().run, step_label: 'Other step' }, ...extra });
const record = (claimedBy: string | null = null, name: string | null = null, id = ID, entity = E) => ({
  id, entity_id: entity, version: 1, created_at: '2026-10-06T08:00:00Z', updated_at: '2026-10-06T08:00:00Z',
  body: { title: null, claimed_by: claimedBy }, ref_labels: claimedBy && name ? { claimed_by: name } : {},
});
const mine = () => record(CALLER.id, 'Ann');
const work = (claimedBy: string | null = CALLER.id) => ({
  record_id: ID, active: true, claimed_by_user_id: claimedBy, claimed_at: claimedBy ? '2026-10-06T08:01:00Z' : null,
  assigned_user_ids: [], assigned_group_ids: [], assigned_unit_ids: [],
});
const stepPath = (id = ID, entity = E) => `/entities/${entity}/records/${id}/step`;
const recordPath = (id = ID, entity = E) => `/entities/${entity}/records/${id}`;
/** The two reads the element makes for one task. */
const reads = (s: unknown, r: unknown, id = ID, entity = E) => ({
  [`GET ${stepPath(id, entity)}`]: () => json(200, s),
  [`GET ${recordPath(id, entity)}`]: () => json(200, r),
});
const tag = (id = ID, entity = E) => `<agentflow-task-detail entity-id="${entity}" record-id="${id}"></agentflow-task-detail>`;
const el = (p: HTMLElement) => shadow(p.querySelector('agentflow-task-detail'));
const button = (p: HTMLElement, label: string) =>
  [...el(p).querySelectorAll('button')].find((b) => b.textContent?.trim() === label) as HTMLButtonElement | undefined;
const pointAt = (p: HTMLElement, id: string) => p.querySelector('agentflow-task-detail')!.setAttribute('record-id', id);
const pointAtEntity = (p: HTMLElement, entity: string) => p.querySelector('agentflow-task-detail')!.setAttribute('entity-id', entity);
const fieldOf = (p: HTMLElement, key: string) => el(p).querySelector(`#f-${key}`)!.closest('[part="field"]')!;
const title = (p: HTMLElement) => el(p).querySelector('[part="title"]')?.textContent;
const pending = () => {
  let answer!: (res: Response) => void;
  const promise = new Promise<Response>((resolve) => (answer = resolve));
  return { promise, answer };
};
const listen = (target: EventTarget, type: string) => {
  const seen: unknown[] = [];
  target.addEventListener(type, (e) => seen.push((e as CustomEvent).detail));
  return seen;
};

const appObjects = (logical_key: string, id: string | null, state = 'active') => ({
  revision: 1,
  objects: [{ logical_key, id, state, source: 'own', kind: logical_key.split(':')[0], key: logical_key.split(':')[1], contract: null, contract_version: null, customized: false, feature: null, parent: null }],
});

describe('<agentflow-task-detail>', () => {
  it('claims an open task and then shows its form', async () => {
    let held = false;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => json(200, step()),
      [`GET ${recordPath()}`]: () => json(200, held ? mine() : record()),
      [`POST ${recordPath()}/work/claim`]: () => {
        held = true;
        return json(200, work());
      },
    });
    const p = await mount(tag(), api);
    expect(el(p).querySelector('[part="form"]')).toBeNull();
    const seen = listen(p, 'task-claimed');
    button(p, 'Claim')!.click();
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E }]);
    expect(el(p).querySelector('[part="form"]')).not.toBeNull();
    expect(button(p, 'Release')).toBeDefined();
  });

  it('a claim that lost the race shows the problem and reloads', async () => {
    let reads = 0;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => {
        reads++;
        return json(200, step());
      },
      [`GET ${recordPath()}`]: () => json(200, reads === 1 ? record() : record('someone', 'Bob')),
      [`POST ${recordPath()}/work/claim`]: () => problem(409, 'WORK_ALREADY_CLAIMED'),
    });
    const p = await mount(tag(), api);
    button(p, 'Claim')!.click();
    await settle();
    expect(reads).toBe(2);
    expect(el(p).querySelector('[part="error"]')?.textContent).toContain('WORK_ALREADY_CLAIMED');
    expect(el(p).textContent).toContain('Claimed by Bob');
    expect(button(p, 'Claim')).toBeUndefined();
  });

  it('submits the values and fires task-submitted', async () => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' } }), mine()),
      [`POST ${stepPath()}/submit`]: () => json(200, step({ step_status: 'submitted' })),
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-submitted');
    const note = el(p).querySelector('#f-note') as HTMLInputElement;
    note.value = 'fine';
    note.dispatchEvent(new Event('input'));
    button(p, 'Submit')!.click();
    await settle();
    expect(api.calls.find((c) => c.method === 'POST' && c.path.endsWith('/submit'))!.body).toEqual({ payload: { decision: 'ok', note: 'fine' } });
    expect(seen).toEqual([{ recordId: ID, entityId: E, actionId: null }]);
    expect(el(p).textContent).toContain('This task is complete.');
  });

  it('submits the chosen action with _action', async () => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' }, actions: [{ id: 'approve', label: 'Approve it', edgeIds: ['e1'] }] }), mine()),
      [`POST ${stepPath()}/submit`]: () => json(200, step({ step_status: 'submitted' })),
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-submitted');
    expect(button(p, 'Submit')).toBeUndefined();
    button(p, 'Approve it')!.click();
    await settle();
    expect(api.calls.at(-1)!.body).toEqual({ payload: { decision: 'ok', _action: 'approve' } });
    expect(seen).toEqual([{ recordId: ID, entityId: E, actionId: 'approve' }]);
  });

  it.each([
    ['names no field, as an older platform sends it', {}],
    ['names a field the form does not draw', { field_errors: [{ path: '/other', message: 'is required', rule: 'required' }] }],
  ])('a schema refusal that %s shows the server’s reason and keeps the values', async (_, named) => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok', note: 'from the draft' } }), mine()),
      [`POST ${stepPath()}/submit`]: () => problem(422, 'STEP_PAYLOAD_INVALID', { detail: '/note: must NOT have fewer than 5 characters', ...named }),
    });
    const p = await mount(tag(), api);
    const note = el(p).querySelector('#f-note') as HTMLInputElement;
    note.value = 'typed';
    note.dispatchEvent(new Event('input'));
    button(p, 'Submit')!.click();
    await settle();
    expect(api.calls.at(-1)!.body).toEqual({ payload: { decision: 'ok', note: 'typed' } });
    const error = el(p).querySelector('[part="error"]')?.textContent ?? '';
    expect(error).toContain('STEP_PAYLOAD_INVALID');
    expect(error).toContain('/note: must NOT have fewer than 5 characters');
    expect(el(p).querySelector('[part="field-error"]')).toBeNull();
    expect((el(p).querySelector('#f-note') as HTMLInputElement).value).toBe('typed');
  });

  it('shows the fields the step locks read-only, says why, and submits without them', async () => {
    const locked = {
      schema_json: {
        type: 'object',
        properties: {
          approved: { type: 'boolean', title: 'Approved', readOnly: true, 'x-entityField': 'approved' },
          title: { type: 'string', title: 'Title', readOnly: true, 'x-entityField': 'title' },
          note: { type: 'string', title: 'Note' },
        },
      },
    };
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(
        step({ form_definition: locked, locked_fields: ['approved', 'title'], draft_payload: { title: 'Before' } }),
        mine(),
      ),
      [`POST ${stepPath()}/submit`]: () => json(200, step({ step_status: 'submitted' })),
    });
    const p = await mount(tag(), api);
    expect((el(p).querySelector('#f-approved') as HTMLInputElement).disabled).toBe(true);
    expect((el(p).querySelector('#f-title') as HTMLInputElement).disabled).toBe(true);
    expect((el(p).querySelector('#f-note') as HTMLInputElement).disabled).toBe(false);
    expect(el(p).textContent).toContain('shown read-only and left out when you submit');
    button(p, 'Submit')!.click();
    await settle();
    expect(api.calls.find((c) => c.method === 'POST' && c.path.endsWith('/submit'))!.body).toEqual({ payload: {} });
  });

  it('fills the form from prefill when there is no draft', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: null, prefill: { note: 'from prefill' } }), mine()),
    }));
    expect((el(p).querySelector('#f-note') as HTMLInputElement).value).toBe('from prefill');
  });

  it('blocks submit when a required field is empty and does not call the API', async () => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step(), mine()),
    });
    const p = await mount(tag(), api);
    button(p, 'Submit')!.click();
    await settle();
    expect(api.calls.some((c) => c.path.endsWith('/submit'))).toBe(false);
    expect(fieldOf(p, 'decision').querySelector('[part="field-error"]')?.textContent).toBe('Required');
  });

  it('offers no Submit when rules withhold every decision from the caller', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' }, actions: [], actions_gated_out: true }), mine()),
    }));
    expect(button(p, 'Submit')).toBeUndefined();
    expect(button(p, 'Release')).toBeDefined();
    expect(el(p).textContent).toContain('There is no decision you can make on this task right now.');
  });

  it('leaves the signing action to AgentFlow and keeps the other actions', async () => {
    const sign = { id: 'sign', label: 'Sign it', edgeIds: ['e1'] };
    const approve = { id: 'approve', label: 'Approve it', edgeIds: ['e2'] };
    const labels = (p: HTMLElement) => [...el(p).querySelectorAll('[part="actions"] button')].map((b) => b.textContent?.trim());
    const withActions = (actions: unknown[]) =>
      mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        ...reads(step({ draft_payload: { decision: 'ok' }, actions, signed_action_id: 'sign' }), mine()),
      }));

    const both = await withActions([sign, approve]);
    expect(labels(both)).toEqual(['Release', 'Approve it']);
    expect(el(both).textContent).toContain("Signing this task isn't available here. Open it in AgentFlow to sign.");

    const signOnly = await withActions([sign]);
    expect(labels(signOnly)).toEqual(['Release']);
    expect(el(signOnly).textContent).toContain("Signing this task isn't available here. Open it in AgentFlow to sign.");
  });

  it('sends a signer to AgentFlow: a signature task offers no form, no Submit and no actions', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(
        step({ kind: 'signature', signs: true, draft_payload: { decision: 'ok' }, actions: [{ id: 'approve', label: 'Approve it', edgeIds: ['e1'] }] }),
        mine(),
      ),
    }));
    expect(el(p).textContent).toContain("Signing this task isn't available here. Open it in AgentFlow to sign.");
    expect([...el(p).querySelectorAll('button')].map((b) => b.textContent?.trim())).toEqual(['Release']);
    expect(el(p).querySelector('[part="field"]')).toBeNull();
  });

  describe('signing through the host', () => {
    const SIGN_ELSEWHERE = "Signing this task isn't available here";
    const signature = (extra = {}) => step({ kind: 'signature', signs: true, draft_payload: { decision: 'ok' }, ...extra });
    /** A host whose dialog ends with `outcome`; the step is read again after it, and shows the signature recorded. */
    const signing = (outcome: SignOutcome | Error | Promise<SignOutcome>, first = signature(), recordsSignature = true) => {
      let stepReads = 0;
      const sign = vi.fn(async () => {
        if (outcome instanceof Error) throw outcome;
        return outcome;
      });
      const api = stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => json(200, ++stepReads === 1 || !recordsSignature ? first : step({ ...first, signed: true })),
        [`GET ${recordPath()}`]: () => json(200, mine()),
      });
      return { api, sign, stepReads: () => stepReads };
    };

    it('offers Sign beside Release on a signature task, and no notice sending the person away', async () => {
      const { api, sign } = signing('closed');
      const p = await mount(tag(), api, {}, { signing: { sign } });
      expect([...el(p).querySelectorAll('[part="actions"] button')].map((b) => b.textContent?.trim())).toEqual(['Release', 'Sign']);
      expect(el(p).textContent).not.toContain(SIGN_ELSEWHERE);
      expect(el(p).querySelector('[part="field"]')).toBeNull();
    });

    it('sign resolving signed: asks the host with the entity and record, fires agentflow-signed and reads the step again', async () => {
      const { api, sign, stepReads } = signing('signed');
      const p = await mount(tag(), api, {}, { signing: { sign } });
      const signed = listen(p, 'agentflow-signed');
      const declined = listen(p, 'agentflow-declined');
      button(p, 'Sign')!.click();
      await settle();
      expect(sign).toHaveBeenCalledExactlyOnceWith({ entity: E, record: ID });
      expect(signed).toEqual([{ recordId: ID, entityId: E }]);
      expect(declined).toEqual([]);
      expect(stepReads()).toBe(2);
      expect(el(p).textContent).toContain("waiting on the workflow's owner");
      expect(button(p, 'Sign')).toBeUndefined();
    });

    it('sign resolving declined fires agentflow-declined and reads the step again', async () => {
      const { api, sign, stepReads } = signing('declined');
      const p = await mount(tag(), api, {}, { signing: { sign } });
      const signed = listen(p, 'agentflow-signed');
      const declined = listen(p, 'agentflow-declined');
      button(p, 'Sign')!.click();
      await settle();
      expect(declined).toEqual([{ recordId: ID, entityId: E }]);
      expect(signed).toEqual([]);
      expect(stepReads()).toBe(2);
    });

    it('sign resolving closed fires no event, reads the step again and keeps Sign', async () => {
      const { api, sign, stepReads } = signing('closed', signature(), false);
      const p = await mount(tag(), api, {}, { signing: { sign } });
      const seen = [listen(p, 'agentflow-signed'), listen(p, 'agentflow-declined')];
      button(p, 'Sign')!.click();
      await settle();
      expect(sign).toHaveBeenCalledOnce();
      expect(seen).toEqual([[], []]);
      expect(stepReads()).toBe(2);
      expect(button(p, 'Sign')).toBeDefined();
      expect(el(p).textContent).not.toContain(SIGN_ELSEWHERE);
    });

    it('sign resolving nothing_to_sign fires no event, reads the step again and shows the notice in place of Sign', async () => {
      const { api, sign, stepReads } = signing('nothing_to_sign', signature(), false);
      const p = await mount(tag(), api, {}, { signing: { sign } });
      const seen = [listen(p, 'agentflow-signed'), listen(p, 'agentflow-declined')];
      button(p, 'Sign')!.click();
      await settle();
      expect(sign).toHaveBeenCalledOnce();
      expect(seen).toEqual([[], []]);
      expect(stepReads()).toBe(2);
      expect(button(p, 'Sign')).toBeUndefined();
      expect(el(p).textContent).toContain(SIGN_ELSEWHERE);
      expect(button(p, 'Release')).toBeDefined();
    });

    it('holds the buttons busy while sign is pending, and asks the host once', async () => {
      let finish!: (outcome: SignOutcome) => void;
      const { api } = signing('closed');
      const sign = vi.fn(() => new Promise<SignOutcome>((resolve) => (finish = resolve)));
      const p = await mount(tag(), api, {}, { signing: { sign } });
      button(p, 'Sign')!.click();
      await settle();
      expect(button(p, 'Sign')!.disabled).toBe(true);
      expect(button(p, 'Release')!.disabled).toBe(true);
      button(p, 'Sign')!.click();
      expect(sign).toHaveBeenCalledOnce();
      finish('closed');
      await settle();
      // The step is read again and shows the signature, so only the notice is left.
      expect(el(p).querySelectorAll('button')).toHaveLength(0);
    });

    it('reports a rejected sign through the provider and reads the step again', async () => {
      const { api, sign, stepReads } = signing(new AgentFlowError(500, 'INTERNAL'));
      const p = await mount(tag(), api, {}, { signing: { sign } });
      const failed = listen(p, 'request-failed');
      const signed = listen(p, 'agentflow-signed');
      button(p, 'Sign')!.click();
      await settle();
      expect(failed).toHaveLength(1);
      expect(signed).toEqual([]);
      expect(el(p).querySelector('[part="error"]')?.textContent).toContain('INTERNAL');
      expect(stepReads()).toBe(2);
    });

    describe('a dialog that ends closed', () => {
      const SOMEONE_ELSE = '0190c0de-0000-7000-8000-0000000000p2';
      /** The first reads find the step open and claimed by the caller; the reads after the dialog answer `then`. */
      const closedThen = (then: { step?: () => Response; holder?: string | null }) => {
        let stepReads = 0;
        let recordReads = 0;
        const sign = vi.fn(async (): Promise<SignOutcome> => 'closed');
        const api = stubApi({
          'GET /caller': () => json(200, CALLER),
          [`GET ${stepPath()}`]: () => (++stepReads > 1 && then.step ? then.step() : json(200, signature())),
          [`GET ${recordPath()}`]: () => (++recordReads > 1 && then.holder !== undefined ? json(200, record(then.holder)) : json(200, mine())),
        });
        return { api, sign };
      };

      it.each([
        { after: 'the step was submitted', then: { step: () => json(200, signature({ step_status: 'submitted' })) }, fires: true },
        { after: 'the step was cancelled', then: { step: () => json(200, signature({ step_status: 'cancelled' })) }, fires: true },
        { after: 'the step is no longer served to the person', then: { step: () => problem(404, 'NOT_FOUND') }, fires: true },
        { after: 'someone else holds it', then: { holder: SOMEONE_ELSE }, fires: true },
        { after: 'no one holds it', then: { holder: null }, fires: true },
        { after: 'nothing changed', then: {}, fires: false },
      ])('fires agentflow-task-changed when $after: $fires', async ({ then, fires }) => {
        const { api, sign } = closedThen(then);
        const p = await mount(tag(), api, {}, { signing: { sign } });
        const changed = listen(p, 'agentflow-task-changed');
        const others = [listen(p, 'agentflow-signed'), listen(p, 'agentflow-declined')];
        button(p, 'Sign')!.click();
        await settle();
        expect(sign).toHaveBeenCalledOnce();
        expect(changed).toEqual(fires ? [{ recordId: ID, entityId: E }] : []);
        expect(others).toEqual([[], []]);
      });

      it('fires nothing when the read after the dialog fails', async () => {
        const { api, sign } = closedThen({ step: () => problem(500, 'INTERNAL') });
        const p = await mount(tag(), api, {}, { signing: { sign } });
        const changed = listen(p, 'agentflow-task-changed');
        button(p, 'Sign')!.click();
        await settle();
        expect(changed).toEqual([]);
        expect(el(p).querySelector('[part="error"]')?.textContent).toContain('INTERNAL');
      });

      it('says nothing about either task when the element moved to another while the dialog was open', async () => {
        let finish!: (outcome: SignOutcome) => void;
        let firstDone = false;
        const sign = vi.fn(() => new Promise<SignOutcome>((resolve) => (finish = resolve)));
        const api = stubApi({
          'GET /caller': () => json(200, CALLER),
          [`GET ${stepPath()}`]: () => json(200, firstDone ? signature({ step_status: 'submitted' }) : signature()),
          [`GET ${recordPath()}`]: () => json(200, mine()),
          ...reads(otherStep(), record(SOMEONE_ELSE, 'Bo', OTHER), OTHER),
        });
        const p = await mount(tag(), api, {}, { signing: { sign } });
        const changed = listen(p, 'agentflow-task-changed');
        button(p, 'Sign')!.click();
        await settle();
        pointAt(p, OTHER);
        await settle();
        firstDone = true;
        finish('closed');
        await settle();
        expect(title(p)).toBe('Other step');
        expect(changed).toEqual([]);
      });

      it('fires nothing after signed, declined or nothing_to_sign, whatever the step reads', async () => {
        for (const outcome of ['signed', 'declined', 'nothing_to_sign'] as const) {
          const { api, sign } = closedThen({ step: () => json(200, signature({ step_status: 'submitted' })) });
          sign.mockResolvedValue(outcome);
          const p = await mount(tag(), api, {}, { signing: { sign } });
          const changed = listen(p, 'agentflow-task-changed');
          button(p, 'Sign')!.click();
          await settle();
          expect(changed, outcome).toEqual([]);
          p.remove();
        }
      });
    });

    describe('a form with a signing action', () => {
      const action = { id: 'sign', label: 'Sign it', edgeIds: ['e1'] };
      const sendBack = { id: 'send_back', label: 'Send back', edgeIds: ['e2'] };
      const formStep = () => step({ draft_payload: { decision: 'ok', note: 'checked' }, actions: [action, sendBack], signed_action_id: 'sign' });
      const buttons = (p: HTMLElement) => [...el(p).querySelectorAll('[part="actions"] button')].map((b) => b.textContent?.trim());
      const IN_DIALOG = "You fill in this form and sign it in AgentFlow's signing dialog, which also offers this task's other decisions.";
      const UNSUPPORTED = "This form has a required field that can't be edited here.";
      const blockedStep = () =>
        step({
          form_definition: {
            schema_json: {
              type: 'object',
              required: ['decision', 'attachments'],
              properties: { ...FORM.schema_json.properties, attachments: { type: 'object', title: 'Attachments' } },
            },
          },
          draft_payload: { decision: 'ok' },
          actions: [action, sendBack],
          signed_action_id: 'sign',
        });

      it('is read-only with the saved answers, Release and Sign only, once Sign is offered', async () => {
        const { api, sign } = signing('signed', formStep());
        const p = await mount(tag(), api, {}, { signing: { sign } });
        const note = el(p).querySelector('#f-note') as HTMLInputElement;
        const decision = el(p).querySelector('#f-decision') as HTMLSelectElement;
        expect(note.disabled).toBe(true);
        expect(note.value).toBe('checked');
        expect(decision.disabled).toBe(true);
        expect(decision.value).toBe('ok');
        expect(el(p).textContent).toContain(IN_DIALOG);
        expect(el(p).textContent).not.toContain(SIGN_ELSEWHERE);
        expect(buttons(p)).toEqual(['Release', 'Sign']);
        button(p, 'Sign')!.click();
        await settle();
        expect(sign).toHaveBeenCalledExactlyOnceWith({ entity: E, record: ID });
      });

      it("hides the unsupported-field error beside a working Sign, and keeps it when the form is edited here", async () => {
        const { api, sign } = signing('closed', blockedStep());
        const withSigning = await mount(tag(), api, {}, { signing: { sign } });
        expect(el(withSigning).textContent).not.toContain(UNSUPPORTED);
        expect(el(withSigning).textContent).toContain(IN_DIALOG);
        expect(button(withSigning, 'Sign')!.disabled).toBe(false);

        const { api: plain } = signing('closed', blockedStep());
        const without = await mount(tag(), plain);
        expect(el(without).textContent).toContain(UNSUPPORTED);
        expect(button(without, 'Sign')).toBeUndefined();
      });

      it('says so in Vietnamese', async () => {
        const { api, sign } = signing('closed', formStep());
        const p = await mount(tag(), api, { locale: 'vi' }, { signing: { sign } });
        expect(el(p).textContent).toContain('Bạn điền biểu mẫu này và ký trong hộp thoại ký của AgentFlow, nơi cũng có các quyết định khác của công việc này.');
      });

      it('stays editable with its other actions and the notice when the host offers no signing', async () => {
        const { api } = signing('closed', formStep());
        const p = await mount(tag(), api);
        expect((el(p).querySelector('#f-note') as HTMLInputElement).disabled).toBe(false);
        expect(el(p).textContent).toContain(SIGN_ELSEWHERE);
        expect(el(p).textContent).not.toContain(IN_DIALOG);
        expect(buttons(p)).toEqual(['Release', 'Send back']);
      });

      it('returns to the editable form with its actions when the host finds nothing to sign', async () => {
        const { api, sign } = signing('nothing_to_sign', formStep(), false);
        const p = await mount(tag(), api, {}, { signing: { sign } });
        button(p, 'Sign')!.click();
        await settle();
        expect((el(p).querySelector('#f-note') as HTMLInputElement).disabled).toBe(false);
        expect(el(p).textContent).toContain(SIGN_ELSEWHERE);
        expect(buttons(p)).toEqual(['Release', 'Send back']);
      });
    });

    it('keeps the notice when the host offers no signing', async () => {
      const { api } = signing('closed');
      const p = await mount(tag(), api);
      expect(el(p).textContent).toContain(SIGN_ELSEWHERE);
      expect(button(p, 'Sign')).toBeUndefined();
    });

    it('labels the button Ký in Vietnamese', async () => {
      const { api, sign } = signing('closed');
      const p = await mount(tag(), api, { locale: 'vi' }, { signing: { sign } });
      expect(button(p, 'Ký')).toBeDefined();
    });
  });

  it('offers nothing once the signature is recorded, though the step is still open, and says the owner finishes it', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ signs: true, signed: true, draft_payload: { decision: 'ok' } }), mine()),
    }));
    expect(el(p).querySelector('[part="notice"]')?.textContent).toContain("waiting on the workflow's owner");
    expect(el(p).textContent).not.toContain('This task is complete.');
    expect(el(p).querySelectorAll('button')).toHaveLength(0);
    expect(el(p).querySelector('[part="form"]')).toBeNull();
  });

  it('says the task is complete once the step is no longer open', async () => {
    for (const step_status of ['submitted', 'cancelled']) {
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        ...reads(step({ step_status, signs: true, signed: true }), mine()),
      }));
      expect(el(p).textContent, step_status).toContain(step_status === 'cancelled' ? 'This task was withdrawn.' : 'This task is complete.');
      expect(el(p).textContent, step_status).not.toContain("waiting on the workflow's owner");
      expect(el(p).querySelectorAll('button')).toHaveLength(0);
    }
  });

  it('says the signature waits on the workflow’s owner in Vietnamese', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ signs: true, signed: true }), mine()),
    }), { locale: 'vi' });
    expect(el(p).querySelector('[part="notice"]')?.textContent).toContain('chủ sở hữu quy trình');
    expect(el(p).querySelectorAll('button')).toHaveLength(0);
  });

  it('names the holder from the record, and says someone holds it when the name is not told', async () => {
    const named = await mount(tag(), stubApi({ 'GET /caller': () => json(200, CALLER), ...reads(step(), record('someone', 'Bob')) }));
    expect(el(named).querySelector('[part="notice"]')?.textContent).toBe('Claimed by Bob');
    const unnamed = await mount(tag(), stubApi({ 'GET /caller': () => json(200, CALLER), ...reads(step(), record('someone')) }));
    expect(el(unnamed).querySelector('[part="notice"]')?.textContent).toBe('Someone else is working on this task.');
  });

  describe('a task whose entity view asks for records to be chosen', () => {
    const SELECT_ELSEWHERE = "Choosing records for this task isn't available here. Open it in AgentFlow to choose them.";
    const view = (extra = {}) => ({
      kind: 'collection', mode: 'selectable', min_selection: null, max_selection: null, surface_actions: false, unscopable: false,
      records: [], next_cursor: null, entity: { id: 'e' }, view: { id: 'v', type: 'grid' }, ...extra,
    });
    const labels = (p: HTMLElement) => [...el(p).querySelectorAll('button')].map((b) => b.textContent?.trim());
    const withView = (entityView: unknown, extra = {}, holder: unknown = mine()) =>
      mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        ...reads(step({ draft_payload: { decision: 'ok' }, entity_view: entityView, ...extra }), holder),
      }));

    it('sends the person to AgentFlow and offers only Release', async () => {
      for (const entityView of [view(), view({ min_selection: 2 }), view({ view: { id: 'v', type: 'kanban' } })]) {
        const p = await withView(entityView);
        expect(el(p).querySelector('[part="notice"]')?.textContent, JSON.stringify(entityView)).toBe(SELECT_ELSEWHERE);
        expect(labels(p)).toEqual(['Release']);
        expect(el(p).querySelector('[part="field"]')).toBeNull();
      }
    });

    it('offers none of the task’s actions either', async () => {
      const p = await withView(view(), { actions: [{ id: 'approve', label: 'Approve it', edgeIds: ['e1'] }] });
      expect(labels(p)).toEqual(['Release']);
      expect(el(p).textContent).toContain(SELECT_ELSEWHERE);
    });

    it('is submitted here as usual when nothing has to be chosen', async () => {
      const notRequired = [
        view({ min_selection: 0 }),
        view({ mode: 'reference' }),
        // Only a grid or a kanban can tick records; the server asks nothing of any other view.
        view({ view: { id: 'v', type: 'calendar' } }),
        { kind: 'detail', entity_id: 'e', view_id: 'v', record_id: null, surface_actions: false },
        { kind: 'withheld' },
        null,
      ];
      for (const entityView of notRequired) {
        const p = await withView(entityView);
        expect(labels(p), JSON.stringify(entityView)).toEqual(['Release', 'Submit']);
        expect(el(p).textContent).not.toContain(SELECT_ELSEWHERE);
      }
    });

    it('shows the notice only to the person who claimed it', async () => {
      const open = await withView(view(), {}, record());
      expect(labels(open)).toEqual(['Claim']);
      expect(el(open).textContent).not.toContain(SELECT_ELSEWHERE);

      const theirs = await withView(view(), {}, record('someone', 'Bob'));
      expect(el(theirs).querySelector('[part="notice"]')?.textContent).toBe('Claimed by Bob');
      expect(labels(theirs)).toEqual([]);
    });
  });

  it('releases a claimed task', async () => {
    let released = false;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => json(200, step()),
      [`GET ${recordPath()}`]: () => json(200, released ? record() : mine()),
      [`POST ${recordPath()}/work/release`]: () => {
        released = true;
        return json(200, work(null));
      },
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-released');
    button(p, 'Release')!.click();
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E }]);
    expect(button(p, 'Claim')).toBeDefined();
  });

  describe('while the task loads', () => {
    const loadingLine = (p: HTMLElement) => el(p).textContent?.includes('Loading…') ?? false;

    it('shows the loading line until the task arrives', async () => {
      const first = pending();
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => first.promise,
        [`GET ${recordPath()}`]: () => json(200, record()),
      }));
      expect(loadingLine(p)).toBe(true);
      first.answer(json(200, step()));
      await settle();
      expect(loadingLine(p)).toBe(false);
      expect(title(p)).toBe('Review claim');
    });

    it('drops the loading line when the load fails', async () => {
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => problem(500, 'INTERNAL'),
        [`GET ${recordPath()}`]: () => json(200, record()),
      }));
      expect(el(p).querySelector('[part="error"]')).not.toBeNull();
      expect(loadingLine(p)).toBe(false);
    });

    it('keeps the loading line for the next task when a late answer for the one before lands', async () => {
      const first = pending();
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => first.promise,
        [`GET ${recordPath()}`]: () => json(200, record()),
        [`GET ${stepPath(OTHER)}`]: () => new Promise<Response>(() => {}),
        [`GET ${recordPath(OTHER)}`]: () => json(200, record(null, null, OTHER)),
      }));
      pointAt(p, OTHER);
      await settle();
      first.answer(json(200, step()));
      await settle();
      expect(loadingLine(p)).toBe(true);
    });

    it('drops the loading line when the host removes record-id', async () => {
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => new Promise<Response>(() => {}),
        [`GET ${recordPath()}`]: () => json(200, record()),
      }));
      expect(loadingLine(p)).toBe(true);
      p.querySelector('agentflow-task-detail')!.removeAttribute('record-id');
      await settle();
      expect(loadingLine(p)).toBe(false);
    });
  });

  it('shows a first load that fails, with its request id', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => problem(500, 'INTERNAL'),
      [`GET ${recordPath()}`]: () => json(200, record()),
    }));
    const error = el(p).querySelector('[part="error"]');
    expect(error).not.toBeNull();
    expect(error?.textContent).toContain('INTERNAL');
    expect(error?.textContent).toContain('Request id: req-test');
    expect(el(p).querySelector('[part="title"]')).toBeNull();
  });

  it('shows nothing once the session ends', async () => {
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step(), mine()),
    }));
    expect(title(p)).toBe('Review claim');
    expect(el(p).querySelectorAll('button').length).toBeGreaterThan(0);

    reportOf(p)(new AgentFlowError(401, 'NOT_SIGNED_IN'));
    await settle();

    expect(p.dataset.state).toBe('signed-out');
    expect(el(p).querySelector('[part="title"]')).toBeNull();
    expect(el(p).querySelector('[part="form"]')).toBeNull();
    expect(el(p).querySelectorAll('button')).toHaveLength(0);
  });

  describe('a step the reader may not open', () => {
    const withheld = (extra: Parameters<typeof stubApi>[0] = {}) =>
      stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => problem(404, 'NOT_FOUND'),
        [`GET ${recordPath()}`]: () => json(200, record('someone', 'Bob')),
        ...extra,
      });

    it('says the form is shown only to the people the task is assigned to, when the step is not theirs to open', async () => {
      const p = await mount(tag(), withheld());
      expect(el(p).querySelector('[part="notice"]')?.textContent).toContain('assigned to');
      expect(el(p).querySelector('[part="error"]')).toBeNull();
      expect(el(p).querySelectorAll('button')).toHaveLength(0);
    });

    it('reports the record’s own problem when the record is gone too, not the notice', async () => {
      const p = await mount(tag(), withheld({ [`GET ${recordPath()}`]: () => problem(404, 'NOT_FOUND') }));
      expect(el(p).querySelector('[part="notice"]')).toBeNull();
      expect(el(p).querySelector('[part="error"]')?.textContent).toContain('NOT_FOUND');
    });

    it('says it in Vietnamese too', async () => {
      const p = await mount(tag(), withheld(), { locale: 'vi' });
      expect(el(p).querySelector('[part="notice"]')?.textContent).toContain('được giao');
    });

    it('drops the panel it showed when a reload after a release answers 404', async () => {
      let released = false;
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => (released ? problem(404, 'NOT_FOUND') : json(200, step())),
        [`GET ${recordPath()}`]: () => json(200, released ? record() : mine()),
        [`POST ${recordPath()}/work/release`]: () => {
          released = true;
          return json(200, work(null));
        },
      }));
      expect(title(p)).toBe('Review claim');
      button(p, 'Release')!.click();
      await settle();
      expect(title(p)).toBeUndefined();
      expect(el(p).querySelector('[part="form"]')).toBeNull();
      expect(el(p).querySelector('[part="notice"]')?.textContent).toContain('assigned to');
      expect(el(p).querySelector('[part="error"]')).toBeNull();
      expect(el(p).querySelectorAll('button')).toHaveLength(0);
    });

    it('drops the panel it showed when a reload answers 404 for the step and fails for the record too', async () => {
      let released = false;
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => (released ? problem(404, 'NOT_FOUND') : json(200, step())),
        [`GET ${recordPath()}`]: () => (released ? problem(404, 'NOT_FOUND') : json(200, mine())),
        [`POST ${recordPath()}/work/release`]: () => {
          released = true;
          return json(200, work(null));
        },
      }));
      expect(title(p)).toBe('Review claim');
      button(p, 'Release')!.click();
      await settle();
      expect(title(p)).toBeUndefined();
      expect(el(p).querySelector('[part="form"]')).toBeNull();
      expect(el(p).querySelectorAll('button')).toHaveLength(0);
      expect(el(p).querySelector('[part="notice"]')).toBeNull();
      expect(el(p).querySelector('[part="error"]')?.textContent).toContain('NOT_FOUND');
    });

    it('keeps it withheld when a claim’s reload answers 404, until the host points it at a task the reader may open', async () => {
      // The claim is refused and its reload answers 404; nothing re-opens the form until a read the
      // reader may make succeeds, which here is the next task the host points the element at.
      let reload = 0;
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => {
          reload++;
          return reload === 1 ? json(200, step()) : problem(404, 'NOT_FOUND');
        },
        [`GET ${recordPath()}`]: () => json(200, record()),
        [`POST ${recordPath()}/work/claim`]: () => problem(409, 'WORK_ALREADY_CLAIMED'),
        ...reads(otherStep(), mine(), OTHER),
      }));
      button(p, 'Claim')!.click();
      await settle();
      expect(el(p).querySelector('[part="notice"]')?.textContent).toContain('assigned to');
      expect(el(p).querySelector('[part="form"]')).toBeNull();
      expect(title(p)).toBeUndefined();

      pointAt(p, OTHER);
      await settle();
      expect(title(p)).toBe('Other step');
      expect(el(p).textContent).not.toContain('assigned to');
    });

    it('does not withhold the task the host moved to when a 404 lands for the one before', async () => {
      const late = pending();
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${stepPath()}`]: () => late.promise,
        [`GET ${recordPath()}`]: () => json(200, record()),
        ...reads(otherStep(), record(null, null, OTHER), OTHER),
      }));
      pointAt(p, OTHER);
      await settle();
      late.answer(problem(404, 'NOT_FOUND'));
      await settle();
      expect(title(p)).toBe('Other step');
      expect(el(p).textContent).not.toContain('assigned to');
    });
  });

  it('shows the task the host points at last, never a late answer for the one before', async () => {
    let answerFirst!: () => void;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => new Promise<Response>((resolve) => (answerFirst = () => resolve(json(200, step())))),
      [`GET ${recordPath()}`]: () => json(200, record()),
      ...reads(otherStep(), record(null, null, OTHER), OTHER),
    });
    const p = await mount(tag(), api);
    pointAt(p, OTHER);
    await settle();
    expect(title(p)).toBe('Other step');
    answerFirst();
    await settle();
    expect(title(p)).toBe('Other step');
    expect(el(p).textContent).not.toContain('Review claim');
  });

  it('shows no late failure for the task it has left, but still reports it', async () => {
    let failFirst!: () => void;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      [`GET ${stepPath()}`]: () => new Promise<Response>((resolve) => (failFirst = () => resolve(problem(500, 'INTERNAL')))),
      [`GET ${recordPath()}`]: () => json(200, record()),
      ...reads(otherStep(), record(null, null, OTHER), OTHER),
    });
    const p = await mount(tag(), api);
    const failed = listen(p, 'request-failed');
    pointAt(p, OTHER);
    await settle();
    failFirst();
    await settle();
    expect(title(p)).toBe('Other step');
    expect(el(p).querySelector('[part="error"]')).toBeNull();
    expect(failed).toEqual([expect.objectContaining({ code: 'INTERNAL', status: 500 })]);
  });

  describe('a 401 that lands after the host moved on still ends the session', () => {
    const signedOutLate = async (routes: Parameters<typeof stubApi>[0], act: (p: HTMLElement) => void, answer: () => void) => {
      const p = await mount(tag(), stubApi({
        'GET /caller': () => json(200, CALLER),
        [`GET ${recordPath()}`]: () => json(200, record()),
        ...reads(otherStep(), record(null, null, OTHER), OTHER),
        ...routes,
      }));
      act(p);
      await settle();
      pointAt(p, OTHER);
      await settle();
      expect(title(p)).toBe('Other step');
      answer();
      await settle();
      return p;
    };

    it('from a load', async () => {
      const late = pending();
      const p = await signedOutLate({ [`GET ${stepPath()}`]: () => late.promise }, () => {}, () => late.answer(problem(401, 'NOT_SIGNED_IN')));
      expect(p.dataset.state).toBe('signed-out');
    });

    it('from a claim', async () => {
      const late = pending();
      const p = await signedOutLate(
        { [`GET ${stepPath()}`]: () => json(200, step()), [`POST ${recordPath()}/work/claim`]: () => late.promise },
        (provider) => button(provider, 'Claim')!.click(),
        () => late.answer(problem(401, 'NOT_SIGNED_IN')),
      );
      expect(p.dataset.state).toBe('signed-out');
    });

    it('from a submit', async () => {
      const late = pending();
      const p = await signedOutLate(
        {
          [`GET ${stepPath()}`]: () => json(200, step({ draft_payload: { decision: 'ok' } })),
          [`GET ${recordPath()}`]: () => json(200, mine()),
          [`POST ${stepPath()}/submit`]: () => late.promise,
        },
        (provider) => button(provider, 'Submit')!.click(),
        () => late.answer(problem(401, 'NOT_SIGNED_IN')),
      );
      expect(p.dataset.state).toBe('signed-out');
    });
  });

  it('offers no form for the task it has left while the next one loads', async () => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' } }), mine()),
      [`GET ${stepPath(OTHER)}`]: () => new Promise<Response>(() => {}),
      [`GET ${recordPath(OTHER)}`]: () => json(200, record(null, null, OTHER)),
      [`POST ${stepPath(OTHER)}/submit`]: () => json(200, otherStep({ step_status: 'submitted' })),
    });
    const p = await mount(tag(), api);
    expect(button(p, 'Submit')).toBeDefined();
    pointAt(p, OTHER);
    await settle();
    button(p, 'Submit')?.click();
    await settle();
    expect(api.calls.some((c) => c.method === 'POST' && c.path.includes(OTHER))).toBe(false);
    expect(el(p).querySelector('[part="form"]')).toBeNull();
  });

  it('a claim that lands after the host moved on names the task it claimed and does not show it', async () => {
    let answerClaim!: () => void;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step(), record()),
      [`POST ${recordPath()}/work/claim`]: () => new Promise<Response>((resolve) => (answerClaim = () => resolve(json(200, work())))),
      ...reads(otherStep(), record(null, null, OTHER), OTHER),
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-claimed');
    button(p, 'Claim')!.click();
    await settle();
    pointAt(p, OTHER);
    await settle();
    answerClaim();
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E }]);
    expect(title(p)).toBe('Other step');
    expect(el(p).querySelector('[part="form"]')).toBeNull();
    expect(button(p, 'Claim')!.disabled).toBe(false);
  });

  it('a submit that lands after the host moved on names the task it submitted and leaves the next one alone', async () => {
    let answerSubmit!: () => void;
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' } }), mine()),
      [`POST ${stepPath()}/submit`]: () => new Promise<Response>((resolve) => (answerSubmit = () => resolve(json(200, step({ step_status: 'submitted' }))))),
      ...reads(otherStep(), record(null, null, OTHER), OTHER),
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-submitted');
    button(p, 'Submit')!.click();
    await settle();
    pointAt(p, OTHER);
    await settle();
    answerSubmit();
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E, actionId: null }]);
    expect(title(p)).toBe('Other step');
    expect(el(p).textContent).not.toContain('This task is complete.');
    expect(button(p, 'Claim')).toBeDefined();
  });

  it('shows the finished panel only after the submit has answered', async () => {
    const late = pending();
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' } }), mine()),
      [`POST ${stepPath()}/submit`]: () => late.promise,
    }));
    button(p, 'Submit')!.click();
    await settle();
    expect(el(p).textContent).not.toContain('This task is complete.');
    expect(el(p).querySelector('[part="form"]')).not.toBeNull();
    late.answer(json(200, step({ step_status: 'submitted' })));
    await settle();
    expect(el(p).textContent).toContain('This task is complete.');
  });

  it('a submit that lands after only the entity changed names the entity it wrote and leaves the next task alone', async () => {
    const late = pending();
    const p = await mount(tag(), stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step({ draft_payload: { decision: 'ok' } }), mine()),
      [`POST ${stepPath()}/submit`]: () => late.promise,
      ...reads(step({ entity_id: E2, run: { ...step().run, step_label: 'Other entity step' } }), record(null, null, ID, E2), ID, E2),
    }));
    const seen = listen(p, 'task-submitted');
    button(p, 'Submit')!.click();
    await settle();
    pointAtEntity(p, E2);
    await settle();
    expect(title(p)).toBe('Other entity step');
    late.answer(json(200, step({ step_status: 'submitted' })));
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E, actionId: null }]);
    expect(title(p)).toBe('Other entity step');
    expect(el(p).textContent).not.toContain('This task is complete.');
    expect(button(p, 'Claim')).toBeDefined();
  });

  it('a claim that lands after only the entity changed names the entity it wrote and does not reload the one it left', async () => {
    const late = pending();
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      ...reads(step(), record()),
      [`POST ${recordPath()}/work/claim`]: () => late.promise,
      ...reads(step({ entity_id: E2, run: { ...step().run, step_label: 'Other entity step' } }), record(null, null, ID, E2), ID, E2),
    });
    const p = await mount(tag(), api);
    const seen = listen(p, 'task-claimed');
    button(p, 'Claim')!.click();
    await settle();
    pointAtEntity(p, E2);
    await settle();
    const reloads = api.calls.filter((c) => c.method === 'GET' && c.path === stepPath(ID, E)).length;
    late.answer(json(200, work()));
    await settle();
    expect(seen).toEqual([{ recordId: ID, entityId: E }]);
    expect(title(p)).toBe('Other entity step');
    expect(api.calls.filter((c) => c.method === 'GET' && c.path === stepPath(ID, E))).toHaveLength(reloads);
  });

  it('entity-key opens the task of the entity the key names; entity-id wins over it', async () => {
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      'GET /app/objects': () => json(200, appObjects('entity:ticket', E)),
      ...reads(step(), record()),
    });
    const keyed = `<agentflow-task-detail entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`;
    const p = await mount(keyed, api);
    expect(title(p)).toBe('Review claim');
    const api2 = stubApi({ 'GET /caller': () => json(200, CALLER), 'GET /app/objects': () => json(200, appObjects('entity:ticket', E2)), ...reads(step(), record()) });
    await mount(`<agentflow-task-detail entity-id="${E}" entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`, api2);
    expect(api2.calls.some((c) => c.path === '/app/objects')).toBe(false);
  });

  it('an entity-key the app does not have shows not installed', async () => {
    const api = stubApi({ 'GET /caller': () => json(200, CALLER), 'GET /app/objects': () => json(200, appObjects('entity:ticket', null, 'off')), ...reads(step(), record()) });
    const p = await mount(`<agentflow-task-detail entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`, api);
    expect(el(p).textContent).toContain('This app has no entity:ticket.');
    expect(api.calls.some((c) => c.path.startsWith('/entities/'))).toBe(false);
  });

  it('an entity-key whose lookup fails shows the error, not not installed, and reports it', async () => {
    const seen: unknown[] = [];
    const hear = (e: Event) => seen.push((e as CustomEvent).detail);
    document.body.addEventListener('request-failed', hear);
    const api = stubApi({ 'GET /caller': () => json(200, CALLER), 'GET /app/objects': () => problem(500, 'INTERNAL'), ...reads(step(), record()) });
    const p = await mount(`<agentflow-task-detail entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`, api);
    document.body.removeEventListener('request-failed', hear);
    const shown = el(p).querySelector('[part="error"]')?.textContent ?? '';
    expect(shown).toContain('Something went wrong (INTERNAL).');
    expect(shown).not.toContain('This app has no');
    expect(seen).toEqual([expect.objectContaining({ code: 'INTERNAL', status: 500 })]);
  });

  it('an entity-key that changes while resolving never shows the old entity', async () => {
    let answer!: (r: Response) => void;
    const held = new Promise<Response>((r) => (answer = r));
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      'GET /app/objects': () => held,
      ...reads(step(), record(), ID, E),
      ...reads(otherStep(), record(null, null, ID, E2), ID, E2),
    });
    const p = await mount(`<agentflow-task-detail entity-key="old" record-id="${ID}"></agentflow-task-detail>`, api);
    p.querySelector('agentflow-task-detail')!.setAttribute('entity-key', 'new');
    answer(json(200, { revision: 1, objects: [
        { logical_key: 'entity:old', id: E, state: 'active', source: 'own', kind: 'entity', key: 'old', contract: null, contract_version: null, customized: false, feature: null, parent: null },
        { logical_key: 'entity:new', id: E2, state: 'active', source: 'own', kind: 'entity', key: 'new', contract: null, contract_version: null, customized: false, feature: null, parent: null },
      ] }));
    await settle();
    expect(title(p)).toBe('Other step');
    expect(api.calls.some((c) => c.path.startsWith(`/entities/${E}/`))).toBe(false);
  });

  it('a record-id that changes while the key resolves still loads', async () => {
    let answer!: (r: Response) => void;
    const held = new Promise<Response>((r) => (answer = r));
    const api = stubApi({
      'GET /caller': () => json(200, CALLER),
      'GET /app/objects': () => held,
      ...reads(step(), record()),
      ...reads(otherStep(), record(null, null, OTHER), OTHER),
    });
    const p = await mount(`<agentflow-task-detail entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`, api);
    pointAt(p, OTHER);
    answer(json(200, appObjects('entity:ticket', E)));
    await settle();
    expect(title(p)).toBe('Other step');
  });

  it('a missing entity-key stays shown when record-id changes afterwards', async () => {
    const api = stubApi({ 'GET /caller': () => json(200, CALLER), 'GET /app/objects': () => json(200, { revision: 1, objects: [] }) });
    const p = await mount(`<agentflow-task-detail entity-key="ticket" record-id="${ID}"></agentflow-task-detail>`, api);
    pointAt(p, OTHER);
    await settle();
    expect(el(p).textContent).toContain('This app has no entity:ticket.');
  });
});
