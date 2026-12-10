import fs from "node:fs";
import path from "node:path";

const file = process.argv[2];
if (!file) {
  console.log("FAIL search-run: usage: node check-search-run.mjs <search-run.json>");
  process.exit(1);
}

const allowedChannels = ["智联", "猎聘", "51job", "公众号", "BOSS"];
const allowedChannelStatus = ["done", "empty", "blocked", "login", "manual", "not_run"];
const allowedLeadStatus = ["live", "stale", "unverified"];
const allowedDateSource = ["jd_detail", "official_announcement", "user_screenshot", "none"];
const allowedSalaryBasis = ["jd", "estimated", "unknown"];
const allowedCategory = ["direct", "adjacent"];
const allowedNextAction = ["open_login_page", "wait_user_login", "read_after_login", "download_attachment", "none"];
const errors = [];

let data;
try {
  data = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (error) {
  console.log(`FAIL search-run: ${error.message}`);
  process.exit(1);
}

const runDate = new Date(data.date);
if (!data.date || Number.isNaN(runDate.getTime())) errors.push("date: missing or invalid");
if (!data.brief || !Array.isArray(data.brief.roles) || !data.brief.roles.length) errors.push("brief.roles: missing");
if (!data.brief || !data.brief.city) errors.push("brief.city: missing");

const channels = Array.isArray(data.channels) ? data.channels : [];
const names = channels.map((channel) => channel && channel.name);
for (const name of allowedChannels) {
  if (!names.includes(name)) errors.push(`channels: missing ${name}`);
}
if (names.length !== allowedChannels.length) errors.push(`channels: expected 5, got ${names.length}`);
if (new Set(names).size !== names.length) errors.push("channels: duplicate name");
for (const channel of channels) {
  if (!channel || !allowedChannels.includes(channel.name)) {
    errors.push(`channels: unknown ${channel && channel.name}`);
    continue;
  }
  if (!allowedChannelStatus.includes(channel.status)) errors.push(`channels.${channel.name}: invalid status ${channel.status}`);
  if (["blocked", "login", "manual", "not_run"].includes(channel.status) && !String(channel.reason || "").trim()) {
    errors.push(`channels.${channel.name}: ${channel.status} needs reason`);
  }
  if (channel.next_action && !allowedNextAction.includes(channel.next_action)) {
    errors.push(`channels.${channel.name}: invalid next_action ${channel.next_action}`);
  }
  if (channel.name === "BOSS" && channel.status !== "done") {
    if (!channel.next_action) errors.push("channels.BOSS: non-done BOSS needs next_action");
    if (!String(channel.entry_url || "").includes("zhipin.com")) {
      errors.push("channels.BOSS: non-done BOSS needs zhipin.com entry_url");
    }
    if (channel.status === "login" && !["open_login_page", "wait_user_login", "read_after_login"].includes(channel.next_action)) {
      errors.push("channels.BOSS: login must open/wait/read after login page");
    }
    if (channel.status === "manual" && channel.next_action !== "none") {
      errors.push("channels.BOSS: manual is only after login page, next_action must be none");
    }
  }
}

const leads = Array.isArray(data.leads) ? data.leads : [];
const dupeKeys = new Set();
for (const [index, lead] of leads.entries()) {
  const where = `leads[${index}]`;
  if (!lead || !String(lead.title || "").trim()) errors.push(`${where}.title: missing`);
  if (!lead || !String(lead.company || "").trim()) errors.push(`${where}.company: missing`);
  if (!lead || !String(lead.city || "").trim()) errors.push(`${where}.city: missing`);
  if (!lead || !String(lead.source || "").trim()) errors.push(`${where}.source: missing`);
  if (!lead || !String(lead.source_url || "").trim()) errors.push(`${where}.source_url: missing`);
  if (!lead || !String(lead.retrieved_at || "").trim()) errors.push(`${where}.retrieved_at: missing`);
  if (!lead || !String(lead.salary_text || "").trim()) errors.push(`${where}.salary_text: missing`);
  if (lead && !allowedSalaryBasis.includes(lead.salary_basis)) errors.push(`${where}.salary_basis: invalid`);
  if (lead && lead.salary_text === "unknown" && lead.salary_basis !== "unknown") errors.push(`${where}: unknown salary needs salary_basis unknown`);
  if (lead && !allowedLeadStatus.includes(lead.status)) errors.push(`${where}.status: invalid ${lead.status}`);
  if (lead && !allowedCategory.includes(lead.job_category)) errors.push(`${where}.job_category: invalid`);
  if (lead && lead.job_category === "adjacent") {
    if (!String(lead.law_basis || "").trim()) errors.push(`${where}.law_basis: adjacent lead needs JD basis`);
    if (!String(lead.evidence || "").trim()) errors.push(`${where}.evidence: adjacent lead needs evidence`);
    if (!String(lead.gaps || "").trim()) errors.push(`${where}.gaps: adjacent lead needs gaps`);
  }
  if (lead && lead.status === "live") {
    if (!lead.posted_at || lead.posted_at === "unknown") errors.push(`${where}: live lead needs posted_at`);
    if (!allowedDateSource.includes(lead.posted_at_source) || lead.posted_at_source === "none") {
      errors.push(`${where}: live lead needs posted_at_source`);
    }
    const posted = new Date(lead.posted_at);
    if (!Number.isNaN(posted.getTime())) {
      const ageDays = (runDate - posted) / 86400000;
      if (ageDays > 60) errors.push(`${where}: live lead posted_at older than 60 days`);
      if (posted.getFullYear() < runDate.getFullYear()) errors.push(`${where}: live lead posted_at is from an earlier year`);
    }
  }
  if (lead && lead.dupe_key) {
    if (dupeKeys.has(lead.dupe_key)) errors.push(`${where}.dupe_key: duplicate ${lead.dupe_key}`);
    dupeKeys.add(lead.dupe_key);
  }
}

const reviewLinks = data.review_links === undefined ? [] : data.review_links;
if (!Array.isArray(reviewLinks)) {
  errors.push("review_links: must be an array");
} else {
  const reviewUrls = new Set();
  for (const [index, link] of reviewLinks.entries()) {
    const where = `review_links[${index}]`;
    if (!link || !String(link.company || "").trim()) errors.push(`${where}.company: missing`);
    if (!link || !String(link.title || "").trim()) errors.push(`${where}.title: missing`);
    if (!link || !String(link.url || "").trim()) errors.push(`${where}.url: missing`);
    if (link && !/^https?:\/\//.test(String(link.url || ""))) errors.push(`${where}.url: must be http(s)`);
    if (!link || !String(link.source || "").trim()) errors.push(`${where}.source: missing`);
    if (!link || !String(link.retrieved_at || "").trim()) errors.push(`${where}.retrieved_at: missing`);
    if (!link || !["user_confirm", "user_confirmed_none"].includes(link.status)) {
      errors.push(`${where}.status: must be user_confirm or user_confirmed_none`);
    }
    if (link && link.status === "user_confirm" && link.verification_status !== "unverified") {
      errors.push(`${where}.verification_status: user_confirm must be unverified`);
    }
    if (link && link.status === "user_confirm" && !["unreadable", "not_attempted"].includes(link.attachment_status)) {
      errors.push(`${where}.attachment_status: user_confirm needs unreadable/not_attempted`);
    }
    if (link && link.url && reviewUrls.has(link.url)) errors.push(`${where}.url: duplicate`);
    if (link && link.url) reviewUrls.add(link.url);
  }
}

const REQUIRED_WECHAT_ACCOUNTS = [
  "本地宝南京招聘",
  "国聚优职网",
  "南京市国企招聘",
  "外企招聘",
  "江苏招聘信息",
  "江苏国资"
];
const wechatAccounts = data.wechat_accounts;
if (!Array.isArray(wechatAccounts)) {
  errors.push("wechat_accounts: required array");
} else {
  const names = new Set();
  for (const [index, account] of wechatAccounts.entries()) {
    const where = `wechat_accounts[${index}]`;
    if (!account || !String(account.name || "").trim()) errors.push(`${where}.name: missing`);
    if (account && names.has(account.name)) errors.push(`${where}.name: duplicate`);
    if (account && account.name) names.add(account.name);
    if (!account || !["official_government", "official_enterprise", "local_aggregator", "vertical_aggregator", "non_official_aggregator"].includes(account.source_quality)) {
      errors.push(`${where}.source_quality: invalid`);
    }
    if (!account || !["verified", "unverified"].includes(account.identity_status)) {
      errors.push(`${where}.identity_status: must be verified/unverified`);
    }
    if (account && account.identity_status === "verified" && !String(account.account_id || "").trim()) {
      errors.push(`${where}.account_id: verified needs an ID`);
    }
    if (account && account.identity_status === "verified" && !/^https?:\/\//.test(String(account.evidence_url || ""))) {
      errors.push(`${where}.evidence_url: verified needs a homepage/article link`);
    }
    if (!account || !["checked", "empty", "blocked", "not_run"].includes(account.result_status)) {
      errors.push(`${where}.result_status: invalid`);
    }
    if (!account || !String(account.checked_at || "").trim()) errors.push(`${where}.checked_at: missing`);
    if (account && account.evidence_url && !/^https?:\/\//.test(String(account.evidence_url))) {
      errors.push(`${where}.evidence_url: must be http(s)`);
    }
  }
  for (const name of REQUIRED_WECHAT_ACCOUNTS) {
    if (!names.has(name)) errors.push(`wechat_accounts: missing required account ${name}`);
  }
}

if (errors.length) {
  console.log("FAIL search-run");
  for (const error of errors) console.log("ERROR " + error);
  process.exit(1);
}
console.log(`PASS search-run: ${channels.length} channels, ${leads.length} leads, date ${data.date}`);
