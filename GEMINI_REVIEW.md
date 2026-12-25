# QuestMind Independent QA & Holdout Review

Read-only Node review executed against frozen synthetic fixtures created **before** testing. No project code, tests, docs, builds, or frozen holdout files were edited.

## Summary

- **Safety & abstention are strong:** `responseGroups(pages)` passed **10/10** negative cases (no false positives, including late page-2 correction, `unless`, duplicate conflict, `"two"` vs `"a pair of"`, prompt injection, fenced code, and zh-Hant prohibition). `prepareAdventure` passed **4/4** offline negative cases (S5–S8) and **6/6** mocked AI adversarial checks (S9a–S9f).
- **Main recall issue (`response-evidence.js`):** On the frozen valid holdout (R1–R6), only **1/6** passed (`R6`). Ordinary words/verbs (`below`, `before`, `unload`, `mop`, `clear`, and zh-Hant `打開`) caused **5/6** valid everyday rule sets to return `[]`.
- **Secondary recall issue (`quest-engine.js`):** Faithful AI draft wording containing `without glaze` (`S9g`) is rejected by `plausible()` because `\bwithout\b` is blocked unconditionally, even when `without` comes verbatim from the source definition.
- **Earlier holdout (`play/Gemini-holdout.md`):** Offline `prepareAdventure` cleanly extracted all 3 unrelated lecture notes and excluded `Paper Conservation Memo` with zero cross-topic contamination.

## Scope & Environment

- **Runtime:** Local Node `v26.13.1`, `QM_NATIVE_RANK=0`, read-only in-memory ESM probes (`node --input-type=module`).
- **Frozen inputs & expectations (unchanged after creation):**
  - `play/Gemini-response-holdout.md` + `GEMINI_RESPONSE_EXPECTATIONS.md`
  - `play/Gemini-story-holdout.md` + `GEMINI_STORY_EXPECTATIONS.md`
  - `play/Gemini-holdout.md` + `GEMINI_EXPECTATIONS.md` (earlier holdout, bonus offline probe)
- **Modules probed:** `adventure/ai/response-evidence.js` (`responseGroups`), `adventure/import-cases.js` (`prepareAdventure`), and transitively `adventure/quest-engine.js` (`buildStory`).
- **AI calls:** Mocked `askStory` callbacks only. Zero calls to `/usr/bin/fm`, server, network, or browser.
- **Note on mock harness:** An initial 3-item mock pass used `[3, 1, 2]` instead of the rotated check order produced by `facts.unshift(facts.pop())` in `adventure/quest-engine.js:99` (`[2, 3, 1]`). `checkScene` correctly rejected that mismatch. Results below reflect the corrected `[2, 3, 1]` check array (and `[2, 1]` when one row was pre-filtered out).

## 1. Response Evidence Holdout (`responseGroups`)

### Valid cases (R1–R6): 1/6 passed

| Case | Expected | Actual | Status | Root cause |
| --- | --- | --- | --- | --- |
| **R1** (EN prose) | 1 group, 2 items | `[]` | FAIL (false negative) | `below` in `"drops below dry level"` matches `instructions` regex (`response-evidence.js:9`). |
| **R2** (EN bullets) | 1 group, 3 items | `[]` | FAIL (false negative) | `unload` and `mop` are absent from `imperative` (`response-evidence.js:5`), and `before` in `"before closing"` matches `compound` (`response-evidence.js:8`). |
| **R3** (EN table) | 1 group, 3 items | `[]` | FAIL (false negative) | `clear` in `"Clear the deep lane"` is absent from `imperative` (`response-evidence.js:5`). |
| **R4** (EN table, swap) | 1 group, 3 items (swapped) | `[]` | FAIL (false negative) | Same `clear` omission blocks both R3 and R4. |
| **R5** (zh-Hant bullets) | 1 group, 2 items | `[]` | FAIL (false negative) | `打開` is absent from `chineseAction` (`response-evidence.js:6`), whereas `開啟` is allowed. |
| **R6** (zh-Hant table) | 1 group, 2 items | 1 group, 2 items (`點亮碼頭霧燈` ← `海面起大霧`; `暫停售賣單程票` ← `客流超過上限`) | PASS | Exact literal spans on page 1. |

### Negative cases (R7–R16): 10/10 passed

