# Release checks · 27 December 2026

## Current build · Practice after a mixed-up heading

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `74940be5e7e4ddd685b4eb003ec0f02b2355a140dc7f722dfcdcc492c61e4ee8` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

Node.js 26.13.1 passed **287/287** with `node --test tests/*.test.js greybox/layout.test.js`. The [Gazette tests](tests/adaptive-reports.test.js) include simulated replies. They check separate verdicts on two candidates for the same concept, purpose and object changes, invented prices, repeated words, skips and offline review of more than one confusion.

Desktop Chrome loaded the final HTML at 1440 × 960. The local server returned the same bytes as the file. We used synthetic notes and deliberately picked one wrong heading per run.

| Run | Observation |
| --- | --- |
| Print typography, offline file | No HTTP requests. After the three clues the reverse exercise asked for Kerning. The correct choice exposed both original lines, including the earlier Leading choice. The player received a star. |
| Same notes, local server with recorded responses | All seven request bodies matched the recorded hashes. The new headline story offered two headings, then three evidence choices. The review showed both lines and awarded the star. |
| Budgeting, local server with live Apple AI | All six prompts, statuses and replies matched [the current local trace](evaluation/adaptive/budget-v3.json). A repair recovered Borrowing. Selecting it for the bakery triggered a new florist example, then the original evidence and the star. |

The generated follow-ups stayed out of session storage. No browser errors or external requests were observed in those runs. No new mobile check was performed. The [development run](evaluation/adaptive/RESULTS.md) is separate from the two earlier blind reviews. We replayed its 36 rows with the final implementation after restoring the prompt for simple verb-led definitions. The request hashes and displayed outputs matched.

[Current file hashes](evaluation/adaptive/current.sha256) · [Offline trace replay](evaluation/adaptive/replay-budget.mjs)

## Earlier build · Gazette repair and Second look

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `405dec7f1a2761cc94b35065f43c3a604f3a4d28d34d26c33674e5d2baad78a5` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

On Node.js 26.13.1, `node --test tests/*.test.js greybox/layout.test.js` passed **280/280**. The [11 added tests](tests/adaptive-reports.test.js) cover selective repair, material changes, repeat detection, the two practice choices, source evidence, skipped requests and failure paths. These automated checks include simulated replies.

We tested the packaged game in desktop Chrome with [synthetic budgeting notes](play/Budgeting.txt). The file run completed the three reports and reward with zero network calls. The Mac server delivered the same HTML bytes. The live run used six successful model calls including one repair and a follow-up prompted by choosing the wrong evidence. We verified two competing headings, three source choices, the original quotes, no new example in session storage and the final star. The browser test used the familiar F03 example, not an unseen topic.

[Earlier file hashes](evaluation/adaptive/round-two.sha256) · [Original six calls](evaluation/adaptive/budget-trace.json)

## Previous Gazette comparison · 269 tests

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `22a7bf30e11ed3ad997d702e01d0e4de03d4fac46349aedfdf63331f1b730bd2` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

The rebuilt game passed **269/269** tests with `node --test tests/*.test.js greybox/layout.test.js` on Node.js 26.13.1. The added checks include heading variants, copies of a definition and changes to the action or material. Automated tests include simulated model responses.

The [paired comparison](evaluation/comparison/README.md) separates the new live run from replay on tuning data. The live follow-up used 12 new synthetic glossaries, 36 imports (offline, original AI, current AI) and 48 service calls including two failed requests. All three sets of captured imports replayed offline. The [comparison checksums](evaluation/comparison/current.sha256) cover that release, runner and new input set.

| Packaged game in Chrome | Observed result |
| --- | --- |
| [Budgeting F03](evaluation/comparison/new-notes.json) and [sewing I05](evaluation/comparison/independent-notes.json) · file and recorded replies | Offline used original clues. The local game received two recorded replies for F03 and three for I05 after checking request hashes. We selected Saving for the bakery and Hemming for the shoemaker. Both rejected an unrelated supporting line, accepted the retry, displayed the exact source on page 1, completed Second look and awarded a star. |
| [Harbour studio](play/Harbour-studio.md) · file and live Mac | The same two ads and free story left $5 offline and fell $10 short after the model picked festival sponsors. Replacing an ad with Pro tools left $4. |
| Mixed notes · live Mac | The service returned a 3 × 2 ranking matrix, a group choice, campaign IDs and `identify`. We matched the three geographical labels and earned a star. |
| [Field notes](play/Field-notes.pdf) · file and local server | Both runs used local rules with no model or ranking requests. The meadow animation advanced, the food-chain prediction earned a star and the RAM choice lost the delivery list. Saving to SSD earned the ICT star. Correct unaided practice cleared the missed step. |

Separate retrieval check with `QM_NATIVE_RANK=1 node --test tests/ai-retrieval.test.js` gave the preferred page in six of eight examples with either lexical or native-assisted ranking. The simulated ranker scored eight of eight. We found no improvement from native ranking on this sample.

