import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const errors = [];

const contractPath = path.join(root, "references", "resume-gate-contract.md");
if (!fs.existsSync(contractPath)) {
  errors.push("references/resume-gate-contract.md missing");
} else {
  const contract = read("references/resume-gate-contract.md");
  for (const phrase of ["条目类型", "硬失败", "提醒", "正式投递版", "事实母库"]) {
    if (!contract.includes(phrase)) errors.push(`resume-gate-contract.md missing: ${phrase}`);
  }
}

const docs = [
  "references/resume-content-quality.md",
  "references/quality-gates.md",
  "references/application-package.md",
  "workflows/i-resume.md"
];
for (const rel of docs) {
  if (!read(rel).includes("resume-gate-contract.md")) errors.push(`${rel} must link resume-gate-contract.md`);
}

const forbidden = [
  [/result[^\n]{0,16}(必须|必填)/i, "result must not be redefined as required"],
  [/boundary[^\n]{0,16}(必须|必填)/i, "boundary must not be redefined as required"],
  [/没有代表案例[^\n]{0,20}(阻断|失败|硬门)/, "no-case rule must not be redefined as blocking"],
  [/35[^\n]{0,8}45[^\n]{0,16}(阻断|失败|硬门)/, "supporting length must not be a hard gate"]
];
for (const rel of docs) {
  const text = read(rel);
  for (const [pattern, message] of forbidden) {
    if (pattern.test(text)) errors.push(`${rel}: ${message}`);
  }
}

if (errors.length) {
  console.log("FAIL resume-gate-contract");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log("PASS resume-gate-contract: single source, 4 links, no redefined severity");
