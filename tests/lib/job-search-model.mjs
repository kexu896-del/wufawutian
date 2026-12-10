// Test-only model: verifies dedup, dates, hard gates and action queues.
// It is not a production recommendation engine; salary, commute, hours,
// education, English and user exclusions still need human/manual checks.
import crypto from 'node:crypto';

export function normalizeCompany(name) {
  return String(name || '').replace(/\s+/g, '').replace(/（.*?）/g, '').replace(/\(.*?\)/g, '');
}

export function companyGroup(name) {
  return normalizeCompany(name).replace(/(股份有限公司|有限责任公司|有限公司|集团)$/g, '');
}

export function normalizeTitle(title) {
  return String(title || '')
    .replace(/\s+/g, '')
    .replace(/（.*?）/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/急聘|高薪/g, '');
}

export const SOURCE_TYPES = [
  'official_announcement',
  'official_job_page',
  'platform_listing',
  'wechat_repost',
  'user_provided'
];

export function normalizeSourceType(lead) {
  return SOURCE_TYPES.includes(lead.source_type) ? lead.source_type : 'platform_listing';
}

export function makeAnnouncementId(lead) {
  if (lead.announcement_id) return lead.announcement_id;
  if (!lead.announcement_url) return '';
  return 'ANN-' + crypto.createHash('sha1').update(String(lead.announcement_url)).digest('hex').slice(0, 10).toUpperCase();
}

export function canonicalKey(lead) {
  const legal = normalizeCompany(lead.employer_legal_name || lead.company);
  return `${legal}|${normalizeTitle(lead.title)}|${lead.city}`;
}

export function makeJobId(lead) {
  const hash = crypto.createHash('sha1').update(canonicalKey(lead)).digest('hex').slice(0, 10).toUpperCase();
  return `JOB-${hash}`;
}

export function sameIdentity(a, b) {
  return normalizeCompany(a.employer_legal_name || a.company) === normalizeCompany(b.employer_legal_name || b.company)
    && String(a.city) === String(b.city)
    && normalizeTitle(a.title) === normalizeTitle(b.title);
}

export function sameJob(a, b) {
  const legalA = normalizeCompany(a.employer_legal_name || a.company);
  const legalB = normalizeCompany(b.employer_legal_name || b.company);
  if (legalA !== legalB) return false;
  if (String(a.city) !== String(b.city)) return false;
  if (normalizeTitle(a.title) !== normalizeTitle(b.title)) return false;
  const tagsA = new Set(a.duty_tags || []);
  const tagOverlap = (b.duty_tags || []).filter((tag) => tagsA.has(tag)).length;
  return tagOverlap >= 2;
}

function daysBetween(a, b) {
  return Math.floor((new Date(a) - new Date(b)) / 86400000);
}

function classify(job, brief) {
  if (job.jd_status !== 'open') {
    return { current_status: '待处理', action: '先核实再投', next_action: '打开原 JD 核验', close_reason: '' };
  }
  const windowDays = Number(brief.window_days ?? brief.brief?.window_days ?? 30);
  const age = daysBetween(brief.run_date, job.posted_at);
  if (age > windowDays) {
    return { current_status: '已结束', action: null, next_action: '', close_reason: '已过期' };
  }
  if (job.industry_required && job.industry_match === false) {
    return { current_status: '已结束', action: null, next_action: '', close_reason: '条件不符' };
  }
  if (job.job_category === 'adjacent' && job.legal_basis === '专业不限') {
    return { current_status: '已结束', action: null, next_action: '', close_reason: '不匹配' };
  }
  if (job.interview_at) {
    return { current_status: '面试中', action: null, next_action: '12-12 问面试结果', close_reason: '' };
  }
  if (job.applied_at && !job.last_feedback) {
    return { current_status: '已投', action: null, next_action: '12-12 跟进/关闭判断', close_reason: '' };
  }
  if (!job.employer_legal_name || job.employer_status === '待核实' || job.jd_complete === false) {
    return { current_status: '待处理', action: '先核实再投', next_action: '核实用工主体/原 JD', close_reason: '' };
  }
  if (job.job_category === 'adjacent') {
    return { current_status: '待处理', action: '先核实再投', next_action: '先核验岗位与法学依据', close_reason: '' };
  }
  return { current_status: '待处理', action: '立即投递', next_action: '12-10 投递', close_reason: '' };
}

export function runJobSearch(rawLeads, brief) {
  const groups = [];
  for (const lead of rawLeads) {
    const found = groups.find((group) => sameJob(group.leads[0], lead));
    if (found) found.leads.push(lead);
    else groups.push({ leads: [lead] });
  }

  const canonical = groups.map((group) => {
    const leads = group.leads;
    const first = leads[0];
    const sources = [...new Set(leads.map((lead) => lead.source))];
    const posted = leads.map((lead) => lead.posted_at).filter(Boolean).sort()[0] || 'unknown';
    const merged = {
      ...first,
      posted_at: posted,
      sources,
      job_id: makeJobId(first),
      canonical_company_group: companyGroup(first.employer_legal_name || first.company),
      canonical_key: `${first.company}|${first.title}|${first.city}`,
      source_type: normalizeSourceType(first),
      announcement_id: makeAnnouncementId(first),
      batch_id: first.batch_id || '',
      attachment_status: first.attachment_status || 'not_attempted',
      announcement_updates: leads.flatMap((lead) => lead.announcement_updates || [])
    };
    const decision = classify(merged, brief);
    return { ...merged, ...decision };
  });

  for (const job of canonical) {
    const peers = canonical.filter((other) => other !== job && sameIdentity(job, other));
    if (peers.length) {
      job.possible_duplicate = true;
      job.duplicate_reason = 'duty_tags_overlap_less_than_2';
    } else {
      job.possible_duplicate = false;
      job.duplicate_reason = '';
    }
  }

  const actions = {};
  for (const job of canonical) {
    if (!job.action) continue;
    const key = `${job.company}|${job.title}`;
    if (!actions[job.action]) actions[job.action] = [];
    actions[job.action].push(key);
  }

  return {
    canonical_jobs: canonical.map((job) => ({
      canonical_key: job.canonical_key,
      company: job.company,
      employer_legal_name: job.employer_legal_name || job.company,
      canonical_company_group: job.canonical_company_group,
      title: job.title,
      city: job.city,
      sources: job.sources,
      source_type: job.source_type,
      announcement_id: job.announcement_id,
      batch_id: job.batch_id,
      attachment_status: job.attachment_status,
      announcement_updates: job.announcement_updates,
      posted_at: job.posted_at,
      current_status: job.current_status,
      action: job.action,
      next_action: job.next_action,
      close_reason: job.close_reason,
      possible_duplicate: job.possible_duplicate,
      duplicate_reason: job.duplicate_reason,
      job_id: job.job_id
    })),
    actions,
    quality: {
      channels_scanned: 5,
      raw_leads: rawLeads.length,
      canonical_jobs: canonical.length,
      duplicates_merged: rawLeads.length - canonical.length,
      expired_excluded: canonical.filter((job) => job.close_reason === '已过期').length,
      hard_gate_excluded: canonical.filter((job) => ['条件不符', '不匹配'].includes(job.close_reason)).length,
      unverified: canonical.filter((job) => job.next_action.includes('打开原 JD')).length
    }
  };
}
