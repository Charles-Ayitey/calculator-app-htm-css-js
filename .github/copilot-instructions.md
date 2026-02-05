# Copilot Instructions

## Project Snapshot
- Single-page calculator served statically; open [index.html](../index.html) in a browser or run any static server (e.g., VS Code Live Server). No bundlers, builds, or package managers.
- Core keypad logic lives in [script.js](../script.js); memory + history persistence/rendering is isolated in [memory-history.js](../memory-history.js). Keep assets framework-free and avoid introducing tooling unless explicitly asked.

## DOM Structure
- Buttons live inside the `#input` section ([index.html](../index.html#L17-L48)). Event delegation relies on `data-action` / `data-value`; add new controls by following this pattern so the existing click handler picks them up.
- Output uses `#memory-indicator`, `#expression`, and `#result`. Always go through `updateDisplay()` after mutating calculator state so these stay synchronized.
- History UI sits in `#history-panel` with entries rendered into `#history-list` by `memory-history.js`. Use semantic list markup if you extend it.

## Calculator Logic Patterns
- All button clicks funnel through `buttonClick()` with a switch on `action`. When introducing a new behavior, add a `case` and implement the helper near similar utilities for readability.
- `expression` holds the typed formula, `result` stores the evaluated number. Evaluation always resets `expression` but leaves `result` available so operations can chain via `startFromResult()`.
- Expression evaluation uses `eval()` inside `evaluateExpression()` with error trapping. Inputs are limited to button presses, so the string stays safe; avoid accepting free-form text without adding validation.
- Decimal handling is custom (`decimal()` + `getCurrentOperand()`), preventing duplicate dots within the active operand. Reuse these helpers instead of manipulating strings ad hoc.
- Percentage, negate, and operator-guard logic assumes `expression` contains no trailing operators. Use `isLastCharOperator()` before appending new operators to avoid syntax errors.
- Memory buttons call helpers that delegate to `window.calculatorStore` (defined in [memory-history.js](../memory-history.js)) so logic stays centralized. Prefer extending the store over bolting state into `script.js`.
- History entries always go through `store.addHistoryEntry(expression, result)`. The store handles pruning any entry older than seven days and re-rendering `#history-list`.

## Styling Notes
- Layout is a stacked flex column (`#output`, `#input`, `#history-panel`). Buttons share the `.btn` base plus color modifiers (`.light`, `.dark`, `.blue`). Keep new styles in [style.css](../style.css) aligned with this scheme to preserve spacing (`flex-basis: calc(25% - 10px)`).
- History elements use `.history-*` classes; reuse those tokens when adding rows or controls so spacing stays consistent.
- Colors rely on hover states for feedback; add focus styles alongside hover for accessibility when adding themes.

## Working Practices
- Manual testing is the norm: refresh the browser, click through scenarios (negatives, decimals, chained ops, divide-by-zero, memory recall, history pruning). Document any new edge cases in README if behavior changes.
- Keep README minimal but up to date (now includes a feature summary). If you add workflows or features, summarize them there so future agents have context.
- When touching JS, run a quick pass with browser devtools console (no lint config is present). Prefer vanilla syntax compatible with evergreen browsers.

## Quick Start Checklist
1. Modify markup/styles directly; no build step.
2. Wire new buttons via `data-action` and extend the switch in `buttonClick()`.
3. Use `updateDisplay()` after any state mutation.
4. Call into `window.calculatorStore` for anything memory/history related instead of duplicating persistence logic.
5. Re-test core flows: clear, backspace, chained ops, decimals, negate, percent, divide-by-zero, memory operations, and history retention (entries older than 7 days disappear).
