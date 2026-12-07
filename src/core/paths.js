'use strict';

const os = require('os');
const path = require('path');

// The 7 Agent Skills installed by this package. The `name` in each SKILL.md
// frontmatter MUST equal the directory name (flat, no namespace prefix — a
// prefix like `@tabilo/...` would make VS Code silently fail to load the skill).
const SKILL_NAMES = [
  'ai-review',
  'ai-review-java',
  'ai-review-react',
  'ai-review-vue',
  'ai-review-angular',
  'ai-review-nestjs',
  'ai-review-help',
];

// Root folder that VS Code Copilot scans for personal Agent Skills.
// Env override mainly for tests (points at a temp dir).
function skillsRoot() {
  if (process.env.AI_CODE_REVIEW_SKILLS) return path.resolve(process.env.AI_CODE_REVIEW_SKILLS);
  return path.join(os.homedir(), '.copilot', 'skills');
}

function skillDir(name) {
  return path.join(skillsRoot(), name);
}

// Repo payload — always copied by `setup` so the workflow + packs are per-repo.
// Hidden folder (`.ai-code-review`) so it can be gitignored cleanly.
function payloadDir(repoRoot) {
  return path.join(repoRoot, '.ai-code-review');
}

function outDir(repoRoot) {
  return path.join(payloadDir(repoRoot), 'out');
}

function configPath(repoRoot) {
  return path.join(payloadDir(repoRoot), 'config', 'ai-review.yaml');
}

module.exports = { SKILL_NAMES, skillsRoot, skillDir, payloadDir, outDir, configPath };
