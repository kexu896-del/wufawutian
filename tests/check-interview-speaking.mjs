import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const errors = [];

const refPath = path.join(root, "references", "interview-speaking.md");
if (!fs.existsSync(refPath)) {
  errors.push("references/interview-speaking.md missing");
} else {
  const ref = read("references/interview-speaking.md");
  const required = [
    "事实底稿",
    "答题地图",
    "可直接开口版",
    "第一轮只答到这里",
    "15–30 秒",
    "30–45 秒",
    "60–90 秒",
    "20 秒版",
    "60 秒版",
    "不主动朗读边界",
    "不主动回答追问",
    "条款编号"
  ];
  for (const phrase of required) {
    if (!ref.includes(phrase)) errors.push(`interview-speaking.md missing: ${phrase}`);
  }
}

const workflow = read("workflows/h-jd.md");
if (!workflow.includes("interview-speaking.md")) errors.push("h-jd.md must link interview-speaking.md");
if (!workflow.includes("第一轮")) errors.push("h-jd.md must mention first-round answers");

if (errors.length) {
  console.log("FAIL interview-speaking");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log("PASS interview-speaking: three layers, first-round limits, story lengths");
