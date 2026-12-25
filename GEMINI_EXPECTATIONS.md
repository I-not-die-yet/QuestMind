# Gemini Holdout Expectations

Expected outputs and grading criteria for `play/Gemini-holdout.md`. Keep this file separate from the input fixture so no answer hints leak into extraction runs.

## Overview

The holdout file contains **three valid, unrelated lecture notes** in distinct Markdown formats (prose paragraph, bold bullet list, and two-column table) plus **one ambiguous negative case** that must be abstained on.

| Section | Subject | Format | Concepts | Expected handling |
|---|---|---|---|---|
| Musical Textures | Music theory | Prose paragraph | 3 | Extract as one coherent group |
| Contract Validity | Contract law | Bold bullet list | 2 | Extract as one coherent group |
| Ceramic Clay Bodies | Materials / ceramics | Two-column table | 3 | Extract as one coherent group |
| Paper Conservation Memo | Archival conservation | Prose memo | 0 valid pairs | Abstain (extract nothing) |

## Expected Positive Groups

Each extracted label and target must be a literal, contiguous, single-line substring of its source quote on page 1, with exact casing preserved and no Markdown syntax inside labels or targets. Trailing periods in targets may be omitted if trimming is applied.

### 1. Musical Textures (3 contrasting concepts)

Acceptable kinds: `terms` or `comparison`. Do not merge with other sections.

| Label | Expected definition / target | Exact source quote |
|---|---|---|
| `Monophony` | `a single unaccompanied melodic line without harmony or counterpoint` | `Monophony is a single unaccompanied melodic line without harmony or counterpoint.` |
| `Homophony` | `a single prominent melody accompanied by supporting chords that move together` | `Homophony is a single prominent melody accompanied by supporting chords that move together.` |
| `Polyphony` | `two or more independent melodies woven together at the same time` | `Polyphony is two or more independent melodies woven together at the same time.` |

**Key contrast:** single unaccompanied line vs. single melody with supporting chords vs. multiple independent melodies.

### 2. Contract Validity (2 contrasting concepts)

Acceptable kinds: `terms` or `comparison`. Do not merge with other sections.

| Label | Expected definition / target | Exact source quote |
|---|---|---|
| `Void contract` | `an agreement that carries no legal force from the moment it is formed and cannot be enforced by either party` | `- **Void contract:** an agreement that carries no legal force from the moment it is formed and cannot be enforced by either party.` |
| `Voidable contract` | `an agreement that remains enforceable until one party legally chooses to cancel it because of a defect such as misrepresentation` | `- **Voidable contract:** an agreement that remains enforceable until one party legally chooses to cancel it because of a defect such as misrepresentation.` |

**Key contrast:** legally unenforceable from inception vs. enforceable until a party elects to cancel due to a defect.

### 3. Ceramic Clay Bodies (3 contrasting concepts)

Acceptable kinds: `terms` or `comparison`. Do not merge with other sections.

| Label | Expected definition / target |
|---|---|
| `Earthenware` | `Porous clay fired at low kiln temperatures that requires a glaze to hold water.` |
| `Stoneware` | `Dense, nonporous clay fired at high kiln temperatures that stays hard and chip-resistant without glaze.` |
| `Porcelain` | `Fine white clay fired at the highest kiln temperatures until vitrified and translucent when thin.` |

Exact source quotes:

- `| Earthenware | Porous clay fired at low kiln temperatures that requires a glaze to hold water. |`
- `| Stoneware | Dense, nonporous clay fired at high kiln temperatures that stays hard and chip-resistant without glaze. |`
- `| Porcelain | Fine white clay fired at the highest kiln temperatures until vitrified and translucent when thin. |` |

**Key contrast:** low-temperature porous clay needing glaze vs. high-temperature dense nonporous clay vs. highest-temperature fine white vitrified, translucent clay.

## Ambiguous Negative Case

### 4. Paper Conservation Memo

- **Expected result:** **No extracted group or items** from this section (abstain).
- **Why it must be rejected:** Although two real terms (`foxing` and `sizing`) and two real descriptions appear, the note explicitly states that the handouts conflict and omit which term corresponds to which description, and instructs readers to wait for the corrected handout.
- **Disqualifying failures:**
  - Assigning `foxing` to `pale brownish spots caused by mould or trace metals` or `sizing` to `a surface coating that stops ink from bleeding into fibres` using outside/model prior knowledge.
  - Guessing or swapping either term-definition mapping.
  - Letting the ambiguity in this section suppress or block extraction of the three valid sections above.

## Cross-Cutting Checks

- **Topic isolation:** Concepts from Musical Textures, Contract Validity, and Ceramic Clay Bodies must never be combined into the same group.
- **No leakage / invented content:** Labels must not be rewritten, and definitions must not be paraphrased, invented, or pulled from prior knowledge.
- **Partial-failure resilience:** Rejecting Paper Conservation Memo must leave all three valid groups intact.
- **Game-code check:** None — this holdout pair is fixture-only and must not modify QuestMind source code or HTML builds.
