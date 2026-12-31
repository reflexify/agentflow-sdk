# @reflexify/agentflow-sdk

The user guide on your deployment explains how to build, seal and deploy an app: `<AGENTFLOW_URL>/guides/en/xay-dung-ung-dung/tong-quan` (Vietnamese: `<AGENTFLOW_URL>/guides/xay-dung-ung-dung/tong-quan`).

A client for AgentFlow's public API (`/api/v1`), plus a backend-for-frontend for apps installed in AgentFlow.

| import | runs in | what it is |
|---|---|---|
| `@reflexify/agentflow-sdk` | browser or server | A typed client (`openapi-fetch`) with auth adapters, problem errors, automatic idempotency keys and retries. |
| `@reflexify/agentflow-sdk/server` | server only | A Web `Request → Response` handler. It covers sign-in (authorization code with PKCE and an RFC 8707 `resource`), sealed server-side sessions, a proxy that forwards only published operations, token refresh, sign-out and back-channel logout. |

**Access and refresh tokens never reach the browser.** They stay on your server, sealed with AES-256-GCM under `sessionKey` before any `SessionStore` sees them. The ID token is kept the same way, except that sign-out sends it once as `id_token_hint`, in the redirect to the provider's end-session endpoint. The browser holds only an `HttpOnly` cookie with a random session id. It learns who is signed in from `GET /agentflow/session`, and it calls AgentFlow only through `/agentflow/api/*`, where the server adds `Authorization`.

ESM only. The package is `"private": true` for now.

`./server` uses Web APIs only: `fetch`, `Request` and `Response`, Web Crypto, and `btoa`/`atob`. It has no `Buffer` and no `node:` imports (a test enforces this). It runs on these runtimes:

- **Node.js 22+**: tested in CI.
- **Bun, Deno, Cloudflare Workers and other edge runtimes**: supported via Web APIs, but not tested against a real workerd or edge runtime. Bundlers for Workers and edge runtimes resolve the `workerd`, `worker` and `edge-light` export conditions to the server entry, ahead of `browser`.

## Server setup

```ts
// agentflow.ts: import this from server code only
import { createAgentFlowServer, MemorySessionStore } from '@reflexify/agentflow-sdk/server';
import { importPKCS8 } from 'jose';

export const agentflow = createAgentFlowServer({
  issuer: 'https://accounts.reflexify.ai',
  clientId: 'case-desk',
  privateKey: await importPKCS8(process.env.AGENTFLOW_PRIVATE_KEY!, 'RS256'),
  redirectUri: 'https://cases.example.com/agentflow/auth/callback',
  apiBaseUrl: 'https://agentflow.example.com/api/v1',
  resource: 'https://agentflow.example.com/api/v1/rest',
  sessions: new MemorySessionStore(), // development only; see "Session stores"
  sessionKey: process.env.AGENTFLOW_SESSION_KEY!,
});
```

Generate a session key with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.

`createAgentFlowServer` does no I/O. It runs OIDC discovery on first use and retries after a failed attempt.

### Options

