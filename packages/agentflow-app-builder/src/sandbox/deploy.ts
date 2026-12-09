import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { Writable } from "node:stream";
import { stringFlag, usage, type Io, type Outcome, type Values } from "../command.js";
import {
  createDeployment, deploymentOf, endedMessage, planWarningLines, readSealed, recentDeployments, releaseOf, sealedFile, statusWord, waitFor,
  type Deployment,
} from "../deploy.js";
import { CliError } from "../errors.js";
import { requireFresh, requireUiEntry } from "../package-checks.js";
import { isRecord, Refusal, type Platform } from "../platform.js";
import { canonicalJson } from "../seal/canonical.js";
import { keyFromSeed } from "../seal/keys.js";
import { checkPayload, readPayloadDir } from "../seal/payload.js";
import { sayArchiveSigningWarnings } from "../signing-check.js";
import { sign } from "../seal/seal.js";
import { readZip } from "../seal/zip.js";
import { defaultName, learn, makeSandbox, parentPlatform, readSecrets } from "./commands.js";
import { onlyPackages, otherPackagesAnswered, packagesPlanned, sandboxDecisions } from "./decisions.js";
import { readDependencies, type Dependency } from "./dependencies.js";
import {
  applyFieldSecurity, outcomeLine, planFieldSecurity, requireFieldSecurityFits, type FieldSecurityOutcome, type FieldSecurityPlan,
} from "./field-security.js";
import { liveness, madeElsewhere, requireGone, unseen } from "./liveness.js";
import { requireParametersFit } from "./parameters.js";
import {
  declaresRoleAppPermissions, fieldSecurityOf, fieldSecurityProblem, readSpec, requireValidSpec, roleAppPermissionsOf, serverSpec, specDigest,
  type FieldSecuritySpec,
  type SandboxSpec,
} from "./spec.js";
import { ignoreFolder, readState, refuseTracked, removeState, requireState, STATE_FILE, updateState, type SandboxState } from "./state.js";

export const INSTALL_WAIT_MS = 300_000;

type Installation = NonNullable<SandboxState["installation"]>;

const STALLED =
  `the install is still running after ${INSTALL_WAIT_MS / 1000} s. If the API answers approvals but a worker does not run installs, ` +
  "check that a worker serves the default queue and that its APP_GRANT_SOURCE_WRITES_ENABLED matches the API's; the sandbox stays for inspection";

type Sealed = { bytes: Buffer; fileName: string; id?: string };

async function sealedBytes(values: Values, io: Io, say: (line: string) => void): Promise<Sealed> {
  const given = stringFlag(values, "file");
  if (given !== undefined) {
    const file = sealedFile(io.cwd, given);
    return { bytes: readSealed(file), fileName: path.basename(file) };
  }
  await requireFresh(io.cwd);
  const files = readPayloadDir(path.join(io.cwd, "package"));
  requireUiEntry(files);
  const sealed = sign(files, keyFromSeed("sandbox", randomBytes(32)));
  say(`sealed ${sealed.id} ${sealed.version} with a key made for this deploy`);
  return { bytes: sealed.bytes, fileName: sealed.fileName, id: sealed.id };
}

function packageIdOf({ bytes, id }: Sealed): string {
  if (id !== undefined) return id;
  const manifest = readZip(bytes).get("manifest.json");
  return checkPayload(new Map(manifest ? [["manifest.json", manifest]] : [])).id;
}

async function installedOnServer(platform: Platform, state: SandboxState, packageId: string): Promise<Deployment | undefined> {
  const deployKey = platform.as(state.deploy_key, "the sandbox's deploy key");
  return (await recentDeployments(deployKey, packageId)).find((deployment) => deployment.status === "installed");
}

const specChanged = (state: SandboxState, spec: SandboxSpec): boolean => state.spec_sha256 !== undefined && state.spec_sha256 !== specDigest(spec);

