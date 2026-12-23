---
name: project-memory
description: "Find, establish or maintain durable project knowledge such as decisions, open questions, terminology and hard-to-rediscover pitfalls. Use the repository's existing records."
---

# Project memory

Follow the repository index and applicable instructions to the relevant decision, term or known issue. Read the part that can change the current answer. Check volatile claims against the owning source. A lookup alone needs no edits.

## What to keep

Within the requested write scope, update the existing entry when the decision or evidence would change future work. A useful note explains a non-obvious constraint, its consequence and where to verify it. Distinguish an accepted decision, an observation at a revision, an inference and a proposal. A passing test and owner acceptance are separate facts.

Use the project's format and keep the fields that help a future reader.

- **Decision** — date, status, scope, agreed behavior, reason, source and affected paths. Link the successor when superseded.
- **Pitfall** — symptom, cause, conditions to reproduce, fix and regression test. Mark the versions or environments affected.
- **Question** — the unknown and what depends on it. Close with the answer, date and source.
- **Term** — the project's meaning and the easily confused alternative.

Keep transient status, logs and run output in the task record. Link the smallest useful evidence. Omit secrets and obvious restatements of code. An implementation gap can coexist with an active decision. Give it a status instead of rewriting history.

## Where it lives

Maintain a decision in one place at the scope it governs. Link to it from the index. Update generator inputs and regenerate derived views where applicable. Verify inbound links after a rename or consolidation.

If a decision affects agent behavior, keep its rationale here. For a requested change to agent instructions, `agent-docs` can link directly to the decision.

When explicitly setting up memory without an existing layout, a README link and the needed subset of `docs/ai/decisions.md`, `questions.md` and `glossary.md` can suffice. Avoid empty scaffolding, provider-specific copies and changes to private agent memory or global settings as part of this workflow.
