#!/usr/bin/env node
'use strict';

/*
 * @tabilo/ai-code-review — CLI for the ai-code-review Agent Skills package.
 *
 * Commands:
 *   setup [--dir <p>] [--force|-f]  copy the .ai-code-review/ payload into a repo
 *                                    + install the /ai-review* Agent Skills
 *   doctor [--dir <p>]               verify payload + skills
 *   list   [--dir <p>]               list packs and their activation state
 *   add <pack> [--dir <p>]           activate a pack
 *   context [--dir <p>] [--target <b>] [--source <b>] [--scope <m>]
 *                                    generate .ai-code-review/out/context.md (cross-platform)
 *   open-report [--dir <p>]          open the last report in the default browser
 *   help
 */

const path = require('path');
const fs = require('fs');

const PKG = require('../package.json');

function fail(msg) {
  console.error(`\n[ai-code-review] ERROR: ${msg}`);
  process.exit(1);
}

function parseArgs(argv) {
  const out = { _: [], dir: null, force: false, target: null, source: null, scope: null, file: null, flags: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dir' || a === '-d') out.dir = argv[++i] ? path.resolve(argv[i]) : null;
    else if (a === '--force' || a === '-f') out.force = true;
    else if (a === '--target') out.target = argv[++i];
    else if (a === '--source') out.source = argv[++i];
    else if (a === '--scope') out.scope = argv[++i];
    else if (a === '--file') out.file = argv[++i];
    else if (a.startsWith('-')) out.flags[a] = true;
    else out._.push(a);
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const cmd = (args._.shift() || 'help').toLowerCase();
  const dir = args.dir || process.cwd();

  switch (cmd) {
    case 'setup':
      require('../src/commands/setup').run({ dir, force: args.force });
      break;
    case 'doctor':
      require('../src/commands/doctor').run({ dir });
      break;
    case 'list':
      require('../src/commands/list').run({ dir });
      break;
    case 'add': {
      const lang = args._.shift();
      if (!lang) fail('add requires a pack name, e.g. `npx @tabilo/ai-code-review add react`');
      require('../src/commands/add').run({ dir, lang, force: args.force });
      break;
    }
    case 'context':
      require('../src/commands/context').run({
        dir,
        target: args.target,
        source: args.source,
        scope: args.scope,
      });
      break;
    case 'open-report':
      require('../src/commands/open-report').run({ dir, file: args.file });
      break;
    case 'help':
    case '--help':
    case '-h':
      require('../src/commands/help').run();
      break;
    default:
      fail(`unknown command "${cmd}" — run "ai-code-review help"`);
  }
}

main();
