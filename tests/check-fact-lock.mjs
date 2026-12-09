import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) {
  console.log("FAIL fact-lock: usage: node check-fact-lock.mjs <package-dir>");
  process.exit(1);
}

const lockPath = path.join(dir, "fact-lock.json");
if (!fs.existsSync(lockPath)) {
  console.log("PASS fact-lock: no fact-lock.json (optional)");
  process.exit(0);
}

let lock;
try {
  lock = JSON.parse(fs.readFileSync(lockPath, "utf8"));
} catch (error) {
  console.log(`FAIL fact-lock: ${error.message}`);
  process.exit(1);
}

const facts = Array.isArray(lock.facts) ? lock.facts : [];
const errors = [];
for (const [i, fact] of facts.entries()) {
  if (!fact || !String(fact.key || "").trim()) errors.push(`facts[${i}].key missing`);
  if (!fact || !String(fact.approved || "").trim()) errors.push(`facts[${i}].approved missing`);
  const forbidden = Array.isArray(fact && fact.forbidden) ? fact.forbidden : [];
  if (fact && fact.approved && forbidden.includes(fact.approved)) errors.push(`facts[${i}]: approved also forbidden`);
}

function walk(current) {
  const out = [];
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const abs = path.join(current, entry.name);
    if (entry.isDirectory()) out.push(...walk(abs));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md") && entry.name !== "fact-lock.md") out.push(abs);
  }
  return out;
}

for (const file of walk(dir)) {
  const text = fs.readFileSync(file, "utf8");
  const rel = path.relative(dir, file);
  for (const [i, fact] of facts.entries()) {
    for (const variant of (Array.isArray(fact && fact.forbidden) ? fact.forbidden : [])) {
      if (!variant) continue;
      if (text.includes(variant)) errors.push(`${rel}: contains forbidden variant for ${fact.key}: ${variant}`);
    }
  }
}

if (errors.length) {
  console.log("FAIL fact-lock");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log(`PASS fact-lock: ${facts.length} facts, no forbidden variants`);
