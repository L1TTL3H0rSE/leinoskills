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

## Design verification

Keep both roles independently installable. Edit `scripts/geometry.mjs` and
`references/geometry.md` in `skills/leinodesign/`, then copy both unchanged
into the matching paths in `skills/leino-design-review/`. Run the
[repository checks](README.md#contribute-and-verify) with Chromium enabled.
Preserve the editable author check before D1 and the reviewer's first
independent measurements at B3.
