# State Review — Mandatory

Review state management in the changed code (hooks, context, Redux/Zustand).
Report language follows `.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Immutability** — state updated immutably (no direct mutation of objects in
   state, no `state.push`); reducers pure (no side effects, no Date/random inside).
2. **Stale closures** — async callbacks capturing old state; use functional
   updates / refs where needed.
3. **Subscription leaks** — event listeners, sockets, `subscribe` in effects without
   cleanup; context providers re-rendering too much.
4. **Selectors** — reselect/memoized selectors; no new array/object per render that
   breaks memoization downstream.
5. **Race conditions** — out-of-order async updates; stale request overwriting
   newer data.
6. **Server state** — caching, invalidation, dedup of fetches (react-query style);
   no refetch loops.

## Severity
- critical: data corruption or security (stale auth state).
- high: wrong UI state for common flow (loading/error/data mismatch).
- medium: extra re-renders/perf, selector misuse.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
