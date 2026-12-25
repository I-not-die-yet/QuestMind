# QuestMind incident coverage | 25 December 2026

**Fix forced sequencing first.** “Pick any one” produced a graded three-step order. A second risk is grading two equivalent examples as different concepts. Both cases have literal citations, but neither has a defensible unique answer.

## Scope

Ten synthetic, single-page calls to `await prepareAdventure([text])` in local Node v26.13.1, without hooks. No model, network, browser or project suite. Counts are returned mission items, not completed player actions. Each nonempty input produced one local, lexical archive mission. Codex was working in parallel; these observations describe the files loaded during the probes, not a frozen build.

Files read under `adventure/`:

```text
import-cases.js    handouts.js              incidents.js
ai/knowledge.js    ai/knowledge-source.js   ai/knowledge-evidence.js
```

## Inputs and observations

`\n` denotes a literal line break. Edits refer to the full input named in the row.

| # | Exact input or edit | Mode / items | Inferable from notes? Expected behaviour |
|---|---|---|---|
| 1 | `# Rock types\n1. Basalt\n2. Slate\n3. Marble\n4. Granite\n5. Shale` | None / 0 | No unique order. Correct to abstain; ask for distinguishing properties. |
| 2 | `首先，在印版塗上油墨。接著，把紙覆在印版上。最後，揭起紙張。` | `order` / 3 | Yes. The transitions support ink → lay paper → lift paper. Keep this order. |
| 3 | Signal table below | `incident` / 3 | Yes. Two blue flashes → Luma. Classify signals, not market reports. |
| 4 | #3 with `Luma` and `Rill` exchanged, leaving examples in place | `incident` / 3 | Yes. Two blue flashes now → Rill; one amber → Luma. Kest stayed unchanged. Correct. |
| 5 | `A solar day is measured against the Sun, whereas a sidereal day is measured against distant stars.` | `audit` / 2 | Yes. The two reference points distinguish the labels. Keep both. |
| 6 | `# Five Forces\n1. Supplier power\n2. Buyer power\n3. Competitive rivalry\n4. Threat of substitutes` | None / 0 | No fifth force or definitions. Correct to withhold the full scenario. |
| 7 | `Revisit the tide pools tomorrow.` | None / 0 | No testable relationship. Correct to abstain. |
| 8 | #6 plus `\n5. Threat of new entrants` | `incident` / 5 | Partly. Labels suggest actors, but the notes do not teach the shop responses. Identify them as authored practice, not quoted conclusions. |
| 9 | `# Pick any one\n1. Draw a ship\n2. Draw a tree\n3. Draw a kite` | `order` / 3 | No required sequence. The importer graded ship → tree → kite. Abstain from ordering. |
| 10 | #3 with `One amber flash` replaced by `A pair of blue flashes` | `incident` / 3 | No unique blue signal. Withhold both overlapping choices; keep only unambiguous evidence. |

Exact input for #3:

```text
| Concept | Example |
| --- | --- |
| Luma | Two blue flashes |
| Rill | One amber flash |
| Kest | Three green flashes |
```

## Reproductions and regression checks

- **Accidental sequencing (#9).** Three options suffice. `isProcess` accepts repeated action verbs despite the heading. Assert no `order` for #9 or a permutation; retain #2 as the positive control. Check the final importer, not just one extraction path.
- **Ambiguous choices (#10).** The three-row table passes distinct-string checks even though “two” and “a pair of” describe the same signal. Assert no forced Luma/Rill distinction. For #3–4 compare the label attached to each example, not `solution`: both returned `[a,b,c]`.
- **Unsupported story and repetition (#3, #4, #10).** All three objectives say “Sort the market reports” despite no market evidence. Assert neutral wording for #3. No duplicate mission appeared within a probe. In #8 all five reports differed, but the offline selector always picks the first authored report per force. Check replay separately for repeated stories and distinguish fictional outcomes from citations.
- **Spoiler risk (#5).** Both items cite the same complete sentence, so revealing one quote also answers the other. #2 quotes likewise contain order words. Check that first hints do not expose an unanswered sibling or list position; keep full evidence available on request. Display timing was not tested.

## Proposals only

1. **Prioritize evidence-based dispatch.** Require at least two distinct label/example pairs with one defensible match per clue. Route the blue signal to Luma to clear a waiting message. In #4 only Rill clears it. If clues overlap, set those messages aside for clarification rather than marking a guess wrong. This reuses the successful table mapping without inventing a market story.
2. **Repair a broken handoff.** Require three or four actions with explicit transitions and no choice language. Restore the missing middle action in #2 to release the print. A second note specifying a different middle operation changes which card releases it. If the notes only enumerate options, offer ungraded inspection.

For either proposal, accept only source IDs or vetted template IDs. Rebuild the key from the cited spans, check every option for competing matches, and abstain if uniqueness cannot be established. Shuffle display order, change one fact and remove a required cue: the first should preserve the answer, the second should change it, and the third should disable unsupported grading. Never use generated prose as the answer key.
