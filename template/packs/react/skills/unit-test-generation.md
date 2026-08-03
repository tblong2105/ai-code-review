# Unit Test Generation — Mandatory (Vitest + Testing Library)

Generate/update unit tests for the changed React code. Report language follows
`.ai-code-review/config/ai-review.yaml`; code and technical terms in English.

## Rules
1. **Framework**: Vitest + @testing-library/react + @testing-library/jest-dom.
   Colocate tests as `*.test.tsx` next to the source or under `__tests__/`.
2. **Naming**: `renders_<state>` / `calls_<handler>_when_<event>`
   e.g. `renders_loading_state`, `calls_onSubmit_when_form_submitted`.
3. **Cover these per changed component/hook**:
   - Render: happy path, loading, error, empty states
   - Interactions: click/type/change → correct handler + args
   - New branches introduced by the diff
   - Hooks: `renderHook` + `act` for state changes; race/cleanup behavior
4. **Mocks**: mock API modules and side effects (`vi.mock`), mock fetch; never the
   component under test. Use `findBy*` for async assertions.
5. **Deterministic**: no real timers/network; fake timers where needed.
6. If a test already covers a branch → do NOT duplicate it.

## Coverage
- After writing tests, the changed files must reach the pack.yaml `coverage`
  thresholds (Istanbul C0/C1 >= 80%) or the report must list the exact missed
  lines from `coverage/coverage-summary.json`.

Every generated test must be listed in the report (file path + what it covers).