// AgentFlow gives a sandbox's roles the app permissions it stored when it made the sandbox, so an upgrade cannot
// carry a changed declaration: refused before anything is uploaded, rather than giving the old one in silence. A state
// file an older CLI wrote holds no declaration to compare, so a changed file that declares one is refused too.
function refuseChangedRoleAppPermissions(state: SandboxState, spec: SandboxSpec): void {
  const now = roleAppPermissionsOf(spec);
  const named = `sandbox ${state.name} (${state.id})`;
  const replace = "deploy --sandbox --replace deletes it and makes a new one from sandbox.json";
  if (state.role_app_permissions !== undefined) {
    if (canonicalJson(state.role_app_permissions) === canonicalJson(now)) return;
    throw new CliError(
      "SANDBOX_ROLE_APP_PERMISSIONS_CHANGED",
      `sandbox.json changed the app permissions its roles hold after ${named} was made, and AgentFlow gives a sandbox's roles only those it recorded then: ${replace}`,
      [STATE_FILE, "sandbox.json"],
    );
  }
  // A state file written before the builder recorded them cannot say whether
  // they changed, only that sandbox.json did.
  if (!specChanged(state, spec) || Object.keys(now).length === 0) return;
  throw new CliError(
    "SANDBOX_ROLE_APP_PERMISSIONS_CHANGED",
    `${STATE_FILE} predates the record of the app permissions a sandbox's roles were made with, and sandbox.json changed after ${named} was made, so they may have changed too; AgentFlow gives a sandbox's roles only those it recorded then, so a changed role_app_permissions needs a new sandbox: ${replace}`,
    [STATE_FILE, "sandbox.json"],
  );
}

async function reusableRecorded(
  platform: Platform,
  io: Io,
  previous: SandboxState,
  spec: SandboxSpec,
  sealed: Sealed,
  say: Say,
): Promise<SandboxState | undefined> {
  const live = await liveness(platform, previous);
  if (!live.live) {
    say(io.stdout, `the recorded sandbox ${previous.id} is ${live.word}; making a new one`);
    return undefined;
  }
  const named = `sandbox ${previous.name} (${previous.id})`;
  const packageId = packageIdOf(sealed);
  const held = await installedOnServer(platform, previous, packageId);
  const changed = specChanged(previous, spec);
  if (held) {
    throw new CliError(
      "SANDBOX_HOLDS_PACKAGE",
      `${named} already holds ${packageId} ${String(held.body.version)}: deploy --sandbox --upgrade installs into it and keeps its records` +
        (changed ? ", with the answers recorded before sandbox.json changed" : "") +
        "; deploy --sandbox --replace deletes it and makes a new one from sandbox.json",
      [STATE_FILE],
    );
  }
  if (changed) {
    throw new CliError(
      "SANDBOX_SPEC_CHANGED",
      `sandbox.json changed after ${named} was made, and an install into it sends the answers recorded then: deploy --sandbox --replace deletes it and makes a new one from sandbox.json; deploy --sandbox --upgrade installs into it with the recorded answers`,
      [STATE_FILE, "sandbox.json"],
    );
  }
  if (previous.spec_sha256 === undefined) {
    say(io.stderr, `${named} was made by an older agentflow-app, which recorded no sandbox.json to compare with; if sandbox.json changed since, deploy --sandbox --replace makes a new one from it`);
  }
  return previous;
}

async function makeInPlaceOf(
  platform: Platform,
  io: Io,
  replaced: SandboxState | null,
  request: Parameters<typeof makeSandbox>[2],
  say: Say,
): Promise<SandboxState> {
  ignoreFolder(io.cwd);
  if (replaced) {
    try {
      await platform.delete(`/sandboxes/${encodeURIComponent(replaced.id)}`);
      say(io.stdout, `deleted sandbox ${replaced.name} (${replaced.id}), as --replace asks`);
    } catch (error) {
      if (!unseen(error)) throw error;
      await requireGone(platform, replaced);
      io.stderr.write(`the recorded sandbox ${replaced.id} is gone; making a new one\n`);
    }
    removeState(io.cwd);
  }
  const state = await makeSandbox(platform, io, request);
  say(io.stdout, `created sandbox ${state.name} (${state.id})`);
  return state;
}

