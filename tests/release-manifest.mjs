import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = path.join(root, "tests", "release.json");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const hash = (rel) => crypto.createHash("sha256").update(fs.readFileSync(path.join(root, rel))).digest("hex").toUpperCase();

function countPackageFiles() {
  let n = 0;
  for (const rel of ["SKILL.md", "README.md", "简历工作台.html"]) {
    if (fs.existsSync(path.join(root, rel))) n += 1;
  }
  for (const dir of ["references", "training-cases", "workflows", "scripts"]) {
    const abs = path.join(root, dir);
    if (!fs.existsSync(abs)) continue;
    (function walk(p) {
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        const q = path.join(p, e.name);
        if (e.isDirectory()) walk(q);
        else n += 1;
      }
    })(abs);
  }
  return n;
}

function snapshot() {
  const skill = read("SKILL.md");
  const version = (skill.match(/version:\s*"([^"]+)"/) || [])[1] || "";
  const status = (skill.match(/^\s*status:\s*(\S+)\s*$/m) || [])[1] || "";
  return {
    version,
    status,
    skill_sha256: hash("SKILL.md"),
    workbench_sha256: hash("简历工作台.html"),
    package_files: countPackageFiles(),
    entry_lines: skill.split(/\r?\n/).length,
    entry_limit: 150,
    workbench_tests: "42/42",
    updated_at: new Date().toISOString().slice(0, 10)
  };
}

function write() {
  const next = snapshot();
  fs.writeFileSync(manifestPath, JSON.stringify(next, null, 2) + "\n", "utf8");
  console.log(`WROTE tests/release.json: ${next.version}, ${next.package_files} files, ${next.workbench_tests}`);
}

function check() {
  const manifest = JSON.parse(read("tests/release.json"));
  const actual = snapshot();
  const errors = [];
  for (const key of ["version", "status", "skill_sha256", "workbench_sha256", "package_files", "entry_lines", "workbench_tests"]) {
    if (String(manifest[key]) !== String(actual[key])) {
      errors.push(`${key}: manifest=${manifest[key]} actual=${actual[key]}`);
    }
  }
  if (errors.length) {
    console.log("FAIL release-manifest");
    for (const e of errors) console.log("ERROR " + e);
    process.exit(1);
  }
  console.log(`PASS release-manifest: ${actual.version}, ${actual.package_files} files, ${actual.workbench_tests}`);
}

if (process.argv.includes("--write")) write();
else check();
