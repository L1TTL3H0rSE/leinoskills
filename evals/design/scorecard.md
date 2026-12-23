# Design comparison record · v1

Copy this form outside the package. Use one record per case and variant. Keep the variant mapping hidden from the owner until they have compared the rendered results.

| Setup | Record |
| --- | --- |
| Case, version, run ID and anonymous variant | |
| Question and single changed variable | |
| Model, reasoning effort, host, active instructions and skill revisions actually read | |
| Input and candidate fingerprints, allowed material per role, any exposure or hints | |
| Environment, viewport, language, interaction method and data state | |
| D0, D1, frozen reviewer input and original report locations, as applicable | |

## Author

Use one row per applicable check. **Pass** requires observed success, **fail** a demonstrated mismatch, **open** a missing observation. Mark **N/A** only for an inapplicable path and explain why. Keep open checks in the denominator of applicable checks. Separate original defects from regressions in a change request.

| Check | D0 | D1 | Reproduction, expected vs observed, artifact or frame | Impact |
| --- | --- | --- | --- | --- |
| | | | | |

Classify impact as **blocking** for an impossible task, wrong outcome or lost data, **friction** for a recoverable obstacle, or **preference** for a subjective choice. Record the owner's acceptance, required changes and visual preference separately. A preferred style cannot compensate for a wrong result.

## Reviewer

Build the reference list from the frozen candidate and assessor observations before reading the report. Record one issue per distinct cause and operation. Merge restatements across sizes. Reproduce new claims and add confirmed discoveries to the common reference for all variants before comparing them. Exclude unconfirmed hypotheses from both hits and errors.

| Issue or protected behavior | Observed condition and evidence | Impact | Verdict | What the proposed change would do | Verification step |
| --- | --- | --- | --- | --- | --- |
| | | | | | |

- Record **hit** or **miss** per confirmed issue. A hit identifies the affected state, problem and user impact. Flag a hit separately if it has no usable acceptance check or disappears from the final report and its linked findings.
- Record **false alarm** for a disproven claim and **harmful change** for advice that would remove a required capability. A valid diagnosis can still have a harmful remedy. Count distinct issues, not comments. State whether the remedy was tried or only assessed.
- Report hits / confirmed issues by impact, plus counts of false alarms, harmful changes, unverified claims and assisted discoveries. With no confirmed issues, recall is undefined. Never reward the number of suggestions.

## Cost and decision

| Role / phase | Elapsed time | Final input context | Images delivered / unique | Repeated work and reason |
| --- | --- | --- | --- | --- |
| | | | | |

Use observed measurements or mark them unknown. Count identical image content once for the unique column. Distinguish delivery from actual visual observations. Context snapshots overlap, so do not sum them as consumption. If available, record total usage separately after the completed comparison.

Record a case verdict of **prefer A**, **prefer B**, **tie** or **inconclusive** with reasons. First compare blocking failures and lost capabilities, then remaining friction, owner judgment and review usefulness. Use lower effort to break an otherwise comparable result. Report gaps and tradeoffs instead of collapsing quality and cost into one score.
