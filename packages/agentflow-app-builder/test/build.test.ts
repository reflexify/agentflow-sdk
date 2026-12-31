import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { actionInputWarnings, buildPackage, merge, toolWarnings } from "../src/build.js";
import { QUERIED_BY_APP_PLATFORM } from "../src/invariants.js";
import { holdsPercentileOrDuration, MEASURES_PLATFORM } from "../src/measures.js";
import { DOCUMENT_CONTRACT_MOVED, DOCUMENT_CONTRACT_MOVED_TEXT, DOCUMENT_PLATFORM } from "../src/document-contract.js";
import { CONVERSATION_CHANNEL_PLATFORM } from "../src/conversation.js";
import { bind, call, create, decision, edges, end, graph, INITIATOR, node, ref, restricted, servicePrincipal, start, TASK_PAGES_PLATFORM, update, workflow } from "../src/workflow.js";
import { copyApp, writeApp } from "./app-fixture.js";
import { runCli } from "./http-stub.js";

const configDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const empty = { workflows: {}, order: [], triggers: {}, actions: {} };

describe("buildPackage", () => {
  it("discovers every entity file and emits a manifest without ui", () => {
    const files = buildPackage({ configDir, sections: empty });
    const manifest = JSON.parse(files["manifest.json"]!);
    expect("ui" in manifest).toBe(false);
    expect(manifest.objects.map((o: { key: string }) => o.key)).toContain("entity:contact");
    expect(Object.keys(files)).toContain("objects/entity/note.json");
  });
  it("refuses an entity member it has no rule for", () => {
    expect(() => buildPackage({ configDir: path.join(configDir, "../../bad-member/config"), sections: empty })).toThrow(
      "entities/note.json#/colour: a member the builder has no rule for",
    );
  });
});

// The mini app with members added to its note entity, and with a ui or none.
const buildNote = (members: Record<string, unknown>, ui: boolean, onRaise?: (line: string) => void): Record<string, string> => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
  fs.cpSync(configDir, dir, { recursive: true });
  const note = path.join(dir, "entities/note.json");
  fs.writeFileSync(note, JSON.stringify({ ...JSON.parse(fs.readFileSync(note, "utf8")), ...members }));
  if (ui) {
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.ui = { kind: "module", entry: "ui/index.js", contract: 2 };
    fs.writeFileSync(file, JSON.stringify(manifest));
  }
  return buildPackage({ configDir: dir, sections: empty }, onRaise);
};

describe("an entity's work.module_page", () => {
  const states = ["staff", "ai_summary", "held_message", "system", "event"];
  const work = {
    lifecycle: { status_field: "kind", categories: Object.fromEntries(states.map((s) => [s, "active"])) },
    assignable: {},
    work_surface: {},
    module_page: "/notes/{{ record_id }}",
  };
  it("is carried into the entity object when the package has a ui, and refused when it has none", () => {
    expect(JSON.parse(buildNote({ work }, true)["objects/entity/note.json"]!).work.module_page).toBe("/notes/{{ record_id }}");
    expect(() => buildNote({ work }, false)).toThrow("entities/note.json#/work/module_page: needs the package's ui");
  });
});

describe("an entity's record_page", () => {
  const record_page = "/notes/{{ record_id }}";

  it("is carried into the entity object, with no work contract, and raises minPlatformVersion", () => {
    const raised: string[] = [];
    const files = buildNote({ record_page }, true, (line) => raised.push(line));
    const entity = JSON.parse(files["objects/entity/note.json"]!);
    expect(entity.record_page).toBe(record_page);
    expect("work" in entity).toBe(false);
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe("2028.03");
    expect(raised).toEqual(["minPlatformVersion: 2028.03, raised from 2026.10 for an entity's record_page"]);
  });

  it.each([
    ["a package without ui", record_page, false, "needs the package's ui"],
    ["a path that is not one of the module", "//x", true, "a module path such as /items/{{ record_id }}"],
    ["a value that is not text", 7, true, "must be text"],
    ["an authoring reference inside the path", "/n/${param:base}", true, "an authoring reference the builder does not know"],
  ])("refuses %s", (_, page, ui, reason) => {
    expect(() => buildNote({ record_page: page }, ui)).toThrow(`entities/note.json#/record_page: ${reason}`);
  });
});

describe("minPlatformVersion's floor", () => {
  const declare = (declared: string, queriedByApp?: boolean): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), minPlatformVersion: declared }));
    if (queriedByApp !== undefined) {
      const note = path.join(dir, "entities/note.json");
      const entity = JSON.parse(fs.readFileSync(note, "utf8"));
      entity.fields[0].queriedByApp = queriedByApp;
      fs.writeFileSync(note, JSON.stringify(entity));
    }
    try {
      return JSON.parse(buildPackage({ configDir: dir, sections: empty })["manifest.json"]!).minPlatformVersion;
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };

  it("refuses a month below it, whether or not a feature raises the package", () => {
    for (const declared of ["2026.09", "2026.01", "2025.12"]) {
      expect(() => declare(declared), declared).toThrow(
        `package-manifest.json#/minPlatformVersion: ${declared} is below this SDK's floor, 2026.10: set minPlatformVersion to 2026.10 or later`,
      );
      expect(() => declare(declared, true), `${declared} with a feature`).toThrow(/is below this SDK's floor, 2026\.10/);
    }
  });

  it("builds the floor itself and any later month, and leaves a value that is no month to verification", () => {
    expect(declare("2026.10")).toBe("2026.10");
    expect(declare("2027.01")).toBe("2027.01");
    expect(declare("next")).toBe("next");
    expect(declare("2026.9")).toBe("2026.9");
  });
});

describe("a field the app queries", () => {
  const platform = (flag: unknown, declared?: string): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const note = path.join(dir, "entities/note.json");
    const entity = JSON.parse(fs.readFileSync(note, "utf8"));
    if (flag !== undefined) entity.fields[0].queriedByApp = flag;
    fs.writeFileSync(note, JSON.stringify(entity));
    if (declared !== undefined) {
      const file = path.join(dir, "package-manifest.json");
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), minPlatformVersion: declared }));
    }
    try {
      const files = buildPackage({ configDir: dir, sections: empty });
      expect(JSON.parse(files[`objects/entity_field/note__${entity.fields[0].key}.json`]!).queriedByApp).toBe(flag);
      return JSON.parse(files["manifest.json"]!).minPlatformVersion;
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  };

  it("raises minPlatformVersion to the month that reads the member, and never lowers or invents one", () => {
    expect(QUERIED_BY_APP_PLATFORM).toBe("2027.01");
    expect(platform(undefined)).toBe("2026.10");
    expect(platform(true)).toBe(QUERIED_BY_APP_PLATFORM);
    expect(platform(false)).toBe(QUERIED_BY_APP_PLATFORM);
    expect(platform(true, "2027.03")).toBe("2027.03");
    expect(platform(true, "2026.12")).toBe(QUERIED_BY_APP_PLATFORM);
  });
});

