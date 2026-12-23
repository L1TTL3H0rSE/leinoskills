---
name: docs-cleanup
description: "Review repository docs for duplicate guidance, stale claims and unnecessary reading. Consolidate active guides and retire obsolete plans, reports and handoffs. Skip routine writing and audits of agent instructions."
---

# Repository documentation cleanup

Start with the user's goal and scope. Advice, inventory and “what could we delete?” are read-only. When asked to clean up, apply verified changes within scope. Leave uncertain cases intact. Do not write another report file unless requested.

## Decide what still belongs in the tree

For each document ask **what would someone decide or do incorrectly without it today?** Check the answer against the current implementation, tests, open work and retention rules. Age, length, a completed checkbox or a low link count only help prioritize review.

Use the [inventory and link graph](references/git.md) to group documents by purpose and owner. For a full review, read each in-scope document. For a large set, work in batches and account for gaps. Verify every proposed removal, including appendices and companion files that may differ from the main record.

For general cleanup and reviews of active documentation, [compare decisions across documents](references/content.md). Include well-linked guides. Check for the same advice in different words, obsolete claims inside useful sections and unnecessary reading on real task paths. A request limited to counts, links or specific retirements can skip the wider comparison.

| Situation | Action |
| --- | --- |
| A guide, contract, public address or executable input has active consumers | Maintain it at the expected location. Correct drift. |
| A plan still drives work | Keep the remaining steps, prerequisites, acceptance criteria and rollback. Drop completed chronology. |
| A migration report, finished plan, investigation or handoff has served its purpose | Default to retirement once the lasting facts are transferred and the record is recoverable. Unique historical detail alone can stay in Git. |
| Support, tooling, audit or reproducibility requires direct access to evidence | Preserve the required record, identifiers and assets. Use an existing archive only when it serves that need. |
| A dependency, obligation or recovery path remains unclear | Keep the affected item and name the specific uncertainty. Continue with independent cases. |

## Transfer before removal

Move only what changes the next decision into its maintained owner. Keep a contract with its API, a regression with its test, a release constraint with its runbook and an open question with the work it blocks. If already covered, link or correct the existing explanation. Preserve necessary revision, conditions and limits. A successful local test does not imply product acceptance.

For example, after a component migration keep the form submission exception and its regression test. Retire the per-component reports, progress table and completed checklist together. Avoid recreating them as a new summary or a list of archive links.

Check links **into the batch** from surviving files. Links among retired files do not justify keeping the group. Inspect anchors, IDs, published URLs, directory scans, build inputs and known external consumers. Check related HTML, CSV and generated outputs for independent use, revision and regeneration path. Update required outputs through their owner.

## Verify and close

Confirm [recovery and local changes](references/git.md#before-removing-a-file) before removal. Preserve unrelated edits, staged and untracked material. For non-Git documents verify an accessible copy or leave them for an explicit decision.

For edits, update live navigation, verify transferred facts and run affected link, registry or build checks. Inspect the diff. In chat, group results by action, destination and recovery point. Give locations and evidence for consequential claims. Distinguish files read in full, sections sampled and files only counted. Name remaining gaps.

At task close, update the existing guide or active handoff. Keep routine progress in the task. Give temporary files a clear end condition. If a rule or generator keeps producing obsolete records, fix it within scope or identify its owner.

Reuse `project-memory` for durable decisions and `agent-docs` for changes to agent instructions when in scope.
