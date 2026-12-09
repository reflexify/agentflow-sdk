# Starting from a copy of the template instead, and changing a project `init` made

A clone of the template repository (reflexify/agentflow-app-template on GitHub) is the case desk, named `acme/case-desk`,
with the standalone site. `init` is what renames it and what drops the site, so let `init` do both and
rename nothing by hand. Make the project `init` would make, then put your work in it:

1. In a scratch folder beside the copy, run `init` with your names and flags, as in the `init` section of `SKILL.md`: with the site by default,
   with `--no-site` if you do not want it. Pass `--key <your key>`: without it the key is the folder's name, `scratch` below.
2. Copy your own `config/`, `agentflow.app.mjs` and, if you have a module, `src/module/` and `test/module/` over
   the scratch project's. Run `pnpm install`, `pnpm build` and `pnpm test` there. That folder is your project;
   throw the copy away.

**If the copy is still the untouched template** (nothing of yours in it yet), replace its files with the scratch
project's in one step, then rebuild. **First add an `--exclude` for every file you added and want to keep**, such
as notes or a log (`--exclude NOTES.md`), or move it out: `--delete` removes every file of the copy that the scratch
project lacks, other than those excluded. That is also `pnpm-lock.yaml` while the scratch project is not installed
(the `pnpm install` below writes a new one, so git shows it deleted and then changed), and the site's files after
`init --no-site` (`RUNBOOK.md` among them: it sets up the standalone site against a real AgentFlow). Nothing in AgentFlow reads a
runbook, so an app keeps its own operations notes in a file it names, such as its README. If the folder has no
commits yet, `git init` if needed and commit it first, so nothing `--delete` removes is lost for good (a file git
ignores is not in that commit, which is why the line keeps `.agentflow/`, the sandbox's state, out of the copy).

```bash
rsync -a --delete --exclude node_modules --exclude .git --exclude .env --exclude keys --exclude dist-app --exclude .agentflow ../scratch/ ./
pnpm install && pnpm build && pnpm test
```

**On Windows**, run the `rsync` and `diff` lines in WSL, where they exist, and `pnpm` where you build. In PowerShell the
mirror is `robocopy ..\scratch . /MIR /XD node_modules .git keys dist-app .agentflow /XF .env`: it deletes like `--delete`, leaves
the excluded names alone, and an exit code below 8 means it worked. Add `/XF <file>` or `/XD <folder>` for each file or
folder you keep, as `--exclude` does above. Windows PowerShell 5.1 does not take `&&`, so run `pnpm install`,
`pnpm build` and `pnpm test` one at a time there. The comparison below is your editor's folder diff.

Then commit the project as it stands, before you change anything: it is your baseline.

To keep the copy instead, compare it with the scratch project:

```bash
diff -rq ../scratch . --exclude node_modules --exclude .git --exclude package --exclude keys --exclude dist-app
```

What the diff lists falls in three groups.

- **Renamed files.** Differing only by the name (the starter's "Case desk" is your app's name) are `README.md`, `AGENTS.md`,
  `module.html` (its title), `vite.module.config.ts` and `src/module/module.tsx` (a comment), `src/module/text.ts` (the
  not-installed sentence) and, in the manifest, `config/package-manifest.json`'s `id`, `name`, `changelog` and the
  `app_users` parameter's `label` (the rest of the diff there is the scratch project's JSON layout). Take
  the scratch project's version of each, except a file you changed: merge it by hand, never overwrite it. A differing file under `config/`
  or `src/module/` other than these is your own work: keep it. `README.md` and `AGENTS.md` describe the starter, not your app:
  rewrite them for your app afterwards (step 12 of "From requirements to `config/`" in the `agentflow-app-authoring` skill).
