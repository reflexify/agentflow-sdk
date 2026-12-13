import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";
import { writeAccessOf, type PackageAccess } from "../src/invariants.js";
import { fieldSecurityFindings } from "../src/sandbox/field-security.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const empty = { workflows: {}, order: [], triggers: {}, actions: {} };

// The mini package, requiring rfx/standard with the access given, and holding the entity_extensions / entity_sources
// files given (name to body, a string is written as is).
export interface Setup {
  access?: Record<string, unknown>;
  parameters?: Record<string, unknown>[];
  folders?: Record<string, Record<string, unknown>>;
  manifest?: (manifest: any) => void;
  // Changes a copy of the mini package's entity file (`entities/<name>.json`).
  entities?: Record<string, (entity: any) => void>;
}

const VENDOR_ACCESS = { access: "write", fields: ["name", "tax_code", "inactive", "owner", "tags", "status", "lines"] };

export function build(setup: Setup = {}, onRaise?: (line: string) => void): Record<string, string> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
  fs.cpSync(mini, dir, { recursive: true });
  const file = path.join(dir, "package-manifest.json");
  const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
  manifest.requires.packages = [{ id: "rfx/standard", range: "^1.0.0", access: setup.access ?? { "entity:vendor": VENDOR_ACCESS } }];
  manifest.parameters.push({ key: "erp", type: "connection_ref", required: true, label: "ERP", category: "erp" }, ...(setup.parameters ?? []));
  setup.manifest?.(manifest);
  fs.writeFileSync(file, JSON.stringify(manifest));
  for (const [folder, files] of Object.entries(setup.folders ?? {})) {
    fs.mkdirSync(path.join(dir, folder), { recursive: true });
    for (const [name, body] of Object.entries(files)) {
      fs.writeFileSync(path.join(dir, folder, name), typeof body === "string" ? body : JSON.stringify(body));
    }
  }
  for (const [name, change] of Object.entries(setup.entities ?? {})) {
    const entityFile = path.join(dir, "entities", `${name}.json`);
    const entity = JSON.parse(fs.readFileSync(entityFile, "utf8"));
    change(entity);
    fs.writeFileSync(entityFile, JSON.stringify(entity));
  }
  return buildPackage({ configDir: dir, sections: empty }, onRaise);
}

describe("a required package's access", () => {
  const extension = {
    key: "vendor_risk",
    extends: "${dep:rfx/standard#entity:vendor}",
    fields: [{ key: "risk_rating", type: "text", label: "Risk rating" }],
    source: { fields: { risk_rating: { from: "custom.risk_rating" } } },
  };

  it("still builds an extension when the access entry is write with fields (an extension needs read only)", () => {
    const files = build({ folders: { entity_extensions: { "vendor_risk.json": extension } } });
    expect(JSON.parse(files["objects/entity_extension/vendor_risk.json"]!).extends).toBe("@dep:rfx/standard#entity:vendor");
  });

  it("builds an extension on a read entry as before", () => {
    const access = { "entity:vendor": { access: "read", fields: [] } };
    expect(() => build({ access, folders: { entity_extensions: { "vendor_risk.json": extension } } })).not.toThrow();
  });

  it("is read as a level and fields: writeAccessOf gives the entry for write and nothing for read or undeclared", () => {
    const access: PackageAccess = new Map([
      [
        "rfx/standard",
        new Map([
          ["entity:vendor", { access: "write" as const, fields: new Set(["name"]) }],
          ["entity:item", { access: "read" as const, fields: new Set<string>() }],
        ]),
      ],
    ]);
    expect(writeAccessOf(access, "rfx/standard", "vendor")?.fields).toEqual(new Set(["name"]));
    expect(writeAccessOf(access, "rfx/standard", "entity:vendor")?.access).toBe("write");
    expect(writeAccessOf(access, "rfx/standard", "item")).toBeUndefined();
    expect(writeAccessOf(access, "rfx/standard", "ghost")).toBeUndefined();
    expect(writeAccessOf(access, "rfx/other", "vendor")).toBeUndefined();
  });
});