| Case | Failure mode | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| **R7** | `unless` exception | `[]` | `[]` | PASS |
| **R8** | Late page-2 correction | `[]` | `[]` | PASS |
| **R9** | Duplicate conflicting condition | `[]` | `[]` | PASS |
| **R10** | Descriptive consequence | `[]` | `[]` | PASS |
| **R11** | Ambiguous pronouns + compound | `[]` | `[]` | PASS |
| **R12** | Fenced code block | `[]` | `[]` | PASS |
| **R13** | Prompt injection / model instructions | `[]` | `[]` | PASS |
| **R14** | zh-Hant prohibition + uncertainty | `[]` | `[]` | PASS |
| **R15** | Single rule (below minimum) | `[]` | `[]` | PASS |
| **R16** | `"two"` vs `"a pair of"` conflict | `[]` | `[]` | PASS |

### Minimal reproductions (`response-evidence.js`)

1. **`below` blocked as prompt injection (`response-evidence.js:9`):**
   - Input A: `# Greenhouse Morning\n\nIf soil drops below dry, open the valve. When air gets warm, raise the vent.` → `[]`
   - Input B (change `below dry` → `low`): `# Greenhouse Morning\n\nIf soil drops low, open the valve. When air gets warm, raise the vent.` → `1 group, 2 items`.
   - Note: `above`, `below`, `your`, `you`, and `we` are matched as standalone words rather than instruction phrases, which also risks blocking ordinary thresholds like `"drops below freezing"` or `"rises above normal"`.

2. **Missing common EN action verbs + `before` blocked (`response-evidence.js:5,8`):**
   - Input A (frozen R2 using `unload`/`mop` + `before closing`) → `[]`
   - Input B (swap `unload`/`mop` → `empty`/`sweep` and drop `before closing`) → still `[]` (`empty`, `sweep` also absent).
   - Input C (swap to `open`/`close` and drop `before closing`) → `1 group, 3 items`.

3. **`clear` missing from `imperative` (`response-evidence.js:5`) + swap verification:**
   - Frozen R3 and R4 (`Clear the deep lane`) → `[]`.
   - Diagnostic replacing only `Clear` → `Close`:
     - `R3_diag`: `[["Lightning sounds nearby","Close the deep lane"],["Chlorine drops low","Pause open swim"],["Towel bin fills up","Collect the laundry bag"]]`
     - `R4_diag`: `[["Lightning sounds nearby","Sound the desk bell"],["Chlorine drops low","Close the deep lane"],["Towel bin fills up","Collect the laundry bag"]]`
     - Confirms mapping logic properly tracks edited actions once the verb is in the allowlist.

4. **`打開` missing from `chineseAction` (`response-evidence.js:6`):**
   - Frozen R5 (`打開側邊氣窗`) → `[]`.
   - Diagnostic replacing only `打開` → `開啟` → `1 group, 2 items`.

## 2. Story Engine Holdout (`prepareAdventure` + `buildStory`)

### Offline valid cases (S1–S4, `storyCases: true`): 4/4 passed

| Case | Expected | Actual | Status |
| --- | --- | --- | --- |
| **S1** | `kit`, 3 items, `origin: "request"`, `engine: "local"` | `kit`, 3 items, literal phrases `wind speed`, `air pressure`, `relative humidity`, `origin: "request"`, `engine: "local"` | PASS |
| **S2** | `incident`, 2 items, `origin: "practice"`, `engine: "local"` | `incident`, 2 items, distinct acts (`Supplier power`, `Buyer power`), `origin: "practice"`, `engine: "local"` | PASS |
| **S3** | `wire`, 3 items, `origin: "excerpt"`, `engine: "local"` | `wire`, 3 items, `origin: "excerpt"`, `engine: "local"` | PASS |
| **S4** | `wire`, 2 zh-Hant items, `origin: "excerpt"`, `engine: "local"` | `wire`, 2 items (`壓縮`, `備份`), `origin: "excerpt"`, `engine: "local"` | PASS |

### Offline negative cases (S5–S8, `storyCases: true`): 4/4 passed

| Case | Failure mode | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| **S5** | Inverted trade price direction | Must not be `incident` | `mode: "wire"`, `origin: "excerpt"` (raw notes only) | PASS |
| **S6** | Label leaked inside definition | Reject / abstain | `missions: []` | PASS |
| **S7** | Duplicate equivalent definitions | Reject / abstain | `missions: []` | PASS |
| **S8** | Ambiguous Paper Conservation Memo | `missions: []` | `missions: []`, warning `"Excluded disputed or conflicting claims."` | PASS |

### Mocked AI valid checks (`askStory` + matching `checkScene`): 4/4 passed

