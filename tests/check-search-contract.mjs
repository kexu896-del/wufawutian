import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const count = (text, needle) => text.split(needle).length - 1;

const jd = read("references/job-search.md");
const skill = read("SKILL.md");
const workflow = read("workflows/o-job-search.md");
const output = read("references/output-policy.md");
const gates = read("references/quality-gates.md");

const errors = [];
const channels = ["智联", "猎聘", "51job", "公众号", "BOSS"];

if (count(jd, "### 3.0 SearchRun（唯一契约）") !== 1) {
  errors.push("job-search.md: SearchRun canonical section must appear exactly once");
}
for (const channel of channels) {
  if (!jd.includes(`| ${channel} |`)) errors.push(`job-search.md: SearchRun channel row missing: ${channel}`);
}
for (const status of ["done", "empty", "blocked", "login", "manual", "not_run"]) {
  if (!jd.includes("`" + status + "`")) errors.push(`job-search.md: status enum missing: ${status}`);
}
if (!jd.includes("**日期门**")) errors.push("job-search.md: date gate missing");
if (!jd.includes("**输出契约**")) errors.push("job-search.md: output contract missing");
if (!jd.includes("### 3.1 渠道字段适配")) errors.push("job-search.md: channel field adapter missing");
if (!jd.includes("posted_at_source")) errors.push("job-search.md: posted_at_source missing");
if (!jd.includes("search-run.json")) errors.push("job-search.md: search-run.json machine check missing");
if (!jd.includes("review_links")) errors.push("job-search.md: review_links missing");
if (!jd.includes("next_action")) errors.push("job-search.md: next_action missing");
if (!jd.includes("open_login_page")) errors.push("job-search.md: BOSS login action missing");
if (!workflow.includes("review_links")) errors.push("o-job-search.md: review_links missing");
if (!workflow.includes("登录页")) errors.push("o-job-search.md: BOSS login page step missing");
if (count(jd, "| 渠道 | 入口 | 登录 | 通过条件 | 未通过时 |") !== 1) {
  errors.push("job-search.md: channel table must be defined once");
}
if (count(jd, "| 渠道 | 状态 | 结果/原因 |") !== 1) {
  errors.push("job-search.md: coverage output table must be defined once");
}

for (const [name, text] of [["SKILL.md", skill], ["o-job-search.md", workflow], ["output-policy.md", output], ["quality-gates.md", gates]]) {
  if (!text.includes("SearchRun")) errors.push(`${name}: must reference SearchRun`);
}
if (workflow.includes("| 渠道 | 状态 | 结果/原因 |")) {
  errors.push("o-job-search.md: must not duplicate the coverage table; reference SearchRun instead");
}
if (workflow.includes("2025 年及更早")) {
  errors.push("o-job-search.md: must not duplicate the date gate; reference SearchRun instead");
}
if (skill.includes("五渠道")) {
  errors.push("SKILL.md: must not duplicate the five-channel rule; reference SearchRun instead");
}
if (output.includes("done / empty")) {
  errors.push("output-policy.md: must not duplicate the status enum; reference SearchRun instead");
}

if (errors.length) {
  console.log("FAIL search-contract");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log("PASS search-contract: SearchRun canonical, 5 channels, 4 references");
