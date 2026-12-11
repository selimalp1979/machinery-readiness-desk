// Checks the desk's side of the Open Agentic Web conformance points that the runtime
// enforces: a closed peer policy, visible errors for an invalid network and a cycle,
// and a partner that gets only the request text.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { manifestAllowsPeer } from "../runtime/engine.js";
import { AgentNetwork, validateNetwork } from "../runtime/kernel.js";
import { RemoteRegistry } from "../runtime/remote.js";

const manifest = JSON.parse(await readFile(new URL("../agent-manifest.json", import.meta.url), "utf8"));
const config = JSON.parse(await readFile(new URL("../machinery_desk.network.json", import.meta.url), "utf8"));

test("only the rulebook's origin is an allowed peer", () => {
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.equal(manifest.allowed_peers.length, 1);
  const rulebook = manifest.allowed_peers[0];
  assert.equal(manifestAllowsPeer(`${rulebook}/machinery_rulebook`, manifest), true);
  assert.equal(manifestAllowsPeer("https://evil.example/network", manifest), false);
  const front = config.tools.find((agent) => agent.name === manifest.networks[0].front_man);
  assert.ok(front.tools.includes(`${rulebook}/machinery_rulebook`));
});

test("an invalid network is reported, not run", () => {
  const broken = structuredClone(config);
  broken.tools[0].tools = ["no_such_agent"];
  const errors = validateNetwork(new AgentNetwork(broken, "machinery_desk")).errors;
  assert.ok(errors.length > 0);
  assert.ok(errors.some((message) => message.includes("no_such_agent")));
  assert.deepEqual(validateNetwork(new AgentNetwork(config, "machinery_desk")).errors, []);
});

test("a call back into a network already in the chain is a cycle", () => {
  const registry = new RemoteRegistry();
  const chain = [registry.cacheKey("https://desk.example", "machinery_desk"), registry.cacheKey("https://rulebook.example", "machinery_rulebook")];
  assert.throws(() => registry.checkCycle(chain, "https://desk.example", "machinery_desk"), (error) => error.code === "COMPOSITION_CYCLE");
  assert.doesNotThrow(() => registry.checkCycle(chain.slice(0, 1), "https://rulebook.example", "machinery_rulebook"));
});

test("partner rules keep private details out of requests", () => {
  const network = new AgentNetwork(config, "machinery_desk");
  const instructions = network.getAgentSpec(network.findFrontMan()).instructions;
  assert.ok(instructions.includes("The partner cannot see this chat."));
  assert.ok(instructions.includes("Never put names, emails, phone numbers or booking codes in a request."));
});