describe("a percentile or a duration in a package's dashboards and views", () => {
  const tile = (measure: Record<string, unknown>) => ({
    kind: "number",
    id: "0190f8f4-0000-7000-8000-0000000000a1",
    label: "Open",
    query: { entity_id: "${entity:note}", measures: [{ id: "0190f8f4-0000-7000-8000-0000000000b1", primary: true, ...measure }] },
    position: { row: 0, col: 0, w: 6, h: 5 },
  });
  const duration = { from: "a", to: "b", unit: "hours" };
  const platform = (change: { tile?: Record<string, unknown>; summary?: Record<string, unknown>[]; minPlatformVersion?: string }): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    if (change.tile) {
      fs.mkdirSync(path.join(dir, "dashboards"));
      fs.writeFileSync(path.join(dir, "dashboards", "o.json"), JSON.stringify({ key: "o", name: "O", tiles: [tile(change.tile)] }));
    }
    if (change.summary) {
      const note = path.join(dir, "entities/note.json");
      const entity = JSON.parse(fs.readFileSync(note, "utf8"));
      entity.views[0].config = { summary: { metrics: change.summary } };
      fs.writeFileSync(note, JSON.stringify(entity));
    }
    if (change.minPlatformVersion) {
      const file = path.join(dir, "package-manifest.json");
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), minPlatformVersion: change.minPlatformVersion }));
    }
    return JSON.parse(buildPackage({ configDir: dir, sections: empty })["manifest.json"]!).minPlatformVersion;
  };

  it("raises minPlatformVersion for a tile or a view summary that holds one, and leaves a later month and a package without one alone", () => {
    expect(MEASURES_PLATFORM).toBe("2027.01");
    expect(platform({})).toBe("2026.10");
    expect(platform({ tile: { fn: "count" } })).toBe("2026.10");
    expect(platform({ tile: { fn: "percentile", field: "n", percentile: { p: 90 } } })).toBe(MEASURES_PLATFORM);
    expect(platform({ tile: { fn: "median", duration } })).toBe(MEASURES_PLATFORM);
    expect(platform({ summary: [{ id: "0190f8f4-0000-7000-8000-0000000000b2", fn: "avg", duration }] })).toBe(MEASURES_PLATFORM);
    expect(platform({ tile: { fn: "median", duration }, minPlatformVersion: "2027.03" })).toBe("2027.03");
  });

  it("reads only a member of a list of measures, not any member that happens to be named duration", () => {
    expect(holdsPercentileOrDuration({ tiles: [{ query: { measures: [{ fn: "sum", field: "n" }] } }] })).toBe(false);
    expect(holdsPercentileOrDuration({ tiles: [{ label: "x", duration: 3, query: { measures: [{ fn: "sum" }] } }] })).toBe(false);
    expect(holdsPercentileOrDuration({ config: { summary: { metrics: [{ fn: "percentile" }] } } })).toBe(true);
  });
});

describe("an entity's document contract", () => {
  const platform = (document: unknown, minPlatformVersion?: string, under: "document" | "work" = "document"): { month: string; carried: unknown } => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    if (document !== undefined) {
      const note = path.join(dir, "entities/note.json");
      const entity = JSON.parse(fs.readFileSync(note, "utf8"));
      if (under === "work") entity.work = { document };
      else entity.document = document;
      fs.writeFileSync(note, JSON.stringify(entity));
    }
    if (minPlatformVersion) {
      const file = path.join(dir, "package-manifest.json");
      fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), minPlatformVersion }));
    }
    const built = buildPackage({ configDir: dir, sections: empty });
    return { month: JSON.parse(built["manifest.json"]!).minPlatformVersion, carried: JSON.parse(built["objects/entity/note.json"]!).document };
  };
  const contract = { context_fields: [], extract_fields: ["kind"] };

  it("is carried as the entity's member and raises minPlatformVersion, which a later month and a package without one leave alone", () => {
    expect(DOCUMENT_PLATFORM).toBe("2027.06");
    expect(platform(undefined).month).toBe("2026.10");
    expect(platform(contract)).toEqual({ month: DOCUMENT_PLATFORM, carried: contract });
    expect(platform(contract, "2027.03").month).toBe(DOCUMENT_PLATFORM);
    expect(platform(contract, "2027.07").month).toBe("2027.07");
  });

  it("is refused when it is not an object", () => {
    expect(() => platform("yes")).toThrow("entities/note.json#/document: ");
  });

  it("is refused under work, with the code and the text AgentFlow refuses it with", () => {
    expect(() => platform(contract, undefined, "work")).toThrow(
      `entities/note.json#/work/document: ${DOCUMENT_CONTRACT_MOVED}: ${DOCUMENT_CONTRACT_MOVED_TEXT}`,
    );
    expect(DOCUMENT_CONTRACT_MOVED_TEXT).toBe(`The document contract is the entity's own "document" member since platform 2027.06, not part of "work".`);
  });
});

describe("entityOrder", () => {
  const keys = (files: Record<string, string>): string[] => JSON.parse(files["manifest.json"]!).objects.map((o: { key: string }) => o.key);
  it("lists entities sorted unless an order is given", () => {
    expect(keys(buildPackage({ configDir, sections: empty })).filter((k) => k.startsWith("entity:"))).toEqual(["entity:contact", "entity:note"]);
    const files = buildPackage({ configDir, sections: empty, entityOrder: ["note", "contact"] });
    expect(keys(files).filter((k) => k.startsWith("entity:"))).toEqual(["entity:note", "entity:contact"]);
  });
  it("refuses an order that does not name the entity files", () => {
    expect(() => buildPackage({ configDir, sections: empty, entityOrder: ["note"] })).toThrow("entities#: holds contact,note where entityOrder names note");
  });
});

