# QuestMind | Little Harbour

See [release verification](VERIFICATION.md) for the current HTML hash, 287 tests and desktop Chrome checks. Import [Budgeting.txt](play/Budgeting.txt) to try the Gazette's repair and Second look. Run `node evaluation/adaptive/replay-budget.mjs` for the six current recorded prompts. [Study notes](evaluation/adaptive/RESULTS.md) distinguish the familiar example, three independent evaluations and a development run. Keep captures, ratings and keys separate. The third evaluation used a fresh unseen kit.

The [paired study](evaluation/comparison/README.md) covers the earlier 269-test build. The [evaluation](evaluation/README.md) covers the revised single-group router, purpose clauses, Gazette drafting and all first-edition mixes for two newspaper offers. Replay the frozen capture before changing a prompt. Keep new captures separate. The sections below describe earlier builds.

## Play build · answer extraction verification

Standalone SHA-256 `bf010ae7843d0147e0f38fdc0c59b1ae99dd8da4bfe1207bfe58be96033c0aa3`. Baseline `631364cb` reproduced byte for byte before editing. Check the hash of the actual file served, then preview a **fresh import**. Existing session saves can retain old cards.

Changed the shared term and clue checks in `adventure/ai/knowledge-source.js`, prose extraction in `adventure/ai/knowledge-evidence.js`, archive checks in `adventure/ai/missions-evidence.js` and the final lesson check in `adventure/handouts.js`. See `tests/study-pairs.test.js`. The original validation paths, model selection, ranking, game mechanics and scoring remain in place. Neither experimental extractor is included.

| Synthetic input from the extraction report | Expected outcome on a new import |
| --- | --- |
| T10 | Accept **scale bar**, reject **scale bar lets us**. The clue starts with “lets us convert” and ends with “on the ground”. |
| H14 | No exercise from the three student errands, including as bold list items or a definition table. Real definitions in a separate group can still play. |
| T13 | Accept **orvella** on page 2 for “spins the water into long strands of ice”. Reject **Every kitchen**. Do not expect three tools. |
| Evaporation | Skip the isolated “This process” clue. A self-contained naming sentence can still work. Other independent facts can survive in mixed text. |
| H05, H12, T12 | Only Radius, Chord and Tangent on the geometry page. Use **mouth** without “Its”. Continue to abstain on the lens synonym example. |

Local verification passed with Node 26.13.1 and native ranking disabled. Run `node --test tests/*.test.js greybox/layout.test.js` for all 259 tests, including eight new tests. The offline importer was also exercised on the two published input sets and eight further synthetic checks with story routing on and off for the latter. These are development checks. Chrome opened the rebuilt file offline and used pasted text for four scenarios. T10 and T13 each rejected the old key, accepted the corrected key twice through missed-card review and displayed the source quote. H14 and evaporation left the text editable without a mission. The browser check pasted T13 as one document. The Node test checks the original page number.

**Independent verification** — Run the full suite again, then compare offline and real Apple AI with native ranking on the same fresh inputs. Check the source page and exact quote, try an edited or contradictory fact, and include unfamiliar instructions, qualifiers, ambiguous clauses and valid functions. Capture new results separately and keep the original evaluation files unchanged. No fresh Apple inference, native ranking or new PDF browser run was performed for this integration. These checks are conservative heuristics. They can miss valid prose and cannot establish general semantic accuracy or resolve arbitrary aliases.

## Previous UX integration · 631364cb

Play standalone SHA-256 `631364cbdb91da2765c95b0212ac8da882a3a79490f6fa808e629a8c9c4e74ca`. The original `df181a5a` build was reproduced byte for byte before the UI changes. Keep the earlier evaluation captures intact. Record a fresh manifest for this version. The original manifest includes three files with UI changes, `adventure/archive.js`, `adventure/field.js` and `adventure/quests.js`.

