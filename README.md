# QuestMind · Little Harbour

**[Play online](https://questmind.wanhyeung5-c.workers.dev/)** · **[Watch the demo](https://www.youtube.com/watch?v=aDVdUxwJjnM)** · [Project tour (PDF)](docs/QuestMind.pdf) · [AI architecture](ARCHITECTURE.md) · [Three-agent workflow](AGENT_COLLABORATION.md) · [Evaluation results](evaluation/adaptive/RESULTS.md)

**If the frogs disappeared, which animal would lose a meal?** In Little Harbour, students turn their own notes into a 3D adventure. They rebuild a food chain, predict what changes and check the original passage when they get stuck.

**How we built it.** DeepSeek Harness built backend rules for reading notes. Codex built the frontend and connected those rules to 3D missions. Gemini tested unfamiliar notes and found a word that could make a whole mission disappear. [Follow the greenhouse case from bug report to working game](AGENT_COLLABORATION.md) or [view the collaboration map](docs/agent-workflow.png).

### Try QuestMind in 60 seconds

Open the [browser demo](https://questmind.wanhyeung5-c.workers.dev/) in a WebGL 2 browser. Pick a question from the main menu.

- **Who loses a meal?** Choose **Biology & ICT → Play My Adventure**. Follow Fern’s clues and rebuild the food chain.
- **Is the baker saving or borrowing?** Choose **Business & Finance → Saving → Enter Adventure World**. Read the story and find the line that supports your decision.
- **Can you pay the printer?** Choose **Business & Finance → Newspaper → Enter Adventure World**. At the festival, only one advertiser turns up. What could replace the second ad?

The website uses local rules for your uploads. Both business examples use Apple AI responses recorded on a Mac. The [florist follow-up from the video](docs/screenshots/budget-current-practice.png) shows a separate Mac run. [Compare versions](ARCHITECTURE.md#where-the-game-runs) or [enable live Apple AI](#try-apple-ai).

We designed the game for secondary students who lose their place while revising, including students with ADHD. A resident gives you one task at a time. Explore in **Adventure** or switch to **ABC Quiz** at the same checkpoint. After a mistake, you can practise that step and keep the stars you earned.

[Play offline](#play-offline) · [What does AI change?](#what-does-ai-change) · [Check the evidence](evaluation/adaptive/RESULTS.md)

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

### Can you reuse a winning strategy?

You have three spaces in the Harbour Post. Keep the paper free, pay the printer and retain at least 950 readers. With the same [business notes](play/Harbour-studio.md), we tried two ads and a free news story in two opening events.

| Offline · pier shops | Apple AI selection · festival sponsors |
| --- | --- |
| ![Two ads sold and five dollars left after printing](docs/screenshots/offpost-paper.jpg) | ![Only one ad sold and the edition fell ten dollars short](docs/screenshots/post-paper.jpg) |
| Two buyers paid $70. Printing cost $65. **$5 left.** | One buyer paid $35. Printing cost $45. **$10 short.** |

The festival had only one buyer. Who else could pay? The next line of the notes says *“Basic access is free but readers pay for premium features.”* Replace the unsold ad with **Pro tools**. Readers pay $14 for extra features and the paper finishes **$4 ahead**. You just used **freemium** to cover the shortfall.

We checked every first-edition layout. Of **20 distinct mixes**, one worked at the pier and two worked at the festival. **None worked in both.** Apple's on-device model chose from authored events. The simulator set demand, costs and readership. [See the live replies](AI_INFERENCE_TRACE.md#2-which-newspaper-layout-pays-the-printer) or run `node evaluation/editions.mjs` to [check all 20 mixes](evaluation/README.md) without a Mac.

### Can you apply a definition?

A student uploads this note. *“Saving: sets money aside for a future purchase.”* In both versions, Reed needs a headline for the Gazette. The difference comes after you choose **Saving**.

| Offline · recognise the definition | Apple AI · interpret a new situation | Back it up with evidence |
| --- | --- | --- |
| ![Reed shows the definition from the note](docs/screenshots/budget-offline.png) | ![Reed asks about a bakery setting coins aside for an oven](docs/screenshots/budget-ai.png) | ![The borrowing line is rejected and the player can try again](docs/screenshots/budget-retry.png) |

The bakery and oven come from the model. The answer and supporting line come from the student. Pick the line about repaying a loan and Reed tells you why it belongs to **Borrowing**. Pick the right line and [the original quotation appears](docs/screenshots/budget-proof.png). The missed step returns for practice.

### What changes after a mistake?

In a live development run, we confused **Saving** and **Borrowing**. When we reached **Second look**, the bakery was gone. A florist was setting cash aside for a delivery van. Reed offered just the two headings we had confused, then asked us to find the supporting line among all three notes. The game showed both definitions on the same card.

[See the new question](docs/screenshots/budget-current-practice.png) · [Compare both definitions](docs/screenshots/budget-current-contrast.png) · [Inspect six local model calls](evaluation/adaptive/budget-v3.json)

To try it, [enable Apple AI](#try-apple-ai) and paste [Budgeting.txt](play/Budgeting.txt) into **Create My Adventure**. Fresh examples vary. If the game cannot verify a new example, you can still practise with your own words. To replay the current recorded example without a Mac, run `node evaluation/adaptive/replay-budget.mjs`.

### How often did it work?

The florist is one successful example. In a [blind review on 12 new sets of notes](evaluation/adaptive/RESULTS.md#third-independent-evaluation), the game offered a new practice scene for three simulated mistakes. One of the three passed all editorial checks. The other two omitted or changed an important detail. Students can always compare the original lines during review. We have yet to test the effect on learning.

**Earlier activity comparison, before targeted generation.** We ran the same 12 synthetic glossaries once in each mode. Each had three short English definitions. We set the intended activity for each group before running the game.

| What the player got | Offline | With Apple AI |
| --- | ---: | ---: |
| Intended activity | 9/12 (75%) | **10/12 (83.3%)** |
| Source lines recovered exactly | 32/36 | 32/36 |
| New situations passing review, out of 24 eligible lines | Original clues only | **4/24**, in 2 of 8 groups |

The model recognised that fabric properties and weather measurements made good comparison tasks. It also switched map reading away from the intended activity. Of five new reports shown, four passed our writing review and one stayed too close to the definition. We counted all 24 eligible lines, including fallbacks and missing material.

**Where did AI help most?** Across all 36 groups, including 24 used in development, matching objects or places improved from 2/6 to 5/6, and comparing properties improved from 0/5 to 3/5. The local rules already handled action descriptions well, scoring 22/25 against 21/25 with AI. Overall, the game matched our chosen activity in **24/36 offline runs and 29/36 AI-assisted runs**. These small product checks cannot establish a gain in learning or a general AI accuracy rate.

[Inspect every new report, the failed experiment and replay commands](evaluation/comparison/README.md) · [See the earlier farmer example](evaluation/README.md)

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

The [release checks](VERIFICATION.md) separate 287 automated tests, live Apple AI calls, recorded replays and offline browser runs. We have not measured learning gains or ADHD-related outcomes.

With recent Node.js, run `node --test tests/*.test.js greybox/layout.test.js` for the local suite. To rebuild from source, run `npm install` and then `npm run build`. The build replaces `QuestMind-Adventure.html` and embeds the game, PDF reader, music and meadow sequence.

[Play guide](PLAYGUIDE.md) · [Architecture](ARCHITECTURE.md) · [Development history](HANDOFF.md) · [Human and AI contributions](AGENT_COLLABORATION.md)

The project lead directed and playtested the game. Codex, DeepSeek Harness and Gemini assisted with implementation, testing, review and documentation. The project lead created the game music and ambience using Google Flow. The distribution includes [Three.js](play/three-LICENSE.txt) and [PDF.js](play/pdfjs-LICENSE.txt) under their respective licenses.
