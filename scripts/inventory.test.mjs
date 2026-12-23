import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../skills/docs-cleanup/scripts/inventory.mjs', import.meta.url));

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'leinoskills-inventory-'));
  t.after(() => rmSync(cwd, { recursive: true }));
  const run = (binary, args) => execFileSync(binary, args, { cwd, encoding: 'utf8', stdio: 'pipe' });
  const git = (...args) => run('git', ['-c', 'core.hooksPath=disabled-hooks', ...args]);
  const inventory = (...args) => JSON.parse(run(process.execPath, [cli, ...args]));
  const graph = (...args) => JSON.parse(run(process.execPath, [join(dirname(cli), 'graph.mjs'), ...args]));
  const put = (path, body = 'private text') => {
    mkdirSync(dirname(join(cwd, path)), { recursive: true });
    writeFileSync(join(cwd, path), body);
  };
  const commit = () => {
    git('add', '.');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'Fixture', '--no-gpg-sign');
    return git('rev-parse', 'HEAD').trim();
  };
  git('init', '--quiet');
  return { cwd, git, inventory, graph, put, commit };
}

test('separates local changes, untracked and special paths without changing the checkout', (t) => {
  const { git, inventory, put, commit } = fixture(t);
  put('.gitignore', 'ignored.md\n');
  for (const file of ['README.md', 'notes/старый план.MD', 'notes/keep.mdx', 'notes/changed.md',
    'notes/hidden.md', 'notes/removed.markdown', 'notes/ignored.md', 'notes/other.txt']) {
    put(file);
  }
  commit();
  git('update-index', '--assume-unchanged', 'notes/hidden.md');
  put('notes/changed.md', 'new text');
  put('notes/staged.md');
  git('add', 'notes/staged.md');
  git('rm', '--quiet', 'notes/removed.markdown');
  put('notes/local.md');

  const status = () => git('status', '--porcelain=v1', '-z', '--untracked-files=all');
  const before = status();
  const result = inventory('notes', '--files');
  assert.deepEqual(result.totals, { total: 7, unchanged: 2, changed: 3, untracked: 1, special: 1 });
  assert.deepEqual(Object.fromEntries(result.files.map(({ path, state }) => [path, state])), {
    'notes/старый план.MD': 'unchanged',
    'notes/keep.mdx': 'unchanged',
    'notes/changed.md': 'changed',
    'notes/staged.md': 'changed',
    'notes/removed.markdown': 'changed',
    'notes/hidden.md': 'special',
    'notes/local.md': 'untracked',
  });
  assert.ok(!JSON.stringify(result).includes('private text'));
  assert.equal(status(), before);
  const all = inventory();
  assert.equal(all.totals.total, 8);
  assert.equal(all.largest[0].directory, 'notes');
  assert.equal(all.largest[0].total, 7);
  assert.equal(all.files, undefined);
});

test('reports an empty scope and uncommitted notes before the first commit', (t) => {
  const { cwd, git, inventory } = fixture(t);
  assert.equal(inventory().totals.total, 0);
  writeFileSync(join(cwd, 'plan.md'), 'Draft');
  assert.equal(inventory().totals.untracked, 1);
  git('add', 'plan.md');
  assert.equal(inventory().totals.changed, 1);
});

