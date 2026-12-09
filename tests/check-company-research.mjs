import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const errors = [];

const refPath = path.join(root, "references", "company-research.md");
if (!fs.existsSync(refPath)) {
  errors.push("references/company-research.md missing");
} else {
  const ref = read("references/company-research.md");
  const required = [
    "先看岗位本身",
    "再看业务",
    "地点和时间",
    "近期公开信息",
    "半页纸",
    "三条业务事实",
    "三条岗位任务",
    "两个想问的问题",
    "一句话公司定位",
    "岗位与业务连接",
    "disclosed_fact",
    "company_claim",
    "external_report",
    "inference",
    "unverified",
    "not_available",
    "行业第一",
    "官方账号",
    "可信媒体",
    "匿名论坛",
    "招聘人员"
  ];
  for (const phrase of required) {
    if (!ref.includes(phrase)) errors.push(`company-research.md missing: ${phrase}`);
  }
}

const workflow = read("workflows/h-jd.md");
if (!workflow.includes("company-research.md")) errors.push("h-jd.md must link company-research.md");
if (!workflow.includes("面试前查公司")) errors.push("h-jd.md must include 面试前查公司 section");

if (errors.length) {
  console.log("FAIL company-research");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log("PASS company-research: job/business/location/public-info + half-page template");