async function planAndApprove(
  owner: Platform,
  deploymentId: string,
  recorded: Record<string, unknown>,
  packageId: string,
  note: (line: string) => void,
): Promise<{ approved: Record<string, unknown>; warnings: string[] }> {
  const at = `/app-deployments/${encodeURIComponent(deploymentId)}`;
  const plan = async (decisions: Record<string, unknown>): Promise<{ plan: Record<string, unknown>; hash: string }> => {
    const { body } = await owner.postJson(`${at}/plan`, { decisions });
    if (!isRecord(body.plan) || typeof body.plan_hash !== "string") throw owner.unexpected("a plan without plan and plan_hash");
    return { plan: body.plan, hash: body.plan_hash };
  };
  // The package itself is always planned; whether a dependency is, only a plan asked with no answers can tell.
  let given = recorded;
  let first: Awaited<ReturnType<typeof plan>> | undefined;
  if (otherPackagesAnswered(recorded, packageId).length) {
    const unanswered = await plan({});
    const planned = packagesPlanned(unanswered.plan);
    if (planned) {
      const { kept, dropped } = onlyPackages(recorded, planned);
      given = kept;
      for (const pkg of dropped) note(`${pkg} is not part of this install, as a dependency the sandbox already holds is not, so the answers for it recorded when the sandbox was made are not sent`);
    }
    if (canonicalJson(given) === canonicalJson({})) first = unanswered;
  }
  first ??= await plan(given);
  const decisions = sandboxDecisions(given, first.plan);
  const second = canonicalJson(decisions) === canonicalJson(given) ? first : await plan(decisions);
  const { body } = await owner.postJson(`${at}/approve`, { plan_hash: second.hash, decisions });
  return { approved: body, warnings: planWarningLines(second.plan) };
}

async function arm(owner: Platform, installationId: string): Promise<{ armed: string[]; refused?: string }> {
  try {
    const { body } = await owner.postJson(`/app-installations/${encodeURIComponent(installationId)}/arm`, {});
    if (!Array.isArray(body.triggers) || !body.triggers.every((t) => typeof t === "string")) throw owner.unexpected("an arm answer without triggers");
    return { armed: body.triggers as string[] };
  } catch (error) {
    if (error instanceof Refusal && error.status === 409) return { armed: [], refused: `${error.code}: ${error.message}` };
    throw error;
  }
}

async function objectsOf(owner: Platform, installationId: string): Promise<Pick<Installation, "objects" | "parameters">> {
  const { body } = await owner.get(`/app-installations/${encodeURIComponent(installationId)}/objects`);
  if (!Array.isArray(body.objects)) throw owner.unexpected("an objects answer without objects");
  const objects: Record<string, string> = {};
  // An object of the app's own lists before a bound or exported one under the same key, and is the one it means.
  for (const item of body.objects) {
    if (isRecord(item) && typeof item.logical_key === "string" && typeof item.id === "string" && !Object.hasOwn(objects, item.logical_key)) {
      objects[item.logical_key] = item.id;
    }
  }
  return { objects, parameters: isRecord(body.parameters) ? body.parameters : {} };
}

const NOT_ARMED =
  "the app is installed and its triggers are not armed: fix field_security in sandbox.json, then run pnpm exec agentflow-app deploy --sandbox --upgrade, which applies it again and arms them";

async function secureFields(owner: Platform, installation: Installation, plan: FieldSecurityPlan): Promise<FieldSecurityOutcome> {
  try {
    return await applyFieldSecurity(owner, installation, plan);
  } catch (error) {
    if (!(error instanceof CliError)) throw error;
    throw new CliError(error.code, `${error.message}\n${NOT_ARMED}`, error.files);
  }
}

type Say = (stream: Writable, line: string) => void;

// A sandbox signs exactly when the deployment that makes it does, so the deployment's own answer is the sandbox's.
async function warnAboutSigning(platform: Platform, io: Io, bytes: Buffer, say: Say): Promise<string[]> {
  return sayArchiveSigningWarnings(platform, bytes, (line) => say(io.stderr, line));
}