// The contract's example: a vendor source from an ERP, matched on the tax code, kept by a flag.
const vendorSource = (): Record<string, any> => ({
  key: "vendor",
  entity: "${dep:rfx/standard#entity:vendor}",
  mode: "records",
  connection: "${param:erp}",
  stream: "partner",
  match_key: ["tax_code"],
  fields: { name: { from: "name" }, tax_code: { from: "vat" } },
  on_delete: { flag: "inactive" },
});

const sources = (body: Record<string, unknown> | string = vendorSource(), name = "vendor.json"): Setup => ({
  folders: { entity_sources: { [name]: body as Record<string, unknown> } },
});

describe("config/entity_sources", () => {
  it("builds the contract's example into objects/entity_source/<key>.json with sentinels and lists it in the manifest", () => {
    const files = build(sources());
    expect(JSON.parse(files["objects/entity_source/vendor.json"]!)).toEqual({
      ...vendorSource(),
      entity: "@dep:rfx/standard#entity:vendor",
      connection: "@param:erp",
    });
    const manifest = JSON.parse(files["manifest.json"]!);
    expect(manifest.objects).toContainEqual({ key: "entity_source:vendor", kind: "entity_source" });
    expect(manifest.exports).toEqual([]);
  });

  it("adds no entity, field or view object and changes none of the package's other files", () => {
    const base = build();
    const files = build(sources());
    expect(Object.keys(files).filter((name) => !(name in base))).toEqual(["objects/entity_source/vendor.json"]);
    for (const name of Object.keys(base)) if (name !== "manifest.json") expect(files[name], name).toBe(base[name]);
    const keys = (f: Record<string, string>): string[] => JSON.parse(f["manifest.json"]!).objects.map((o: { key: string }) => o.key);
    expect(keys(files).filter((key) => !keys(base).includes(key))).toEqual(["entity_source:vendor"]);
  });

  const refusals: [string, (body: Record<string, any>) => void, string][] = [
    ["an unknown member", (b) => (b.x = 1), "/x"],
    ["a key that is not the file's stem", (b) => (b.key = "other"), "/key"],
    ["an entity that is the package's own", (b) => (b.entity = "${entity:note}"), "/entity"],
    ["an entity of a package that is not required", (b) => (b.entity = "${dep:rfx/other#entity:vendor}"), "/entity"],
    ["an entity whose access is read", (b) => (b.entity = "${dep:rfx/standard#entity:item}"), "/entity"],
    ["an entity with no access entry", (b) => (b.entity = "${dep:rfx/standard#entity:ghost}"), "/entity"],
    ["mode entity", (b) => (b.mode = "entity"), "/mode"],
    ["no mode", (b) => delete b.mode, "/mode"],
    ["no stream", (b) => delete b.stream, "/stream"],
    ["no on_delete", (b) => delete b.on_delete, "/on_delete"],
    ["no connection", (b) => delete b.connection, "/connection"],
    ["no fields", (b) => delete b.fields, "/fields"],
  ];
  it.each(refusals)("refuses %s at its pointer", (_name, change, pointer) => {
    const body = vendorSource();
    change(body);
    const access = { "entity:vendor": VENDOR_ACCESS, "entity:item": { access: "read", fields: ["name"] } };
    expect(() => build({ ...sources(body), access })).toThrow(new RegExp(`^entity_sources/vendor\\.json#${pointer}:`));
  });

  it("refuses a file that is not JSON and a folder inside entity_sources, as the other config folders do", () => {
    expect(() => build(sources("{}", "vendor.txt.json.bak"))).toThrow("entity_sources#: vendor.txt.json.bak is not a .json file");
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(mini, dir, { recursive: true });
    fs.mkdirSync(path.join(dir, "entity_sources/nested"), { recursive: true });
    fs.writeFileSync(path.join(dir, "entity_sources/nested/x.json"), "{}");
    expect(() => buildPackage({ configDir: dir, sections: empty })).toThrow("entity_sources#: nested/ is a folder holding nested/x.json");
  });
});

