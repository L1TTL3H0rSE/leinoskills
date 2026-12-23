---
name: project-foundation
description: "Set up a runnable software project, explain an unfamiliar codebase, change module boundaries or plan an incremental migration. Skip routine fixes and agent instruction setup."
---

# Project foundation

Identify the outcome, consumers, runtime, compatibility and data at stake. Read applicable instructions, preserve existing changes and trace one relevant path through entrypoints, manifests, build commands and a working example. Compare actual behavior with accepted decisions. Investigate discrepancies before treating either as the contract.

- For a new software project or template, use [bootstrap](references/bootstrap.md).
- For a boundary change or migration, use [evolution](references/evolution.md).
- For onboarding, use only the investigation in [evolution](references/evolution.md#bounded-investigation). Return a small map with source links. Leave the project untouched.

If the task also includes agent instructions, reuse the verified commands and boundaries in `agent-docs` when available.

## Decide the boundary

Identify who creates, changes and releases each resource, including pending and failed work. Split by responsibility, lifetime, contract or independent change. One consumer can justify a separate boundary. Repeated lines alone rarely justify a shared package.

Reuse existing mechanisms and platform features. An adapter should resolve an actual difference. Choose architecture and tooling for the constraints. Keep changes to the stack, persistence, public contracts and environments within scope. Follow the established decision process without introducing a second one.

## Verify the result

Check the affected path from a consumer. Keep dependencies, commands and generation inputs reproducible. For shared changes follow the dependency graph to affected consumers. When packaging changes, test the actual distribution, including declarations and assets, outside source aliases.

For a new automated rule, show an accepted input and a targeted violation failing for the intended reason. Check that discovery includes the expected items. Distinguish an intentionally empty set from a broken scan. For faster checks, compare covered cases and diagnostics before and after.

Observe required project checks. Reuse earlier evidence when allowed and its inputs, configuration, environment and coverage still match. Expand for unresolved impact or a failure. Report skipped checks and their impact on acceptance, along with any proposals still awaiting a decision.
