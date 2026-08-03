# @tabilo/ai-code-review

Reusable, multi-language **AI code-review workflow** for VS Code Copilot, powered
by Agent Skills. Run `/ai-review` in Copilot Chat to get a structured review
(git diff context → pack routing → pack skills → impact analysis → tests →
coverage gate → report) with zero configuration beyond `npx @tabilo/ai-code-review setup`.

- **6 Agent Skills** (`/ai-review`, `/ai-review-java|-react|-vue|-angular`,
  `/ai-review-help`) installed to `~/.copilot/skills/`
- **4 language packs**: `java` (JaCoCo), `react`/`vue`/`angular` (Istanbul)
- **Per-repo payload** `ai-code-review/` — workflow + packs + config, customizable
- **Cross-platform git context** — no PowerShell dependency
- Report language: `en` default, `vi` supported via config/token

## Quick start

```bash
npx @tabilo/ai-code-review setup   # copy payload + install skills
# reload VS Code, then in Copilot Chat:
/ai-review
```

## Docs

- [Package docs](docs/README.md)
- [Commands](docs/commands.md)
- [Configuration](docs/configuration.md)
- [Extending](docs/extending.md)

## License

MIT
