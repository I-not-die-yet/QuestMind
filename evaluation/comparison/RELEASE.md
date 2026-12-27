# Release decision and limits

The preplanned V2 comparison remains intact. On development, the new scene prompt produced six accepted reports and no editorial passes. It overused names and settings, sometimes moved the action into another domain, and one writing request failed. We rejected this candidate.

Before grading or viewing the separate test outputs we made a third, conservative change using only development results. We had already seen the new source notes at this point. Treat this as a follow-up analysis on the same runs. The input set is no longer a fully concealed holdout for the release.

The release uses the V1 writing and rematching requests unchanged, then screens accepted English reports. It checks obvious variants of single-word answers and definitions retained in order with extra words inserted. Longer clues must retain additional content, including a link to the object when a location or material could otherwise explain the overlap. These are language heuristics. They can drop a good paraphrase or leave a weak application. An individual rejected report retains the source clue. No prompt receives examples from the evaluation set.

We use the same V1 service replies per input and verify the hash and order of **every** request. Report the number of useful cards kept, weak cards still admitted, and good cards lost. A filter can only remove reports. The primary coverage measure can therefore stay level or fall. The capture also records actual V1 and V2 time. No fresh release latency is inferred from a replay. Judge all new reports without a version column and publish the candidate data even if the release performs worse.

Use the first qualifying release card in input order for the browser check. Describe what happens to the original quote on a wrong answer and retry. If none qualify, omit the illustration.
