# Pages that show quickly

What a module's page waits for, what a read costs, and how to order reads so a page shows its content first. The
figures were measured on one local AgentFlow stack (2027.08 and 2027.09) by one app; compare them with each other,
and measure on the deployment you ship to.

## Budgets

A page shows its content within 2.5 s of a first open, and within 1 s of a click between the module's own pages.
Name what "content" is for each page (its heading, its first row) and hold the budget on that. A skeleton after
150 ms and a spinner after 400 ms say the page is working; they do not make it quick. A page is settled when no
skeleton is left. That time matters, but it is not the first thing a person waits for.

## Measure before you change anything

A page's time is set by the requests it makes and the order it makes them in. Reading the code tells you neither how
long a request takes nor which one holds the others up. Keep a measurement in the project (`pnpm measure:pages`,
say), with its baseline beside it, and rerun it after any change to what a page reads.

- Drive a headless Chrome over the DevTools protocol (`--headless=new --remote-debugging-port=<port>` with a fresh
  `--user-data-dir`), so the measurement needs no new dependency. Sign in as a sandbox person the way `signInAs`
  does: `POST <AGENTFLOW_URL>/api/v1/auth/sandbox-session` with the person's token from `.agentflow/sandbox.json`,
  sent from a page on the web app's origin. Never print the token, the cookie or a query value.
