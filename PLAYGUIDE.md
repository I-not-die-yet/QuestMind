# QuestMind · Little Harbour

## Try three missions from one upload

In the Play copy, open [the local studio](http://127.0.0.1:4179/adventure#studio) with `node server.mjs --play` running. For offline play, open [QuestMind-Adventure.html](QuestMind-Adventure.html) and choose **Create My Adventure → Mixed notes**. You can also upload [Harbour-studio.md](play/Harbour-studio.md) directly.

Select **Preview missions**. Choose a starting tab and expand **How it works**. Follow one source example through the selected game or report to the practice rule. **View source lines** opens the full supporting excerpts. Switch tabs to compare the three decisions. Both panels use the finished mission and make no new model calls.

The preview counts distinct pages cited across the missions and extra practice in a multi-page PDF. Even if every page is cited, only selected excerpts are used. To focus on a missing topic, paste that section separately.

For recall questions, keep the term and its meaning together. The importer skips common homework instructions and clues such as “This process” that depend on another sentence. For example, “The scale bar lets us convert a length on the map into a distance on the ground” gives the answer **scale bar**. After editing notes, preview them again to generate new cards.

An **AI practice draft** can illustrate a concept poorly. Compare it with the line directly below it in **View source lines**. During a question, **Compare with my notes** shows the original clue without the heading. When asked to choose evidence, use **My notes** to review the source lines. After a correct choice the original quote appears with the draft.

To try **Second look**, enable Apple AI in Play settings and paste [the three budgeting lines](play/Budgeting.txt) into a new adventure. Preview the missions and play Reed's Gazette. If you pick the wrong heading or supporting line, correct it and finish the reports. You may get a new example contrasting the two ideas you mixed up. Pick the heading, then back it up with your own notes. If the draft takes too long, choose **Practise with my notes now**. The source exercise also works offline. Finish the review in the same visit to see the correct line beside the one you confused it with. Only the first missed card can request a fresh scene.

Pick **Adventure** or **ABC Quiz**. Adventure shows the route for that mission. Nori automatically heads to the first resident after the introduction. Walk manually to interrupt the route or use **F** to resume. The starter chapter still opens in town.

Previewing keeps your current game intact. A rejected file leaves the previous draft in place. If a readable file produces no mission, **Edit a copy** lets you revise the extracted text and preview it again as pasted notes. This works for Markdown, TXT and single-page PDFs that fit the editor. Your original file stays unchanged. If the text supports a different game, check the reason in the preview before starting.

With the offline sample, run the newspaper at the Castle, swap records into order on New Island and label drawers at the Academy. Drag a record onto another or tap two to swap. **Check the shelf** locks the correct prefix. Revisit missed records once before filing the job. Each finished job changes its station and earns one of three stars. You can start at any of the three stops.

## Music

Music generated using Google Flow by Issac. The first interaction starts **QuestMind Adventure** (version 2). Dialogue keeps 60% of the exploration level. **Curious Harbor (Loop Trim)** plays at 35% for learning and puzzles. **Harbor Victory** plays once on the Harbour Festival screen. Hidden tabs pause music. Use **Settings → Background music** to change the saved preference for this browser and origin.

The build embeds the three original MP3s from `adventure/assets/music/` for offline and loopback play. Loop blends are applied in memory, not to the source files.

Issac generated the Harbour, Mountain Forest and Café ambience in Google Flow. The build embeds audio-only extracts from `adventure/assets/ambience/`. Walk towards each marker to hear the sound rise, then open a dialog to fade it out. The notebook and notes desk lower town music without starting the study track. Returning from a puzzle resumes exploration music at its previous position within the session.

**Play settings** saves a switch and volume for each channel: background music, ambient sounds and sound effects. The default 75% preserves the previous mix. Effects cover buttons, paper, footsteps, clues, answers, stars, printing, lights and the festival gates. The Café, Market and Bank share an additional local mute under the effects channel. No separate downloads are needed.

## Adaptive practice

Try [Market](http://127.0.0.1:4179/adventure#market) on the Play server. Cut the coupon at the wrong percentage, then set the share paid to 75% and finish the sale. Choose **Practise · Share paid** to try a new discount. Mixing up the price and the saving leads to a different exercise. Skipped practice stays available under the star counter → **Discoveries**.

The game uses local rules to revisit a step you retried. A first-try answer clears that step. A mistake or checking your notes during the exercise keeps it available for another try. Uploaded missions use their own clues, and the newspaper offers a one-day edition for the funding model you missed. Practice leaves stars and the main story intact. This is a practice queue, without model training or a long-term mastery score.

## Play your way

Open [QuestMind-Adventure.html](QuestMind-Adventure.html) in Chrome. Choose **Adventure** for the town and interactive puzzles or **ABC Quiz** to answer directly. During a case, **ABC** switches to questions and **Play** returns to the adventure checkpoint. Tap an answer or use its letter key. The two modes share one star per completed case. Wrong attempts, replays and practice do not change that target. Open the star counter and select **Discoveries** to review and retry.

Each mission result has three actions. The first continues to the next objective, the festival or town. The second offers a targeted exercise when one is due, otherwise regular practice or Discoveries. **Replay** lets you choose **Adventure** or **ABC Quiz**. Replaying a maths mini-game starts at the counter, stall or machine. To revisit a maths conversation, open **Discoveries** and choose **Talk to** the resident.

Try **Create My Adventure** with [Mixed-notes.txt](play/Mixed-notes.txt). The preview shows the number of supported cases and lets you choose a starting case and mode. Notes progress stays in this tab. The starter adventure saves in this browser. The quiz uses the same verified case data. Archive cases keep their own card count and evidence checks, so the number of choices can vary. A single clue with no usable alternatives keeps its recall input.

For a fresh preview, open [Play-Market.html](Play-Market.html), [Play-Bank.html](Play-Bank.html) or [Play-Cafe.html](Play-Cafe.html). These shortcuts start in Adventure and reset on reload. At the fruit stall set the share the shopper pays, cut the coupon, and tap or drag price stickers to label the saving and payment. For a reverse discount, restore the original tag instead. You can use the same sticker twice. Stamp both tags and deliver the basket.

## Watch Fern’s food chain

Choose **Biology & ICT → Adventure → Meet Fern**. Read the two trail posts, arrange Grass → Grasshopper → Frog → Hawk and press **Check links**. Watch the animals feed, then predict who loses a food source when the frogs disappear. Select **Skip** during playback or **Watch again** before answering. With **Reduce motion**, switch between two still views. **ABC Quiz** goes straight to the question.

The offline game includes a silent, pre-rendered 12.5-second 3D scene for this specific chain, including recognised plurals and Chinese names. The illustrated meadow remains available if playback fails or reduced motion is on. Other supported chains animate the arrows between the organisms in the notes. Uploading a new food chain does not generate a new 3D film.

## Run the Harbour Post

Open [Play-Startup.html](Play-Startup.html) for an offline sample. For the Apple AI version alongside another copy, run `node server.mjs --play` in this folder and visit [the local business playtest](http://127.0.0.1:4179/adventure#startup). Select **Preview missions → Adventure → Meet Reed**. At High Bridge, choose **Run the newspaper**.

Fill three spaces per day. Choose who will pay for the free paper, cover the bill and keep at least 950 readers. A second placement for the same buyer earns nothing on a one-order day. Tap a placed tile to remove it. Print to see a breakdown and adjust a failed edition without losing progress. Finishing earns one star. Continue, practise or choose **Replay → Adventure / ABC Quiz**.

If printing fails, the report shows the cash or reader shortfall, or both. It explains unused orders, unsold tiles or reader losses using that day's figures. Choose **Edit this edition** to adjust the same layout.

The simulator needs a checked group of two or three definitions covering distinct funding models from Advertising, Freemium and Cross-subsidy. The label and explanation must agree. With the mission option enabled, Apple AI can pick relevant events from six written scenarios. The game checks that each model appears once and calculates demand, readers and money locally. All figures are fictional. An unavailable or invalid plan uses a local campaign. An explicit model abstention keeps the original exercise. The preview identifies which path ran.

Unsubmitted drafts stay in memory when you close the editor. Reloading clears them. If two signal rules appear to conflict, the editor can show their source lines for review. This check covers some common variants of the same event and can miss paraphrases.

## Bank playtest

Open [Play-Bank.html](Play-Bank.html) beside [QuestMind-Adventure.html](QuestMind-Adventure.html) for a fresh run with Finn. This shortcut uses its own progress. Reloading it starts over. The full Adventure includes both the Café and the bank.

Tap the deposit bag or drag it onto the machine. Set the annual rate, then tap or pull down the red handle. Explore either path for the first payment. Taking the cash lets you rewind to the same decision. Stamp the ledger that includes compound interest, then turn on the town lights. Keyboard players can use Tab and Enter or Space. Sound follows the machine speaker setting shared with the café in the same adventure.

For an alternate case, open the full Adventure, select **Create My Adventure** and paste the text in [Bank-deposit.txt](play/Bank-deposit.txt). The machine uses the verified figures for supported two-year compound interest cases. Values shown on the device are rounded for display only. The final ledger uses the unrounded calculation. Notebook practice retains the written challenge.

## Café playtest

Open [Play-Cafe.html](Play-Cafe.html) beside [QuestMind-Adventure.html](QuestMind-Adventure.html) for a fresh shift at Milo’s counter. This shortcut skips the receipt hunt and uses separate progress. Reloading the shortcut starts over. For the full walk and hunt, open the Adventure file without the shortcut and choose **Start Adventure**.

Drag the pieces or tap them, then tap the price for the coupon. Use the register or type digits, Backspace and Enter. The speaker toggles the counter sounds. The regular Café order and its replay use the register. Notebook practice keeps its original format.

## Original adventure overview

When fog covers the harbour, should the ferry crew light the pier lamps or ring a bell? **Your notes decide.**

QuestMind turns supported study material into short 3D investigations. It is designed for secondary students who lose their place in long revision sheets. A resident gives one objective at a time. Students can inspect the source, try again after a mistake and revisit the case in the Detective Notebook.

![QuestMind Little Harbour title screen](docs/screenshots/01-title-screen.png)

## Play offline

1. On GitHub, choose **Code → Download ZIP** and extract the archive. Open **QuestMind-Adventure.html** on your computer in a recent Chrome browser with WebGL 2 enabled. The GitHub file preview only shows source.
2. Choose **Create My Adventure → Island signals**. Keep **Pick games to fit my notes** checked.
3. Replace `light the pier lamps` with `ring the fog bell`. Select **Preview missions → View source lines** and check the fog rule.
4. Meet Reed and use **F** or tap the quest card to follow the objective. When the fog message appears, choose the bell. Try the original note in another fresh tab to see the answer change.

No installation, account or API key is required for offline play. **Start Adventure** opens the maths chapter. **Biology & ICT** uses the [sample PDF](play/Field-notes.pdf). Press **N** for the notebook, **M** for the map or **H** to return to Town Square. Settings include reduced motion and quest guidance.

## Try another set of notes

Use the example buttons or upload the linked files. The game recognises specific relationships in the text. It can skip a passage or decline to make a case when the evidence is unclear.

| Example button | Destination | Activity |
| --- | --- | --- |
| **Island signals** ([MD](play/Island-signals.md)) | New Island | Read an incoming signal and send the action stated in your notes. |
| **Ferry survey** ([TXT](play/Ferry-survey.txt)) | Academy | Pack the instrument that measures what the crew needs. |
| **Market deals** ([TXT](play/Market-deals.txt)) | Market | Identify who has bargaining power and pick a strategy for Pip from the game’s practice options. |
| **ICT news** ([TXT](play/ICT-news.txt)) | Castle | Restore missing headings. For an AI-written report, also find the supporting source line. |

Try [Mixed-notes.txt](play/Mixed-notes.txt) to give three residents different problems from one page. Change the discount from 25% to 20% to change the correct fruit stall. At 50%, rounding leaves two plausible prices, so the market case drops out. [See the expected results](AGENT_COLLABORATION.md).

Paste up to 200,000 characters or choose a TXT, Markdown or selectable-text PDF file up to 12 MB. PDFs may have up to 40 pages. Scans need text extraction first. Extraction has its own size and section limits. A successful upload may cover only part of a long document. For traditional review activities, turn off **Pick games to fit my notes** and try [Field-trip.md](play/Field-trip.md).

## What AI does

**Offline** — Browser code extracts evidence, selects a supported activity and checks answers. The world, game mechanics and practice choices are authored. The separate [Five Forces activity](play/Market-notes.md) uses prepared situations.

**Optional on-device mode** — On a compatible Mac with Node.js and a working Apple `/usr/bin/fm`, run `npm start` in the extracted folder and visit [Little Harbour locally](http://127.0.0.1:4178/adventure). Check **Play settings → Use Apple AI when available**. The option defaults to on for a new local-server session. The server can help select evidence and draft reports. For verified term and meaning pairs, it can also choose between the Academy drawers, a proof wheel and the Gazette. The preview labels an accepted choice as **Apple AI picked the game**. Invalid or unavailable choices use local matching. Numbered processes and other structured tasks use checked rules. The model cannot invent a new game or change the answer key. Look at the preview to see which drafts passed. If a draft fails, that card keeps its local text.

PDF text extraction runs in the browser. In local-server mode, selected text can reach the Mac model through the loopback server. Imported progress and evidence use session storage. Starter progress and preferences use local storage. Use the synthetic examples for demos.

## Build and verify

With a recent Node.js release and npm, run the following from the project root to rebuild the included game.

```sh
npm install
npm run build
npm test
```

The build bundles [Adventure](adventure/app.js) and the supplied PDF reader into `QuestMind-Adventure.html`. Tests cover game rules, navigation, note extraction and simulated model responses. Native ranking is opt-in for tests. Read the [architecture](ARCHITECTURE.md), [verification record](HANDOFF.md) and [human and AI contributions](AGENT_COLLABORATION.md).

The demo uses synthetic examples. We have not measured classroom learning gains or ADHD-related outcomes. Mobile viewport checks do not establish physical device compatibility.

## Screenshots from the earlier build

| Little Harbour Town Square | Full 12-location map |
| :---: | :---: |
| ![Town Square 3D world](docs/screenshots/02-town-square.png) | ![Full 12-location Little Harbour map](docs/screenshots/04-full-map.png) |

| Quest Engine evidence preview (`Island signals`) | Three cases from one page (`Mixed-notes.txt` → Pip) |
| :---: | :---: |
| ![Importer preview showing literal source quotes](docs/screenshots/03-importer-evidence.png) | ![Mixed-notes preview showing Fern, Byte and Pip from one page](docs/screenshots/06-mixed-notes-pip.png) |

<p align="center">
  <img src="docs/screenshots/05-mobile-preview.png" alt="Mobile 390x844 preview showing Island signals and literal evidence quotes" width="280">
  <br>
  <em>Mobile emulation (390 × 844): Island signals preview with verbatim Page 1 quotes.</em>
</p>

## Third-party notices

The distribution includes [Three.js](play/three-LICENSE.txt) and [PDF.js](play/pdfjs-LICENSE.txt). Their licenses apply to those components.
