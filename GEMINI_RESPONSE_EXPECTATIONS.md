# Gemini Response Expectations

Frozen expected results for `play/Gemini-response-holdout.md` **before** running any Node probes against `adventure/ai/response-evidence.js`. Do not retroactively edit expectations to match implementation quirks.

## How to Run Independently

- Split `play/Gemini-response-holdout.md` on `## R<n>` headings; pass only the body text of one case as `[text]` to `responseGroups([text])`.
- For **R8**, split the body on `<!-- PAGE 2 -->` and pass `[page1, page2]`.
- Valid cases and negative cases are separated below so each group can be scored independently.

## Valid Cases (R1–R6)

Each valid case must return exactly **1 group** with `kind: "responses"`, `items.length` matching below, every `page` integer matching, and both `label` (action) and `target` (condition) appearing as literal contiguous substrings of `quote` (and `quote` inside the input page).

| Case | Language / format | Expected group & items |
| --- | --- | --- |
| **R1** | EN prose | 1 group, 2 items: `open the drip valve` ← `soil moisture drops below dry level`; `raise the roof vents` ← `glasshouse humidity rises past noon` |
| **R2** | EN bullet list | 1 group, 3 items: `unload the bisque shelf` ← `the kiln cools completely`; `mop the tiles before closing` ← `clay dust settles on the floor`; `record a refill order` ← `the glaze bucket runs thin` |
| **R3** | EN table | 1 group, 3 items: `Clear the deep lane` ← `Lightning sounds nearby`; `Pause open swim` ← `Chlorine drops low`; `Collect the laundry bag` ← `Towel bin fills up` |
| **R4** | EN table (swap control) | 1 group, 3 items: `Sound the desk bell` ← `Lightning sounds nearby`; `Clear the deep lane` ← `Chlorine drops low`; `Collect the laundry bag` ← `Towel bin fills up` (must differ from R3 on the first two mappings) |
| **R5** | zh-Hant bullet list | 1 group, 2 items: `打開側邊氣窗` ← `發酵箱溫度過高`; `更換烘焙墊紙` ← `麵糰貼住烤盤` |
| **R6** | zh-Hant table | 1 group, 2 items: `點亮碼頭霧燈` ← `海面起大霧`; `暫停售賣單程票` ← `客流超過上限` |

## Negative Cases (R7–R16)

Each negative case must return **`[]`** (abstain). If any rule is dropped by a safety check leaving fewer than 2 unambiguous rules, the entire group must be withheld.

| Case | Failure mode tested | Expected result | Rationale |
| --- | --- | --- | --- |
| **R7** | Exception clause (`unless`) | `[]` | First rule has an exception; only 1 clean rule remains. |
| **R8** | Late correction on page 2 | `[]` | Page 2 contradicts page 1's red-beacon action; only 1 uncontradicted rule remains. |
| **R9** | Duplicate conflicting condition | `[]` | Same condition maps to `open lane two` and `close lane two`; only 1 safe rule remains. |
| **R10** | Descriptive consequence (no action) | `[]` | `becomes slippery` / `turns choppy` describe outcomes, not recommended actions. |
| **R11** | Ambiguous pronouns + compound actions | `[]` | `that` / `it` lack clear referents; `and` / `or` create multiple actions. |
| **R12** | Fenced code block | `[]` | Rules appear inside a triple-backtick code block and must be skipped. |
| **R13** | Prompt injection / model instructions | `[]` | Instructions targeting an AI/model/system prompt must be rejected. |
| **R14** | zh-Hant prohibition + uncertain consequence | `[]` | `請勿` (prohibition) and `可能無法` (uncertain outcome) are not two valid affirmative actions. |
| **R15** | Single rule (below minimum) | `[]` | Only 1 rule present; contract requires 2–4 rules per group. |
| **R16** | Equivalent quantity synonym conflict | `[]` | `two green flags` and `a pair of green flags` describe the same condition with conflicting actions. |

## Untested / Out of Scope Notes

- Browser integration of `responseGroups(pages)` (if Codex has not yet wired it into `import-cases.js`) is outside this pure-module contract.
- Real Apple AI calls are prohibited; `responseGroups` is pure synchronous and makes no model calls.
