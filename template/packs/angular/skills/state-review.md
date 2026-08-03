# State Review — Mandatory

Review state management in the changed code (NgRx store/effects or services as
state holders). Report language follows `.ai-code-review/config/ai-review.yaml`;
technical terms in English.

## Check list
1. **Store discipline** — state mutated only through reducers; reducers pure (no
   side effects, no Date/random inside); actions typed and dispatched from
   effects/components correctly.
2. **Effects** — every effect handles errors (`catchError` → failure action);
   no unhandled rethrow; effect not dispatching actions that re-trigger itself
   (loop); `concatLatestFrom` used for dependent state.
3. **Selectors** — memoized (`createSelector`); no new array/object per emission
   that breaks memoization; selector used with `takeUntilDestroyed`/async pipe.
4. **Immutability** — no in-place mutation of arrays/objects in state.
5. **Race conditions** — out-of-order async; stale request overwriting newer
   data; switchMap vs mergeMap chosen deliberately.
6. **Server state** — caching/invalidation of fetches; no refetch loops.

## Severity
- critical: data corruption or security (stale auth state).
- high: wrong UI state for common flow.
- medium: selector/effect misuse, perf.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
