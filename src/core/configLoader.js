'use strict';

const fs = require('fs');
const path = require('path');
const { configPath } = require('./paths');

const DEFAULTS = { reportLanguage: 'en', defaultTarget: 'develop', activePacks: [] };

const SEVERITY_BLOCK = `# ---------- Severity definitions (used by the agent) ----------
# critical: data loss, wrong money, security breach (SQLi, auth bypass, secret leak),
#           or a bug that breaks the main feature. MUST be fixed before merge.
# high: bug affecting the main flow or many users, clear regression, or an
#       exploitable security risk. Should be fixed before merge.
# medium: edge-case bug, missing validation, code smell affecting maintainability,
#         or an interaction issue between 2 modules.
# low: style, naming, docs, missing tests, best practice not applied but not causing errors.

# ---------- Exit gate ----------
# >=1 critical OR >=2 high -> "Request changes"
# no critical/high but has medium/low -> "Approve with comments"
# no critical/high/medium -> "Approve"

# ---------- Large diff threshold ----------
# maxFiles: 30 | maxLoc: 1500 (beyond this, review in priority order and note it)`;

function scalar(value) {
  value = value.replace(/^["']|["']$/g, '').replace(/\s+#.*$/, '').trim();
  if (value === '[]') return [];
  if (value === '{}') return {};
  // inline list — only when it actually contains a comma (so values like
  // argument-hint "[target:<branch>] [scope:...]" stay strings)
  if (/^\[[^\]]*,[^\]]*\]$/.test(value)) {
    return value
      .slice(1, -1)
      .split(',')
      .map((s) => scalar(s.trim()))
      .filter((s) => s !== '' && s !== null);
  }
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}

function indentOf(line) {
  const m = /^[ \t]*/.exec(line);
  return m ? m[0].length : 0;
}

/**
 * Minimal YAML-subset parser (dependency-free, for the files we control).
 * Supports: comments (#), `key: value` scalars, inline `[a, b]` lists,
 * `key:` + indented `- item` lists, and one-level nested objects
 * (`key:` followed by indented `child: value` lines).
 */
function parseYaml(text) {
  const result = {};
  let parent = null; // top-level key currently being filled
  let parentType = null; // 'list' | 'object' | null (not decided yet)

  for (const raw of String(text).split(/\r?\n/)) {
    const indent = indentOf(raw);
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (indent === 0) {
      const idx = trimmed.indexOf(':');
      if (idx <= 0) continue;
      const key = trimmed.slice(0, idx).trim();
      const value = trimmed.slice(idx + 1).trim();
      parent = null;
      parentType = null;
      if (value === '') {
        parent = key;
        result[key] = null; // type decided by the next indented line
      } else {
        result[key] = scalar(value);
      }
      continue;
    }

    // indented line(s) under a parent key
    if (parent == null) continue;
    if (parentType === null) {
      parentType = trimmed.startsWith('- ') ? 'list' : 'object';
      result[parent] = parentType === 'list' ? [] : {};
    }
    if (parentType === 'list') {
      if (trimmed.startsWith('- ')) {
        result[parent].push(scalar(trimmed.slice(2).trim()));
      }
      // deeper nesting inside a list item is ignored (not used by our files)
      continue;
    }
    const idx = trimmed.indexOf(':');
    if (idx <= 0) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    result[parent][key] = value === '' ? [] : scalar(value);
  }
  return result;
}

/** Read the repo config (missing file -> defaults). */
function load(repoRoot) {
  const file = configPath(repoRoot);
  if (!fs.existsSync(file)) return { ...DEFAULTS };
  const parsed = parseYaml(fs.readFileSync(file, 'utf8'));
  return {
    reportLanguage: typeof parsed.reportLanguage === 'string' ? parsed.reportLanguage : DEFAULTS.reportLanguage,
    defaultTarget: typeof parsed.defaultTarget === 'string' ? parsed.defaultTarget : DEFAULTS.defaultTarget,
    activePacks: Array.isArray(parsed.activePacks) ? parsed.activePacks.map(String) : [],
  };
}

/** Write the repo config (always the same shape; preserves the three keys). */
function write(repoRoot, cfg) {
  const file = configPath(repoRoot);
  const merged = { ...DEFAULTS, ...cfg };
  const lines = [
    '# =============================================================',
    '# ai-code-review configuration (repo-level)',
    '# Read by the /ai-review skill (with includeIgnoredFiles: true)',
    '# =============================================================',
    '',
    '# Report output language: en | vi | ...',
    `reportLanguage: ${merged.reportLanguage}`,
    '',
    '# Default base branch to diff against when no target: token is given',
    `defaultTarget: ${merged.defaultTarget}`,
    '',
    '# Packs enabled for this repo: java | react | vue | angular | nestjs',
    'activePacks:',
    ...merged.activePacks.map((p) => `  - ${p}`),
    '',
    SEVERITY_BLOCK,
    '',
  ];
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join('\n'), 'utf8');
  return file;
}

module.exports = { parseYaml, load, write, DEFAULTS };