test('follows local links, imports and references, including disconnected cycles, without checkout', (t) => {
  const { git, put, commit, graph } = fixture(t);
  put('CLAUDE.md', '@AGENTS.md');
  put('AGENTS.md', '[Guide][main]\n\n[main]: <docs/новый план.MD>');
  put('docs/новый план.MD', [
    '[First](part%201.mdx?x=3#api) [overview](#intro)',
    '[outside](https://example.org/a.md) `[sample](inline.md)`',
    '~~~~markdown', '[sample](fenced.md)', '~~~~',
    '[Bad](deleted.md) <a href="../also.md">More</a>',
    '[Test](guide(2).markdown "example")',
  ].join('\n'));
  put('docs/part 1.mdx');
  put('docs/guide(2).markdown');
  put('also.md');
  put('a.md', '[B](b.md)');
  put('b.md', '[A](a.md)');
  const base = commit();
  put('docs/deleted.md');
  commit();
  put('AGENTS.md', 'Local edits');
  put('temporary.md');
  const before = git('status', '--porcelain=v1', '-z');
  const old = graph('--rev', base, '--entry', 'CLAUDE.md', '--details');
  assert.equal(old.revision, base);
  assert.deepEqual(old.unreachable, ['a.md', 'b.md']);
  assert.deepEqual(old.missing, [{ from: 'docs/новый план.MD', line: 6, to: 'docs/deleted.md' }]);
  assert.ok(old.edges.some((e) => e.to === 'docs/part 1.mdx' && e.fragment === 'api'));
  assert.ok(old.edges.some((e) => e.kind === 'import' && e.to === 'AGENTS.md'));
  assert.ok(old.edges.some((e) => e.to === 'docs/новый план.MD' && e.fragment === 'intro'));
  const current = graph('--entry', 'CLAUDE.md', '--entry', 'b.md');
  assert.deepEqual(current.missing, []);
  assert.equal(current.edges, undefined);
  assert.equal(current.markdownFiles, 9);
  assert.deepEqual(current.unreachable, []);
  assert.equal(git('status', '--porcelain=v1', '-z'), before);
});

test('separates literal consumers, ambiguous names, virtual assets and scans from document links', (t) => {
  const { put, commit, graph } = fixture(t);
  put('README.md');
  put('lib/README.md');
  put('lib/build.js', [
    'readFile("../lib/README.md");',
    'copy(join(root, "README.md"), join(dist, "README.md"));',
    'emit("manual.md");',
    'scan("docs/**/*.md");',
    'files.filter(p => p.endsWith(".md"));',
  ].join('\n'));
  put('ci.yml', 'source: lib/README.md');
  put('viewer.ts', 'read("manual.md");');
  put('binary.dat', 'binary\0"lib/README.md"');
  commit();
  const result = graph('--details');
  assert.deepEqual(result.unreachable, ['lib/README.md']);
  assert.deepEqual(result.skipped, ['binary.dat']);
  assert.deepEqual(result.missing, []);
  assert.equal(result.consumers.filter((c) => c.kind === 'literal' && c.to === 'lib/README.md').length, 2);
  assert.deepEqual(result.consumers.filter((c) => c.kind === 'pattern').map((c) => c.line), [4, 5]);
  assert.deepEqual(result.consumers.filter((c) => c.kind === 'basename'), [
    { from: 'lib/build.js', line: 2, kind: 'basename', name: 'README.md', candidates: ['README.md', 'lib/README.md'] },
  ]);
  assert.equal(result.consumers.filter((c) => c.kind === 'unresolved' && c.name === 'manual.md').length, 2);
  assert.doesNotMatch(JSON.stringify(result), /private text/);
});

test('checks sibling history and referenced snapshots without treating every link as generated', (t) => {
  const { put, commit, graph } = fixture(t);
  put('docs/plan.md', '[Source](../exports/table.csv)');
  put('docs/plan.html', '<a href="plan.md#intro">source</a>');
  put('exports/table.csv', 'id,kind\n1,sample');
  put('docs/independent.tsv', 'date\tcount');
  put('notes.pdf', 'binary\0');
  put('appendix.html', '<a href="exports/raw.csv">raw</a>');
  put('exports/raw.csv', 'id,kind\n1,sample');
  put('docs/index.md', '[Report](../appendix.html)');
  const original = commit();
  put('docs/plan.md', '# New\n[Source](../exports/table.csv)');
  commit();
  const old = graph('--history', '--rev', original);
  assert.equal(old.unreachable, null);
  assert.equal(old.companions.find((x) => x.file === 'docs/plan.html').peerChangedSince, false);
  const updated = graph('--history', '--details', '--entry', 'docs/plan.md');
  const items = Object.fromEntries(updated.companions.map((item) => [item.file, item]));
  assert.equal(items['docs/plan.html'].peerChangedSince, true);
  assert.equal(items['docs/plan.html'].lastChange, original);
  assert.deepEqual(items['exports/table.csv'].documents, ['docs/plan.md']);
  assert.deepEqual(items['docs/independent.tsv'].documents, []);
  assert.deepEqual(items['exports/raw.csv'].documents, ['appendix.html']);
  assert.equal(items['notes.pdf'], undefined);
  const nested = graph('docs', '--entry', './docs/index.md', '--history');
  assert.deepEqual(nested.companions, updated.companions);
  assert.ok(updated.edges.some((e) => e.from === 'docs/plan.html' && e.to === 'docs/plan.md'));
});

