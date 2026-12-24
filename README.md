# leinoskills

Portable [Agent Skills](https://agentskills.io/specification) for development, design and project knowledge. Each directory in `skills/` stands alone. Instructions are in English for sharing. Use the user's language for results.

## Skills

| Skill | When to use it |
| --- | --- |
| [vue-nuxt-workflow](skills/vue-nuxt-workflow/SKILL.md) | Vue and Nuxt components, state, requests, effects and UI integration |
| [scss-workflow](skills/scss-workflow/SKILL.md) | Tokens, selectors, states, responsive layout and Sass APIs |
| [go-backend-workflow](skills/go-backend-workflow/SKILL.md) | Go services, handlers, SQL, lifetimes and contracts |
| [leinodesign](skills/leinodesign/SKILL.md) | Create or change a design, product copy, prototype, component system or diagram and verify the result |
| [leino-design-review](skills/leino-design-review/SKILL.md) | Independently assess existing work, report evidence and define how to verify a fix |
| [project-foundation](skills/project-foundation/SKILL.md) | Set up or explain the software project, change module boundaries and migrate consumers |
| [project-memory](skills/project-memory/SKILL.md) | Durable decisions, open questions, terminology and known pitfalls |
| [scenario-review](skills/scenario-review/SKILL.md) | Test a proposal against concrete situations and consequential assumptions |
| [agent-docs](skills/agent-docs/SKILL.md) | Bootstrap missing agent instructions, audit existing rules or refactor how agents reach them |
| [docs-cleanup](skills/docs-cleanup/SKILL.md) | Find conflicting or repeated guidance, reduce required reading and retire obsolete documents |

The [design](skills/leinodesign/THIRD_PARTY_NOTICES.md) and [review](skills/leino-design-review/THIRD_PARTY_NOTICES.md) skills stand alone. Load only the assigned role. The author has an optional Figma adapter. The package supplies no editor access, hooks or servers.

When moving from a version before 0.4.0, route creation and the experimental `leino-product-design` workflow to `leinodesign`. Route independent critique formerly covered by `leinodesign` to `leino-design-review`. Both work without Impeccable. Keep any requested external critique for the final review phase.

For a design system handoff, the author can [map components to code](skills/leinodesign/references/component-mapping.md) or [synchronize tokens](skills/leinodesign/references/token-sync.md). The reviewer can [check an editable system](skills/leino-design-review/references/system-review.md) once technical inspection is allowed.

## Using skills together

Select skills by the decisions the task requires. A reference to another skill by name is optional. Reuse an existing investigation, test run or decision across skills when it answers the same question.

For example, “Change how people compare offers” calls for `leinodesign`. “Can people compare offers in this prototype? Report problems only” calls for `leino-design-review`. Exact implementation of an approved design follows the project's implementation workflow. For an independent review use a fresh session with the task and constraints. Give it the artifact after it records expectations. Keep the author's reasoning, previous findings and assessor notes separate.

When extracting a package, `project-foundation` defines the boundary and consumer checks. If the rationale needs recording, `project-memory` maintains the decision. If future agents need new instructions, `agent-docs` links to the maintained procedure. A change to one of these alone does not require the other two.

For `agent-docs`, state the desired outcome in ordinary language or name a mode.

- **Bootstrap** — “Create agent instructions for this monorepo. Support Codex and Claude Code.”
- **Audit** — “Find duplicate instructions and unnecessary checks for a docs edit. Report only.”
- **Refactor** — “Consolidate the root and package rules. Preserve release checks and show what each task now reads.”

For `docs-cleanup`, “Which old plans can go?” produces recommendations in chat. “Clean up completed plans under `docs/plans/` and fix their links” applies verified changes in that scope. The optional [inventory and link graph](skills/docs-cleanup/references/git.md) use Git and Node.js. For instruction audits, [compare file sizes with observed loading](skills/agent-docs/references/existing.md#verify-what-loads).

## Install

Choose one method per host. [Codex](integrations/codex.md) and [Claude Code](integrations/claude-code.md) cover plugin installation, updates and standalone commands. The plugin includes the full catalog. A plugin uses a host-managed cache. Editing a separate checkout will not refresh it.

In Claude Code sessions with one-step marketplace installation, use

```text
/plugin install leinoskills --marketplace L1TTL3H0rSE/leinoskills
```

For another host, copy the complete skill directories you need into its discovery directory. Keep references and scripts with their skill. Restart the host after changes. Check the catalog, then try a relevant task and a near miss. [Personal routing](integrations/workflow-routing.md) is optional. Installation leaves personal instructions unchanged.

### Standalone skills

The Node.js 20+ installer links all skill directories into an explicit target using Windows junctions or Unix symlinks. It needs no npm dependencies, network access or settings changes. Keep this checkout in place.

- Preview with `--dry-run`. Conflicts stop installation before any change.
- With `--replace`, same-name entries move intact to an adjacent `skills-leinoskills-backup-<timestamp>-<id>/` outside discovery. Preview the replacement first. Run one installer per target at a time.
- On link failure the installer restores the displaced entry if its destination is free. Earlier links remain. Keep the reported backup path. To restore manually, remove only the installed link and move the backup back. Never delete source contents through a link.
- Existing links follow source edits. Rerunning reports them unchanged and adds new skills. It leaves unrelated entries and retired links alone. Check old targets and preserve customizations when retiring links or switching to the plugin.

## Contribute and verify

Keep shared criteria in the skill, conditional detail in its own references and host procedures in `integrations/`. Use generic examples. Keep private project names, machine paths, credentials, design links, chat IDs and task logs outside this repository.

Run from the root with Node.js 20+ and Git.

```sh
node scripts/check.mjs
node --test scripts/context.test.mjs scripts/install.test.mjs scripts/inventory.test.mjs scripts/plugin.test.mjs scripts/geometry.test.mjs
git diff --check
```

The validator checks UTF-8/LF, local links, provider paths and a deliberately narrow YAML format with a plain name and JSON-quoted description. Tests cover context measurement, diagnostic matching, document dependencies, installer safety and plugin packaging. Update both plugin versions together for a release. Verify behavior separately on representative tasks.

For changes to the [geometry scanner](skills/leinodesign/references/geometry.md), set `PLAYWRIGHT_CORE` to the absolute path of an installed Playwright Core package with Chromium available. This enables the browser test. The standalone parity and comparison tests run without a browser.

For design work, the [evaluation set](evals/design/README.md) provides isolated briefs, assessor checks and a comparison record. Keep the checks and past results out of the tested sessions.
