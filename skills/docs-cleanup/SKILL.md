---
name: docs-cleanup
description: "Triage and retire stale repository documentation, old plans, reports and handoffs. Use to decide what to keep, merge, archive or remove, or to prevent recurring Markdown clutter. Skip routine writing and agent instruction audits."
---

# Repository documentation cleanup

Start with the user's goal and scope. Advice, inventory and “what could we delete?” are read-only. When asked to clean up, apply verified changes within scope. Leave uncertain cases intact. Do not write another report file unless requested.

## Find the value that remains

Group documents by purpose and owner. Start with recurring plans, superseded drafts and run logs. Age, size, a closed task or no incoming Markdown links can prioritize review. None by itself establishes that a file can go. Avoid deletion quotas.

For a repository review, use the [inventory and link graph](references/git.md) to find isolated groups, code consumers and related snapshots. Inspect representative documents first. Verify each proposed removal or a uniform batch against the same criteria.

| Finding | Action |
| --- | --- |
| Someone still relies on the instructions, contract or public URL | Keep it current at the maintained location. Repair drift. |
| A superseded plan still contains one decision, caveat or open obligation | Move just the surviving information to its owner. Verify the destination preserves its meaning and scope. |
| A record must remain available for tooling, support, audit or reproducibility | Keep the required record and stable identifiers. Use an existing archive only when readers need direct access and the project permits moving it. |
| An investigation, draft or handoff has served its purpose | Retire it when no live use or unique information remains and the exact content is recoverable. Ordinary Git history often suffices. |
| The purpose, retention rules or recovery path remain unclear | Keep it and identify the specific uncertainty. |

Check incoming links and anchors, indexes, IDs, filenames in scripts, directory scans, build and publishing rules, generated sources and known external consumers. A registry can read every plan by glob. An imported Markdown file can be executable input. Check related HTML, CSV and other outputs against their source, generator and stated revision. Distinguish an intentional historical comparison from a stale copy presented as current. Preserve required exports and update generated files through their owner.

## Retire safely

Confirm the owning repository, local changes and [recovery point](references/git.md#before-removing-a-file) before removal. Leave modified, staged and untracked files intact unless their changes are explicitly in scope. For non-Git documents verify an accessible copy or leave them for an explicit decision.

Update live links and navigation as part of the change. Verify the retained information and run affected link, registry or build checks. Inspect the diff for collateral changes. In chat, group findings by action with a reason, destination or blocking dependency. Lead with high-confidence wins. Distinguish files checked from those only counted. Include the recovery reference for removals.

## Prevent recurrence

At task close, update the existing guide if behavior changed. If work needs a handoff, update the current one. Put routine progress in the task or chat. For a required temporary document, identify what closes it and where any lasting facts go. If a generator or rule keeps producing disposable files, flag the source and propose a change there.

Use `project-memory` for durable decisions and `agent-docs` for changes to agent instructions when those tasks are in scope. Reuse their results. Neither is required for cleanup.
