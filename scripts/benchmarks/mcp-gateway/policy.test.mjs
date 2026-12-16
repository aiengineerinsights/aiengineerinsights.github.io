// The access rules, checked against the real tool catalog in catalog.json.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { authorize, buildIndex, classify, grantProblem, search } from "./core.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
const catalog = read("./catalog.json");
const policy = read("./policy.json");
const tasks = read("./tasks.json");
const tool = (id) => {
  const t = catalog.find((x) => x.id === id);
  assert.ok(t, `catalog has ${id}`);
  return t;
};
const allow = (caller, id) => authorize(caller, tool(id), policy).allow;

test("a person calling directly is limited to the servers they can already use", () => {
  assert.equal(allow({ person: "sam" }, "time__get_current_time"), true);
  assert.equal(allow({ person: "sam" }, "github__create_issue"), false);
});

test("an agent on its own gets read tools on its default servers and nothing else", () => {
  assert.equal(allow({ agent: "oncall" }, "git__git_status"), true);
  assert.equal(allow({ agent: "oncall" }, "git__git_commit"), false);
  assert.equal(allow({ agent: "oncall" }, "github__get_issue"), false);
});

test("an agent acting for a person must pass as both", () => {
  // both hold it
  assert.equal(allow({ agent: "helper", person: "priya" }, "github__create_issue"), true);
  // the agent holds it, the person does not
  assert.equal(allow({ agent: "helper", person: "sam" }, "github__create_issue"), false);
  // the person holds it, the agent does not
  assert.equal(allow({ agent: "helper", person: "priya" }, "github__merge_pull_request"), false);
});

test("an agent that is not on the allowlist cannot act for a person at all", () => {
  assert.equal(allow({ agent: "oncall", person: "priya" }, "git__git_status"), false);
});

test("a tool nobody has classified cannot be granted", () => {
  const t = tool("slack__slack_post_message");
  assert.equal(classify(t, policy.classOverrides), "unclassified");
  const grant = policy.grants.find((g) => g.tool === t.id);
  assert.match(grantProblem(grant, t, policy), /no class/);
  assert.equal(allow({ agent: "helper" }, t.id), false);
});

test("a destructive tool needs approval from the agent's team and the tool's owner", () => {
  const reset = tool("git__git_reset");
  const oneApproval = policy.grants.find((g) => g.tool === reset.id);
  assert.match(grantProblem(oneApproval, reset, policy), /tool's owner/);
  assert.equal(allow({ agent: "oncall" }, reset.id), false);
  assert.equal(allow({ agent: "helper" }, "memory__delete_entities"), true);
});

test("a call with no identity is denied", () => {
  assert.equal(allow({}, "time__get_current_time"), false);
});

test("search never returns a tool the caller would be denied", () => {
  const index = buildIndex(catalog);
  const callers = [{ person: "sam" }, { agent: "oncall" }, { agent: "helper", person: "sam" }, { agent: "helper", person: "priya" }];
  for (const caller of callers) {
    const keep = (t) => authorize(caller, t, policy).allow;
    for (const task of tasks) {
      for (const hit of search(index, task.q, 5, keep)) {
        assert.equal(keep(hit.tool), true, `${hit.tool.id} leaked to ${JSON.stringify(caller)}`);
      }
    }
  }
});
