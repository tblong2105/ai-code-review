# Angular Review — Mandatory

Apply when reviewing Angular code (components, services, DI, RxJS). Report
language follows `.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Components** — `OnPush` change detection where beneficial; template bindings
   not calling methods on every CD cycle; `trackBy` for *ngFor; `ngOnDestroy`
   cleanup for every subscription.
2. **RxJS** — subscriptions: takeUntil/async pipe; no nested subscribes; error
   handling in every observable chain; `finalize` for loading flags; no
   subscription leaks in services.
3. **DI & services** — providers scoped correctly (root vs component); no circular
   deps; services stateless or state documented; constructor injection only.
4. **Lifecycle** — logic in `ngOnInit` vs constructor (constructor = DI only);
   no heavy work in getters used by templates.
5. **Guards/resolvers** — guards return Observable/boolean correctly; resolvers
   handle errors; route data typed.
6. **Performance** — no heavy pipes per CD; `ChangeDetectionStrategy.OnPush`
   misused without immutability → stale UI.

## Severity
- critical: crashes main flow or leaks data.
- high: wrong behavior for a common user path, subscription leak in hot flow.
- medium: missing edge state, perf issue in a hot list.
- low: naming, a11y, docs.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
