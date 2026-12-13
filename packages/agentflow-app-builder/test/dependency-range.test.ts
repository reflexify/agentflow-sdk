import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage, type Sections } from "../src/build.js";
import { checkRange } from "../src/dependency-range.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const sections: Sections = { workflows: {}, order: [], triggers: {}, actions: {} };
const POINTER = "/requires/packages/0/range";

describe("checkRange", () => {
  it.each(["^0.2.5", "=0.3.0", ">=0.2.5, <1.0.0", ">=0.2.5 , <1.0.0", ">=0.3.0-rc.1, <1.0.0", "0.2", "*", "x", "X", " * ", ">= 1", " ^1.0 ", "0.x", "~1.2", "=1.2.3-linux.1", "1.2.3-alpha.x.1", "1.*", ">=1.*", "1.2.*", "1.*.*"])(
    "accepts %j",
    (range) => {
      expect(() => checkRange(range, POINTER)).not.toThrow();
    },
  );

  it.each(["", ">= ", "latest", "1.2.3.4", ">=0.2.5,", "1.*.3", "*.*", "x.x.x", ">=*", "^*", "~x", "*, <2.0.0", ">=1.0.0, *", "\t^1.0", ">=\t1", "1.2.*-rc", "01.2.3", "1.2.3-"])("refuses %j", (range) => {
    expect(() => checkRange(range, POINTER)).toThrow(`package-manifest.json#${POINTER}`);
  });

  it("offers the comma-joined form for space-separated comparators", () => {
    expect(() => checkRange(">=0.2.5 <1.0.0", POINTER)).toThrow(">=0.2.5, <1.0.0");
  });
});

describe("build", () => {
  it("refuses a package whose requires.packages[0].range is \">=0.2.5 <1.0.0\"", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dep-range-"));
    fs.cpSync(mini, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.requires.packages = [{ id: "std", range: ">=0.2.5 <1.0.0" }];
    fs.writeFileSync(file, JSON.stringify(manifest));
    expect(() => buildPackage({ configDir: dir, sections })).toThrow(`package-manifest.json#${POINTER}`);
  });

  it("refuses a dependency with no range", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dep-range-"));
    fs.cpSync(mini, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.requires.packages = [{ id: "std" }];
    fs.writeFileSync(file, JSON.stringify(manifest));
    expect(() => buildPackage({ configDir: dir, sections })).toThrow(`package-manifest.json#${POINTER}`);
  });
});