describe("discovery", () => {
  const copy = (): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    return dir;
  };
  it.each(["entities", "agents", "skills"])("refuses a file in %s that is not .json (.SKILL.md for skills)", (where) => {
    const dir = copy();
    fs.writeFileSync(path.join(dir, where, "stray.yaml"), "");
    const kind = where === "skills" ? ".SKILL.md" : ".json";
    expect(() => buildPackage({ configDir: dir, sections: empty })).toThrow(`${where}#: stray.yaml is not a ${kind} file`);
  });
  it("refuses a file in dashboards that is not .json, and emits a dashboard after the entities", () => {
    const dir = copy();
    fs.mkdirSync(path.join(dir, "dashboards"));
    fs.writeFileSync(path.join(dir, "dashboards", "b.json"), JSON.stringify({ key: "b", name: "B", tiles: [] }));
    fs.writeFileSync(path.join(dir, "dashboards", "a.json"), JSON.stringify({ key: "a", name: "A", tiles: [] }));
    const files = buildPackage({ configDir: dir, sections: empty });
    const keys = JSON.parse(files["manifest.json"]!).objects.map((o: { key: string }) => o.key);
    expect(keys.slice(-2)).toEqual(["dashboard:a", "dashboard:b"]);
    expect(Object.keys(files)).toContain("objects/dashboard/a.json");
    fs.writeFileSync(path.join(dir, "dashboards", "stray.yaml"), "");
    expect(() => buildPackage({ configDir: dir, sections: empty })).toThrow("dashboards#: stray.yaml is not a .json file");
  });
  it("ignores dotfiles", () => {
    const dir = copy();
    fs.writeFileSync(path.join(dir, "entities", ".DS_Store"), "");
    expect(Object.keys(buildPackage({ configDir: dir, sections: empty }))).toContain("objects/entity/note.json");
  });
});

describe("an entity file's required members", () => {
  const without = (member: string, value?: unknown): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "entities", "note.json");
    const entity = JSON.parse(fs.readFileSync(file, "utf8"));
    if (value === undefined) delete entity[member];
    else entity[member] = value;
    fs.writeFileSync(file, JSON.stringify(entity));
    return dir;
  };
  it.each([
    ["name", undefined, "/name: a non-empty string"],
    ["name", 3, "/name: a non-empty string"],
    ["fields", undefined, "/fields: an array of fields"],
    ["fields", {}, "/fields: an array of fields"],
    ["views", undefined, "/views: an array of views"],
    ["access", undefined, "/access: an object with a mode and grants"],
    ["access", { mode: "restricted", grants: {} }, "/access/grants: must be an array"],
    ["access", { grants: [] }, "/access/mode: one of everyone, restricted"],
    ["access", { mode: "open", grants: [] }, "/access/mode: one of everyone, restricted"],
  ])("refuses %s %j with a location", (member, value, message) => {
    expect(() => buildPackage({ configDir: without(member, value), sections: empty })).toThrow(`entities/note.json#${message}`);
  });
});

describe("entity invariants", () => {
  const withNote = (members: object): string => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "entities", "note.json");
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), ...members }));
    return dir;
  };
  const rules = (groupId: string) => ({ rules: [{ key: "frozen", message: "Frozen", condition: { join: "and", leaves: [
    { kind: "write", write: { op: "actor", negate: true, test: { kind: "in_group", group_id: groupId } } }] } }] });
  it("adds rules and a stage model after conversation, against the manifest's parameters", () => {
    const stage = { stage_model: { status_field: "kind", transitions: [] } };
    const conversation = { conversation: { messages: { entity_id: "${entity:contact}", via: "ticket" } } };
    const files = buildPackage({ configDir: withNote({ ...conversation, ...stage, ...rules("${param:support_group_id}") }), sections: empty });
    const note = JSON.parse(files["objects/entity/note.json"]!);
    expect(Object.keys(note).slice(-3)).toEqual(["conversation", "rules", "stage_model"]);
    expect(note.rules[0].condition.leaves[0].write.test.group_id).toBe("@param:support_group_id");
  });
  it("refuses a grant to a parameter that is not a group_ref of the manifest", () => {
    const access = (id: string) => ({ access: { mode: "restricted", grants: [{ principal: { kind: "group", id }, operations: [{ operation: "read", scope: "organization" }] }] } });
    expect(() => buildPackage({ configDir: withNote(access("${param:support_group_id}")), sections: empty })).not.toThrow();
    expect(() => buildPackage({ configDir: withNote(access("${param:automation_principal_id}")), sections: empty })).toThrow(
      "entities/note.json#/access/grants/0/principal/id: automation_principal_id is not a group_ref parameter",
    );
  });
  it("refuses a group that is not a group_ref parameter of the manifest", () => {
    expect(() => buildPackage({ configDir: withNote(rules("${param:automation_principal_id}")), sections: empty })).toThrow(
      "entities/note.json#/rules/0/condition/leaves/0/write/test/group_id: automation_principal_id is not a group_ref parameter",
    );
  });
  describe("a source", () => {
    const sourced = (sources: Record<string, object>): string => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
      fs.cpSync(configDir, dir, { recursive: true });
      const manifest = path.join(dir, "package-manifest.json");
      const source = JSON.parse(fs.readFileSync(manifest, "utf8"));
      source.parameters.push({ key: "erp", type: "connection_ref", required: true, label: "ERP" });
      fs.writeFileSync(manifest, JSON.stringify(source));
      for (const [key, member] of Object.entries(sources)) {
        const file = path.join(dir, "entities", `${key}.json`);
        fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), source: member }));
      }
      return dir;
    };
    const contact = { connection: "${param:erp}", stream: "contact", fields: { email: { from: "email" } }, on_delete: "delete" };
    const note = {
      connection: "${param:erp}",
      stream: "note",
      fields: { body: { from: "text" }, ticket: { ref: "${entity:contact}", key: ["contact_erp_id"] } },
      on_delete: "delete",
    };
    it("is written into the entity's body with its sentinels, after the members that precede it", () => {
      const files = buildPackage({ configDir: sourced({ contact, note }), sections: empty });
      const body = JSON.parse(files["objects/entity/note.json"]!);
      expect(Object.keys(body).at(-1)).toBe("source");
      expect(body.source.connection).toBe("@param:erp");
      expect(body.source.fields.ticket.ref).toBe("@obj:entity:contact");
    });
    it("is refused where verification would refuse it, before the package is written", () => {
      expect(() => buildPackage({ configDir: sourced({ note }), sections: empty })).toThrow(
        "entities/note.json#/source/fields/ticket/ref: contact is not read through the same connection as note",
      );
    });
  });
});

