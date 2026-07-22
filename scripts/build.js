const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const requiredFiles = ["index.html", "style.css", "calculator-engine.js", "voice-parser.js", "storage.js", "script.js", "manifest.webmanifest", "moto-calc-icon.svg"];
for (const file of requiredFiles) {
  const location = path.join(root, file);
  if (!fs.existsSync(location) || fs.statSync(location).size === 0) throw new Error(`Missing build asset: ${file}`);
}
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
for (const asset of requiredFiles.filter(file => file !== "index.html")) {
  if (!["manifest.webmanifest", "moto-calc-icon.svg", "style.css", "calculator-engine.js", "voice-parser.js", "storage.js", "script.js"].includes(asset)) continue;
  if (!html.includes(asset)) throw new Error(`index.html does not reference ${asset}`);
}
console.log(`Build validation passed (${requiredFiles.length} production assets).`);
