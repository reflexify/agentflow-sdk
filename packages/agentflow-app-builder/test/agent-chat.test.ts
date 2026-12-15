import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { agentObject } from "../src/assets.js";
import { CONFIG_MEMBERS } from "../src/index.js";

const read = (file: Record<string, unknown>) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "agent-chat-"));
  fs.mkdirSync(path.join(dir, "agents"));
  fs.writeFileSync(path.join(dir, "agents", "triage.json"), JSON.stringify({ key: "triage", name: "Triage", ...file }));
  return agentObject(dir, "triage");
};

describe("an agent's chat switch", () => {
  it("is a member of the agent and is carried as written", () => {
    expect(CONFIG_MEMBERS.agent).toContain("chat_enabled");
    expect((read({ chat_enabled: true })[1] as any).chat_enabled).toBe(true);
    expect((read({ chat_enabled: false })[1] as any).chat_enabled).toBe(false);
    expect((read({})[1] as any).chat_enabled).toBeUndefined();
  });
  it.each([["a string", "true"], ["a number", 1], ["null", null]])("refuses %s", (_name, value) => {
    expect(() => read({ chat_enabled: value })).toThrow("agents/triage.json#/chat_enabled: must be true or false");
  });
});
