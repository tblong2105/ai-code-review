'use strict';

const fs = require('fs');
const path = require('path');
const configLoader = require('../core/configLoader');
const { payloadDir } = require('../core/paths');
const { TEMPLATE_DIR, copyTemplate, availablePacks } = require('../core/template');

function fail(msg) {
  console.error(`\n[ai-code-review] ERROR: ${msg}`);
  process.exit(1);
}

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const lang = String(opts.lang || '').toLowerCase();
  const dest = payloadDir(repoRoot);
  const packDir = path.join(dest, 'packs', lang);
  const templatePack = path.join(TEMPLATE_DIR, 'packs', lang);

  if (!fs.existsSync(path.join(templatePack, 'pack.yaml')) && !fs.existsSync(path.join(packDir, 'pack.yaml'))) {
    fail(`unknown pack "${lang}" — available: ${availablePacks().join(', ') || '(none)'}`);
  }

  if (!fs.existsSync(path.join(packDir, 'pack.yaml'))) {
    if (!fs.existsSync(path.join(templatePack, 'pack.yaml'))) {
      fail(`pack "${lang}" is not shipped with this package version.`);
    }
    copyTemplate(templatePack, packDir, true);
    console.log(`  • Copied pack "${lang}" → ${packDir}`);
  }

  const cfg = configLoader.load(repoRoot);
  if (!cfg.activePacks.includes(lang)) {
    cfg.activePacks = [...cfg.activePacks, lang].sort();
    const file = configLoader.write(repoRoot, cfg);
    console.log(`  • Activated pack "${lang}" → ${file}`);
  } else {
    console.log(`  • Pack "${lang}" is already active.`);
  }
}

module.exports = { run };
