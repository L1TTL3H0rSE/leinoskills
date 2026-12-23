# Git inventory and recovery

## Inventory

Run `node <skill-dir>/scripts/inventory.mjs [directory]` to count `.md`, `.mdx` and `.markdown` paths and show the ten directories with the most direct entries. Pass `--files` for individual paths in a focused directory. Run separately for each repository or submodule. The helper uses Git metadata, skips ignored untracked files and reports paths relative to the owning repository root. It never removes files.

The groups separate ordinary index entries with no reported change, local changes including staged deletions, untracked paths and special entries such as symlinks or sparse files. A clean-looking entry still needs a purpose and recovery check. If Git or Node is unavailable, inspect the scoped paths and version history directly.

## Trace consumers and snapshots

Run `node <skill-dir>/scripts/graph.mjs [repository] [--rev COMMIT] [--entry PATH] [--history] [--details]`. It reads a Git snapshot directly, defaulting to `HEAD`. Record the reported revision. Check working changes and new files separately with the inventory and source search. Repeat for submodules.

- Default roots are top-level `README.md`, `AGENTS.md` and `CLAUDE.md`. Repeat `--entry` to choose other repository-relative roots. `unreachable` includes disconnected cycles. It is unknown without roots. Check `skippedDocuments` before drawing conclusions.
- `--details` lists edges with lines and fragments, source references and skipped files. Follow literals, ambiguous names, glob hints and untracked output names to their actual producers and readers. Verify anchors with the repository renderer. Static matching misses some Markdown syntax, computed paths, external readers and embedded data. Files over 2 MiB, binary blobs, links in the filesystem and submodules are skipped.
- `companions` includes matching stems, linked files and possible outputs in documentation directories. Configuration and independent examples may appear here. `--history` compares same-stem Markdown with its version at the companion's last commit. A difference calls for checking what changed. For tables compare schema, population and revision. For published copies compare current claims, destinations and regeneration steps.

## Preview a batch

Repeat `--retire PATH` for repository-relative files or directories, for example `node <skill-dir>/scripts/graph.mjs . --retire docs/plans --retire docs/review.html --details`. This reads the selected commit without changing files.

Compare `retirement.files` with the intended set. `otherFiles` lists tracked neighbors in requested directories, including images and scripts outside the simulated removal. Check their consumers separately before proposing a whole directory. Inspect surviving links in `incoming`, links to directories that would disappear in `directoryLinks`, selected roots in `entries` and direct or ambiguous code references in `consumers`. `internalLinks` counts references within the set. Check the full `--details` output for unresolved paths, globs and skipped files. Repeat source and link checks in the working tree after editing.

## Before removing a file

- Inspect the working tree and index of the repository that owns the file. A superproject records the submodule commit. Check the content in the child repository.
- From the owning root, use `git status --short -- path/to/note.md` and `git rev-parse HEAD`. Verify the exact version with `git show <commit>:path/to/note.md`. A staged change, new local file or edited working copy may contain material absent from that commit. Account for sparse checkouts, ignored paths, special index flags and external storage when applicable.
- For a batch, one verified base commit can cover multiple unchanged paths. Review local differences separately. For in-scope edits absent from that commit, verify the transfer before retiring the originals and explain any limits to recovery. Keep the revision and original paths in the task result. A reader can inspect a deleted note with the same `git show` command. Record the path as it existed at that revision.
- Confirm future readers can reach the revision if history is the fallback. A local-only commit, a branch about to be squashed or a pointer to a missing asset may be inadequate. Keep any required evidence accessible.
- Removing a document from the current tree leaves earlier committed versions in reachable history. It cannot purge sensitive data or reliably shrink the repository's history. History rewriting, changing retention rules, committing and publishing require their own scope.
