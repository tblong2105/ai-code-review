'use strict';

const path = require('path');
const configLoader = require('../core/configLoader');
const { collectContext } = require('../core/context');

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const cfg = configLoader.load(repoRoot);
  const target = opts.target || cfg.defaultTarget || 'develop';

  console.log(`\n[ai-code-review] context → ${repoRoot}`);
  console.log(`  • target: ${target}${opts.source ? ` | source: ${opts.source}` : ''}${opts.scope ? ` | scope: ${opts.scope}` : ''}`);

  const res = collectContext(repoRoot, { target, source: opts.source || undefined, scope: opts.scope || undefined });
  if (!res.ok) {
    console.error(`\n[ai-code-review] ERROR: ${res.error}`);
    process.exit(1);
  }
  console.log(`  • Changed files: ${res.changedFiles} | +${res.added}/-${res.removed} lines`);
  console.log(`  • Context written → ${path.resolve(res.file)}`);
}

module.exports = { run };
