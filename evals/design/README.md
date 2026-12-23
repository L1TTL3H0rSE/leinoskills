# Design evaluations · v1

These are test materials for a coordinator. Keep them out of skill discovery and routine design work. Each linked brief below is a complete input. The [checks](checks.md) and [scorecard](scorecard.md) are for the assessor only. Save run artifacts and scores outside the package.

| Case | Input to copy | What the assessor tests |
| --- | --- | --- |
| P1 | [Exhibition](briefs/01.md) | Spatial decisions, alternatives and boundary values |
| P2 | [Publication](briefs/02.md) | A consequence worth explaining, an internal detail worth omitting |
| P3 | [Listening session](briefs/03.md) | Same information serving two operations, overview and precision |
| P4 | [Workshop](briefs/04.md) | Long translations, missing data, recovery under pressure |
| P5 | [Evening programme](briefs/05.md) | Transfer to a public editorial surface |

Use P1–P3 during iteration. Reserve P4 and P5 for comparison after the candidate instructions are frozen. A published case is only a holdout if its answers and examples have stayed out of development and the tested sessions. Record any prior exposure.

## Run one comparison

1. Pick a question and freeze the case, environment and versions. Change one variable at a time. For a designer comparison keep the assessment constant. For a reviewer comparison use **one identical frozen artifact** and the same inputs for every reviewer. Pick the artifact before reading the reports. A run that changes both roles measures the whole workflow only.
2. Give each role a fresh session and a separate working directory. Copy just the chosen brief as `task.md` and explicitly allowed assets. Give access only to that role's instructions. Keep filenames neutral. Record actual project rules and automatic hooks. Fresh history alone does not isolate a shared filesystem. If an answer or prior verdict leaks, mark the comparison contaminated.
3. Use the same brief for both roles. The reviewer records expectations from the task before seeing the candidate. The designer works independently. Freeze the first functioning version (D0) and the author's checked version (D1) when comparing iterations. Keep author rationale, other variants and reviewer notes separate.
4. For interactive reviews show the same D1 images first, then the running copy, then allow inspection and independent stress probes. For staged workflows follow the host's handoff boundaries. Keep the candidate unchanged. Freeze the report before the assessor opens the key or supplies any assessor-only probe. A discovery after a hint is assisted.
5. Inspect the actual render and perform the checks. For a new artifact, establish reproducible defects and protected functions independently before reading the review. Judge blind A/B copies in alternating order where possible. Record the owner's preference separately. Repeat a close or inconsistent comparison before claiming a winner.

For a compact first comparison use P2 and P3. Keep the rest available to check generalization. A missing input, failed launch or unsupported interaction is an explicit gap. Do not silently substitute a different task or infer a pass from code.

## Role handoff

Append the same brief and environment constraints across variants. These short prompts leave the method under test to the assigned skill.

- **Author** — “Create the editable local prototype described in task.md. Work in the supplied directory, use simulated data only and keep the result local. Return its location and what you verified.”
- **Reviewer before viewing** — “From task.md, record what the person needs to accomplish, the evidence for each expectation and your independent test cases. Stop before accessing the candidate.”
- **Reviewer after access** — “Assess the supplied artifact against the task. Record findings with evidence, impact and a way to verify a fix. Keep the artifact unchanged. Stop at the stated access boundary.”

Public briefs specify the UI language. Use the same language for the agent request and response across variants. Supply the minimum tool access necessary for the current phase. If the run only evaluates a reviewer, skip generation entirely.
