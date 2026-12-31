# Routes: reading and changing the module's path

A host gives the module `basePath` (`/apps/<key>` inside AgentFlow, where `<key>` is `<prefix>-<key>` of the package id, `acme-case-desk` for `acme/case-desk`, and `GET /api/v1/apps/launcher` lists it; `/` on the app's own site), `navigate(path)` and
`onLocationChange(listener)`. A path is the pathname, query and fragment after `basePath` (`/items/42?tab=notes#n3`),
and always starts with `/`. `onLocationChange` calls its listener at once with the current path, then on every
`navigate`, back or forward, and fragment change; it returns the function that stops listening. `modulePath` and
`hostPath` in `@reflexify/agentflow-sdk` are for hosts: a module does not call them.

```tsx
function usePath(host: Pick<AppHost, 'onLocationChange'>): string {
  const [path, setPath] = useState('/');
  useEffect(() => host.onLocationChange(setPath), [host]);
  return path;
}
```

Change the path with `host.navigate('/items/42')`; the host owns the address bar. A page that only forwards (a
task's `/tasks/<id>` that opens its order) moves with `host.navigate('/orders/o1', { replace: true })`, which takes
the place of the current history entry, so Back goes to the page before it instead of into the redirect again. An
AgentFlow built before the option ignores it and adds an entry.

## The starter's `ScreenHost`

The starter types the host its screen reads as `Pick<AppHost, 'context' | 'onLocaleChange' | 'onThemeChange'>`
(`ScreenHost` in `src/module/mount.tsx`). Through it `host.navigate`, `host.onLocationChange` and `host.assistant` do
not type-check. Widen it:

```ts
export type ScreenHost = Pick<AppHost, 'context' | 'onLocaleChange' | 'onThemeChange' | 'navigate' | 'onLocationChange' | 'assistant'>;
```

Then give the demo host and the test hosts the three new members (`assistant` is optional, so a host may leave it out). With `navigate` in it, `mountCases` must not hand the screen the real host: build the screen's host there member
by member, as "The mount" below does, so a `navigate` after the unmount does nothing.

## The mount

For a module whose root class is `intake` (`Following` and `createHttpIntakeApi` are your own, written as the starter's
are, SKILL.md steps 3 and 7):

```tsx
import { KIT_CSS } from '@reflexify/agentflow-elements/kit';
import type { AppHost } from '@reflexify/agentflow-sdk';
import { createModuleQueryClient } from '@reflexify/agentflow-sdk/query';
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import css from './styles.css?inline';

export type ScreenHost = Pick<AppHost, 'context' | 'onLocaleChange' | 'onThemeChange' | 'navigate' | 'onLocationChange' | 'assistant'>;

export function mount(root: ShadowRoot | Element, host: AppHost): () => void {
  const doc = root.ownerDocument;
  const scope = root instanceof ShadowRoot ? root : root.getRootNode();
  const style = doc.createElement('style');
  style.textContent = `${KIT_CSS}\n${css}`;
  (scope instanceof ShadowRoot ? scope : root).prepend(style);
  const element = doc.createElement('div');
  element.className = 'intake af-kit';
  element.tabIndex = -1;
  root.append(element);
  if (!onlineManager.isOnline() && navigator.onLine) onlineManager.setOnline(true);
  const queries = createModuleQueryClient(QueryClient);
  let closed = false;
  // What the screens read, member by member: a `{ ...host }` copy would read `realtime` and open the event stream.
  const screens: ScreenHost = {
    get context() { return host.context; },
    get assistant() { return host.assistant; },
    onLocaleChange: (listener) => host.onLocaleChange(listener),
    onThemeChange: (listener) => host.onThemeChange(listener),
    onLocationChange: (listener) => host.onLocationChange(listener),
    navigate: (path, options) => {
      if (!closed) host.navigate(path, options);
    },
  };
  const react = createRoot(element);
  react.render(
    <StrictMode>
      <QueryClientProvider client={queries}>
        <Following host={screens} api={createHttpIntakeApi(host)} element={element} />
      </QueryClientProvider>
    </StrictMode>,
  );
  return () => {
    closed = true;
    react.unmount();
    queries.clear();
    element.remove();
    style.remove();
  };
}
```

- **The offline line** clears a flag TanStack kept from an earlier mount, which a reconnect made while no client was
  mounted never cleared (`performance.md`, practice 9).
- **One client per mount, cleared at unmount**: a remount may be another person or another organization.
- **The screens' host** is built member by member, and its `navigate` does nothing once the module has closed: a
  command still running then finishes its writes, and AgentFlow's host follows a `navigate` even after the module is
  closed, so a late one would take the person back into the app from wherever they went (`performance.md`, practice
  10). Everything else in this page, `host.navigate` included, is that host. Give it each member the screens use, a
  getter for `realtime` as for `context` (reading `realtime` opens the event stream), and never copy the host with
  `{ ...host }`, which reads it at once. The API takes the real host, for `host.api`.

## Telling the assistant what is open

Parse the record's id out of the path and call `setContext` from an effect that depends on it (SKILL.md, step 4):

```tsx
const itemId = /^\/items\/([^/?#]+)/.exec(usePath(host))?.[1];
useEffect(() => {
  host.assistant?.setContext(itemId ? { entity: 'item', record: itemId } : null);
}, [host, itemId]);
```

A screen with more to say than one record (a selection, a filtered view, text, an app kind) sends a list with
`setAssistantContext(host.assistant, items)`: `assistant.md`.

The record must be an id. AgentFlow reads the named record as the person, and offers the assistant nothing when
they cannot read it (a stale link, an id from another organization, a record they have no grant for): so an
unknown id does no harm, and the module needs no guard of its own to keep from naming it. Guard only for the
screen's sake, as a "not found" panel for a record the list did not return. A value that is not an id is ignored
with a console warning, and so is an entity key the package does not have.

`entity` is the key in your package (`item`, the tail of the logical key `entity:item`). `GET /app/objects` lists
each object under a second key, the one AgentFlow installed it under: the package's prefix, then yours
(`acme_items__item`). Send yours. An AgentFlow built before the host matched the logical key took only the
installed one and ignored `item` with the warning `this app has no entity "item"`: if the button never appears
and the console says so, the deployment is older than that fix.

## The page a record opens at

An entity of the package can name two pages (the `agentflow-app-authoring` skill). At `record_page` (`entities.md`) AgentFlow opens its
records, from search, a list, a mention, a notice, an email or a source the assistant cites. At `work.module_page` (`work.md`), else at
`record_page`, it opens their work, from My Work, a work notification and its email. The record's id takes the place of
`{{ record_id }}`: `/items/{{ record_id }}` opens `/apps/<key>/items/<the record's id>`. The first call of
`onLocationChange` carries that path, so read the id from it as above; the host passes no other route parameter.

- **Read the `#place` from the path as well.** A link to a record may name a place in its page, `/items/<id>#sick-leave`, and only
  `onLocationChange` tells the module: the browser cannot scroll to an element inside the module's shadow root by itself. Scroll to
  that element once the record is drawn, and again when the listener is called with another place while the same record is open.
  Open the page at its top when it has no such place. Give places ASCII names: the assistant's links take letters, digits and
  `. _ ~ : -` (`agents-and-skills.md` of the authoring skill).
- **Open the record there whatever its status.** A done or cancelled record is sent to the same page, so a screen that
  finds the record only in a list of open ones shows nothing for it.
- **A button in the record's email does not open the module; the email's own link to the record does.** With
  `work.message_actions` (`work.md`), a button opens AgentFlow's confirm page. "Open the record" there leads to this page,
  at the same path, with nothing that names the button. A move the confirm page cannot finish, one that requires a reference, file, list or rich text field, is therefore finished here.
- **Never link to `/inbox?record=…` for the app's own records.** AgentFlow sends that link straight back to the
  module, so the person goes round in a circle. Navigate inside the module instead.

## The page a Human step's task opens at

When a package's Human step names `page: { path: "/review/{{ record_id }}" }`, AgentFlow opens the module at that path from My Work, the
inbox landing, a work notification and a record action's "Open task". The id in place of `{{ record_id }}` is the
**Workflow task's record id**, not the subject's, and the first call of `onLocationChange` carries it. Work it with
`host.tasks` (`task-pages.md`).

- **Only a live workflow's step is listed.** A task of a deprecated workflow opens in AgentFlow's own view.
- **An email's button opens it as well,** and the path does not say which button (`task-pages.md`).
- **Never link to `/inbox?record=…` for the app's own tasks.** The landing sends the person straight back to the page. To leave the page for
  the task in AgentFlow, link to the task's record page (`task-pages.md`, "What the page leaves out").

## A link to an AgentFlow page

`navigate` moves only inside the module, and no member of the host opens one of AgentFlow's own pages: `host.apiUrl`
makes addresses under the API (a download, an image), not pages. A link to a page is an ordinary `<a href>`.

- **Inside AgentFlow** the module is drawn on AgentFlow's own origin, so the page's path from the root is the link,
  as written: `/entities/<entity id>/records/<record id>` is any record's own page, of the package's entities or
  another's (the entity id from `getAppObjects(host.api).id('entity:<key>')`, a Human step's subject from the task's
  `state`, `task-pages.md`). `host.basePath` is `/apps/<key>` there.
- **A link to AgentFlow's page of a record whose entity has a `record_page` ends in `?in=agentflow`:**
  `/entities/<entity id>/records/<record id>?in=agentflow`. Without it AgentFlow sends the person to the page the app names, so your own
  record comes straight back. Any other record's link may carry it too; an AgentFlow that does not know it ignores it. Leave it out
  to open another app's record wherever that app says.
- **On the app's own site** (`basePath` is `/`) that path would open a page of the site. The module is not told where
  AgentFlow is, so the site passes AgentFlow's address to the mount and the module puts it before the path; with no
  address, leave the link out (`signing.md`, "The module is not told where AgentFlow is", has the mount option).
- **Never link to `/inbox?record=…`** for a record or a task that opens in the module: AgentFlow sends it straight
  back (above).

## A test host with a working route and an assistant spy

A test needs a host whose `navigate` reaches `onLocationChange`, keeps the history `navigate` and `{ replace: true }`
make, and has a `back()` to walk it, and an `assistant` whose `setContext` and `open` calls it can read. A host
without those cannot show that Back skips a page that forwards: it passes with a forwarder that forgot `replace`. A
host has no `back` member (the browser owns Back), so `back` is the test's own. Use ids of the shape AgentFlow's
records have (UUIDs): the real host ignores anything else, so a test with `'42'` would pass here and fail there.

```tsx
import { act, render, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { AppAssistant } from '@reflexify/agentflow-sdk';
import type { ScreenHost } from '../src/module/mount.js';

function routedHost(start: string, context: ScreenHost['context']) {
  const history = [start]; // the entries Back walks through; the last one is the page on screen
  const listeners = new Set<(path: string) => void>();
  const tell = () => {
    for (const listener of listeners) listener(history[history.length - 1]!);
  };
  const setContext = vi.fn<AppAssistant['setContext']>();
  const open = vi.fn<NonNullable<AppAssistant['open']>>();
  const host: ScreenHost = {
    context,
    onLocaleChange: () => () => {},
    onThemeChange: () => () => {},
    navigate(next, options) {
      if (options?.replace) history[history.length - 1] = next; // takes the place of the current entry
      else history.push(next);
      tell();
    },
    onLocationChange(listener) {
      listeners.add(listener);
      listener(history[history.length - 1]!); // at once, as a real host does
      return () => void listeners.delete(listener);
    },
    assistant: { kinds: ['record', 'records', 'view', 'dashboard', 'text'], setContext, open },
  };
  // The browser's Back: drop the page on screen, and tell the module the one before it.
  const back = () => {
    if (history.length > 1) history.pop();
    tell();
  };
  return { host, setContext, open, back, path: () => history[history.length - 1]! };
}

it('tells the assistant which item is open, and clears it on the list', async () => {
  const ID = '0190f8f4-0000-7000-8000-000000000042';
  const { host, setContext } = routedHost(`/items/${ID}`, CONTEXT);
  render(<ItemsScreen host={host} />);
  await waitFor(() => expect(setContext).toHaveBeenLastCalledWith({ entity: 'item', record: ID }));
  act(() => host.navigate('/'));
  expect(setContext).toHaveBeenLastCalledWith(null);
});

it('leaves a page that only forwards out of Back', async () => {
  const TASK = '0190f8f4-0000-7000-8000-000000000071';
  const { host, back, path } = routedHost('/', CONTEXT);
  render(<ItemsScreen host={host} />);
  act(() => host.navigate(`/tasks/${TASK}`)); // the screen forwards: navigate('/orders/…', { replace: true })
  await waitFor(() => expect(path()).toMatch(/^\/orders\//));
  act(() => back());
  expect(path()).toBe('/'); // not `/tasks/…` again
});
```

`kinds` and `open` are contract 4's. To test a host before it, leave both out: `setAssistantContext` then sends the first
record alone, and a button guarded by `host.assistant?.open` should not render. To test a host with no assistant (the
app's own site), leave `assistant` out of the object. Items and `open` themselves: `assistant.md`.

A test that answers `GET /app/objects` itself must list each object as an installation does, under its installed
`key` (`acme_items__item`) beside its `logical_key` (`entity:item`). A fixture that gives both the same value
cannot tell a module that reads one from a module that reads the other, so it passes code the real host refuses.