describe("a conversation bound to a channel", () => {
  const options = (...values: string[]) => values.map((value) => ({ value, label: value }));
  const access = { mode: "restricted", grants: [{ principal: { kind: "group", id: "${param:support_group_id}" }, design: false,
    operations: [{ operation: "read", scope: "organization" }, { operation: "list", scope: "organization" }] }] };
  const chat = {
    key: "chat", name: "Chat", natural_key: [], views: [{ key: "all", name: "Chats" }], access,
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "channel", label: "Channel", type: "text" },
      { key: "customer", label: "Customer", type: "text" },
      { key: "previous", label: "Continues", type: "reference", target_entity_id: "${entity:chat}" },
      { key: "count", label: "Count", type: "number" },
    ],
  };
  const chatMessage = {
    key: "chat_message", name: "Chat message", views: [{ key: "all", name: "Messages" }], access,
    natural_key: [{ fields: ["key"] }],
    fields: [
      { key: "chat", label: "Chat", type: "reference", target_entity_id: "${entity:chat}" },
      { key: "seq", label: "Order", type: "number" },
      { key: "posted_at", label: "Posted", type: "datetime" },
      { key: "author", label: "Author", type: "enum", enum_values: options("customer", "bot", "staff", "note") },
      { key: "body", label: "Body", type: "text" },
      { key: "status", label: "Status", type: "enum", enum_values: options("draft", "sent") },
      { key: "key", label: "Key", type: "text" },
      { key: "delivery", label: "Delivery", type: "text" },
      { key: "outcome", label: "Outcome", type: "enum", enum_values: options("queued", "sent", "failed") },
    ],
  };
  const conversation = (channel: unknown, over: object = {}) => ({
    messages: { entity_id: "${entity:chat_message}", via: "chat" }, order: "seq",
    author: { field: "author", speakers: { customer: "user", bot: "assistant", staff: "assistant", note: "exclude" } },
    body: "body", status: { field: "status", draft: "draft" }, key: "key", channel, ...over,
  });
  const channel = {
    connections: "${param:chat}", authors: { customer: "customer", agent: "bot", person: "staff" }, sent: "sent",
    fill: { channel: "channel", customer: "customer", continues: "previous", delivery: "delivery" },
  };
  const built = (conv: unknown, thread: object = {}, more: object[] = [], sections: Parameters<typeof buildPackage>[0]["sections"] = empty) => () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const manifest = path.join(dir, "package-manifest.json");
    const source = JSON.parse(fs.readFileSync(manifest, "utf8"));
    source.parameters.push(
      { key: "chat", type: "connection_ref", required: true, label: "Chat", category: "messaging" },
      ...more,
      { key: "inbox", type: "connection_ref", required: true, label: "Inbox", category: "email" },
      { key: "any_account", type: "connection_ref", required: true, label: "Any" },
    );
    fs.writeFileSync(manifest, JSON.stringify(source));
    fs.writeFileSync(path.join(dir, "entities", "chat.json"), JSON.stringify({ ...chat, conversation: conv, ...thread }));
    fs.writeFileSync(path.join(dir, "entities", "chat_message.json"), JSON.stringify({ ...chatMessage, conversation: null }));
    return buildPackage({ configDir: dir, sections });
  };

  it("carries the channel with its parameter, one connection or a set, as a sentinel and raises the month", () => {
    const files = built(conversation(channel))();
    expect(JSON.parse(files["objects/entity/chat.json"]!).conversation.channel).toEqual({ ...channel, connections: "@param:chat" });
    const set = { key: "channels", type: "connection_ref", required: true, label: "Channels", category: "messaging", multiple: true };
    expect(JSON.parse(built(conversation({ ...channel, connections: "${param:channels}" }), {}, [set])()["objects/entity/chat.json"]!)
      .conversation.channel.connections).toBe("@param:channels");
    expect(CONVERSATION_CHANNEL_PLATFORM).toBe("2028.02");
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe(CONVERSATION_CHANNEL_PLATFORM);
    expect(JSON.parse(built(conversation(undefined, { order: "posted_at" }))()["manifest.json"]!).minPlatformVersion).not.toBe(CONVERSATION_CHANNEL_PLATFORM);
  });

  it("refuses what AgentFlow's verification and install refuse of a channel", () => {
    const at_ = (pointer: string) => `entities/chat.json#/conversation${pointer}`;
    const invalid = "(entity.conversation_channel_invalid)";
    const rows: [string, unknown, object, string][] = [
      ["an email parameter", { ...channel, connections: "${param:inbox}" }, {}, `${at_("/channel/connections")}: inbox is an email connection, which a conversation's channel cannot be written from (messaging)`],
      ["a parameter with no category", { ...channel, connections: "${param:any_account}" }, {}, `${at_("/channel/connections")}: any_account declares no category, and a conversation's channel binds only messaging connections: give it category messaging`],
      ["a parameter that is no connection", { ...channel, connections: "${param:support_group_id}" }, {}, `${at_("/channel/connections")}: support_group_id is not a connection_ref parameter of the package ${invalid}`],
      ["a list of connections", { ...channel, connections: ["${param:chat}"] }, {}, at_("/channel/connections")],
      ["an unknown member", { ...channel, colour: "red" }, {}, `${at_("/channel/colour")}: a member the builder has no rule for`],
      ["no person option", { ...channel, authors: { customer: "customer", agent: "bot" } }, {}, `${at_("/channel/authors/person")}: authors.person is an option of the author field ${invalid}`],
      ["an author option the field lacks", { ...channel, authors: { ...channel.authors, system: "robot" } }, {}, `${at_("/channel/authors/system")}: robot is not an option of author ${invalid}`],
      ["a customer spoken as the assistant", { ...channel, authors: { ...channel.authors, customer: "bot" } }, {}, `${at_("/channel/authors/customer")}: the customer option bot must be spoken as user in author.speakers ${invalid}`],
      ["the draft option as sent", { ...channel, sent: "draft" }, {}, `${at_("/channel/sent")}: draft must be an option of status other than the draft option ${invalid}`],
      ["a thread fill the entity lacks", { ...channel, fill: { customer_name: "name" } }, {}, `${at_("/channel/fill/customer_name")}: name is not a field of chat: fill.customer_name names a field the thread entity declares ${invalid}`],
      ["a thread fill of the wrong type", { ...channel, fill: { channel: "count" } }, {}, `${at_("/channel/fill/channel")}: count must be a text field ${invalid}`],
      ["continues to another entity", { ...channel, fill: { continues: "title" } }, {}, `${at_("/channel/fill/continues")}: title must be a reference to chat itself ${invalid}`],
      ["delivery on a role's field", { ...channel, fill: { delivery: "body" } }, {}, `${at_("/channel/fill/delivery")}: body already plays a role; delivery needs a field of its own ${invalid}`],
      ["delivery missing a state", { ...channel, fill: { delivery: "outcome" } }, {}, `${at_("/channel/fill/delivery")}: outcome must be a text field, or an enum field offering queued, sent, delivered, read, failed, interrupted ${invalid}`],
      ["an order by date-time", channel, { order: "posted_at" }, `${at_("/order")}: posted_at is a datetime field, and a conversation bound to a channel orders by a plain number field the platform fills from the channel thread's own sequence ${invalid}`],
    ];
    for (const [name, value, over, refusal] of rows) expect(built(conversation(value, over)), name).toThrow(refusal);
    expect(built(conversation(channel), { requires_unit_classification: true }), "unit classification")
      .toThrow(`${at_("/channel")}: chat requires unit classification, and the platform has no unit to file a customer's message in ${invalid}`);
  });

  const appChannel = { ...channel, fill: { delivery: "delivery" }, thread_record: "app" };

  it("carries a conversation whose app creates its thread records, and refuses what AgentFlow refuses of it", () => {
    const files = built(conversation(appChannel), { requires_unit_classification: true })();
    expect(JSON.parse(files["objects/entity/chat.json"]!).conversation.channel).toEqual({ ...appChannel, connections: "@param:chat" });
    expect(JSON.parse(built(conversation({ ...channel, thread_record: "platform" }))()["objects/entity/chat.json"]!).conversation.channel.thread_record)
      .toBe("platform");
    const at_ = (pointer: string) => `entities/chat.json#/conversation/channel${pointer}`;
    const appFills = "the app creates the thread record when thread_record is app, so the platform fills nothing on chat; the app sets its own fields, and fill may name only delivery (entity.conversation_channel_invalid)";
    const rows: [string, unknown, string][] = [
      ["an unknown value", { ...appChannel, thread_record: "workflow" }, `${at_("/thread_record")}: thread_record is "platform", the default, or "app", not "workflow" (entity.conversation_channel_invalid)`],
      ...(["channel", "customer", "customer_name", "continues"] as const).map((member): [string, unknown, string] =>
        [`a ${member} fill`, { ...appChannel, fill: { [member]: "customer" } }, `${at_(`/fill/${member}`)}: ${appFills}`]),
    ];
    for (const [name, value, refusal] of rows) expect(built(conversation(value)), name).toThrow(refusal);
  });

  it("links a record to a channel thread only on an entity whose app creates its thread records", () => {
    const opening = workflow("opening", "Opening", "Opens a chat", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Opening", [start(), create("open", "Open", "${entity:chat}", [bind("customer", ref("trigger.from_value"))], { channelThread: "{{ trigger.channel_thread_id }}" }), end("done", "Done")],
        edges(["e1", "start", "open"], ["e2", "open", "done"])));
    const sections = merge([{ workflows: { opening } }], ["opening"]);
    const files = built(conversation(appChannel), {}, [], sections)();
    expect(JSON.parse(files["objects/workflow/opening.json"]!).nodes[1].parameters.channelThread).toBe("{{ trigger.channel_thread_id }}");
    expect(built(conversation(channel), {}, [], sections)).toThrow(
      "workflow opening#/graph/nodes/1/parameters/channelThread: open links its record to a channel thread, and entity:chat is not a conversation bound to a channel whose app creates its thread records: " +
        'set conversation.channel.thread_record to "app" on it, or leave channelThread out (entity_record.channel_thread_not_app)',
    );
    const elsewhere = workflow("opening", "Opening", "Opens a chat", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
      graph("Opening", [start(), create("open", "Open", "${dep:rfx/erp-core#entity:ticket}", [], { channelThread: "{{ trigger.channel_thread_id }}" }), end("done", "Done")],
        edges(["e1", "start", "open"], ["e2", "open", "done"])));
    expect(built(conversation(appChannel), {}, [], merge([{ workflows: { opening: elsewhere } }], ["opening"]))).toThrow(
      'workflow opening#/graph/nodes/1/parameters/channelThread: open links its record to a channel thread, and the entity it writes, "@dep:rfx/erp-core#entity:ticket", is not this package\'s: ' +
        "only the app that binds an entity's conversation links its thread records. " +
        'Leave channelThread out, or link a record of an entity of this package whose conversation.channel.thread_record is "app" (thread_record_not_app)',
    );
  });
});

