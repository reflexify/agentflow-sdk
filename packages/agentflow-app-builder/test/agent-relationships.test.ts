import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildPackage } from "../src/build.js";
import { convertDraft } from "../src/draft/convert.js";
import { AGENT_RELATIONSHIPS_PLATFORM, merge } from "../src/index.js";
import { writeStoredZip } from "../src/seal/zip.js";
import { listFiles } from "../src/ui.js";
import { edges, end, graph, node, restricted, servicePrincipal, start, workflow } from "../src/workflow.js";

const mini = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures/mini/config");
const ABOUT = "${relationship:note_contact}";
const LISTED = ["@obj.key:relationship:note_contact"];
const MODEL = "${param:support_group_id}";
const limit = { entities: [], memory_types: ["${memory_type:known_issue}"] };

// The mini package with a relationship, a memory relationship and an agent whose profile holds `profile`.
function config(profile: object): string {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agent-relationships-")), "config");
  fs.cpSync(mini, dir, { recursive: true });
  const any = { minimum: 0, maximum: null };
  const files = {
    "relationships/note_contact.json": {
      key: "note_contact", display_name: "About", start_entity: "${entity:note}", end_entity: "${entity:contact}",
      allow_self_reference: false, cardinality: { ends_per_start: any, starts_per_end: any },
    },
    "memory_types/known_issue.json": {
      key: "known_issue", name: "Known issue", describe: "A fault", title: "{{ symptom }}", review: "changes",
      fields: { type: "object", properties: { symptom: { type: "string", title: "Symptom" } } },
      grants: [{ to: "everyone", level: "read" }],
    },
    "memory_relationships/affects.json": {
      key: "affects", name: "Affects", description: "What it affects", review: "none",
      from: { kind: "memory_type", id: "${memory_type:known_issue}" }, to: { kind: "entity", id: "${entity:contact}" },
    },
    "agents/helper.json": { key: "helper", name: "Helper", profile: { model: MODEL, ...profile }, read_limit: limit },
  };
  for (const [rel, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), JSON.stringify(body));
  }
  return dir;
}

const ask = (parameters: object) => node("ask", "Ask", "agent", { promptTemplate: "Answer.", ...parameters });
const own = (relationships?: unknown) => ask({ systemPrompt: "You answer.", model: MODEL, ...(relationships === undefined ? {} : { relationships }) });
const learn = node("learn", "Learn", "learn", {
  learn: { types: ["${memory_type:known_issue}"], relationships: ["${memory_relationship:affects}"], sources: [] },
});
const build = (profile: object, ...steps: ReturnType<typeof node>[]) =>
  buildPackage({
    configDir: config(profile),
    sections: merge(
      [
        {
          workflows: {
            one: workflow(
              "one", "Tiny", "A small workflow", servicePrincipal("automation_principal_id"), restricted("support_group_id"),
              graph("Tiny", [start(), ...steps, end("done", "Done")], edges(...["start", ...steps.map((s) => s.id)].map((from, i): [string, string, string] => [`e${i}`, from, steps[i]?.id ?? "done"]))),
            ),
          },
        },
      ],
      ["one"],
    ),
  });
const read = (files: Record<string, string>, file: string) => JSON.parse(files[file]!);
const nodes = (files: Record<string, string>) => read(files, "objects/workflow/one.json").nodes;
const month = (files: Record<string, string>) => read(files, "manifest.json").minPlatformVersion;

// The step alone in the body of a For Each.
function forEachBody(step: ReturnType<typeof node>) {
  const body: any = graph("Body", [start(), step, end("be", "Done")], edges(["b0", "bs", step.id], ["b1", step.id, "be"]));
  body.start = "bs";
  body.nodes[0] = { ...body.nodes[0], id: "bs", parameters: { ...body.nodes[0].parameters, id: "bs" } };
  return node("each", "Each", "for_each", { listSource: "input.items", itemAlias: "item", mode: "parallel", body });
}

const saves = { types: ["${memory_type:known_issue}"], relationships: ["${memory_relationship:affects}"], orgWide: true };

