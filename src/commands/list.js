'use strict';

const fs = require('fs');
const path = require('path');
const configLoader = require('../core/configLoader');
const skillInstaller = require('../core/skillInstaller');
const { payloadDir, SKILL_NAMES } = require('../core/paths');
const { availablePacks } = require('../core/template');

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const dest = payloadDir(repoRoot);
  console.log(`\n[ai-code-review] packs for ${repoRoot}`);

  const shipped = availablePacks();
  console.log(`  • Shipped packs: ${shipped.length ? shipped.join(', ') : '(none)'}`);

  const packsDir = path.join(dest, 'packs');
  const installed = fs.existsSync(packsDir)
    ? fs.readdirSync(packsDir).filter((p) => fs.existsSync(path.join(packsDir, p, 'pack.yaml')))
    : [];
  console.log(`  • Installed in .ai-code-review/packs: ${installed.length ? installed.join(', ') : '(none — run setup)'}`);

  let cfg = { activePacks: [] };
  if (fs.existsSync(path.join(dest, 'config', 'ai-review.yaml'))) {
    cfg = configLoader.load(repoRoot);
  }
  console.log(`  • Active packs: ${cfg.activePacks.length ? cfg.activePacks.join(', ') : '(none)'}`);
  console.log('  • To activate: npx @tabilo/ai-code-review add <pack>');

  console.log('\n  Skills installed:');
  for (const name of SKILL_NAMES) {
    console.log(`    ${fs.existsSync(skillInstaller.installedSkillPath(name)) ? 'OK ' : 'MISS'}  ${name}`);
  }
}

module.exports = { run };