- **`package.json`.** Merge, do not copy: take its `name`, keep the dependencies and scripts you added.
- **`tsconfig.json` and `tsconfig.node.json`.** Take the scratch project's. `tsconfig.node.json`'s `include` is the part
  that depends on the flags: with the site it lists `server`, `scripts` and `vite.config.ts`; `init --no-site` leaves them out.
  If you keep your own, delete those three from `include` once the site's files are gone (a path with no file in it is harmless, but
  it names a site you do not have).

**With the site** (the default), that is all: a file the diff lists as only in the copy is yours or the template's, and is
kept. The site: the `agentflow-app-authoring` skill's page on it.

**Without the site** (`--no-site`), also delete what the diff lists as only in the copy and belongs to the
site: `server/`, `static/`, `scripts/`, `index.html`, `vite.config.ts`, `.env.example`, `RUNBOOK.md`,
`src/App.tsx`, `src/StartCase.tsx`, `src/main.tsx`, `src/route.ts`, `src/styles.css`, `src/text.ts`, `src/vite-env.d.ts` and the
site's tests under `test/` (every file except `test/module/`). In `package.json` remove the site's `hono`, `jose`,
Hono's Node server and `tsx`, and its scripts (`setup-keys`, `check-setup`, `dev`, `build:site`, `start`). Take the scratch project's
`pnpm-workspace.yaml`. Then delete `pnpm-lock.yaml` or just re-run `pnpm install`: the lockfile still names the site's dependencies until
`pnpm install` rewrites it, and a frozen install (CI's default) refuses an old one. (If your tools refuse to delete a folder, move the site's files out of the project instead.)

Then `pnpm install`, `pnpm build`, `pnpm test`.

A script of your own (an ops task run from a terminal) still goes in `scripts/` without the site. With `tsx` gone,
write it as `.mjs`, or keep `tsx` as a dev dependency and run it with `tsx scripts/<name>.ts`; plain `node` runs a
`.ts` file only from Node 22.18, above the template's `engines` floor. For a `.ts` script keep `scripts` in
`tsconfig.node.json`'s `include` (`init --no-site` leaves it out; add it back) so the typecheck covers it. A project
made with `--no-ui --no-site` has no TypeScript setup, so add `typescript` and a tsconfig first.

## A project that keeps its module: make the case desk's screens yours

`init` without `--no-ui` leaves the case desk's module in `src/module/`, with its tests. Once the entity and the workflow
are yours (`agentflow-app-authoring`, "Starting your own app from the starter"), replace the screens and keep the
build around them. In `src/module/`:

- **Replace, the case desk's own**: `CasesScreen.tsx` and `NewCaseDialog.tsx` (the screen), `cases-api.ts`,
  `http-cases-api.ts` and `memory-cases-api.ts` (what the screen needs from AgentFlow, over HTTP and in memory), and
  `demo.tsx`. Write yours in the same shape (`agentflow-ui-module`, steps 2 to 7). The strings in `text.ts` and the
  case statuses in `icons.tsx` are the case desk's too; `langOf` in `text.ts` is not.
