// Shared reader for application-package design-intent and review tables.
// This module is the single seam for frontmatter/narrative parsing.

export function frontMatterBlock(text) {
  const m = String(text || '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/);
  return m ? m[1] : '';
}

export function stripQuotes(value) {
  return String(value || '').trim().replace(/^['"]|['"]$/g, '');
}

export function parseInlineList(value) {
  let text = String(value || '').trim();
  if (text.startsWith('[') && text.endsWith(']')) text = text.slice(1, -1);
  return text.split(',').map((item) => stripQuotes(item.trim())).filter(Boolean);
}

export function frontMatter(text) {
  const block = frontMatterBlock(text);
  if (!block) return {};
  const out = {};
  for (const line of block.split(/\r?\n/)) {
    const kv = line.match(/^([a-z_]+):[ \t]*(.+)$/);
    if (kv) out[kv[1]] = stripQuotes(kv[2]);
  }
  return out;
}

export function parseNarrative(text) {
  const out = {
    differentiation: '',
    primary_evidence: [],
    evidence_roles: [],
    decompression: []
  };
  const block = frontMatterBlock(text);
  if (!block) return out;
  const lines = block.split(/\r?\n/);
  let inNarrative = false;
  let section = '';
  let current = null;
  for (const line of lines) {
    if (/^narrative:\s*$/.test(line)) { inNarrative = true; continue; }
    if (!inNarrative) continue;
    if (/^\S/.test(line)) break;
    let match = line.match(/^  ([a-z_]+):[ \t]*(.*)$/);
    if (match) {
      const key = match[1];
      const value = match[2].trim();
      if (key === 'evidence_roles' || key === 'decompression') {
        section = key;
        current = null;
        continue;
      }
      if (key === 'primary_evidence') out.primary_evidence = parseInlineList(value);
      else out[key] = stripQuotes(value);
      section = '';
      current = null;
      continue;
    }
    if (section && (match = line.match(/^    -\s*card:[ \t]*(.+)$/))) {
      current = { card: stripQuotes(match[1]) };
      out[section].push(current);
      continue;
    }
    if (section && current && (match = line.match(/^      ([a-z_]+):[ \t]*(.*)$/))) {
      current[match[1]] = stripQuotes(match[2]);
    }
  }
  return out;
}

export const PRIMARY_REQUIRED_FIELDS = ['context', 'action', 'judgment'];
export const PRIMARY_OPTIONAL_FIELDS = ['result', 'boundary'];

export function validateNarrative(text) {
  const design = frontMatter(text);
  const narrative = parseNarrative(text);
  const issues = [];
  const add = (code, field, message, card = '', severity = 'warn') => {
    issues.push({ code, field, card, severity, message });
  };

  if (design.schema !== 'design-intent/v2') {
    add('legacy-design-intent', 'schema', '旧包仍是 design-intent/v1；新包必须使用 design-intent/v2。', '', 'error');
    return { design, narrative, issues };
  }

  const differentiation = narrative.differentiation || '';
  const primary = narrative.primary_evidence || [];
  const roles = narrative.evidence_roles || [];
  const decompression = narrative.decompression || [];

  if (differentiation.trim().length < 10) {
    add('missing-differentiation', 'narrative.differentiation', '没有一句话说清“为什么选你”，或这句话太短。');
  }
  if (primary.length < 1) {
    add('missing-primary', 'narrative.primary_evidence', '没有主证据；简历会平均用力。');
  } else if (primary.length > 2) {
    add('too-many-primary', 'narrative.primary_evidence', '主证据最多 2 条；超过就不会有重点。');
  }
  if (roles.length === 0) {
    add('missing-evidence-roles', 'narrative.evidence_roles', '没有证据角色，无法区分主证据和支撑。');
  }
  for (const item of roles) {
    if (!['primary', 'supporting', 'omit'].includes(item.role)) {
      add('invalid-evidence-role', 'narrative.evidence_roles.role', `无效的证据角色：${item.role || '空'}`, item.card || '');
    }
    if (!item.reason || item.reason.trim().length < 2) {
      add('missing-role-reason', 'narrative.evidence_roles.reason', `证据 ${item.card || '未知'} 没有选择理由。`, item.card || '');
    }
  }
  for (const ref of primary) {
    if (!roles.some((item) => item.card === ref && item.role === 'primary')) {
      add('missing-primary-role', 'narrative.evidence_roles', `主证据 ${ref} 没有标为 primary。`, ref);
    }
    const detail = decompression.find((item) => item.card === ref);
    if (!detail) {
      add('missing-decompression', 'narrative.decompression', `主证据 ${ref} 没有语境解压。`, ref);
      continue;
    }
    for (const key of PRIMARY_REQUIRED_FIELDS) {
      if (!detail[key] || detail[key].trim().length < 2) {
        add('decompression-field-missing', `narrative.decompression.${key}`, `主证据 ${ref} 缺少 ${key}。`, ref);
      }
    }
  }

  return { design, narrative, issues };
}

export function section(text, heading) {
  const start = String(text || '').indexOf(heading);
  if (start < 0) return '';
  const rest = String(text).slice(start + heading.length);
  const next = rest.search(/\r?\n##\s/);
  return next < 0 ? rest : rest.slice(0, next);
}

export function parseBulletTrace(reviewText) {
  const trace = section(reviewText, '## Bullet trace');
  return trace
    .split(/\r?\n/)
    .filter((line) => /^\|/.test(line))
    .slice(2)
    .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()))
    .filter((cells) => cells.length >= 2 && cells[0]);
}