const RAISE = "; raise version in the manifest, build, and deploy --sandbox --upgrade again";
// A deploy the plan refused leaves its upload in the sandbox, so a fix under the same version is other content there.
const STARTS_OVER = "; deploy --sandbox --replace starts over in a new sandbox, which holds no earlier upload";
// AgentFlow's refusals of a version the sandbox already holds, or one not above it.
const HELD = /^APP_(PACKAGE_VERSION_EXISTS|VERSION_NOT_NEWER)$/;

export async function deploySandbox(values: Values, io: Io): Promise<Outcome> {
  if (values["parameters"] !== undefined || values["decisions"] !== undefined) {
    usage("deploy --sandbox takes its answers from sandbox.json (install.parameters and install.decisions), not --parameters or --decisions");
  }
  if (values["wait"]) usage("deploy --sandbox always waits; drop --wait");
  if (values["upgrade"] && values["replace"]) usage("--upgrade keeps the recorded sandbox and --replace deletes it: pass one of them");
  const json = values["json"] === true;
  const say: Say = (stream, line) => {
    if (!json) stream.write(`${line}\n`);
  };
  refuseTracked(io.cwd);
  if (values["upgrade"]) return upgradeSandbox(values, io, say);
  const replace = values["replace"] === true;
  const spec = readSpec(io.cwd);
  requireValidSpec(spec);
  const platform = parentPlatform(values, io);
  const previous = readState(io.cwd);
  if (previous) {
    learn(io, previous);
    if (platform.root !== previous.url) throw madeElsewhere(previous, platform.root, replace ? "replace" : "install into");
  }
  const sealed = await sealedBytes(values, io, (line) => say(io.stdout, line));
  const dependencies = readDependencies(spec, io.cwd);
  if (stringFlag(values, "file") === undefined) {
    for (const line of requireParametersFit(spec, io.cwd)) say(io.stderr, `warning: ${line}`);
    for (const line of requireFieldSecurityFits(spec, io.cwd)) say(io.stderr, `warning: ${line}`);
  }
  const recorded = previous && !replace ? await reusableRecorded(platform, io, previous, spec, sealed, say) : undefined;
  const warnings = await warnAboutSigning(platform, io, sealed.bytes, say);
  const upload = {
    bytes: sealed.bytes,
    fileName: sealed.fileName,
    dependencies,
    fieldSecurity: fieldSecurityOf(spec),
    roleAppPermissions: declaresRoleAppPermissions(spec),
  };
  if (recorded) {
    say(io.stdout, `installing into sandbox ${recorded.name} (${recorded.id})`);
    try {
      return await installInto(platform, io, recorded, upload, values, say, warnings);
    } catch (error) {
      if (!(error instanceof CliError && error.code === "APP_PACKAGE_VERSION_EXISTS")) throw error;
      throw new CliError(error.code, `${error.message}${STARTS_OVER}`, error.files);
    }
  }
  const request = { name: defaultName(io.cwd), spec: serverSpec(spec), secrets: readSecrets(spec, io) };
  const state = await makeInPlaceOf(platform, io, replace ? previous : null, request, say);
  return installInto(platform, io, state, upload, values, say, warnings);
}

function specIfAny(cwd: string): SandboxSpec | undefined {
  try {
    return readSpec(cwd);
  } catch (error) {
    if (error instanceof CliError && error.code === "SANDBOX_SPEC_MISSING") return undefined;
    throw error;
  }
}

