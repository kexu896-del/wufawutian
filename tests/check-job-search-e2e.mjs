import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { runJobSearch, makeJobId, sameJob } from "./lib/job-search-model.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const fixture = path.join(root, "fixtures", "job-search-e2e");
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(fixture, name), "utf8"));

const brief = readJson("brief.json");
const raw = readJson("raw-leads.json");
const expectedJobs = readJson("expected-canonical-jobs.json").canonical_jobs;
const expectedActions = readJson("expected-actions.json");

const result = runJobSearch(raw, brief);
const sortKey = (job) => job.canonical_key;
const actualJobs = [...result.canonical_jobs]
  .sort((a, b) => sortKey(a).localeCompare(sortKey(b)))
  .map(({ job_id, ...rest }) => rest);
const expectedSorted = [...expectedJobs].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));

assert.deepEqual(actualJobs, expectedSorted, "canonical jobs mismatch");
assert.deepEqual(result.actions, expectedActions.actions, "action queues mismatch");
assert.deepEqual(result.quality, expectedActions.quality, "quality stats mismatch");
for (const job of result.canonical_jobs) {
  assert.match(job.job_id, /^JOB-[A-F0-9]{10}$/);
  assert.doesNotMatch(job.job_id, /2026/);
}
assert.equal(makeJobId(raw[0]), makeJobId(raw[0]), "job_id must be stable");
assert.equal(
  sameJob(raw[0], { ...raw[1], employer_legal_name: "南京云杉科技集团", company: "南京云杉科技集团", duty_tags: ["contract_review", "litigation"] }),
  false,
  "parent group must not merge with subsidiary"
);
assert.equal(
  sameJob(
    { ...raw[0], duty_tags: ["contract_review", "litigation"] },
    { ...raw[1], duty_tags: ["contract_review", "labor"] }
  ),
  false,
  "one overlapping duty tag must not merge"
);
assert.equal(sameJob(raw[0], raw[1]), true, "normalized title with location suffix should merge");
const firstBatch = { ...raw[0], first_seen_at: "2026-12-09", search_run_id: "SR-20261209-01" };
const secondBatch = { ...raw[0], first_seen_at: "2026-12-15", search_run_id: "SR-20261215-01" };
assert.equal(makeJobId(firstBatch), makeJobId(secondBatch), "job_id must ignore batch dates");
const nearDup = runJobSearch([
  { ...raw[0], id: "N1" },
  { ...raw[0], id: "N2", source: "其他", duty_tags: ["contract_review", "labor"] }
], brief);
assert.equal(nearDup.canonical_jobs.length, 2);
assert.equal(nearDup.canonical_jobs.every((job) => job.possible_duplicate === true), true);
const announced = result.canonical_jobs.find((job) => job.company === "南京国资数字科技有限公司");
assert.equal(announced.source_type, "official_announcement");
assert.equal(announced.batch_id, "BATCH-01");
assert.equal(announced.attachment_status, "parsed");
assert.equal(announced.announcement_updates[0].change_type, "deadline_extension");
console.log(`PASS job-search-e2e: ${result.canonical_jobs.length} jobs, ${Object.keys(result.actions).length} action queues, ${result.quality.duplicates_merged} merged`);
