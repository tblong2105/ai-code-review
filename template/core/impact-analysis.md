# Impact Analysis — Mandatory

Every review MUST include an impact assessment. Use the best tool available,
in this order:

## 1. GitNexus MCP (preferred, if installed)

Requires a `.gitnexus` index in the repo (create with `npx gitnexus index`).

- Detect changes: `mcp_gitnexus_detect_changes` (files/symbols touched by the diff).
- For each changed symbol: `mcp_gitnexus_impact` with `depth: 1` first.
- For symbols on hot paths (services, controllers, public APIs, store
  actions/selectors): repeat with `depth: 2`, then `depth: 3`.
- Note the actual caller paths returned by the tool; do not guess.

## 2. CodeGraph (if `.codegraph/` exists)

- Run `codegraph explore "<changed symbol>"` (or the MCP `codegraph_explore` tool)
  for each changed symbol that is referenced elsewhere.

## 3. Manual grep fallback (always available)

- For each changed symbol S, search the whole repo (skip build folders):
  - Windows: `Get-ChildItem -Recurse -Include *.java,*.ts,*.tsx,*.js,*.jsx,*.vue | Select-String -Pattern "S"`
  - Unix: `grep -rn "S" --include="*.java" --include="*.ts" --include="*.tsx" --include="*.js" --include="*.jsx" --include="*.vue" .`
- Read the callers, not just the names.

## 4. Report

Fill the **Impact Assessment** section of the report template:
- Index used: GitNexus / CodeGraph / manual grep
- Changed symbols (from the diff)
- Affected processes / flows (depth 1/2/3)
- Risk level: LOW / MEDIUM / HIGH / CRITICAL
- Callers to check (concrete files)

If no index is available, still do the grep pass and say so in Limitations.
