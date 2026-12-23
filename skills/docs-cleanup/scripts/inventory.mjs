import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';

const args = process.argv.slice(2);
const listFiles = args.includes('--files');
const paths = args.filter((arg) => arg !== '--files');
if (paths.length > 1 || paths[0]?.startsWith('-')) {
  throw new Error('Usage: node inventory.mjs [directory] [--files]');
}

function records(...command) {
  const patterns = ['.md', '.mdx', '.markdown'].map((suffix) => ':(icase)*' + suffix);
  const output = execFileSync('git', ['--no-optional-locks', ...command, '-z', '--', ...patterns], {
    cwd: paths[0] ?? '.',
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  return output.split('\0').filter(Boolean);
}

const entries = new Map();
for (const line of records('ls-files', '-v', '--stage', '--full-name')) {
  const tab = line.indexOf('\t');
  const path = line.slice(tab + 1);
  // H with a normal file mode excludes symlinks, gitlinks and hidden index flags.
  const ordinary = /^H 100(?:644|755) /.test(line);
  entries.set(path, ordinary ? 'unchanged' : 'special');
}

// NUL-delimited porcelain uses root-relative paths. Disable renames so every record has one path.
for (const line of records('status', '--porcelain=v1', '--no-renames', '--untracked-files=all', '--ignore-submodules=all')) {
  entries.set(line.slice(3), line.startsWith('?? ') ? 'untracked' : 'changed');
}

function counts() {
  return { total: 0, unchanged: 0, changed: 0, untracked: 0, special: 0 };
}

const totals = counts();
const groups = new Map();
for (const [path, state] of entries) {
  const directory = posix.dirname(path);
  if (!groups.has(directory)) groups.set(directory, { directory, ...counts() });
  for (const group of [totals, groups.get(directory)]) {
    group.total++;
    group[state]++;
  }
}

const largest = [...groups.values()].sort((a, b) => b.total - a.total).slice(0, 10);
const files = listFiles ? [...entries].map(([path, state]) => ({ path, state })) : undefined;
console.log(JSON.stringify({ totals, largest, files }));
