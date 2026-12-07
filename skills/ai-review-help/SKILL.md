---
name: ai-review-help
description: "Show the @tabilo/ai-code-review cheat sheet: available slash commands, token options with examples, config precedence, and the CLI commands (setup, doctor, list, add, context, open-report). Use when the user asks how to use ai-review, what options /ai-review supports, or types /ai-review-help."
argument-hint: ""
---

# AI Review — Cheat Sheet

## Slash commands
- `/ai-review` — auto-detect the pack from changed files
- `/ai-review-java` — force the java pack
- `/ai-review-react` — force the react pack
- `/ai-review-vue` — force the vue pack
- `/ai-review-angular` — force the angular pack
- `/ai-review-nestjs` — force the nestjs pack
- `/ai-review-help` — this sheet

## Tokens (after the command, space-separated `key:value`)
- `target:<branch>` — base branch to diff against (default: config `defaultTarget` = `develop`)
- `source:<branch>` — branch to review (default: current branch / HEAD)
- `scope:<mode>` — `branch` | `staged` | `working` | `commit:<a>..<b>` (default `branch`)
- `report-lang:<en|vi>` — report language (default from config = `en`)
- `severity:<critical|high|medium>` — exit-gate override
- `pack:<java|react|vue|angular|nestjs>` — force a pack

Precedence: **token > .ai-code-review/config/ai-review.yaml > built-in default**.

## Examples
- `/ai-review` — review current branch vs `develop`
- `/ai-review target:main report-lang:vi`
- `/ai-review scope:staged`
- `/ai-review-java target:main pack:java`

## Before reviewing
Run once at the repo root: `npx @tabilo/ai-code-review setup`
then reload VS Code. `.ai-code-review/` may be gitignored — always read it with
`includeIgnoredFiles: true`.

## CLI
- `setup [--force]` — copy payload + install skills
- `doctor` — check payload, config, packs, skills
- `list` — show packs and their activation state
- `add <pack>` — activate a pack
context [--target <b>] [--scope <m>] — regenerate `.ai-code-review/out/context.md`
- `open-report` — open the last report in the browser
