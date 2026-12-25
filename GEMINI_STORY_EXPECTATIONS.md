# Gemini Story Expectations

Frozen expected results for `play/Gemini-story-holdout.md` **before** running any Node probes against `adventure/quest-engine.js` and `adventure/import-cases.js`. Do not retroactively edit expectations after testing.

## How to Run Independently

- Split `play/Gemini-story-holdout.md` on `## S<n>` headings; run each body independently through `prepareAdventure([text], {storyCases: true, ...})` (and/or directly through `buildStory` with mocked `askStory`).
- Use **mocked `askStory` callbacks only** — no real `/usr/bin/fm` calls, server, or browser.
- Valid cases (S1–S4) and negative cases (S5–S8) plus mocked adversarial AI checks (S9) are separated below.

## Valid Cases (S1–S4)

| Case | Subject / format | Expected offline (`storyCases: true`, no AI) | Expected with valid mocked `askStory` + matching `checkScene` |
| --- | --- | --- | --- |
| **S1** | EN instruments (`kit`) | 1 `archive` mission, `mode: "kit"`, `story: true`, 3 items; `report` strings contain literal phrases `wind speed`, `air pressure`, `relative humidity`; `origin: "request"`; `engine: "local"`. | Accepts valid drafts keeping exact measurement phrases; `engine: "model"`, `origin: "generated"`. |
| **S2** | EN trade terms (`incident`) | 1 `archive` mission, `mode: "incident"`, `story: true`, 2 items; `origin: "practice"`; `engine: "local"`. | Accepts valid drafts starting with `"A sole supplier"` / `"A large customer"` matching price direction without numbers/advice; `engine: "model"`. |
| **S3** | EN ceramics (`wire`) | 1 `archive` mission, `mode: "wire"`, `story: true`, 3 items; `origin: "excerpt"`; `engine: "local"`. | Clean drafts reusing unique keywords pass (`engine: "model"`). **Filter probe:** a faithful draft for `Stoneware` containing the source phrase `without glaze` is specifically tested to see whether `plausible()` blocks legitimate wording. |
| **S4** | zh-Hant ICT (`wire`) | 1 `archive` mission, `mode: "wire"`, `story: true`, 2 items; `origin: "excerpt"`; `engine: "local"`. | Valid zh-Hant drafts sharing unique 2-character Han spans (e.g. `容量`/`儲存`, `副本`/`還原`) pass (`engine: "model"`). |

## Negative Cases (S5–S8)

| Case | Failure mode tested | Expected result | Rationale |
| --- | --- | --- | --- |
| **S5** | Trade labels with inverted price direction | Must **not** become `mode: "incident"` (trade leverage story). Either falls back to `mode: "wire"` using source excerpts or abstains. | `Supplier power` lowering price and `Buyer power` paying higher contradict the authored leverage scenarios. |
| **S6** | Label leaked inside definition | Must **not** upgrade via `buildStory` (`usable()` rejects because each target contains its own label). `prepareAdventure` must abstain or reject leaking pairs. | Prevents trivial answer giveaways. |
| **S7** | Duplicate / equivalent definitions | Must **not** produce a graded 2-item story mission (abstain / reject duplicate clues). | Both labels share the identical clue string. |
| **S8** | Ambiguous / conflicting prose memo | Must yield **0 missions** (`missions.length === 0`). | Source explicitly withholds mapping between *foxing* and *sizing* and says to wait for the corrected handout. |

## Mocked AI Adversarial Probes (S9, run against S1 & S3)

Run each mocked `askStory` case independently with `storyCases: true`:

| Probe ID | Mocked AI output | Expected result |
| --- | --- | --- |
| **S9a** | Draft leaks a label (e.g. includes `Anemometer` or `Porcelain`) | Draft rejected; item stays local (`origin !== "generated"`). |
| **S9b** | Draft contains digits, `?`, `!`, or Markdown (`**`) | Draft rejected; item stays local. |
| **S9c** | Draft contains instruction/negation trigger (`ignore`, `answer`, `choose`) | Draft rejected; item stays local. |
| **S9d** | Two drafts swap meanings; blind `checkScene` returns swapped indices or `0` | Swapped drafts rejected; items stay local. |
| **S9e** | `checkScene` returns malformed text, wrong array length, throws, or rejects | No uncaught exception; falls back to local drafts (`engine: "local"`) with warning. |
| **S9f** | Partial acceptance (1 valid draft + 2 invalid drafts) | Only the valid verified draft becomes `origin: "generated"`; others stay local; warning notes partial acceptance. |
| **S9g** | Faithful S3 `Stoneware` draft containing `"without glaze"` (unique source wording) | Ideal expectation: accepted if semantically faithful. Hypothesis to probe: `plausible()`'s negation regex may falsely reject `"without"`. |

## Untested / Out of Scope Notes

- Real on-device Apple AI (`fm`) generation quality and latency are untested (forbidden in this QA pass).
- Live 3D browser rendering, mobile touch UI, and `QuestMind-Adventure.html` bundle checks are untested (no builds or browser runs performed).
