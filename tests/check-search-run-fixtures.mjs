import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const checker = path.join(root, "tests", "check-search-run.mjs");
const dir = path.join(root, "tests", "fixtures", "search-run");
const valid = path.join(dir, "valid.json");
const invalid = [
  "invalid-51job-no-date.json",
  "invalid-zhaopin-no-title.json",
  "invalid-wechat-old.json",
  "invalid-missing-channel.json",
  "invalid-boss-manual-without-login.json",
  "invalid-review-link-no-url.json"
];
const errors = [];

const validRun = spawnSync(process.execPath, [checker, valid], { stdio: "ignore" });
if (validRun.status !== 0) errors.push("valid.json should pass");

for (const name of invalid) {
  const file = path.join(dir, name);
  if (!fs.existsSync(file)) {
    errors.push(`${name} missing`);
    continue;
  }
  const run = spawnSync(process.execPath, [checker, file], { stdio: "ignore" });
  if (run.status === 0) errors.push(`${name} should fail`);
}

if (errors.length) {
  console.log("FAIL search-run-fixtures");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log(`PASS search-run-fixtures: 1 valid, ${invalid.length} invalid rejected`);
