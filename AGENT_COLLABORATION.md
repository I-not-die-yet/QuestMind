# QuestMind · How the game was built and checked

**One page, three playable cases.** A food-chain arrow once made a receipt on the same page disappear from the maths search. The [mixed notes](play/Mixed-notes.txt) let you reproduce the conflict and check its resolution in the Adventure build.

## Try the handoff in the game

1. Open [QuestMind Adventure](QuestMind-Adventure.html) in a fresh tab. Choose **Create My Adventure**, select [Mixed-notes.txt](play/Mixed-notes.txt) and click **Preview missions**.
2. Check the three residents. Fern has a food chain, Byte has a storage problem and Pip has a receipt. Select Pip and open **View source lines**. Page 1 should say “Paid $60 after a 25% discount.”
3. Start Pip’s mission in **Adventure**. Press **F** to follow the objective. At the market, find the original price and explain how to recover it.
4. In a new tab, paste the same notes with only the discount changed. Check the other two residents again.

| Discount in the last line | Expected result at the market | Reason |
| --- | --- | --- |
| 25% | Pears, $80 | The customer paid 75% of $80. |
| 20% | Plums, $75 | The customer paid 80% of $75. |
| 50% | No market case. Fern and Byte remain playable. | Both $119.99 and $120 can round to $60 after the discount. |

## Quest Engine review

Codex connected four playable routes to [note-based story generation](adventure/quest-engine.js) and added [integration tests](tests/quest-engine.test.js). DeepSeek Harness implemented the [condition and action extractor](adventure/ai/response-evidence.js) and its [unit tests](tests/ai-response-evidence.test.js).

Gemini supplied [synthetic rules](play/Gemini-response-holdout.md) and [story notes](play/Gemini-story-holdout.md) with [rule expectations](GEMINI_RESPONSE_EXPECTATIONS.md) and [story expectations](GEMINI_STORY_EXPECTATIONS.md). The [independent review](GEMINI_REVIEW.md) records a development snapshot, including mocked model responses. For example, the reader initially treated a falling moisture level in “drops below dry level” as a reference to instructions below. The original cases are now regression inputs. See the [latest handoff](HANDOFF.md) for the integration results and separate on-device checks.

## Who did what

The project lead chose secondary students as the audience, playtested the town, asked for clearer objectives and passed written briefs between the agents. The agents shared files through this human-led process. The table covers three earlier handoffs. For the subsequent prose/knowledge extractor and review, see [KNOWLEDGE_REPORT.md](adventure/ai/KNOWLEDGE_REPORT.md), and [INCIDENT_REVIEW.md](INCIDENT_REVIEW.md). For the latest rule extractor and review, see **Quest Engine review** above.

| Handoff | DeepSeek Harness | Codex |
| --- | --- | --- |
| **Maths** · [delivery report](adventure/ai/REPORT.md) | Extracted price evidence, checked whether a receipt had a unique answer and supported optional ranking. | Connected the results to the [case checks](adventure/casebook.js), [market stalls](adventure/places.js) and [player decisions](adventure/quests.js). |
| **Biology and ICT** · [delivery report](adventure/ai/FIELD_REPORT.md) | Returned ordered food chains and memory pairs with literal quotes and page numbers. | Adapted the [field extractor](adventure/ai/field.js) for mixed pages, [rechecked evidence](adventure/field.js) using the shared rules and built the [playable encounters](adventure/field-play.js). |
| **Archive** · [delivery report](adventure/ai/MISSIONS_REPORT.md) | Extracted records, validated evidence selections and supplied hint templates. | Wired selection into the [importer](adventure/import-cases.js), tightened the Apple prompt after a rejected native response and built [Reed’s encounters and targeted review](adventure/archive.js). |

The reports describe the versions delivered for integration. The field selector and food-chain parser changed during integration. DeepSeek Harness updated the archive extractor for mixed notes and Markdown headings. Codex checked the revised extractor and mixed-test hashes against the delivery report and connected the three record types to distinct routes, actions and rewards.

## Change one record

Choose **Create My Adventure → Try a timeline**. In one tab leave the example unchanged. In a second fresh tab replace **1880** with **1920**. Choose **Create my cases** and inspect the evidence. The first correct record changes from the pier to the tram, and the pier becomes last. A mistake brings the corresponding record back after the first pass. The [integration tests](tests/archive.test.js) also exercise trusted and rejected choices on [three groups of records](play/Archive-records.txt).

## Why the second food chain matters

The maths filter treats the `>` in `->` as suspicious. Hiding only the food chain chosen for Fern would leave the second arrow in place. The [importer](adventure/import-cases.js) now replaces every recognised field passage with spaces in the maths search copy, preserving line breaks and character positions. It checks the resulting quotes against the untouched page. The maths filter stays in force for everything else.

Run this from the project root with Node.js.

~~~sh
node --test tests/mixed-notes.test.js
~~~

The [three tests](tests/mixed-notes.test.js) compare current module entry points on the same synthetic page. Maths alone returned no cases, the field module returned two and the integrated importer returned three. The tests check citations, basket choices, arithmetic and the ambiguous receipt. A simulated model response selects the second chain for Fern. An unknown ID falls back to local choices.

The original mixed-page check used HTML with SHA-256 `61570eb1d0e42469a0a6bf32af68e8251eccbfcc759f9df3bdb2295089ca9d38`. Its embedded JavaScript matched an in-memory rebuild. See [the latest checkpoint](HANDOFF.md) for the integrated archive build, separate local model checks and unverified browser behaviour. These checks do not measure student outcomes.

## Earlier disclosure draft

> We used Codex, DeepSeek Harness, and Gemini during development. DeepSeek Harness built evidence extractors and an independent review. Codex integrated and refined the extractors, built the playable missions, and tested the game. Gemini contributed frozen synthetic holdout notes, expected outcomes, a read-only QA review, and docs/submission drafts. At play time, optional on-device Apple AI (local Mac server only) can select passages, classify maths reasoning, draft fictional reports, or add radio call signs before unchanged signal events. Game code checks drafts against the notes and uses local answer keys. Offline play uses excerpts and authored practice scenes. No external cloud AI APIs or student outcome datasets were used; learning benefits remain unverified.
