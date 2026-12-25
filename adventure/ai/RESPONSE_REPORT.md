# Condition → response evidence | Backend handoff

**15 tests passed, 0 failed, 0 skipped** on Node v26.13.1 (exit 0). The synchronous `responseGroups(pages)` export is ready for Codex to review and connect. It does not generate stories, shuffle options, grade answers or call a model.

## Minimal input

Run from the project root in an ES module:

```js
import {responseGroups} from './adventure/ai/response-evidence.js'

const pages = ['If the rain flag rises, move the crates indoors. When fog covers the harbour, light the pier lamps.']
const groups = responseGroups(pages)
```

This returns one `responses` group with two page-1 items. Each `target` is a condition and each `label` is its action. Replacing `light the pier lamps` with `ring the harbour bell` changed only the fog rule's label and quote. The rain rule and both conditions stayed identical. The caller should attach IDs before shuffling and grade against these bindings.

## Extraction and rejection

- English `If` / `When` clauses, explicit `If … then …`, selected Traditional Chinese forms, Markdown bullets and simple pipe tables headed `Condition | Action` or Chinese equivalents are supported. Prose quotes retain the sentence; list and table quotes retain the original line, including markers. Page numbers start at 1. Comparison keys never replace source text.
- Runs stop at page, heading, blank line, format or intervening text boundaries. Larger runs rank first up to four items; headings and table headers break ties, then source order. At most four groups are returned. Conditions, actions and quotes are capped at 180, 64 and 400 JS characters respectively.
- The scanner uses the shared snapshot and safety checks. It screens fences, disputed headings, unsafe text, alternatives, vague responses and compound actions. Duplicate or overlapping conditions, including singletons on later pages, are checked before output limits. Repeated actions within a run invalidate it. Recognized corrections mentioning a condition or action can veto earlier evidence. Unscoped exceptions and collective retractions can suppress the entire result.
- Missing or non-text pages, snapshot truncation (80 pages / 200,000 characters), more than 8,192 lines, a line over 4,096 characters or more than 512 candidate sentences/rows cause abstention rather than grading a partial scan.

## Verification and gaps

```sh
node --test tests/ai-response-evidence.test.js
```

Synthetic cases covered harbour flags, library circulation, returns, Traditional Chinese, a paired edit, exact spans, mixed sections, malformed inputs, repeated calls, hidden instructions, duplicates, late corrections and bounds. The final run includes regressions for preserving `超時` and rejecting a wrapped command rather than dropping its last word.

This is a bounded grammar, not semantic validation. An unfamiliar imperative, complex markup, wrapped text or a legitimate negative condition may be rejected. Adjacency and headings indicate relatedness; they cannot prove it. Paraphrased conflicts, unrelated rules placed together, ambiguous verbs and implicitly overlapping conditions can escape lexical checks. Broad vetoes can also reject valid rules. No real notes, model, full project suite, browser, server, game integration or rebuild were used. Codex owns integration and end-to-end verification.

Only these three files were added. SHA-256 identifies the two tested sources:

```text
db3e844a17b7f127a258384eba08a960ef756038a97f7f69cab7d8b0fc916a8e  adventure/ai/response-evidence.js
0d0404e6dbd36351916e13479860cf4728103a80ac353a6ffcdc358085ec9575  tests/ai-response-evidence.test.js
                                                                  adventure/ai/RESPONSE_REPORT.md
```
