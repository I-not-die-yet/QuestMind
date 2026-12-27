# Can a mistake change the next example?

**A wrong answer can trigger a new scene.** In one current Chrome check, a learner who confused spacing between letters with spacing between lines got a new story about a newspaper headline. After choosing the correct heading, the learner still had to select the original evidence. Correcting the mistake revealed both lines side by side. We drove the controls with a test script. The browser replayed recorded Apple replies.

| A fresh prompt about the two confused concepts | The correct note and the earlier choice |
| --- | --- |
| ![Newspaper spacing question with Leading and Kerning as choices](../../docs/screenshots/spacing-practice.png) | ![Original definitions after correct evidence](../../docs/screenshots/spacing-contrast.png) |

The example demonstrates the controls. It received no independent quality grade at capture time. A reviewer may still find the wording too close to the source.

[Jump to the latest blind review](#third-independent-evaluation)

## Reproduce the budgeting example

We pasted [three synthetic definitions](../../play/Budgeting.txt) into the packaged game in Chrome. This is a familiar development example. We intentionally picked a wrong heading in the current browser check. A previous run used the wrong evidence line. No student took part.

| Step | What happened on the Mac |
| --- | --- |
| Draft | The model wrote three examples. The game kept the bakery saving for an oven and a donation to a garden. The loan draft failed a wording check. |
| Repair | Only Borrowing went back for a rewrite. The new example described a student receiving a family loan for tuition and paying it back. The model then matched it to the correct definition among all three. |
| Mistake | We chose Borrowing for the bakery, corrected it to Saving, and found the supporting line. In an earlier build we chose the right heading and the wrong evidence. Both paths supply the same two row IDs. |
| Second look | The prompt included the correct action, the confused action and the bakery example. The new report concerned a florist setting cash aside for a delivery van. The model matched it to Saving. |
| Proof | The game offered the two confused headings, then all three evidence lines. After a correct choice it displayed both original definitions and the page number. The normal star followed. |

| Pick the concept | Compare the source lines |
| --- | --- |
| ![A florist needs a delivery van](../../docs/screenshots/budget-current-practice.png) | ![Evidence for Saving and Borrowing](../../docs/screenshots/budget-current-contrast.png) |

[Current six local prompts and replies](budget-v3.json) · [Earlier prompts](budget-trace.json) · [Browser checks](../../VERIFICATION.md) · [Revised files and hashes](current.sha256)

Run `node evaluation/adaptive/replay-budget.mjs` from the repository root. This checks the six recorded replies against the actual prompt sequence, the first pass with repair disabled, the unchanged accepted reports, the targeted follow-up and the original sources. It does not contact a model or exercise the browser. The replay verifies the mechanism. The florist example still closely resembles the bakery example and has no independent quality rating.

Offline, the same notes produced the Gazette with the three source clues and no model requests. A rejected, skipped or unavailable practice draft leaves the usual source-based review available.

## First independent evaluation, before the latest fixes

Gemini prepared 12 synthetic glossaries, a [paired protocol](README.md) and scoring tools. The developer froze the [first game build](frozen.sha256) before opening the inputs. The two AI arms shared their initial replies. The second arm could also repair a draft and generate targeted practice. The reviewer used shuffled source choices without the version or answer key. Identical cards across versions were graded once.

| First build | Generated reports shown | Passing reports / all 36 lines | New follow-ups shown / all 12 mistakes |
| --- | ---: | ---: | ---: |
| Offline | 0 by design | N/A | 0 by design |
| One writing pass | 6 | 0/36 | 0/12 |
| Repair and targeted practice enabled | 6 | 0/36 | 0/12 |

The same six reports from two sets appeared in both AI arms. The reviewer selected the intended answer on **6/6** but judged **0/6** to be new applications. All six gave away the answer by closely repeating the definition. Three also failed fidelity. Even allowing a change of sport in the disputed example would leave the result unchanged. The model sometimes changed the setting without changing the reasoning needed to answer.

There were 14 physical service calls, including one HTTP 503. Missing outputs stayed in the denominator. All 36 import results replayed on the frozen snapshot. Inputs, key, raw responses and ratings are kept separately in the local evaluation kit. This repository contains the runner and the summary, not that private kit. No participant learning, general accuracy or offline quality can be inferred from generated-card counts.

## Changes after the review

We isolated complete labelled lines so a qualifier on one line would not automatically discard neighbouring definitions. We added support for instructions such as “Glue strips of paper onto a frame to build a strong shell” and checks for lost materials and near-copies. With the **already seen** inputs, offline routing reached the Gazette in 8/12 groups, previously 3/12. When fed the same first drafts in the two affected groups, the new checks retained 0/6 of the rejected examples. Neither diagnostic measures new writing quality.

Three separate development probes used local Apple AI. A paper craft example that changed the materials fell back to the source. A chart glossary went to comparison. A ventilation rewrite passed the engine checks. None produced a fresh targeted follow-up. These were engineering checks without blind grading. We subsequently ran a second frozen set.


## Second independent evaluation

A different set of 12 synthetic glossaries was evaluated on the [second frozen build](round-two.sha256). We scored the returned DeepSeek review with the original kit. The first pass and the repair arm shared the same initial requests. Identical cards were rated once. All 36 source slots and all 12 simulated mistakes stayed in the denominators.

| Second build | Generated reports shown | Passing reports | Fresh follow-ups shown |
| --- | ---: | ---: | ---: |
| One writing pass | 12/36 | 0/36 | 0/12 |
| Repair and targeted practice enabled | 15/36 | 0/36 | 0/12 |

The reviewer picked the expected source on 15/15 unique cards. All 15 were marked as giving the answer away. Nine lacked an application and nine failed fidelity. Those categories overlap. Offline uses source clues, so zero generated reports is expected. The result concerns only the quality of new text.

## Development check after round two

We now separate an action, its objects and its goal when the note describes a procedure. The practice request includes the correct and mistaken actions. For a procedure it asks for two situations in one call and rematches each surviving candidate separately. A rejected or skipped draft still leaves the two original lines available for comparison after a correct review, even offline. Only one missed card per open encounter can start an AI request.

We reused the second set during development. We tried multiple prompt versions and adjusted the screens after reading failures. One version invented an explanation for damaged clothing. Another wrote prices in words. The checks now reject those examples. A case can still be awkward or misleading, and valid paraphrases can be rejected.

| Same familiar 12 sets | Generated reports shown | Fresh follow-ups shown |
| --- | ---: | ---: |
| Earlier build with repair | 15/36 | 0/12 |
| Current one-pass path | 7/36 | 0/12 by design |
| Current repair and targeted practice | 8/36 | 3/12 |

The last development capture used 58 local service requests, including two HTTP 503 responses. We kept both failures in the counts. The final code replayed all 36 results with identical request hashes, source alignment and original answers. Single-pass and repair paths shared the first seven generated reports. The new practice scenes appeared in three groups. Coverage fell for initial reports, so the evidence does not establish an overall improvement.

These are engineering checks on material we have already seen. The model's second pass checks consistency, not factual correctness. Keep any new independent review separate from these figures.

## Third independent evaluation

We froze the code before opening 12 new synthetic sets from Gemini. Each included three related methods and one simulated mistake. We used the [paired procedure](README.md) once on a Mac. Of 60 local service requests, three returned HTTP 503. We kept every group in the totals, including two that triggered no service request. All 36 import results replayed from the capture.

| Same initial model replies | First examples shown | First examples passing | New practice shown | New practice passing | Sets with any pass |
| --- | ---: | ---: | ---: | ---: | ---: |
| One pass | 11/36 | 2/36 | 0/12 | 0/12 | 2/12 |
| Repair and targeted practice | 14/36 | 3/36 | 3/12 | 1/12 | 4/12 |

The second path added three initial examples and three follow-ups. One of each passed. It used 60 requests including the 35 shared calls, compared with 35 for one pass. Median processing time rose from 4.37 to 8.81 seconds per group. The benchmark adds practice time to import time. Players may read while the game prepares practice.

DeepSeek Harness reviewed 17 distinct shuffled cards without the answer key or version labels. It picked the intended heading on all 17, but only **4/17** passed every check. Of 17, two lacked a concrete application, eleven lost an essential detail and six gave the answer away. These categories overlap. For example, a volleyball player caught the ball before passing it, which changes the action the note describes.

This small test used a single AI reviewer. It measures generated text only. Offline practice uses the source itself, so this study cannot compare learning with and without AI. We keep the blind inputs, keys and ratings outside the public build.
