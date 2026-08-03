'use strict';

const fs = require('fs');
const path = require('path');

// The template payload shipped with the package (copied per-repo as .ai-code-review/).
const TEMPLATE_DIR = path.join(__dirname, '..', '..', 'template');
// The Agent Skill templates shipped with the package (installed to ~/.copilot/skills/).
const SKILLS_DIR = path.join(__dirname, '..', '..', 'skills');

/** Recursive copy. Existing files are overwritten only when force=true. */
function copyTemplate(src, dest, force) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    const s = path.join(src, entry);
    const d = path.join(dest, entry);
    if (fs.statSync(s).isDirectory()) copyTemplate(s, d, force);
    else if (force || !fs.existsSync(d)) fs.copyFileSync(s, d);
  }
}

/** Names of the packs shipped with the package (template/packs/<name>/pack.yaml). */
function availablePacks() {
  const dir = path.join(TEMPLATE_DIR, 'packs');
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((p) => fs.existsSync(path.join(dir, p, 'pack.yaml')) && fs.statSync(path.join(dir, p)).isDirectory());
}

module.exports = { TEMPLATE_DIR, SKILLS_DIR, copyTemplate, availablePacks };