// The recorded sandbox keeps what was set by hand in it, and the answers AgentFlow resolved when it was made.
async function upgradeSandbox(values: Values, io: Io, say: Say): Promise<Outcome> {
  const state = requireState(io.cwd);
  learn(io, state);
  const { bytes, fileName } = await sealedBytes(values, io, (line) => say(io.stdout, line));
  const spec = specIfAny(io.cwd);
  // field_security is applied as sandbox.json says it now, unlike the answers recorded when the sandbox was made.
  const fieldSecurity = spec ? fieldSecurityToApply(spec, values, io, say) : undefined;
  // The dependencies sandbox.json names now; an upload of one the sandbox already holds changes nothing.
  const dependencies = spec ? readDependencies(spec, io.cwd) : [];
  const platform = parentPlatform(values, io);
  if (platform.root !== state.url) throw madeElsewhere(state, platform.root, "upgrade");
  const live = await liveness(platform, state);
  if (!live.live) {
    throw new CliError("SANDBOX_GONE", `the recorded sandbox ${state.id} is ${live.word}: deploy --sandbox without --upgrade makes a new one`, [STATE_FILE]);
  }
  if (spec) refuseChangedRoleAppPermissions(state, spec);
  if (spec && specChanged(state, spec)) {
    say(
      io.stderr,
      `warning: sandbox.json changed after sandbox ${state.name} (${state.id}) was made; this upgrade sends the answers recorded then, and deploy --sandbox --replace makes a new sandbox from it`,
    );
  }
  const warnings = await warnAboutSigning(platform, io, bytes, say);
  try {
    const roleAppPermissions = spec ? declaresRoleAppPermissions(spec) : false;
    return await installInto(platform, io, state, { bytes, fileName, dependencies, fieldSecurity, roleAppPermissions }, values, say, warnings);
  } catch (error) {
    if (!(error instanceof CliError && HELD.test(error.code))) throw error;
    throw new CliError(error.code, `${error.message}${RAISE}`, error.files);
  }
}

function fieldSecurityToApply(spec: SandboxSpec, values: Values, io: Io, say: Say): FieldSecuritySpec | undefined {
  const found = fieldSecurityProblem(spec);
  if (found) throw new CliError("SANDBOX_SPEC_INVALID", `sandbox.json: ${found.field}: ${found.message}`, ["sandbox.json"]);
  if (stringFlag(values, "file") === undefined) {
    for (const line of requireFieldSecurityFits(spec, io.cwd)) say(io.stderr, `warning: ${line}`);
  }
  return fieldSecurityOf(spec);
}

type Upload = {
  bytes: Buffer;
  fileName: string;
  dependencies: Dependency[];
  fieldSecurity?: FieldSecuritySpec;
  /** A role in sandbox.json names an app permission, which is given once the app is installed. */
  roleAppPermissions?: boolean;
};