- Per page, record the time to its content (an element inside the module's shadow root), the settled time, and
  every `/api/v1` call with its start and end (`performance.getEntriesByType('resource')`), grouped by kind: entity
  definitions, record reads, record queries, `/work`, `/app/objects`. Tell the module's calls apart from the host's
  (`/me`, `/notifications`, `/work/counts`, `/apps/launcher`, `/assistant`) and from the module's own files.
- Poll in short evaluations rather than one long one that waits for the page: a client's timeout cuts a long
  evaluate.
- Measure a first open (cold) and a return (warm, the module's files in the HTTP cache). Take the median of at
  least three runs, and record the load average with each run. Runs taken on a loaded machine were ten times worse
  and meant nothing, so refuse to measure above a load you set.
- Measure a click between pages apart from a first open: by then the module holds its data.

Keep a change only when its page beats its own "before" runs past their spread. A change that should help and does
not move the number is reverted.

## What a read costs

- **`include_capabilities` is the expensive part of a read.** AgentFlow judges each record's answers in a fixed
  number of statements per page (`records-api.md`, "What the person may do with one record"), but those statements
  read the rules, the work, the people and the stored bodies, and on the measured stack they made a read 8 to 34
  times slower: one record took 120 ms without and about 1.1 s with; a record of another entity 60 ms and 1.8 s;
  a list query 95 ms and 1.95 s. Ten such reads sent together each took 3.4 to 4.7 times as long as one alone. The cost
  grows with the number of entities that refer to the record's entity: each costs a door check and a scope read.
- **Over HTTP/1.1 the browser keeps six connections to the API's origin, and each shown AgentFlow tab holds one
  of them for its event stream** (`/events/stream`). That is a local stack or a
  plain-HTTP site; a TLS site behind the deployment's Caddy speaks HTTP/2, where one connection carries every
  request and a stream holds no slot. Over HTTP/1.1 a burst of slow calls fills the rest, and every read after it
  waits for a free connection, cheap or not. In one measured case ten slow calls held five connections for about
  2 s, and the page's own first read left the browser 1.9 s after the page asked for it.
- **On the measured local stack a page's time was close to the sum of its calls.** Ten identical 80 ms GETs finished
  in a staircase, 664 ms in all. Where that holds, the call count is the budget.

## Practices

1. **Ask for capabilities only on a read whose answer draws or locks a control.** A list the screen only displays (a
   switcher, a tree's labels, a queue, a count) reads without them. The record the page is about reads its own. A
   control on a list row (a row menu, a drag handle) takes its capabilities from the page read again with
   `include_capabilities` after the content is in (the flag is outside the cursor, so the same page comes back
   with its answers), never one record at a time. Until then the control is absent or pending, never shown as
   allowed.
2. **Render the page from its own reads.** Never hold a page's first paint on shell-wide data, such as every
   collection of a library or the person's whole work queue. What needs it (a full breadcrumb, mention titles,
   controls the shell decides) fills in when it lands.
3. **Order reads by what the person waits for.** Start the page's own reads first, and the shell's reads with
   capabilities after the page's content is in, so they do not hold the connections the page needs.
4. **Make fewer, wider calls.** One `GET /work` per `view`, keeping the app's lines by `entity_id`, is two calls
   where one per work entity and view is ten. Through an installed app, `/work` lists only entities the ceiling lets
   the app read and list, with a row's status, priority and clock fields readable. Bound how far you page, and say
   when the list was cut.
5. **Put no request behind another for a lookup.** Whether the deployment accepts `include_capabilities` is read
   from the first entity definition the module reads (`'create' in effective_capabilities`), once per mount, and not
   from each entity's definition before each GET.
6. **Load heavy code on demand.** A dynamic `import()` lands under `ui/chunks/`, which AgentFlow serves. A rich
   editor the module brought itself (the kit's `af-rich-editor` already loads its editor on demand) moved out of
   the entry this way cut the entry by about a tenth, and its 470 KB came only when a text was edited. Add a build
   test that the entry holds no marker of the library and exactly one chunk does. A
   minified build keeps no package names, so test for a string that survives it, such as a log prefix your own code
   defines.
7. **Abort reads the page no longer needs.** A read whose answer is dropped on unmount holds its connection until
   it ends. Pass a `signal` in the call's options (the client is openapi-fetch) and abort it on unmount.

## What a module costs everyone else

A module's reads go to the same database as every other person's work in the organization and in every organization
on the deployment. A page can meet its budget with one person on it and still slow AgentFlow down for everyone when
it reads too much as people use it. In one installed app the request form re-read about twenty entities on every
keystroke: one person typing a few requests sent about 9,300 record queries in five minutes, most of them to an
entity of 57 records. The API's database connections were all taken, and every record query on the deployment,
anyone's, took 27 s at the median until the person stopped. The page looked fine when one person tried it.

Count requests per interaction, not only time per page:

8. **Read nothing on a keystroke.** A live preview or check waits for a pause in typing (about 400 ms): debounce the
   typed value and put the debounced value in the query's key. An answer that a later change has overtaken belongs to
   an older key, so the screen never shows it. A field the preview never reads (a free-text reason, a note) stays out
   of the key and starts no read at all. Read what the form needs (people, settings, policies) once when it opens,
   under keys that hold no typed text; a change of a field recomputes the preview from what is already held, and reads
   again only what that field's value changes.
9. **Read screens through TanStack Query, with `createModuleQueryClient(QueryClient)`.** It comes from
   `@reflexify/agentflow-sdk/query`, and takes the `QueryClient` class imported from TanStack Query for React: the SDK
   imports nothing of TanStack's, so the client is made from the same copy of query-core as the `useQuery` that reads
   it, whatever version a lockfile update leaves beside it (two copies would keep two caches' worth of focus and
   online state apart). Its defaults are safe for AgentFlow: an answer is served for 5 s from when it arrived, which
   gathers the reads one screen, its badges and the shell make together; a failed read is asked once more, half a
   second to a second later, only when that can help (a fetch that got no answer, a 500, 502 or 504, a 503
   `SEARCH_INDEX_NOT_READY`), never for a refusal or a busy server; a tab switch refetches nothing; a write is never
   retried; and a read that has not answered after 15 s fails with `QueryTimeoutError`, so one request that never
   answers does not hold every screen that asks the same on Loading. The starter's `src/module/mount.tsx` and
   `src/module/CasesScreen.tsx` use it. Keep these rules:
   - Create one client in `mount`, wrap the tree in `QueryClientProvider`, and call `client.clear()` in the function
     `mount` returns. Never create it at module level or keep it across mounts: a remount may be another person or
     another organization.
   - Key each query by the entity first (its id, or its key as the starter does), then `'query'` (or `'stats'`,
     `'count'`) and the whole request, `include_capabilities` included: `['case', 'query', body]`. A write then
     reaches everything about the entity by that prefix.
   - Keep the reads behind the screen's API interface (SKILL.md, "3. Write the screen's API as an interface"), and
     let each read take the query's `signal` and pass it to `host.api` (`{ params, body, signal }`): the starter's
     `list(signal)`. TanStack aborts the signal when the last screen that reads the query unmounts (practice 7), and
     the client aborts it at the deadline. Of the SDK's helpers, `directory`'s sources (`query.signal` on a page,
     `resolve(ids, signal)`, `myUnits(client, signal)`) take a signal; `computeTiles`, `totalRecords`,
     `getAppObjects`, `activity.list`, `comments.list`, `mentions.menu` and `mentionedIn` take none, so at the deadline
     their read fails but its request runs to its end.
   - A wrapped error keeps what it wraps as its `cause` (`new CasesError(code, reason, { cause: error })`): the retry
     rule reads a `status` and `code` on the error, or else its `cause`, and asks nothing again for an error it cannot
     place.
   - Never change the data a query returns: every screen that reads the query shares the same objects. Copy before
     you sort or edit, or derive with `select`.
   - A failed read is never kept as an answer: the query holds the error beside its last good data, and the next
     mount or fetch asks again, so Try again (`refetch()`) asks again. A refusal is practice 12's.
   - A query that sets its own `persister` has no deadline, and neither does `useInfiniteQuery`. A paged list does
     not use `useInfiniteQuery`: it uses `cursorList` (`records-api.md`, "Page controls"), which keeps its own state
     outside the client, aborts a page it no longer needs, and fetches one page per click. Give its page function a
     deadline (`AbortSignal.any([signal, AbortSignal.timeout(15_000)])` as the call's `signal`). After a write, call
     its `reload()` for a change the write made elsewhere; a record the person just created may be missing from that
     reload for a second or two, so keep it in the screen's state and show it above the page until a later reload or
     the next mount finds it.
   - `fetchQuery` retries by the same rule (TanStack's own default for it is no retry); a command does not read
     through it (practice 10).
   - A query function reads AgentFlow and nothing else. Keep out of it whatever waits on the person or the device (a
     location or camera prompt, a file picker) and every write (sending check-ins queued while offline, creating a
     record the page needs, such as this year's holiday calendar). The deadline `createModuleQueryClient` sets covers
     the whole function, so a person still answering a permission prompt sees the page fail. A write inside a read
     runs again at every refetch, and when it is slow the page fails at the deadline while the write may still land,
     so Try again sends it a second time. Ask the device in an effect (a file picker in the click that opens it), make
     the write a command (practice 10) that runs before or after the page's reads, and when it settles cancel and
     invalidate what it changed (steps 1 and 3 below).
   - TanStack learns that the connection dropped from the browser's `online` and `offline` events, and only while a
     client is mounted; it never reads `navigator.onLine`. While the module stays mounted, a read started or retried
     while offline waits paused (`fetchStatus` `'paused'`; `isLoading` is false, and `status` is `'pending'` only when
     it has no answer yet), no deadline runs, and it fetches by itself when the connection returns. A module opened
     after the connection dropped elsewhere knows nothing of it, so its reads fail as network failures. And TanStack's
     flag outlives the module: one reopened after the connection came back elsewhere can find itself paused while
     online. So in `mount`, before the first render, clear a stale flag:
     `if (!onlineManager.isOnline() && navigator.onLine) onlineManager.setOnline(true)` (`onlineManager` from
     TanStack Query for React; never pause on `navigator.onLine`'s word alone). Draw a paused query with no answer,
     and a read with no answer that failed because none came back (the fetch failures the retry rule recognises), as
     "not connected" with Try again, never as Loading.
   - A form whose values come from a query takes them once, when it opens, and again only when the record itself is
     replaced (a restore of defaults, or a save whose answer carries new values), never on a background refetch: a
     refetch that resets the form clears what the person was typing. Its save sends only the fields the person
     changed, as `changes` with the `updated_at` the form last read or saved (`records-api.md`, "change fields"), so a
     change another tab made meanwhile is not written over. On a 409 `STALE_VERSION`, read the record again by id,
     take its values and `updated_at`, and lay the person's changed fields back over them before they save again.
   - When a write settles, success or failure:
     1. Cancel the entity's reads: `await client.cancelQueries({ queryKey: ['case'] })`. Invalidation alone cancels
        a fetch in flight only on a query that already holds an answer: a first read still in flight would land, and
        its answer can predate the write. Cancelling it puts that query back to having no answer.
     2. Put a record the write returned into the list on screen that holds an answer and whose filter the record
        matches (the unfiltered list, say), from the write's answer: `client.setQueryData(key, (now) => now &&
        [made, ...now])`. Do not read that list again at once: a record query reads an index that trails the store
        by a second or two (`records-api.md`), so a re-read now can leave out the record just written. An open screen
        does not read it again by itself: the record stays until the next mount after 5 s, or the next invalidation.
     3. Invalidate everything else, the list from step 1 that has no answer among it: `invalidateQueries` with a
        `predicate` that leaves out only the one query you set. The queries on screen are fetched again, and a list
        under another filter may not show the new record for a second or two. Name the queries narrower only when you
        know every entity the write and the workflows it starts change. Do not await it where the person is
        waiting: it resolves when every refetch it started has settled, up to 15 s each, and in a mutation's
        `onSettled` that keeps the dialog busy.

     Nothing needs clearing when the write starts. Do this on every write the module makes, file uploads,
     signatures, starting a run and submitting a task among them. The starter's `created` in
     `src/module/CasesScreen.tsx` does it for its one list.

   ```tsx
   import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
   import { createModuleQueryClient } from '@reflexify/agentflow-sdk/query';

   const client = createModuleQueryClient(QueryClient);       // in mount
   react.render(<QueryClientProvider client={client}><Screens api={api} /></QueryClientProvider>);
   return () => { react.unmount(); client.clear(); };

   // in a screen: the API interface's read takes the query's signal
   const ALL = ['case', 'query', { sort: 'created_at', dir: 'desc' }] as const;
   const cases = useQuery({ queryKey: ALL, queryFn: ({ signal }) => api.list(signal) });

   const queries = useQueryClient();                          // in a dialog that writes
   const save = useMutation({
     mutationFn: (values: NewCase) => api.create(values),
     onSettled: async (made) => {
       await queries.cancelQueries({ queryKey: ['case'] });
       const list = queries.getQueryCache().find({ queryKey: ALL, exact: true });
       const placed = made !== undefined && list?.state.data !== undefined;
       if (placed) queries.setQueryData<Case[]>(ALL, (now) => now && [made, ...now]);
       void queries.invalidateQueries({ predicate: (query) => !(placed && query === list) });
     },
   });
   ```
10. **Read fresh where the answer decides something.** A command that checks the data before it writes (a duplicate
    email, a reporting loop, a status, a day already taken) reads straight through its API, never through the query
    client or `fetchQuery`: checked against a cached list, a second tab saves the duplicate or the loop the first tab
    has just saved, and nothing on the server catches a rule only the module keeps. A loop that waits for a
    workflow's result reads the one record by id (`GET /entities/{entity_id}/records/{record_id}`) the same way at
    each look, backs off between looks, and leaves the query client alone. The re-read after the module's own
    action, to show the workflow's move, and the re-read at a followed run's `af-run-done` cancel and then invalidate
    the entities the screen shows (practice 9, steps 1 and 3). A screen that polls uses `refetchInterval`, which
    TanStack pauses while the tab is hidden; leave `refetchIntervalInBackground` off. A command still running when
    the module unmounts finishes its writes but does not move the person: AgentFlow's host follows a `navigate` even
    after the module is closed, so a late answer would take them back into the app from wherever they went. Give the
    screens a host whose `navigate` checks a flag set by the unmount function (the one `mount` returns; `routes.md`,
    "The mount", writes it). Build it member by member; never copy the host with `{ ...host }`, which reads its
    `realtime` getter and so opens the event stream.
11. **Count from one read.** Counters and badges over one entity share one
    `POST /entities/{entity_id}/records/stats` (a `count` metric per badge, or one `group_by` on the status), not a
    count call per badge where `stats` covers them, and never a list paged in to count (`records-api.md`, "Counting,
    and figures over many records"). `stats` measures at most 20,000 records, those with the lowest ids, and answers
    `capped` past that: put what every badge shares (the open statuses, say) in the request's `filter` so the set it
    measures stays under the cap, and count a badge whose records can pass it with
    `POST /entities/{entity_id}/records/count`, exact to 100,000. A recount cancels the badges' query and then
    invalidates it (practice 9, step 1: a first count still in flight would land with the count from before the
    write), and a burst of recounts the module asks for within a few hundred milliseconds counts once: gather them
    behind one timer, since each invalidation of a query that holds an answer starts a new request. Moving between pages
    re-reads nothing answered in the last 5 s; without that, every navigation pays for every badge again.
12. **Do not read a failure as nothing.** A `.catch(() => [])` on a read, in a query function or anywhere else, turns
    a `404` or `403` into an empty list: the screen looks fine, the person keeps working, and every action sends the
    failing read again. A refusal is an answer: a section whose entity the person may not read is left out for the
    mount and its read is not sent again, and a read the screen needs shows its error with Try again. TanStack keeps
    no refusal and asks again at each mount, so remember a refused section in the mount's own state and turn its
    query off (`enabled: false`). A record query answered `404` with code `NOT_FOUND`
    (not `ENTITY_RECORD_NOT_FOUND`) means the person may not read the entity, or the id is no longer this
    organization's (the app removed and installed again, or the browser now signed in to another organization).
    Asking again does not help, and neither does `getAppObjects(host.api).refresh()`: it keeps the ids it holds
    whenever the new answer's revision is lower, and a reinstalled app's installation counts its revision from 1
    again. Leave the section out, or show the error with Reload, which mounts the module afresh.
13. **Test the counts, and test the commands against a second tab.** Wrap the screen's API (the interface SKILL.md
    has you write, "3. Write the screen's API as an interface") in a counter in the module's tests and give each
    interaction a budget: typing twenty characters into a form, opening each page, moving between three pages, a
    burst of five saves. Give each test a fresh client, `createModuleQueryClient(QueryClient, { retry: false })` or the one its
    mount creates, and never one shared between tests. Run the debounce and the 5 s on fake timers that still let time
    pass, `vi.useFakeTimers({ shouldAdvanceTime: true })`: under plain fake timers Testing Library's `waitFor` never
    returns and the kit's elements never finish their first render. Jump with
    `await act(() => vi.advanceTimersByTimeAsync(ms))`. `focusManager.setFocused(false)` (TanStack Query for React)
    stands for a hidden tab, to show a `refetchInterval` stops; set it back with `setFocused(undefined)` in `afterEach`. Test two mounts
    over one in-memory API that tells neither of the other's writes: after the first tab saves, the second tab's
    command must still be refused, and a wait must still see the workflow's answer. Without these, a test suite
    passes whether or not a command ever reads a cached answer. A test of a page opened offline sets
    `navigator.onLine` to false as well as `onlineManager.setOnline(false)` (jsdom says online), or the stale-flag
    line in `mount` puts the client back online.

### An app on an SDK without `createModuleQueryClient`

The helper arrives in sdk-v0.25.0. If `@reflexify/agentflow-sdk/query` does not resolve, the app's
SDK is older: install TanStack Query (`pnpm add "@tanstack/react-query@^5.108.7"`), create the client with
`new QueryClient({ defaultOptions })` and these settings in its place, and switch to
`createModuleQueryClient(QueryClient)` at the app's next SDK upgrade.

| setting | value |
|---|---|
| `defaultOptions.queries.staleTime` | `5_000` |
| `defaultOptions.queries.retry` | once, only for a fetch that got no answer, a 500, 502 or 504, or a 503 `SEARCH_INDEX_NOT_READY`, judged on the error's `status` and `code`, or else its `cause`; a `TypeError` counts only when its message starts with one of a fetch's own network messages: `Failed to fetch`, `NetworkError when attempting to fetch resource`, `Load failed`, `fetch failed`, `The network connection was lost`, `The Internet connection appears to be offline`, `Content-Length header of network response exceeds response Body` (Firefox, a connection lost while the body was read), or is exactly `network error`, `Error in input stream` (Chrome's and Firefox's `response.body` reader) or `terminated` (Node's fetch). The SDK's `retryRead` is this rule written out |
| `defaultOptions.queries.retryDelay` | `(attempt) => { const base = Math.min(1000 * 2 ** attempt, 8000); return base / 2 + Math.random() * (base / 2); }` |
| `defaultOptions.queries.refetchOnWindowFocus` | `false` |
| `defaultOptions.mutations.retry` | `false` |
| the deadline | in each query function but an infinite query's: `signal: AbortSignal.any([signal, AbortSignal.timeout(15_000)])` on a `host.api` call; a helper that takes no signal races a 15 s timer that rejects. Leave `AbortError` and `TimeoutError` out of the retry |
