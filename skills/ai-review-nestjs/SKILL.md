---
name: ai-review-nestjs
description: "Run the @tabilo/ai-code-review workflow forced on the NESTJS pack: collect the git diff vs a base branch, route changed files (controllers, modules, providers, DTOs/pipes, guards, entities/migrations, config, security), run impact analysis, unit tests (Jest + @nestjs/testing) and the Istanbul coverage gate, then write a structured report. Use when the user asks to review NestJS/Node.js backend code, review a NestJS change, 'review NestJS', or types /ai-review-nestjs."
argument-hint: "[target:<branch>] [scope:<branch|staged|working|commit:a..b>] [report-lang:<en|vi>] [severity:<level>]"
---

# AI Code Review — NestJS

Same workflow as `/ai-review`, with the pack FORCED to `nestjs`.

## 1. Parse command tokens

The trailing text after `/ai-review-nestjs` is a list of space-separated `key:value` tokens
(split each token on the FIRST `:`). Supported keys:

- `target:<branch>` — base branch to diff against (default: `develop` or the config `defaultTarget`)
- `source:<branch>` — branch to review (default: current branch / HEAD)
- `scope:<mode>` — `branch` (default) | `staged` | `working` | `commit:<a>..<b>`
- `report-lang:<code>` — `en` | `vi` (default from config, fallback `en`)
- `severity:<level>` — exit-gate override: `critical` | `high` | `medium`

Warn (do not fail) on unknown tokens. Precedence: **token > repo config > built-in default**.

## 2. Verify the repo payload

`.ai-code-review/` must exist in the repo root. If missing, STOP and tell the user:

> Run `npx @tabilo/ai-code-review setup` at the repo root, reload VS Code, then run this again.

> **IMPORTANT — `.ai-code-review/` may be gitignored.** Always read anything inside
> `.ai-code-review/` with `includeIgnoredFiles: true` (or read the absolute path).
> Never report "file not found" until you have retried with `includeIgnoredFiles: true`.

## 3. Read config and apply overrides

1. Read `.ai-code-review/config/ai-review.yaml` (includeIgnoredFiles: true) to resolve
   `reportLanguage`, `defaultTarget`, `activePacks`.
2. Apply the token overrides from step 1.

## 4. Run the workflow with the nestjs pack

Read `.ai-code-review/core/workflow.md` (includeIgnoredFiles: true) and follow it exactly.
The active pack is `nestjs` — read its config at
`.ai-code-review/packs/nestjs/pack.yaml` and its skills under `.ai-code-review/packs/nestjs/skills/`.
If `.ai-code-review/packs/nestjs/` is missing, tell the user to run
`npx @tabilo/ai-code-review add nestjs` (or `setup --force`) first.

## 5. Output

- Write the report ONLY inside `.ai-code-review/out/` (e.g. `.ai-code-review/out/review-report.md`).
  Everything else in `.ai-code-review/` is READ-ONLY.
- After writing, open the report in the default browser, or run
  `npx @tabilo/ai-code-review open-report --dir <repoRoot>`:
  - Windows: `start "" "<abs path>"` | macOS: `open "<abs path>"` | Linux: `xdg-open "<abs path>"`
