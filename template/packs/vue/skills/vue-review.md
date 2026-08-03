# Vue Review — Mandatory

Apply when reviewing Vue components (`<script setup>` / Options API). Report
language follows `.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Reactivity** — `ref`/`reactive` used correctly; no mutation of props; no
   deep-watching large objects without need; `computed` for derived values.
2. **Watchers** — `watch`/`watchEffect` deps correct; no infinite loops (watch →
   mutate watched source); `deep` used intentionally; immediate/flush understood.
3. **Lifecycle** — `onMounted`/`onBeforeUnmount` cleanup for listeners/timers;
   async calls in `onMounted` handled (race, errors); no heavy work on every render.
4. **Template** — `v-for` keys unique/stable; `v-if`/`v-for` not on the same node;
   event handlers not creating new functions where it matters; `v-model` modifiers.
5. **Composables** — return values stable (no new object per call breaking
   reactivity), cleanup on unmount, options mergeable.
6. **Props/emits** — typed props with defaults; `defineEmits` used; fallthrough
   attributes intentional.

## Severity
- critical: crashes main flow or leaks data.
- high: wrong behavior for a common user path.
- medium: missing edge state, watcher loop, perf issue in a hot list.
- low: naming, a11y, docs.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
