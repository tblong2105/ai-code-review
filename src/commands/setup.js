'use strict';

const fs = require('fs');
const path = require('path');
const configLoader = require('../core/configLoader');
const skillInstaller = require('../core/skillInstaller');
const { payloadDir, outDir, configPath, skillsRoot } = require('../core/paths');
const { TEMPLATE_DIR, SKILLS_DIR, copyTemplate } = require('../core/template');

const PKG = require('../../package.json');

const IGNORED_DIRS = new Set(['node_modules', '.git', 'dist', 'build', 'target', 'coverage', '.next', '.nuxt', 'out', 'ai-code-review']);
const MAX_SCAN_FILES = 20000;

function fail(msg) {
  console.error(`\n[ai-code-review] ERROR: ${msg}`);
  process.exit(1);
}

/** Cheap language detection over the repo tree (used to pre-activate packs). */
function detectLanguages(repoRoot) {
  const found = new Set();
  let scanned = 0;
  function walk(dir) {
    if (scanned > MAX_SCAN_FILES) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (scanned > MAX_SCAN_FILES) return;
      scanned++;
      if (e.isDirectory()) {
        if (!IGNORED_DIRS.has(e.name)) walk(path.join(dir, e.name));
        continue;
      }
      const rel = path.relative(repoRoot, path.join(dir, e.name)).replace(/\\/g, '/');
      if (rel.endsWith('.java')) found.add('java');
      else if (rel.endsWith('.jsx') || rel.endsWith('.tsx')) found.add('react');
      else if (rel.endsWith('.vue')) found.add('vue');
      else if (rel === 'angular.json') found.add('angular');
    }
  }
  if (fs.existsSync(repoRoot)) walk(repoRoot);
  return [...found];
}

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const dest = payloadDir(repoRoot);
  console.log(`\n[ai-code-review v${PKG.version}] setup → ${repoRoot}`);

  if (!fs.existsSync(TEMPLATE_DIR)) {
    fail(`template folder not found at ${TEMPLATE_DIR} — the package may be corrupted.`);
  }

  const templateCopied = !fs.existsSync(dest) || opts.force;
  if (templateCopied) {
    copyTemplate(TEMPLATE_DIR, dest, opts.force);
    console.log(`  • Copied template → ${dest}`);
  } else {
    console.log('  • ai-code-review/ already exists — template copy skipped (use --force to restore template files).');
  }
  fs.mkdirSync(outDir(repoRoot), { recursive: true });
  console.log('  • out/ ready for generated reports.');

  const langs = detectLanguages(repoRoot);
  console.log(
    `  • Detected languages: ${langs.length ? langs.join(', ') : 'none (run "ai-code-review add <pack>" to enable a pack later)'}`
  );

  // Write the config when the payload was just created (otherwise the template's
  // default config with activePacks: [] would win over language detection),
  // when it does not exist yet, or when --force restores template files.
  if (templateCopied || !fs.existsSync(configPath(repoRoot)) || opts.force) {
    const cfgFile = configLoader.write(repoRoot, {
      reportLanguage: 'en',
      defaultTarget: 'develop',
      activePacks: langs,
    });
    console.log(`  • Config written → ${cfgFile} (reportLanguage: en, activePacks: [${langs.join(', ')}])`);
  } else {
    const cfg = configLoader.load(repoRoot);
    console.log(`  • Config exists — left untouched (activePacks: [${cfg.activePacks.join(', ')}]).`);
  }

  const results = skillInstaller.installSkills(SKILLS_DIR);
  for (const r of results) console.log(`  • Skill ${r.name}: ${r.status} → ${r.dest}`);
  console.log(`  • Skills root: ${skillsRoot()}`);

  console.log('\nDone! Next steps:');
  console.log('  1. Reload VS Code (so it picks up the new /ai-review* slash commands).');
  console.log('  2. Open Copilot Chat and type "/ai-review" (or say "review this branch").');
  console.log('  3. Optional: run "npx gitnexus analyze" for impact analysis support.');
}

module.exports = { run, detectLanguages };