describe("a package that depends on another", () => {
  const DEP = "${dep:rfx/erp-core#entity:purchase_order_line}";
  const requires = [{ id: "rfx/erp-core", range: "^1.0.0", access: { "entity:purchase_order_line": { access: "read", fields: [] } } }];
  const build = (change: (manifest: any, entity: any) => void): Record<string, string> => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const note = path.join(dir, "entities/note.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    const entity = JSON.parse(fs.readFileSync(note, "utf8"));
    manifest.parameters.push(
      { key: "erp", type: "connection_ref", category: "erp", required: true, label: "ERP connection", help: "The ERP." },
      { key: "title", type: "text", required: false, label: "Title", help: "A title." },
    );
    change(manifest, entity);
    fs.writeFileSync(file, JSON.stringify(manifest));
    fs.writeFileSync(note, JSON.stringify(entity));
    return buildPackage({ configDir: dir, sections: empty });
  };
  const withLine = (m: any, e: any): void => {
    e.fields.push({ key: "po_line", label: "Line", type: "reference", target_entity_id: DEP });
    m.requires.packages = requires;
  };

  it("writes exports as logical keys and refuses one that names no entity", () => {
    expect(JSON.parse(build((m) => { m.exports = ["${entity:note}"]; })["manifest.json"]!).exports).toEqual(["entity:note"]);
    expect(JSON.parse(build(() => {})["manifest.json"]!).exports).toEqual([]);
    expect(() => build((m) => { m.exports = ["${entity:ghost}"]; })).toThrow(/names no entity/);
    expect(() => build((m) => { m.exports = ["${entity:note}", "${entity:note}"]; })).toThrow(/twice/);
  });
  it("passes requires.packages through and translates a dep reference", () => {
    const files = build(withLine);
    expect(JSON.parse(files["manifest.json"]!).requires.packages).toEqual(requires);
    expect(JSON.parse(files["objects/entity_field/note__po_line.json"]!).target_entity_id).toBe("@dep:rfx/erp-core#entity:purchase_order_line");
  });
  it("names a required package's entity in a create form's picker", () => {
    const withForm = (m: any, e: any): void => {
      withLine(m, e);
      e.create_form = { name: "Note", schema: { type: "object", properties: {
        po_line: { type: "string", format: "entity", "x-entity": DEP, "x-entityField": "po_line" } } } };
    };
    const form = JSON.parse(build(withForm)["objects/form/note.json"]!);
    expect(form.schema_json.properties.po_line["x-entity"]).toBe("@dep.key:rfx/erp-core#entity:purchase_order_line");
    expect(() => build((m, e) => { withForm(m, e); m.requires.packages = []; })).toThrow(/rfx\/erp-core/);
  });
  it("refuses a dep reference to a package the manifest does not require", () => {
    expect(() => build((m, e) => { withLine(m, e); m.requires.packages = []; })).toThrow(/rfx\/erp-core/);
    expect(() => build((m, e) => { withLine(m, e); delete m.requires.packages; })).toThrow(/rfx\/erp-core/);
  });
  it("refuses a dep reference that is not a package id and an entity key", () => {
    for (const bad of ["${dep:erp-core#entity:x}", "${dep:rfx/erp--core#entity:x}", "${dep:rfx/erp-core-#entity:x}", "${dep:RFX/erp#entity:x}", "${dep:rfx/erp-core#entity:x-y}", "${dep:r/erp#entity:x}"]) {
      expect(() => build((m, e) => { withLine(m, e); e.fields.at(-1).target_entity_id = bad; }), bad).toThrow(/authoring reference the builder does not know/);
    }
  });
  it("translates an egress connection entry and refuses one naming no connection parameter", () => {
    const egress = (connection: string) => (m: any) => { m.egress = [{ connection, purpose: "Reading the ERP" }]; };
    expect(JSON.parse(build(egress("${param:erp}"))["manifest.json"]!).egress).toEqual([{ connection: "@param:erp", purpose: "Reading the ERP" }]);
    expect(() => build(egress("${param:title}"))).toThrow(/title is not a connection_ref parameter/);
    expect(() => build(egress("${param:nope}"))).toThrow(/nope is not a connection_ref parameter/);
    expect(() => build(egress("erp"))).toThrow(/must be a \$\{param:key\}/);
    const written = (m: any) => { m.egress = [{ host: "api.example.com", purpose: "Sends ${total} to ops" }, { connection: "${param:erp}", purpose: "Reads ${all}" }]; };
    expect(JSON.parse(build(written)["manifest.json"]!).egress).toEqual([
      { host: "api.example.com", purpose: "Sends ${total} to ops" },
      { connection: "@param:erp", purpose: "Reads ${all}" },
    ]);
  });
});

