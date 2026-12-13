// The same file as backend/crates/agentflow-app-packages/tests/entity_source_vectors.rs reads: two runtimes, one list of cases.
// A refusal added to one side without the other fails a test.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";

interface Case {
  name: string;
  requires: unknown[];
  parameters: Record<string, unknown>[];
  objects?: Record<string, Record<string, unknown>>;
  exports?: string[];
  body: Record<string, unknown>;
  expect: "ok" | { pointer: string } | { manifest: true };
}

const here = path.dirname(fileURLToPath(import.meta.url));
const mini = path.join(here, "fixtures/mini/config");
const cases: Case[] = JSON.parse(fs.readFileSync(path.join(here, "vectors/entity-source/cases.json"), "utf8"));
const empty = { workflows: {}, order: [], triggers: {}, actions: {} };

function build(c: Case): void {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
  fs.cpSync(mini, dir, { recursive: true });
  const file = path.join(dir, "package-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  manifest.requires.packages = c.requires;
  manifest.parameters.push({ key: "erp", type: "connection_ref", required: true, label: "ERP", category: "erp" }, ...c.parameters);
  fs.writeFileSync(file, JSON.stringify(manifest));
  fs.mkdirSync(path.join(dir, "entity_sources"));
  const files = { vendor: c.body, ...(c.objects ?? {}) };
  for (const [key, body] of Object.entries(files)) fs.writeFileSync(path.join(dir, "entity_sources", `${key}.json`), JSON.stringify(body));
  buildPackage({ configDir: dir, sections: empty });
}

describe("the shared entity source vectors", () => {
  it("name every case once", () => {
    expect(new Set(cases.map((c) => c.name)).size).toBe(cases.length);
  });

  // `{manifest: true}` cases are refused by core's manifest parse only: the builder writes no access for the kind and never exports it.
  for (const c of cases.filter((x) => typeof x.expect === "object" && "manifest" in x.expect)) {
    it.skip(`${c.name} (core's manifest only)`, () => {});
  }

  for (const c of cases.filter((x) => x.expect === "ok" || "pointer" in (x.expect as object))) {
    it(c.name, () => {
      if (c.expect === "ok") return expect(() => build(c)).not.toThrow();
      const { pointer } = c.expect as { pointer: string };
      expect(() => build(c)).toThrow(new RegExp(`^entity_sources/[a-z_]+\\.json#${pointer.replace(/\//g, "\\/")}:`));
    });
  }
});
