import fs from "node:fs";
import path from "node:path";
import { stringFlag, type Handler } from "../command.js";
import { CliError } from "../errors.js";
import { readPayloadDir } from "../seal/payload.js";
import { generateTypes, payloadObjects } from "./generate.js";

export const TYPES_OUT = "src/generated/app.ts";

export function readPackageDir(cwd: string): Map<string, Buffer> {
  try {
    return readPayloadDir(path.join(cwd, "package"));
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT" || code === "ENOTDIR") {
      throw new CliError("PACKAGE_MISSING", `no package/ in ${cwd}: run pnpm build first`);
    }
    throw error;
  }
}

function readIfThere(file: string): string | undefined {
  try {
    return fs.readFileSync(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export const typesCommand: Handler = async (values, io) => {
  const { manifest, objects } = payloadObjects(readPackageDir(io.cwd));
  const text = generateTypes(manifest, objects);
  const file = path.resolve(io.cwd, stringFlag(values, "out") ?? TYPES_OUT);
  const shown = path.relative(io.cwd, file).split(path.sep).join("/");
  // A Windows checkout with core.autocrlf writes CRLF; the file is the same text either way.
  const current = readIfThere(file)?.replace(/\r\n/g, "\n");
  if (values["check"]) {
    if (current === undefined) {
      throw new CliError(
        "TYPES_STALE",
        `${shown} does not exist: run pnpm exec agentflow-app types to write it, or leave types --check out of a project whose code does not import it`,
        [shown],
      );
    }
    if (current !== text) {
      throw new CliError("TYPES_STALE", `${shown} is not what package/ generates: run pnpm exec agentflow-app types`, [shown]);
    }
    return { data: { file: shown, changed: false }, text: [`${shown} matches package/`] };
  }
  if (current === text) return { data: { file: shown, changed: false }, text: [`unchanged: ${shown}`] };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return { data: { file: shown, changed: true }, text: [`wrote ${shown}`] };
};
