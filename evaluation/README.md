# Does AI change what a student has to do?

**[See the newer paired comparison](comparison/README.md)** for the 269-test build against offline play, including the unsuccessful prompt experiment. This page retains the first experiment, including the original screenshots, failures and withheld inputs. Those inputs became development data for V2.

We tested two different decisions. In the **Harbour Post**, a recorded Apple AI choice changed which layouts could pay the printer. In the **Gazette**, the model wrote an example that made a student identify a concept and find evidence. Writing a good example proved much harder to repeat.

## 1. Can you win by memorising the layout?

Import [Harbour studio](../play/Harbour-studio.md). Keep the newspaper free, cover printing and retain at least 950 readers. The [recorded reply](../AI_INFERENCE_TRACE.md#2-which-newspaper-layout-pays-the-printer) chose festival sponsors for advertising. The offline campaign opened with pier shops. The notes and four placement options stayed identical.

[Replay the first edition](editions.mjs) with `node evaluation/editions.mjs` from the repository root. The script uses the [actual simulator](../adventure/startup.js). It tests every ordered placement in both offers, allowing repeats. It checks that order leaves readership, margin and success unchanged within each mix. That reduces 64 ordered layouts to **20 distinct mixes**.

| All layouts that win in either offer | Readers | Pier shops · 2 buyers | Festival sponsors · 1 buyer |
| --- | ---: | ---: | ---: |
| Free news + two ads | 990 | **+$5** | −$10 |
| Free news + one ad + Pro tools | 1,000 | −$16 | **+$4** |
| Free news + one ad + Gift shop | 1,010 | −$16 | **+$4** |

**No layout wins both.** The second ad loses its buyer. A different source of income now pays the bill. Three ads still fail at the pier despite a $5 surplus because only 850 readers stay.

This is an exhaustive check of the first edition for one observed pair of offers. The model selected from authored events. The simulator sets both demand and costs. A scripted selector could pick the same offer. This comparison establishes a consequence of the choice and leaves the quality of event selection open.

## 2. Can a definition become a new problem?

The [plan](PLAN.md) and [inputs](notes.json) specify the scoring rule and denominators. All notes are synthetic English text, three lines per set. We used six sets for development, froze [checksums](frozen.sha256) and then ran six reserved sets and two safeguards. The reserved sets share the same format and some subjects with development. They were withheld from tuning, with no claim about the model's training data.

**Example H6.** Paste the following in **Create My Adventure**. Keep **Pick games to fit my notes** on. A fresh model run may vary.

```text
Composting: turns food scraps into a soil conditioner.
Mulching: covers bare ground to conserve moisture.
Terracing: creates level steps on steep slopes to reduce erosion.
```

Offline, the player matches “covers bare ground to conserve moisture” to *Mulching*. In the recorded run the model wrote “A farmer covers bare earth with burlap to retain water.” The student has to recognise the method, then select the line that explains why it fits. The game uses the original key for both decisions.

![Offline definition, generated report and source selection in Chrome](../docs/screenshots/ai-comparison.png)

| Picking the composting line keeps the report open | A correct retry reveals the full quote and page |
| --- | --- |
| ![The game identifies the unrelated line](../docs/screenshots/ai-retry.png) | ![Mulching confirmed against the source on page one](../docs/screenshots/ai-source.png) |

We selected the first reserved report passing review in input order. The screenshots show the packaged game in Chrome. The Mac session replayed three captured on-device replies after matching each request body by SHA-256. The offline session had no service calls. We also completed **Second look** and earned the star.

### Results

A uses offline rules. B connects only the model's activity selector. C enables all Mac callbacks. B is an experimental control. Only C can write reports. In A and B, zero generated reports follows from the configuration.

| Set and configuration | Intended activity selected | Accepted drafts with working evidence step | Passed editorial review | Eligible groups with a pass |
| --- | ---: | ---: | ---: | ---: |
| Development · A | 4/6 | 0/12 | 0/12 | 0/4 |
| Development · B | 3/6 | 0/12 | 0/12 | 0/4 |
| Development · C | 6/6 | 8/12 | 7/12 | 3/4 |
| Reserved · A | 5/6 | 0/15 | 0/15 | 0/5 |
| Reserved · B | 4/6 | 0/15 | 0/15 | 0/5 |
| Reserved · C | 6/6 | 9/15 | **1/15** | **1/5** |

- **Selection.** The intended activity reflects our design rubric. In C, local rules retained the Gazette for five reserved groups. The model picked drawers for H4. The six matches include both kinds of decision. Router-only B matched fewer intended activities than A on both splits.
- **Coverage.** Every line in a group intended for the Gazette counts, even if it kept its original wording. Six of the 15 eligible reserved lines kept the source clue. Across all three configurations, each split preserved all 18 labels, meanings, quotations, pages and solution mappings. The numerical deadline set yielded no accepted draft. The errands set yielded no mission.
- **Mechanics.** [The encounter check](check.mjs) exercises the real dialog handlers with a small test stand-in for the screen. All 17 accepted drafts across the two splits required evidence, refused an incorrect line, accepted a retry and reached review. None contained a literal answer label. Three still gave away an obvious related word.
- **Quality.** The coding assistant reviewed the drafts against all three choices knowing the keys. This is an internal judgement. Only one of the nine accepted reserved drafts passed. A successful second model check can still leave an ambiguous or trivial report in the game. The review below is separate from the game's automatic filters.

### All accepted reports

The middle column preserves each report as played. A pass requires a concrete application, the distinguishing detail and one defensible answer without a giveaway. Short captions can pass.

| Intended heading | Report | Review |
| --- | --- | --- |
| D1 Redaction | hides the surname before sharing the report | Pass · the specific detail withheld before release is a surname. |
| D1 Indexing | lists the project phases to help staff locate a section | Fail · a table of contents also fits. The topical lookup is missing. |
| D3 Sampling | A bakery offers a free slice of bread to attract new customers. | Pass · a free taste serves a specific purpose. |
| D3 Sponsorship | A clothing store funds a local music festival to promote a brand. | Pass · the store funds an event for publicity. |
| D3 Bundling | A toy shop sells action figures and puzzles together for a single price. | Pass · two distinct products share one price. |
| D5 Cropping | removes jagged corners from a photo of a vintage watch | Pass · the unwanted parts are at the edges. |
| D5 Resizing | changes image size to match a smartphone screen | Pass · a phone display sets the size. |
| D5 Retouching | repairs tiny scratches in a portrait of a lighthouse | Pass · the scratches are local defects in the picture. |
| H1 Deduplication | Removes duplicate names from a delivery route list. | Fail · “duplicate” gives away the heading. |
| H2 Diversification | spreads seed shipments across different farms to reduce loss | Fail · the specified investments and industries disappeared. |
| H2 Rationing | divides water rations by assigning a container to each family | Fail · “rations” gives it away and the allocation unit changed. |
| H3 Referral | rewards loyal diners for referring a tablemate | Fail · “referring” gives it away. |
| H5 Caching | stores a temporary copy of the design file to speed up repeated requests | Fail · inserting a file name leaves the definition intact in substance. |
| H5 Mirroring | maintains an identical copy of the financial report on a second drive | Fail · inserting a document name adds no problem to solve. |
| H6 Composting | A bakery turns apple peels into a mixture for garden beds. | Fail · the use as a soil conditioner is unclear. |
| H6 Mulching | A farmer covers bare earth with burlap to retain water. | Pass · the material, surface and moisture goal support one choice. |
| H6 Terracing | A construction site creates concrete blocks on steep terrain to slow runoff. | Fail · blocks do not establish level steps. |

### A second review of the first 17 drafts

DeepSeek Harness received the shuffled reports and three choices without the answer key. It passed **8/17**. The original reviewer also passed **8/17**, but they agreed on only seven passes and eight failures. The second reviewer accepted the bakery's apple peels and rejected “image size” as a giveaway for *Resizing*. It selected the intended heading on 16 reports and marked the concrete blocks ambiguous. Finding a likely answer is easier than writing a fair application question. These are two AI-assisted reviews of the same drafts, with no student participants.

### Reproduce the checks

Use Node.js 26 from the repository root. These commands work offline. The first command uses the macOS checksum utility.

```sh
grep -vE 'QuestMind-Adventure.html|adventure/quest-engine.js' evaluation/frozen.sha256 | shasum -a 256 -c -
node evaluation/editions.mjs
node --import ./evaluation/comparison/archived.mjs --import ./evaluation/comparison/v1.mjs evaluation/run.mjs --replay evaluation/capture.jsonl > /dev/null
node --import ./evaluation/comparison/archived.mjs evaluation/check.mjs
```

[The runner](run.mjs) feeds only the note lines to the importer. Replay checks request hashes and order, consumes the recorded replies and compares the resulting missions and warnings. It verifies how the code uses the replies. It cannot authenticate their origin or reproduce the editorial judgements.

- [First development run](baseline.jsonl) · 18 imports with [the earlier game](https://github.com/I-not-die-yet/QuestMind/tree/972fb8af4137d2af6333a980f0146e38e0444ff1). No generated report reached play. Replay this file with that revision's game and the current evaluation folder. We iterated on development inputs, changing extraction, routing, prompts and checks together. The individual effects are unresolved.
- [Frozen run](capture.jsonl) · 42 imports, one per set and configuration. The Mac service returned 45 successful replies across 17 activity requests, 10 mission requests, 10 writing requests and 8 consistency checks. No ranking request was needed for these inputs. This study cannot measure embedding quality, student learning or performance on long lecture notes.

The V1 [loader](comparison/v1.mjs) checks the archived engine's SHA-256 and imports those exact bytes in a Node process. The [newest evaluation](adaptive/RESULTS.md) covers additional screening, repair and targeted practice. The old HTML hash is historical. To capture another V1 run on a compatible Mac with Apple AI and port 4179 free, use `node --import ./evaluation/comparison/archived.mjs --import ./evaluation/comparison/v1.mjs evaluation/run.mjs --live all > fresh.jsonl`. The runner starts and stops its own local server. Keep new results separate from the original capture.
