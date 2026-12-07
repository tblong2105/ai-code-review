'use strict';

const PKG = require('../../package.json');

const TEXT = `
@tabilo/ai-code-review v${PKG.version} — AI code-review Agent Skills for VS Code Copilot
========================================================================================

INSTALL (one-time, per repo)
  npx @tabilo/ai-code-review setup [--dir <repo>] [--force|-f]
    • copies the .ai-code-review/ payload (core workflow + packs + config) into the repo
    • auto-detects java/react/vue/angular/nestjs and activates matching packs
    • installs the /ai-review* Agent Skills into ~/.copilot/skills/
    • adds .ai-code-review/ to the repo's .gitignore (idempotent)
    • --force restores template files (never deletes your files in .ai-code-review/out)
  After setup: reload VS Code, then type "/ai-review" in Copilot Chat.

USAGE IN COPILOT CHAT
  /ai-review                          auto-detect the pack from changed files
  /ai-review-java                     force the java pack
  /ai-review-react | -vue | -angular  force a frontend pack
  /ai-review-nestjs                   force the nestjs pack
  /ai-review-help                     cheat sheet

  Tokens (space-separated, after the command):
    target:<branch>         base branch to diff against (default: config defaultTarget = develop)
    source:<branch>         branch to review (default: current branch)
    scope:<mode>            branch | staged | working | commit:<a>..<b>
    report-lang:<en|vi>     report language (default from config = en)
    severity:<level>        exit-gate override: critical | high | medium
    pack:<name>             force a pack: java | react | vue | angular | nestjs
  Precedence: token > .ai-code-review/config/ai-review.yaml > built-in default.

CLI COMMANDS
  setup      copy payload + install skills (above)
  doctor     verify payload, config, packs and skills
  list       show shipped/installed/active packs + skills
  add <pack> activate a pack (java | react | vue | angular | nestjs)
  context    regenerate .ai-code-review/out/context.md
             [--target <b>] [--source <b>] [--scope <mode>]
  open-report  open .ai-code-review/out/review-report.md in the default browser
  help       this screen

EXAMPLES
  npx @tabilo/ai-code-review setup
  npx @tabilo/ai-code-review add react
  npx @tabilo/ai-code-review context --target develop --scope working
  npx @tabilo/ai-code-review doctor
`;

function run() {
  console.log(TEXT);
}

module.exports = { run };
