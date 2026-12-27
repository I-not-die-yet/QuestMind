# QuestMind · Little Harbour

**Turn revision notes into decisions you can play.** Rebuild a food chain, test what survives a power cut or keep a newspaper free for its readers. Each mission lets you check the passage it came from and practise a step you missed.

We designed Little Harbour for secondary students who struggle to get started or lose their place while revising, including students with ADHD. One resident gives you one problem at a time. You can explore in **Adventure**, switch to **ABC Quiz** for direct questions and keep the same progress.

| Biology · predict what changes | ICT · try a different device |
| --- | --- |
| ![Fern asks who loses a food source when frogs disappear](docs/screenshots/field-predict.jpg) | ![Byte explains why the delivery list vanished after a power cut](docs/screenshots/field-retry.jpg) |

**Technical review** · [Follow a decision from the notes to the score](ARCHITECTURE.md) or [inspect the live and offline results](VERIFICATION.md).

## Play in a browser

Download and extract the repository or clone it. Open **`QuestMind-Adventure.html`** from the extracted folder in a desktop browser with WebGL 2. We tested Chrome. The offline game needs no install, account, API key or internet connection. GitHub's file viewer does not run the game.

1. Choose **Create My Adventure** and select [Field-notes.pdf](play/Field-notes.pdf) from the `play` folder. Press **Preview missions**. For a quick start without choosing a file, use **Biology & ICT** on the title screen.
2. Open **View source lines** in the preview. Page 1 supplies Fern's food chain. Page 2 supplies Byte's memory and storage problem.
3. In **Adventure**, meet Fern. Rebuild the trail, watch the meadow and predict which animal loses a food source if the frogs disappear.
4. At Byte's warehouse, try RAM for both jobs. Run the blackout test, then change where you save the delivery list. Finish the mission and choose **Practise** to revisit that specific mistake. A first-try answer without help clears the step. Your stars stay earned.

## See what Apple AI changes

On a compatible Mac with Node.js and a working Apple `/usr/bin/fm`, run this from the extracted repository root.

```sh
node server.mjs --play
```

Open [Little Harbour on this Mac](http://127.0.0.1:4179/adventure). Check **Play settings → Use Apple AI when available**. Choose **Create My Adventure → Mixed notes → Preview missions**. Leave **Pick games to fit my notes** enabled. The same sample is available as [Harbour-studio.md](play/Harbour-studio.md). Stop the server with Ctrl+C when finished.

- **Definitions** — Open **How it works**. In our run, Apple AI chose **Label drawers**. The student matches a narrow waterway to *Strait*. The original term and clue stay paired whichever activity is chosen.
- **Run the Post** — The model can choose among six written offers. The simulator sets the budget and demand. Compare the same layout with two ads and one free news item in the two runs below.
- **Sort records** — The order in the notes is enough to check the task. The same holds for the unambiguous two-page science PDF above. Those cases ran entirely on local rules.

| Offline · pier shops | Apple AI selection · festival sponsors |
| --- | --- |
| ![Two ads sold and five dollars left after printing](docs/screenshots/offpost-paper.jpg) | ![Only one ad sold and the edition fell ten dollars short](docs/screenshots/post-paper.jpg) |
| Two buyers paid $70 against a $65 bill. | One buyer paid $35 against a $45 bill. Replacing the unsold ad with Pro tools earned $14 and covered the bill. |

These are observed runs with fictional amounts. Model choices can vary. Import the notes again in a fresh tab to compare with offline play. The preview identifies the choice actually used.

## How it works

1. [The importer](adventure/import-cases.js) extracts supported relationships and keeps source excerpts. PDF.js reads text in the browser. The optional [English sentence ranker](adventure/ai/rank.swift) uses Swift and an installed Apple Natural Language embedding to score candidate passages.
2. [The router](adventure/gameplay-router.js) maps evidence to compatible activities. The [loopback service](server.mjs) can ask the on-device model to select evidence, choose a game or event, or draft short reports. The game validates responses and has local fallbacks. A draft can still be wrong. Compare it with the excerpt.
3. Game code controls answers, simulation and [targeted practice](adventure/adaptive.js). The town, mechanics and art are authored. The meadow movie is a pre-rendered sequence for Grass → Grasshopper → Frog → Hawk. Other supported chains use an animated diagram.

**Input and privacy.** Paste up to 200,000 characters or select TXT, Markdown or a text-based PDF up to 12 MB and 40 PDF pages. Scanned pages need text extraction first. Only selected passages may become missions. Some notes yield no supported activity. Imported progress and evidence use browser session storage. Starter progress and preferences use local storage. In Mac mode, selected text can reach the local model via loopback. The game has no cloud AI dependency.

## Verify or rebuild

The [release checks](VERIFICATION.md) separate 259 automated tests from live Apple AI and offline browser runs. We have not measured learning gains or ADHD-related outcomes.

With recent Node.js, run `node --test tests/*.test.js greybox/layout.test.js` for the local suite. To rebuild from source, run `npm install` and then `npm run build`. The build replaces `QuestMind-Adventure.html` and embeds the game, PDF reader, music and meadow sequence.

[Play guide](PLAYGUIDE.md) · [Architecture](ARCHITECTURE.md) · [Development history](HANDOFF.md) · [Human and AI contributions](AGENT_COLLABORATION.md)

The project lead directed and playtested the game. Codex, DeepSeek Harness and Gemini assisted with implementation, testing, review and documentation. The project lead created the game music and ambience using Google Flow. The distribution includes [Three.js](play/three-LICENSE.txt) and [PDF.js](play/pdfjs-LICENSE.txt) under their respective licenses.
