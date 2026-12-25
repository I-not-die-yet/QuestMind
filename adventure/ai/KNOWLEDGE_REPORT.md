# QuestMind | From lecture notes to decisions

## What changed

An unordered framework once became a four-step sorting exercise. [Market-notes.md](../../play/Market-notes.md) now opens five decisions at Pip's stall. The player identifies a force, acts on a stated business goal and sees a consequence. A missed concept returns once in another situation. Notebook replay uses the other report for each force. The original quotes remain available separately from the fictional scenarios.

DeepSeek Harness started [knowledge-source.js](knowledge-source.js) and [knowledge-evidence.js](knowledge-evidence.js). Codex finished these helpers, replaced the placeholder in [knowledge.js](knowledge.js), integrated the importer and implemented the encounters. DeepSeek Harness subsequently ran [an independent review](../../INCIDENT_REVIEW.md) on ten synthetic inputs. Codex reproduced the forced ordering and overlapping clue failures and added regression coverage. The review documents an earlier snapshot.

## Implementation

- The source reader keeps literal spans, limits its input to 80 pages and 200,000 JS characters, and screens code, metadata and suspicious text. The evidence extractor handles supported definitions, section explanations, contrasts, tables and explicit transitions. It keeps conflicting claims out of the same question. The adapter considers up to 16 groups, offers at most eight to the model and returns at most six. Validation reconstructs each selected group from the original pages and checks its fields, page, quote and order.
- Per extraction, at most one optional ranking call precedes one optional model call. Rank input uses short English passages. Selection takes a bounded menu of excerpts and accepts a single group ID. A timeout, invalid response or missing model keeps the local evidence. Limits are 2,950 ms for ranking, 14,500 ms for selection, 6,000 prompt characters, 8,000 request bytes and 2,000 reply characters. Other subject planners in the existing importer have separate budgets.
- [missions-evidence.js](missions-evidence.js), [handouts.js](../handouts.js) and [import-cases.js](../import-cases.js) distinguish sequences from lists, prefer explicit evidence, avoid reusing a cited passage and keep up to three trips for Reed. A clear singleton can become typed recall. The reviewed “pick any one” list no longer gets graded as an order. Certain equivalent quantity phrases such as “two” and “a pair of” are screened before forming choices.
- [incidents.js](../incidents.js) checks the whole framework, including five distinct source labels, then supplies two authored reports per concept. Optional selection accepts only five numbers, each 1 or 2, in source order. Code assigns explanations and actions. A model cannot supply player-facing prose. A table with distinct concept/example pairs can instead use literal examples from another subject. Swapping the two labels changes the correct response. No fictional second action is inferred from that table.
- [archive.js](../archive.js), [desk.js](../desk.js), [casebook.js](../casebook.js), [places.js](../places.js), [quests.js](../quests.js) and [style.css](../style.css) cover the importer, preview, route, actions, mistake feedback and replay. The original game and greybox are unchanged.

## Checks

Run from the QuestMind root with existing development dependencies available.

~~~sh
QM_NATIVE_RANK=0 node --test tests/ai-knowledge.test.js tests/incidents.test.js
QM_NATIVE_RANK=0 node --test tests/*.test.js greybox/layout.test.js
node adventure/build.cjs
~~~

- 19 new tests and 149 total passed. [Extraction tests](../../tests/ai-knowledge.test.js) use synthetic input and mocked model, ranking and timer behaviour, including forged data and conflicting passages. [Incident tests](../../tests/incidents.test.js) cover the game decisions, a saved choice, alternate reports, reordered source labels, unrelated subjects, a paired edit, Chinese and ambiguous clues.
- Three private Markdown handouts were checked locally through file parsing and the offline importer. The respective results were three matching exercises with eight quotes, matching plus ordering plus proofreading with eleven quotes, and five applied decisions with five quotes. All 24 quotes were literal source spans. No private notes were copied to the project or sent to a model. This was an import check only.
- On synthetic examples the actual local Apple model selected a process from competing prose groups and a valid set of five report variants. An earlier unrestricted pairing trial failed the mapping check. The integrated version only offers prechecked pairs.
- Headless Chrome at 390 × 844 completed the offline Markdown sample and the built-in example through the existing loopback server. The latter returned HTTP 200 from /ask with an accepted Apple selection. Both runs included two deliberate errors, reopening a decision, completing five reports, a different review story for the missed force, a star and a different first report on replay. The separate [field trip](../../play/Field-trip.md) completed all three routes and replay offline.
- The response at /adventure matched [QuestMind-Adventure.html](../../QuestMind-Adventure.html) byte for byte. The embedded script matched a fresh in-memory bundle. HTML SHA-256 is ef9a2d8f1847daffaca3234cb0f9241da440c14112497138dde505556deaa799.

## Limits and next discussion

This is bounded evidence selection and authored practice. The supported framework needs a recognisable heading and a complete list. Each force has two situations and the same goal across those two variants. Repeated replays can repeat material. Other topics can change the question and the correct label through their own examples. There is no general story generator, exhaustive synonym detection or guarantee that unfamiliar notes yield a case. Simple action-verb heuristics can still misread an implicit sequence.

The browser checks used emulation and synthetic notes. No physical phone, fresh PDF scan, production deployment or student learning outcome was tested here. Discuss evidence requirements, alternative explanations and useful incident variety before expanding the story library.
