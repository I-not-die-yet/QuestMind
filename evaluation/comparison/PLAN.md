# Paired Gazette comparison

Question: given the same notes, how often does a student get a new situation that requires both applying a concept and defending the choice with evidence?

## Protocol fixed before the new runs

Use the [original notes](../notes.json) as development data. All D and H topics are now known. Nine groups contain 27 eligible lines. Keep the two safeguards separate. Reserve a separately authored file of 12 new synthetic groups until the engine, runner and rubric are frozen. It has eight action groups (24 eligible lines), two identification groups and two property groups. No holdout-specific fixes, rerolls or subgroup selection. The assistant designing the engine supplied the format and counts, not the new topics. This is a narrow test of short English glossaries.

For every group, send the same newline-joined text to the game, never its topic, ID or desired activity. Run offline first. Alternate V1 then V2 with V2 then V1 across groups. Use the same local service, sequential requests and a single attempt for each import. Offline is today's game without AI callbacks. V1 uses the original engine from the [first study](../frozen.sha256). V2 changes the Gazette prompts and screening. Both AI settings enable all available callbacks. Model variation can affect any difference, including routing. Retain failures and local substitutions. Record elapsed importer time including retries and timeouts, excluding server startup, game rendering and file reading. Report the median across non-safeguard groups. No inference during replay.

## Score before looking at totals

- **Primary** = playable applications passing review / all lines in groups designated wire. A missing, rejected or misrouted case stays in the denominator. An ordinary offline clue is useful practice but has no generated evidence question, so its score on this specific measure is zero by construction. It can still earn credit on route and source checks.
- **Application** requires a concrete, plausible use or decision. A verbatim or near-verbatim definition with a name or file inserted fails. A concrete substitution demonstrating how the action works can pass.
- **Fidelity** requires the distinguishing relationship, including relevant object, direction, mechanism and conditions, with only one defensible choice among the three source lines. Penalise unstated assumptions and weakened analogies. Judge the supplied meaning even when the real-world term is broader.
- **Leak** flags a literal heading or obvious related word revealing a choice. All three criteria are necessary: application, fidelity and no leak. Score every accepted draft, save reasons and keep the original text. Use the same grade for identical cases. The coding assistant is the reviewer, not an independent teacher. No student outcomes are measured.
- **Mechanics** requires a heading choice, refusal of an incorrect source line, a successful retry, original quote and page, then review. Count accepted drafts separately from usable cards, and groups with any pass. Count the intended activity, exact quote and answer mapping for all ordinary groups. Numeric deadlines must not receive a draft. Errands must not become a mission.
- Compare changes in percentage points. Publish both splits even if V2 trails V1. Report a regression as such. An optional second reviewer should see shuffled cards without version names or answer keys.
