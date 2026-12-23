import { readFileSync, realpathSync, statSync } from 'node:fs';

const files = process.argv.slice(2);
let limit;
if (files[0] === '--limit') {
  files.shift();
  limit = Number(files.shift());
  if (!Number.isSafeInteger(limit) || limit <= 0) {
    throw new Error('--limit requires a positive integer in bytes');
  }
}
if (!files.length) {
  throw new Error('Usage: node context.mjs [--limit BYTES] FILE...');
}

const seen = new Map();
const passages = new Map();
const sentences = new Intl.Segmenter('und', { granularity: 'sentence' });
const minPassageLength = 40;
// Keep offsets and the original wording for comparison. Slashes and dots inside a
// destination or code span must not become sentence boundaries or inflate the prose count.
function passagesIn(prose) {
  const technical = /\x60+[^\x60]*\x60+|\]\((?:[^()]|\([^()]*\))*\)|(?:https?:\/\/|(?:\.{0,2}|[\w-]+)[\\/])[^\s)]+/gu;
  const masked = prose.replace(technical, (part) => '\0'.repeat(part.length));
  const result = new Set();
  function add(index, text) {
    if (text.replaceAll('\0', '').trim().length >= minPassageLength) {
      result.add(prose.slice(index, index + text.length).trim());
    }
  }
  add(0, masked);
  for (const { index, segment } of sentences.segment(masked)) add(index, segment);
  return result;
}

let bytes = 0;
let crossing;
for (const file of files) {
  const { dev, ino } = statSync(file, { bigint: true });
  const identity = ino === 0n ? realpathSync.native(file) : dev + ':' + ino;
  if (seen.has(identity)) {
    console.log('Same file as ' + seen.get(identity) + ' (counted once): ' + file);
    continue;
  }
  seen.set(identity, file);
  const input = readFileSync(file);
  const lines = input.toString('utf8').split(/\r?\n/);
  if (limit && bytes <= limit && bytes + input.length > limit) {
    const line = input.subarray(0, limit - bytes).toString('utf8').split('\n').length;
    crossing = file + ':' + line;
  }
  bytes += input.length;
  console.log(input.length + ' bytes  ' + file);
  let fence;
  let start;
  let paragraph = [];
  function flush() {
    const prose = paragraph.join(' ').replace(/\s+/g, ' ').replace(/^(?:[-*+]|\d+[.)])\s/, '');
    paragraph = [];
    // Ignore short labels. This filter has no bearing on the byte count.
    if (prose.length < minPassageLength) return;
    for (const text of passagesIn(prose)) {
      if (!passages.has(text)) passages.set(text, []);
      passages.get(text).push(file + ':' + start);
    }
  }
  for (const [index, raw] of lines.entries()) {
    const line = raw.trim();
    const marker = /^(\x60{3,}|~{3,})/.exec(line)?.[0];
    if (fence) {
      if (marker?.startsWith(fence) && line === marker) fence = undefined;
      continue;
    }
    if (!line || marker || /^#{1,6}\s/.test(line)) {
      flush();
      fence = marker;
      continue;
    }
    if (/^(?:[-*+]|\d+[.)])\s/.test(line)) flush();
    if (!paragraph.length) start = index + 1;
    paragraph.push(line);
  }
  flush();
}
console.log('Total: ' + bytes + ' bytes in ' + seen.size + (seen.size === 1 ? ' distinct file' : ' distinct files'));
if (crossing) console.log('First byte beyond ' + limit + ' at ' + crossing);
const repeats = new Set();
for (const locations of passages.values()) {
  if (locations.length > 1) repeats.add(locations.join(', '));
}
for (const locations of repeats) console.log('Repeated passage: ' + locations);
