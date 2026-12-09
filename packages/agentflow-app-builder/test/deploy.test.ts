import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { copyApp, sealedApp, sealedSigningApp, SERVER_EMAIL_ONLY } from "./app-fixture.js";
import http from "node:http";
import type { AddressInfo } from "node:net";
import { FINDINGS_HEAD, lastFailed, planWarningLines } from "../src/deploy.js";
import { causeFirst, Platform } from "../src/platform.js";
import { closeStubs, envFor, filePart, runCli, stub, TOKEN, type Reply, type Seen, type Stub } from "./http-stub.js";

afterEach(closeStubs);

const DIGEST = "d".repeat(64);
const released = { package_id: "rfx/mini", version: "1.0.0", digest: DIGEST, signer: "acme-1" };
const fast = { sleep: async () => {}, onInterrupt: () => () => {} };

const sealedFileOf = (app: string) => path.join(app, "dist-app", "rfx-mini-1.0.0.afpkg");
const approveUrl = (base: string, id: string) => `${base}/admin/apps/deployments/${id}`;

function deployment(base: string, id: string, status: string, extra: Record<string, unknown> = {}) {
  return { deployment_id: id, status, kind: "install", approve_url: approveUrl(base, id), ...extra };
}

type Script = {
  platform?: unknown;
  upload?: Reply;
  list?: (base: string) => Reply;
  page2?: (base: string) => Reply;
  create?: (base: string, n: number) => Reply;
  polls?: (base: string) => Reply[];
};

async function deploymentServer(script: Script = {}): Promise<Stub> {
  let base = "";
  let creates = 0;
  let polls = 0;
  const server = await stub((request) => {
    if (request.method === "GET" && request.path === "/api/v1/platform") return { status: 200, json: script.platform };
    if (request.method === "POST" && request.path === "/api/v1/app-packages") return script.upload ?? { status: 201, json: released };
    if (request.method === "GET" && request.path.startsWith("/api/v1/app-deployments?")) {
      if (request.path.includes("cursor=p2")) return script.page2?.(base) ?? page();
      return script.list?.(base) ?? { status: 200, json: { items: [], next_cursor: null, prev_cursor: null } };
    }
    if (request.method === "POST" && request.path === "/api/v1/app-deployments") {
      return script.create?.(base, creates++) ?? { status: 201, json: deployment(base, "dep-1", "awaiting_approval") };
    }
    if (request.method === "GET" && request.path === "/api/v1/app-deployments/dep-1") {
      const answers = script.polls?.(base) ?? [];
      const answer = answers[Math.min(polls++, answers.length - 1)];
      return answer ?? { status: 404, problem: { type: "APP_DEPLOYMENT_NOT_FOUND", detail: "no such deployment" } };
    }
    return { status: 404, html: "<h1>not found</h1>" };
  });
  base = server.url;
  return server;
}

const creates = (server: Stub): Seen[] => server.seen.filter((r) => r.method === "POST" && r.path === "/api/v1/app-deployments");
const gets = (server: Stub): Seen[] => server.seen.filter((r) => r.method === "GET" && !r.path.includes("?"));
const page = (...items: unknown[]): Reply => ({ status: 200, json: { items, next_cursor: null, prev_cursor: null } });
const FAILURE = { type: "APP_RELEASE_UNAVAILABLE", title: "Conflict", status: 409, detail: "the install run run-1 failed: the stored archive changed" };
const NOTHING = "nothing is installed until a person approves it";
const PLAN_FINDINGS = [
  { code: "APP_DEPENDS_ON_FAILED", package_id: "rfx/mini", logical_key: "entity_view:leave_request/all", pointer: null, message: null },
  { code: "APP_STEP_FAILED", package_id: "rfx/mini", logical_key: "entity:leave_request", pointer: "VALIDATION_ERROR", message: "create form must bind every required field: employee" },
  { code: "APP_STEP_FAILED", package_id: "rfx/mini", logical_key: "dashboard:overview", pointer: "TILE_POSITION_INVALID", message: null },
];
const FINDING_LINES = [
  "  APP_STEP_FAILED on entity:leave_request at VALIDATION_ERROR: create form must bind every required field: employee",
  "  APP_STEP_FAILED on dashboard:overview at TILE_POSITION_INVALID",
  "  APP_DEPENDS_ON_FAILED on 1 object skipped because an object it needs failed: entity_view:leave_request/all",
];
const listed = (base: string, id: string, status: string, extra: Record<string, unknown> = {}) =>
  deployment(base, id, status, { package_id: "rfx/mini", version: "1.0.0", problem: null, ...extra });

