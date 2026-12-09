import path from "node:path";
import { checkConfigVersion, SDK_VERSION } from "./config-version.js";
import { at, isObject, readJson, refuse } from "./core.js";
import { CONFIG_MEMBERS } from "./members.js";

export const MANIFEST_MEMBERS = CONFIG_MEMBERS.manifest!.filter((key) => key !== "configVersion");
const ADDED_MEMBERS = new Set(CONFIG_MEMBERS.manifest_added);
export const OPTIONAL_MEMBERS = new Set(CONFIG_MEMBERS.manifest_optional);

const UI_CONTRACTS = [1, 2, 3, 4, 5, 6, 7];

export function checkUiMember(ui: unknown): void {
  const where = "package-manifest.json";
  if (!isObject(ui)) refuse(where, "/ui", "must be an object");
  if (ui.kind !== "module") refuse(where, "/ui/kind", "must be module");
  if (!UI_CONTRACTS.includes(ui.contract as number)) refuse(where, "/ui/contract", `one of ${UI_CONTRACTS.join(", ")}`);
}

// Following a run rides `follow` on the event stream, which AgentFlow has from this month. Contract 7 is the
// contract of `host.realtime.followRun` and takes no month of its own, so the build warns rather than raises.
export const RUN_FOLLOW_PLATFORM = "2028.01";

export function uiContractWarnings(source: Record<string, unknown>): string[] {
  const ui = source.ui as { contract?: unknown } | undefined;
  const month = source.minPlatformVersion;
  if (ui?.contract !== 7 || typeof month !== "string" || month >= RUN_FOLLOW_PLATFORM) return [];
  return [
    `ui.contract 7 is the contract of host.realtime.followRun, which needs AgentFlow ${RUN_FOLLOW_PLATFORM}: set minPlatformVersion in package-manifest.json to ${RUN_FOLLOW_PLATFORM}, not ${month}`,
  ];
}

// The first platform month whose builds let a trigger and a Message step name a set of connections, which a
// `multiple` connection parameter holds. An older build's `Parameter` denies unknown members, so it refuses a manifest
// that declares `multiple` with PACKAGE_MANIFEST_INVALID, which names the member but not the cause; on a build from
// before this month the month makes that refusal a clear PLATFORM_TOO_OLD.
export const CONNECTION_SET_PLATFORM = "2028.02";

export interface ManifestParameter {
  key: string;
  type: string;
  category?: string;
  multiple?: boolean;
}

// Whether a parameter holds a set of connections.
export const usesConnectionSet = (parameters: readonly ManifestParameter[]): boolean => parameters.some((p) => p.multiple === true);

// AgentFlow writes `multiple` only when it is true, and only a connection parameter holds a set.
function checkMultiple(parameters: unknown): void {
  if (!Array.isArray(parameters)) return;
  parameters.forEach((parameter, i) => {
    if (!isObject(parameter) || !("multiple" in parameter)) return;
    const pointer = at(at("/parameters", i), "multiple");
    if (parameter.multiple !== true) refuse("package-manifest.json", pointer, "write multiple: true, or leave it out");
    if (parameter.type !== "connection_ref") refuse("package-manifest.json", pointer, "only a connection_ref parameter holds a set");
  });
}

export function manifestSource(configDir: string): Record<string, unknown> & { parameters: ManifestParameter[] } {
  const where = "package-manifest.json";
  const source = readJson(path.join(configDir, where));
  checkConfigVersion(source, SDK_VERSION);
  delete source.configVersion;
  if ("mcp" in source) refuse(where, at("", "mcp"), "mcp is no longer a manifest member: set tool_enabled on a workflow to ship it switched on as a tool");
  for (const key of Object.keys(source)) {
    if (!MANIFEST_MEMBERS.includes(key) || ADDED_MEMBERS.has(key)) refuse(where, at("", key), "a member the builder does not take from here");
  }
  for (const key of MANIFEST_MEMBERS) {
    if (!ADDED_MEMBERS.has(key) && !OPTIONAL_MEMBERS.has(key) && !(key in source)) refuse(where, at("", key), "missing");
  }
  // An installed app with no audience opens to nobody, and no admin can open it: it needs a group, permissions or both.
  if (!("audience" in source) && !("audiencePermissions" in source)) {
    refuse(where, at("", "audience"), "missing: name a group parameter, or list the package's permissions whose holders may open the app in audiencePermissions");
  }
  if ("ui" in source) checkUiMember(source.ui);
  checkMultiple(source.parameters);
  return source;
}
