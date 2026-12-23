---
name: vue-nuxt-workflow
description: "Implement, fix or review Vue/Nuxt behavior, component contracts, TypeScript, composables, state, requests and UI integration. Skip style-only edits."
---

# Vue and Nuxt

Find the owner, nearest equivalent and direct callers. Trace events and data to observable behavior. For shared behavior or contract changes follow affected consumers through public entrypoints, including stories and examples. Use the project's imports, installed APIs, stores, modals and conventions. Respect agreed UX and raise unresolved choices that require approval.

## Ownership

Keep templates, styling, small view state and wiring in the component. Put independent behavior, subscriptions and transformations in TypeScript. Extract a composable for a distinct responsibility or lifetime, even with one caller. A wrapper whose sole purpose is passing an element ref rarely needs a component. Use shared storage only for shared state.

Tie resources to the lifetime that needs them. For example, meeting audio should survive a tile disappearing and stop when its owner ends. Review affected registrations, styles, return values and cleanup when moving behavior.

Read the relevant section for the boundary being changed.

- [State and lifetime](references/state-and-lifetime.md) covers forwarding, slots, controllers, registries, cached views and draft conflicts. A late save must preserve newer input, including a reopened editor for the same entity.
- [Data loading](references/data-loading.md) distinguishes repeated reads, sequential waits and per-row requests. Choose concurrency by action semantics. Guard late success, errors, cleanup and side effects even when cancellation is available.
- [Types and contracts](references/types-and-contracts.md) covers schemas, shared values, public exports and external data. Validate at trust boundaries and preserve valid false, zero and empty values.

## Implementation preferences

- Verify auto-imports in the actual runtime and tests. Retain required value and type imports.
- Follow local composable order. Without a precedent group dependencies, state, computed values, functions, effects and return values in dependency order. Watch for immediate execution.
- Brace every branch and loop. Prefer early return or continue. Use a switch for several exclusive cases of one expression. Keep simple map/filter calls. Prefer loops and push for nested assembly.
- Use computed values for derivation and explicit `watch` sources for effects. Avoid introducing `watchEffect`. Preserve dependencies, timing, immediate behavior and cleanup on replacement. Observe the actual event or element instead of measuring an entire tree after each update.
- Prefer async/await with explicit error handling. Moving an await can change user activation, ordering and lifetime. Detached work needs a reason and rejection handling. Avoid empty catches, `void` as a shortcut and duplicate reporting.
- Express intent through names and structure. Preserve required documentation and unrelated comments. Skip extra explanatory comments unless requested or required.

Use [examples](references/examples.md) for a specific pattern. [Validation scenarios](references/validation-scenarios.md) are for skill evaluation only.

## Check the effect

Check the affected interaction and required project gates. Trace a dismissal through the next render to catch accidental reopening. For browser-specific behavior verify API support and exercise the relevant engine, including WebKit for Safari. If styles also change, use the same interaction to check reachability and layout under `scss-workflow` when available.

For integration claims confirm the active provider and observe the request, result and relevant readback. Separate mocks from live behavior. Review the final diff for obsolete wiring and unintended changes. Add lasting regression coverage for material behavior. Keep incidental diagnostics outside the repository. State verification limits.

Commit, amend or push only when explicitly requested and only within the authorized scope.