- **Gazette** — Compare each AI practice draft with its own source. The bakery example can still pass the model checks despite missing the idea of combining shipments. The UI discloses this risk. A wrong supporting line must still block progress, and the correct one must show the exact quote.
- **Harbour Post** — For the two-model newspaper example, check two ads plus news on a one-buyer day ($10 short) and an ad, Pro tools and news on a two-buyer day ($16 short). Editing keeps all three placements. The feedback uses the printed ledger.
- **Import** — Check the glossary plus an unrelated second PDF page. The preview should count one of two pages even with no warnings. This counts distinct cited pages across all preview tabs and extra practice.

Local checks passed on the standalone above. The Node suite passed 251 tests with native ranking disabled. Eight Chrome runs covered desktop and emulated 320 and 390 px widths. The AI scenarios replayed prior Apple responses through intercepted browser requests. Fresh on-device inference and native ranking remain for independent verification.

## Fern’s food chain

In the Play build, test **Biology & ICT → Adventure → Meet Fern** and **ABC Quiz** with the same PDF. Both use `missingLink()` in `adventure/field.js`. The Play build embeds `adventure/assets/biology/meadow.mp4` (12.5 s, silent) in the HTML for the grass, grasshopper, frog and hawk chain only. It is pre-rendered. The adjacent `meadow.jpg` is the first frame, shown while the decoder starts. Keep `adventure/meadow.js` as the SVG fallback for decode errors and the still views for reduced motion. Keep the cue timings, final question and solved frame in `adventure/food-chain.js` in sync with the clip. The diagram in `adventure/food-chain.js` uses the validated species in every case. Check skip, replay, reduced motion, retry and one star per completed mission. Try `Food chain: Wheat → Mouse → Owl` to check the alternate diagram.

## Mission preview and provenance

Use **Create My Adventure → Mixed notes → Preview missions → How it works**. The three steps in `adventure/desk.js` show an actual source, a decision or example, and local feedback. The first offer uses the day ID to find its payer even after reordering. Story drafts count only accepted rows. `routeBy`, `engine` and `retrieval` describe separate contributions. Avoid crediting a model merely because the Mac service is available. Recheck keyboard expansion, narrow screens and the source accordion when changing `adventure/routes.css` or `adventure/quests.js`. See `tests/mission-trace.test.js`.

## Adaptive practice and notes preview

`adventure/adaptive.js` keeps optional `revisits` on the original mission so two filed archive groups can use the same card IDs safely. Repeated misses on the same step count once. Only completed missions can be suggested. `adventure/practice.js` handles the short exercise and the one-day Post edition. A first-try success clears the entry. A miss or opening the source keeps it for another attempt. The queue shares the existing scope of each save, browser-local for the starter and tab-local for imported notes. Replacing a notes adventure starts a fresh queue. No new model calls or mastery estimates.

To check deferral, miss a Café coupon base in ABC Quiz by choosing $100, then answer $96. Continue to Market and answer $60. The second action should still offer **Practise · Coupon base**. Try a wrong answer in practice, correct it, then check **Discoveries** after a reload. A fresh unassisted answer should clear the recommendation and leave two stars.

The import preview in `adventure/desk.js` and `adventure/quests.js` uses real district endpoints, switches the selected starting mission and shows source lines. The map is hidden in ABC mode. Backend funding evidence warnings and contradictory rules need to remain visible on both the alternative and no-mission paths. Failed single-page imports offer **Edit a copy** only when the text fits. Reject invalid extensions and files over 12 MB before replacing the draft. Check the small layout in `adventure/routes.css` at 320 × 568.

## Shared mission results and responsive menu

The Play build uses one three-action result card in `adventure/quests.js`. The first button follows the current objective or ends the route. The second prioritises one targeted exercise and falls back to regular practice or Discoveries. Replay opens a separate mode picker. Maths replays run directly at the mini-game without writing over the active quest checkpoint. The original route still includes the receipt hunt. Keep the menu icon rules scoped to direct buttons so the arrow alignment never shifts the mode selector.

Regression check with the Market shortcut. Deliver the basket with no mistakes and check **Meet Milo**, **Try practice numbers** and **Replay**. Repeat with a wrong coupon split and a wrong savings sticker. Expect **Practise · Share paid**, then **Practise · Savings**, then regular practice after both independent answers. Expect one of three stars throughout. Also check the Bank, Café, the festival link after three starter quizzes, and the three activities in Mixed notes. At 568 × 320 the home screen hides subtitles to keep all three destinations in view.