describe("an entity source's connection, stream and mappings", () => {
  const setup = (change: (body: Record<string, any>) => void, more: Partial<Setup> = {}): Setup => {
    const body = vendorSource();
    change(body);
    return {
      ...sources(body),
      parameters: [
        { key: "free", type: "text", required: false, label: "Free text" },
        { key: "mail", type: "connection_ref", required: false, label: "Mail", category: "email" },
        { key: "crm", type: "connection_ref", required: false, label: "CRM", category: "crm" },
      ],
      ...more,
    };
  };
  const refused = (change: (body: Record<string, any>) => void, pointer: string, more: Partial<Setup> = {}): void => {
    expect(() => build(setup(change, more))).toThrow(new RegExp(`^entity_sources/vendor\\.json#${pointer}:`));
  };
  const contactOn = (connection: string) => ({
    contact: (entity: any) => {
      entity.source = { connection, stream: "contacts", fields: { email: { from: "email" } }, on_delete: "delete" };
    },
  });

  it("refuses a connection that is a text parameter, undeclared, or of a category no source reads through", () => {
    refused((b) => (b.connection = "${param:free}"), "/connection");
    refused((b) => (b.connection = "${param:nowhere}"), "/connection");
    refused((b) => (b.connection = "erp"), "/connection");
    expect(() => build(setup((b) => (b.connection = "${param:mail}")))).toThrow(
      "entity_sources/vendor.json#/connection: mail is an email connection, which a source cannot read through (crm or erp)",
    );
    expect(() => build(setup((b) => (b.connection = "${param:crm}")))).not.toThrow();
  });

  it("refuses an empty or malformed stream and keeps the entity source's stream pattern (Q3)", () => {
    refused((b) => (b.stream = ""), "/stream");
    refused((b) => (b.stream = 7), "/stream");
    refused((b) => (b.stream = "Partner-1"), "/stream");
  });

  it("refuses a mapped field the access does not list, takes an empty fields object, and refuses a list", () => {
    refused((b) => (b.fields.zzz = { from: "z" }), "/fields/zzz");
    refused((b) => (b.fields = []), "/fields");
    expect(() => build(setup((b) => ((b.fields = {}), delete b.match_key)))).not.toThrow();
  });

  it("judges each mapping with the target's fields unseen", () => {
    refused((b) => (b.fields.name = { from: "^x" }), "/fields/name/from");
    refused((b) => (b.fields.name = { from: "x", values: "none" }), "/fields/name/values");
    refused((b) => (b.fields.name = { from: "x", values: { a: 1 } }), "/fields/name/values/a");
    refused((b) => (b.fields.owner = { ref: "${entity:ghost}", key: ["a"] }), "/fields/owner/ref");
    refused((b) => (b.fields.owner = { ref: "${dep:rfx/other#entity:user}", key: ["a"] }), "/fields/owner/ref");
    refused((b) => (b.fields.tags = { from: "^t", items: { a: { from: "a" } } }), "/fields/tags/from");
    const accepted = (change: (body: Record<string, any>) => void, more: Partial<Setup> = {}): void => {
      expect(() => build(setup(change, more))).not.toThrow();
    };
    accepted((b) => (b.fields.status = { from: "state", values: { N: "new", C: "closed" } }));
    accepted((b) => (b.fields.owner = { ref: "${dep:rfx/standard#entity:item}", key: ["owner_id"] }));
    accepted((b) => (b.fields.tags = { from: "tags", items: { label: { from: "name" } } }));
  });

  it("refuses a reference to an own entity read through another connection, and accepts one read through the same", () => {
    const own = (b: Record<string, any>): void => void (b.fields.owner = { ref: "${entity:contact}", key: ["owner_id"] });
    refused(own, "/fields/owner/ref");
    refused(own, "/fields/owner/ref", { entities: contactOn("${param:crm}"), parameters: [{ key: "crm", type: "connection_ref", required: false, label: "CRM", category: "crm" }] });
    expect(() => build(setup(own, { entities: contactOn("${param:erp}") }))).not.toThrow();
  });
});

