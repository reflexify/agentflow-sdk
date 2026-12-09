import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { actionInputWarnings, toolWarnings, writePackage } from "./build.js";
import { isObject } from "./core.js";
import { CliError } from "./errors.js";
import { launcherWarnings } from "./launcher.js";
import { runOutcomeWarnings } from "./run-outcome.js";
import { manifestSource, uiContractWarnings } from "./manifest.js";
import { buildUi, checkUi } from "./ui.js";
export const APP_FILE = "agentflow.app.mjs";
const APP_MEMBERS = ["sections", "entityOrder", "exposedSteps", "ui"];
export const DEFAULT_VITE_CONFIG = "vite.module.config.ts";
let loads = 0;
const invalid = (message) => {
    throw new CliError("APP_FILE_INVALID", `${APP_FILE}: ${message}`);
};
const isStrings = (value) => Array.isArray(value) && value.every((item) => typeof item === "string");
function checkApp(app) {
    if (!isObject(app))
        invalid("must default-export what defineApp returns");
    const members = app;
    for (const member of Object.keys(members))
        if (!APP_MEMBERS.includes(member))
            invalid(`${member} is not a member defineApp takes`);
    const sections = members.sections;
    if (!isObject(sections) || !isObject(sections.workflows) || !isObject(sections.triggers) || !isObject(sections.actions) || !isStrings(sections.order)) {
        invalid("sections must be what merge returns");
    }
    if ("entityOrder" in members && !isStrings(members.entityOrder))
        invalid("entityOrder must be a list of entity keys");
    if ("exposedSteps" in members) {
        const steps = members.exposedSteps;
        if (!isObject(steps) || !Object.values(steps).every(isStrings))
            invalid("exposedSteps must map a workflow key to a list of step ids");
    }
    if ("ui" in members) {
        const ui = members.ui;
        const named = isObject(ui) ? Object.keys(ui) : [];
        const valid = named.length === 1 && (named[0] === "viteConfig" || named[0] === "prebuilt") && typeof ui[named[0]] === "string";
        if (!valid)
            invalid("ui must be { viteConfig: <file> } or { prebuilt: <folder> }");
    }
}
export function defineApp(app) {
    checkApp(app);
    return app;
}
// A `ui` in the app file builds nothing once the manifest declares none, so it is left over from a removed module.
function unusedUiWarnings(app, manifestDeclaresUi) {
    if (!app.ui || manifestDeclaresUi)
        return [];
    const named = "prebuilt" in app.ui ? `prebuilt: "${app.ui.prebuilt}"` : `viteConfig: "${app.ui.viteConfig}"`;
    return [`${APP_FILE} names a UI module (ui: { ${named} }), and package-manifest.json declares no ui, so the build writes none: remove ui from ${APP_FILE}, or declare the manifest's ui`];
}
export async function loadApp(dir) {
    const appDir = path.resolve(dir);
    const file = path.join(appDir, APP_FILE);
    if (!fs.existsSync(file)) {
        throw new CliError("APP_FILE_MISSING", `no ${APP_FILE} in ${appDir}: an app describes its build there (see the builder README, "agentflow.app.mjs")`);
    }
    let loaded;
    try {
        // Vite reads a `t` query as its own cache-busting stamp and drops it, so the reload stamp has another name.
        loaded = await import(`${pathToFileURL(file).href}?load=${Date.now()}-${(loads += 1)}`);
    }
    catch (error) {
        if (error instanceof CliError)
            throw error;
        return invalid(error.message);
    }
    checkApp(loaded.default);
    const app = loaded.default;
    const configDir = path.join(appDir, "config");
    const options = { configDir, sections: app.sections };
    if (app.exposedSteps)
        options.exposedSteps = app.exposedSteps;
    if (app.entityOrder)
        options.entityOrder = app.entityOrder;
    const source = manifestSource(configDir);
    return { app, options, manifestDeclaresUi: "ui" in source, warnings: [...unusedUiWarnings(app, "ui" in source), ...launcherWarnings(source.launcher), ...uiContractWarnings(source), ...toolWarnings(source.id, app.sections), ...actionInputWarnings(app.sections), ...runOutcomeWarnings(app.sections.triggers, new Set(Object.values(app.sections.workflows).map((w) => w.key)))] };
}
export async function buildApp(dir, opts = {}) {
    const appDir = path.resolve(dir);
    const { app, options, manifestDeclaresUi, warnings } = await loadApp(appDir);
    const packageDir = path.join(appDir, "package");
    let platform;
    const files = writePackage(options, packageDir, (line) => (platform = line));
    opts.log?.(`wrote ${files} package files`);
    if (platform !== undefined)
        opts.log?.(platform);
    const raised = platform === undefined ? {} : { platform };
    const uiDir = path.join(packageDir, "ui");
    if (!manifestDeclaresUi) {
        fs.rmSync(uiDir, { recursive: true, force: true });
        return { files, ui: "none", warnings, ...raised };
    }
    if (app.ui && "prebuilt" in app.ui) {
        const source = path.join(appDir, app.ui.prebuilt);
        checkUi(source);
        fs.rmSync(uiDir, { recursive: true, force: true });
        fs.cpSync(source, uiDir, { recursive: true });
        opts.log?.(`copied ${app.ui.prebuilt} to package/ui`);
        return { files, ui: "copied", warnings, ...raised };
    }
    await buildUi(appDir, app.ui?.viteConfig ?? DEFAULT_VITE_CONFIG, uiDir);
    opts.log?.("built package/ui");
    return { files, ui: "built", warnings, ...raised };
}
//# sourceMappingURL=app.js.map