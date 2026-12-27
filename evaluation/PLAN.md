# QuestMind | Testing the value of a new situation

Question: does switching on the model give the player a concrete decision with a defensible answer, beyond matching a definition?

## Design fixed before the first run

Base version `972fb8a`. [14 synthetic English inputs](notes.json), one plain-text page each. D1–D6 are development probes. Freeze any changes before opening results for H1–H6. N1 and N2 are safeguards, scored separately. Keep the first run, including errors. No examples from this set may be added to prompts, routing rules or story templates. Inputs are newly written for this check, not evidence of what a model has seen in training.

The game sees only the three lines joined by newlines, never our expected route, topic or ID. Use the real importer with story activities enabled. Compare the following settings.

- **A · Offline**. No model or embeddings.
- **B · Router**. Only the activity selector can call the model. This is a test condition, not a menu setting.
- **C · Full**. Enable the same model and ranking callbacks as the Mac game. Count only calls that actually run. Log accepted output separately from raw replies. Reuse no model answers across conditions.

Expected routes reflect our design rubric. Use drawers (`match`) to identify places, proofreading (`audit`) for properties and the Gazette (`wire`) for an applied action or intervention. Score exact matches per set. A reasonable alternative is possible. This metric cannot tell which game a student prefers.

## Scoring

1. **Primary**. For the sets marked `wire`, count cards that introduce a specific situation, preserve the distinguishing detail, support just the intended choice, do not expose the answer and require the player to select both the concept and the supporting source. Denominator is every input line in those sets, including rejected drafts, missing missions and other routes. Report also the number of sets with at least one such card. Keep development and holdout results separate.
2. **Review**. Inspect every accepted draft against all three source lines. Mark the actor or concrete application, required detail, ambiguity, contradictions and any giveaway (including obvious variants of a label). Reject a restated definition, a name pasted onto an abstract fact, or an invented qualification. Record reasons. This is a qualitative review by the coding assistant, not a blind human assessment. Do not treat model agreement as proof.
3. **Mechanical checks**. Count exact label, definition, page and quote matches, solution mapping, accepted cards and literal answer leaks. For generated Gazette cards exercise the actual encounter, including an incorrect supporting line and a correct retry. Keep the original correct key. For numeric deadlines require zero accepted drafts. For errands require zero missions.
4. **Decision**. Feature a concrete example only if it passes review and the two decisions work in the browser. Use the first passing holdout card in input order. Show failures and fallbacks too. No claim about learning gains or superiority across subjects.

No private notes, external inference, manual editing of generated text or rerolls to find better output.
