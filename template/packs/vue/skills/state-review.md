# State Review — Mandatory

Review state management in the changed code (Pinia/Vuex stores, composables,
router guards). Report language follows `.ai-code-review/config/ai-review.yaml`;
technical terms in English.

## Check list
1. **Store discipline** — state mutated only through actions/mutations (no direct
   mutation from components); actions async-safe; getters for derived data.
2. **Immutability** — no in-place mutation of arrays/objects in state; reset
   patterns correct.
3. **Subscription leaks** — `storeToRefs`/`mapState` misuse; watchers on store
   state without cleanup; `useStore` outside setup.
4. **Race conditions** — out-of-order async actions; stale request overwriting
   newer data; no abort/cancellation.
5. **Router guards** — auth/role guards on every protected route; redirect logic
   correct; guard re-runs (no stale cached decision).
6. **Server state** — caching/invalidation of fetches; no refetch loops.

## Severity
- critical: data corruption or security (stale auth state).
- high: wrong UI state for common flow.
- medium: extra reactivity/perf issues, guard gap for a public route.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
