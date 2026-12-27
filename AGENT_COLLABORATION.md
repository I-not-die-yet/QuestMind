# QuestMind · How three coding agents worked together

**The project lead passed written briefs and files between Codex, DeepSeek Harness and Gemini.** The agents helped build and test the game. The optional model that writes scenarios during play runs on a compatible Mac.

```mermaid
flowchart TD
    A["DeepSeek Harness<br/>Extract source lines and test the rules"] --> B["Codex<br/>Connect evidence to playable missions"]
    B --> C["Freeze the build"]
    C --> D["Run the same notes with and without repair"]
    E["Gemini<br/>Prepare unseen notes and simulated mistakes"] --> D
    D --> F["DeepSeek Harness<br/>Review shuffled cards without the answer key"]
    F --> G["Codex<br/>Revise checks and test the next build"]
```

## What a blind review changed

In [round two](evaluation/adaptive/RESULTS.md#second-independent-evaluation), DeepSeek Harness matched all 15 cards to their intended concepts. It also flagged every card for giving away the answer. We changed how the game separates an action from its object and goal. For a missed procedure, the model can now propose two new situations and the game checks each surviving candidate against the notes.

For [round three](evaluation/adaptive/RESULTS.md#third-independent-evaluation), Gemini supplied 12 fresh sets of notes. Both versions shared the same first drafts. With one writing pass, **2 of 12 sets** yielded at least one passing example. With repair and targeted practice, **4 of 12** did. Median processing time rose from 4.37 to 8.81 seconds per set. Only 4 of 17 distinct cards passed every check by a single AI reviewer. The [test](evaluation/adaptive/README.md) measures writing quality. Student learning remains untested.

**Replay a separate development example.** The game sent only the rejected Borrowing draft back for repair. When we chose Borrowing for a bakery saving for an oven, the next practice question asked about a florist saving for a van. The [offline replay](evaluation/adaptive/replay-budget.mjs) checks [six recorded Apple replies](evaluation/adaptive/budget-v3.json) and verifies that the source lines and answer key stayed intact.

```sh
node evaluation/adaptive/replay-budget.mjs
```

## Try the handoff in the game

**One page, three playable cases.** A food-chain arrow once made a receipt on the same page disappear from the maths search. The [mixed notes](play/Mixed-notes.txt) let you reproduce the conflict and check its resolution in the Adventure build.

1. [Open the offline game](README.md#play-offline) in a fresh tab. Choose **Create My Adventure**, select [Mixed-notes.txt](play/Mixed-notes.txt) and click **Preview missions**.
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

The original mixed-page check used HTML with SHA-256 `61570eb1d0e42469a0a6bf32af68e8251eccbfcc759f9df3bdb2295089ca9d38`. Its embedded JavaScript matched an in-memory rebuild. See the [development history](HANDOFF.md) and [release verification](VERIFICATION.md) for the browser and model checks on later builds.

## Which AI runs during play?

The three coding agents worked on development and evaluation. Gemini also contributed expected outcomes, a read-only quality review and documentation drafts. None of these agents receives a player's notes.

On a compatible Mac, optional on-device Apple AI can select passages, classify maths reasoning and draft new examples. Game code checks drafts against the notes and uses local answer keys. Offline play uses excerpts and authored practice scenes. The [web demo](ARCHITECTURE.md#where-the-game-runs) includes two recorded Apple AI examples that you can play in a browser.