## Gameplay router and combined playtest (previous build)

Open [the studio](http://127.0.0.1:4179/adventure#studio) on the Play server, or choose **Create My Adventure → Mixed notes** offline. The shortcut fills the ordinary importer with the same text as `play/Harbour-studio.md`. It supplies no mission IDs. Leave **Pick games to fit my notes** on, select **Preview missions** and check the three tabs, sources and star target before starting. Try replacing just the geography section with the survey instruments.

`adventure/quest-engine.js` handles a supported business group without discarding the other checked groups. `adventure/gameplay-router.js` offers the existing local model a constrained choice for interchangeable pairs only. A valid response chooses drawers, proof wheel or news desk. Source verification, the simulation rules, ordered records and grading stay deterministic. `routeBy` identifies a model choice separately from evidence and story attribution. Local matching works without a server. A model can pick a different valid route between runs.

`desk.js`, `quests.js` and `routes.css` handle preview, departure and results. `archive.js` and `shelf.js` use the existing archive checkpoint. The shelf holds IDs only, preserves the verified prefix across ABC switches and returns misses for one review. `field-art.js` derives the printed editions, shelf rows and Academy books from the same earned scene flags. This earlier build compared the three-action Post result with Market.

Standalone SHA-256 `a11778fbacb3085995b01fcef7b8f2624453e8e74632ffbdd1cb1072d17f8a4f`. All 207 tests passed with `QM_NATIVE_RANK=0 npm test`. Chrome on the local server completed the Apple-planned Post, draggable shelf and Academy drawers with three stars. After sharing the portrait renderer, the final bundle passed the on-device preview, offline PDF preview and the full offline Markdown route under touch emulation, including a failed edition, ABC return, shelf retry and three-star finish. No physical phone test. The previous Post report below refers to the earlier build.

## Harbour Post playtest

Use the Play copy for the integrated build. It includes the Publish copy's rule review, draft protection and café briefing changes. Keep the two copies separate during QA. The play server uses `node server.mjs --play` on port 4179. The default port remains 4178.

The importer passes a verified definition group into `adventure/ai/business.js`. Original page, quote and card IDs survive the conversion. The model can select only existing event IDs. The source determines the payer, and the local schedule always includes both demand limits. `adventure/startup.js` owns the ledger. `adventure/post.js` and `post.css` render the three spaces. The current edition lives in `steps.post` and ABC keeps its own archive checkpoint. Both modes use the existing star count. At this stage only the Post used the three-action screen.

Standalone SHA-256 `2a3845196bbe3958248677bdc6bce364488fc8f3c2636ae5d9960de905902d42`. All 201 tests passed with `QM_NATIVE_RANK=0 npm test`, including the new `tests/startup.test.js`. Chrome on the local play server accepted an Apple plan from the synthetic sample and completed a drag, three editions, practice and both replay choices with one star. Offline touch emulation on the preceding build covered a failed print, switching modes mid-layout and continuing to a second case. The last rebuild also retains pricing contrasts in two-line notes. No physical phone test or human preference study was conducted.

## Play modes and Market

This standalone copy includes all three maths stations. Rebuild the integrated HTML with adventure/build.cjs. The new files are adventure/stall.js, adventure/quick.js and adventure/play.css. Play-Market.html opens the isolated #market shortcut. It resets on reload. For a persistent test use QuestMind-Adventure.html.

The menu and note preview offer Adventure and ABC Quiz. The live switch returns through walk() and the current case checkpoint. The Market saves the percentage and tags in steps.stall. Forest and ICT preserve card or device selections. The existing archive desk handles both views. Quick questions use checked values or evidence from the same mission, with no model call. A single restore card may use words from its own clue or fall back to typed recall. Notebook practice retains the written form.

Stars are derived from rounds.js progress, including filed and pending cases. No separate reward balance or remote data store is involved. The discovery view permits quiz replays without updating stars. Run tests/play-modes.test.js alongside the full suite. Check a wrong sticker, switching to ABC and back, a correct stamp, delivery, and replay. Try play/Mixed-notes.txt through the notes screen to check the three-star target.

## Bank playtest

The #bank shortcut starts at the machine in a separate save slot. In normal play, meet Finn and read the ledger to get there. The machine saves its stage and dial in the existing steps object. Stamping the correct book commits the original Bank reward once. The light switch then shows the restoration scene. Leaving after the stamp keeps the reward. A replay keeps the lights on.

The standalone build includes adventure/machine.js, adventure/vault.js and adventure/machine.css. Rebuild via adventure/build.cjs. Run tests/machine.test.js with the maths and casebook tests. For offline QA, check the pocket path, rewind, wrong stamp, correct stamp, lights and replay. Test play/Bank-deposit.txt through the notes screen, including leaving and resuming in year two.

## Café playtest

This separate preview adds a cashier sequence to the regular Café route. Open Play-Cafe.html for the isolated #cafe shortcut. The normal Adventure file keeps the original save key. Use adventure/build.cjs to rebuild the standalone game after changing the counter, its CSS or the character animation. Run tests/counter.test.js with the maths tests. Check a wrong charge, correction, receipt, handoff and return to the map. Replaying an order should not add a second star.

## Baseline verification record before the Café playtest

These results refer to the game build identified below. The distribution now serves the same game from both / and /adventure.

**Latest checkpoint — Quest Engine, 2026-12-25.** [How to try the four examples](README.md) · [source](adventure/quest-engine.js) · [integration tests](tests/quest-engine.test.js) · [agent contributions](AGENT_COLLABORATION.md). Adventure HTML SHA-256 `94ea5b6c01a60e6d247279a71b690753b82d29259414f94837a2da6557e50eab`.

- One eligible Reed trip per import can become a survey kit at the Academy, a price negotiation at the market, a newspaper puzzle at the castle or a signal desk on New Island. Turn the mission option off to retain the earlier exercises. The four example buttons insert ordinary notes. Changing the fog response changes the answer even if the message stays the same.
- The optional Mac model drafts fictional reports from extracted meanings. Filtered drafts undergo a second, reordered matching pass by the same model. Radio messages require a speaker, a location and the exact event. The game retains the original labels, actions, quotes and pages. The market strategies are practice choices written for Pip. A generated newspaper report also asks for its supporting line. Missed items return for a second look. A failed check leaves the local card playable.
- Both delivered hashes in [DeepSeek’s report](adventure/ai/RESPONSE_REPORT.md) matched before integration. Codex then adjusted the verb lists, threshold and time phrases and ambiguous pronoun check. The integrated extractor SHA-256 is `42e80888d6d54822d808896dca0facee3b2e9f6d7371273e8452c78a14fc6345`. The [Gemini review](GEMINI_REVIEW.md) captures an earlier snapshot. On rerun the importer recovered all six positive rule groups (originally one), skipped all ten negative groups and selected the expected modes or abstentions for S1–S8. The mixed handout retained three separate groups. The original fixtures now serve as regression tests. These numbers do not predict performance on unfamiliar notes.
- All 179 local tests passed with native ranking disabled. The tests include simulated model failures, swapped actions, altered qualifiers, cross-topic evidence, rejected instructions and re-opening the proof step.
- Headless Chrome at 390 × 844 received the exact standalone bytes from the local server. With Apple AI enabled, all four built-in examples and a separate Traditional Chinese bakery Markdown upload reached the star and notebook replay after an intentional mistake. The final run accepted 12 of 12 reports. Earlier attempts accepted fewer and exercised local fallback. ICT reopened on the correct evidence question. The same bakery file worked offline with local labels on the final build. All four examples also ran offline on an earlier iteration. These checks used synthetic notes and mobile emulation. Physical touch and real classroom learning remain untested.
- The language filters are conservative. Some valid rules are skipped. A lexical match plus an AI consistency check cannot guarantee semantic equivalence. Use the evidence drawer to compare the report and the original. No external provider, private class notes or student outcome data were used for this verification.
