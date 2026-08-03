# Unit Test Generation — Mandatory (JUnit 5 + Mockito)

Generate/update unit tests for the changed Java code. Report language follows
`.ai-code-review/config/ai-review.yaml`; code and technical terms in English.

## Rules
1. **Framework**: JUnit 5 + Mockito (assertj ok). Place tests in
   `src/test/java` mirroring the package.
2. **Naming**: `methodName_condition_expectedResult`
   e.g. `calculateTotal_withDiscount_appliesDiscount`, `getUser_byId_notFound_returnsEmpty`.
3. **Cover these per changed method**:
   - Happy path
   - Edge cases: null, empty, zero, boundary, duplicates, special values
   - Exception paths: thrown when expected, wrapped correctly
   - New branches introduced by the diff
4. **Mocks**: mock collaborators (repository, client, template), never the class
   under test. Verify interactions that matter (`verify(...)`).
5. **No testing implementation details**: test behavior/contract, not private
   methods or implementation order.
6. **Deterministic**: no sleeps, no real network/DB; fixed clock/ids via injection.
7. If a test already covers a branch → do NOT duplicate it.

## Coverage
- After writing tests, the changed classes must reach the pack.yaml `coverage`
  thresholds (JaCoCo C0/C1 >= 80%) — or explicitly list what is missing in the
  report's Coverage section with exact missed lines.

Every generated test must be listed in the report (file path + what it covers).
