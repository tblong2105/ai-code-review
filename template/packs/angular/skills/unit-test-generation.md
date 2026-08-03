# Unit Test Generation — Mandatory (Jest + Angular Testing Library)

Generate/update unit tests for the changed Angular code. Report language follows
`.ai-code-review/config/ai-review.yaml`; code and technical terms in English.

## Rules
1. **Framework**: Jest + @testing-library/angular (or TestBed) + jasmine-marbles
   for RxJS. Tests live next to the source (`*.spec.ts`).
2. **Naming**: `should_<behavior>_when_<condition>`
   e.g. `should_show_loading_when_request_pending`.
3. **Cover these per changed unit**:
   - Components: render states (loading/error/empty/data), user interactions,
     output events, `OnPush` updates via `detectChanges`
   - Services: mocked HttpClient (`provideHttpClientTesting`), error paths
   - Guards/resolvers: true/false/redirect cases
   - Effects/reducers: actions in → state out (reducers pure); effects with
     marbles/schedulers, error paths
   - New branches introduced by the diff
4. **Mocks**: mock collaborators via `provideMockStore`/spies; never the unit
   under test. `fixture.whenStable()`/`tick()` for async.
5. **Deterministic**: fake timers/schedulers; no real network.
6. If a test already covers a branch → do NOT duplicate it.

## Coverage
- After writing tests, the changed files must reach the pack.yaml `coverage`
  thresholds (Istanbul C0/C1 >= 80%) or the report must list the exact missed
  lines from `coverage/coverage-summary.json`.

Every generated test must be listed in the report (file path + what it covers).
