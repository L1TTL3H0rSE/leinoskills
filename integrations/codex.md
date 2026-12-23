# Codex

## Plugin

Use a CLI with `codex plugin` support.

```sh
codex plugin marketplace add https://github.com/L1TTL3H0rSE/leinoskills.git
codex plugin add leinoskills@leinoskills
codex plugin list --marketplace leinoskills --json
```

Restart Codex and check that the plugin is enabled and its skills appear in the catalog. The repository uses the portable root `plugin.json` and a Codex marketplace at `.agents/plugins/marketplace.json`. Both resolve to the existing `skills/` directory. See the [Codex plugin documentation](https://developers.openai.com/plugins/build/plugins).

To refresh the marketplace and install its current plugin version, run the following commands.

```sh
codex plugin marketplace upgrade leinoskills
codex plugin add leinoskills@leinoskills
```

Restart Codex after updating.

## Standalone skills

Agent Skills packages do not require `agents/openai.yaml`. It adds optional UI settings. Use a skill discovery directory supported by your installation. See the [Codex skill documentation](https://learn.chatgpt.com/docs/build-skills) for current host behavior.

From the repository root, for a host using `~/.agents/skills`, run the preview and then install.

```sh
node scripts/install.mjs --target "$HOME/.agents/skills" --dry-run
node scripts/install.mjs --target "$HOME/.agents/skills"
```

For an existing setup use its actual target, such as `$CODEX_HOME/skills`. See the [installation notes](../README.md#standalone-skills) for conflicts and backups. In a fresh session check the [catalog](../README.md#skills) and try `$agent-docs Audit AGENTS.md`.

For an audit, check the [project instruction chain](https://learn.chatgpt.com/docs/agent-configuration/agents-md) from the project root to the launch directory. Account for overrides, fallback names and the configured `project_doc_max_bytes`. Count explicitly requested reads separately.
