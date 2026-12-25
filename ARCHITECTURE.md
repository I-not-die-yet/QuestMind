# How a note becomes a case

The browser owns the map, mission rules, source references and answers. The optional Mac service helps select evidence and write short reports. It does not supply executable code or new 3D assets.

```mermaid
flowchart TD
  A["Paste text or open a file"] --> B["Read source pages in the browser"]
  B --> C["Check field evidence and mask it in the maths search copy"]
  C --> D["Check receipt arithmetic and ambiguity"]
  B --> E["Find archive records and lecture groups"]
  E --> F["Select at most one story route if enabled"]
  F --> G["Prepare local cards from checked records"]
  G --> H["Optional Mac draft and consistency checks"]
  G --> I["Keep local cards when drafts are absent or rejected"]
  H --> I
  H --> J["Use accepted reports with the original answers"]
  I --> K["Preview evidence and play"]
  J --> K
  C --> K
  D --> K
```

## Evidence and routing

[The importer](adventure/import-cases.js) reads original pages for archive records. It masks field spans in a separate maths copy to keep food-chain arrows from interfering with receipt checks. Optional ranking and model selection can assist during extraction. The game validates selected records before play.

With story mode enabled, [buildStory](adventure/quest-engine.js) can add one non-overlapping condition and response group if fewer than three archive trips exist. Eligible groups have two to four checked records with distinct labels and clues. The router takes the first eligible specific activity in list order, falling back to a newspaper activity. Other trips stay available.

| Mode | Evidence | Player action |
| --- | --- | --- |
| signal | Condition and response | Send the action stated in the notes. Generated radio text must keep the event intact. |
| kit | Instrument and measurement | Pick a tool for a survey request. |
| incident | Buyer and supplier leverage | Identify the party and choose a practice strategy. |
| wire | Contrasting definitions | Choose a heading. An accepted AI report also requires a supporting line. |

The [Five Forces exercise](adventure/incidents.js) has separate authored situations. A new note can change answers and routes within the available mechanics.

## Optional Mac service

[server.mjs](server.mjs) serves the same HTML at both `/` and `/adventure` on `127.0.0.1:4178`. The server restricts file access to named assets. POST routes expect the local origin and JSON. The browser uses [embedded PDF.js](adventure/pdf.js) offline and same-origin PDF.js modules on the server.

- `/ready` checks whether the model executable exists. Actual generation can still fail.
- `/rank` can score English candidates using installed [NaturalLanguage embeddings](adventure/ai/rank.swift). A failed or unavailable ranker leaves local matching available.
- `/ask` passes bounded prompts to the system model over standard input. It runs one request at a time with a 14-second process timeout.
- After route selection, the story writer filters drafts and asks the same model to match surviving reports to reordered meanings. Only matching items replace local reports. This catches some mistakes but cannot prove that a paraphrase preserves meaning.

## Reproduce the checks

Use the [play guide](README.md) and [mixed-page experiment](AGENT_COLLABORATION.md). See [story integration tests](tests/quest-engine.test.js), [response tests](tests/ai-response-evidence.test.js) and [navigation tests](greybox/layout.test.js). Historical agent reports describe snapshots before integration. The [game checkpoint](HANDOFF.md) identifies the integrated build.
