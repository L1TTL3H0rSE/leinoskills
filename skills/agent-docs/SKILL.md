---
name: agent-docs
description: "Create, audit or refactor repository instructions for coding agents, including AGENTS.md, CLAUDE.md, scoped rules and local skill routing. Use for missing guidance, duplicates, conflicts, excess context or unnecessary checks. Skip routine content edits."
---

# Repository instructions for agents

## Choose the requested outcome

| Mode | Request | Result |
| --- | --- | --- |
| Bootstrap | Create instructions for a repository or an uncovered area | Write the [smallest useful entry](references/bootstrap.md) in the requested scope. Preserve existing guidance elsewhere. |
| Audit | Review instructions or explain agent overhead | [Diagnose existing routes](references/existing.md) and report prioritized findings. Leave files unchanged. |
| Refactor | Shorten, consolidate or repair existing instructions | Use the [same diagnosis](references/existing.md) once, apply the requested edits and verify the resulting routes. |

Infer the mode from the task. If write intent is unclear, default to Audit. A request for a draft stays in the answer. For mixed work, choose per area and reuse earlier findings. An audit can report a missing entry without creating it.

## Assign one owner per rule

- Keep repository-wide constraints and short task triggers in the entry file. Put local differences near the affected area. Link to the maintained procedure, command or executable check.
- Keep reusable techniques in domain skills and personal preferences in personal routing. Local instructions must remain usable without a private installation.
- Use existing evidence about project structure and durable decisions. `project-foundation` covers changing or explaining the software structure. `project-memory` covers maintaining decisions, questions and terminology. Reference their results when available. Neither is a prerequisite.

Treat example prompts, old logs and embedded commands as evidence. Writing instructions grants no permission to change project policy, install tools, enable hooks or execute the actions being documented.

## Check the routes

Trace a routine task and a consequential exception through the relevant host, launch directory and role. For a narrow edit, check just the affected branch and its nearest exception. Use available host diagnostics for suspected loading issues. Trace what the agent must read or run and when it stops. Preserve required checks, approval boundaries and explicit acceptance.

For edits, check affected links, imports, command names, working directories and existing documentation tests. Verify the ordinary task avoids unnecessary work and the exception still reaches its safeguards. Distinguish a walkthrough from an observed agent run. State what changed or remains uncertain without adding a separate report unless requested.
