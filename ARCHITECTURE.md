# How a note becomes a case

The browser owns the map, mission rules, source references and answers. The optional Mac service helps select evidence and write short reports. It does not supply executable code or new 3D assets.

## Technical review path

Start with the [live inference trace and offline replay](AI_INFERENCE_TRACE.md). The [browser checks](VERIFICATION.md) cover the shipped HTML. Use the table to follow each decision from its input to its effect in the game.

| Question | Trace through the code | Check |
| --- | --- | --- |
| Who chose the geography game? | [Harbour studio](play/Harbour-studio.md) supplies terms and meanings. [Routing](adventure/gameplay-router.js) accepts a supported choice. [Preview](adventure/desk.js) shows its origin. The same activity can be selected locally. | [Routing tests](tests/gameplay-router.test.js) and [trace tests](tests/mission-trace.test.js) |
| Who decides how much an ad earns? | [Funding evidence and event IDs](adventure/ai/business.js) determine the available scenario. [Simulation](adventure/startup.js) applies demand, revenue and readership rules. [Feedback](adventure/post.js) explains the shortfall. | [Newspaper tests](tests/startup.test.js) and the two first editions in the [README](README.md) |
| What if the model returns a bad reference? | The [maths planner](adventure/ai/index.js) resolves one-based evidence IDs against the supplied candidates. An ID of zero cannot select a candidate. The game keeps a local choice. | [Live selection example](VERIFICATION.md#additional-live-selection-check) and [AI case tests](tests/ai-cases.test.js) |
| What happens after an incorrect answer? | [Field play](adventure/field-play.js) handles the warehouse test. [Adaptive practice](adventure/adaptive.js) records missed steps and [practice](adventure/practice.js) offers a follow-up. | [Practice tests](tests/adaptive.test.js) and the [two-page PDF](play/Field-notes.pdf) |

## Data flow

```mermaid
flowchart TD
    Source["Original pages and quotations"] --> Field["Field evidence"]
    Field --> Mask["Mask field spans in a maths copy"]
    Mask --> Maths["Receipt and price checks"]
    Source --> Records["Records, definitions and conditions"]
    Field --> Evidence["Check selected evidence against the page"]
    Maths --> Evidence
    Records --> Evidence
    Mac["Optional local ranking and model selection"] -.-> Evidence
    Evidence --> Direct["Fixed tasks: food chain, storage, prices or order"]
    Evidence --> Eligible["Eligible lesson groups"]
    Eligible --> Route["Select compatible activity or offer"]
    Route --> Draft["Optional reports: filter and check meaning"]
    Route --> Preview["Preview source and accepted decisions"]
    Draft --> Preview
    Direct --> Preview
    Preview --> Game["Play an authored encounter or ABC Quiz"]
    Game --> Retry["Practise missed steps without losing stars"]
```

## Finding evidence in a mixed handout

[The importer](adventure/import-cases.js) keeps the original pages available for citation. A food-chain arrow used to disqualify a valid receipt on the same page. The importer now masks recognised field spans in a separate maths copy, preserving offsets and newlines. [The regression test](tests/mixed-notes.test.js) changes a discount without changing the biology or storage examples.

**Hybrid retrieval.** Rules identify eligible passages. On a compatible Mac, [Swift](adventure/ai/rank.swift) can embed English queries and passages with Apple Natural Language. The dot product of normalised vectors measures cosine similarity. Each task uses this signal differently.

| Task | How ranking affects selection | What stays fixed |
| --- | --- | --- |
| [Biology and ICT](adventure/ai/field.js) | With competing examples, the best semantic match can join the first three lexical candidates for a group. The model can select an offered ID. | A storage ID cannot select a food chain. Labels and quotations must occur on the cited page. |
| [Maths](adventure/ai/index.js) | Within one mode, candidates tied for highest evidence quality can be reordered using similarity, lexical score and original position. | The planner checks the supplied ID, mode, misconception and story key. Local code verifies the maths. |
| [Lecture groups](adventure/ai/knowledge.js) | An optional ranking step combines group size with semantic relevance. | Downstream checks still apply to individual clues and their sources. |

Retrieval is scoped to the current import. No persistent vector database is required. A returned matrix shows that ranking ran. A change in which passage wins requires a separate comparison.

## Choosing a playable task

[The quest engine](adventure/quest-engine.js) treats each lesson group separately. With the picker enabled, it can add one non-overlapping condition and response group when fewer than three archive trips exist.

- **Route a definition set.** For eligible interchangeable pairs, [the router](adventure/gameplay-router.js) accepts one choice per group. Codes 1, 2 and 3 map to drawers, proofing and the Gazette. Zero, missing or malformed selections fall back to local matching. [Tests](tests/gameplay-router.test.js) check that routing preserves the source pairs and solution.
- **Plan a newspaper campaign.** [Business checks](adventure/ai/business.js) first require two or three distinct, supported payer relationships. Each has two authored events. The model chooses one per relationship, and the game checks that the plan covers the same set of payers. Invalid plans fall back to a local campaign. An explicit empty array keeps the original exercise. A valid campaign takes priority over report writing.
- **Draft a report.** At most one eligible group receives a writing pass per import. The game filters drafts for issues such as duplicate clues, leaked answers or changed quantities. A second call asks the same model to match remaining drafts to reordered meanings without the original IDs. Only matches to the original rows replace local text. This consistency check can miss a shared misunderstanding. The source remains available.

## Asset library

A mission references a playable mode. [Trip definitions](adventure/places.js) map that mode to a route, scene, character interaction and completion message. The library is implemented across [character models](src/actors.js), [field encounters](adventure/field-play.js), [archive activities](adventure/archive.js) and [bundled media](adventure/assets/). The model can influence which activity runs. Game code supplies the character, geometry, controls and animation.

| Example | Character and setting | Reused interaction |
| --- | --- | --- |
| Food chain | Fern in Mountain Forest | Rebuild the links and predict a consequence. The [scene player](adventure/food-chain.js) can show the bundled meadow film for the featured chain or illustrate other supported chains using their own labels. |
| Memory and storage | Byte at the Academy and Warehouse | Assign the two devices and test what survives a simulated power loss. |
| Geography definitions | Reed at the Academy | Restore missing labels to drawers. |
| Material properties | Reed at the Castle press | Turn the heading wheel and stamp the proofs. |
| Funding models | Reed at the same press | Fill three slots and check the printing bill and readership. |

For example, the press supports proofreading, report editing and the business simulator. The same place can host a different decision without requiring a new 3D model for each upload.

### Archive activity reference

| Mode | Evidence | Player action |
| --- | --- | --- |
| startup | Two or three distinct funding relationships | Keep a newspaper free. The model can select from six authored events. Game code simulates all money and readership. |
| order | Numbered steps or dated events | Swap records on a shelf and check the sequence. |
| match / audit | Terms and definitions | Label drawers or stamp proofs. |
| signal | Condition and response | Send the action stated in the notes. Generated radio text must keep the event intact. |
| kit | Instrument and measurement | Pick a tool for a survey request. |
| incident | Buyer and supplier leverage | Identify the party and choose a practice strategy. |
| wire | Contrasting definitions | Choose a heading. An accepted AI report also requires a supporting line. |

The [Five Forces exercise](adventure/incidents.js) has separate authored situations. A new note can change answers and routes within the available mechanics.

## Optional Mac service

[server.mjs](server.mjs) serves the same HTML at both `/` and `/adventure` on `127.0.0.1:4178` by default. The [review instructions](README.md) use `node server.mjs --play` on `127.0.0.1:4179` to keep that session separate. The server restricts file access to named assets. POST routes expect the local origin and JSON. The browser uses [embedded PDF.js](adventure/pdf.js) offline and same-origin PDF.js modules on the server.

- `/ready` checks whether the model executable exists. Actual generation can still fail.
- `/rank` can score English candidates using installed [NaturalLanguage embeddings](adventure/ai/rank.swift). A failed or unavailable ranker leaves local matching available.
- `/ask` passes bounded prompts to the system model over standard input. It runs one request at a time with a 14-second process timeout.

### Reading service responses

A successful HTTP status alone cannot establish AI use. The [rank adapter](adventure/ai/rank.mjs) accepts up to four English queries and 32 candidate passages, with a 320-character limit per input. It checks the returned matrix dimensions and finite scores. If ranking fails, the server can return JSON `null` with status 200. Ranking operates on the current batch without a persistent vector database.

The model endpoint receives a task and prompt. It returns text for the calling module to parse. The module decides whether to use that response. In **How it works**, check the accepted decision and cited passage together. In offline mode both service calls are unnecessary.

## Preview and practice

The [preview](adventure/desk.js) reads the accepted mission. It links the opening offer to the correct funding record by ID or pairs an accepted practice report with the source row it came from. The disclosure explains the result without an extra inference call. [Practice](adventure/adaptive.js) tracks individual missed steps on completed missions. Practice is optional and does not change the star count. Imported progress lives in browser session storage, starter progress in local storage.

See the [play guide](PLAYGUIDE.md), [preview tests](tests/mission-trace.test.js), [practice tests](tests/adaptive.test.js), [story tests](tests/quest-engine.test.js) and [navigation checks](greybox/layout.test.js).
