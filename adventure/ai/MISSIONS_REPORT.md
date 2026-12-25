# Grounded archive missions — 2026-12-25

The archive now survives a leading `# Harbour history` heading and a separate `Paid $60 after a 25% discount.` paragraph on the same page. Both failures were reproduced through `prepareAdventure` before the fix. The heading previously yielded no case; the receipt yielded only `market` in either paragraph order. The same inputs now return `archive` and `market` plus `archive`, respectively. A separate food chain on that page also retained `forest`.

## Mixed-note revision

Changed paths and tested SHA-256 prefixes, relative to QuestMind:

- `adventure/ai/missions-evidence.js` — formatting, segmentation, wraps and conflict checks (`a35765a45f85`)
- `tests/ai-missions-mixed.test.js` — ten new offline regression tests (`269501fd996f`)
- `adventure/ai/MISSIONS_REPORT.md` — this handoff

The old safety check rejected any `#` or `$` anywhere on a page. The revised scan recognizes bounded Markdown headings, leading list markers, numeric currency amounts and ASCII arrows without rewriting source pages. It checks heading and body text for unsafe instructions, including across line breaks. A heading, blank line or recognized standalone receipt separates groups. A heading can flag a competing definition but cannot supply an answer. Selection callbacks receive candidate quotes, not the surrounding headings or prices.

The extractor follows original offsets across up to three soft wraps, including a delimiter or predicate on the next line. It keeps bilingual glossary labels such as `Cove (海灣)` and `海峽（Strait）` intact and checks both names for duplicates and contradictory claims. It does not translate the supplied definitions. The public API and validation entry point (`adventure/ai/missions.js`, `61b3d4cd5071`) and original mission tests (`tests/ai-missions.test.js`, `875472ebfb77`) are unchanged.

## API examples

```js
import {generateMissions, validateMission, hintFor} from './adventure/ai/missions.js'

const pages = ['1910 — Library opened. 1880 — Pier opened. 1902 — Tram arrived.']
const {missions, warnings} = await generateMissions(pages)
const archive = validateMission(missions[0], pages) // clean copy or null
// order: solution ['b','c','a']; changing 1880 to 1920 gives ['c','a','b'].
hintFor(archive, 'a', 1) // Compare the years digit by digit, starting on the left.
hintFor(archive, 'a', 2) // Check the original wording on page 1.

const match = await generateMissions([
  '河口：河流注入海洋的地方。高原：海拔較高而平坦的地區。海峽：連接兩片海洋的狹窄水道。'
])
// match: item a pairs 河口 with 河流注入海洋的地方; solution ['a','b','c'].

const restore = await generateMissions([
  'The capital of Japan is Tokyo. The capital of France is Paris. The capital of Kenya is Nairobi.'
])
// restore: item a pairs Tokyo with 'The capital of Japan is ___.'; solution ['a','b','c'].
```

Each item has `id`, `label`, `target`, one-based `page` and contiguous `quote`. Item IDs `a`–`d` follow the selected records in document order. `order` sorts numeric years or step numbers. For `match` and `restore`, compare the label ID to the target ID. `hintFor` returns an empty string for an invalid ID or nonpositive attempt count. The caller owns attempt counts and progress.

`validateMission` extracts candidates again from the original pages and checks the complete object against a fresh reconstruction, including templates, allowed selection, literal evidence and solution. It rejects extra properties, bad page types, swapped targets and stale citations. It verifies whether attribution is possible for that choice, not whether a callback historically ran. Use the live generation result for attribution.

## Selection and fallback

`generateMissions(pages, {rank, ask, onStage})` works without callbacks. Stages are `retrieve`, then `plan` and `verify` if there are candidates. A group is a consecutive run of one relation type within one paragraph on one page. Four items outrank three; a complete short run wins over cutting a longer one to four. Remaining ties keep source order.

- `rank(queries, passages)` runs at most once when the local winner and a competitor qualify. Three queries score up to 32 English candidate excerpts of at most 320 JS characters. The entire matrix must be finite and within [-1,1]. The score for the relevant mechanic is combined with item count and local position. Only a changed rank winner receives `local/hybrid`; otherwise the default is `local/lexical`. Deadline: 2,950 ms.
- `ask(prompt)` receives instructions followed by a JSON array of groups. Each group supplies `mode`, `objective` and `[integer ID, quote]` rows. The objective codes are `chronology` or `sequence` for order, `glossary` for match and `passage` for restore. For the timeline above an eligible reply is the string `{"mode":"order","objective":"chronology","evidence":[1,2,3]}`. The model must pick three or four different IDs in source order from one offered group. No arbitrary text or extra fields are accepted. One call, at most 32 groups considered, eight rows per group, 320 characters per excerpt, 6,000 prompt characters and 8,000 serialized characters including `task: 'missions'`. Maximum reply: 2,000 characters. Deadline: 14,500 ms.
- The offered groups and evidence IDs are independent of ranking. A verified model plan supersedes ranking and receives `model/lexical`. Otherwise the best verified rank or local selection survives. Deadlines stop waiting; they do not cancel the underlying operation. Rejected imports return an actionable suggestion without quoting the notes.

## Verification and limits

From the project root, both commands exited 0 with no failures or skips:

```sh
QM_NATIVE_RANK=0 node --test tests/ai-missions*.test.js       # 25 passed
QM_NATIVE_RANK=0 node --test tests/*.test.js greybox/layout.test.js  # 123 passed, including those 25
```

The new tests run the existing importer on synthetic Markdown and same-page examples. A stub PDF text layer exercises `parseFile` on two synthetic pages, preserving all three page-2 citations. Replacing an original line break with a space in a submitted quote fails validation. Tests also cover split denials, reused glossary names, tied years, unsafe headings, cross-section joins and callback isolation. No real PDF rendering or private notes were used.

On the same three synthetic pages, local selection chose the timeline on page 1. Injected scores chose the glossary on page 2. A valid model stub selected restoration on page 3. Another plan chose records 1, 3 and 5 instead of the first four. Flat scores preserved the default. Virtual timers covered both deadlines. Tests included 48 rejected imports, bilingual wraps, fictional terms, late pages, changed facts, forged objects, malformed matrices, hidden IDs, injection and prompt bounds. These are offline behavior checks, not evidence of native model quality. No native ranking, model service, network, real notes, browser or build was used by this assignment.

The input budget is 80 pages and 200,000 JS characters. A cut page contributes only complete paragraphs before the last LF blank line within budget. Invalid pages do not renumber later pages. Quotes are capped at 600 characters, labels at 96 (48 for terms), targets at 280 and runs at 32. The parser handles selected English and Traditional Chinese forms, four-digit years, numbered steps, definitions and explicit naming or location cues. It does not infer dates, resolve pronouns or join unrelated sections. It can miss paraphrased contradictions, ambiguous world knowledge or topic changes within a run. Common negative markers, unsafe text, shared cues and repeated claims can suppress otherwise useful evidence. Wording and hints are controlled English templates.

## Integration owner

This is a limited Markdown subset, not a general renderer. Inline markup, links, code fences, unsupported hash syntax and suspicious headings can still exclude a whole page. Unclear corrections can suppress a valid group. PDF reading order, multiple columns, scans and arbitrary word breaks are not reconstructed. Keep each related group together and separate unrelated sections with blank lines or simple headings.

Codex owns the next rebuild, browser checks and any updates to the demo instructions. The source-level importer was exercised without changing it. No UI, game integration, build artifact or save format changed in this revision.
