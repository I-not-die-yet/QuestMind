# QuestMind Biology and ICT backend — 2026-12-25

**Standalone checks passed. No integration performed.** Five new files only. Tested source snapshot (SHA-256 prefixes, paths relative to QuestMind):

- `adventure/ai/field.js` — browser entry and selection, `f9d9ac950a7b`
- `adventure/ai/field-chain.js` — feeding evidence, `51663a8a51e5`
- `adventure/ai/field-memory.js` — power-loss evidence, `731065816f05`
- `tests/ai-field.test.js` — synthetic fixtures, `920b9bc5ed3c`
- `adventure/ai/FIELD_REPORT.md` — this report

## Interface

`async generateFieldCases(pages, {ask, rank, onStage} = {})` accepts extracted page strings in document order and resolves to `{missions, warnings}`. No callback is required. It returns at most one `forest/chain` with `chain` and one `academy/memory` with `volatile` and `persistent`, in that order. Each includes `id`, `mode`, one-based `page`, literal contiguous `quote` (≤600 JS characters), `engine` and `retrieval`. Labels are literal spans of 1–32 characters. Treat all excerpts as untrusted text. No maths, practice values or generated answers.

`onStage(key)` receives `retrieve`, then `plan` and `verify` when candidates exist. Explicit food-chain arrows take priority over prose; two explicit power-loss facts take priority over volatility terms. Source order breaks ties offline. The optional callbacks run at most once each for competing candidates:

- `rank(queries, passages)` returns two rows of finite scores in [-1,1], one column per passage. English only, up to 16 passages per subject, ≤320 characters each. Wait limit: 2,950 ms. Only a changed winner selected by rank gets `hybrid`.
- `ask(prompt)` returns a JSON string mapping locations to supplied integer IDs, e.g. `{"forest":2,"academy":4}`. Use a non-plan task. Up to four candidates per subject, ≤5,400 prompt characters. Wait limit: 14,500 ms. Only accepted pointers get `model`. A model choice supersedes ranking and is labelled `lexical` for retrieval. Invalid or late selections retain the prior choice. Timeouts stop waiting, not the underlying callback.

## Verification

- `node --test tests/ai-field*.test.js` — **12 passed, 0 failed**. Two mixed imports covered all four golden examples: Grass → Grasshopper → Frog → Hawk, Grass -> Rabbit -> Fox, RAM/SSD power loss and RAM/HDD volatility. Additional tables checked 15 feeding and 16 memory excerpts in English and Traditional Chinese, plus 35 feeding and 36 memory rejections. Checks included wraps, passive voice, reversed links, cycles, repeated terms, negation, contradictions, exact page slices, process and maths distractors, injection, malformed inputs and callback fallbacks.
- On the same four-page fixture, lexical selection chose pages 1 and 3; injected increasing scores chose 2 and 4. Flat scores preserved lexical results. These are routing checks, not a measured accuracy gain. `rank` and `ask` were stubs; timeout tests used virtual timers.
- `QM_NATIVE_RANK=0 node --test tests/ai-cases.test.js tests/ai-retrieval.test.js` — **14 passed, 0 failed**. No native model, server, external service, real notes, browser, game build or deployment was used.

## Limits and handoff

The module examines up to 80 pages within a 200,000-character budget. It does not join blank-line paragraphs or pages, or reconcile contradictions across them. Unsafe pages and ambiguous paragraphs may suppress valid examples. Biology uses a closed vocabulary and directed feeding pairs; unlabelled arrows, unfamiliar species, branches and longer chains are unsupported. ICT requires adjacent claims in the same evidence form. Mixed volatility/power wording, unusual synonyms and complex references may be omitted. The rules cannot catch every paraphrase or contradiction.

The game owner can review the snapshot and separately check UI validation, evidence rendering and actual callback compatibility before integrating. No existing project files were changed.
