import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const errors = [];

const main = read("references/job-search.md");
const runbookPath = path.join(root, "references", "job-search-runbook.md");
if (!fs.existsSync(runbookPath)) {
  errors.push("references/job-search-runbook.md missing");
} else {
  const runbook = read("references/job-search-runbook.md");
  for (const phrase of ["渠道最近状态", "按日期记录", "临时替代路径", "不定义搜索规则"]) {
    if (!runbook.includes(phrase)) errors.push(`job-search-runbook.md missing: ${phrase}`);
  }
}

if (!main.includes("job-search-runbook.md")) errors.push("job-search.md must link job-search-runbook.md");
const section11 = main.split("## 11. 实测记录")[1]?.split("## 12.")[0] || "";
if (/\|\s*日期\s*\|\s*渠道\s*\|/.test(section11)) errors.push("job-search.md §11 must not keep the dated observation table");
for (const moduleName of ["SEARCH-BRIEF", "SEARCHRUN-CONTRACT", "CHANNEL-ADAPTERS", "JOB-LIFECYCLE", "CHANNEL-HEALTH", "OUTPUT-AND-FAILURE"]) {
  if (!main.includes(`<!-- MODULE: ${moduleName} -->`)) errors.push(`job-search.md missing module marker: ${moduleName}`);
}
if (!main.includes("**导航**")) errors.push("job-search.md missing navigation");

const statusLines = main.split(/\r?\n/).filter((line) => /状态只用|状态固定|current_status:/.test(line));
for (const line of statusLines) {
  const definition = line.split("。")[0];
  if (/待投|已关闭|暂缓|待跟进|无反馈关闭/.test(definition)) errors.push(`job-search.md has legacy status: ${definition}`);
  if (/面试(?!中)/.test(definition)) errors.push(`job-search.md has legacy status: ${definition}`);
}

if (errors.length) {
  console.log("FAIL job-search-runbook");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log("PASS job-search-runbook: stable rules, dated records moved, navigation and modules");