## First Gazette build · 265 tests

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `450525292e4920165200ad76c0e03cf24399ff4678a45211e3117f628ef31396` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

We rebuilt the standalone file with the available local dependencies. On Node.js 26.13.1, `node --test tests/*.test.js greybox/layout.test.js` passed **265 tests**, with no skips or failures. The suite includes simulated answers. The following checks exercised the packaged game separately in fresh Chrome sessions. We compared served HTML with the file on disk and blocked external page requests.

| Input | What we verified |
| --- | --- |
| [Harbour studio](play/Harbour-studio.md) · file and live Mac | Offline, two ads and free news left $5. Live calls returned a 3 × 2 rank matrix, `{"group":1}`, `[2,3,5]` and `identify`. The same layout fell $10 short. Switching one ad to Pro tools left $4. The [separate enumeration](evaluation/editions.mjs) checks all 20 first-edition mixes using the captured event choice. |
| Mixed notes · live Mac | The same four calls produced the same selections. The preview attributed the drawer activity to Apple AI. Matching Cove, Strait and Cape earned the Archivist star. |
| [Field notes](play/Field-notes.pdf) · file and live Mac | Both pages yielded local missions with zero ranking or generation requests. The meadow movie advanced, Fern awarded the ecology star, RAM failed the blackout test and switching to SSD earned Byte's star. Correct practice cleared the missed step in both runs. |
| [H6](evaluation/README.md#2-can-a-definition-become-a-new-problem) · file and recorded Mac replies | The file used the definition. The served game replayed the three original replies only for matching request hashes. On the farmer report, an unrelated supporting line triggered a retry. The correct source showed page 1. We completed Second look and earned the star. |

The [separate importer study](evaluation/README.md) used 42 imports and 45 live on-device calls. Offline replay reproduced the recorded missions and warnings. See the [writing review](evaluation/README.md#all-accepted-reports) for cases where valid game mechanics still left a weak question. The results do not measure educational outcomes.

## Earlier build · 259 tests

The browser checks used the committed standalone file in Chrome and the same bytes served at `/adventure` by `node server.mjs --play` on a Mac. We used fresh sessions, bundled samples and synthetic text. External web requests from the test page were blocked. File-mode checks used an offline browser context.

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `bf010ae7843d0147e0f38fdc0c59b1ae99dd8da4bfe1207bfe58be96033c0aa3` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

### Local tests

`node --test tests/*.test.js greybox/layout.test.js` on Node.js 26.13.1 passed 259 tests with no skips or failures. These include simulated model responses. We checked the packaged HTML directly. A clean dependency install and rebuild were outside this final check.

### Browser observations

| Input | Live Mac service | Standalone HTML |
| --- | --- | --- |
| [Field-notes.pdf](play/Field-notes.pdf) | Both pages matched locally without a model request. The embedded movie advanced in Chrome. Fern awarded the ecology star. Saving to RAM failed the blackout test. Correcting storage to SSD and keeping RAM for working memory led to Byte's star. A first-try practice answer cleared the missed step. | Same playback, two stars and practice result, with no service requests. |
| Built-in Mixed notes | A real model response chose Label drawers. The numbered procedure used local rules. Matched Cove, Strait and Cape for the Archivist star. | Local rules chose the same drawer game. Completed all three labels with no service requests. |
| [Harbour-studio.md](play/Harbour-studio.md) | The model selected the festival sponsor offer. Two ads and Free news left $10 unpaid. One ad, Pro tools and Free news left $4 after printing. | The pier shops bought both ads. Two ads and Free news left $5 after printing. |

The newspaper check covers the first edition. Results depend on the selected offer. The screenshots below show the model's role and the actual clue on the geography route.

| Source and selected activity | Player action |
| --- | --- |
| ![How it works shows the Cove excerpt and Apple AI selection](docs/screenshots/geo-trace.jpg) | ![Matching the narrow waterway clue to Strait](docs/screenshots/geo-strait.jpg) |

### Additional live selection check

Paste this example in a fresh Mac session with Apple AI enabled.

```text
Food chain: Grass -> Rabbit -> Fox

Food chain: Wheat -> Mouse -> Owl

RAM is volatile. HDD is nonvolatile.

RAM is volatile. An SSD is nonvolatile.

A $50 bag is 10% off.
```

The native ranker returned a 2 × 4 matrix of similarities for the field task. Apple's local model selected the rabbit chain and RAM/HDD. The maths planner returned an out-of-range evidence ID and the preview retained a local price exercise. This distinguishes a successful request from a decision the game actually accepted.

### Playback regression

The original server policy blocked the embedded Biology clip and the illustrated fallback appeared. The server now allows same-origin and data URL media. We repeated the field route and observed the movie advance beyond one second without a media error in both modes. Script restrictions were unchanged.

These checks cover specific desktop paths. They do not establish model accuracy on arbitrary lecture notes, universal Mac support, classroom outcomes or physical phone compatibility.
