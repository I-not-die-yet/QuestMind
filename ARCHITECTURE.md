# How a note becomes a case

The browser owns the map, mission rules, source references and answers. The optional Mac service helps select evidence and write short reports. It does not supply executable code or new 3D assets.

## Technical review path

Start with [the browser results](VERIFICATION.md) if you do not have a compatible Mac. The following paths let you compare the evidence, model decision and game outcome independently.

| Question | Trace through the code | Check |
| --- | --- | --- |
| Who chose the geography game? | [Harbour studio](play/Harbour-studio.md) supplies terms and meanings. [Routing](adventure/gameplay-router.js) accepts a supported choice. [Preview](adventure/desk.js) shows its origin. The same activity can be selected locally. | [Routing tests](tests/gameplay-router.test.js) and [trace tests](tests/mission-trace.test.js) |
| Who decides how much an ad earns? | [Funding evidence and event IDs](adventure/ai/business.js) determine the available scenario. [Simulation](adventure/startup.js) applies demand, revenue and readership rules. [Feedback](adventure/post.js) explains the shortfall. | [Newspaper tests](tests/startup.test.js) and the two first editions in the [README](README.md) |
| What if the model returns a bad reference? | The [maths planner](adventure/ai/index.js) resolves one-based evidence IDs against the supplied candidates. An ID of zero cannot select a candidate. The game keeps a local choice. | [Live selection example](VERIFICATION.md#additional-live-selection-check) and [AI case tests](tests/ai-cases.test.js) |
| What happens after an incorrect answer? | [Field play](adventure/field-play.js) handles the warehouse test. [Adaptive practice](adventure/adaptive.js) records missed steps and [practice](adventure/practice.js) offers a follow-up. | [Practice tests](tests/adaptive.test.js) and the [two-page PDF](play/Field-notes.pdf) |

## Data flow

```mermaid
flowchart TD
  A["Paste text or open a file"] --> B["Read source pages in the browser"]
  B --> C["Check field evidence and mask it in the maths search copy"]
  C --> D["Check receipt arithmetic and ambiguity"]
  B --> E["Find archive records and lecture groups"]
  E --> F["Route each supported group when enabled"]
  F --> G["Prepare local cards from checked records"]
  G --> H["Optional Mac draft and consistency checks"]
  G --> I["Keep local cards when drafts are absent or rejected"]
  H --> I
  H --> J["Keep accepted reports or a valid campaign plan"]
  I --> K["Preview source, decision and practice rule"]
  J --> K
  C --> K
  D --> K
  K --> L["Adventure or ABC Quiz"]
  L --> M["Record missed steps on this mission"]
  M --> N["Offer practice after completion"]
  N -->|Help or retry| M
  N -->|Independent success| O["Clear this step and keep the stars"]
```

## Evidence and routing

[The importer](adventure/import-cases.js) reads original pages for archive records. It masks field spans in a separate maths copy to keep food-chain arrows from interfering with receipt checks. Optional ranking and model selection can assist during extraction. The game validates selected records before play.

With the game picker enabled, [buildStory](adventure/quest-engine.js) can add one non-overlapping condition and response group if fewer than three archive trips exist. It examines each group separately. For interchangeable definition pairs, the [router](adventure/gameplay-router.js) can accept a model choice of drawers, proof wheel or newspaper. Invalid choices use local matching. A supported [funding campaign](adventure/ai/business.js) takes priority over story writing. Otherwise at most one eligible group can receive drafted reports per import.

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
- After route selection, the story writer filters drafts and asks the same model to match surviving reports to reordered meanings. Only matching items replace local reports. This catches some mistakes but cannot prove that a paraphrase preserves meaning.

### Reading service responses

A successful HTTP status alone cannot establish AI use. The [rank adapter](adventure/ai/rank.mjs) accepts up to four English queries and 32 candidate passages, with a 320-character limit per input. It checks the returned matrix dimensions and finite scores. If ranking fails, the server can return JSON `null` with status 200. Ranking operates on the current batch without a persistent vector database.

The model endpoint receives a task and prompt. It returns text for the calling module to parse. The module decides whether to use that response. In **How it works**, check the accepted decision and cited passage together. In offline mode both service calls are unnecessary.

## Preview and practice

The [preview](adventure/desk.js) reads the accepted mission. It links the opening offer to the correct funding record by ID or pairs an accepted practice report with the source row it came from. The disclosure explains the result without an extra inference call. [Practice](adventure/adaptive.js) tracks individual missed steps on completed missions. Practice is optional and does not change the star count. Imported progress lives in browser session storage, starter progress in local storage.

See the [play guide](PLAYGUIDE.md), [preview tests](tests/mission-trace.test.js), [practice tests](tests/adaptive.test.js), [story tests](tests/quest-engine.test.js) and [navigation checks](greybox/layout.test.js).
