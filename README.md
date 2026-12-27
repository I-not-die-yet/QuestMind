# QuestMind · Little Harbour

**If the frogs disappeared, which animal would lose a meal?** In Little Harbour, students turn their own notes into a 3D adventure. They rebuild a food chain, predict what changes and check the original passage when they get stuck.

We designed the game for secondary students who lose their place while revising, including students with ADHD. A resident gives you one task at a time. Explore in **Adventure** or switch to **ABC Quiz** at the same checkpoint. After a mistake, you can practise that step and keep the stars you earned.

**[Play offline](#play-offline)** · **[Try Apple AI](#try-apple-ai)** · **[See live model replies](AI_INFERENCE_TRACE.md)** · **[Explore the architecture](ARCHITECTURE.md)**

| Biology · predict what changes | ICT · try a different device |
| --- | --- |
| ![Fern asks who loses a food source when frogs disappear](docs/screenshots/field-predict.jpg) | ![Byte explains why the delivery list vanished after a power cut](docs/screenshots/field-retry.jpg) |

## Play offline

[Download the game and source](https://github.com/I-not-die-yet/QuestMind/archive/refs/heads/main.zip) and extract the ZIP. Open **`QuestMind-Adventure.html`** in a desktop browser with WebGL 2. We tested Chrome. The offline game needs no install, account, API key or internet connection. GitHub's file viewer does not run the game.

1. Choose **Create My Adventure** and select [Field-notes.pdf](play/Field-notes.pdf) from the `play` folder. Press **Preview missions**. For a quick start without choosing a file, use **Biology & ICT** on the title screen.
2. Open **View source lines** in the preview. Page 1 supplies Fern's food chain. Page 2 supplies Byte's memory and storage problem.
3. In **Adventure**, meet Fern. Rebuild the trail, watch the meadow and predict which animal loses a food source if the frogs disappear.
4. At Byte's warehouse, try RAM for both jobs. Run the blackout test, then change where you save the delivery list. Finish the mission and choose **Practise** to revisit that specific mistake. A first-try answer without help clears the step. Your stars stay earned.

## What does AI change?

**The same notes can lead to a different action.** In a controlled test, we gave the importer three definitions about materials. Local rules selected a game about restoring missing headlines. Enabling only the Apple AI router selected a different task at the same press. Turn the heading wheel until *elasticity* matches “the ability to return to the original shape after stretching”, then stamp the proof. The terms, clues and correct answers stayed identical.

**The same move can have a different consequence.** In the Harbour Post, players must keep the paper free, pay the printer and retain 950 readers. We filled the same three slots twice with two ads and a free news story.

| Offline · pier shops | Apple AI selection · festival sponsors |
| --- | --- |
| ![Two ads sold and five dollars left after printing](docs/screenshots/offpost-paper.jpg) | ![Only one ad sold and the edition fell ten dollars short](docs/screenshots/post-paper.jpg) |
| Two buyers paid $70. Printing cost $65. **$5 left.** | One buyer paid $35. Printing cost $45. **$10 short.** |

The festival had only one buyer, so the second ad earned nothing. Swapping it for **Pro tools** brought in $14 and left **$4 after printing**. The model chose one of two offers for each of three funding models. Game code set demand, calculated the fictional figures and explained the result.

[Inspect the recorded selections and replay the newspaper calculation without a Mac.](AI_INFERENCE_TRACE.md)

## Try Apple AI

On a compatible Mac with Node.js and a working Apple `/usr/bin/fm`, run this from the extracted repository root.

```sh
node server.mjs --play
```

Open [Little Harbour on this Mac](http://127.0.0.1:4179/adventure). Check **Play settings → Use Apple AI when available**. Choose **Create My Adventure → Mixed notes → Preview missions**. Leave **Pick games to fit my notes** enabled. The same sample is available as [Harbour-studio.md](play/Harbour-studio.md). Stop the server with Ctrl+C when finished.

This single sample takes Reed to three different parts of town. Open **How it works** on each mission to see the source and decision used in your run.

| From the notes | Activity observed | What made the decision |
| --- | --- | --- |
| Funding models | Run the Post at the Castle | Apple AI selected offers for a supported simulation. |
| Numbered opening procedure | Sort records on New Island | The written sequence supplied the order directly. |
| Coastal geography | Label drawers at the Academy | Apple AI chose the game. The definition of *strait* came from the notes. |

Fresh model choices may vary. For a comparison, import the same sample offline in a fresh tab. The two-page Biology and ICT PDF ran on local rules in both modes.

## How the town uses your notes

```mermaid
flowchart TD
    Notes["PDF, Markdown or text"] --> Evidence["Find supported relationships and keep source lines"]
    Evidence --> Local["Local selection"]
    Evidence --> Mac["Optional Mac AI: rank passages, choose activities or draft reports"]
    Mac --> Check{"Does the output pass the checks?"}
    Check -->|Yes| Rules["Apply game rules and source-based answer keys"]
    Check -->|No| Local
    Local --> Rules
    Rules --> Play["Playable mission from the asset library"]
    Play --> Retry["Practise the step you missed"]
```

The [asset library](ARCHITECTURE.md#asset-library) pairs activities with characters, places, props and animations. Fern's meadow movie is a pre-rendered sequence for Grass → Grasshopper → Frog → Hawk. Other supported chains use animated diagrams. AI can help select an activity. The game supplies the art and checks the answers.

**Input and privacy.** Paste up to 200,000 characters or choose a TXT, Markdown or selectable-text PDF file up to 12 MB. PDFs are limited to 40 pages. Scans need text extraction first. Only selected passages may become missions, and some inputs yield none. A generated report can misinterpret the source. Use **View source lines** to check it.

PDF.js reads the file in the browser. In Mac mode, selected text can reach the on-device model through a loopback server. Imported evidence and progress use session storage. Starter progress and preferences use local storage. The game needs no cloud AI service.

## Verify or rebuild

The [release checks](VERIFICATION.md) separate 259 automated tests from live Apple AI and offline browser runs. We have not measured learning gains or ADHD-related outcomes.

With recent Node.js, run `node --test tests/*.test.js greybox/layout.test.js` for the local suite. To rebuild from source, run `npm install` and then `npm run build`. The build replaces `QuestMind-Adventure.html` and embeds the game, PDF reader, music and meadow sequence.

[Play guide](PLAYGUIDE.md) · [Architecture](ARCHITECTURE.md) · [Development history](HANDOFF.md) · [Human and AI contributions](AGENT_COLLABORATION.md)

The project lead directed and playtested the game. Codex, DeepSeek Harness and Gemini assisted with implementation, testing, review and documentation. The project lead created the game music and ambience using Google Flow. The distribution includes [Three.js](play/three-LICENSE.txt) and [PDF.js](play/pdfjs-LICENSE.txt) under their respective licenses.
