import assert from "node:assert/strict";
import { PRIMARY_REQUIRED_FIELDS, PRIMARY_OPTIONAL_FIELDS } from "./lib/resume-contract.mjs";

assert.deepEqual(PRIMARY_REQUIRED_FIELDS, ["context", "action", "judgment"]);
assert.deepEqual(PRIMARY_OPTIONAL_FIELDS, ["result", "boundary"]);
console.log("PASS resume-gate-contract behavior: required context/action/judgment, optional result/boundary");
