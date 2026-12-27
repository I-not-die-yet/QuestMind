# QuestMind · How three coding agents worked together

**DeepSeek Harness built the backend rules for reading notes. Codex connected them to the frontend and 3D gameplay. Gemini tested the result with notes the builders had never seen.** That third perspective caught a mistake in a single word that could make a student's entire mission disappear.

![DeepSeek Harness hands source-linked rules to Codex. Gemini tests unfamiliar notes and sends failures back for repair.](docs/agent-workflow.png)

The project lead passed briefs, files and review reports between the agents and playtested the result. The backend here includes extraction logic that runs in the browser. The three coding agents worked during development. [On-device Apple AI](ARCHITECTURE.md#where-the-game-runs) has a separate role when a student plays on a compatible Mac.

## Follow one note from a bug report to a playable mission

> If soil moisture drops below dry level, open the drip valve.

This line comes from [Gemini’s greenhouse test](play/Gemini-response-holdout.md#r1). A student should be able to read a dry-soil alert, choose the valve and check the original sentence. During testing, the game offered no mission at all.

| Step | What one agent delivered | How the next step used it |
| --- | --- | --- |
| 1 · DeepSeek Harness · Backend | The [extractor and handoff](adventure/ai/RESPONSE_REPORT.md) pair a condition with its required action and preserve the exact quote and page. | The game can reuse the action as the answer and the quote as proof. Here the condition is dry soil and the action is opening the valve. |
| 2 · Codex · Frontend and integration | The [quest engine](adventure/quest-engine.js#L428-L440) turns accepted pairs into a **Send signals** mission. The [interface](adventure/archive.js#L249-L276) shows the message, takes the player's choice and reveals the source. | A rejected pair could stop a two-rule note reaching the screen. The team needed a test that started with the original text. |
| 3 · Gemini · Independent QA | Gemini wrote [inputs](play/Gemini-response-holdout.md) and [expected answers](GEMINI_RESPONSE_EXPECTATIONS.md) before testing. Its [review](GEMINI_REVIEW.md#L25-L36) traced the greenhouse failure to the word **below**. | The filter treated “drops below” like “check the line below”. The team could now fix the specific ambiguity while keeping the second phrase blocked. |
| 4 · Integration and regression testing | The [revised rule](adventure/ai/response-evidence.js#L15-L19) recognises threshold phrases. The [integration tests](tests/quest-engine.test.js#L295-L333) reuse Gemini’s cases and check the actions and their sources. | The dry-soil alert now leads to **open the drip valve**. A direction to look elsewhere in the document still cannot become a playable answer. |

**What changed across the 16 examples?** The [original review](GEMINI_REVIEW.md) recorded 1 of 6 valid sets recognised. After fixes for several phrases and verbs, the current extractor recognises all 6. The integrated game creates a signal mission for each one. All 10 unsupported sets still yield no mission. These cases are now regression tests. They show that the reported failures were fixed on the same inputs. They cannot predict performance on unseen student notes.

### Try it without a model

1. Open the [offline build](README.md#play-offline) and select **Create My Adventure**. Paste both rules below and keep **Pick games to fit my notes** checked.
2. Choose **Preview missions** and open **View source lines**. In **Adventure**, choose **Meet Reed · Harbour** and follow the objective to New Island.
3. When the soil dries out, choose **open the drip valve**. Check the page and quotation on the response screen. The other message calls for the roof vents.

```text
If soil moisture drops below dry level, open the drip valve.
When glasshouse humidity rises past noon, raise the roof vents.
```

To check all 16 cases from the repository root, run the three focused tests with Node.js. The first checks the 10 unsupported sets, the second checks the 6 accepted sets and the third probes ambiguous directions.

```sh
node --test --test-name-pattern='Unsupported response holdouts|Independent rules keep|Signals reject directive' tests/quest-engine.test.js
```

## How the agents switched roles for a blind review

For the next question, the team needed a reviewer who had not seen the answer key. Gemini supplied fresh inputs and DeepSeek Harness moved from building extraction rules to judging shuffled examples. Codex helped revise the game between rounds.

```mermaid
flowchart TD
    B["Codex<br/>Revise the checks after round two"] --> C["Freeze the build"]
    C --> D["Run the same notes with and without repair"]
    E["Gemini<br/>Prepare unseen notes and simulated mistakes"] --> D
    D --> F["DeepSeek Harness<br/>Review shuffled cards without the answer key"]
    F --> G["Compare ratings with the hidden key"]
```

## What a blind review changed

In [round two](evaluation/adaptive/RESULTS.md#second-independent-evaluation), DeepSeek Harness matched all 15 cards to their intended concepts. It also flagged every card for giving away the answer. We changed how the game separates an action from its object and goal. For a missed procedure, the model can now propose two new situations and the game checks each surviving candidate against the notes.

For [round three](evaluation/adaptive/RESULTS.md#third-independent-evaluation), Gemini supplied 12 fresh sets of notes. Both versions shared the same first drafts. With one writing pass, **2 of 12 sets** yielded at least one passing example. With repair and targeted practice, **4 of 12** did. Median processing time rose from 4.37 to 8.81 seconds per set. Only 4 of 17 distinct cards passed every check by a single AI reviewer. The [test](evaluation/adaptive/README.md) measures writing quality. Student learning remains untested.

**Replay a separate development example.** The game sent only the rejected Borrowing draft back for repair. When we chose Borrowing for a bakery saving for an oven, the next practice question asked about a florist saving for a van. The [offline replay](evaluation/adaptive/replay-budget.mjs) checks [six recorded Apple replies](evaluation/adaptive/budget-v3.json) and verifies that the source lines and answer key stayed intact.

```sh
node evaluation/adaptive/replay-budget.mjs
```

## Another playable example with three subjects on one page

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

Choose **Create My Adventure → More samples → Timeline**. In one tab leave the example unchanged. In a second fresh tab replace **1880** with **1920**. Choose **Preview missions** and inspect the evidence. The first correct record changes from the pier to the tram, and the pier becomes last. A mistake brings the corresponding record back after the first pass. The [integration tests](tests/archive.test.js) also exercise trusted and rejected choices on [three groups of records](play/Archive-records.txt).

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