describe("deploy", () => {
  it("warns on stderr, before uploading, when the deployment cannot sign as the package does", async () => {
    const app = await sealedSigningApp();
    const platform = { platform_version: "2026.11", format_versions: [1], esign: { methods: ["server_email"] } };
    const server = await deploymentServer({ platform });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.code).toBe(0);
    expect(out.stderr).toBe(`${SERVER_EMAIL_ONLY}\n`);
    expect(server.seen.slice(0, 2).map((r) => `${r.method} ${r.path}`)).toEqual(["GET /api/v1/platform", "POST /api/v1/app-packages"]);
  });

  it("sends a file that is not a zip and reports AgentFlow's refusal, not its own", async () => {
    const app = await sealedApp();
    fs.writeFileSync(sealedFileOf(app), "not a zip");
    const refusal = { status: 422, problem: { type: "PACKAGE_REFUSED", detail: "the archive is not a package" } };
    const server = await deploymentServer({ upload: refusal });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({ code: 1, stdout: "", stderr: "PACKAGE_REFUSED: the archive is not a package\n" });
    expect(server.seen.map((r) => `${r.method} ${r.path}`)).toEqual(["POST /api/v1/app-packages"]);
  });

  it("uploads the sealed file, asks for the install with the parameters, and prints where to approve it", async () => {
    const app = await sealedApp();
    const server = await deploymentServer();
    fs.writeFileSync(path.join(app, "parameters.json"), JSON.stringify({ app_users: "group-1" }));
    const out = await runCli(app, ["deploy", "--parameters", "parameters.json"], { env: envFor(server.url) });
    expect(out).toEqual({ code: 0, stdout: `uploaded rfx/mini 1.0.0\nawaiting approval: ${approveUrl(server.url, "dep-1")}\n${NOTHING}\n`, stderr: "" });
    expect(server.seen).toHaveLength(3);
    const [upload, list, create] = server.seen;
    expect(Object.fromEntries(new URL(list!.path, server.url).searchParams)).toEqual({
      q: "rfx/mini",
      sort: "created_at",
      dir: "desc",
      limit: "200",
    });
    expect(upload!.headers.authorization).toBe(`Bearer ${TOKEN}`);
    expect(filePart(upload!, "package").equals(fs.readFileSync(sealedFileOf(app)))).toBe(true);
    expect(create!.headers["content-type"]).toBe("application/json");
    expect(JSON.parse(create!.body.toString("utf8"))).toEqual({ package_id: "rfx/mini", version: "1.0.0", parameters: { app_users: "group-1" } });
    expect(create!.headers["idempotency-key"]).toMatch(/^deploy-[0-9a-f]{64}$/);
  });

  it("sends one idempotency key for the same release and settings in any member order, and another when they change", async () => {
    const app = await sealedApp();
    const server = await deploymentServer();
    const write = (name: string, value: unknown) => fs.writeFileSync(path.join(app, name), JSON.stringify(value));
    write("a.json", { app_users: "group-1", region: "eu" });
    write("a-again.json", { region: "eu", app_users: "group-1" });
    write("b.json", { app_users: "group-2", region: "eu" });
    write("d.json", { grants: { "rfx/mini": { readers: "declined" } } });
    const runs = [["--parameters", "a.json"], ["--parameters", "a-again.json"], ["--parameters", "b.json"], ["--parameters", "a.json", "--decisions", "d.json"], []];
    for (const argv of runs) expect((await runCli(app, ["deploy", ...argv], { env: envFor(server.url) })).code).toBe(0);
    const keys = creates(server).map((r) => r.headers["idempotency-key"]);
    expect(keys[0]).toBe(keys[1]);
    expect(new Set(keys).size).toBe(4);
  });

  it("asks again under a new key when the deployment these settings made has ended", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      create: (base, n) =>
        n === 0
          ? { status: 201, json: deployment(base, "dep-0", "cancelled", { status_reason: "withdrawn" }) }
          : { status: 201, json: deployment(base, "dep-1", "awaiting_approval") },
    });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.code).toBe(0);
    expect(out.stdout).toContain(`awaiting approval: ${approveUrl(server.url, "dep-1")}`);
    const keys = creates(server).map((r) => r.headers["idempotency-key"]);
    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
  });

  it("says when the last deployment of this version failed, and makes a new one", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      list: (base) =>
        page(
          deployment(base, "dep-9", "awaiting_approval", { package_id: "rfx/mini-extra", version: "1.0.0", problem: null }),
          listed(base, "dep-8", "installed", { version: "0.9.0" }),
          listed(base, "dep-0", "failed", { problem: FAILURE }),
          listed(base, "dep-7", "installed"),
        ),
    });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({
      code: 0,
      stdout:
        "uploaded rfx/mini 1.0.0\n" +
        `the last deployment of rfx/mini 1.0.0 failed: APP_RELEASE_UNAVAILABLE — ${FAILURE.detail}; this is a new one\n` +
        `awaiting approval: ${approveUrl(server.url, "dep-1")}\n${NOTHING}\n`,
      stderr: "",
    });
    const json = await runCli(app, ["deploy", "--json"], { env: envFor(server.url) });
    expect(JSON.parse(json.stdout).previous).toEqual({ deployment_id: "dep-0", problem: { type: FAILURE.type, detail: FAILURE.detail } });
  });

  it("finds the failed deployment behind a page of a package whose id contains this one", async () => {
    const app = await sealedApp();
    const others = (base: string) => Array.from({ length: 10 }, (_, n) => deployment(base, `dep-o${n}`, "installed", { package_id: "rfx/mini-servicing", version: "1.0.0" }));
    const server = await deploymentServer({
      list: (base) => ({ status: 200, json: { items: others(base), next_cursor: "p2", prev_cursor: null } }),
      page2: (base) => page(listed(base, "dep-0", "failed", { problem: FAILURE })),
    });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.stdout).toContain("the last deployment of rfx/mini 1.0.0 failed: APP_RELEASE_UNAVAILABLE");
  });

  it("deploys without the failure line when the list does not answer in time", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ list: () => ({ hangUp: true }) });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({ code: 0, stdout: `uploaded rfx/mini 1.0.0\nawaiting approval: ${approveUrl(server.url, "dep-1")}\n${NOTHING}\n`, stderr: "" });
  });

  it("prints no failure line when the create call answers installed", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      list: (base) => page(listed(base, "dep-0", "failed", { problem: FAILURE })),
      create: (base) => ({ status: 201, json: deployment(base, "dep-1", "installed") }),
    });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({ code: 0, stdout: "uploaded rfx/mini 1.0.0\ninstalled\n", stderr: "" });
    expect(JSON.parse((await runCli(app, ["deploy", "--json"], { env: envFor(server.url) })).stdout)).not.toHaveProperty("previous");
  });

  it("prints no failure line when the last deployment of this version was cancelled or installed", async () => {
    const app = await sealedApp();
    for (const status of ["cancelled", "installed"]) {
      const server = await deploymentServer({
        list: (base) => page(listed(base, "dep-0", status), listed(base, "dep-6", "failed", { problem: FAILURE })),
      });
      const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
      expect(out.code, status).toBe(0);
      expect(out.stdout, status).not.toContain("failed");
      expect(JSON.parse((await runCli(app, ["deploy", "--json"], { env: envFor(server.url) })).stdout), status).not.toHaveProperty("previous");
    }
  });

  it("deploys without the failure line when the key cannot list deployments", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ list: () => ({ status: 403, problem: { type: "FORBIDDEN", detail: "no" } }) });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({ code: 0, stdout: `uploaded rfx/mini 1.0.0\nawaiting approval: ${approveUrl(server.url, "dep-1")}\n${NOTHING}\n`, stderr: "" });
    expect(creates(server)).toHaveLength(1);
  });

  it("says installed when this release is installed already, and does not wait", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ create: (base) => ({ status: 201, json: deployment(base, "dep-1", "installed") }) });
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
    expect(out).toEqual({ code: 0, stdout: "uploaded rfx/mini 1.0.0\ninstalled\n", stderr: "" });
    expect(gets(server)).toEqual([]);
  });

  it("carries on when the same bytes were uploaded before", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ upload: { status: 200, json: released } });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.code).toBe(0);
    expect(out.stdout.split("\n")[0]).toBe("already uploaded rfx/mini 1.0.0");
  });

  it("refuses with SEAL_MISSING when there is no sealed file, before sending anything", async () => {
    const app = copyApp();
    expect((await runCli(app, ["build"])).code).toBe(0);
    const server = await deploymentServer();
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out).toEqual({
      code: 1,
      stdout: "",
      stderr: `SEAL_MISSING: ${sealedFileOf(app)} is not there: run pnpm seal first, or pass --file\n`,
    });
    const elsewhere = path.join(app, "elsewhere.afpkg");
    const named = await runCli(app, ["deploy", "--file", "elsewhere.afpkg", "--json"], { env: envFor(server.url) });
    expect(JSON.parse(named.stdout)).toEqual({ error: { code: "SEAL_MISSING", message: `${elsewhere}: no such file`, files: [elsewhere] } });
    fs.rmSync(path.join(app, "package"), { recursive: true });
    expect((await runCli(app, ["deploy"], { env: envFor(server.url) })).stderr).toBe(`PACKAGE_MISSING: no package/ in ${app}: run pnpm build first\n`);
    expect(server.seen).toEqual([]);
  });

  it("deploys the file --file names", async () => {
    const app = await sealedApp();
    const moved = path.join(app, "release.afpkg");
    fs.renameSync(sealedFileOf(app), moved);
    const server = await deploymentServer();
    expect((await runCli(app, ["deploy", "--file", "release.afpkg"], { env: envFor(server.url) })).code).toBe(0);
    expect(filePart(server.seen[0]!, "package").equals(fs.readFileSync(moved))).toBe(true);
  });

  it("prints a platform refusal with its own code, and the lint problems an upload carries", async () => {
    const app = await sealedApp();
    const old = await deploymentServer({
      upload: { status: 422, problem: { type: "PLATFORM_TOO_OLD", detail: "this deployment is 2026.10; the package needs 2026.11" } },
    });
    expect(await runCli(app, ["deploy"], { env: envFor(old.url) })).toEqual({
      code: 1,
      stdout: "",
      stderr: "PLATFORM_TOO_OLD: this deployment is 2026.10; the package needs 2026.11\n",
    });
    const linted = await deploymentServer({
      upload: {
        status: 422,
        problem: {
          type: "APP_PACKAGE_PROBLEMS",
          detail: "the package has 1 lint problem",
          extensions: { problems: [{ code: "body_invalid", object: { kind: "entity", name: "note" }, path: "/fields/0/type", message: "unknown field type" }] },
        },
      },
    });
    const out = await runCli(app, ["deploy"], { env: envFor(linted.url) });
    expect(out.stderr).toBe('APP_PACKAGE_PROBLEMS: the package has 1 lint problem\nbody_invalid  entity "note"  /fields/0/type: unknown field type\n');
    expect(creates(old)).toEqual([]);
    expect(creates(linted)).toEqual([]);
  });

  it("--wait follows the deployment through approval to installed, polling every 3 s", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      polls: (base) => [
        { status: 200, json: deployment(base, "dep-1", "awaiting_approval") },
        { status: 200, json: deployment(base, "dep-1", "installing", { approved_by: { id: "u1", name: "Ana Admin" } }) },
        { status: 200, json: deployment(base, "dep-1", "installed", { installation_id: "inst-1" }) },
      ],
    });
    const slept: number[] = [];
    const out = await runCli(app, ["deploy", "--wait"], {
      env: envFor(server.url),
      onInterrupt: () => () => {},
      sleep: async (ms) => void slept.push(ms),
    });
    expect(out.code).toBe(0);
    expect(out.stdout).toBe(`uploaded rfx/mini 1.0.0\nawaiting approval: ${approveUrl(server.url, "dep-1")}\n${NOTHING}\ninstalled\n`);
    expect(out.stderr).toContain("installing (approved by Ana Admin); this usually takes a minute or two\n");
    expect(gets(server)).toHaveLength(3);
    expect(slept).toEqual([3000, 3000, 3000]);
  });

  it("says the installed version keeps running while the deployment awaits approval", async () => {
    const app = await sealedApp();
    for (const [from_version, line] of [
      ["1.0.0", "until a person approves it, the installed version 1.0.0 keeps running, and runs started meanwhile use it"],
      [null, "nothing is installed until a person approves it"],
    ] as const) {
      const server = await deploymentServer({ create: (base) => ({ status: 201, json: deployment(base, "dep-1", "awaiting_approval", { from_version }) }) });
      const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
      expect(out.code).toBe(0);
      expect(out.stdout).toContain(`awaiting approval: ${approveUrl(server.url, "dep-1")}\n${line}\n`);
    }
  });

  it("prints the failing step first and one line for what it skipped", () => {
    const dep = (logical_key: string) => ({ code: "APP_DEPENDS_ON_FAILED", package_id: "rfx/mini", logical_key, pointer: null, message: null });
    const step = { code: "APP_STEP_FAILED", package_id: "rfx/mini", logical_key: "entity_field:case/stage", pointer: "VALIDATION_ERROR", message: "unknown option color: green" };
    const views = ["entity_view:case/a", "entity_view:case/b", "entity_view:case/c", "entity_view:case/d"];
    expect(causeFirst([dep("dashboard:overview"), dep("entity:case"), step, ...views.map(dep)])).toEqual([
      "APP_STEP_FAILED on entity_field:case/stage at VALIDATION_ERROR: unknown option color: green",
      "APP_DEPENDS_ON_FAILED on 6 objects skipped because an object they need failed: dashboard:overview, entity:case, entity_view:case/a, entity_view:case/b, entity_view:case/c, and 1 more",
    ]);
  });

  it("prints_dependents_alone_with_the_object_table_named", () => {
    const lines = causeFirst([{ code: "APP_DEPENDS_ON_FAILED", package_id: "rfx/mini", logical_key: "workflow:open_case", pointer: null, message: null }]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^APP_DEPENDS_ON_FAILED on 1 object skipped because an object it needs was blocked: see the plan's object table on the setup page: workflow:open_case$/);
  });

  it("prints the findings a person's plan stored, without --wait too", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ create: (base) => ({ status: 201, json: deployment(base, "dep-1", "awaiting_approval", { plan_findings: PLAN_FINDINGS }) }) });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.code).toBe(0);
    const lines = out.stderr.split("\n");
    const at = lines.indexOf(FINDINGS_HEAD);
    expect(at).toBeGreaterThan(-1);
    expect(lines.slice(at + 1, at + 4)).toEqual(FINDING_LINES);
    const json = JSON.parse((await runCli(app, ["deploy", "--json"], { env: envFor(server.url) })).stdout);
    expect(json.deployment.plan_findings).toEqual(PLAN_FINDINGS);
  });

  it("fails --wait when a person's plan finds the deployment cannot be approved", async () => {
    const app = await sealedApp();
    const blocked = () =>
      deploymentServer({
        polls: (base) => [
          { status: 200, json: deployment(base, "dep-1", "awaiting_approval", { plan_findings: PLAN_FINDINGS }) },
          { status: 200, json: deployment(base, "dep-1", "installed", { installation_id: "inst-1" }) },
        ],
      });
    const server = await blocked();
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
    expect(out.code).toBe(1);
    const lines = out.stderr.split("\n");
    expect(lines.slice(lines.indexOf(FINDINGS_HEAD) + 1, lines.indexOf(FINDINGS_HEAD) + 4)).toEqual(FINDING_LINES);
    expect(gets(server)).toHaveLength(1);
    const again = await blocked();
    const json = await runCli(app, ["deploy", "--wait", "--json"], { env: envFor(again.url), ...fast });
    expect(json.code).toBe(1);
    const { error } = JSON.parse(json.stdout);
    expect(error.code).toBe("DEPLOY_NOT_APPROVABLE");
    expect(error.message).toContain("deployment dep-1");
    expect(error.message).toContain(`stays awaiting approval at ${approveUrl(again.url, "dep-1")}`);
  });

  it("keeps waiting on findings the admin answers on the setup page, and names the rest under --json", async () => {
    const app = await sealedApp();
    const open = [
      { code: "APP_PARAMETER_REQUIRED", package_id: "rfx/mini", logical_key: "entity:case", pointer: "parameters/app_users", message: null },
      { code: "APP_FEATURE_REQUIREMENT_OFF", package_id: "rfx/mini", logical_key: "workflow:w", pointer: "features/a:requires/b", message: null },
    ];
    const server = await deploymentServer({
      polls: (base) => [
        { status: 200, json: deployment(base, "dep-1", "awaiting_approval", { plan_findings: open }) },
        { status: 200, json: deployment(base, "dep-1", "installed", { installation_id: "inst-1" }) },
      ],
    });
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
    expect(out.code).toBe(0);
    expect(out.stderr).toContain("APP_PARAMETER_REQUIRED on entity:case at parameters/app_users");
    expect(gets(server)).toHaveLength(2);

    const mixed = await deploymentServer({
      polls: (base) => [{ status: 200, json: deployment(base, "dep-1", "awaiting_approval", { plan_findings: [...open, ...PLAN_FINDINGS] }) }],
    });
    const json = await runCli(app, ["deploy", "--wait", "--json"], { env: envFor(mixed.url), ...fast });
    expect(json.code).toBe(1);
    const { error } = JSON.parse(json.stdout);
    expect(error.code).toBe("DEPLOY_NOT_APPROVABLE");
    for (const line of FINDING_LINES) expect(error.message).toContain(line.trim());
  });

  it("fails --wait at once when the deployment it made already carries findings", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ create: (base) => ({ status: 201, json: deployment(base, "dep-1", "awaiting_approval", { plan_findings: PLAN_FINDINGS }) }) });
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
    expect(out.code).toBe(1);
    expect(out.stderr).toMatch(/^DEPLOY_NOT_APPROVABLE: /m);
    expect(out.stderr.split("\n").filter((line) => line === FINDINGS_HEAD)).toHaveLength(1);
    expect(gets(server)).toEqual([]);
  });

  it("--wait --json prints one value: the release and the deployment as it ended", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ polls: (base) => [{ status: 200, json: deployment(base, "dep-1", "installed", { installation_id: "inst-1" }) }] });
    const out = await runCli(app, ["deploy", "--wait", "--json"], { env: envFor(server.url), ...fast });
    expect(out.code).toBe(0);
    expect(out.stderr).toBe("");
    expect(out.stdout.trim().split("\n")).toHaveLength(1);
    expect(JSON.parse(out.stdout)).toEqual({
      package: { ...released, uploaded: true },
      deployment: deployment(server.url, "dep-1", "installed", { installation_id: "inst-1" }),
    });
  });

  it("--wait ends in DEPLOY_FAILED with the problem when the install fails, and with the reason when it is cancelled", async () => {
    const app = await sealedApp();
    const cases: [Record<string, unknown>, string][] = [
      [
        { status: "failed", problem: { type: "SOMETHING_BROKE", title: "x", status: 422, detail: "the group app_users has no members" } },
        "deployment dep-1 failed with SOMETHING_BROKE: the group app_users has no members",
      ],
      [
        {
          status: "failed",
          release: null,
          problem: {
            type: "APP_RELEASE_UNAVAILABLE",
            title: "Conflict",
            status: 409,
            detail: "the install run run-1 failed: acme/mini@1.0.0: the stored archive changed",
          },
        },
        "deployment dep-1 failed with APP_RELEASE_UNAVAILABLE: the install run run-1 failed: acme/mini@1.0.0: the stored archive changed",
      ],
      [{ status: "cancelled", status_reason: "superseded" }, "deployment dep-1 was cancelled: a newer deployment of this package replaced it"],
      [{ status: "cancelled", status_reason: "withdrawn" }, "deployment dep-1 was cancelled: it was withdrawn"],
    ];
    for (const [ending, message] of cases) {
      const server = await deploymentServer({
        polls: (base) => [{ status: 200, json: { ...deployment(base, "dep-1", "awaiting_approval"), ...ending } }],
      });
      const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
      expect(out.code).toBe(1);
      expect(out.stderr).toContain(`DEPLOY_FAILED: ${message}; see ${approveUrl(server.url, "dep-1")}\n`);
    }
  });

  it("--wait rides out dropped answers, and gives up after five in a row", async () => {
    const app = await sealedApp();
    const flaky = await deploymentServer({
      polls: (base) => [{ hangUp: true }, { hangUp: true }, { status: 200, json: deployment(base, "dep-1", "installed") }],
    });
    expect((await runCli(app, ["deploy", "--wait"], { env: envFor(flaky.url), ...fast })).code).toBe(0);
    const gone = await deploymentServer({ polls: () => [{ hangUp: true }] });
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(gone.url), ...fast });
    expect(out.code).toBe(1);
    expect(out.stderr).toMatch(/DEPLOY_UNREACHABLE: no answer from /);
    expect(gets(gone)).toHaveLength(5);
  });

  it("Ctrl-C stops the waiting, not the deployment", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({ polls: (base) => [{ status: 200, json: deployment(base, "dep-1", "awaiting_approval") }] });
    let interrupt: (() => void) | undefined;
    let removed = false;
    let naps = 0;
    const out = await runCli(app, ["deploy", "--wait"], {
      env: envFor(server.url),
      onInterrupt: (listener) => {
        interrupt = listener;
        return () => {
          removed = true;
        };
      },
      sleep: async () => {
        if (++naps === 2) interrupt!();
      },
    });
    expect(out.code).toBe(130);
    expect(out.stderr).toContain(
      `stopped waiting: deployment dep-1 is awaiting approval; it goes on at ${approveUrl(server.url, "dep-1")}`,
    );
    expect(removed).toBe(true);
    expect(gets(server)).toHaveLength(1);
    expect(server.seen.some((r) => r.path.endsWith("/cancel"))).toBe(false);
  });

  it("refuses a --parameters or --decisions file that is not a JSON object as a usage error", async () => {
    const app = await sealedApp();
    const server = await deploymentServer();
    fs.writeFileSync(path.join(app, "list.json"), "[1]");
    fs.writeFileSync(path.join(app, "broken.json"), "{");
    const list = await runCli(app, ["deploy", "--parameters", "list.json"], { env: envFor(server.url) });
    expect(list.code).toBe(2);
    expect(list.stderr).toMatch(new RegExp(`^USAGE: --parameters ${path.join(app, "list.json").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}: not a JSON object`));
    expect((await runCli(app, ["deploy", "--decisions", "broken.json"], { env: envFor(server.url) })).stderr).toMatch(/^USAGE: --decisions \S+: not JSON/);
    expect((await runCli(app, ["deploy", "--parameters", "none.json"], { env: envFor(server.url) })).stderr).toMatch(/^USAGE: --parameters \S+: cannot read it \(ENOENT\)/);
    expect(server.seen).toEqual([]);
  });

  it("sends grant declines as the decisions, and refuses anything else in --decisions before sending anything", async () => {
    const app = await sealedApp();
    const server = await deploymentServer();
    const write = (name: string, value: unknown) => fs.writeFileSync(path.join(app, name), JSON.stringify(value));
    const decline = { grants: { "rfx/mini": { readers: "declined" } } };
    write("decline.json", decline);
    expect((await runCli(app, ["deploy", "--decisions", "decline.json"], { env: envFor(server.url) })).code).toBe(0);
    expect(JSON.parse(creates(server)[0]!.body.toString("utf8")).decisions).toEqual(decline);
    const cases: [unknown, string][] = [
      [{ approved_clients: { "rfx/mini": [] } }, "approved_clients is not a grant decline"],
      [{ grants: { "rfx/mini": { readers: { to: { kind: "group", id: "g" } } } } }, 'grants.rfx/mini.readers is not "declined"'],
      [{ grants: { "rfx/mini": { readers: "suggested" } } }, 'grants.rfx/mini.readers is not "declined"'],
      [{ grants: ["readers"] }, "grants is not an object"],
    ];
    for (const [decisions, why] of cases) {
      write("d.json", decisions);
      const out = await runCli(app, ["deploy", "--decisions", "d.json"], { env: envFor(server.url) });
      expect(out.code, why).toBe(2);
      expect(out.stderr, why).toContain(`USAGE: --decisions d.json: ${why}; it may only decline grants`);
    }
    expect(creates(server)).toHaveLength(1);
  });

  it("stops after 20 ended deployments in a row, naming what to do instead", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      create: (base, n) => ({ status: 201, json: deployment(base, `dep-${n}`, "cancelled", { status_reason: "withdrawn" }) }),
    });
    const out = await runCli(app, ["deploy"], { env: envFor(server.url) });
    expect(out.code).toBe(1);
    expect(out.stderr).toContain("DEPLOY_FAILED: the last 20 deployments of rfx/mini 1.0.0 with these settings all ended");
    expect(out.stderr).toContain("seal a new version, change the settings (--parameters or --decisions), or retry after their idempotency keys expire");
    expect(out.stderr).toContain(`see ${approveUrl(server.url, "dep-19")}`);
    const keys = creates(server).map((r) => r.headers["idempotency-key"]);
    expect(keys).toHaveLength(20);
    expect(new Set(keys).size).toBe(20);
  });

  it("--wait ends at once on a refusal from AgentFlow while polling", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      polls: () => [{ status: 404, problem: { type: "APP_DEPLOYMENT_NOT_FOUND", detail: "no deployment dep-1 in this organization" } }],
    });
    const out = await runCli(app, ["deploy", "--wait"], { env: envFor(server.url), ...fast });
    expect(out.code).toBe(1);
    expect(out.stderr).toContain("APP_DEPLOYMENT_NOT_FOUND: no deployment dep-1 in this organization");
    expect(gets(server)).toHaveLength(1);
  });

  it("names the variable that is not set", async () => {
    const app = await sealedApp();
    const out = await runCli(app, ["deploy"], { env: { AGENTFLOW_URL: "https://agentflow.example.com" } });
    expect(out.code).toBe(1);
    expect(out.stderr).toMatch(/^DEPLOY_NOT_CONFIGURED: AGENTFLOW_TOKEN is not set/);
  });

  it("points every command that needs a deployment at the checks that need none, when none is configured", async () => {
    const app = await sealedApp();
    fs.writeFileSync(path.join(app, "sandbox.json"), JSON.stringify({ people: [{ handle: "admin", name: "Admin", roles: ["admin"] }] }));
    const instead = 'with no deployment to ask, agentflow-app build --check, types --check (with a committed src/generated/app.ts) and sandbox check (with a sandbox.json) still run offline (the release skill\'s "Without a deployment"';
    for (const argv of [["deploy"], ["status"], ["deploy", "--sandbox"], ["sandbox", "create"], ["publish"], ["withdraw", "rfx/mini@1.0.0", "--reason", "x"]]) {
      const out = await runCli(app, argv, { env: {} });
      expect(out.code, argv.join(" ")).toBe(1);
      expect(out.stderr, argv.join(" ")).toMatch(/^DEPLOY_NOT_CONFIGURED: AGENTFLOW_URL is not set: /);
      expect(out.stderr, argv.join(" ")).toContain(instead);
    }
  });

  it("never prints the token or sends it anywhere but the Authorization header, whatever the deployment answers", async () => {
    const app = await sealedApp();
    const server = await deploymentServer({
      upload: { status: 201, json: { ...released, signer: TOKEN } },
      list: (base) => page(listed(base, "dep-0", "failed", { problem: { type: "SOMETHING_BROKE", detail: `old key ${TOKEN}` } })),
      polls: (base) => [{ status: 200, json: deployment(base, "dep-1", "failed", { problem: { type: "SOMETHING_BROKE", detail: `bad key ${TOKEN}` } }) }],
    });
    for (const argv of [["deploy", "--wait"], ["deploy", "--wait", "--json"], ["deploy", "--json"]]) {
      const out = await runCli(app, argv, { env: envFor(server.url), ...fast });
      expect(out.stdout + out.stderr, argv.join(" ")).not.toContain(TOKEN);
    }
    for (const request of server.seen) {
      expect(request.path).not.toContain(TOKEN);
      expect(request.body.includes(TOKEN)).toBe(false);
      expect(request.headers.authorization).toBe(`Bearer ${TOKEN}`);
    }
  });

  it("an archive refused before AgentFlow names the status and the size", async () => {
    const app = await sealedApp();
    const size = fs.statSync(sealedFileOf(app)).size;
    const tooBig = await deploymentServer({
      upload: { status: 413, html: "<html><body>413 Request Entity Too Large</body></html>" },
    });
    const refused = await runCli(app, ["deploy"], { env: envFor(tooBig.url) });
    expect(refused.code).toBe(1);
    expect(refused.stderr).toMatch(/^DEPLOY_UNREACHABLE: /);
    expect(refused.stderr).toContain("413");
    expect(refused.stderr).toContain(`${size} bytes`);
    expect(refused.stderr).toContain("something in front of AgentFlow refused it");
    const gateway = await deploymentServer({ upload: { status: 502, html: "<html><body>502 Bad Gateway</body></html>" } });
    const bad = await runCli(app, ["deploy", "--json"], { env: envFor(gateway.url) });
    expect(bad.code).toBe(1);
    const { error } = JSON.parse(bad.stdout) as { error: { code: string; message: string } };
    expect(error.code).toBe("DEPLOY_UNREACHABLE");
    expect(error.message).toContain("502");
    expect(error.message).toContain("did not come from AgentFlow");
    expect(creates(tooBig)).toEqual([]);
    expect(creates(gateway)).toEqual([]);
  });
});

