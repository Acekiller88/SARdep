import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const source = readFileSync("gta_electronics_t4_san_andreas_tech_academy-3.html", "utf8");
const functionFile = "netlify/functions/gemini.mjs";

for (const id of ["view-mission", "view-ailab", "view-planner", "view-quiz", "view-game", "view-crew"]) {
  assert.ok(html.includes(\`id="\${id}"\`), \`Missing application module: \${id}\`);
}
assert.equal(html, source, "Netlify index.html must stay in sync with the maintained source HTML.");
assert.ok(html.includes("/firebase-config.js"), "Firebase runtime config script is not loaded.");
assert.ok(html.includes("/.netlify/functions/gemini"), "AI requests do not use the Netlify Function.");
assert.ok(!html.includes('const apiKey = ""'), "A legacy client-side Gemini key integration remains.");
assert.ok(source.includes("PROFESSIONAL UI/UX LAYER"), "Professional UI layer is missing from the source HTML.");
assert.ok(existsSync(functionFile), "Gemini Netlify Function is missing.");
assert.ok(existsSync("netlify.toml"), "Netlify configuration is missing.");
assert.ok(existsSync("scripts/generate-config.mjs"), "Firebase config generator is missing.");

const tempDir = mkdtempSync(join(tmpdir(), "sardep-check-"));
try {
  let inlineScriptIndex = 0;
  for (const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const code = match[1].trim();
    if (!code) continue;
    const scriptPath = join(tempDir, \`inline-\${inlineScriptIndex++}.mjs\`);
    writeFileSync(scriptPath, code, "utf8");
    execFileSync(process.execPath, ["--check", scriptPath], { stdio: "pipe" });
  }
  for (const file of [functionFile, "scripts/generate-config.mjs"]) {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  }
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

console.log("SARdep smoke test passed: core modules, synchronized entry point, Netlify wiring and JavaScript syntax are valid.");
