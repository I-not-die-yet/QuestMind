# When does Apple AI help?

These results describe the **269-test build**, before targeted generation. See the [subsequent evaluation](../adaptive/RESULTS.md) for the repair and Second look checks.

**The clearest benefit was choosing a different activity for the same notes.** On 12 new synthetic glossaries the offline game matched the intended activity 9 times. With Apple AI it matched 10 times. The model fixed two choices and introduced one error. Both modes recovered exactly 32 of 36 source lines.

A second, harder task was writing a situation worth solving. Four of 24 eligible lines led to a new report that passed our review. Those four came from two topics, budgeting and gardening. The model can change what players do, but this version still relies heavily on the original clues.

## Follow one note through the game

[Budgeting, F03](new-notes.json) includes “Saving: sets money aside for a future purchase.” The local game chose the Gazette in both modes. Apple AI received the meanings without the headings. It supplied the bakery and the oven. The game retained the answer and the exact source.

| Recognise the definition offline | Apply it to an AI example | Defend the answer |
| --- | --- | --- |
| ![Offline definition](../../docs/screenshots/budget-offline.png) | ![A bakery saves for a new oven](../../docs/screenshots/budget-ai.png) | ![Reed explains why a loan is the wrong evidence](../../docs/screenshots/budget-retry.png) |

