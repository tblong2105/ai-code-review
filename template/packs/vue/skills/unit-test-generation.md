# Unit Test Generation — Mandatory (Vitest + @vue/test-utils)

Generate/update unit tests for the changed Vue code. Report language follows
`.ai-code-review/config/ai-review.yaml`; code and technical terms in English.

## Rules
1. **Framework**: Vitest + @vue/test-utils. Colocate as `*.spec.ts` or `*.test.ts`.
2. **Naming**: `renders_<state>` / `calls_<handler>_when_<event>`
   e.g. `renders_loading_state`, `calls_submit_when_clicked`.
3. **Cover these per changed component/composable/store**:
   - Render: happy path, loading, error, empty states
   - Interactions: trigger click/input → correct emit/handler
   - New branches introduced by the diff
   - Composables: `withSetup`/mount harness; cleanup on unmount
   - Stores: actions/getters with mocked deps (pinia testing)
4. **Mocks**: mock API modules and side effects (`vi.mock`); never the component
   under test. Use `flushPromises`/`nextTick` for async assertions.
5. **Deterministic**: no real timers/network; fake timers where needed.
6. If a test already covers a branch → do NOT duplicate it.

## Coverage
- After writing tests, the changed files must reach the pack.yaml `coverage`
  thresholds (Istanbul C0/C1 >= 80%) or the report must list the exact missed
  lines from `coverage/coverage-summary.json`.

Every generated test must be listed in the report (file path + what it covers).
