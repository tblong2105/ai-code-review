# Extending

## Add a review pack (new language or variant)

1. Create `.ai-code-review/packs/<name>/pack.yaml` (see
   [configuration.md](configuration.md#3-pack-config)) — routing globs, priority,
   test/coverage commands, and the skill list.
2. Add skill files under `.ai-code-review/packs/<name>/skills/*.md`. Each skill:
   - Starts with `# <Name> Review — Mandatory`
   - Has a checklist grouped by concern
   - Ends with the finding contract: *severity, file:line from context.md,
     finding, suggestion, solution, tests*
3. (Optional) add a forcing slash command:
   - Create `skills/ai-review-<name>/SKILL.md` — copy an existing one and change
     `name` (must equal the folder name), `description`, and the forced pack line.
   - Add `ai-review-<name>` to `SKILL_NAMES` in `src/core/paths.js`.
4. Re-run `npx @tabilo/ai-code-review setup --force` (repairs payload + skills),
   then reload VS Code.

## Customize the workflow

The whole workflow lives in the repo payload, so you can tune it per repo
without touching the package:

- `.ai-code-review/core/workflow.md` — the 6 mandatory steps and guardrails
- `.ai-code-review/core/synthesizer.md` — merging, sorting, exit gate
- `.ai-code-review/core/impact-analysis.md` — GitNexus / CodeGraph / grep strategy
- `.ai-code-review/core/report-template.md` — report structure
- `.ai-code-review/config/ai-review.yaml` — language, default target, active packs

> `setup --force` restores template files. To keep customizations across
> `--force`, either edit the payload after setup or keep the package's `template/`
> as your source of truth and re-copy manually.

## Customize the skills

The installed skills live in `~/.copilot/skills/<name>/SKILL.md`. They are
updated automatically when the package version changes the template. If you
prefer manual control, edit them directly — `setup` overwrites only when the
content differs from the package template.

## Add a test/coverage tool

Edit the pack's `pack.yaml`:

- `test.command` — command to run tests
- `coverage.command` / `coverage.reportPath` / `coverage.c0` / `coverage.c1` —
  coverage gate

The workflow (Step 4/5) reads these values; no code changes needed.

## Contribute

- `npm test` — runs `node --test` (CLI tests, context tests, skill frontmatter lint)
- Package layout: `bin/cli.js` dispatcher, `src/commands/*` commands,
  `src/core/*` shared modules, `skills/` skill templates, `template/` repo payload
