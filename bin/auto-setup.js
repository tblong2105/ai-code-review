#!/usr/bin/env node
'use strict';

/*
 * Auto-setup hook for @tabilo/ai-code-review.
 *
 * Runs automatically after `npm i @tabilo/ai-code-review` (via the package's
 * `postinstall` script). It locates the project that installed this package
 * and runs the same setup as `npx @tabilo/ai-code-review setup` against it:
 * copies the .ai-code-review/ payload, installs the /ai-review* Agent Skills
 * and writes the config.
 *
 * This is intentionally non-fatal: a failure here must never break the
 * surrounding `npm install`. Set AI_CODE_REVIEW_SKIP_AUTO_SETUP=1 to opt out.
 */

const path = require('path');
const fs = require('fs');

const PKG = require('../package.json');

const SKIP_ENV = 'AI_CODE_REVIEW_SKIP_AUTO_SETUP';

/**
 * Walk up from the package directory to find the project that installed us.
 * The package lives at <project>/node_modules/@tabilo/ai-code-review, so we
 * climb until we find a package.json that is NOT our own and NOT inside a
 * node_modules folder.
 */
function findProjectRoot(startDir) {
  let dir = startDir;
  for (let i = 0; i < 20; i++) {
    const parent = path.dirname(dir);
    if (parent === dir) return null;

    // Skip node_modules folders themselves.
    if (path.basename(dir) === 'node_modules') {
      dir = parent;
      continue;
    }

    const pkgFile = path.join(dir, 'package.json');
    if (fs.existsSync(pkgFile)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
        // Skip our own package.json (the one inside node_modules).
        if (pkg.name === '@tabilo/ai-code-review') {
          dir = parent;
          continue;
        }
      } catch {
        /* ignore malformed package.json and keep climbing */
      }
      return dir;
    }
    dir = parent;
  }
  return null;
}

function main() {
  if (process.env[SKIP_ENV] === '1' || process.env[SKIP_ENV] === 'true') {
    console.log(`[ai-code-review] ${SKIP_ENV} set — skipping auto-setup.`);
    return;
  }

  const projectRoot = findProjectRoot(__dirname);
  if (!projectRoot) {
    console.warn(
      '[ai-code-review] Could not locate the installing project — skipping auto-setup. ' +
        'Run `npx @tabilo/ai-code-review setup` manually.'
    );
    return;
  }

  // Guard the one hard failure path (corrupted install) so npm install never breaks.
  const templateDir = path.join(__dirname, '..', 'template');
  if (!fs.existsSync(templateDir)) {
    console.warn(
      `[ai-code-review] template folder not found at ${templateDir} — skipping auto-setup. ` +
        'Run `npx @tabilo/ai-code-review setup` manually.'
    );
    return;
  }

  try {
    const setup = require('../src/commands/setup');
    setup.run({ dir: projectRoot, force: false });
    console.log(`\n[ai-code-review v${PKG.version}] auto-setup complete for ${projectRoot}`);
  } catch (err) {
    console.warn(
      `[ai-code-review] auto-setup failed (${err && err.message}). ` +
        'Run `npx @tabilo/ai-code-review setup` manually.'
    );
  }
}

main();