describe("an entity source's match key and delete handling", () => {
  const attempt = (change: (body: Record<string, any>) => void): (() => unknown) => {
    const body = vendorSource();
    change(body);
    return () => build(sources(body));
  };
  const refusedAt = (change: (body: Record<string, any>) => void, pointer: string): void => {
    expect(attempt(change)).toThrow(new RegExp(`^entity_sources/vendor\\.json#${pointer}:`));
  };

  it.each<[string, (body: Record<string, any>) => void, string]>([
    ["an empty match key", (b) => (b.match_key = []), "/match_key"],
    ["a match key that is not a list", (b) => (b.match_key = "tax_code"), "/match_key"],
    ["an item the access does not list", (b) => (b.match_key = ["tax_code", "other"]), "/match_key/1"],
    ["an item that is not a string", (b) => (b.match_key = [7]), "/match_key/0"],
    ["an item the source does not map", (b) => ((b.match_key = ["inactive"]), (b.on_delete = "delete")), "/match_key/0"],
    ["an item named twice", (b) => (b.match_key = ["tax_code", "tax_code"]), "/match_key/1"],
    ["a match key beside lines", (b) => (b.lines = { entity: "${dep:rfx/standard#entity:vendor}", from: "lines", key: ["id"], parent: "vendor", fields: {} }), "/match_key"],
    ["an on_delete word that is not delete", (b) => (b.on_delete = "flag"), "/on_delete"],
    ["an empty on_delete", (b) => (b.on_delete = {}), "/on_delete"],
    ["a flag the access does not list", (b) => (b.on_delete = { flag: "gone" }), "/on_delete/flag"],
    ["a flag that is not a string", (b) => (b.on_delete = { flag: 1 }), "/on_delete/flag"],
    ["an on_delete with another member beside the flag (core reports the flag)", (b) => (b.on_delete = { flag: "inactive", x: 1 }), "/on_delete/flag"],
  ])("refuses %s", (_name, change, pointer) => refusedAt(change, pointer));

  it("judges the match key before the mappings and on_delete, as core does", () => {
    refusedAt((b) => ((b.match_key = ["other"]), (b.on_delete = "flag"), (b.fields.name = { from: "^x" })), "/match_key/0");
  });

  it("accepts a match key of two fields, a null or absent one, and on_delete delete", () => {
    expect(attempt((b) => (b.match_key = ["tax_code", "name"]))).not.toThrow();
    refusedAt((b) => (b.match_key = null), "/match_key");
    expect(attempt((b) => delete b.match_key)).not.toThrow();
    expect(attempt((b) => (b.on_delete = "delete"))).not.toThrow();
  });
});