async function installInto(
  platform: Platform,
  io: Io,
  state: SandboxState,
  { bytes, fileName, dependencies, fieldSecurity: member, roleAppPermissions }: Upload,
  values: Values,
  say: Say,
  signing: string[],
): Promise<Outcome> {
  const plan = member ? planFieldSecurity(state, member) : undefined;
  const deployKey = platform.as(state.deploy_key, "the sandbox's deploy key");
  // Each dependency goes up first, so the install finds it among the sandbox's uploads.
  const uploadedDependencies = [];
  for (const dependency of dependencies) {
    const { body } = await deployKey.postPackage("/app-packages", dependency.bytes, dependency.fileName);
    const release = releaseOf(deployKey, body);
    say(io.stdout, `uploaded dependency ${release.package_id} ${release.version}`);
    uploadedDependencies.push(release);
  }
  const carried = {
    ...(signing.length ? { signing_warnings: signing } : {}),
    ...(uploadedDependencies.length ? { dependencies: uploadedDependencies } : {}),
  };
  const uploaded = await deployKey.postPackage("/app-packages", bytes, fileName);
  const release = releaseOf(deployKey, uploaded.body);
  say(io.stdout, `uploaded ${release.package_id} ${release.version}`);
  const made = await createDeployment(deployKey, release, state.install.parameters);

  const ownerPerson = state.people[state.owner];
  if (!ownerPerson) {
    throw new CliError("DEPLOY_UNREACHABLE", `${state.url} named ${state.owner} as the sandbox's owner but gave it no token: the sandbox ${state.id} stays; check pnpm exec agentflow-app sandbox list`);
  }
  const owner = platform.as(ownerPerson.token, `the sandbox's ${state.owner}`);
  const given = isRecord(state.install.decisions) ? state.install.decisions : {};
  // An unchanged package replays the deployment it made before, which is past approval: wait on it instead.
  let approved: Record<string, unknown> = made.body;
  let warnings: string[] = [];
  try {
    if (made.status === "awaiting_approval") ({ approved, warnings } = await planAndApprove(owner, made.deployment_id, given, release.package_id, (line) => say(io.stderr, line)));
  } catch (error) {
    if (!(error instanceof CliError)) throw error;
    const stays = `the sandbox stays: sign in with pnpm exec agentflow-app sandbox open --as ${state.owner} to see its setup page`;
    // An older agentflow-app sent a dependency's answers on an upgrade, and the setup keeps an answer once planned.
    const named = [...error.message.matchAll(/APP_DECISION_UNMATCHED on \S+ of (\S+) at decisions\//g)].map((m) => m[1]);
    const other = named.find((pkg) => pkg !== release.package_id);
    const discard = other
      ? `\nanswers for ${other}, which this install does not write, stay on the setup from an earlier deploy: choose Discard this setup on that page, then run this deploy again`
      : "";
    throw new CliError(error.code, `${error.message}\n${stays}${discard}`, error.files);
  }

  for (const line of warnings) say(io.stderr, line);
  say(io.stderr, "installing; this usually takes a minute or two (300 s at most); Ctrl-C stops waiting, and the sandbox stays");
  const now = io.now ?? Date.now;
  const { deployment, stopped, stalled } = await waitFor(owner, deploymentOf(owner, approved), {
    sleep: io.sleep,
    onInterrupt: io.onInterrupt,
    progress: (line) => say(io.stderr, line),
    deadline: now() + INSTALL_WAIT_MS,
    now,
  });
  const sandbox = { id: state.id, name: state.name, expires_at: state.expires_at };
  if (stopped) {
    const note = `stopped waiting: deployment ${deployment.deployment_id} is ${statusWord(deployment.status)}; it goes on at ${deployment.approve_url}`;
    return { data: { sandbox, package: release, deployment: deployment.body, installation: null, plan_warnings: warnings, ...carried }, text: [], note, exit: 130 };
  }
  if (stalled) throw new CliError("DEPLOY_STALLED", STALLED);
  if (deployment.status !== "installed") throw new CliError("DEPLOY_FAILED", endedMessage(deployment));
  const installationId = deployment.body.installation_id;
  if (typeof installationId !== "string") throw owner.unexpected("an installed deployment without installation_id");

  const installation: Installation = {
    id: installationId,
    deployment_id: deployment.deployment_id,
    package_id: release.package_id,
    version: release.version,
    armed: [],
    objects: {},
    parameters: {},
  };
  // Through the lock and from the file as it is now: a command run meanwhile (sandbox key) may have written to it.
  const installed = `installation ${installationId} is in sandbox ${state.id}`;
  const record = async () => {
    if (!fs.existsSync(path.join(io.cwd, STATE_FILE))) {
      throw new CliError(
        "SANDBOX_STATE_MISSING",
        `${STATE_FILE} went away while this deploy installed, so nothing was recorded: ${installed}; delete it with pnpm exec agentflow-app sandbox delete --id ${state.id}, or deploy into a new sandbox`,
        [STATE_FILE],
      );
    }
    await updateState(io.cwd, (current) => {
      if (current.id !== state.id) {
        throw new CliError(
          "SANDBOX_STATE_INVALID",
          `${STATE_FILE} now names sandbox ${current.id}, written by another command while this deploy installed, so nothing was recorded: ${installed}`,
          [STATE_FILE],
        );
      }
      return { ...current, installation };
    });
  };
  await record();
  const recordObjects = async () => {
    Object.assign(installation, await objectsOf(owner, installationId));
    await record();
  };
  // Field security reads the objects, so they are recorded first and the state file names them whatever it refuses.
  // Before arming, so no run a trigger starts meets the fields unsecured or a holder without its profile.
  if (plan) await recordObjects();
  const fieldSecurity = plan ? await secureFields(owner, installation, plan) : undefined;
  // Before arming too, so a run a trigger starts finds the roles holding what sandbox.json gives them.
  const rolesGiven = roleAppPermissions ? await giveRoleAppPermissions(platform, state.id) : undefined;
  const armed = values["no-arm"] ? { armed: [] } : await arm(owner, installationId);
  installation.armed = armed.armed;
  await record();
  if (!plan) await recordObjects();

  // The deployment knows what it replaced; the state file may be behind it.
  const was = typeof deployment.body.from_version === "string" ? deployment.body.from_version : undefined;
  // A replay of a deployment that had already finished installed nothing in this run.
  const what =
    made.status === "installed"
      ? `${release.package_id} ${release.version} was already installed`
      : was === undefined
        ? `installed ${release.package_id} ${release.version}`
        : `upgraded ${release.package_id} ${was} to ${release.version}`;
  const text = [
    `${what} in sandbox ${state.name} (${state.id})`,
    ...(fieldSecurity ? [outcomeLine(fieldSecurity)] : []),
    ...(rolesGiven
      ? [`gave ${rolesGiven.length} ${rolesGiven.length === 1 ? "role its" : "roles their"} app permissions from sandbox.json`]
      : []),
    values["no-arm"] ? "not armed (--no-arm)" : armed.refused ? "not armed: AgentFlow refused, as stderr says" : `armed ${armed.armed.length} triggers`,
  ];
  const installedBefore = was !== undefined || made.status === "installed";
  const retired = installedBefore ? await retiredKeysIfListed(owner, installationId, (line) => say(io.stderr, line)) : undefined;
  if (retired?.length) {
    const one = retired.length === 1;
    text.push(
      `${retired.length} ${one ? "object" : "objects"} that ${release.package_id} retired ${one ? "stays" : "stay"} installed as deprecated: ${retired.join(", ")}`,
      `remove each on the installed app's page, signed in as the owner (pnpm exec agentflow-app sandbox open --as ${state.owner}): ${state.url}/admin/apps/installed/${installationId}`,
    );
  }
  return {
    data: {
      sandbox,
      package: release,
      deployment: deployment.body,
      installation,
      ...(fieldSecurity ? { field_security: fieldSecurity } : {}),
      ...(rolesGiven ? { role_app_permissions: rolesGiven } : {}),
      ...(retired ? { retired } : {}),
      plan_warnings: warnings,
      ...carried,
    },
    text,
    ...(armed.refused ? { note: armed.refused, exit: 1 } : {}),
  };
}

async function retiredKeysIfListed(owner: Platform, installationId: string, warn: (line: string) => void): Promise<string[] | undefined> {
  try {
    const { body } = await owner.get(`/app-installations/${encodeURIComponent(installationId)}/retired`);
    if (!Array.isArray(body.objects)) throw owner.unexpected("a retired answer without objects");
    return body.objects.flatMap((item) => (isRecord(item) && typeof item.logical_key === "string" ? [item.logical_key] : []));
  } catch (error) {
    if (!(error instanceof CliError)) throw error;
    if (!(error instanceof Refusal && error.code === "ROUTE_NOT_FOUND")) warn(`warning: could not list the objects the package retired: ${error.message}`);
    return undefined;
  }
}

/** What the route answered for each role sandbox.json gives an app permission. */
type GivenRole = { name: string; role_id: string; app_permissions: string[]; added: string[] };

// The parent's key gives what the sandbox recorded at create; a repeat changes nothing.
async function giveRoleAppPermissions(platform: Platform, sandboxId: string): Promise<GivenRole[]> {
  let body: Record<string, unknown>;
  try {
    ({ body } = await platform.postJson(`/sandboxes/${sandboxId}/role-app-permissions`, {}));
  } catch (error) {
    if (error instanceof Refusal && error.status === 404 && error.code === "ROUTE_NOT_FOUND") {
      throw new CliError(
        "SANDBOX_ROLE_APP_PERMISSIONS_UNSUPPORTED",
        "this AgentFlow does not give sandbox roles an app's permissions: upgrade it, or drop app_permissions from the roles in sandbox.json",
      );
    }
    throw error;
  }
  if (!Array.isArray(body.roles)) throw platform.unexpected("an answer without roles");
  return body.roles as GivenRole[];
}
