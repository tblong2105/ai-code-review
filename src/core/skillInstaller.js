'use strict';

const fs = require('fs');
const path = require('path');
const { skillsRoot } = require('./paths');

/** <skillsRoot>/<name>/SKILL.md */
function installedSkillPath(name) {
  return path.join(skillsRoot(), name, 'SKILL.md');
}

/**
 * Install (or update) all SKILL.md files found in devSkillsDir into
 * <skillsRoot>/<name>/SKILL.md. Idempotent: identical content is skipped;
 * changed content is overwritten (self-healing, so `setup` re-run repairs skills).
 * Flat layout only — no namespace folder, because VS Code requires
 * frontmatter `name` to equal the parent directory name.
 */
function installSkills(devSkillsDir) {
  const root = skillsRoot();
  fs.mkdirSync(root, { recursive: true });
  const results = [];
  for (const name of fs.readdirSync(devSkillsDir)) {
    const src = path.join(devSkillsDir, name, 'SKILL.md');
    if (!fs.existsSync(src) || !fs.statSync(src).isFile()) continue;
    const dest = installedSkillPath(name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const content = fs.readFileSync(src, 'utf8');
    let status = 'installed';
    if (fs.existsSync(dest)) {
      status = fs.readFileSync(dest, 'utf8') === content ? 'up-to-date' : 'updated';
    }
    if (status !== 'up-to-date') fs.writeFileSync(dest, content, 'utf8');
    results.push({ name, status, dest });
  }
  return results;
}

module.exports = { installSkills, installedSkillPath };
