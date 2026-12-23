# Bootstrap missing instructions

Start with the task an agent would otherwise get wrong. Inspect the nearest guidance, README, manifests, CI and a working example for the decisions that matter. Reuse an existing project map. For a bare repository, write only the known constraints and entry points. Leave unknown commands out.

## Choose where guidance loads

- Use the requested host and repository conventions. For Codex check the applicable `AGENTS.md` chain, overrides and launch directory. For Claude Code inspect `CLAUDE.md`, imports and scoped rules.
- With both hosts, keep one shared body where possible. If Claude Code supports the import and no competing entry exists, a `CLAUDE.md` containing `@AGENTS.md` can expose the same rules. Preserve existing host-specific sections. Avoid cycles. Imports load the referenced text, so use conditional links for occasional detail.
- In a monorepo, keep common constraints at the root and add a local entry only for distinct responsibilities, commands or risks. Check both a root launch and a launch in the package. Route from the root when a nested rule may be missed. A separate checkout or submodule may need its own entry.
- Link an existing local skill by its trigger and supported name. Keep the essential fallback for missing tools. Add a new local skill only for an in-scope, repeated procedure that benefits from separate loading.

## Write for decisions

Give each rule a trigger, action and completion condition. Name the working directory for commands. When moving a package rule to the root, qualify paths from the root, including the editable source for generated output. Link to existing command lists. Put important restrictions before the operations they govern.

For example, a library whose release checks run only on public changes might need just this paragraph.

> Publishing requires explicit approval. Run package commands from the workspace root. For a documentation change check the edited links and examples. If a public export changes, follow the consumer checks in the release guide before handoff.

Replace the example with verified local rules and a working link. Do not prescribe release checks, a directory layout, an approval process or a file for every host on the strength of the example. If existing coverage is sufficient, explain the overlap instead of creating a second entry.
