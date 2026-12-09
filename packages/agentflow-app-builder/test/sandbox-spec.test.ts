import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parameterFindings } from "../src/sandbox/parameters.js";
import { checkSpec, readSpec, serverSpec, specDigest } from "../src/sandbox/spec.js";

const courtBatches = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../../examples/court-batches");

const base = () => ({
  owner: "admin",
  roles: [{ name: "Support", permissions: ["entity.read"] }],
  groups: [{ key: "support", name: "Support" }],
  units: [{ key: "hq", name: "Head office" }, { key: "desk", name: "Desk", parent: "hq" }],
  principals: [{ key: "automation", name: "Desk automation", roles: ["Support"], groups: ["support"] }],
  connections: [{ key: "mail", kind: "resend", secret_env: "SANDBOX_RESEND_API_KEY", settings: { from: "desk@example.com" } }],
  sla_policies: [
    {
      key: "reply",
      name: "Reply deadlines",
      targets: {
        urgent: { value: 1, unit: "business_hours" },
        high: { value: 4, unit: "business_hours" },
        normal: { value: 1, unit: "business_days" },
        low: { value: 3, unit: "business_days" },
      },
    },
  ] as any[],
  escalation_policies: [
    {
      key: "late",
      name: "Late replies",
      steps: [
        { at: { kind: "onDue" }, action: { kind: "notifyCandidates" } },
        {
          at: { kind: "afterDue", duration: { value: 1, unit: "business_hours" } },
          action: {
            kind: "assign",
            to: [
              { kind: "group", id: "@group:support" },
              { kind: "dynamic", source: { type: "creator" }, relation: { type: "direct" }, fallback: [{ kind: "user", id: "@person:agent" }] },
              { kind: "unit", anchor: { type: "fixed", unit_id: "@unit:hq" }, group: "@group:support" },
            ],
          },
        },
      ],
    },
  ] as any[],
  settings: { timezone: "Asia/Ho_Chi_Minh", locale: "vi" },
  people: [
    { handle: "admin", name: "Sandbox Admin", roles: ["admin"] },
    { handle: "agent", name: "Anna Agent", roles: ["Support"], groups: ["support"], unit: "desk" },
  ],
  install: { parameters: { support_group_id: "@group:support", run_as: "@principal:automation", mail: "@connection:mail", sla: "@sla_policy:reply", escalation: "@escalation_policy:late", n: 3 }, decisions: {} },
  field_security: {
    profiles: [
      { name: "Order figures", access: "read_write", fields: ["recommended", "order.cost"], groups: ["support"], people: ["agent"], principals: ["automation"], agents: ["contract_reader"] },
    ] as any[],
    secure: ["order.margin"] as any,
  },
});

