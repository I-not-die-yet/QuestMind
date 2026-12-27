# Release checks · 27 December 2026

The browser checks used the committed standalone file in Chrome and the same bytes served at `/adventure` by `node server.mjs --play` on a Mac. We used fresh sessions, bundled samples and synthetic text. External web requests from the test page were blocked. File-mode checks used an offline browser context.

| File | SHA-256 |
| --- | --- |
| `QuestMind-Adventure.html` | `bf010ae7843d0147e0f38fdc0c59b1ae99dd8da4bfe1207bfe58be96033c0aa3` |
| `server.mjs` | `842bac966104650af8020d22343cd534903fabb253385a1880777092ad62342e` |

## Local tests

`node --test tests/*.test.js greybox/layout.test.js` on Node.js 26.13.1 passed 259 tests with no skips or failures. These include simulated model responses. We checked the packaged HTML directly. A clean dependency install and rebuild were outside this final check.

## Browser observations

| Input | Live Mac service | Standalone HTML |
| --- | --- | --- |
| [Field-notes.pdf](play/Field-notes.pdf) | Both pages matched locally without a model request. The embedded movie advanced in Chrome. Fern awarded the ecology star. Saving to RAM failed the blackout test. Correcting storage to SSD and keeping RAM for working memory led to Byte's star. A first-try practice answer cleared the missed step. | Same playback, two stars and practice result, with no service requests. |
| Built-in Mixed notes | A real model response chose Label drawers. The numbered procedure used local rules. Matched Cove, Strait and Cape for the Archivist star. | Local rules chose the same drawer game. Completed all three labels with no service requests. |
| [Harbour-studio.md](play/Harbour-studio.md) | The model selected the festival sponsor offer. Two ads and Free news left $10 unpaid. One ad, Pro tools and Free news left $4 after printing. | The pier shops bought both ads. Two ads and Free news left $5 after printing. |

The newspaper check covers the first edition. Results depend on the selected offer. The screenshots below show the model's role and the actual clue on the geography route.

| Source and selected activity | Player action |
| --- | --- |
| ![How it works shows the Cove excerpt and Apple AI selection](docs/screenshots/geo-trace.jpg) | ![Matching the narrow waterway clue to Strait](docs/screenshots/geo-strait.jpg) |

## Additional live selection check

Paste this example in a fresh Mac session with Apple AI enabled.

```text
Food chain: Grass -> Rabbit -> Fox

Food chain: Wheat -> Mouse -> Owl

RAM is volatile. HDD is nonvolatile.

RAM is volatile. An SSD is nonvolatile.

A $50 bag is 10% off.
```

The native ranker returned a 2 × 4 matrix of similarities for the field task. Apple's local model selected the rabbit chain and RAM/HDD. The maths planner returned an out-of-range evidence ID and the preview retained a local price exercise. This distinguishes a successful request from a decision the game actually accepted.

## Playback regression

The original server policy blocked the embedded Biology clip and the illustrated fallback appeared. The server now allows same-origin and data URL media. We repeated the field route and observed the movie advance beyond one second without a media error in both modes. Script restrictions were unchanged.

These checks cover specific desktop paths. They do not establish model accuracy on arbitrary lecture notes, universal Mac support, classroom outcomes or physical phone compatibility.