describe("an assistant label for the name field", () => {
  it("is taken, since every entity has a name field the install adds", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    manifest.assistant = { labels: { vi: { note: { fields: { name: "Tên" } } } } };
    fs.writeFileSync(file, JSON.stringify(manifest));
    expect(JSON.parse(buildPackage({ configDir: dir, sections: empty })["manifest.json"]!).assistant.labels.vi.note.fields).toEqual({ name: "Tên" });
    manifest.assistant = { labels: { vi: { note: { fields: { ghost: "Ma" } } } } };
    fs.writeFileSync(file, JSON.stringify(manifest));
    expect(() => buildPackage({ configDir: dir, sections: empty })).toThrow(/ghost/);
  });
});

describe("a Groups picker in a create form", () => {
  const GROUPS = "ffffffff-0000-0000-0000-000000000002";
  const build = (listed: boolean): Record<string, string> => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const note = path.join(dir, "entities/note.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    const entity = JSON.parse(fs.readFileSync(note, "utf8"));
    if (listed) manifest.requires.entities.push({ key: "group", access: "read", fields: {} });
    entity.fields.push({ key: "visible_to", label: "Visible to", type: "reference_list", target_entity_id: GROUPS, sortable: false });
    entity.create_form = { name: "Note", schema: { type: "object", properties: {
      visible_to: { type: "array", items: { type: "string", format: "entity" }, "x-entity": "group", "x-entityField": "visible_to" } } } };
    fs.writeFileSync(file, JSON.stringify(manifest));
    fs.writeFileSync(note, JSON.stringify(entity));
    return buildPackage({ configDir: dir, sections: empty });
  };
  it("builds as the key form once the manifest lists group, and is refused until then", () => {
    const form = JSON.parse(build(true)["objects/form/note.json"]!);
    expect(form.schema_json.properties.visible_to["x-entity"]).toBe("@req.key:entity:group");
    expect(JSON.parse(build(true)["objects/entity_field/note__visible_to.json"]!).target_entity_id).toBe("@req:entity:group");
    expect(() => build(false)).toThrow("@req:entity:group names no object, parameter or required entity of the package");
  });
});

