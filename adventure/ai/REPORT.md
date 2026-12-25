# QuestMind AI backend | Contract v1 handoff, 2026-12-25

**Status: standalone module tested; stop before integration.** The offline paths passed. Native embedding quality and real Apple plan acceptance remain unverified. The UI/integration owner should review the exact files below before enabling either callback.

## Scope and snapshot

New files only. Paths are relative to QuestMind. SHA-256 prefixes identify the files observed immediately after the final test.

| File | Purpose | Prefix |
| --- | --- | --- |
| `adventure/ai/index.js` | Browser entry, orchestration, selection, practice | `d1bcd9e4d719` |
| `adventure/ai/evidence.js` | Bilingual extraction, reverse math, verification | `07218f711c46` |
| `adventure/ai/rank.mjs` | Optional Node adapter | `22acad78054f` |
| `adventure/ai/rank.swift` | English NaturalLanguage cosine scores | `99b553204db7` |
| `tests/ai-cases.test.js` | Contract, rejection, bounds, fallback | `73f39d6fdafa` |
| `tests/ai-retrieval.test.js` | Paired retrieval experiment | `4e7517f92ef2` |
| `adventure/ai/REPORT.md` | This report | — |

I did not edit existing files, run the shared build, start a service, install or download anything, call remote APIs, read private notes or change Git. The shared workspace was not static: `QuestMind-Adventure.html` changed from prefix `f6e0dd7a5561` to `6c5a1ec1d7e9` during this task, outside my writes. I did not restore or test that build. Review the current snapshot before integration; do not assume the demo contains this module. The original and greybox HTML hashes were stable.

## Interface and trust boundary

```js
import {generateCases} from './ai/index.js' // from adventure/
const {missions, warnings} = await generateCases(pages, {ask, rank, onStage})
```

- `pages` is an array of extracted strings in document order, not bytes. All callbacks are optional. The browser entry does not import Node, UI or a network client. `onStage` receives `retrieve`, then `plan` and `verify` if candidates exist. With no candidates, only retrieval starts. Missing callbacks work offline. A supplied stage observer should not throw.
- Up to one case per location, in cafe, market, bank order. Outputs retain `id, base, rise, cut, intro, page, quote, engine` and add `mode, misconception, retrieval, practiceNumbers, verifiedAnswer, title, hook`. Titles and hooks are fixed English strings. Quotes are literal, one-based source slices, including internal whitespace. Render as text, not HTML. Up to three distinct complete forward practice examples carry their own figures, quote, page and local engine. The market slot is shared; an omitted direction is flagged. Reverse is never forward practice.
- `receipts/wrong_base`, `sale/saving_vs_total`, `ledger/simple_interest` return the final dollars rounded to cents. Local arithmetic is checked against `src/maths.js`. `reverse/reverse_base` additionally returns `paid`; `base` and `verifiedAnswer` are the original tag, `rise` is zero. Integer scaled arithmetic checks the adjacent cent tags under half-up receipt rounding. For example, $60 after 25% off gives $80; $60 after 50% off is ambiguous because $119.99 and $120.00 both round to $60.00. Zero/full discounts, missing inverse figures and unsupported periods are rejected. A clear forward concept with missing numbers or an assumed two-year term is flagged as practice.
- `ask(prompt) -> Promise<string>`: at most one request, up to 5,800 JS characters and 8,000 serialized request characters. Evidence rows are `[oneBasedID,mode,quote]`, not page numbers. Expected response: a JSON array such as `[{"evidence":1,"mode":"sale","misconception":"saving_vs_total","story":"sale"}]`. The story key selects only the authored pair for that mode. No free-form model text, figures, keys or actions become authoritative. The engine is `model` only for a valid selected plan. Missing, malformed, conflicting or late responses use local choices. Timeout: 14.5 s, response cap: 2,000 characters. Callback deadlines bound the wait, not cancellation of external work.
- `rank(queries, passages) -> Promise<number[][]>`: optional, one request, four queries, up to eight passages per mode, max 320 JS characters each. Finite scores in [-1,1] only. Chinese is excluded from semantic ranking. Stronger evidence wins first. Among equal-completeness English peers in one mode the fused score is cosine plus `0.09 * lexicalHit - 0.012 * lexicalPosition` (zero-based). Only a changed ranking position can get `hybrid`. Invalid, absent or late scores retain lexical order (3 s wait). No persistent index.
- Node only: `import {rank} from './adventure/ai/rank.mjs'`. One child per module at a time, 2.7 s deadline, 8 KiB stdout limit. Text goes over stdin, not shell, argv, files or logs. No asset download request. Unavailable, busy or malformed batches reject; the browser orchestration handles rejection.

