# Existing instructions

## Diagnose once for Audit or Refactor

Follow the actual path from task to action. Separate automatically loaded files and imports, mandatory reads, selected skill bodies, conditional references and ordinary links. Check overrides, nested scopes, pinned versions, missing tools and fallbacks. Discovery alone cannot confirm that a skill ran.

Compare rules by trigger, scope, force, exceptions, owner and failure prevented. Look for paraphrases, competing commands, cycles and unconditional work on unrelated tasks. Verify against the owning configuration, tests or accepted decision. A known implementation gap can coexist with a valid requirement.

For example, "always build the release" and "build before publishing" differ on a typo. Determine which rule actually applies before merging them. Preserve deliberate imports, generated mirrors, independent consumers and short safety reminders where they prevent mistakes.

### Measure when context cost matters

Measure one layer at a time. Optionally run `node <skill-dir>/scripts/context.mjs [--limit BYTES] FILE...` with explicit paths in load order. It counts distinct files, reports where a supplied byte budget is crossed and flags repeated paragraphs or sentences at their paragraph starts. The minimum length counts prose outside paths, link destinations and inline code. It does not follow links, compare meanings, count tokens or simulate a host. Without Node, inspect sizes and passages directly.

Label budgets as configured, documented defaults or illustrative. Identify the first unnecessary read or action and any critical instruction it displaces.

### Verify what loads

For a loading or truncation finding, check the host's local diagnostics from each affected launch directory. With a Codex CLI supporting `debug prompt-input`, pipe a fresh diagnostic directly into the helper. Give paths relative to that launch directory. Keep raw diagnostic data out of files and reports.

```sh
codex debug prompt-input | node <skill-dir>/scripts/loaded.mjs AGENTS.md
```

Compare only the instruction blocks. `full` confirms the text, `prefix` reports matched source bytes and the first unconfirmed line, and `not-confirmed` leaves loading unresolved. Matching text alone cannot distinguish identical copies or prove an agent followed a rule. Compare the observed cutoff with `context.mjs` before attributing it to a byte limit. For other hosts use their equivalent diagnostic if available. If inspection fails, report only the static estimate and the gap. After edits repeat the affected launch checks.

## Audit result

Lead with the most consequential findings. Give locations, affected task, concrete impact and the smallest correction. A clean result is valid. Stop here for Audit.

## Refactor edits

Keep the authoritative version of each procedure. Move detail only after identifying its readers, generator and incoming links. Update routes before removing copies. Preserve exceptions, mandatory gates and any fallback needed when launching from another directory. Flag unresolved policy conflicts and continue independent edits.

For expensive checks, retain the exact trigger, what invalidates prior evidence and when the result can be reused. Compare the affected tasks before and after the edit. Report material changes in reads or actions and measured sizes when relevant.
