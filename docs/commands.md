# Commands

`ai-code-review` is the CLI of `@tabilo/ai-code-review`. Run it via
`npx @tabilo/ai-code-review <command> [options]`.

## setup

Copy the `.ai-code-review/` payload into the repo and install the Agent Skills.

```bash
npx @tabilo/ai-code-review setup [--dir <repo>] [--force|-f]
```

- `--dir <repo>` — target repo (default: current directory)
- `--force` — restore template files (never deletes your files in `.ai-code-review/out/`)

What it does:

1. Copies the template payload → `<repo>/.ai-code-review/`
   (`core/`, `packs/`, `config/`, `out/.gitkeep`). Skipped if the payload already
   exists (unless `--force`).
2. Creates `.ai-code-review/out/` (reports live here).
3. Scans the repo and activates matching packs (`java`, `react`, `vue`, `angular`, `nestjs`).
4. Writes `.ai-code-review/config/ai-review.yaml` if missing (or with `--force`).
5. Installs the 7 skills into `~/.copilot/skills/` (idempotent — identical files
   are skipped, changed files are updated).

After setup: **reload VS Code**, then type `/ai-review` in Copilot Chat.

## doctor

Verify that everything is in place.

```bash
npx @tabilo/ai-code-review doctor [--dir <repo>]
```

Checks the payload (`core/workflow.md`), `config/ai-review.yaml`, `out/`, the 6
installed skills, and the installed packs. Exits 0 even when things are missing
(use the output); a summary line tells you what to run.

## list

```bash
npx @tabilo/ai-code-review list [--dir <repo>]
```

Shows shipped packs, packs installed in the payload, active packs, and the
install state of each skill.

## add

Activate a pack.

```bash
npx @tabilo/ai-code-review add <pack> [--dir <repo>]
# e.g. npx @tabilo/ai-code-review add react
```

Copies the pack from the package template if it is not already in
`.ai-code-review/packs/`, then adds it to `activePacks` in the config.

## context

Regenerate `.ai-code-review/out/context.md` — the single diff source the agent
reviews. Cross-platform (Node.js, no PowerShell).

```bash
npx @tabilo/ai-code-review context [--dir <repo>] [--target <b>] [--source <b>] [--scope <m>]
```

- `--target <b>` — base branch (default: config `defaultTarget` → `develop`).
  Resolves `origin/<b>` first, then local `<b>`.
- `--source <b>` — branch to review (default: current branch)
- `--scope <m>` — `branch` (default) | `staged` | `working` | `commit:<a>..<b>`

Output sections: Git Information (branch, base, merge-base, changed files,
added/removed lines, CodeGraph/GitNexus index presence), Changed Files,
Diff Stat, Full Diff (truncated at 4000 lines with a marker).

## open-report

```bash
npx @tabilo/ai-code-review open-report [--dir <repo>] [--file <path>]
```

Opens `.ai-code-review/out/review-report.md` (or `--file`) in the default browser.
Uses `start` (Windows), `open` (macOS), `xdg-open` (Linux).

## help

```bash
npx @tabilo/ai-code-review help
```

Prints this summary plus the slash-command tokens.