describe("an entity source's lines and its claim on a target", () => {
  const ACCESS = {
    "entity:vendor": VENDOR_ACCESS,
    "entity:order": { access: "write", fields: ["name", "status", "lines"] },
    "entity:item": { access: "write", fields: ["sku", "vendor", "qty"] },
    "entity:uom": { access: "read", fields: ["sku", "vendor"] },
  };
  // The mini package's note is the own lines entity: a line of the vendor, kept by `vendor`.
  const noteOf = (target = "${dep:rfx/standard#entity:vendor}") => ({
    note: (entity: any) => {
      entity.fields.push({ key: "vendor", label: "Vendor", type: "reference", target_entity_id: target, on_target_delete: "clear" });
    },
  });
  const ownLines = { entity: "${entity:note}", from: "lines", key: ["id"], parent: "vendor", fields: { body: { from: "text" } } };
  const depLines = (entity = "item") => ({
    entity: `\${dep:rfx/standard#entity:${entity}}`,
    from: "lines",
    key: ["id"],
    parent: "vendor",
    fields: { sku: { from: "sku" } },
  });
  const withLines = (lines: unknown, more: Partial<Setup> = {}): Setup => {
    const body = { ...vendorSource(), match_key: undefined, lines };
    return { ...sources(body), access: ACCESS, entities: noteOf(), ...more };
  };
  const failsAt = (setup: Setup, file: string, pointer: string): void => {
    expect(() => build(setup)).toThrow(new RegExp(`^entity_sources/${file}\\.json#${pointer}:`));
  };
  const second = (change: (body: Record<string, any>) => void): Record<string, any> => {
    const body = { ...vendorSource(), key: "vendor_two", entity: "${dep:rfx/standard#entity:order}", match_key: undefined, fields: { name: { from: "name" } }, on_delete: "delete" };
    change(body);
    return body;
  };
  const both = (a: Record<string, any>, b: Record<string, any>, more: Partial<Setup> = {}): Setup => ({
    folders: { entity_sources: { "vendor.json": a, "vendor_two.json": b } },
    access: ACCESS,
    entities: noteOf(),
    ...more,
  });

  it("accepts a header with an own lines entity and a header with a lines entity of a required package", () => {
    const files = build(withLines(ownLines));
    expect(JSON.parse(files["objects/entity_source/vendor.json"]!).lines.entity).toBe("@obj:entity:note");
    const dep = JSON.parse(build(withLines(depLines()))["objects/entity_source/vendor.json"]!);
    expect(dep.lines.entity).toBe("@dep:rfx/standard#entity:item");
  });

  it("refuses lines that are not an object, a lines entity nobody has, and a path that reads the parent", () => {
    failsAt(withLines("x"), "vendor", "/lines");
    failsAt(withLines({ ...ownLines, entity: "${entity:ghost}" }), "vendor", "/lines/entity");
    failsAt(withLines({ ...ownLines, entity: "${dep:rfx/other#entity:item}" }), "vendor", "/lines/entity");
    failsAt(withLines({ ...ownLines, from: "^lines" }), "vendor", "/lines/from");
    failsAt(withLines({ ...ownLines, extra: 1 }), "vendor", "/lines/extra");
  });

  it("judges an own lines entity's mappings against the fields it declares", () => {
    failsAt(withLines({ ...ownLines, fields: { zzz: { from: "z" } } }), "vendor", "/lines/fields/zzz");
    expect(() => build(withLines({ ...ownLines, fields: { body: { from: "^text" } } }))).not.toThrow();
  });

  it("refuses an own lines entity whose parent is not a reference to the source's target", () => {
    failsAt(withLines({ ...ownLines, parent: "ticket" }), "vendor", "/lines/parent");
    failsAt(withLines(ownLines, { entities: noteOf("${entity:contact}") }), "vendor", "/lines/parent");
    failsAt(withLines(ownLines, { entities: noteOf("${dep:rfx/standard#entity:order}") }), "vendor", "/lines/parent");
    failsAt(withLines({ ...ownLines, parent: "ghost" }), "vendor", "/lines/parent");
  });

  it("refuses an own lines entity that has a source of its own", () => {
    const sourced = {
      note: (entity: any) => {
        noteOf().note(entity);
        entity.source = { connection: "${param:erp}", stream: "notes", fields: { body: { from: "text" } }, on_delete: "delete" };
      },
    };
    failsAt(withLines(ownLines, { entities: sourced }), "vendor", "/lines/entity");
  });

  it("refuses a lines entity two entity sources fill, or an entity-mode source fills", () => {
    failsAt(both({ ...vendorSource(), match_key: undefined, lines: ownLines }, second((b) => (b.lines = ownLines))), "vendor_two", "/lines/entity");
    const filled = {
      ...noteOf(),
      contact: (entity: any) => {
        entity.source = {
          connection: "${param:erp}",
          stream: "contacts",
          fields: { email: { from: "email" } },
          lines: { entity: "${entity:note}", from: "notes", key: ["id"], parent: "ticket", fields: { body: { from: "text" } } },
          on_delete: "delete",
        };
      },
    };
    failsAt(withLines(ownLines, { entities: filled }), "vendor", "/lines/entity");
  });

  it("writes a required package's lines entity as the header target is written", () => {
    failsAt(withLines(depLines("uom")), "vendor", "/lines/entity");
    failsAt(withLines(depLines("ghost")), "vendor", "/lines/entity");
    failsAt(withLines({ ...depLines(), parent: "owner" }), "vendor", "/lines/parent");
    failsAt(withLines({ ...depLines(), fields: { sku: { from: "sku" }, zzz: { from: "z" } } }), "vendor", "/lines/fields/zzz");
    failsAt(both({ ...vendorSource(), match_key: undefined, lines: depLines() }, second((b) => (b.lines = depLines()))), "vendor_two", "/lines/entity");
  });

  it("refuses lines: null at /lines, and writes no null into the payload", () => {
    failsAt(withLines(null), "vendor", "/lines");
    const body = JSON.parse(build(withLines(ownLines))["objects/entity_source/vendor.json"]!);
    expect(Object.values(body)).not.toContain(null);
    expect("match_key" in body).toBe(false);
  });

  it("judges on_delete before the lines claims, as core does", () => {
    const lines = { ...ownLines, parent: "ticket" };
    failsAt(withLines(lines), "vendor", "/lines/parent");
    const body = { ...vendorSource(), match_key: undefined, lines, on_delete: { flag: "gone" } };
    failsAt({ ...sources(body), access: ACCESS, entities: noteOf() }, "vendor", "/on_delete/flag");
  });

  it("does not refuse rules or a stage model on the lines entity of a records source (Q4)", () => {
    const governed = {
      note: (entity: any) => {
        noteOf().note(entity);
        entity.rules = [{ key: "locked", message: "Approved orders are locked", condition: { join: "and", leaves: [{ kind: "write", write: { op: "is_update" } }] } }];
        entity.stage_model = { status_field: "kind", transitions: [{ from: "staff", to: "system", movers: [{ kind: "is_app_run" }] }] };
      },
    };
    const files = build(withLines(ownLines, { entities: governed }));
    const note = JSON.parse(files["objects/entity/note.json"]!);
    expect(note.rules).toHaveLength(1);
    expect(note.stage_model.status_field).toBe("kind");
    expect(JSON.parse(files["objects/entity_source/vendor.json"]!).lines.entity).toBe("@obj:entity:note");
  });

  it("takes each target once, naming the later file", () => {
    const again = second((b) => (b.entity = "${dep:rfx/standard#entity:vendor}"));
    failsAt(both(vendorSource(), again), "vendor_two", "/entity");
    expect(() => build(both(vendorSource(), second(() => {})))).not.toThrow();
  });
});