The right line [reveals the original evidence](../../docs/screenshots/budget-proof.png). The missed choice comes back in **Second look**. These are Chrome screenshots of the packaged game. The browser replayed two matching recorded service replies. [Inspect the live capture](new.jsonl) or [try the game](../../README.md#try-apple-ai).

## Which activity did the student get?

We set one intended activity per glossary before the run. A missing mission counts as a miss. For F11 and F12, the model chose to compare fabric properties and weather measurements. The offline game picked a newspaper and a matching game respectively. For F04 the model switched map-reading actions to comparison. That cost a point under our specified labels. Other designers could reasonably choose different activities.

| 12 groups per set | Offline | AI-assisted | Gained | Lost |
| --- | ---: | ---: | ---: | ---: |
| [New, live](new-notes.json) | 9/12 (75%) | 10/12 (83.3%) | 2 | 1 |
| [Development](../notes.json) | 9/12 | 12/12 | 3 | 0 |
| [Separately authored](independent-notes.json) | 6/12 | 7/12 | 1 | 0 |
| **All, descriptive only** | **24/36 (66.7%)** | **29/36 (80.6%)** | **6** | **1** |

The first row is the only new live run of the final build. The two earlier rows use real offline runs and replay the original Mac replies through the final checks. We used those 24 groups during development. Pooling them with the new inputs describes the observed cases and overstates what we know about unfamiliar notes.

| All 36 grouped by intended activity, exploratory | Offline | AI-assisted |
| --- | ---: | ---: |
| Match a thing or place to a label (`match`) | 2/6 | 5/6 |
| Compare properties (`audit`) | 0/5 | 3/5 |
| Apply an action in the Gazette (`wire`) | 22/25 | 21/25 |

The [router](../../adventure/gameplay-router.js) can retain a local Gazette activity without asking the model. The figures compare two configurations of the game. They include local decisions and extraction failures. They are unsuitable as a standalone model accuracy score.

## Can the player apply the concept and cite evidence?

The [rubric](PLAN.md) requires a concrete application, a faithful and distinctive relationship, and no answer giveaway. The student must be able to choose a heading, get a wrong source rejected, retry and see the exact quote and page. The primary denominator includes **every line** in groups designated for the Gazette. Missing imports, other activities and rejected drafts earn no credit. Offline clues support recognition but have no generated scenario and evidence step, so the generated count is zero by design.

| New live run, same 12 inputs | Offline | Original AI (V1) | Current AI |
| --- | ---: | ---: | ---: |
| Usable new reports / eligible lines | 0/24 | 5/24 (20.8%) | **4/24 (16.7%)** |
| Passing / displayed new reports | — | 5/8 (62.5%) | **4/5 (80%)** |
| Topics with a pass | 0/8 | 3/8 | 2/8 |
| Displayed reports with a giveaway | — | 2 | 0 |
| Median import time | 1.12 ms | 1.524 s | 1.534 s |
| Failed service calls / requests | — | 1/24 | 1/24 |

The current version showed fewer weak questions. It also lost a good one. The five displayed reports were all playable. Of the other 19 lines, 12 stayed as original clues, three went to another activity, three produced no mission and one was not extracted. Both AI runs returned HTTP 503 for the writing request on F05. We kept the results.

Could the model simply have written different drafts on the second run? We also fed the original AI replies to the current game, checking each request hash. All 12 resulting mission lists matched the new live run exactly. The new filter alone reproduces the removal of two giveaways and one useful question on these inputs.

### Every distinct report from the new run

| ID | Report as displayed | Review | Shown by |
| --- | --- | --- | --- |
| 0aa4ae70 | a grill chef cooks steak under direct flame | Fail, “grill” gives away Grilling | V1 |
| 3f193814 | A florist gives bills to fund a community garden. | Pass, funds a specific cause | Both |
| 8fc44d90 | A bakery sets coins aside for a new oven. | Pass, saves for a purchase | Both |
| 68b404d0 | places a spotlight behind a dancer to create a silhouette | Pass, the position creates the outline | V1 |
| b0194d39 | directs a narrow beam onto a violinist | Fail, only the performer changes | Both |
| 4f83daba | moves a tomato vine to a shaded greenhouse | Pass, relocates a growing plant | Both |
| 5a7464d2 | removes invasive weeds from a corn field to free up sunlight for stalks | Fail, gives away Weeding and changes the resource | V1 |
| d90fac19 | cuts away broken limbs from a maple tree to promote strong new stems | Pass, removes damage to support growth | Both |

The coding assistant graded distinct reports with the version column hidden, with access to the intended heading and sources. These are subjective internal judgements. [Scores and reasons](new.tsv) cover each card once. A [separate review of earlier cards](../README.md) illustrates how reviewers can disagree. We did not measure student learning, accessibility outcomes or performance on long PDFs.

## What we changed and what failed

We ran [the original plan](PLAN.md) on development and a set written separately by DeepSeek Harness. The V2 prompt experiment failed on development. We kept the original writing and rematching prompts. A first filter is documented in the [historical decision](RELEASE.md). After examining the separately authored set, we tightened the English checks again. For example, a bread-making analogy had replaced the required clay with dough. The [current engine](../../adventure/quest-engine.js) checks for obvious answer variants, copied definitions and lost action details after the model matches reports back to their meanings. Rejected stories revert individually to the source.

| Earlier runs | Intended activity | Exact lines | Passed / displayed | Passed / eligible | Topics with pass | Calls (failed) | Median import |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Development · offline | 9/12 | 36/36 | — | 0/27 | 0/9 | 0 | 1.12 ms |
| Development · V1 | 12/12 | 36/36 | 7/17 | 7/27 | 4/9 | 32 (0) | 3.270 s |
| Development · V2 | 12/12 | 36/36 | 0/6 | 0/27 | 0/9 | 27 (1) | 3.070 s |
| Development · final checks on V1 replies | 12/12 | 36/36 | 7/7 | 7/27 | 4/9 | Replay | — |
| Separate · offline | 6/12 | 27/36 | — | 0/24 | 0/8 | 0 | 1.19 ms |
| Separate · V1 | 7/12 | 27/36 | 4/12 | 4/24 | 3/8 | 22 (1) | 2.250 s |
| Separate · V2 | 7/12 | 27/36 | 2/2 | 2/24 | 1/8 | 20 (0) | 3.070 s |
| Separate · final checks on V1 replies | 7/12 | 27/36 | 2/2 | 2/24 | 1/8 | Replay | — |

On these tuning inputs the final checks removed 18 weak reports and two useful ones. The first filter had retained 7/8 passing reports on development and 3/10 on the separate set. The [original study](../README.md) counted 8/17 under its earlier review. The stricter paired rubric flags “size” as a clue to Resizing, giving 7/17 on the V1 development run.

Two additional safeguards passed in development. Their calls count toward request totals but the groups do not enter the activity or timing denominators. I02, I07 and I12 produced no mission. I11 should have been comparison. Its off-target reports (one V1, three V2, none after final checks) were graded and excluded from the Gazette metric per plan. H2 in V2 and I04 in V1 each had one failed writing call.

[Development replies](development.jsonl) · [Grades](development.tsv) · [Separate replies](independent.jsonl) · [Grades](independent.tsv)

## Reproduce from the repository root

Node.js 26 can replay all captures without a model or network. The [runner](run.mjs) passed only the three note lines to each importer. Live runs started offline, alternated the two AI versions by group, used the local Mac service sequentially and kept the first run. The new set was written by the coding assistant after the last game changes and [hashed before the run](current.sha256). It is a follow-up using the same rubric and format, without an independent author. We kept the first run and froze those results before making subsequent game changes. Each AI version had its own calls, so model variability could also affect the difference.

```sh
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/run.mjs --replay new evaluation/comparison/new.jsonl > /dev/null
node --import ./evaluation/comparison/archived.mjs --import ./evaluation/comparison/v2.mjs evaluation/comparison/run.mjs --replay development evaluation/comparison/development.jsonl > /dev/null
node --import ./evaluation/comparison/archived.mjs --import ./evaluation/comparison/v2.mjs evaluation/comparison/run.mjs --replay independent evaluation/comparison/independent.jsonl > /dev/null
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/check.mjs
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/check.mjs --routes
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/check.mjs new --same-replies
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/check.mjs new --reports
node --import ./evaluation/comparison/archived.mjs evaluation/comparison/check.mjs new --detail
```

Replay checks request order, request hashes, missions and warnings. [The scorer](check.mjs) uses the [game handlers](../play.mjs) to test the evidence step and reads the recorded grades. It cannot authenticate a model or independently validate the writing scores. Replace `new` in the last two commands with `development` or `independent` to inspect the other sets. The detail column shows activity and passes per displayed report for eligible groups.

[Original hashes](frozen.sha256) refer to the [archived V2 engine](v2-engine.txt) and [original runner](paired-run.txt). [First filter hashes](release.sha256) refer to [its engine](v3-engine.txt) and [scorer](v3-check.mjs). The earlier HTML hash is historical. To inspect those results use `node --import ./evaluation/comparison/archived.mjs --import ./evaluation/comparison/v3.mjs evaluation/comparison/v3-check.mjs`. The [comparison hashes](current.sha256) identify that historical build. The [replay hook](archived.mjs) loads the archived evidence parser and story engine for this study only. The [latest game hashes](../adaptive/current.sha256) are separate.