test('previews a retirement batch separately from historical cross-links and preserves the checkout', (t) => {
  const { put, git, commit, graph } = fixture(t);
  put('README.md', '[Reference](docs/plans/api.md#rules) [Plans](docs/plans/) [Docs](docs/)');
  put('docs/plans/api.md', '[Steps](task.md) [Report](../run.html)');
  put('docs/plans/task.md', '[API](api.md)');
  put('docs/run.html', '<a href="plans/api.md">Contract</a>');
  put('site/index.html', '<a href="../docs/run.html">Download</a>');
  put('docs/live.md', '[Guide](../README.md)');
  put('tool.js', 'read("docs/plans/task.md");');
  put('other/task.md');
  put('job.js', 'load("task.md");');
  const base = commit();
  put('docs/plans/local.md');
  put('docs/plans/api.md', 'local draft');
  const before = git('status', '--porcelain=v1', '-z');
  assert.equal(graph().retirement, undefined);
  const result = graph('--rev', base, '--retire', 'docs\\plans', '--retire', 'docs/run.html',
    '--retire', 'docs/plans/task.md', '--entry', 'docs/plans/task.md').retirement;
  assert.deepEqual(result.files, ['docs/plans/api.md', 'docs/plans/task.md', 'docs/run.html']);
  assert.deepEqual(result.entries, ['docs/plans/task.md']);
  assert.equal(result.internalLinks, 4);
  assert.deepEqual(result.incoming, [
    { from: 'README.md', to: 'docs/plans/api.md', line: 1, fragment: 'rules' },
    { from: 'site/index.html', to: 'docs/run.html', line: 1 },
  ]);
  assert.deepEqual(result.directoryLinks, [{ from: 'README.md', to: 'docs/plans', line: 1 }]);
  assert.deepEqual(result.consumers.map((use) => use.kind), ['basename', 'literal']);
  assert.throws(() => graph('--retire', 'missing'));
  assert.throws(() => graph('--retire', 'tool.js'));
  assert.equal(git('status', '--porcelain=v1', '-z'), before);
});

test('resolves HTML bases and surfaces code comments and remaining assets in a retirement preview', (t) => {
  const { put, graph, commit } = fixture(t);
  put('README.md', '[Files](docs/old/)');
  put('docs/old/guide.md', 'Text');
  put('docs/old/screen.jpg', 'binary\0');
  put('docs/other/page.html', '<!-- <base href="/"> --><base href="../">\n<a href="old/guide.md#note">Note</a>');
  put('docs/other/external.html', '<base href="https://example.org/"><a href="missing.md">Report</a>');
  put('ui.vue', '// Keep space for focus (see guide.md).');
  commit();
  const { missing, retirement } = graph('--retire', 'docs/old');
  assert.deepEqual(missing, []);
  assert.deepEqual(retirement.files, ['docs/old/guide.md']);
  assert.deepEqual(retirement.otherFiles, ['docs/old/screen.jpg']);
  assert.deepEqual(retirement.directoryLinks, []);
  assert.deepEqual(retirement.incoming, [
    { from: 'docs/other/page.html', line: 2, to: 'docs/old/guide.md', fragment: 'note' },
  ]);
  assert.deepEqual(retirement.consumers, [
    { from: 'ui.vue', line: 1, kind: 'basename', name: 'guide.md', candidates: ['docs/old/guide.md'] },
  ]);
});

test('flags skipped docs and refuses invalid entry paths and revisions', (t) => {
  const { put, commit, graph } = fixture(t);
  put('README.md', '[Report](large.md)');
  put('large.md', 'x'.repeat(2 * 1024 * 1024 + 1));
  commit();
  assert.deepEqual(graph().skippedDocuments, ['large.md']);
  assert.throws(() => graph('--entry', 'missing.md'));
  assert.throws(() => graph('--rev=--help'));
});
