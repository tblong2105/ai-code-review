'use strict';

const path = require('path');
const { openFile } = require('../core/openReport');
const { outDir } = require('../core/paths');

function run(opts) {
  const repoRoot = path.resolve(opts.dir || process.cwd());
  const file = opts.file ? path.resolve(opts.file) : path.join(outDir(repoRoot), 'review-report.md');
  const res = openFile(file);
  console.log(`\n[ai-code-review] ${res.ok ? 'OK ' : 'ERR'}  ${res.message}`);
  if (!res.ok) process.exit(1);
}

module.exports = { run };
