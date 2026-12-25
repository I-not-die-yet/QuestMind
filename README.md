# QuestMind · Little Harbour

When fog covers the harbour, should the ferry crew light the pier lamps or ring a bell? **Your notes decide.**

QuestMind turns supported study material into short 3D investigations. It is designed for secondary students who lose their place in long revision sheets. A resident gives one objective at a time. Students can inspect the source, try again after a mistake and revisit the case in the Detective Notebook.

![QuestMind Little Harbour title screen](docs/screenshots/01-title-screen.png)

## Play offline

1. On GitHub, choose **Code → Download ZIP** and extract the archive. Open **QuestMind-Adventure.html** on your computer in a recent Chrome browser with WebGL 2 enabled. The GitHub file preview only shows source.
2. Choose **Create My Adventure → Island signals**. Keep **Turn definitions and rules into missions** checked.
3. Replace `light the pier lamps` with `ring the fog bell`. Select **Create my cases → Inspect the evidence** and check the fog rule.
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

Paste up to 15,000 characters or choose a TXT, Markdown or selectable-text PDF file up to 12 MB. PDFs may have up to 40 pages. Scans need text extraction first. For traditional review activities, turn off the story option and try [Field-trip.md](play/Field-trip.md).

## What AI does

**Offline** — Browser code extracts evidence, selects a supported activity and checks answers. The world, game mechanics and practice choices are authored. The separate [Five Forces activity](play/Market-notes.md) uses prepared situations.

**Optional on-device mode** — On a compatible Mac with Node.js and a working Apple `/usr/bin/fm`, run `npm start` in the extracted folder and visit [Little Harbour locally](http://127.0.0.1:4178/adventure). Check **Play settings → Use Apple AI when available**. The option defaults to on for a new local-server session. The server can help select evidence and draft reports. Look at the preview to see which drafts passed. If a draft fails, that card keeps its local text.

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

## Screenshots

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
