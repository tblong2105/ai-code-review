'use strict';

const fs = require('fs');
const path = require('path');
const configLoader = require('../core/configLoader');
const skillInstaller = require('../core/skillInstaller');
const { payloadDir, outDir, configPath, SKILL_NAMES } = require('../core/paths');

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const dest = payloadDir(repoRoot);
  console.log(`\n[ai-code-review] doctor → ${repoRoot}`);

  const check = (label, ok, extra) => console.log(`  ${ok ? 'OK ' : 'MISS'}  ${label}${extra ? ` (${extra})` : ''}`);

  check('payload core/workflow.md', fs.existsSync(path.join(dest, 'core', 'workflow.md')));
  check('config/ai-review.yaml', fs.existsSync(configPath(repoRoot)));
  check('out/ folder', fs.existsSync(outDir(repoRoot)));

  let cfg = null;
  if (fs.existsSync(configPath(repoRoot))) {
    try {
      cfg = configLoader.load(repoRoot);
      check('config parses', true);
    } catch (err) {
      check('config parses', false, String(err && err.message || err));
    }
  }

  let missingSkills = 0;
  for (const name of SKILL_NAMES) {
    const ok = fs.existsSync(skillInstaller.installedSkillPath(name));
    if (!ok) missingSkills++;
    check(`skill ${name}`, ok);
  }

  const packsDir = path.join(dest, 'packs');
  const packs = fs.existsSync(packsDir)
    ? fs.readdirSync(packsDir).filter((p) => fs.existsSync(path.join(packsDir, p, 'pack.yaml')))
    : [];
  check(`packs (${packs.length})`, packs.length > 0, packs.join(', '));
  if (cfg) {
    console.log(`  • Active packs: ${cfg.activePacks.length ? cfg.activePacks.join(', ') : '(none)'}`);
    console.log(`  • reportLanguage: ${cfg.reportLanguage} | defaultTarget: ${cfg.defaultTarget}`);
  }

  const problems = missingSkills > 0 || !fs.existsSync(path.join(dest, 'core', 'workflow.md'));
  console.log(problems ? '\n  Something is missing — run: npx @tabilo/ai-code-review setup [--force]' : '\n  All checks passed.');
}

module.exports = { run };
