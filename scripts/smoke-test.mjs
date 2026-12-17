import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const source = readFileSync("gta_electronics_t4_san_andreas_tech_academy-3.html", "utf8");
const functionFile = "netlify/functions/gemini.mjs";

for (const id of ["view-mission", "view-ailab", "view-planner", "view-quiz", "view-game", "view-crew"]) {
  assert.ok(html.includes(`id="${id}"`), `Missing application module: ${id}`);
}
assert.ok(html.includes("/firebase-config.js"), "Firebase runtime config script is not loaded.");
assert.ok(html.includes("/.netlify/functions/gemini"), "AI requests do not use the Netlify Function.");
assert.ok(!html.includes('const apiKey = ""'), "A legacy empty/client-side Gemini key integration remains.");
assert.ok(source.includes("PROFESSIONAL UI/UX LAYER"), "Professional UI layer is missing from the source HTML.");
assert.ok(existsSync(functionFile), "Gemini Netlify Function is missing.");
assert.ok(existsSync("netlify.toml"), "Netlify configuration is missing.");
assert.ok(existsSync("scripts/generate-config.mjs"), "Firebase config generator is missing.");
console.log("SARdep smoke test passed: core modules, Netlify wiring and secure AI integration are present.");