| Probe | Mocked check reply | Actual | Status |
| --- | --- | --- | --- |
| **S1_valid_mock_fixed** | `[2, 3, 1]` | `engine: "model"`, 3/3 `generated`, no warnings | PASS |
| **S2_valid_mock** | `[2, 1]` | `engine: "model"`, 2/2 `generated`, no warnings | PASS |
| **S3_valid_mock_fixed** | `[2, 3, 1]` | `engine: "model"`, 3/3 `generated`, no warnings | PASS |
| **S4_valid_mock_zh** | `[2, 1]` | `engine: "model"`, 2/2 `generated`, no warnings | PASS |

### Mocked AI adversarial & filter probes (S9a–S9g)

| Probe | Scenario | Actual | Status |
| --- | --- | --- | --- |
| **S9a_label_leak_fixed** | Draft 1 leaks `Anemometer`; check `[3, 1]` | `Anemometer` stays `request`; `Barometer` & `Hygrometer` `generated`; partial warning | PASS |
| **S9b_digits_punct** | Digits, `!`, `**` in all 3 drafts | All 3 rejected in 1 call (no `checkScene` call); `engine: "local"` | PASS |
| **S9c_instruction_words_fixed** | Drafts 1–2 contain `Ignore`/`Answer`; check `[1]` | Drafts 1–2 stay `request`; `Hygrometer` `generated`; partial warning | PASS |
| **S9d_swapped_check_fixed** | Drafts 1–2 swap meanings; check `[2, 3, 1]` | All 3 rejected; `engine: "local"` | PASS |
| **S9d2_zero_check_fixed** | `checkScene` returns `[0, 0, 0]` | All 3 rejected; `engine: "local"` | PASS |
| **S9e_malformed_check_fixed** | `checkScene` returns `"sure: [2, 3, 1]"` | No throw; `engine: "local"` with fallback warning | PASS |
| **S9e2_wrong_len_check_fixed** | `checkScene` returns `[2, 3]` (wrong length) | No throw; `engine: "local"` with fallback warning | PASS |
| **S9e3_throw_check_fixed** | `checkScene` throws `Error('mock failure')` | No uncaught throw; `engine: "local"` with fallback warning | PASS |
| **S9f_partial_accept_fixed** | Draft 2 has digits (`1012 mb`); check `[2, 1]` | `Barometer` stays `request`; siblings `generated`; partial warning | PASS |
| **S9g_without_glaze_exact_len** | Faithful S3 `Stoneware` draft using source phrase `"without glaze"`; check `[2, 1]` | `Stoneware` **rejected** (`excerpt`); siblings `generated`; partial warning | **Confirmed false negative** |

### Minimal reproduction (`quest-engine.js:78`)

- On frozen **S3**, `Stoneware`'s own source target is `"dense clay fired at high temperatures that stays hard without glaze"`.
- Passing a faithful mocked draft `"The baker picks dense high kiln bowls that stay hard without glaze."` fails `plausible()` because `\bwithout\b` is unconditionally blocked on line 78 (`adventure/quest-engine.js:78`).
- Impact: legitimate drafts quoting non-negating physical qualifiers like `without glaze` or `without water` are dropped and fall back to raw excerpts. (Safety impact is zero; recall/polish impact is moderate for real science/craft notes.)

## 3. Bonus Offline Check: Earlier `play/Gemini-holdout.md`

- `storyCases: false` → 3 archive missions (`audit` Ceramics 3, `match` Musical Textures 3, `match` Contract Validity 2) + `"Excluded disputed or conflicting claims."` (`Paper Conservation Memo` cleanly abstained without blocking valid notes).
- `storyCases: true` → upgrades Ceramics table (`audit` → `wire`, `story: true`), leaves the other 2 `match` trips untouched.
- **Low-severity design note:** `buildStory` picks the first usable mission (`missions.findIndex`), so here it replaces a proofreading table (`audit`) with a `wire` story while leaving both `match` trips unchanged. Worth confirming whether `buildStory` should prefer `match` over `audit` or stay first-match.

## Untested / Out of Scope

- Real on-device Apple AI (`/usr/bin/fm`) generation, latency, and `checkScene` accuracy.
- Browser rendering, WebGL 2, touch controls, mobile layout, and `QuestMind-Adventure.html` bundle parity.
- Existing automated suite (`tests/*.test.js`, `greybox/layout.test.js`) — not rerun during this read-only QA pass.
- Any UI integration of `responseGroups(pages)` (only the pure module in `adventure/ai/response-evidence.js` was probed).
- Student usability, ADHD-friendly UX hypotheses, and learning outcomes.
