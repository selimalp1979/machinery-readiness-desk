// Points the desk at the Machinery Rulebook's public address, then rebuilds the network.
// Run from this folder:  node set-partner.mjs https://<rulebook host> <path to agentify-website skill>
import { readFile, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const [origin, skill] = process.argv.slice(2);
const url = new URL(origin);
if (url.protocol !== "https:" || url.pathname !== "/") {
  throw new Error("Give the rulebook's https origin, such as https://machinery-rulebook.pages.dev");
}
const next = url.origin;
const files = ["machinery_desk.hocon", "agent-manifest.json", "script.js"];
for (const file of files) {
  const text = await readFile(file, "utf8");
  await writeFile(file, text.replaceAll("http://localhost:8081", next));
}
execFileSync("node", [`${skill}/scripts/build_network.mjs`, "machinery_desk.hocon", "--manifest", "agent-manifest.json"], {stdio: "inherit"});
console.log(`Partner set to ${next}/machinery_rulebook`);
