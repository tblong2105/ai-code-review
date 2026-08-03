# Logic Review — Mandatory

Review the control flow of the changed code. Report language follows
`.ai-code-review/config/ai-review.yaml`; technical terms in English.

## Check list
1. **Branching** — every if/else/switch/ternary: is the condition correct? Are all
   branches covered? Is there a missing `else` that silently skips?
2. **Edge cases** — null, empty, zero, negative, boundary values (off-by-one),
   duplicates, max/large input, special values (0, -1, Long.MAX_VALUE, "", "0").
3. **State transitions** — status/state machines: valid transitions only; no
   illegal jumps; idempotent retries.
4. **Loops** — termination, off-by-one, mutation during iteration, early break/return
   correctness, accidental infinite loop.
5. **Comparison** — `==` on objects instead of `.equals()`; floating point
   comparisons; time/date comparisons across zones.
6. **Return paths** — every path returns the expected value/type; no NPE on any path.

## Output
- medium: missing edge-case handling that can throw or misbehave.
- high: a branch that makes the main flow wrong for a common input.
- critical: logic that corrupts data or money or bypasses a business rule.

Every finding MUST include: severity, file:line from context.md, finding,
suggestion, solution, tests.
