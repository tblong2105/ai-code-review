# React Review — Mandatory

Apply when reviewing React/TSX components. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Props & types** — props typed (TS), defaults handled, no prop-drilling abuse;
   keys on lists are stable and unique.
2. **Effects** — `useEffect` deps correct (no stale closures, no missing deps);
   cleanup functions for subscriptions/timeouts/abort controllers; no fetch loops.
3. **Async** — race conditions (outdated response overwriting newer), unmounted
   state updates, error handling in async flows (try/catch, error states).
4. **Rendering** — conditional rendering correct; no expensive computation in
   render without memo; `useMemo`/`useCallback` used where they matter (not everywhere).
5. **State locality** — local state where possible; no duplicated state that can
   drift; derived state computed, not stored.
6. **Error boundaries** — async/throw paths don't crash the tree without a boundary.
7. **Accessibility & UX** — buttons vs divs, labels, keyboard nav, loading/empty
   states, disabled states.

## Severity
- critical: crashes main flow or leaks data.
- high: wrong behavior for a common user path.
- medium: missing edge state (loading/error/empty), perf issue in a hot list.
- low: naming, a11y niceties, docs.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