describe("a workflow shipped switched on as a tool", () => {
  // acme_inbound_message_desk_for_teams__ is 37 characters, so a local key of 27 makes the installed key 64. A key that
  // short also keeps the start grant, start_<key>, within AgentFlow's 40 characters.
  const id = "acme/inbound-message-desk-for-teams";
  const prefix = "acme_inbound_message_desk_for_teams__";
  const sections = (workflows: Record<string, { key: string; tool_enabled?: boolean }>) => ({
    workflows: workflows as never,
    order: Object.keys(workflows),
    triggers: {},
    actions: {},
  });
  const message = (local: string) =>
    `workflow "${local}": its installed key "${prefix}${local}" is longer than 64 characters, so MCP and A2A clients are not offered it as a tool of its own`;

  it("an installed key over 64 characters warns", () => {
    const at64 = "k".repeat(27);
    const at65 = "k".repeat(28);
    expect(toolWarnings(id, sections({ a: { key: at64, tool_enabled: true } }))).toEqual([]);
    expect(toolWarnings(id, sections({ a: { key: at65, tool_enabled: true } }))).toEqual([message(at65)]);
    // A long key that is not switched on is not offered, so there is nothing to warn about.
    expect(toolWarnings(id, sections({ a: { key: at65 }, b: { key: at65 + "b", tool_enabled: false } }))).toEqual([]);
    expect(toolWarnings(id, sections({ a: { key: at65, tool_enabled: true }, b: { key: "short", tool_enabled: true } }))).toEqual([message(at65)]);
  });

  it("build prints the warning, exits 0, and carries it in --json", async () => {
    const app = copyApp();
    const file = path.join(app, "config/package-manifest.json");
    fs.writeFileSync(file, JSON.stringify({ ...JSON.parse(fs.readFileSync(file, "utf8")), id }));
    const local = "k".repeat(28);
    const tiny = {
      ...workflow(local, "Tiny", "A tool", INITIATOR, restricted("support_group_id"), graph("Tiny", [start(), end("done", "Done")], edges(["e1", "start", "done"]))),
      tool_enabled: true,
    };
    writeApp(app, `export default { sections: ${JSON.stringify({ workflows: { [local]: tiny }, order: [local], triggers: {}, actions: {} })}, entityOrder: ["note", "contact"] };\n`);
    const out = await runCli(app, ["build"]);
    expect(out.code).toBe(0);
    expect(out.stderr).toBe(`warning: ${message(local)}\n`);
    expect(JSON.parse(fs.readFileSync(path.join(app, `package/objects/workflow/${local}.json`), "utf8")).toolEnabled).toBe(true);
    expect(JSON.parse((await runCli(app, ["build", "--json"])).stdout).warnings).toEqual([message(local)]);
  });
});

describe("an action whose workflow requires a start parameter", () => {
  const schema = (properties: Record<string, unknown>, required: string[]) => ({ type: "object", properties, required });
  const sections = (inputSchema: unknown, inputMap: unknown[], scope?: string) => ({
    workflows: {
      summarize: workflow("summarize_note", "Summarize", "Summarizes a note", INITIATOR, restricted("support_group_id"),
        graph("Summarize", [start({ subject: "${entity:note}", params: true }), end("done", "Done")], edges(["e1", "start", "done"])), inputSchema),
    },
    order: ["summarize"],
    triggers: {},
    actions: { summarize: { entity: "note", action: { workflow_id: "${workflow:summarize_note}", key: "summarize", label: "Summarize", ...(scope ? { scope } : {}), input_map: inputMap } } },
  });
  const message =
    'action "summarize": workflow summarize_note requires kind, which neither AgentFlow\'s button nor <agentflow-start-form> asks for, so every run the action starts fails at its Start step: bind it in input_map ({ from: "record.<field>", to: "params.kind" }), give it a default, or leave it out of required';
  const subject = { from: "record.id", to: "subject" };
  const kind = schema({ kind: { type: "string" } }, ["kind"]);

  it("warns for a required parameter nothing gives, and only for that one", () => {
    const warnings = (inputSchema: unknown, inputMap: unknown[], scope?: string) => actionInputWarnings(sections(inputSchema, inputMap, scope));
    expect(warnings(kind, [subject])).toEqual([message]);
    expect(warnings(kind, [subject, { from: "record.kind", to: "params.kind" }])).toEqual([]);
    expect(warnings(schema({ kind: { type: "string", default: "staff" } }, ["kind"]), [subject])).toEqual([]);
    expect(warnings(schema({ kind: { type: "string" } }, []), [subject])).toEqual([]);
    // A list of files may take a folder, which the dialog asks for.
    expect(warnings(schema({ attachments: { type: "array", items: { type: "string", format: "attachment" } } }, ["attachments"]), [subject])).toEqual([]);
    // "default" leaves the parameter to a default the property does not have.
    expect(warnings(kind, [subject, { from: "default", to: "params.kind" }])).toEqual([message]);
    // Only a launch from a selection reads parent.id, and a row-only action is never launched from one.
    expect(warnings(kind, [subject, { from: "parent.id", to: "params.kind" }])).toEqual([message]);
    expect(warnings(kind, [{ from: "parent.id", to: "params.kind" }], "both")).toEqual([]);
    // <agentflow-start-form> starts a bulk-only action as a row, so the record gives it there.
    expect(warnings(kind, [{ from: "record.kind", to: "params.kind" }], "bulk")).toEqual([]);
  });

  it("build prints the warning, exits 0, and carries it in --json", async () => {
    const app = copyApp();
    writeApp(app, `export default { sections: ${JSON.stringify(sections(kind, [subject]))}, entityOrder: ["note", "contact"] };\n`);
    const out = await runCli(app, ["build"]);
    expect(out.code).toBe(0);
    expect(out.stderr).toBe(`warning: ${message}\n`);
    expect(JSON.parse((await runCli(app, ["build", "--json"])).stdout).warnings).toEqual([message]);
  });
});

describe("triggers in a package", () => {
  it("refuses a second trigger on one workflow, which the install refuses", () => {
    const w = workflow("one", "One", "A one step workflow", INITIATOR, restricted("support_group_id"), graph("One", [start(), end("done", "Done")], edges(["e1", "start", "done"])));
    const nightly = { workflow: "one", kind: "schedule", config: { cron: "0 18 * * *", timezone: "UTC" } };
    const build = (triggers: Record<string, unknown>) =>
      buildPackage({ configDir, sections: { workflows: { one: w }, order: ["one"], triggers, actions: {} } as never });
    expect(build({ nightly })["objects/trigger/nightly.json"]).toBeDefined();
    expect(() => build({ nightly, weekly: { ...nightly, config: { cron: "0 6 * * 1", timezone: "UTC" } } })).toThrow(
      "trigger weekly#/workflow: one already has trigger nightly: a workflow has at most one trigger",
    );
  });

  it("refuses a Call to a workflow a trigger starts, which AgentFlow's lint refuses", () => {
    const flow = (key: string, steps: unknown[], path: [string, string, string][]) =>
      workflow(key, key, "A workflow of the test", INITIATOR, restricted("support_group_id"), graph(key, [start(), ...steps, end("done", "Done")] as never, edges(...path)));
    const workflows = {
      stop: flow("stop", [], [["e1", "start", "done"]]),
      sweep: flow("sweep", [call("each", "Stop it", "${workflow:stop}")], [["e1", "start", "each"], ["e2", "each", "done"]]),
    };
    const nightly = (key: string) => ({ workflow: key, kind: "schedule", config: { cron: "0 18 * * *", timezone: "UTC" } });
    const build = (triggers: Record<string, unknown>) => () =>
      buildPackage({ configDir, sections: { workflows, order: ["stop", "sweep"], triggers, actions: {} } as never });
    expect(build({ nightly: nightly("sweep") })).not.toThrow();
    expect(build({ nightly: nightly("stop") })).toThrow(
      "workflow sweep#/graph/nodes/1/parameters/workflowId: step each calls stop, which trigger nightly starts, and a workflow that starts from a trigger cannot be called",
    );
  });
});