- **Keep and adapt**: `module.tsx` (the entry, `mount(root, host)`), `mount.tsx` (it puts the stylesheet in the shadow
  root and follows the host's language and theme; its `mountCases` takes your API, so point its `CasesScreen` import at
  your screen), `kit.tsx` (the kit's
  elements for React) and `styles.css`, the module's one stylesheet. A module with a task page also builds an
  `<agentflow-provider>` in `mount.tsx` and appends the screen's container inside it (`task-pages.md` of the
  `agentflow-ui-module` skill, "The wrapper and `consumeTask`"), and widens its `ScreenHost` (`routes.md`, "The
  starter's `ScreenHost`").
- **Replace the tests of the screen**, `test/module/cases-screen.test.tsx` and `test/module/http-cases-api.test.ts`. Keep
  `test/module/styles.test.ts` and `test/module/ui-build.test.ts`, which check the stylesheet and the built module, and
  `vite.module.config.ts` and `vitest.config.ts` as they are. Keep `module.html`, the page `pnpm demo` serves:
  `src/module/demo.tsx` mounts the demo on its `<div id="cases">` (`getElementById('cases')`), so rename that id in both
  files or in neither, and keep its `<script>` pointing at `demo.tsx`.
- **Rename the launcher entry** `cases` in `config/package-manifest.json` (its `key`, `label` and `module` path:
  `dashboards-and-launcher.md` of the authoring skill).

Then `pnpm build`, `pnpm exec agentflow-app types` (it rewrites `src/generated/app.ts`) and `pnpm test`.

## A project `init` already made: another package id or name, or no site

The recipe above works on any project, not only a copy of the template: `init` is the only thing that knows every
file that carries the names or belongs to the site, so run it again, with the names and flags you now want, in a
scratch folder, and compare (the `diff -rq` above, with that scratch project as the new shape). Do not search and replace by hand.

- **Another package id** (`--prefix`, `--key`) **or name** (`init` writes the name from `--key`: `loan-desk` is "Loan desk"; edit `name` in the manifest for any other). The diff lists the
  same renamed files as above: `config/package-manifest.json` (`id`, `name`, the `app_users` parameter's `label`),
  `package.json` (`name`), `README.md`, `AGENTS.md`, `module.html`, `vite.module.config.ts`,
  `src/module/module.tsx`, `src/module/text.ts`, and, in a project with the site, its `<KEY>_` environment variables (`CASE_DESK_` in the starter). Take the scratch project's
  version of each and merge by hand anything you changed. Then `pnpm build` rewrites `package/`; a file already in
  `dist-app/` keeps the old name, so delete it (`seal` names its file from the new id and version).
- **Do it before the first `deploy` or `publish`.** An installation and a catalog entry belong to one package id: a
  package with another id is another app, installed beside the first, not an upgrade of it, and the first `publish`
  under a prefix claims that prefix for your organization (`publishing.md`). To rename an app that is installed, an
  admin installs the new one and then detaches or undoes the old (Admin → Apps); the CLI cannot.
- **No site** (the project has the standalone site and the app does not use it). Follow "Without the site" above: delete
  the listed files, take the scratch project's `package.json` dependencies and scripts, `pnpm-workspace.yaml`,
  `tsconfig.json` and `tsconfig.node.json`, and delete `pnpm-lock.yaml` or re-run `pnpm install`. Check
  first that nothing of yours imports from the site (`src/App.tsx`, `src/text.ts`, `src/route.ts`); the starter's module under
  `src/module/` does not.

## Taking the module out

A project made with the module whose release has none (yet) loses the module's files, the same way: run `init` with
`--no-ui` (and `--no-site` if the project has no site) in a scratch folder, and compare. Then, in your project:

- Delete `src/module/`, `src/generated/app.ts`, `test/module/`, `module.html` and `vite.module.config.ts`.
- In `config/package-manifest.json` remove `ui` and every launcher entry whose `target` is a `module`; in
  `agentflow.app.mjs` remove `ui` if you added one (`build` warns about a `ui` there that the manifest does not declare).
- In `package.json`, take the scratch project's dependencies and scripts: without the site that removes React
  (`react`, `react-dom`), the SDK and the kit (`@reflexify/agentflow-sdk`, `@reflexify/agentflow-elements`), the dev
  dependencies that build and test the module (`vite` and its React plugin, `jsdom`, Testing Library, React's
  types), and the `demo` script. The `test` script drops `agentflow-app types --check` (there is no generated file to compare), and
  with no test file left it is `agentflow-app build --check` alone, since `vitest run` fails when it finds no test.
  Keep `vitest` and `vitest.config.ts` if you keep tests of your own.
- Then `pnpm install`, `pnpm build` and `pnpm test`.

A later release that brings the module back takes these files from a scratch `init` without `--no-ui`, then follows "A
project that keeps its module" above.
