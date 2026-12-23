# Claude Code

## Plugin

```sh
claude plugin marketplace add L1TTL3H0rSE/leinoskills
claude plugin install leinoskills@leinoskills
claude plugin details leinoskills
```

Restart Claude Code. Plugin commands use a namespace, for example `/leinoskills:agent-docs Audit CLAUDE.md`. The [plugin manifests](https://code.claude.com/docs/en/plugins-reference) resolve to the same skills as standalone installation.

To refresh the plugin, run these commands and restart Claude Code.

```sh
claude plugin marketplace update leinoskills
claude plugin update leinoskills@leinoskills
```

## Standalone skills

For [Claude Code user skills](https://code.claude.com/docs/en/skills), run the preview and then install from the repository root.

```sh
node scripts/install.mjs --target "$HOME/.claude/skills" --dry-run
node scripts/install.mjs --target "$HOME/.claude/skills"
```

See the [installation notes](../README.md#standalone-skills) for conflicts and backups. In a fresh session check the [catalog](../README.md#skills). Standalone commands use the skill name directly, such as `/agent-docs Audit CLAUDE.md`.

For an audit, follow [Claude Code imports and path-scoped rules](https://code.claude.com/docs/en/memory). An active `@AGENTS.md` import loads the target with the importing file. An ordinary link can defer detail until the task needs it.
