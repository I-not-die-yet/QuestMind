# AI inference trace · 27 December 2026

**What changed when we enabled the model?** In one test, the same three definitions led to a different game. In another, the same newspaper layout went from covering costs to missing the bill by $10. Both outcomes can be inspected without a Mac.

We used synthetic notes with the game code in `582441c`. The tables separate live model replies, actions the game accepted, and an offline replay. Replies below omit trailing whitespace. These are individual examples, not an accuracy benchmark. [Browser setup and file hashes](VERIFICATION.md) · [Decision logic](ARCHITECTURE.md)

## 1. Same definitions, different activity

We called [prepareAdventure](adventure/import-cases.js) twice per input with story activities enabled. First we used local rules. Then we connected only `askRoute` to Apple’s on-device model. Each call used the [router’s own prompt](adventure/gameplay-router.js) and the same `fm respond --model system --greedy --no-stream` invocation as [the server](server.mjs). This isolated the router from ranking and story writing. It was a module test, separate from the browser runs below.

| Notes | Local choice | Live reply | Accepted activity | Player action |
| --- | --- | --- | --- | --- |
| Coastal geography | Label drawers | `1` | Label drawers | Match a strait to its description at the Academy. |
| Material properties | Edit reports | `2` | **Proofread** | Turn a heading wheel and stamp a proof at the Castle. |
| ICT | Edit reports | `3` | Edit reports | Restore a missing headline at the Castle. |

For each pair of runs, the terms, meanings, source quotations and solution IDs compared equal. Only the materials set changed activity. The router prompt names material properties as an example of a comparison task. This demonstrates how a guided choice reaches the game. It does not test generalisation to unfamiliar subjects. The other two runs show why the final screen alone cannot establish model participation.

<details>
<summary>Exact router inputs · each block was imported separately</summary>

```text
Cove: a sheltered inlet.
Strait: a narrow waterway between larger bodies of water.
Cape: a pointed headland.
```

```text
Transparency: the ability to let light pass through.
Elasticity: the ability to return to the original shape after stretching.
Conductivity: the ability to carry an electric current.
```

```text
Compression: reduces file size to save storage space.
Backup: keeps another copy to recover lost data.
Encryption: protects data from unauthorised access.
```

</details>

To try these notes in the game, paste one block into **Create My Adventure** with **Pick games to fit my notes** enabled. Select **Preview missions → How it works**. The full app may also select evidence or draft reports. A fresh model run may choose differently.

## 2. Which newspaper layout pays the printer?

In Chrome, we imported [Harbour-studio.md](play/Harbour-studio.md) through the local Mac server and again from the offline HTML. The source explains that advertisers pay to reach readers. It gives no prices or buyer counts.

The three model calls share the `missions` request type. The labels below describe their roles in the [import sequence](adventure/quests.js). Both the file upload and the built-in Mixed notes run recorded these responses.

| Local endpoint | Captured result | How to interpret it |
| --- | --- | --- |
| `/rank` | 3 rows × 2 scores | The browser recorded the dimensions of the similarity matrix. |
| `/ask` | `{"group":1}` | Group selection response, separate from the later gameplay choices. |
| `/ask` | `[2,3,5]` | The [campaign validator](adventure/ai/business.js) accepted event IDs for advertising, freemium and cross-subsidy. |
| `/ask` | `1` | The geography group used **Label drawers**. [See the decision](docs/screenshots/geo-trace.jpg) and [the clue](docs/screenshots/geo-strait.jpg). |

The first event ID, `2`, selects festival sponsors. [Game rules](adventure/startup.js) give this offer one buyer. The local campaign opens with pier shops and two buyers. The player has three slots and must cover printing while keeping at least 950 readers.

| First edition | Placements | Income | Bill | Margin | Readers |
| --- | --- | ---: | ---: | ---: | ---: |
| [Offline](docs/screenshots/offpost-paper.jpg) | Ad, ad, free news | $70 | $65 | +$5 | 990 |
| [Live selection](docs/screenshots/post-paper.jpg) | Ad, ad, free news | $35 | $45 | −$10 | 990 |
| Retry on the same offer | Ad, Pro tools, free news | $49 | $45 | +$4 | 1,000 |

The second ad had no buyer. Pro tools earned $14 from a different source. All figures are simulated. The model selected an offer, and the game applied its buyer limit and costs.

### Replay the arithmetic without Apple AI

Run this from the repository root in a POSIX shell with recent Node.js. The snippet supplies the recorded campaign reply to the real importer. It makes no model or network calls. It checks the consequence of the selection, independently of inference.

```sh
node --input-type=module <<'NODE'
import {readFileSync} from 'node:fs'
import {prepareAdventure} from './adventure/import-cases.js'
import {newPost, edition} from './adventure/startup.js'

const notes = readFileSync('play/Harbour-studio.md', 'utf8')
const original = ['ads', 'ads', 'news']
const revised = ['ads', 'pro', 'news']
for (const [label, pick, slots] of [
  ['Offline', undefined, original],
  ['Replay', () => '[2,3,5]', original],
  ['Retry', () => '[2,3,5]', revised]
]) {
  const run = await prepareAdventure([notes], {storyCases: true, askStory: pick})
  const post = run.missions.find(m => m.mode === 'startup')
  const d = edition(post, {...newPost(), slots})
  console.log(label, d.income, d.bill, d.income - d.bill, d.readers, d.ok)
}
NODE
```

Expected columns are run, income, bill, margin, readers and success.

```text
Offline 70 65 5 990 true
Replay 35 45 -10 990 false
Retry 49 45 4 1000 true
```

## 3. A valid selection and a rejected plan

We pasted the [five-line example](VERIFICATION.md#additional-live-selection-check) in Chrome. Two food chains and two storage examples competed for selection. A discount on the same page exercised a separate planner.

| Request | Captured result | Accepted outcome |
| --- | --- | --- |
| Field ranking | 2 × 4 scores | Two queries over four passages. |
| Field selection | `{"forest":1,"academy":3}` | The [field selector](adventure/ai/field.js) accepted Grass → Rabbit → Fox and RAM/HDD. |
| Maths ranking | 4 × 1 scores | Four queries over one passage. There was no competing discount to reorder. |
| Maths plan | `[{"evidence":0,"mode":"sale","misconception":"saving_vs_total","story":"sale"}]` | The [planner](adventure/ai/index.js) uses IDs starting at 1. It rejected 0 and kept the local sale exercise. |

All four requests returned HTTP 200. The invalid plan shows why the preview reports the decision the game used. The rank logs retained row lengths only, so they cannot establish how much similarity affected a selection.

**Control.** [Field-notes.pdf](play/Field-notes.pdf) contains one clear example for Fern and one for Byte. Chrome recorded no ranking or generation requests for that import even with Apple AI enabled. The two missions in the film can be played offline.
