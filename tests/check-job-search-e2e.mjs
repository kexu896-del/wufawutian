import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { runJobSearch, makeJobId } from "./lib/job-search-model.mjs";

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
  assert.match(job.job_id, /^JOB-20261209-[A-F0-9]{8}$/);
}
assert.equal(makeJobId(raw[0], brief.run_date), makeJobId(raw[0], brief.run_date), "job_id must be stable");
console.log(`PASS job-search-e2e: ${result.canonical_jobs.length} jobs, ${Object.keys(result.actions).length} action queues, ${result.quality.duplicates_merged} merged`);