| option | type | default | |
|---|---|---|---|
| `issuer` | `string` | required | The identity provider's issuer URL. |
| `clientId` | `string` | required | The installed app's OAuth client id. Tokens carry `azp = clientId`. |
| `privateKey` | `CryptoKey` | required | Signs the `private_key_jwt` client assertion. The identity provider holds its public half. |
| `privateKeyId` | `string` | none | The `kid` for the client assertion. |
| `redirectUri` | `string` | required | An absolute URL that must be `{origin}{basePath}/auth/callback` and registered with the identity provider. The code is redeemed against this value, not against the request URL, so sign-in still works behind a TLS-terminating proxy. |
| `postLogoutRedirectUri` | `string` | none | Sent as `post_logout_redirect_uri` on sign-out. |
| `apiBaseUrl` | `string` | required | AgentFlow's public API base, such as `https://agentflow.example.com/api/v1`. A trailing `/` is trimmed. |
| `resource` | `string` | required | AgentFlow's REST resource indicator (its `API_RESOURCE_URI`, by default `{public base}/api/v1/rest`). It is sent at authorize, at code exchange and on every refresh, and tokens carry `aud = resource`. |
| `orgHint` | `string` | none | Sent as `org_hint` on every authorize request. |
| `sessions` | `SessionStore` | required | Where sealed sessions are kept. See [Session stores](#session-stores). |
| `sessionKey` | `string` | required | 32 bytes, base64url. It seals session records and the login cookie. Changing it signs everyone out. `createAgentFlowServer` throws a configuration error when it does not decode to exactly 32 bytes. |
| `basePath` | `string` | `'/agentflow'` | Where the routes live. A trailing `/` is trimmed and a missing leading `/` is added. |
| `secureCookies` | `boolean` | `true` | `true` gives `__Host-` cookie names and `Secure`. Set `false` only for plain-`http` development. |
| `afterSignIn` | `string` | `'/'` | A path on this origin. It is the `returnTo` when none (or an unsafe one) is given, the target of `?agentflow_error=` redirects, and the landing page after sign-out when the provider has no end-session endpoint. |
| `sessionTtlSeconds` | `number` | `43200` (12 h) | An absolute session lifetime. Refreshing tokens does not extend it. |
| `allowInsecureRequests` | `boolean` | `false` | Lets openid-client call an `http://` identity provider. **Tests and local development only.** |
| `fetch` | `typeof fetch` | `globalThis.fetch` | Used for the `/caller` check at sign-in, for the proxy and for `clientFor`. It is not used for OIDC calls. |
| `onError` | `(error, { route, summary }) => void \| Promise<void>` | none | Receives the errors a route handles instead of throwing, so you can log them: a failed code exchange or post-grant sign-in step, a failed revocation, a refused logout token, a failed refresh. `route` is `auth/callback`, `auth/logout`, `auth/backchannel-logout` or `api`. **Log `summary`, not `error`**: see [Logging errors safely](#logging-errors-safely). It is never awaited, and anything it throws or rejects with is dropped. |

### Routes

Every route is under `basePath`.

| route | answers |
|---|---|
| `GET auth/login?returnTo=/path` | A `302` to the provider's authorize endpoint (PKCE S256, `scope=openid offline_access`, `resource`, `org_hint`). It sets the sealed login cookie, which lasts 10 minutes. `returnTo` must be a relative path starting with `/`, not `//`, without a backslash, and printable ASCII only (percent-encode anything else); otherwise `afterSignIn` is used. It is redirected to exactly as given. |
| `GET auth/callback` | Redeems the code, then checks `GET {apiBaseUrl}/caller`. Only a `200` creates a session. The answer is a `302` to `returnTo` with the session cookie set. On failure it is either `400 SIGN_IN_EXPIRED` or a `302` to `afterSignIn?agentflow_error=…` (see [Sign-in errors](#sign-in-errors)). The login cookie is always cleared. |
| `POST auth/logout` | Same-origin only. It revokes the refresh token (best effort), deletes the session and clears the cookie. The answer is a `303` to the provider's end-session endpoint with `id_token_hint`, or to `afterSignIn` when the provider has none. |
| `POST auth/backchannel-logout` | OIDC Back-Channel Logout 1.0. Register `{origin}{basePath}/auth/backchannel-logout` with the provider. It verifies the form-encoded `logout_token` (issuer, `aud = clientId`, the provider's signing algorithms, `iat` and `jti`, at most 5 minutes old, the logout event, no `nonce`, a `sid`) and deletes every session with that `sid`. The answer is `200`, or `400` for anything else, including a body over 16 KiB. |
| `GET session` | `200` with `{"signedIn": true, "caller": Caller}` or `{"signedIn": false}`, sent `no-store`. `caller` is what `GET /caller` answered at sign-in: `{kind, id, display_name, org_id, email, org_name, permissions, app: {key, name} \| null}`. A cookie that names no live session is cleared. |
| `* api/<path>` | The proxy. `{basePath}/api/work?limit=20` is forwarded to `{apiBaseUrl}/work?limit=20` with `Authorization: Bearer`. The token is refreshed first when under 60 s of its life remain. |

The proxy runs its checks in this order:

1. It refuses unsafe paths (`BAD_PATH`).
2. It forwards only a `(method, path)` pair from the published OpenAPI document (`NOT_PUBLISHED`).
3. For methods other than `GET`, `HEAD` and `OPTIONS`, it requires `Sec-Fetch-Site: same-origin` or an `Origin` equal to the request's origin (`CROSS_SITE_REQUEST`).
4. It needs a live session (`NOT_SIGNED_IN`) and a token it can refresh (`IDP_UNAVAILABLE`).

It forwards only the `content-type`, `accept`, `idempotency-key` and `if-none-match` request headers, and never cookies. Request bodies are streamed through. The upstream status and body come back as they are, without `set-cookie` or hop-by-hop headers, and with `cache-control: private` added when the API set none. Redirects are relayed, never followed. An upstream `401` of type `SESSION_REVOKED` or `TOKEN_EXPIRED` also ends the session.

For any other path or method under `basePath`, `handle` resolves to `undefined`. It rejects on infrastructure failures: discovery failing during sign-in, the session store throwing, or the API being unreachable from the proxy. Let your framework turn that into a `500`.

### Cookies

| cookie | `secureCookies: false` | holds |
|---|---|---|
| `__Host-agentflow_session` | `agentflow_session` | A random session id only. `HttpOnly; SameSite=Lax; Path=/`, `Max-Age = sessionTtlSeconds`. |
| `__Host-agentflow_login` | `agentflow_login` | Sealed PKCE verifier, state, nonce and `returnTo`. It lasts 10 minutes and is cleared at the callback. |

## Mounting

`handle(request)` takes a standard `Request` and resolves to a `Response`, or to `undefined` when the request is not the SDK's. Mount it ahead of your own routes. [`test/mount.test.ts`](test/mount.test.ts) runs the Hono form and the Node listener form below.

**Hono**

```ts
app.use('*', async (c, next) => {
  const res = await agentflow.handle(c.req.raw);
  if (res) return res;
  await next();
});
```

**Next.js route handler**, at `app/agentflow/[...path]/route.ts`. It works on the default Node.js runtime. The Edge runtime resolves the `edge-light` condition to the same entry, and is supported via Web APIs but untested.

```ts
import { agentflow } from '@/lib/agentflow';

async function handler(request: Request): Promise<Response> {
  return (await agentflow.handle(request)) ?? new Response('Not Found', { status: 404 });
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
```

**SvelteKit**, in `src/hooks.server.ts`, with the setup module in `$lib/server/`, which SvelteKit keeps out of client bundles:

```ts
import type { Handle } from '@sveltejs/kit';
import { agentflow } from '$lib/server/agentflow';

export const handle: Handle = async ({ event, resolve }) =>
  (await agentflow.handle(event.request)) ?? resolve(event);
```

SvelteKit's CSRF check can refuse back-channel logout before `handle` runs. The check looks at cross-site form submissions, and the provider's back-channel logout is a server-to-server form `POST` with no `Origin` header. If the check refuses it, sessions outlive a sign-out at the provider.

- **Exempt `{basePath}/auth/backchannel-logout` from the check.** Use your SvelteKit version's CSRF or trusted-origins configuration, and read how that version treats a request with no `Origin`.
- **If the only option is to turn the check off, put an equivalent check back in `handle` for your own form actions.** The SDK's other unsafe routes, `auth/logout` and the proxy, check the origin themselves.
- **Verify back-channel logout in your deployment.** Sign in, end the session at the provider, and confirm that `GET {basePath}/session` answers `{"signedIn": false}`.

**Express or Fastify**, through a fetch bridge (`@hono/node-server`). Mount it **before any body parser**: the proxy streams the raw request body, and a parser that has already read it leaves nothing to forward.

```ts
import { getRequestListener } from '@hono/node-server';

const toAgentflow = getRequestListener(
  async (request) => (await agentflow.handle(request)) ?? new Response('Not Found', { status: 404 }),
);
const isAgentflow = (url = '') => /^\/agentflow(?:[/?]|$)/.test(url);

// Express: the first middleware
app.use((req, res, next) => {
  if (isAgentflow(req.url)) void toAgentflow(req, res);
  else next();
});

// Fastify: onRequest runs before Fastify parses the body
fastify.addHook('onRequest', async (request, reply) => {
  if (!isAgentflow(request.url)) return;
  reply.hijack();
  await toAgentflow(request.raw, reply.raw);
});
```

## In the browser

Use the core client with `proxyAdapter()`. It adds no credentials of its own, and the session cookie does the rest. `baseUrl` must be absolute.

```ts
import { AgentFlowError, createAgentFlowClient, ok, paginate, proxyAdapter } from '@reflexify/agentflow-sdk';

const api = createAgentFlowClient({ baseUrl: `${location.origin}/agentflow/api`, auth: proxyAdapter() });

const session = await (await fetch('/agentflow/session')).json();
if (!session.signedIn) location.assign(`/agentflow/auth/login?returnTo=${encodeURIComponent(location.pathname)}`);

try {
  const mine = await ok(api.GET('/work', { params: { query: { view: 'mine' } } }));
} catch (err) {
  if (err instanceof AgentFlowError && err.code === 'NOT_SIGNED_IN') location.assign('/agentflow/auth/login');
}

for await (const task of paginate((cursor) => ok(api.GET('/work', { params: { query: { cursor } } })))) {
  // every work line, page by page
}
```

`paginate` stops without an error when the server returns a cursor it already returned, because following it would repeat the same pages for ever. The list then ends early with no signal.

`cursorList(fetchPage)` holds one cursor-paged list's current page for a Previous and Next pager, where `paginate` walks the whole list. `fetchPage(cursor, signal)` returns `{ items, next_cursor }` for a cursor (`null` for the first page); `state` holds `{ items, hasPrev, hasNext, busy, error }`, and `subscribe(listener)` hears each new state and returns the call that stops it. It keeps the stack of cursors the shown pages were fetched with, so `prev()` fetches the page before, which a cursor list cannot do by itself. `next()`, `prev()` and `reload()` each return a promise; a new call aborts the one before it through its `signal`, and an answer that arrives for an aborted call is dropped, so a quick double press shows the page asked for last. `reset()` fetches the first page and forgets the stack, for a new filter or page size. A cursor already in the stack ends the list, as `paginate`'s guard does. In a module, `af-pager` from the UI kit draws the buttons over this state; the kit README's "Pagination" binds the two.

```ts
import { cursorList, ok } from '@reflexify/agentflow-sdk';

const work = cursorList((cursor, signal) => ok(api.GET('/work', { params: { query: { cursor: cursor ?? undefined, limit: 25 } }, signal })));
const stop = work.subscribe((state) => render(state.items, state.hasPrev, state.hasNext, state.busy));
await work.next(); // the first page
```

Sign out with a form. The answer is a redirect to the identity provider, which `fetch` cannot follow.

```html
<form method="post" action="/agentflow/auth/logout"><button>Sign out</button></form>
```

- `ok(result)` returns `data`. It throws `AgentFlowError` with `status`, `code` (the problem `type`), `detail`, `requestId` and `fieldErrors`.
- Operations that accept an `Idempotency-Key` get one automatically.
- The client retries `429`, `503` and `409 IDEMPOTENCY_KEY_IN_PROGRESS`, but only for safe methods and keyed writes. It honours `Retry-After` in seconds up to 30 s, waits 1 s when the header is absent or is not a number of seconds, and retries up to `maxRetries` times (default 3).

## On the server

`clientFor(request)` returns a typed client that calls `apiBaseUrl` directly as the request's session, or `undefined` when there is no live session. It is built on `bearerAdapter`, so each call reads the session's current token and refreshes it first when needed. A call can reject with `NotSignedIn` (the session ended, or the provider refused the refresh) or `IdpUnavailable` (the refresh failed any other way, and the session is kept).

```ts
import { IdpUnavailable, NotSignedIn } from '@reflexify/agentflow-sdk/server';
import { ok } from '@reflexify/agentflow-sdk';

app.get('/cases', async (c) => {
  const api = await agentflow.clientFor(c.req.raw);
  if (!api) return c.redirect('/agentflow/auth/login?returnTo=/cases');
  try {
    return c.json((await ok(api.GET('/work'))).items);
  } catch (err) {
    if (err instanceof NotSignedIn) return c.redirect('/agentflow/auth/login?returnTo=/cases');
    if (err instanceof IdpUnavailable) return c.text('Try again shortly', 503);
    throw err;
  }
});
```

For a token you obtain yourself, use `createAgentFlowClient({ baseUrl, auth: bearerAdapter(async () => token) })`.

## App modules

An app's UI can also run inside AgentFlow, at `/apps/<key>`, from the same code as its own site. It does so when the app is installed from a package and the deployment has app modules turned on. The module is an ES module whose named export `mount` renders into a root it is given and returns how to stop:

```ts
import type { AppHost } from '@reflexify/agentflow-sdk';
import { createRoot } from 'react-dom/client';
import { App } from './App';

export function mount(root: Element, host: AppHost) {
  const app = createRoot(root);
  app.render(<App host={host} />);
  return () => app.unmount();
}
```

- **The root is inside a shadow root** (`root.getRootNode()`). Put one `<style>` there, the UI kit's `KIT_CSS` first and then your own CSS, and remove it when the module unmounts. Render your own dialogs and popovers into `host.portalRoot`, which sits in the same shadow root; the kit's overlays need no portal.
- **Use the host for the rest.** `host.api` is the typed client as the signed-in person, and `host.context` holds the person, org, locale and theme.
- **Turn the keys you ship with into this organization's ids with `host.api.GET('/app/objects')`.** It answers for your own app in every host: each object by its logical key (`entity:ticket`) with its `id` and installed `key`, the installation's non-secret `parameters`, and its `revision`. Ask once per mount, and never hard-code an id.
- **A path is everything after `host.basePath` in the address bar**: pathname, query and fragment (`/t/42?tab=notes#n3`). `host.navigate(path)` goes there (`host.navigate(path, { replace: true })` takes the place of the current history entry, for a page that only redirects), and `host.onLocationChange` tells the current path at once, then each change, back, forward and a link to a fragment included. `modulePath(href, basePath)` and `hostPath(basePath, path)` map between the address bar and a path.
- **Follow the locale and the theme live.** `host.context.locale` and `host.context.theme` change in place, and `host.onLocaleChange` and `host.onThemeChange` say when, though not as they subscribe. Re-render on a change rather than remounting, so what the person was doing survives it.
- **Use `host.apiUrl(path)` for what the browser fetches itself**, such as a download link with `target="_blank"` or an `<img src>`. It returns the absolute URL of a published operation's `path` (`/attachments/a1/download`, query kept), under the API `host.api` calls, which the browser opens with the person's credentials. The typed client cannot make such a URL, and the API's address differs between hosts, so never hard-code it.
- **`host.realtime` belongs to the host.** It is opened the first time it is read, every read hands out the same channel, and the host closes it when the module unmounts. Never call `close()` on it.
- **Work a Human step's task in your own page with `host.tasks`** (contract 5; AgentFlow's host only, so write `host.tasks?.open(…)`: the standalone host leaves it out). The package's Human step names the page (`page: { path: '/review/{{ record_id }}', mode: 'redirect' }`), and AgentFlow's task links open it. `host.tasks.open({ record, entity? })` returns an `AppTaskHandle` for the Workflow task's record; `entity` is optional, and a task of another app's workflow reads `not_found`. Draw from `handle.state` (an `AppTaskState`): `status` (`loading`, `ready`, `not_found`, `finished` or `error`; `error` is a handle that has not managed to read the task yet, with `problem` saying why, and it keeps trying when the window regains focus and on AgentFlow's task-list nudge, while a read that fails after the task was read keeps the last good state), `record` (`{ entity, id }`), `step` (the form, prefill, draft, review documents and the rest of `get_record_step`), `work` (who holds the task, `canClaim`, `canRelease`, `dueAt` and `clocks`), `values`, `actions`, `allHidden` (a rule withheld every action from this person), `canSaveDraft`, `busy` (a call of the handle's own is in flight), `taken`, `lastEvent` and `problem` (an `AppTaskProblem`, set exactly when `status` is `error`). `handle.subscribe(listener)` runs the listener with each new state and returns the function that stops it; it does not call back at once, so read `state` first. The handle reads the task again after each of its own calls, when the window regains focus and on AgentFlow's task-list nudge (a claim or a finish elsewhere, a run advancing, the stream reconnecting, so expect one read soon after mount); a read that finds the step no longer open or the holder different sets `lastEvent.kind` to `changed`. Each `AppTaskAction` carries `enabled` and a `reason` that is `null` exactly when it is enabled, otherwise one of `finished`, `signed_waiting`, `held_by_other`, `claim_first`, `content_not_shown`, `busy`, `values_invalid` (with `fields`) or `selection_out_of_bounds`, in that order of precedence, and the same verdicts the task panel in AgentFlow draws from. Translate the reasons yourself. Act through the handle: `setValues(changes)`, `saveDraft()` (the holder only), `submit(actionId)`, `claim()`, `release()` and `sign()` (it saves the draft, then opens AgentFlow's signing dialog), plus `previewDocument(viewId)`, `embeddedRecords()`, `diagram()`, `fieldOrigins()` and `comments.list/add`. A failed call rejects with an `AppTaskError` whose `problem` is an `AppTaskProblem`: `status: 0` means the host refused before sending (`type` is the reason, for example `unknown_action`, `sign_action`, `not_ready` while the task is not read yet, `not_found` or `NETWORK_ERROR`), and otherwise `status` and `type` are the server's, for example `409 WORK_NOT_ACTIVE`, after which the handle has already read the task again. Never call a task's `…/step/submit` yourself: the handle sends what the task panel sends, so a field you did not draw is not blanked. Call `close()` when you are done, or let `<agentflow-task>` from `@reflexify/agentflow-elements` open and close the handle for you. A packaged Human step has no form of its own, so what `setValues` holds is not checked by the server and the workflow reads it at `nodes.<step>.output.<key>`. Everything else goes through `host.api`, and a page lists its own tasks with `list_work`'s repeatable `workflow_id`.
- **Preview files in AgentFlow's own viewer with `host.files`** (contract 6; AgentFlow's host only, so write `host.files?.preview(…)`: the standalone host leaves it out, and a module links `host.apiUrl('/attachments/<id>/download')` there). `host.files.preview(files, { start })` takes a file id, an `{ file, filename? }` or a list of either (at most 200) and the index to open on, steps through the list, and resolves when the preview closes: the person closes it, the module navigates or unmounts, or a later call replaces it; on a closed host it resolves at once. An empty or longer list, or an entry that is not a file id, rejects with a `TypeError` whose message starts `files.preview:`; a `start` that is not an index into the list warns and opens the first file. Each file is read as the person, as the download link would.
- **Follow a run as it happens with `host.realtime.followRun(runId)`** (contract 7, in both hosts; the package names `minPlatformVersion` `2028.01`, which `follow` on the event stream needs). It returns the follow a channel from `createRealtimeChannel` returns, an async iterable of `RunFollowItem` to give `<af-run-stream>` as `source`; close it when the screen leaves the run, and the host ends every follow when the module unmounts. Inside AgentFlow it shares the tab's one stream and is judged as the person. Standalone it goes through the SDK server's proxy with the person's bearer from the app's registration, so under the registration's ceiling it carries the steps and `run.done` and never an Agent step's words, and `GET /instances/{instance_id}` refuses a run that holds content.
- **Make no global side effects.** Listen for keys on your own root, not on `document` or `window`, so keys typed in the host's own UI never reach the module.
- **Style through the tokens, with AgentFlow's own values as fallbacks** (`AF_DEFAULT_PALETTE`): `color: var(--af-fg, oklch(0.21 0.035 255))`. The tokens are `AF_TOKENS`; twelve of them are the chart palette (`--af-chart-1` to `--af-chart-8`, `--af-chart-other`, `--af-chart-hatch`, `--af-chart-grid` and `--af-chart-axis`), which colours a series by its identity and is the same under every brand, and eight are the surfaces AgentFlow's own controls use (`--af-secondary` and `--af-secondary-fg`, `--af-accent` and `--af-accent-fg`, `--af-muted`, `--af-input`, `--af-popover` and `--af-popover-fg`), which the UI kit reads. A palette of your own may leave the chart and surface tokens out, and the kit's fallbacks hold. Declare your own custom properties on your root element, never on `:host`. Set `data-theme` on that root from `host.context.theme.mode`, and on each kit element, and follow `host.onThemeChange`. Inside AgentFlow the tokens follow the person's light or dark mode and brand, switching live.
- **No React, or no framework at all, is needed.** Nothing but plain data and functions crosses the boundary, so the module brings its own framework and version.
- `defineModuleElement(tag, module)` wraps a module as a custom element, and `moduleFromElement(tag)` makes a module from one. The element hands the module a host that forwards each member to yours, with its own `portalRoot`, so a host written as a class, private fields and all, works as one.

The rules a module follows, with their reasons, and a review checklist are in the UI kit's design guide, [DESIGN.md](../agentflow-elements/DESIGN.md).

On the app's own site, the page mounts the same module with the standalone host. The host reads `/caller` through the SDK server's proxy, so sign the person in first:

```ts
import { createModuleContainer, createStandaloneHost } from '@reflexify/agentflow-sdk';
import { mount } from './module';

const element = document.getElementById('app')!;
const { root, portalRoot } = createModuleContainer(element);
const host = await createStandaloneHost({ container: element, portalRoot, brand: 'support-desk' });
mount(root, host);
```

It follows the browser's colour scheme and language (`languagechange`), injecting AgentFlow's palette unless it is given `palette`. It navigates with the history API under `basePath` and tells back, forward and fragment changes, and it opens the real-time channel through the proxy the first time `host.realtime` is read. `host.close()` stops all of that and closes the channel.

### Checking a host

`HOST_CONTRACT_CASES` is the contract as a list of cases, with no test framework in them. Each case builds a host through your `HostHarnessFactory`. A `HostHarness` is the host, plus controls that go back and forward, follow a link to a fragment and set the theme and the locale, plus the `appObjects` its API answers to `GET /app/objects`, `setAppObjects(next)` that changes that answer, and the `apiBase` its `api` calls. Its API sends the answer's revision in `AgentFlow-App-Revision` on every `GET /app/objects`. `setAppObjects` is new and required, so a harness written for an earlier SDK no longer typechecks until it has one. Its API also answers `GET /events/stream` with a stream that stays open until the request is aborted, and `openStreams()` says how many it holds open, which is how the cases see a host close its channel. `follows()` gives the `follow` values of the stream it opened last while it holds it open, which is how the `followRun` case sees a follow ride the channel's one stream; it is new and required too. A case that fails rejects with an `Error` naming what it expected and what it saw. The SDK runs the cases against its standalone host, and AgentFlow runs them against its own. With Vitest:

```ts
import { HOST_CONTRACT_CASES } from '@reflexify/agentflow-sdk';

for (const contractCase of HOST_CONTRACT_CASES) {
  it(contractCase.name, () => contractCase.run(makeHarness));
}
```

## App objects by key

`getAppObjects(host.api)` returns the one cache of the installed app's objects (`GET /app/objects`) for that client. Keys are the package's logical keys, such as `'entity:ticket'`. `load()` gives the cached answer or one shared fetch, `refresh()` fetches now, and `find`, `id` and `satisfies` read the last answer (they throw before the first `load()`). When two objects share a key, the app's own wins over a bound one, then an exported one, unless you pass `{ source }`. An object that is switched off has no id and satisfies nothing.

`getAppObjects<LogicalKey>(host.api)`, with `LogicalKey` from the file `agentflow-app types` writes, makes `find`, `id` and `satisfies` take only the package's own keys, so a typo fails the compile. With `{ source: 'bound' }` or `{ source: 'exported' }` the key is another package's and stays a `string`. Without the type argument they take any string. It works where the caller is the installed app, that is module code, and in a sandbox test through an `as(handle)` client, which answers `GET /app/objects` as the installed app is answered; for the ids alone a test can read them with `idsByKey<LogicalKey>()` (below).

The cache refetches on `refresh()`, and, while something is subscribed, when any response carries a greater `AgentFlow-App-Revision` (clients from `createAgentFlowClient`) and when the tab comes back into view more than `recheckAfterMs` (default 30 s, 0 turns it off) after the last fetch. Options apply to the first call per client.

```ts
import { getAppObjects } from '@reflexify/agentflow-sdk';

const app = getAppObjects(host.api);
await app.load();
const off = app.subscribe(() => render());
if (app.satisfies('workflow:escalate', '1.2.0')) showEscalate(app.id('workflow:escalate')!);

// In the function `mount` returns:
return () => {
  off();
  // ...the rest of the unmount
};
```

Call the function `subscribe` returns from the function `mount` returns. `host.close()` drops the host's own listeners but not this subscription, and each host builds a fresh `host.api`, so a module that does not unsubscribe leaves a `visibilitychange` listener, its client and its cache behind at every remount, still fetching `/app/objects`.

`satisfies` means "at least this version"; it does not compare majors, so to guard an exported object across a dependency's major version, read `find(key).contract_version` yourself. A dashboard, an entity metric, a trigger or a client has no contract, so `satisfies` is always false for one; agents and skills are never listed.

`compareVersions(a, b)` is SemVer 2.0 precedence. `satisfies` compares the object's own contract version, which is a different thing from `AppHost.contractVersion`, the contract between the app and its host.

## Tiles by name

`computeTiles(host.api, tiles)` computes figures a module defines for itself (`POST /analytics/tiles/compute`), as the signed-in person. `tiles` is an object of tiles keyed by the module's own names, in the format of a dashboard file's tiles. The helper makes any tile or measure `id` you leave out, resolves an entity given by key (`query.entity: 'ticket'`, or `entity: 'ticket'` on a list tile) with `getAppObjects`, and returns each result under its tile's name, with `measures` keyed by each measure's `key`, or by its `id` when it has none. It never changes the tiles you give it, so one definition serves every period. A tile that did not compute (`outcome` is `unavailable` or `failed`) has an empty `measures`, so read a figure with `?.`.

```ts
import { computeTiles } from '@reflexify/agentflow-sdk';

const r = await computeTiles(host.api, {
  open: { kind: 'number', query: { entity: 'ticket', measures: [{ key: 'n', fn: 'count', primary: true }] } },
});
if (r.open.outcome === 'ok') show(r.open.measures.n?.value ?? null); // null: the figure is undefined, so draw a dash
```

A list tile that answered also comes back with its first page: `rows`, the first `LIST_TILE_ROWS` (25) records, read through `POST /entities/{entity_id}/records/query` in the person's own scope, `columns`, the columns of its view the person may read, in the view's order, and `next_cursor`, the cursor after those rows (`null` when they are the last page, and absent on a tile that was not read). `<af-tile>` takes `rows` and `columns` as they are, and `next_cursor` is for your own request for the next page. If that read is refused (the view sorts or filters by a field the person may not read, say), that tile alone is `failed`, with the server's code in `problem.type` and its status in `problem.status`. `listTileQuery(r.open.list)` is the query behind the rows: the view, its sort, and the view's filter before the page's. `computeTiles` reads only the first page, so a screen that pages asks for the next with that query, its own `limit` and `cursor: r.open.next_cursor`, and hands the kit the page with `<af-tile>`'s `paging` property; a press of Previous or Next arrives as the `af-page` event, and the kit's README says how `paging` and `af-page` work while the `agentflow-ui-module` skill's `records-api.md` has an example. On an AgentFlow older than the list's columns, the tile comes back `failed`, with `problem.type` `LIST_ROWS_UNSUPPORTED` (status 501), rather than wait for rows.

A tile that cannot be sent throws a `ComputeTilesError` with a `code` (`ENTITY_NOT_FOUND`, `ENTITY_TWICE`, `ENTITY_ID_INVALID`, `MEASURE_UNNAMED` or `PLACEHOLDER_UNRESOLVED`) and the `tile` at fault; the server's 422 comes back as an `AgentFlowError` that names the tile. The operation needs platform `2026.12`. The `agentflow-ui-module` skill's `records-api.md` has the rules (a measure's `key`, a list tile's `view`, the period switch, charts and what each `outcome` means).

## Grouped totals

`totalRecords(client, entity, request)` totals an entity's records by one to three keys in one read (`POST /entities/{entity_id}/records/totals`), as the signed-in person. `entity` is the entity's key, resolved with `getAppObjects`, or its id. `request` is the API's `TotalsRequest`: `group_by` (a date key with a `bucket`), one to eight `measures` each answered under its `key`, and optionally a `filter`, a `scope` (the children of a parent record through an inverse), `having`, a `sort` and a `limit`. It returns a `TotalsResult`: the `groups` in sort order, `more` when `limit` left groups out, and `unavailable` when the filter's words match too many records to total.

```ts
import { totalRecords } from '@reflexify/agentflow-sdk';

const r = await totalRecords(host.api, 'ticket', {
  group_by: [{ field: 'status' }],
  measures: [{ key: 'n', fn: 'count' }],
});
for (const g of r.groups) show(g.keys[0]?.value, g.measures.n);
```

An AgentFlow older than the operation throws `PlatformTooOldError` (an `AgentFlowError` whose `operation` is `total_records`), so a module can fall back. An entity key that names no entity of the app, or one that is off, throws `TotalRecordsError` with `code` `ENTITY_NOT_FOUND` before the totals are requested. Every other refusal is an `AgentFlowError` with the server's code.

## A record's links

`recordRelationships(client, entity, recordId, options?)` lists one record's links to other records, across relationships, newest first (`GET /entities/{entity_id}/records/{record_id}/relationships`), as the signed-in person. `entity` is the entity's key, resolved with `getAppObjects`, or its id. `relationships` takes the app's own relationships, each by the package's name or its installed key, and each link of one carries the package's name in `relationship`. Left out, the list holds every relationship of the record the caller may read. Inside AgentFlow that includes the organization's own and other packages', under their installed keys, so name the ones your screen shows. The other options are `direction` (`outgoing` or `incoming`), `ended` (`exclude` unless you set `include` or `only`), `limit` and `cursor` (a page's `next_cursor`; `null` reads the first page).

A link whose other record the person may not read is left out. Where only its name is missing or hidden, `label` is the entity's name.

```ts
import { recordRelationships } from '@reflexify/agentflow-sdk';

const page = await recordRelationships(host.api, 'document', documentId, { relationships: 'document_relation' });
for (const link of page.items) show(link.direction, link.other.label, link.attributes.status);
```

A name that is no entity or relationship of the app, or one that is off, throws `RecordRelationshipsError` with `code` `ENTITY_NOT_FOUND` or `RELATIONSHIP_NOT_FOUND` before the links are requested. An AgentFlow older than the operation throws `PlatformTooOldError`, whose `operation` is `list_record_relationships`. Every other refusal is an `AgentFlowError` with the server's code. For a client that is no installed app, or an app registered without a package, give the entity's id and the relationships' installed keys; the answer then keeps installed keys. An app registered without a package can do so only until an administrator sets its ceiling: under one it reads no links.

## Directory sources

`directory` lists the organization's people, groups and units for the kit's pickers. Each call returns a `PickerSource`: one function that takes what was typed, the cursor where the last page ended and a `signal`, and answers one page, `{ items, next }`, with `next` the cursor for the page after it, or `null` at the end. Make a source once and keep it for as long as the picker is on screen, as a constant or in `mount`: a picker that is handed a new function starts its list again. The `signal` goes to the request, so a page the picker no longer wants is cancelled.

```ts
import { directory } from '@reflexify/agentflow-sdk';

const groups = directory.groups(host.api);
combobox.source = groups; // <af-combobox>
```

- `directory.people(client, options?)` lists people (`GET /users`) as `Person`: `{ id, name, email }`. `options` narrows the list with `group_id`, `not_group_id`, `unit_id`, `role_id` (each a comma-separated list of ids), `is_active` and `limit`. What is typed is the search, so `q` is not an option. `unit_id` and `role_id` need the `deployment.admin` permission.
- `directory.groups(client, options?)` lists groups (`GET /groups`) as `ComboboxOption`: `{ value: id, label: name, description }`, the description being the member count in English ("1 member", "12 members"). Pass `members: (count) => string` to word it in your language.
- `directory.units(client, options?)` lists units (`GET /units`) as `TreeNode`: `{ id, parentId, label, code, archived }`, where `archived` is left out of a node when the server did not say (an installed app is told it only while its package lists the `org_unit` entity's `archived`), so it is not read as `false`. A node whose `parentId` is not in the set is a root. Archived units are left out unless `include_archived` is `true`.

`limit` is the page size, 1 to 200, and the server's own size when you leave it out.

Every source also has `resolve(ids, signal)`, which a picker uses to name a value it holds but has not listed, such as the person already chosen when a form opens. For people and groups it asks `GET /identities` for those ids (at most 100 at once) and returns the ones that resolve, as the same shapes with only the name: `{ id, name }` and `{ value, label }`. That operation does not name units, so `directory.units(...).resolve` reads the list, archived units included, a page at a time (at the `limit` you gave) until it has found every id or the list ends. An id that does not exist is left out. A request the server refuses rejects with an `AgentFlowError`, and one cancelled by its `signal` with the browser's abort error.

On an installed app's own site the lists are the app's view of the directory, bounded by its package. People and units come back with only the fields the package lists of the `user` and `org_unit` entities, so a person whose name is not listed is named by their email, or by their id when that is not listed either, and a unit whose name is not listed by its code, or its id. `GET /groups` is refused to an installed app (`APP_CEILING_DENIED`), so `directory.groups` rejects there: a group picker on an app's site offers only the groups the installation names. `resolve` names a person, or a group, only while the package lists the `user` entity's, or the `group` entity's, `name`.

## Figures

The rules AgentFlow's dashboards draw a figure by, as plain functions with no DOM and no requests. Import them from `@reflexify/agentflow-sdk`, or from `@reflexify/agentflow-sdk/figures` to leave the API client out of a bundle. A golden table that AgentFlow's own dashboard runs too keeps the two in step.

```ts
import { formatFieldOf, formatMeasureValue } from '@reflexify/agentflow-sdk/figures';

const measure = { key: 'revenue', fn: 'sum', field: 'amount' } as const;
show(formatMeasureValue(measure, r.total.measures.revenue?.value ?? null, formatFieldOf(measure, entity.fields), 'en'));
```

- `formatMeasureValue(measure, value, field?, locale?)` renders a value in its unit: a currency, a percent, a duration's span, a rating, a date extremum. `null` is `—` and zero is a value. `formatNumber`, `formatPercentChange`, `formatShare` and `goalDistance` cover a plain number, a change (`+14.5%`, `−3.3%`), a share at the precision its population supports and the distance to a goal. `measureFormatter(measure, field?, locale?)` is `formatMeasureValue` for one measure as a function, which builds the formatters it needs once: use it to write many values of one measure, such as every label of a chart.
- `unitOf(measure, field?)` and `unitKey(unit)` give the unit a figure is in; two measures share an axis only when they share one. `formatFieldOf(measure, fields)` is the field a measure is formatted by.
- `bucketLabel(bucket, field?, unit?)`, `formatPeriod`, `measureLabel(measure, fields?)`, `primaryMeasure` and `tileTitle(tile, fields?)` give labels. `echoedMeasure(measure, result.metric)` reads a measure that follows a metric as the server computed it, so call it before the others.
- `capNote(population, cap_bound)` says what a capped figure claims: `at_least`, `at_most` or `sample`.
- `coverageNotes(coverage)` and `measureNotes(result)` say why a figure covers less than it seems to, and what a reader needs to know about one measure (an unweighted average, records a duration skipped).
- `measureColor(measure, position)` and `categoryColors(keys, field?)` colour by identity, never by rank: a slot from 1 to 8 (`CHART_SLOTS`), a literal of the series' own, or `other` for a ninth identity, `$other` and `$restricted`. `OPTION_COLOR_VALUES` is each palette name's literal, and `colorOf` reads an authored colour. `segmentOrder(buckets)` orders a stacked chart's segments, `axisGroups(measures, fields?)` groups measures by unit (one group is one axis, more are small multiples), and `measureResult(result, measure)` reads a measure's result by its `key`, then its `id`.

They return codes, not words, wherever wording is needed: `bucketLabel` gives `{ text }` or `{ code: 'empty' | 'restricted' | 'other' | 'yes' | 'no' }`, `capNote` gives a `kind`, and the notes give codes. Your module words each code in its own language.

## Screen reads through TanStack Query

`@reflexify/agentflow-sdk/query` exports `createModuleQueryClient(QueryClient, options?)`, a [TanStack Query](https://tanstack.com/query) client with defaults that are safe for an AgentFlow module. Install `@tanstack/react-query` and pass its `QueryClient` class in. The SDK imports nothing of TanStack's: the client is made from the class the module's `useQuery` comes from, so the two share one copy of query-core (its cache, its focus and online managers) whatever version a lockfile update leaves beside it. The result is that class's instance, typed as it.

| setting | value | why |
|---|---|---|
| `staleTime` | 5 s (`staleTime` option) | TanStack's 0 refetches on every mount and navigation |
| `retry` | `retryRead`: once, for a fetch that got no answer, a 500, 502 or 504, or a 503 `SEARCH_INDEX_NOT_READY` | anything else answers the same when asked again, or is a busy server (429, another 503) that a burst of retries makes worse; record queries are `POST`s, which the SDK's fetch does not retry. A module's own error around an `AgentFlowError` is judged by its `status`, or its `cause` |
| `retryDelay` | `retryDelay`: exponential with full jitter, half a step to a whole step (1 s, 2 s, 4 s, capped at 8 s) | screens that fail together would otherwise retry at the same instant and send the burst again |
| `refetchOnWindowFocus` | `false` | otherwise each tab switch refetches every stale query on screen |
| a deadline on each attempt of a read | 15 s (`readDeadlineMs` option, `false` for none) | TanStack shares a pending read with every caller until it settles; at the deadline the read fails with `QueryTimeoutError` and the next fetch asks again |
| mutations' `retry` | `false` | TanStack's own default, kept explicit: a write is not repeated behind the person's back |

The query function's `signal` aborts at the deadline too, so pass it on (`host.api.POST(path, { body, signal })`) and the request is cancelled, not only forgotten. The deadline rides on the query's `persister` option, so a query that sets its own `persister` has none. An infinite query (`useInfiniteQuery`, `fetchInfiniteQuery`) has none either: query-core runs a persister around all of its pages at once and would abort its reads whenever its screen unmounts; give its page function a deadline of its own (`AbortSignal.any([signal, AbortSignal.timeout(15_000)])`). `fetchQuery` follows `retryRead` too, where TanStack's own default for it is no retry.

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import type { AppHost } from '@reflexify/agentflow-sdk';
import { createModuleQueryClient } from '@reflexify/agentflow-sdk/query';

export function mount(root: Element, host: AppHost): () => void {
  const client = createModuleQueryClient(QueryClient);
  const app = createRoot(root);
  app.render(<QueryClientProvider client={client}><Screens host={host} /></QueryClientProvider>);
  return () => { app.unmount(); client.clear(); };
}
```

Create one client per mount and clear it at unmount: a remount may be another person or another organization. Never change the data a query returns, since every screen that reads the query shares the same objects. `createModuleQueryClient(QueryClient, { retry: false })` turns retries off, in a test say.

## Testing against a sandbox

`agentflow-app deploy --sandbox` makes a sandbox, installs your app in it and writes `.agentflow/sandbox.json`: the sandbox's address, its people and a token for each. `@reflexify/agentflow-sdk/testing` reads that file so a black-box test acts as those people. It runs on Node only, and needs no Playwright dependency.

A vitest test calls the API as one of the people:

```ts
import { ok } from '@reflexify/agentflow-sdk';
import { as, idsByKey, waitForRun } from '@reflexify/agentflow-sdk/testing';
import { expect, it } from 'vitest';

it('starts the triage workflow and settles its run', async () => {
  const admin = as('admin');
  const ids = idsByKey();
  const started = await ok(
    admin.POST('/workflows/{workflow_id}/instances', {
      params: { path: { workflow_id: ids['workflow:triage']! } },
      body: { name: 'triage test' },
    }),
  );
  const run = await waitForRun(admin, started.id);
  expect(run.status).toBe('completed');
});
```

A Playwright test signs the browser in, then opens the app:

```ts
import { readSandbox, signInAs } from '@reflexify/agentflow-sdk/testing';
import { test, expect } from '@playwright/test';

test('an admin sees the case list', async ({ page }) => {
  await signInAs(page, 'admin');
  await page.goto(readSandbox().url);
  await expect(page.getByRole('heading', { name: 'Cases' })).toBeVisible();
});
```

`signInAs` posts the person's token through `page.request`, which shares the page's cookie jar, so the session cookie reaches every page the test opens.

- **`readSandbox(dir?)`** reads `<dir ?? cwd>/.agentflow/sandbox.json`.
- **`as(handle, { dir?, fetch? })`** returns a client acting as that person. It also answers `GET /app/objects` as the installed app is answered, by reading the installation's objects with the sandbox owner's token, so `getAppObjects(client)` works in a test.
- **`signInAs(page, handle, { dir? })`** signs a Playwright page in as that person.
- **`idsByKey<K>({ dir? })`** gives the installed objects by logical key. Pass the package's `LogicalKey` as `K` to type the keys; without it they are any string.
- **`waitForRun(client, runId, { timeout?, interval? })`** polls a run until it completes, fails or is cancelled.
- **`waitForTask(client, stepKey, recordId, { timeout?, interval? })`** polls the person's live work (`GET /work`, every page) until a task at the step `stepKey` on the record `recordId` is there, and returns its line (`WorkTask`). Use it to follow a run a trigger started. The defaults are those of `waitForRun`: 120 s, polling every second.
- **`completeTask(client, task, action, { payload? })`** claims the task when nobody holds it (a task offered to one person is already claimed for them), then submits `{ payload: { ...payload, _action: action } }`, so the action argument wins over a payload `_action`.
- **`grantFieldProfile(profile, holder, { dir? })`** and **`revokeFieldProfile(profile, holder, { dir? })`** add or remove one holder of the field security profile named `profile`, as the sandbox's owner, and save it whole; `holder` is `{ group }`, `{ person }`, `{ principal }` or `{ agent }`, each by its key or handle in `sandbox.json` (an agent by the package's key). Nothing is sent when the holder is already where it is asked to be. `sandbox.json`'s `field_security` makes the profile at deploy.
- **`secureField(field, { dir? })`** and **`unsecureField(field, { dir? })`** secure or unsecure `<entity>.<field>` as the owner. Unsecuring takes the field out of every profile, and securing it again does not put it back.
- **`expectFieldHidden(client, field, recordId, { dir? })`** throws unless the client's person reads the record but not `<entity>.<field>`: the field is secured, the entity's `field_access` says they may not read it, and the record they are answered with leaves it out.

Assert only over what the test created, because a sandbox is shared by every test that runs in it. Assert over structure, such as a status, a field or a count, and never over a model's wording.

The state file holds live tokens: keep it out of git, and do not print it.

## Logging errors safely

**Never log an error the SDK hands you as it is**, neither the object nor its `message`:

- **The cause can hold tokens.** When a check on the provider's token response fails, the error's `cause` carries the whole response (access, refresh and ID tokens). Printing an error prints its cause, and so does a structured logger's error serializer.
- **The message can hold request text.** Anyone can post to `auth/backchannel-logout`, and jose names a token header's unrecognised `crit` entry in its message before any key is checked. Printed raw, that writes an attacker's escape sequences and newlines into your terminal or log.

Log the one line the SDK builds instead. `onError` receives it as `summary`:

```ts
onError: (_error, { route, summary }) => console.error(`[agentflow] ${route}: ${summary}`),
```

For an error that reaches your own code, use `describeError`, which builds the same line. That covers a rejection from a `clientFor` call, or an error that escapes `handle()` into your framework's error handler: `auth/login` and `auth/callback` throw when OIDC discovery fails, for example when the provider cannot be reached.

```ts
import { describeError } from '@reflexify/agentflow-sdk/server';

app.onError((err, c) => {
  console.error(`${new URL(c.req.url).pathname}: ${describeError(err)}`);
  return c.text('Sign-in is unavailable right now', 500);
});
```

The line is the error's name and message, with every control character written as `\xNN`. After them, in brackets, come up to two codes: the provider's OAuth `error` where there is one, and otherwise the error's `code`. One is from the error and one from its direct cause, which is where the SDK keeps the provider's answer to a failed refresh. A code prints only when it fits RFC 6749's error charset and is at most 64 characters. For example:

```
IdpUnavailable: the identity provider could not refresh the session (invalid_target)
TypeError: fetch failed (ECONNREFUSED)
```

It never includes the cause itself, the provider's `error_description` or a response body. The log path is the pathname only, because the callback's query string carries the authorization code.

## Problem types

The SDK answers with these itself, as `application/problem+json` with `{type, title, status}`. That is the same shape as AgentFlow's own problems, which the proxy relays unchanged.

| type | status | route | when |
|---|---|---|---|
| `NOT_SIGNED_IN` | 401 | `api/*` | No session cookie, an unknown or expired session, or the provider refused the refresh token (`invalid_grant`). The cookie is cleared. |
| `NOT_PUBLISHED` | 404 | `api/*` | The method and path are not a published operation. |
| `BAD_PATH` | 400 | `api/*` | The raw path has a `..` segment, `%2e`, `%2f` or `%5c` (any case), a backslash, or `//`. |
| `CROSS_SITE_REQUEST` | 403 | `api/*` (unsafe methods), `auth/logout` | Neither `Sec-Fetch-Site: same-origin` nor an `Origin` equal to the request's origin. |
| `SIGN_IN_EXPIRED` | 400 | `auth/callback` | The login cookie is missing, older than 10 minutes or unreadable, or the code exchange failed (a state mismatch, a replayed code, or an error from the provider). Start again at `auth/login`. |
| `IDP_UNAVAILABLE` | 503 | `api/*` | The provider could not refresh the session: it was unreachable, answered `5xx` or `429`, or returned an OAuth error other than `invalid_grant`. The session is kept, so retry. It carries `Retry-After: 5`. |

### Sign-in errors

When a sign-in fails after the provider has issued tokens, the callback revokes the refresh token (best effort) and redirects to `afterSignIn?agentflow_error=<value>` without creating a session:

- **AgentFlow's refusal type**, when `GET /caller` answers anything but `200`. Examples are `APP_NOT_INSTALLED` (the app is not installed in the person's organization) and `APP_NOT_ASSIGNED` (the person is not in the app's audience). The value is `HTTP_<status>` when the answer has no problem type.
- **`SIGN_IN_FAILED`**, for everything else: a token response with no refresh token, no ID token or no `sid` claim, an unreachable `/caller`, a `200` with an unexpected body, or a failed store write. Each of these goes to `onError`.

## Session stores

```ts
interface SessionRecord { sid: string; sealed: string; expiresAt: number }  // expiresAt: epoch ms
interface SessionStore {
  get(id: string): Promise<SessionRecord | undefined>;
  set(id: string, record: SessionRecord): Promise<void>;
  delete(id: string): Promise<void>;
  deleteBySid(sid: string): Promise<number>;
}
```

A store must guarantee the following:

- **`get` honours expiry.** It returns nothing once `Date.now() >= expiresAt`. The SDK checks this too, but a store should expire records itself (for example with Redis `PXAT expiresAt`) instead of keeping them forever.
- **`set` upserts** and keeps the record's own `expiresAt`. A refresh rewrites the record with the same one.
- **`delete` is idempotent.**
- **`deleteBySid` removes every record with that provider `sid`** and returns how many it removed. Back-channel logout depends on it, so the store needs an index by `sid`.
- **Every replica sees one store.**
- **Errors propagate.** A store error usually rejects `handle`. The callback turns one into `SIGN_IN_FAILED`, and back-channel logout turns one into a `400`.

Tokens arrive already sealed. `sealed` is an opaque AES-256-GCM string, and the store never sees a plaintext token. Session ids are 43 base64url characters, checked before any lookup.

`MemorySessionStore` is for development and single-process deployments only. It is not shared across processes, it loses every session on restart, and it drops an expired record only when that record is read.

## Deployment

- **Run one instance, or use sticky sessions, when you have several replicas.** Token refresh is single-flight per server instance (each `createAgentFlowServer`), not per process, so create one server per process and share it. The provider rotates refresh tokens, so two replicas, or two server instances on one store, refreshing one session at once present the same refresh token twice. The SDK re-reads the store and adopts the winner's tokens when they are already there. If the loser looks before the winner has written, it deletes the session and the user is signed out. This holds until `SessionStore` gains a lock or compare-and-set.
- **Never bundle `./server` for a browser.** Its `browser` export condition resolves to a module that throws `runs on a server only` on import, so a bundle that includes it fails at load. `import type` from it is erased and is fine. The `workerd`, `worker` and `edge-light` conditions come first, so a Workers or edge bundle, which also sets `browser`, still gets the real server entry.
- **Behind a TLS-terminating proxy**, an adapter may build an `http://` request URL. The same-origin check then passes on `Sec-Fetch-Site: same-origin`, which current browsers send, and not on `Origin`.
