import crypto from 'node:crypto';

export function normalizeCompany(name) {
  return String(name || '')
    .replace(/\s+/g, '')
    .replace(/（.*?）/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/(股份有限公司|有限责任公司|有限公司|集团)$/g, '');
}

export function normalizeTitle(title) {
  return String(title || '')
    .replace(/\s+/g, '')
    .replace(/（.*?）/g, '')
    .replace(/\(.*?\)/g, '')
    .replace(/急聘|高薪/g, '');
}

export function canonicalKey(lead) {
  return `${normalizeCompany(lead.company)}|${normalizeTitle(lead.title)}|${lead.city}`;
}

export function makeJobId(lead, runDate) {
  const hash = crypto.createHash('sha1').update(canonicalKey(lead)).digest('hex').slice(0, 8).toUpperCase();
  return `JOB-${runDate.replaceAll('-', '')}-${hash}`;
}

export function sameJob(a, b) {
  if (normalizeCompany(a.company) !== normalizeCompany(b.company)) return false;
  if (String(a.city) !== String(b.city)) return false;
  if (normalizeTitle(a.title) !== normalizeTitle(b.title)) return false;
  const dutiesA = new Set(a.duties || []);
  const overlap = (b.duties || []).filter((duty) => dutiesA.has(duty)).length;
  return overlap >= 2;
}

function daysBetween(a, b) {
  return Math.floor((new Date(a) - new Date(b)) / 86400000);
}

function classify(job, brief) {
  if (job.jd_status !== 'open') return { status: '待核验', action: '先问再投' };
  const windowDays = Number(brief.window_days ?? brief.brief?.window_days ?? 30);
  const age = daysBetween(brief.run_date, job.posted_at);
  if (age > windowDays) return { status: '已过期', action: '暂不投入' };
  if (job.industry_required && job.industry_match === false) return { status: '已排除', action: '暂不投入' };
  if (job.job_category === 'adjacent' && job.legal_basis === '专业不限') return { status: '已排除', action: '暂不投入' };
  if (job.interview_at) return { status: '进入面试', action: '面试中' };
  if (job.applied_at && !job.last_feedback) return { status: '待沟通', action: '跟进/关闭判断' };
  if (job.job_category === 'adjacent') return { status: '可投', action: '先问再投' };
  return { status: '可投', action: '立即投' };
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
      job_id: makeJobId(first, brief.run_date),
      canonical_key: `${first.company}|${first.title}|${first.city}`
    };
    const decision = classify(merged, brief);
    return { ...merged, ...decision };
  });

  const actions = {};
  for (const job of canonical) {
    const key = `${job.company}|${job.title}`;
    if (!actions[job.action]) actions[job.action] = [];
    actions[job.action].push(key);
  }

  return {
    canonical_jobs: canonical.map((job) => ({
      canonical_key: job.canonical_key,
      company: job.company,
      title: job.title,
      city: job.city,
      sources: job.sources,
      posted_at: job.posted_at,
      current_status: job.status,
      action: job.action,
      job_id: job.job_id
    })),
    actions,
    quality: {
      channels_scanned: 5,
      raw_leads: rawLeads.length,
      canonical_jobs: canonical.length,
      duplicates_merged: rawLeads.length - canonical.length,
      expired_excluded: canonical.filter((job) => job.status === '已过期').length,
      hard_gate_excluded: canonical.filter((job) => job.status === '已排除').length,
      unverified: canonical.filter((job) => job.status === '待核验').length
    }
  };
}
