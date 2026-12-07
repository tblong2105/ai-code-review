# @tabilo/ai-code-review

Reusable, multi-language **AI code-review workflow** for VS Code Copilot, powered
by **Agent Skills** (the same mechanism GitNexus uses — no more `.prompt.md` files).

Run `/ai-review` in Copilot Chat and the agent:

1. Collects the git diff vs a base branch (cross-platform, no PowerShell needed)
2. Routes changed files to a language pack (`java`, `react`, `vue`, `angular`, `nestjs`)
3. Reviews with pack-specific skills (correctness, logic, business, config, security)
4. Runs mandatory **impact analysis** (GitNexus / CodeGraph / manual grep)
5. Runs **unit tests** and the pack's **coverage gate** (JaCoCo / Istanbul, C0/C1 ≥ 80%)
6. Writes a structured report to `.ai-code-review/out/review-report.md` and opens it

## How it works

```
┌─ Agent Skills (installed once per machine) ──────────────┐
│  ~/.copilot/skills/ai-review/SKILL.md                    │  ← /ai-review slash command
│  ~/.copilot/skills/ai-review-java/SKILL.md               │  ← force java pack
│  ~/.copilot/skills/ai-review-react|vue|angular/SKILL.md  │  ← force frontend pack
│  ~/.copilot/skills/ai-review-nestjs/SKILL.md             │  ← force nestjs pack
│  ~/.copilot/skills/ai-review-help/SKILL.md               │  ← cheat sheet
└──────────────────────────────────────────────────────────┘
            │ reads / orchestrates
┌─ Repo payload (copied per repo by `setup`) ──────────────┐
│  .ai-code-review/                                         │
│    config/ai-review.yaml    reportLanguage, defaultTarget, activePacks
│    core/workflow.md         the mandatory 6-step workflow
│    core/synthesizer.md      merging + exit gate
│    core/impact-analysis.md  GitNexus / CodeGraph / grep
│    core/report-template.md  report structure
│    core/pr-comment.md       PR comment structure
│    packs/<lang>/            pack.yaml + review skills
│    out/                     generated context.md + review-report.md
└──────────────────────────────────────────────────────────┘
```

## Install (one-time, per repo)

```bash
npx @tabilo/ai-code-review setup
```

- Copies the `.ai-code-review/` payload into the repo
- Adds `.ai-code-review/` to the repo's `.gitignore` (idempotent)
- Auto-detects `java` / `react` / `vue` / `angular` / `nestjs` and activates the matching packs
- Installs the 6 `/ai-review*` Agent Skills into `~/.copilot/skills/`
- **Reload VS Code**, then type `/ai-review` in Copilot Chat

> The payload (`.ai-code-review/`) is often gitignored — the skills always read it
> with `includeIgnoredFiles: true`.

## Usage

```text
/ai-review                        auto-detect pack
/ai-review target:main            review current branch vs main
/ai-review scope:staged           review staged changes
/ai-review report-lang:vi         Vietnamese report
/ai-review-java target:develop    force the java pack
/ai-review-help                   cheat sheet
```

Precedence: **slash token > `.ai-code-review/config/ai-review.yaml` > built-in default**.

## CLI

```text
setup [--force]        copy payload + install skills
doctor                 check payload, config, packs, skills
list                   show packs and their activation state
add <pack>             activate a pack (java | react | vue | angular | nestjs)
context [--target <b>] [--scope <m>]   regenerate out/context.md
open-report            open the last report in the browser
help
```

## Docs

- [Commands](docs/commands.md)
- [Configuration](docs/configuration.md) — `ai-review.yaml`, `pack.yaml`, tokens
- [Extending](docs/extending.md) — add a pack, customize skills
- [README (package root)](README.md)

## Requirements

- Node.js ≥ 16
- VS Code with GitHub Copilot Chat (Agent Skills support)
- `git` on PATH

## License

MIT
