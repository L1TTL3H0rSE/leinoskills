# Plugin releases

Every plugin version bump requires a published GitHub Release.

1. Update `plugin.json` and `.claude-plugin/plugin.json` together. Run the
   [repository checks](README.md#contribute-and-verify) from the root.
2. After pushing the verified commit, publish `v<version>` on that exact SHA.
   Summarize user-facing changes since the previous published release, include
   migration steps for breaking changes and link the full comparison.
3. Verify that the remote tag points to the intended SHA and the release is
   published. Report its URL. If publication is blocked or deferred, explicitly
   report the release as pending.