describe("a condition that reads one item of a list", () => {
  const status = (path: string) => ({ "==": [{ var: path }, "pending"] });

  it("is refused with a bracket in a Decision, and builds with a dot", () => {
    const build = (path: string) => () => {
      const nodes = [start(), decision("which", "Which", [["e2", status(path)], ["e3", null]]), end("yes", "Yes"), end("no", "No")];
      const w = workflow("one", "One", "A workflow of the test", INITIATOR, restricted("support_group_id"), graph("One", nodes as never, edges(["e1", "start", "which"], ["e2", "which", "yes"], ["e3", "which", "no"])));
      return buildPackage({ configDir, sections: { workflows: { one: w }, order: ["one"], triggers: {}, actions: {} } as never });
    };
    expect(build("nodes.find.output.links.0.attributes.status")).not.toThrow();
    expect(build("nodes.find.output.links[0].attributes.status")).toThrow(
      "a condition cannot read nodes.find.output.links[0].attributes.status: with a bracket it always reads as null, and nothing fails. Write nodes.find.output.links.0.attributes.status, with a dot",
    );
    expect(build("nodes.find.output.links[-1].attributes.status")).toThrow("nothing fails. Put the value in a variable with setvar");
    for (const path of ["subject.record.files[0].name", "subject.record.files.0.name"]) {
      expect(build(path), path).toThrow(`a condition cannot read ${path}, one item of a list the record holds`);
    }
  });

  it("is refused in an entity's file, a trigger's filter and an action's visible_when", () => {
    expect(() => buildNote({ views: [{ key: "page", kind: "detail", field_visibility: [{ field: "kind", visible_when: status("tags[0]") }] }] }, false)).toThrow(
      "entities/note.json#/views/0/field_visibility/0/visible_when/==/0/var: a condition cannot read tags[0], one item of a list the record holds",
    );
    const categories = Object.fromEntries(["staff", "ai_summary", "held_message", "system", "event"].map((s) => [s, "active"]));
    const routed = (path: string) => () => buildNote({ work: { lifecycle: { status_field: "kind", categories }, assignable: { rules: [{ on: "start", when: status(path), assign: [{ kind: "dynamic", source: { type: "creator" } }] }] } } }, false);
    expect(routed("tags.0")).not.toThrow();
    expect(routed("tags[0]")).toThrow("#/work/assignable/rules/0/when/==/0/var: a condition cannot read tags[0]");
    const w = workflow("one", "One", "A workflow of the test", INITIATOR, restricted("support_group_id"), graph("One", [start(), end("done", "Done")], edges(["e1", "start", "done"])));
    const changed = { workflow: "one", kind: "entity_record", config: { entity_id: "${entity:note}", events: ["updated"], filter: status("tags[0]") } };
    expect(() => buildPackage({ configDir, sections: { workflows: { one: w }, order: ["one"], triggers: { changed }, actions: {} } as never })).toThrow(
      "nothing fails. Write tags.0, with a dot",
    );
    const close = { entity: "note", action: { key: "close", workflow_id: "${workflow:one}", label: "Close", scope: "row", mode: "button", visible_when: status("tags[0]") } };
    expect(() => buildPackage({ configDir, sections: { workflows: { one: w }, order: ["one"], triggers: {}, actions: { close } } as never })).toThrow(
      "action close#/action/visible_when/==/0/var: a condition cannot read tags[0], one item of a list the record holds",
    );
  });
});

describe("a Human step's page in a package", () => {
  const build = (page: unknown, ui: boolean, declared?: string): Record<string, string> => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "app-builder-"));
    fs.cpSync(configDir, dir, { recursive: true });
    const file = path.join(dir, "package-manifest.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
    if (ui) manifest.ui = { kind: "module", entry: "ui/index.js", contract: 2 };
    if (declared) manifest.minPlatformVersion = declared;
    fs.writeFileSync(file, JSON.stringify(manifest));
    const review = node("review", "Review", "human", page === undefined ? {} : { page });
    const w = workflow("one", "One", "A one step workflow", INITIATOR, restricted("support_group_id"), graph("One", [start(), review, end("done", "Done")], edges(["e1", "start", "review"], ["e2", "review", "done"])));
    return buildPackage({ configDir: dir, sections: { workflows: { one: w }, order: ["one"], triggers: {}, actions: {} } });
  };
  const page = { path: "/tasks/{{ record_id }}", mode: "redirect" };

  it("a package with a task page needs platform 2027.02, and a later month stays", () => {
    expect(TASK_PAGES_PLATFORM).toBe("2027.02");
    const month = (files: Record<string, string>): string => JSON.parse(files["manifest.json"]!).minPlatformVersion;
    expect(month(build(page, true))).toBe("2027.02");
    expect(month(build(page, true, "2027.04"))).toBe("2027.04");
    expect(month(build(undefined, true))).toBe("2026.10");
    expect(JSON.parse(build(page, true)["objects/workflow/one.json"]!).nodes[1].parameters.page).toEqual(page);
  });

  it("a package whose loop updates a record names no platform month of its own", () => {
    const save = update("save", "Save", "${entity:note}", "subject.record_id", [], { expect: { fields: { title: "x" } } });
    const review = node("review", "Review", "human", {
      actions: [{ id: "done", label: "Done", edgeIds: ["e3"] }, { id: "back", label: "Back", edgeIds: ["e4"] }],
    });
    const g = graph(
      "One",
      [start(), save, review, end("done", "Done")],
      edges(["e1", "start", "save"], ["e2", "save", "review"], ["e3", "review", "done"], ["e4", "review", "save"]),
    );
    const w = workflow("one", "One", "A one step workflow", INITIATOR, restricted("support_group_id"), g);
    const files = buildPackage({ configDir, sections: { workflows: { one: w }, order: ["one"], triggers: {}, actions: {} } });
    expect(JSON.parse(files["manifest.json"]!).minPlatformVersion).toBe("2026.10");
  });

  it("refuses a page without the package's ui, naming the step", () => {
    expect(() => build(page, false)).toThrow("workflow one#/graph/nodes/1/parameters/page: needs the package's ui");
  });
});