describe("an entity source beside the rest of the package", () => {
  it("raises no platform month: core has none for the kind, and the minPlatformVersion the author wrote is kept (Q1)", () => {
    const raised: string[] = [];
    const files = build(sources(), (line) => raised.push(line));
    expect(raised).toEqual([]);
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe("2026.10");
  });

  it("builds two entity sources that read one stream through one connection, and one beside an entity-mode source on that stream", () => {
    const order = { ...vendorSource(), key: "vendor_two", entity: "${dep:rfx/standard#entity:order}", match_key: undefined, fields: { name: { from: "name" } }, on_delete: "delete" };
    const access = { "entity:vendor": VENDOR_ACCESS, "entity:order": { access: "write", fields: ["name"] } };
    const entityMode = {
      contact: (entity: any) => {
        entity.source = { connection: "${param:erp}", stream: "partner", fields: { email: { from: "email" } }, on_delete: "delete" };
      },
    };
    const files = build({ folders: { entity_sources: { "vendor.json": vendorSource(), "vendor_two.json": order } }, access, entities: entityMode });
    const keys = JSON.parse(files["manifest.json"]!).objects.map((o: { key: string }) => o.key);
    expect(keys).toEqual(expect.arrayContaining(["entity_source:vendor", "entity_source:vendor_two", "entity:contact"]));
    expect(JSON.parse(files["objects/entity/contact.json"]!).source.stream).toBe("partner");
  });

  it("is never exported: an exports item naming an entity source is refused, and the builder invents no access for it", () => {
    expect(() => build({ ...sources(), manifest: (m) => (m.exports = ["${entity:vendor}"]) })).toThrow(
      "package-manifest.json#/exports/0: entity:vendor names no entity of the package",
    );
    const files = build({ ...sources(), manifest: (m) => (m.exports = ["${entity:contact}"]) });
    const manifest = JSON.parse(files["manifest.json"]!);
    expect(manifest.exports).toEqual(["entity:contact"]);
    expect(Object.keys(manifest.requires.packages[0].access)).toEqual(["entity:vendor"]);
  });

  it("leaves the sandbox's reading of package/ alone: field security over the built package finds nothing wrong", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "entity-source-sandbox-"));
    for (const [name, body] of Object.entries(build(sources()))) {
      fs.mkdirSync(path.dirname(path.join(dir, "package", name)), { recursive: true });
      fs.writeFileSync(path.join(dir, "package", name), body);
    }
    expect(fieldSecurityFindings({ field_security: { profiles: [{ name: "P", access: "read", fields: ["note.body"] }] } } as any, dir)).toEqual({
      problem: null,
      warnings: [],
    });
  });
});