describe("lastFailed", () => {
  it("gives up on a list that does not answer within its timeout, without failing", async () => {
    const held: http.ServerResponse[] = [];
    const server = http.createServer((_req, res) => void held.push(res));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    try {
      const platform = Platform.configure(envFor(url), undefined);
      const started = Date.now();
      await expect(lastFailed(platform, released, 100)).resolves.toBeUndefined();
      expect(Date.now() - started).toBeLessThan(5000);
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});

describe("planWarningLines", () => {
  it("writes one line per plan warning, grant warnings after warnings", () => {
    const plan = {
      warnings: [{ agent_read_limit: { package: "rfx/mini", agent: "triage", workflow: "open_case", step: "s", field: "case.salary", profiles: ["p1", "p2"] } }],
      grant_warnings: [{ read_limit_step_uncovered: { package: "rfx/mini", agent: "triage", workflow: "open_case", step: "s", entity: "case", operation: "read" } }],
    };
    expect(planWarningLines(plan)).toEqual([
      "warning: agent_read_limit: package rfx/mini, agent triage, workflow open_case, step s, field case.salary, profiles p1, p2",
      "warning: read_limit_step_uncovered: package rfx/mini, agent triage, workflow open_case, step s, entity case, operation read",
    ]);
    expect(planWarningLines({})).toEqual([]);
  });
});