describe("the relationships an agent and an Agent step list", () => {
  it("are written by key, and stay apart from the memory relationships of memorySave and a Learn step", async () => {
    const files = build({ relationships: [ABOUT], memorySave: saves }, own([ABOUT]), learn);
    const { profile } = read(files, "objects/agent/helper.json");
    expect(profile.relationships).toEqual(LISTED);
    expect(profile.memorySave.relationships).toEqual(["@obj:memory_relationship:affects"]);
    expect(nodes(files)[1].parameters.relationships).toEqual(LISTED);
    expect(nodes(files)[2].parameters.learn.relationships).toEqual(["@obj:memory_relationship:affects"]);

    // A draft carries them back into config.
    const entries = Object.entries(files).map(([rel, text]): [string, Buffer] => [
      rel,
      Buffer.from(rel === "manifest.json" ? JSON.stringify({ ...JSON.parse(text), exports: [] }) : text),
    ]);
    const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "agent-relationships-")), "app");
    await convertDraft(writeStoredZip(entries), dir);
    const agent = JSON.parse(fs.readFileSync(path.join(dir, "config/agents/helper.json"), "utf8")).profile;
    expect([agent.relationships, agent.memorySave.relationships]).toEqual([[ABOUT], saves.relationships]);
    const built = path.join(dir, "config/build/workflows");
    const text = listFiles(built).map((rel) => fs.readFileSync(path.join(built, rel), "utf8")).join("\n");
    expect(text).toContain(ABOUT);
    expect(text).toContain("${memory_relationship:affects}");
  }, 30_000);

  it("need the platform month that reads them, in a For Each too", () => {
    expect(AGENT_RELATIONSHIPS_PLATFORM).toBe("2028.03");
    expect(month(build({ relationships: [ABOUT] }, own()))).toBe(AGENT_RELATIONSHIPS_PLATFORM);
    const looped = build({}, forEachBody(own([ABOUT])));
    expect(nodes(looped)[1].parameters.body.nodes[1].parameters.relationships).toEqual(LISTED);
    expect(month(looped)).toBe(AGENT_RELATIONSHIPS_PLATFORM);
    const without = build({}, own());
    expect(nodes(without)[1].parameters).not.toHaveProperty("relationships");
    expect(month(without)).not.toBe(AGENT_RELATIONSHIPS_PLATFORM);
  });

  it.each<[string, unknown, string, string]>([
    ["no list", ABOUT, "", "must be a list of relationships"],
    ["an empty list", [], "", "leave the member out"],
    ["more than 20", Array.from({ length: 21 }, (_, i) => `\${relationship:r${i}}`), "", "at most 20"],
    ["a name twice", [ABOUT, ABOUT], "/1", "named twice"],
    ["a bare key", ["note_contact"], "/0", "${relationship:<key>}"],
    ["a memory relationship", ["${memory_relationship:affects}"], "/0", "${relationship:<key>}"],
    ["one the package does not declare", ["${relationship:other}"], "/0", "names no object"],
  ])("refuse %s", (_name, list, pointer, message) => {
    for (const [here, run] of [
      ["/profile/relationships", () => build({ relationships: list }, own())],
      ["/nodes/1/parameters/relationships", () => build({}, own(list))],
    ] as const) {
      expect(run).toThrow(`${here}${pointer}: `);
      expect(run).toThrow(message);
    }
  });

  it("are refused where a step uses an agent, and where the member names memory relationships", () => {
    expect(() => build({}, ask({ agentRef: { agentId: "${agent:helper}" }, relationships: [ABOUT] }))).toThrow("agents/<key>.json");
    const wrong = node("learn", "Learn", "learn", { learn: { ...learn.parameters.learn, relationships: [ABOUT] } });
    expect(() => build({}, wrong)).toThrow("in the relationships an agent or an Agent step lists");
    expect(() => build({ memorySave: { ...saves, relationships: [ABOUT] } }, own())).toThrow("/profile/memorySave/relationships");
  });
});
