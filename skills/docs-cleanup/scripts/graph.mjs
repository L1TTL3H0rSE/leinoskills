import { execFileSync } from 'node:child_process';
import { posix as path, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { artifact, consumers, links, markdown } from './links.mjs';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    rev: { type: 'string', default: 'HEAD' },
    entry: { type: 'string', multiple: true },
    retire: { type: 'string', multiple: true },
    details: { type: 'boolean' },
    history: { type: 'boolean' },
  },
});
if (positionals.length > 1) throw new Error('Expected one repository directory');

let cwd = positionals[0] ?? '.';
function git(args, input) {
  return execFileSync('git', ['--no-optional-locks', '--literal-pathspecs', ...args], {
    cwd,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
    input, maxBuffer: 64 * 1024 * 1024,
  });
}

// Read blobs by object ID. A checkout can change while a large repository is scanned.
// History paths are relative to the owning repository, even for a nested launch.
const parent = git(['rev-parse', '--show-cdup']).toString().trim();
if (parent) cwd = resolve(cwd, parent);
const revision = git(['rev-parse', '--verify', '--end-of-options', values.rev + '^{commit}']).toString().trim();
const tree = git(['ls-tree', '-rzl', '--full-tree', revision]).toString().split('\0').filter(Boolean);
const files = new Set();
const directories = new Set(['.']);
const blobs = [];
const skipped = [];
for (const record of tree) {
  const tab = record.indexOf('\t');
  const [mode, , oid, size] = record.slice(0, tab).split(/\s+/);
  const name = record.slice(tab + 1);
  files.add(name);
  for (let dir = path.dirname(name); !directories.has(dir); dir = path.dirname(dir)) directories.add(dir);
  if (!mode.startsWith('100') || Number(size) > 2 * 1024 * 1024) {
    skipped.push(name);
  } else {
    blobs.push({ name, oid, size: Number(size) });
  }
}

function* sources() {
  let index = 0;
  while (index < blobs.length) {
    const start = index;
    let bytes = 0;
    while (index < blobs.length && index - start < 4096 && bytes < 12 * 1024 * 1024) {
      bytes += blobs[index++].size;
    }
    const group = blobs.slice(start, index);
    const data = git(['cat-file', '--batch'], group.map((b) => b.oid + '\n').join(''));
    let offset = 0;
    for (const { name, oid, size } of group) {
      const end = data.indexOf(10, offset);
      if (data.toString('ascii', offset, end) !== oid + ' blob ' + size) {
        throw new Error('Missing or inconsistent Git blob for ' + name);
      }
      const body = data.subarray(end + 1, end + 1 + size);
      offset = end + size + 2;
      if (body.includes(0)) {
        skipped.push(name);
      } else {
        yield [name, body.toString('utf8')];
      }
    }
  }
}

const docs = [...files].filter((name) => markdown.test(name));
const entries = values.entry?.map((entry) => path.normalize(entry)) ?? docs.filter((name) => /^(?:readme|agents|claude)\.md$/i.test(name));
for (const root of entries) if (!docs.includes(root)) throw new Error('Unknown Markdown entry: ' + root);

const stem = (name) => name.slice(0, -path.extname(name).length);
const siblings = new Map(docs.map((name) => [stem(name), name]));
const byName = new Map();
const companions = new Map();
const inDocs = (name) => /(?:^|\/)docs?\//i.test(name);
for (const name of files) {
  if (!markdown.test(name) && !artifact.test(name)) continue;
  const base = path.basename(name);
  if (!byName.has(base)) byName.set(base, []);
  byName.get(base).push(name);
  if (artifact.test(name) && siblings.has(stem(name))) {
    companions.set(name, new Set([siblings.get(stem(name))]));
  } else if (artifact.test(name) && inDocs(name)) {
    companions.set(name, new Set());
  }
}

const edges = [];
const directoryLinks = [];
const missing = [];
const uses = [];
const outgoing = new Map();
const htmlLinks = [];
let localLinks = 0;
for (const [from, text] of sources()) {
  if (/\.html?$/i.test(from)) {
    for (const edge of links(from, text)) htmlLinks.push(edge);
  } else if (markdown.test(from)) {
    for (const edge of links(from, text)) {
      localLinks++;
      const { to } = edge;
      if (!files.has(to)) {
        if (directories.has(to)) directoryLinks.push(edge);
        else missing.push(edge);
        continue;
      }
      if (artifact.test(to)) {
        if (!companions.has(to)) companions.set(to, new Set());
        companions.get(to).add(from);
      } else if (markdown.test(to)) {
        if (!outgoing.has(from)) outgoing.set(from, new Set());
        outgoing.get(from).add(to);
      } else {
        continue;
      }
      edges.push(edge);
    }
  } else {
    for (const use of consumers(from, text, byName)) uses.push(use);
  }
}

