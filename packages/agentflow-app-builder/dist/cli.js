import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { Writable } from "node:stream";
import { envOf, stringFlag, usage, UsageError } from "./command.js";
import { sandboxCommand } from "./sandbox/commands.js";
import { readPackageDir, typesCommand } from "./types/command.js";
import { buildApp } from "./app.js";
import { emptyUiWarnings, requireFresh, requireSameValues, requireUiEntry } from "./package-checks.js";
import { deploySandbox } from "./sandbox/deploy.js";
import { CliError, SealError } from "./errors.js";
import { convertDraft } from "./draft/convert.js";
import { initProject } from "./init.js";
import { findKey, keygen, readKeyFile } from "./seal/keys.js";
import { causeFirst, isRecord, OFFLINE_CHECKS, Platform, problemLine } from "./platform.js";
import { blocksApproval, createDeployment, endedMessage, keepsRunningLine, lastFailed, planFindingLines, planFindingsOf, previousLine, problemOf, progressLine, readSealed, releaseOf, sealedFile, SETTLED, statusWord, waitFor, } from "./deploy.js";
import { statusCommand } from "./status.js";
import { publishCommand, withdrawCommand } from "./catalog.js";
import { readPayloadDir } from "./seal/payload.js";
import { sealAgainst, sign } from "./seal/seal.js";
import { writeStoredZip } from "./seal/zip.js";
import { sayArchiveSigningWarnings, signingWarnings } from "./signing-check.js";
export const COMMANDS = {
    init: ["--prefix", "--key", "--no-ui", "--no-site", "--from", "--json"],
    build: ["--check", "--values", "--json"],
    keygen: ["--key-id", "--out", "--json"],
    seal: ["--key", "--key-id", "--out", "--json"],
    lint: ["--url", "--json"],
    publish: ["--file", "--url", "--json"],
    withdraw: ["--reason", "--url", "--json"],
    deploy: ["--file", "--parameters", "--decisions", "--wait", "--sandbox", "--upgrade", "--replace", "--no-arm", "--url", "--json"],
    sandbox: [
        "--name", "--ttl-days", "--id", "--as", "--connection", "--stream", "--file", "--from", "--to", "--thread-key", "--text",
        "--verified-email", "--verified-phone", "--capture", "--page", "--release", "--choice", "--place", "--place-id", "--sender-kind", "--linked-user", "--no-linked-user", "--follow", "--external-ref", "--status", "--trigger", "--principal", "--url", "--json",
    ],
    types: ["--out", "--check", "--json"],
    status: ["--url", "--json"],
};
export const ERROR_CODES = [
    "USAGE", "APP_FILE_MISSING", "APP_FILE_INVALID", "CONFIG_VERSION_MISSING", "CONFIG_VERSION_UNKNOWN",
    "BUILD_REFUSED", "PACKAGE_STALE", "PACKAGE_DIFFERS", "PACKAGE_MISSING", "UI_TOOL_MISSING", "UI_BUILD_FAILED", "UI_ENTRY_MISSING", "UI_ENTRY_INVALID",
    "UI_FILE_TYPE", "KEY_EXISTS", "KEY_MISSING", "KEY_AMBIGUOUS", "KEY_PERMISSIONS", "KEY_INVALID", "KEY_ID_INVALID",
    "SEAL_FILE_UNLISTED", "SEAL_PATH_INVALID", "SEAL_MANIFEST_MISSING", "SEAL_MANIFEST_INVALID", "SEAL_VERSION_INVALID",
    "SEAL_JSON_INVALID", "SEAL_LIMIT_EXCEEDED", "SEAL_ARCHIVE_INVALID", "SEAL_OUT_EXISTS", "INIT_DIR_NOT_EMPTY",
    "INIT_NAME_INVALID", "INIT_DIR_UNWRITABLE", "INIT_STARTER_INVALID", "DRAFT_INVALID", "DRAFT_UNSUPPORTED", "DRAFT_REBUILD_DIFFERS",
    "DEPLOY_NOT_CONFIGURED", "DEPLOY_UNREACHABLE", "SEAL_MISSING", "DEPLOY_FAILED", "SANDBOX_SPEC_MISSING", "SANDBOX_SPEC_INVALID", "SANDBOX_SECRET_MISSING",
    "SANDBOX_STATE_TRACKED", "SANDBOX_STATE_MISSING", "SANDBOX_STATE_INVALID", "SANDBOX_OPEN_FAILED", "DEPLOY_STALLED", "DEPLOY_NOT_APPROVABLE",
    "SANDBOX_GONE", "SANDBOX_ELSEWHERE", "SANDBOX_HOLDS_PACKAGE", "SANDBOX_SPEC_CHANGED", "SANDBOX_KEY_MISMATCH", "SANDBOX_FIELD_SECURITY_UNSUPPORTED", "SANDBOX_KEY_UNSUPPORTED",
    "SANDBOX_EXTEND_UNSUPPORTED", "SANDBOX_NOT_LIVE", "SANDBOX_ROLE_APP_PERMISSIONS_UNSUPPORTED", "SANDBOX_ROLE_APP_PERMISSIONS_CHANGED",
    "SANDBOX_CHAT_FILES_UNSUPPORTED",
    "TYPES_STALE", "INTERNAL",
];
export const USAGE = `Usage: agentflow-app <command> [options]

Commands:
  init <dir> --prefix <prefix> [--key <key>] [--no-ui] [--no-site]
                                      start an app in <dir> from the starter; the key defaults to the folder's name
  init <dir> --from <draft.zip>       start an app in <dir> from a draft downloaded from Admin → Apps → Pack; it takes
                                      no other flag, since the draft holds the package id and its module
  build [--check]                     write package/ from the app's config; --check only compares
  build --check --values              compare as JSON values, member order aside, as when rewriting a converted workflow
  keygen --key-id <id> [--out <file>] make a signing key (default keys/<id>.pem) and print where it is
  seal [--key <file>] [--key-id <id>] [--out <dir>]
                                      sign package/ into <out>/<package>-<version>.afpkg (default dist-app/)
  lint [--url <url>]                  send package/ to AgentFlow and print the problems it finds
  deploy [--file <afpkg>] [--parameters <file>] [--decisions <file>] [--wait] [--url <url>]
                                      upload the sealed package and ask for it to be installed; an admin approves.
                                      --parameters answers the manifest's parameters by key; --decisions may only
                                      decline grants: {"grants": {"<package>": {"<grant key>": "declined"}}}
  deploy --sandbox [--file <afpkg>] [--no-arm]
                                      install the package as its owner into the sandbox .agentflow/sandbox.json records,
                                      or into a new one from sandbox.json when there is none or it is gone (sealing
                                      package/ for you without --file), wait, secure the fields and save the profiles
                                      sandbox.json's field_security names, and arm its triggers unless --no-arm.
                                      Uploads sandbox.json's dependencies first. Deletes nothing: refuses a sandbox that
                                      holds the package already, or that a changed sandbox.json no longer describes
                                      (a change to field_security alone does not count)
  deploy --sandbox --upgrade [--file <afpkg>] [--no-arm]
                                      install a new version into the recorded sandbox, keeping its records and
                                      settings; it sends the answers recorded when the sandbox was made, and applies
                                      field_security as sandbox.json says it now. Raise version first, unless only
                                      field_security changed. Then lists the objects the package retired that stay
                                      installed as deprecated
  deploy --sandbox --replace [--file <afpkg>] [--no-arm]
                                      delete the recorded sandbox, naming it, then install into a new one from sandbox.json
  publish [file] [--file <path>] [--url <url>] [--json]
                                      publish a sealed package to the deployment's app catalog. Needs app_catalog.publish.
  withdraw <prefix>/<slug>@<version> --reason <text> [--url <url>] [--json]
                                      withdraw a version you published. Installations keep running; new setups cannot choose it.
  sandbox check                       check sandbox.json without calling AgentFlow
  sandbox create [--name <name>] [--ttl-days <n>]
                                      make a sandbox from sandbox.json; its keys go to .agentflow/sandbox.json
  sandbox list                        list your organization's live sandboxes
  sandbox open --as <handle>          sign in to the sandbox in your browser as one of its people
  sandbox mail-in --connection <key> --file <message.json>
                                      deliver the message in the file to the sandbox's loopback connection <key>
  sandbox mail-out --connection <key> list what the sandbox's loopback connection <key> sent, newest first
  sandbox message-in --connection <key> --from <sender> [--to <address>] [--thread-key <key>] [--text <text>]
                     [--verified-email <address>] [--verified-phone <number>] [--file <path>]...
                     [--place <direct|channel>] [--place-id <id>] [--sender-kind <member|guest>]
                     [--linked-user <user id> | --no-linked-user]
                                      deliver a message to the sandbox's loopback connection <key> with a channel, on
                                      the thread <key> names (the sender's own when absent); --to is the business
                                      address it was sent to, --verified-email and --verified-phone mark the sender
                                      verified by that address or number, and each --file is attached; --place,
                                      --place-id and --sender-kind say where in a chat app the message is written, and
                                      by whom, when the connection's channel is a chat app's, such as slack; there
                                      --linked-user links the sender's account to that person of the sandbox, which is
                                      what verifies a sender in a chat app, and --no-linked-user removes the link
  sandbox message-in --connection <key> [--from <sender>] [--thread-key <key>] --choice <message id>:<key>
                                      press a choice of a question message-out lists: as --from on a loopback connection,
                                      as the visitor of the thread key on a chat connection
  sandbox message-in --connection <key> [--text <text>] [--file <path> [--capture [--page <path>] [--release <release>]]]
                     [--thread-key <key>] [--verified-email <address>]
                                      write as a visitor on the sandbox's chat connection <key>, in the chat this folder
                                      keeps for the thread key (default when absent), opening one first when it has none
                                      or it ended; the words, one file, or both; --capture sends the picture as a captured
                                      screen, on the page --page names (/ when absent) of the site's --release;
                                      --verified-email signs in the visitor with that address as the site would
  sandbox message-out --connection <key>
                                      list what Message steps sent on the sandbox's loopback connection <key> with a
                                      channel, newest first, and the choices each offers
  sandbox message-out --connection <key> [--thread-key <key>] [--follow]
                                      print the chats message-in opened on the sandbox's chat connection <key>, or the one
                                      --thread-key names, oldest first; --follow prints the thread's stream (default when
                                      absent) as it comes, until the chat closes
  sandbox records-in --connection <key> --stream <stream> --file <records.json>
                                      record the file's ERP records on the sandbox's sandbox_erp connection <key>
  sandbox records-out --connection <key>
                                      list the bills apps wrote to the sandbox's sandbox_erp connection <key>, oldest first
  sandbox record-status --connection <key> --external-ref <ref> --status <status>
                                      set the status the bill written under <ref> reads back with: draft, posted or cancelled
  sandbox record-remove --connection <key> --external-ref <ref>
                                      remove the bill written under <ref>, so a read of it finds nothing and the next write
                                      makes a new draft
  sandbox fire --trigger <key>        fire the schedule trigger <key> now, as its cron would; its next occurrence stays
  sandbox key --principal <key>       issue the declared principal <key> a fresh afk_ key; the earlier ones stop working
  sandbox extend [--ttl-days <n>] [--id <id>]
                                      push the sandbox's expiry to at least <n> days from now (7 by default, 30 at most); never earlier
  sandbox delete [--id <id>]          delete the sandbox in .agentflow/sandbox.json, or the one named
  types [--out <file>] [--check]      write TypeScript for the package's objects (default src/generated/app.ts); --check only compares
  status [--url <url>]                show this package's newest deployments and this folder's sandbox; reads only

lint, deploy, status, publish and withdraw read AGENTFLOW_URL (the address you open AgentFlow at; --url overrides it) and AGENTFLOW_TOKEN
(a service principal's key). sandbox and deploy --sandbox read AGENTFLOW_SANDBOX_KEY instead. No key is printed.

Every command takes --json: one JSON value on stdout, an error as {"error":{"code","message"}}.
Exit codes: 0 done, 1 refused (lint: problems found; status: the newest deployment failed; deploy --wait: failed, cancelled or not approvable; deploy --sandbox: also
stalled or not armed), 2 usage error, 130 deploy --wait or --sandbox stopped by Ctrl-C (the deployment stays).`;
// One command's forms in USAGE, each with its continuation lines.
function commandForms(command) {
    const lines = USAGE.split("\n");
    const first = lines.indexOf("Commands:") + 1;
    const last = lines.indexOf("", first);
    const forms = [];
    let keep = false;
    for (const line of lines.slice(first, last)) {
        if (/^ {2}\S/.test(line))
            keep = line.trim().split(/\s+/)[0] === command;
        if (keep)
            forms.push(line);
    }
    return forms;
}
// One command's lines of USAGE (each form with its continuation lines), then what applies to every command, so
// `<command> --help` prints that command's flags and not the whole list.
export function commandUsage(command) {
    const forms = commandForms(command);
    const notes = USAGE.slice(USAGE.indexOf("\n\n", USAGE.indexOf("Commands:")) + 2).split("\n\n");
    const networked = ["lint", "deploy", "status", "publish", "withdraw", "sandbox"].includes(command);
    const kept = notes.filter((note) => networked || !note.includes("AGENTFLOW_URL"));
    return [`Usage: agentflow-app ${command} [options]`, "", ...forms, "", ...kept.join("\n\n").split("\n")].join("\n");
}
const BOOLEAN_FLAGS = new Set(["--check", "--values", "--json", "--no-ui", "--no-site", "--wait", "--sandbox", "--upgrade", "--replace", "--no-arm", "--no-linked-user", "--follow", "--capture"]);
// Flags a command takes more than once: sandbox message-in's --file, one per attachment. The sandbox's other actions take
// one --file and refuse a second.
const REPEATED_FLAGS = { sandbox: ["--file"] };
function toRefusal(error) {
    if (error instanceof CliError) {
        return { code: error.code, message: error.message, ...(error.files ? { files: error.files } : {}) };
    }
    const message = error instanceof Error ? error.message : String(error);
    const refusal = error instanceof Error && (error.constructor === Error || error.constructor === SyntaxError);
    const system = error instanceof Error && typeof error.code === "string";
    if (refusal && !system)
        return { code: "BUILD_REFUSED", message };
    const stack = process.env.AGENTFLOW_APP_DEBUG === "1" && error instanceof Error && error.stack ? `\n${error.stack}` : "";
    return { code: "INTERNAL", message: `${message}${stack}` };
}
const FILE_ERRORS = {
    ENOENT: "no such file or folder",
    ENOTDIR: "not a folder",
    EISDIR: "is a folder, not a file",
    EACCES: "permission denied",
    EPERM: "permission denied",
};
// A file or folder the build needs and cannot read is the app's fault, not the builder's.
function refuseFileError(error) {
    const { code, path: file } = error;
    if (typeof code === "string" && typeof file === "string" && Object.hasOwn(FILE_ERRORS, code)) {
        throw new CliError("BUILD_REFUSED", `${file}: ${FILE_ERRORS[code]}`, [file]);
    }
    throw error;
}
const build = async (values, io) => {
    try {
        return await buildOutcome(values, io);
    }
    catch (error) {
        return refuseFileError(error);
    }
};
const buildOutcome = async (values, io) => {
    if (values["values"] && !values["check"])
        usage("--values goes with --check: agentflow-app build --check --values");
    if (values["values"]) {
        await requireSameValues(io.cwd);
        return { data: { stale: [], missing: [], extra: [] }, text: ["package/ holds the values the config builds"] };
    }
    if (values["check"]) {
        await requireFresh(io.cwd);
        return { data: { stale: [], missing: [], extra: [] }, text: ["package/ matches the config"] };
    }
    const built = await buildApp(io.cwd);
    const { files, ui, platform } = built;
    const packageDir = path.join(io.cwd, "package");
    const warnings = [...built.warnings, ...emptyUiWarnings((rel) => readIfFile(path.join(packageDir, rel)))];
    return {
        data: { files, ui, ...(platform !== undefined ? { platform } : {}), ...(warnings.length ? { warnings } : {}) },
        text: [`wrote ${files} package files`, ...(platform !== undefined ? [platform] : []), `ui: ${ui}`],
        ...warned(warnings),
    };
};
const warned = (warnings) => warnings.length ? { note: warnings.map((line) => `warning: ${line}`).join("\n") } : {};
const readIfFile = (file) => (fs.existsSync(file) && fs.statSync(file).isFile() ? fs.readFileSync(file) : undefined);
// Why each of init's own flags has no place beside --from.
const FROM_DRAFT_REFUSES = {
    prefix: "the draft holds the package id",
    key: "the draft holds the package id",
    "no-ui": "the draft holds its module, if any: remove it after converting (the from-draft skill, \"The prebuilt UI module\")",
    "no-site": "a converted project has no site",
};
// The names the install claims, so they can be checked against the organization's before the first deploy.
function namesLine({ workflows, agents }) {
    const list = (names) => names.map((name) => JSON.stringify(name)).join(", ");
    const kinds = [...(workflows.length ? [`workflows ${list(workflows)}`] : []), ...(agents.length ? [`agents ${list(agents)}`] : [])];
    if (!kinds.length)
        return [];
    return [`names: ${kinds.join("; ")}. The install is refused (APP_NAME_HELD) while a workflow or agent of the organization has one of them, whatever the case and archived ones included: rename one of the two first`];
}
const initFromDraft = async (from, values, io, positionals) => {
    const taken = Object.keys(FROM_DRAFT_REFUSES).filter((flag) => values[flag] !== undefined);
    if (taken.length)
        usage(`init --from takes no ${taken.map((f) => `--${f}`).join(", ")}: ${[...new Set(taken.map((f) => FROM_DRAFT_REFUSES[f]))].join("; ")}`);
    const [dir] = positionals;
    if (dir === undefined)
        usage("init --from needs a folder: agentflow-app init <dir> --from <draft.zip>");
    const file = path.resolve(io.cwd, from);
    let bytes;
    try {
        bytes = fs.readFileSync(file);
    }
    catch (error) {
        throw new CliError("DRAFT_INVALID", `${file}: cannot read it (${error.code ?? "error"})`, [file]);
    }
    const made = await convertDraft(bytes, path.resolve(io.cwd, dir));
    const { warnings, ...data } = made;
    return {
        data: warnings.length ? { ...data, warnings } : data,
        ...warned(warnings),
        text: [`created ${made.dir} from ${file} (${made.files} files)`, ...namesLine(made.names), `next: cd ${dir} && pnpm install && pnpm build && pnpm check`],
    };
};
const initCommand = async (values, io, positionals) => {
    const from = stringFlag(values, "from");
    if (from !== undefined)
        return initFromDraft(from, values, io, positionals);
    const [dir] = positionals;
    if (dir === undefined)
        usage("init needs a folder: agentflow-app init <dir> --prefix <prefix>");
    const prefix = stringFlag(values, "prefix");
    if (prefix === undefined)
        usage("init needs --prefix <prefix>, the publisher's prefix in the package id");
    const named = stringFlag(values, "key");
    const key = named ?? path.basename(path.resolve(io.cwd, dir));
    const made = await initProject(path.resolve(io.cwd, dir), {
        prefix: prefix,
        key,
        keyFromFolder: named === undefined,
        ui: !values["no-ui"],
        site: !values["no-site"],
    });
    return {
        data: made,
        text: [`created ${made.dir} for package ${made.id}`, `next: cd ${dir} && pnpm install && pnpm build`],
    };
};
const keygenCommand = async (values, io) => {
    const keyId = stringFlag(values, "key-id");
    if (keyId === undefined)
        usage("keygen needs --key-id <id>");
    const out = path.resolve(io.cwd, stringFlag(values, "out") ?? path.join("keys", `${keyId}.pem`));
    const made = keygen(keyId, out);
    return {
        data: { file: made.file, key_id: made.keyId },
        text: [
            `wrote ${made.file}`,
            `key id: ${made.keyId}`,
            "the key is secret: never commit, paste or print it (init's .gitignore ignores keys/); the id is not secret",
        ],
    };
};
const seal = async (values, io) => {
    const keyFile = stringFlag(values, "key") ? path.resolve(io.cwd, stringFlag(values, "key")) : findKey(path.join(io.cwd, "keys"));
    const keyId = stringFlag(values, "key-id") ?? path.basename(keyFile, path.extname(keyFile));
    const key = readKeyFile(keyFile, keyId);
    const files = readPackageDir(io.cwd);
    const sealed = sign(files, key);
    requireUiEntry(files);
    const outDir = path.resolve(io.cwd, stringFlag(values, "out") ?? "dist-app");
    const file = path.join(outDir, sealed.fileName);
    fs.mkdirSync(outDir, { recursive: true });
    let unchanged = false;
    try {
        fs.writeFileSync(file, sealed.bytes, { flag: "wx" });
    }
    catch (error) {
        if (error.code !== "EEXIST")
            throw error;
        const existing = fs.readFileSync(file);
        const against = existing.equals(sealed.bytes) ? "same" : sealAgainst(existing, sealed.bytes);
        if (against === "resigned") {
            throw new SealError("SEAL_OUT_EXISTS", `${file} holds this package sealed by another key: delete ${file} and seal again (AgentFlow takes the same package signed by another key under one version)`, [file]);
        }
        if (against === "different") {
            throw new SealError("SEAL_OUT_EXISTS", `${file} exists with other contents: raise version in config/package-manifest.json; if that version never reached a deployment or the catalog, or every upload of it was deleted (an admin's Packages page; a sandbox's with deploy --sandbox --replace), delete ${file} and seal again`, [file]);
        }
        unchanged = true;
    }
    const warnings = emptyUiWarnings((rel) => files.get(rel));
    const data = { file, package_id: sealed.id, version: sealed.version, digest: sealed.digest, signer: sealed.signer, unchanged, ...(warnings.length ? { warnings } : {}) };
    const text = [`${unchanged ? "unchanged:" : "sealed"} ${file}`, `package ${sealed.id} ${sealed.version}`, `digest ${sealed.digest}`, `signer ${sealed.signer}`];
    return { data, text, ...warned(warnings) };
};
const lintCommand = async (values, io) => {
    const platform = Platform.configure(envOf(io), stringFlag(values, "url"), "AGENTFLOW_TOKEN", OFFLINE_CHECKS);
    try {
        await requireFresh(io.cwd);
    }
    catch (error) {
        refuseFileError(error);
    }
    const files = readPayloadDir(path.join(io.cwd, "package"));
    const zip = writeStoredZip([...files].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    const { body } = await platform.postPackage("/app-packages/lint", zip, "package.zip");
    if (!Array.isArray(body.problems))
        throw platform.unexpected("a lint answer without problems");
    const version = typeof body.platform_version === "string" ? body.platform_version : "unknown";
    const lines = body.problems.map(problemLine);
    const advice = Array.isArray(body.warnings) ? body.warnings.map((warning) => `warning: ${problemLine(warning)}`) : [];
    const warnings = await signingWarnings(platform, files);
    if (values["json"] !== true)
        for (const line of [...advice, ...warnings])
            io.stderr.write(`${line}\n`);
    const count = lines.length === 1 ? "1 problem" : `${lines.length} problems`;
    return {
        data: warnings.length ? { ...body, signing_warnings: warnings } : body,
        text: lines.length ? [...lines, `${count} (AgentFlow ${version})`] : [`no problems (AgentFlow ${version})`],
        ...(lines.length ? { exit: 1 } : {}),
    };
};
function readJsonObject(cwd, flag, name) {
    if (flag === undefined)
        return undefined;
    const file = path.resolve(cwd, flag);
    let value;
    try {
        value = JSON.parse(fs.readFileSync(file, "utf8"));
    }
    catch (error) {
        const code = error.code;
        return usage(`${name} ${file}: ${code ? `cannot read it (${code})` : "not JSON"}`);
    }
    if (!isRecord(value))
        usage(`${name} ${file}: not a JSON object`);
    return value;
}
// A request may only narrow what an app gets, so a decisions file holds grant declines and nothing else; AgentFlow
// judges it again and has the last word.
function checkDecisions(flag, decisions) {
    if (!decisions)
        return;
    const refused = (where) => usage(`--decisions ${flag}: ${where}; it may only decline grants, as {"grants": {"<package>": {"<grant key>": "declined"}}}, and the admin who approves decides the rest`);
    for (const [member, packages] of Object.entries(decisions)) {
        if (member !== "grants")
            refused(`${member} is not a grant decline`);
        if (!isRecord(packages))
            return refused("grants is not an object");
        for (const [pkg, grants] of Object.entries(packages)) {
            if (!isRecord(grants))
                return refused(`grants.${pkg} is not an object`);
            for (const [key, decision] of Object.entries(grants)) {
                if (decision !== "declined")
                    refused(`grants.${pkg}.${key} is not "declined"`);
            }
        }
    }
}
const deployCommand = async (values, io) => {
    if (values["sandbox"])
        return deploySandbox(values, io);
    if (values["upgrade"])
        usage("--upgrade goes with --sandbox: it installs into the sandbox this folder recorded");
    if (values["replace"])
        usage("--replace goes with --sandbox: it deletes the sandbox this folder recorded and makes a new one");
    if (values["no-arm"])
        usage("--no-arm goes with --sandbox: a deployment outside a sandbox is armed by the admin who approves it");
    const platform = Platform.configure(envOf(io), stringFlag(values, "url"), "AGENTFLOW_TOKEN", OFFLINE_CHECKS);
    const parameters = readJsonObject(io.cwd, stringFlag(values, "parameters"), "--parameters");
    const decisions = readJsonObject(io.cwd, stringFlag(values, "decisions"), "--decisions");
    checkDecisions(stringFlag(values, "decisions"), decisions);
    const file = sealedFile(io.cwd, stringFlag(values, "file"));
    const json = values["json"] === true;
    const say = (stream, line) => {
        if (!json)
            stream.write(`${line}\n`);
    };
    const sealed = readSealed(file);
    const warnings = await sayArchiveSigningWarnings(platform, sealed, (line) => say(io.stderr, line));
    const carried = warnings.length ? { signing_warnings: warnings } : {};
    const uploaded = await platform.postPackage("/app-packages", sealed, path.basename(file));
    const release = releaseOf(platform, uploaded.body);
    const pkg = { ...release, uploaded: uploaded.status === 201 };
    say(io.stdout, `${pkg.uploaded ? "uploaded" : "already uploaded"} ${release.package_id} ${release.version}`);
    const previous = await lastFailed(platform, release);
    const made = await createDeployment(platform, release, parameters, decisions);
    const earlier = previous && previous.deployment_id !== made.deployment_id && made.status !== "installed" ? previous : undefined;
    if (earlier)
        say(io.stdout, previousLine(release, earlier));
    say(io.stdout, progressLine(made));
    if (made.status === "awaiting_approval")
        say(io.stdout, keepsRunningLine(made));
    const prior = earlier ? { previous: { deployment_id: earlier.deployment_id, problem: problemOf(earlier.body) } } : {};
    if (!values["wait"] || SETTLED.has(made.status)) {
        const findings = made.status === "awaiting_approval" ? planFindingsOf(made.body) : [];
        if (findings.length > 0)
            for (const line of planFindingLines(findings))
                say(io.stderr, line);
        return { data: { package: pkg, deployment: made.body, ...prior, ...carried }, text: [] };
    }
    say(io.stderr, "waiting; Ctrl-C stops waiting, and the deployment stays");
    const { deployment, stopped, blocked } = await waitFor(platform, made, {
        sleep: io.sleep,
        onInterrupt: io.onInterrupt,
        progress: (line) => say(io.stderr, line),
        stopOnFindings: true,
    });
    if (blocked) {
        const found = causeFirst(planFindingsOf(deployment.body).filter(blocksApproval)).map((line) => `\n  ${line}`);
        throw new CliError("DEPLOY_NOT_APPROVABLE", `deployment ${deployment.deployment_id} cannot be approved as a person last planned it, and stays awaiting approval at ${deployment.approve_url}: ` +
            `fix what the findings name, raise version and deploy again, or have a person who may grant what is missing approve it:${found.join("")}`);
    }
    const data = { package: pkg, deployment: deployment.body, ...prior, ...carried };
    if (stopped) {
        const note = `stopped waiting: deployment ${deployment.deployment_id} is ${statusWord(deployment.status)}; it goes on at ${deployment.approve_url}`;
        return { data, text: [], note, exit: 130 };
    }
    if (deployment.status !== "installed")
        throw new CliError("DEPLOY_FAILED", endedMessage(deployment));
    return { data, text: ["installed"] };
};
const HANDLERS = {
    init: initCommand,
    build,
    keygen: keygenCommand,
    seal,
    lint: lintCommand,
    deploy: deployCommand,
    publish: publishCommand,
    withdraw: withdrawCommand,
    sandbox: sandboxCommand,
    status: statusCommand,
    types: async (values, io, positionals) => {
        try {
            return await typesCommand(values, io, positionals);
        }
        catch (error) {
            return refuseFileError(error);
        }
    },
};
function parse(command, args) {
    const options = {};
    for (const flag of COMMANDS[command]) {
        options[flag.slice(2)] = {
            type: BOOLEAN_FLAGS.has(flag) ? "boolean" : "string",
            ...(REPEATED_FLAGS[command]?.includes(flag) ? { multiple: true } : {}),
        };
    }
    try {
        const { values, positionals } = parseArgs({ args, options, strict: true, allowPositionals: true });
        return { values: values, positionals };
    }
    catch (error) {
        return usage(error.message);
    }
}
function redacting(stream, secrets) {
    return new Writable({
        write(chunk, _encoding, done) {
            let text = String(chunk);
            for (const secret of secrets) {
                if (!secret)
                    continue;
                const escaped = JSON.stringify(secret).slice(1, -1);
                for (const form of escaped === secret ? [secret] : [secret, escaped])
                    text = text.split(form).join("[redacted]");
            }
            stream.write(text);
            done();
        },
    });
}
// A reader that closes the pipe early (`agentflow-app keygen | head -2`) makes the next write fail with EPIPE, which Node
// emits as an 'error' on the stream. The command's work is done by then, so that one error is not its failure; any other
// write error still stops the process as it did.
const watched = new WeakSet();
function quietOnClosedPipe(stream) {
    if (watched.has(stream))
        return;
    watched.add(stream);
    stream.on("error", (error) => {
        if (error.code !== "EPIPE")
            throw error;
    });
}
export async function main(argv, given) {
    quietOnClosedPipe(given.stdout);
    quietOnClosedPipe(given.stderr);
    const env = given.env ?? process.env;
    const secrets = new Set();
    for (const secret of [env.AGENTFLOW_TOKEN, env.AGENTFLOW_SANDBOX_KEY])
        if (secret)
            secrets.add(secret);
    const io = { ...given, secrets, stdout: redacting(given.stdout, secrets), stderr: redacting(given.stderr, secrets) };
    const json = argv.includes("--json");
    const write = (stream, text) => void stream.write(text.endsWith("\n") ? text : `${text}\n`);
    const refuse = (code, refusal, extra = "") => {
        if (json)
            write(io.stdout, JSON.stringify({ error: refusal }));
        else
            write(io.stderr, `${refusal.code}: ${refusal.message}${extra}`);
        return code;
    };
    const [command, ...rest] = argv;
    const head = command === "--json" ? rest[0] : command;
    const helpAsked = argv.some((arg) => arg === "--help" || arg === "-h");
    if (helpAsked) {
        const text = head !== undefined && Object.hasOwn(COMMANDS, head) ? commandUsage(head) : USAGE;
        write(io.stdout, json ? JSON.stringify({ usage: text }) : text);
        return 0;
    }
    if (head === undefined) {
        if (json)
            return refuse(2, { code: "USAGE", message: USAGE });
        write(io.stderr, USAGE);
        return 2;
    }
    const handler = Object.hasOwn(COMMANDS, command) ? HANDLERS[command] : undefined;
    if (!handler)
        return refuse(2, { code: "USAGE", message: `unknown command: ${command}` }, `\n\n${USAGE}`);
    try {
        const { values, positionals } = parse(command, rest);
        const allowed = command === "init" || command === "sandbox" || command === "publish" || command === "withdraw" ? 1 : 0;
        if (positionals.length > allowed)
            usage(`unexpected argument: ${positionals[allowed]}`);
        const outcome = await handler(values, io, positionals);
        if (outcome.note)
            write(io.stderr, outcome.note);
        if (outcome.printed)
            return outcome.exit ?? 0;
        if (json)
            write(io.stdout, JSON.stringify(outcome.data));
        else
            for (const line of outcome.text)
                write(io.stdout, line);
        return outcome.exit ?? 0;
    }
    catch (error) {
        // The command's own forms, so the line that says what is wrong stays on screen.
        if (error instanceof UsageError) {
            const own = command;
            return refuse(2, { code: "USAGE", message: error.message }, `\n\n${commandForms(own).join("\n")}\n\nagentflow-app ${own} --help says more.`);
        }
        return refuse(1, toRefusal(error));
    }
}
//# sourceMappingURL=cli.js.map