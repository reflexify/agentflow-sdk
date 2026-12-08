import { CliError } from "../errors.js";
import { Refusal, type Platform } from "../platform.js";
import { STATE_FILE, type SandboxState } from "./state.js";

export const madeElsewhere = (state: SandboxState, root: string, verb: string): CliError =>
  new CliError(
    "SANDBOX_ELSEWHERE",
    `${STATE_FILE} names a sandbox made on ${state.url}, not ${root}: set AGENTFLOW_URL to ${state.url} to ${verb} it; to start over on ${root}, first run sandbox delete with AGENTFLOW_URL=${state.url}`,
    [STATE_FILE],
  );

// AgentFlow answers 404 to a key of another organization, or of a sandbox, too, so the sandbox's own deploy key decides
// whether it is gone, and only its 401 says so: reading a live one as gone would replace the state file that holds its tokens.
export async function requireGone(platform: Platform, state: SandboxState): Promise<void> {
  try {
    await platform.as(state.deploy_key, "the sandbox's deploy key").get("/caller");
  } catch (error) {
    if (error instanceof Refusal && error.status === 401) return;
    throw error;
  }
  throw new CliError(
    "SANDBOX_KEY_MISMATCH",
    `AGENTFLOW_SANDBOX_KEY sees no sandbox ${state.name} (${state.id}), but the sandbox's own deploy key still works, so AGENTFLOW_SANDBOX_KEY is not a key of the organization that made it (it is another organization's, or a sandbox's own): set AGENTFLOW_SANDBOX_KEY to a key of the organization that made the sandbox; ${STATE_FILE} stays, with the sandbox's tokens`,
    [STATE_FILE],
  );
}

// ROUTE_NOT_FOUND is a deployment without sandboxes, not an answer about this one.
export const unseen = (error: unknown): boolean => error instanceof Refusal && error.status === 404 && error.code !== "ROUTE_NOT_FOUND";

export type Liveness = { live: true } | { live: false; word: string };

// Only deleted, purged or a refused deploy key prove the sandbox gone. Any other state, a later AgentFlow's included,
// stops the command, so the file that holds the sandbox's tokens stays.
export async function liveness(platform: Platform, state: SandboxState): Promise<Liveness> {
  let word: unknown;
  try {
    ({ state: word } = (await platform.get(`/sandboxes/${encodeURIComponent(state.id)}`)).body);
  } catch (error) {
    if (!unseen(error)) throw error;
    await requireGone(platform, state);
    return { live: false, word: "gone" };
  }
  if (word === "live") return { live: true };
  if (word === "deleted" || word === "purged") return { live: false, word };
  throw new CliError(
    "DEPLOY_UNREACHABLE",
    `${platform.root} answers sandbox ${state.id}'s state as ${JSON.stringify(word ?? null)}, not live, deleted or purged, which this agentflow-app knows: upgrade @reflexify/agentflow-app-builder; ${STATE_FILE} stays, with the sandbox's tokens`,
    [STATE_FILE],
  );
}