describe("checkSpec", () => {
  it("accepts the spec's own example", () => {
    expect(checkSpec(base())).toBeNull();
  });

  it.each([
    ["a one-letter prefix", "a/case-desk:case_approve"],
    ["a prefix of 17 characters", `${"a".repeat(17)}/case-desk:case_approve`],
    ["a hyphen in the prefix", "ac-me/case-desk:case_approve"],
    ["a doubled hyphen", "acme/case--desk:case_approve"],
    ["a hyphen last", "acme/case-desk-:case_approve"],
    ["a package key of 41 characters", `acme/${"a".repeat(41)}:case_approve`],
    ["a doubled underscore", "acme/case-desk:case__approve"],
    ["a permission key of 41 characters", `acme/case-desk:${"a".repeat(41)}`],
  ])("refuses an app permission with %s, as the server's parse does", (_what, ref) => {
    const spec: any = base();
    spec.roles[0].app_permissions = [ref];
    expect(checkSpec(spec)).toEqual({
      field: "roles[0].app_permissions",
      message: `\`${ref}\` must be {package}:{permission key}, as acme/case-desk:case_approve`,
    });
  });

  it("accepts an app permission at each limit the server parses", () => {
    const spec: any = base();
    spec.roles[0].app_permissions = [`${"a".repeat(16)}/${"b".repeat(40)}:${"c".repeat(40)}`, "rfx/a-b-c:case_1_", "ab/x:y"];
    expect(checkSpec(spec)).toBeNull();
  });

  it.each([
    ["an unknown member", (s: any) => { s.extra = 1; }, "extra", "unknown field `extra`"],
    ["no people", (s: any) => { delete s.people; }, "spec", "missing field `people`"],
    ["a handle with a capital", (s: any) => { s.people[1].handle = "Agent"; }, "people[1].handle", "`Agent` must match [a-z][a-z0-9_]{0,31}"],
    ["a key used twice", (s: any) => { s.units[1].key = "hq"; }, "units[1].key", "`hq` is used twice"],
    ["a parent declared later", (s: any) => { s.units.reverse(); }, "units[0].parent", "`hq` is not an earlier unit"],
    ["a role holding sandbox.create", (s: any) => { s.roles[0].permissions.push("sandbox.create"); }, "roles[0].permissions", "role `Support` may not hold `sandbox.create` in a sandbox"],
    ["an app permission that names no package", (s: any) => { s.roles[0].app_permissions = ["case_approve"]; }, "roles[0].app_permissions", "`case_approve` must be {package}:{permission key}, as acme/case-desk:case_approve"],
    ["a role named like a built-in", (s: any) => { s.roles[0].name = " Admin "; }, "roles[0].name", "` Admin ` is already a role"],
    ["an undeclared group on a person", (s: any) => { s.people[1].groups = ["sales"]; }, "people[1].groups", "`sales` is not a declared group"],
    ["an owner who is not admin", (s: any) => { s.owner = "agent"; }, "owner", "`agent` must hold the admin role"],
    ["an owner who is nobody", (s: any) => { s.owner = "ghost"; }, "owner", "`ghost` is not one of the people"],
    ["a reference to nothing", (s: any) => { s.install.parameters.support_group_id = "@group:sales"; }, "install.parameters.support_group_id", "`@group:sales` names no group in this file"],
    ["a non-resend connection", (s: any) => { s.connections[0].kind = "smtp"; }, "connections[0].kind", "`smtp` is not supported; only `resend`, `loopback`, `sandbox_erp`, `odoo` and `chat` are"],
    ["an odoo setting on a mail connection", (s: any) => { s.connections[0].settings.login = "admin"; }, "connections[0].settings.login", "`login` belongs to an odoo connection"],
    ["an odoo connection with a from", (s: any) => { s.connections[0] = { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }, settings: { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }.settings, from: "desk@example.com" } }; }, "connections[0].settings.from", "`from` belongs to an email connection"],
    ["an odoo connection with no login", (s: any) => { s.connections[0] = { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }, settings: { base_url: "http://odoo", database: "ap17" } }; }, "connections[0].settings.login", "`login` is required"],
    ["an odoo address that is not a URL", (s: any) => { s.connections[0] = { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }, settings: { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }.settings, base_url: "ftp://odoo" } }; }, "connections[0].settings.base_url", "`base_url` must be an http or https URL"],
    ["an odoo key expiry that is not a date", (s: any) => { s.connections[0] = { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }, settings: { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }.settings, credential_expires_at: "soon" } }; }, "connections[0].settings.credential_expires_at", "`credential_expires_at` must be a date written YYYY-MM-DD"],
    ["an odoo key expiry that is not a real day", (s: any) => { s.connections[0] = { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }, settings: { ...{ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } }.settings, credential_expires_at: "2026-13-45" } }; }, "connections[0].settings.credential_expires_at", "`credential_expires_at` must be a date written YYYY-MM-DD"],
    ["a sandbox_erp connection with a secret_env", (s: any) => { s.connections[0].kind = "sandbox_erp"; }, "connections[0].secret_env", "a sandbox_erp connection takes no secret"],
    ["a sandbox_erp connection with settings", (s: any) => { s.connections[0] = { key: "mail", kind: "sandbox_erp", settings: { from: "desk@example.com" } }; }, "connections[0].settings", "a sandbox_erp connection takes no settings"],
    ["a dependency that is not a sealed package", (s: any) => { s.dependencies = ["deps/erp-core.zip"]; }, "dependencies[0]", "`deps/erp-core.zip` is not a sealed package: name an .afpkg file"],
    ["a dependency named twice", (s: any) => { s.dependencies = ["deps/a.afpkg", "./deps/a.afpkg"]; }, "dependencies[1]", "`./deps/a.afpkg` is named twice"],
    ["dependencies that are not a list of strings", (s: any) => { s.dependencies = [1]; }, "dependencies[0]", "expected a string"],
    ["a loopback connection with a secret_env", (s: any) => { s.connections[0].kind = "loopback"; }, "connections[0].secret_env", "a loopback connection takes no secret"],
    ["a loopback connection with no from", (s: any) => { s.connections[0] = { key: "mail", kind: "loopback" }; }, "connections[0].settings.from", "a loopback connection needs the address it sends from"],
    ["a loopback channel that is chat", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "chat" }; }, "connections[0].channel", "`chat` is not a loopback channel: website chat is its own `chat` connection kind"],
    ["a loopback channel AgentFlow does not know", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "fax" }; }, "connections[0].channel", "`fax` is not a channel: write one of sms, whatsapp, messenger, slack, teams, voice, webhook"],
    ["a loopback with a channel and settings", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "sms", settings: { from: "desk@example.com" } }; }, "connections[0].settings", "a loopback connection with a channel takes no settings"],
    ["a channel on another kind", (s: any) => { s.connections[0] = { key: "erp", kind: "sandbox_erp", channel: "sms" }; }, "connections[0].channel", "only a loopback connection takes a channel"],
    ["serves on a connection that is not a loopback", (s: any) => { s.connections[0].serves = ["desk@example.com"]; }, "connections[0].serves", "only a loopback connection takes serves"],
    ["a blank address an email loopback serves", (s: any) => { s.connections[0] = { key: "mail", kind: "loopback", settings: { from: "desk@example.com" }, serves: ["desk@example.com", " "] }; }, "connections[0].serves[1]", "an address may not be empty"],
    ["a served address that is a bare star", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "sms", serves: ["*"] }; }, "connections[0].serves[0]", "a * is allowed only in a domain pattern, written *@domain"],
    ["a served address that is blank", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "sms", serves: ["+15550100", "  "] }; }, "connections[0].serves[1]", "an address may not be empty"],
    ["a served address of 257 characters", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "sms", serves: ["x".repeat(257)] }; }, "connections[0].serves[0]", "an address is at most 256 characters"],
    ["a domain pattern with no dot", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "webhook", serves: ["*@localhost"] }; }, "connections[0].serves[0]", "a domain pattern needs a domain with a dot, such as *@example.com"],
    ["a served address repeated in another case", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "webhook", serves: ["desk@example.com", " Desk@Example.COM "] }; }, "connections[0].serves[1]", "this address repeats an earlier entry"],
    ["a domain pattern whose domain holds an @", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "webhook", serves: ["*@a@b.com"] }; }, "connections[0].serves[0]", "a domain pattern needs a domain with a dot, such as *@example.com"],
    ["51 served addresses", (s: any) => { s.connections[0] = { key: "sms", kind: "loopback", channel: "sms", serves: Array.from({ length: 51 }, (_, i) => `+1555${i}`) }; }, "connections[0].serves[50]", "a connection serves at most 50 addresses"],
    ["a from that is not an address", (s: any) => { s.connections[0].settings.from = "desk"; }, "connections[0].settings.from", "`desk` is not an email address"],
    ["a bad timezone", (s: any) => { s.settings.timezone = "Mars/Olympus"; }, "settings.timezone", "`Mars/Olympus` is not an IANA timezone"],
    ["a bad locale", (s: any) => { s.settings.locale = "vi--VN"; }, "settings.locale", "`vi--VN` is not a language tag"],
    ["a dependency's decision naming nothing", (s: any) => { s.install.decisions = { parameters: { "rfx/erp-core": { readers: "@group:sales" } } }; }, "install.decisions.parameters.rfx/erp-core.readers", "`@group:sales` names no group in this file"],
    ["null decisions", (s: any) => { s.install.decisions = null; }, "install.decisions", "expected an object"],
    ["list decisions", (s: any) => { s.install.decisions = []; }, "install.decisions", "expected an object"],
    ["string decisions", (s: any) => { s.install.decisions = "x"; }, "install.decisions", "expected an object"],
    ["a bad secret_env", (s: any) => { s.connections[0].secret_env = "1KEY"; }, "connections[0].secret_env", "an environment variable name"],
    ["a policy key with a capital", (s: any) => { s.sla_policies[0].key = "Reply"; }, "sla_policies[0].key", "`Reply` must match [a-z][a-z0-9_]{0,31}"],
    ["a policy name used twice in another case", (s: any) => { s.sla_policies.push({ ...s.sla_policies[0], key: "other", name: " reply DEADLINES " }); }, "sla_policies[1].name", "` reply DEADLINES ` is already a policy's name"],
    ["a policy name of 81 characters", (s: any) => { s.sla_policies[0].name = "x".repeat(81); }, "sla_policies[0].name", "a policy name is 1 to 80 characters"],
    ["targets on two bases", (s: any) => { s.sla_policies[0].targets.urgent.unit = "hours"; }, "sla_policies[0].targets", "the four targets all run round the clock, or all on the business calendar"],
    ["a target past a year", (s: any) => { s.sla_policies[0].targets.low.value = 366; }, "sla_policies[0].targets", "the low target must be between 1 and 365 business days"],
    ["a unit AgentFlow does not know", (s: any) => { s.sla_policies[0].targets.high.unit = "weeks"; }, "sla_policies[0].targets.high.unit", "unknown variant `weeks`, expected one of `minutes`, `hours`, `days`, `business_hours`, `business_days`"],
    ["a target that is not a whole number", (s: any) => { s.sla_policies[0].targets.high.value = 1.5; }, "sla_policies[0].targets.high.value", "expected an integer"],
    ["a missing priority", (s: any) => { delete s.sla_policies[0].targets.low; }, "sla_policies[0].targets", "missing field `low`"],
    ["null targets", (s: any) => { s.sla_policies[0].targets = null; }, "sla_policies[0].targets", "expected an object"],
    ["a reference to an undeclared policy", (s: any) => { s.install.parameters.sla = "@sla_policy:nope"; }, "install.parameters.sla", "`@sla_policy:nope` names no SLA policy in this file"],
    ["a policy reference with no policies", (s: any) => { delete s.sla_policies; }, "install.parameters.sla", "`@sla_policy:reply` names no SLA policy in this file"],
    ["an escalation policy name used twice in another case", (s: any) => { s.escalation_policies.push({ ...s.escalation_policies[0], key: "other", name: "LATE replies" }); }, "escalation_policies[1].name", "`LATE replies` is already a policy's name"],
    ["a unit where a group goes", (s: any) => { s.escalation_policies[0].steps[1].action.to[0].id = "@unit:hq"; }, "escalation_policies[0].steps[1].action.to[0].id", "`@unit:hq` is a unit, but this names a group: write @group:<key>"],
    ["an undeclared group in a step", (s: any) => { s.escalation_policies[0].steps[1].action.to[0].id = "@group:sales"; }, "escalation_policies[0].steps[1].action.to[0].id", "`@group:sales` names no group in this file"],
    ["an undeclared person in a fallback", (s: any) => { s.escalation_policies[0].steps[1].action.to[1].fallback[0].id = "@person:ghost"; }, "escalation_policies[0].steps[1].action.to[1].fallback[0].id", "`@person:ghost` names no person in this file"],
    ["a reference kind sandbox.json does not know in a step", (s: any) => { s.escalation_policies[0].steps[1].action.to[0].id = "@team:x"; }, "escalation_policies[0].steps[1].action.to[0].id", "`@team:x` is not a reference sandbox.json knows: write @group:<key>"],
    ["a step that starts a workflow named by a key", (s: any) => { s.escalation_policies[0].steps[0].action = { kind: "startWorkflow", workflow_id: "@workflow:triage" }; }, "escalation_policies[0].steps[0].action", "a policy in a sandbox cannot start a workflow: none exists until the install"],
    ["a group where a pool's unit goes", (s: any) => { s.escalation_policies[0].steps[1].action.to[2].anchor.unit_id = "@group:support"; }, "escalation_policies[0].steps[1].action.to[2].anchor.unit_id", "`@group:support` is a group, but this names a unit: write @unit:<key>"],
    ["a unit where a pool's group goes", (s: any) => { s.escalation_policies[0].steps[1].action.to[2].group = "@unit:hq"; }, "escalation_policies[0].steps[1].action.to[2].group", "`@unit:hq` is a unit, but this names a group: write @group:<key>"],
    ["a policy with no steps", (s: any) => { s.escalation_policies[0].steps = []; }, "escalation_policies[0].steps", "a policy has 1 to 10 steps"],
    ["a step that starts a workflow", (s: any) => { s.escalation_policies[0].steps[0].action = { kind: "startWorkflow", workflow_id: "00000000-0000-0000-0000-000000000000" }; }, "escalation_policies[0].steps[0].action", "a policy in a sandbox cannot start a workflow: none exists until the install"],
    ["a reference to an undeclared escalation policy", (s: any) => { s.install.parameters.escalation = "@escalation_policy:nope"; }, "install.parameters.escalation", "`@escalation_policy:nope` names no escalation policy in this file"],
    ["a target past 64 bits", (s: any) => { s.sla_policies[0].targets.urgent.value = 1e21; }, "sla_policies[0].targets.urgent.value", "expected an integer"],
    ["a target past a year but inside 64 bits", (s: any) => { s.sla_policies[0].targets.urgent.value = 2 ** 62; }, "sla_policies[0].targets", "the urgent target must be between 1 and 8760 business hours"],
    ["an unknown member of targets", (s: any) => { s.sla_policies[0].targets.soon = { value: 1, unit: "hours" }; }, "sla_policies[0].targets.soon", "unknown field `soon`"],
    ["an access level that is not one", (s: any) => { s.field_security.profiles[0].access = "write"; }, "field_security.profiles[0].access", "unknown variant `write`, expected one of `read`, `read_write`"],
    ["a profile with no fields", (s: any) => { delete s.field_security.profiles[0].fields; }, "field_security.profiles[0]", "missing field `fields`"],
    ["fields that are a word but not recommended", (s: any) => { s.field_security.profiles[0].fields = "all"; }, "field_security.profiles[0].fields", "`all` is neither `recommended` nor a list: write \"recommended\" or [\"<entity>.<field>\", ...]"],
    ["an empty list of fields", (s: any) => { s.field_security.profiles[0].fields = []; }, "field_security.profiles[0].fields", "list at least one field, or write \"recommended\""],
    ["a field with no entity", (s: any) => { s.field_security.profiles[0].fields = ["cost"]; }, "field_security.profiles[0].fields[0]", "`cost` is not a field: write <entity>.<field>, such as order.cost, or recommended"],
    ["a field listed twice", (s: any) => { s.field_security.secure = ["order.cost", "order.cost"]; }, "field_security.secure[1]", "`order.cost` is listed twice"],
    ["an undeclared group on a profile", (s: any) => { s.field_security.profiles[0].groups = ["sales"]; }, "field_security.profiles[0].groups[0]", "`sales` is not a declared group"],
    ["a group listed twice on a profile", (s: any) => { s.field_security.profiles[0].groups = ["support", "support"]; }, "field_security.profiles[0].groups[1]", "`support` is listed twice"],
    ["a person who is nobody on a profile", (s: any) => { s.field_security.profiles[0].people = ["ghost"]; }, "field_security.profiles[0].people[0]", "`ghost` is not one of the people"],
    ["a principal's undeclared unit", (s: any) => { s.principals[0].unit = "nowhere"; }, "principals[0].unit", "`nowhere` is not a declared unit"],
    ["a principal's credential that is not a boolean", (s: any) => { s.principals[0].credential = "yes"; }, "principals[0].credential", "expected a boolean"],
    ["an undeclared principal on a profile", (s: any) => { s.field_security.profiles[0].principals = ["robot"]; }, "field_security.profiles[0].principals[0]", "`robot` is not a declared principal"],
    ["an agent that is no key", (s: any) => { s.field_security.profiles[0].agents = ["Contract reader"]; }, "field_security.profiles[0].agents[0]", "`Contract reader` is not an agent's key"],
    ["a profile name used twice", (s: any) => { s.field_security.profiles.push({ ...s.field_security.profiles[0], name: " Order figures " }); }, "field_security.profiles[1].name", "`Order figures` is already a profile's name"],
    ["an unknown member of a profile", (s: any) => { s.field_security.profiles[0].holders = []; }, "field_security.profiles[0].holders", "unknown field `holders`"],
  ])("refuses %s", (_name, change, field, message) => {
    const spec = base();
    change(spec);
    expect(checkSpec(spec)).toEqual({ field, message });
  });

  it("accepts a principal with a credential and a unit", () => {
    const spec: any = base();
    spec.principals[0] = { ...spec.principals[0], credential: true, unit: "desk" };
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a loopback connection with no secret", () => {
    const spec = base();
    spec.connections[0] = { key: "mail", kind: "loopback", settings: { from: "desk@example.com" } } as any;
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a loopback with a channel and no settings, as a messaging loopback", () => {
    const spec = base();
    spec.connections[0] = { key: "sms", kind: "loopback", channel: "sms" } as any;
    spec.install.parameters.mail = "@connection:sms";
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a messenger loopback", () => {
    const spec = base();
    spec.connections[0] = { key: "fb", kind: "loopback", channel: "messenger" } as any;
    spec.install.parameters.mail = "@connection:fb";
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a null serves on a connection without a channel", () => {
    const spec = base();
    (spec.connections[0] as any).serves = null;
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a channel loopback with the addresses it serves", () => {
    const spec = base();
    spec.connections[0] = { key: "sms", kind: "loopback", channel: "sms", serves: ["+15550100", "*@Example.com"] } as any;
    spec.install.parameters.mail = "@connection:sms";
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts an odoo connection with the credential form's settings and a secret_env", () => {
    const spec: any = base();
    spec.connections.push({ key: "erp", kind: "odoo", secret_env: "ODOO_KEY", settings: { base_url: "http://localhost:8017", database: "ap17", login: "admin" } });
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts a sandbox_erp connection with neither a secret nor settings, and dependencies AgentFlow never sees", () => {
    const spec: any = base();
    spec.connections.push({ key: "erp", kind: "sandbox_erp" });
    spec.dependencies = ["deps/rfx-erp-core-1.0.0.afpkg"];
    spec.install.decisions = { parameters: { "rfx/erp-core": { erp: "@connection:erp", erp_readers: "@group:support" } } };
    expect(checkSpec(spec)).toBeNull();
    expect(serverSpec(spec)).not.toHaveProperty("dependencies");
    expect(serverSpec(spec).connections).toEqual(spec.connections);
  });

  it("keeps field_security from AgentFlow and from the digest, so changing it asks for no new sandbox", () => {
    const spec: any = base();
    const without: any = base();
    delete without.field_security;
    expect(serverSpec(spec)).not.toHaveProperty("field_security");
    expect(specDigest(spec)).toBe(specDigest(without));
  });

  it("takes a member of a target it does not know, as AgentFlow does", () => {
    const spec = base();
    spec.sla_policies[0].targets.urgent.note = "first reply";
    expect(checkSpec(spec)).toBeNull();
  });

  it("accepts examples/court-batches: two units, a person in each and an admin, every parameter answered", () => {
    const spec = readSpec(courtBatches);
    expect(checkSpec(spec)).toBeNull();
    expect(parameterFindings(spec, courtBatches)).toEqual({ problem: null, warnings: [] });
    const people = spec.people as { handle: string; unit?: string; groups?: string[] }[];
    expect(people.filter((person) => person.unit).map((person) => person.unit)).toEqual(["hanoi", "saigon"]);
    expect(people.find((person) => person.groups?.includes("court_admins"))?.unit).toBeUndefined();
  });

  it("accepts a dependency's decisions naming what the file declares, and leaves other values alone", () => {
    const spec = base();
    spec.install.decisions = { parameters: { "rfx/erp-core": { readers: "@group:support", erp: "@connection:mail", strict: true, days: 3, note: "@team:x" } } } as any;
    expect(checkSpec(spec)).toBeNull();
  });

  it("treats a string that is not a reference as a literal", () => {
    const spec = base();
    (spec.install.parameters as Record<string, unknown>).note = "@not a reference";
    expect(checkSpec(spec)).toBeNull();
  });
});