## Tests and observed results

From QuestMind with Node v26.13.1: `node --test tests/ai-*.test.js` — **14 passed, 0 failed**, 3.64 s including the intentional 3 s timeout. Synthetic inputs only. Covered literal evidence and wrapping, English and Traditional Chinese, examples and practice, model pointers and hostile text, invalid rates/terms, inverse ambiguity, malformed and slow rankers, no callbacks and native input limits. Verified $160 +25% then −10% → $180; $80 −25% → $60; $400 at 5% compounded annually for two years → $441; $60 after 25% off → $80 original.

Paired fixture: `node --test tests/ai-retrieval.test.js`. Eight separate synthetic imports, expected pages `[2,1,2,1,3,2,3,2]`. First four prefer an explicit question over another valid worked fragment. Last four check completeness, rejection, wrapping or Chinese. Results from the final suite:

| Method | Pages chosen | Preferred page | Elapsed, eight imports |
| --- | --- | --- | --- |
| Lexical only | 1,1,1,1,3,2,3,2 | 6/8 | 140.86 ms |
| Injected synthetic scores | 2,1,2,1,3,2,3,2 | 8/8 | 7.57 ms |
| Real English embeddings | No matrix obtained | Unknown | Failed probe ~1,069 ms |

Lexical misses 1 and 3 selected valid same-mode excerpts on the earlier page. Only those two selections changed. The stub uses a deterministic keyword preference, not a model; it tests routing, not generalization. The lexical pass ran first, runtimes varied materially across runs, and the stub has no inference cost. There is **no evidence of an embedding speed or quality advantage** here.

Native probe: `rank(['Discount on a basket.'], ['Discount on a basket.', 'Annual compound growth.'])` rejected cleanly. Direct `/usr/bin/swift adventure/ai/rank.swift` with synthetic stdin exposed denied Swift/Clang module-cache writes and a compiler/SDK diagnostic. No elevated retry. Compilation, real cosine output, concurrency and native latency need verification in an allowed Mac environment. Run `QM_NATIVE_RANK=1 node --test tests/ai-retrieval.test.js` there; it fails explicitly rather than counting native fallback as success.

Separate direct local `/usr/bin/fm respond --model system --greedy --no-stream` smoke test with a three-case synthetic prompt on stdin exited 1 (~293 ms including the import). No valid plan was obtained; all three results were local and numerically correct. Real model acceptance is unconfirmed. Positive model plans in the suite are mocks. No HTTP or browser integration was exercised.

## Limits and next owner

- The parser is conservative, not a general reasoning engine. It builds on the existing bilingual parser, uses adjacent fragments within one page, and may skip unusual phrasing, multi-price worked solutions, unsupported currencies, conflicting figures, long passages or pages containing suspicious instructions. It cannot establish consistency across arbitrary pages. Full-page quarantine can suppress otherwise usable examples. Bounds: 80 pages, 200,000 source characters, 1,500 excerpts, 480 characters per excerpt. Warnings are for review, not proof of exhaustive extraction.
- Codex/integrator: review changes against the snapshot, run native probes in an appropriate environment, then connect the existing parsed-page and local model callbacks if approved. Keep the Node ranker out of the browser bundle. Any same-origin HTTP adapter and cancellation are integration work. Keep lexical fallback enabled.
- Before exposing inverse cases, branch on `mode === 'reverse'` in instructions, grading, hints, practice and rewards. The existing forward market total is the paid amount, **not** the reverse answer. Show the paid amount and cut, not the original tag, before solving. Display practice labels and warnings. Smoke-test bilingual imports, model failure, old saves and gameplay on the integrated version separately. No integration performed here.