// Resolve HTML after its referring documents, regardless of Git's path ordering.
const snapshots = new Set(companions.keys());
for (const edge of htmlLinks) {
  const { from, to } = edge;
  if (directories.has(to)) directoryLinks.push(edge);
  if (!markdown.test(to) && !(from !== to && snapshots.has(from) && artifact.test(to))) continue;
  if (files.has(to)) {
    if (artifact.test(to)) {
      if (!companions.has(to)) companions.set(to, new Set());
      companions.get(to).add(from);
    }
    edges.push(edge);
  } else if (!directories.has(to)) {
    missing.push(edge);
  }
}

const visited = new Set(entries);
for (const doc of visited) for (const next of outgoing.get(doc) ?? []) visited.add(next);

function describe([file, refs]) {
  const peer = siblings.get(stem(file));
  const result = { file, peer, documents: [...refs] };
  if (values.history && peer) {
    const last = git(['log', '-1', '--format=%H', revision, '--', file]).toString().trim();
    if (last) {
      result.lastChange = last;
      result.peerChangedSince = git(['diff', '--name-only', '-z', last, revision, '--', peer]).length > 0;
    }
  }
  return result;
}

// Keep documentation evidence distinct from references to ordinary app config and examples.
function isDocument(file) {
  return markdown.test(file) || (companions.has(file) &&
    (inDocs(file) || siblings.has(stem(file)) || /\.(?:csv|tsv|pdf|xlsx?|docx?|pptx?)$/i.test(file)));
}

const leads = uses.filter((use) => {
  if (use.kind === 'pattern' || use.kind === 'unresolved') return true;
  return (use.candidates ?? [use.to]).some(isDocument);
});

// Evaluate the proposed set together. A cluster of retired reports can link heavily to itself.
function retirement(paths) {
  const selected = new Set();
  const otherFiles = new Set();
  for (const raw of paths) {
    const name = path.normalize(raw.replaceAll('\\', '/')).replace(/\/$/, '');
    let matched = false;
    for (const file of files) {
      if (file !== name && !file.startsWith(name + '/')) continue;
      if (isDocument(file)) {
        selected.add(file);
        matched = true;
      } else {
        otherFiles.add(file);
      }
    }
    if (!matched) throw new Error('No matching documents: ' + raw);
  }
  // An ordinary HTML page can also link to a report outside its own directory.
  const targets = edges.filter(({ from, to }) => !/\.html?$/i.test(from) && selected.has(to));
  for (const edge of htmlLinks) if (selected.has(edge.to)) targets.push(edge);
  const incoming = targets.filter(({ from }) => !selected.has(from));
  const removedDirs = new Set(directories);
  removedDirs.delete('.');
  for (const file of files) {
    if (selected.has(file)) continue;
    for (let dir = path.dirname(file); removedDirs.has(dir); dir = path.dirname(dir)) removedDirs.delete(dir);
  }
  return {
    files: [...selected],
    otherFiles: [...otherFiles],
    entries: entries.filter((file) => selected.has(file)),
    internalLinks: targets.length - incoming.length,
    incoming,
    directoryLinks: directoryLinks.filter(({ from, to }) => !selected.has(from) && removedDirs.has(to)),
    consumers: leads.filter((use) => !selected.has(use.from) &&
      (use.candidates ?? [use.to]).some((file) => selected.has(file))),
  };
}

console.log(JSON.stringify({
  revision, entries, markdownFiles: docs.length, localLinks,
  unreachable: entries.length ? docs.filter((name) => !visited.has(name)) : null,
  missing, companions: [...companions].map(describe),
  consumerLeads: leads.length,
  skippedCount: skipped.length,
  skippedDocuments: skipped.filter((file) => markdown.test(file) || companions.has(file)),
  ...(values.retire && { retirement: retirement(values.retire) }),
  ...(values.details && { edges, consumers: leads, skipped }),
}));
