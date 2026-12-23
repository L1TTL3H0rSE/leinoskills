import { readFileSync } from 'node:fs';

// Consume a fresh local diagnostic on stdin. Never echo its contents, even on a parse error.
const files = process.argv.slice(2);
if (!files.length || process.stdin.isTTY) {
  throw new Error('Usage: codex debug prompt-input | node loaded.mjs FILE...');
}

function instructions() {
  let records;
  try {
    records = JSON.parse(readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    throw new Error('Missing or invalid diagnostic JSON');
  }
  if (!Array.isArray(records)) throw new Error('Unsupported diagnostic format');
  const blocks = [];
  for (const message of records) {
    if (message?.type !== 'message' || message.role !== 'user' || !Array.isArray(message.content)) continue;
    for (const part of message.content) {
      if (part?.type !== 'input_text' || typeof part.text !== 'string') continue;
      const match = /^# AGENTS\.md instructions[^\n]*\n\s*<INSTRUCTIONS>\s*([\s\S]*)<\/INSTRUCTIONS>\s*$/.exec(part.text);
      if (match) blocks.push(match[1].replace(/\r\n/g, '\n').trim());
    }
  }
  if (!blocks.length) throw new Error('No supported instruction block. Loading could not be verified.');
  return blocks;
}

const blocks = instructions();
function compare(file) {
  const raw = readFileSync(file, 'utf8');
  const source = raw.trim().replace(/\r\n/g, '\n');
  const fileBytes = Buffer.byteLength(raw);
  if (!source) return { file, fileBytes, status: 'empty' };
  let longest = 0;
  for (const block of blocks) {
    // Match whole file text or a substantial prefix ending at the diagnostic boundary.
    // A heading shared with a different file is insufficient evidence of truncation.
    const head = source.slice(0, 40);
    for (let i = block.indexOf(head); i !== -1; i = block.indexOf(head, i + 1)) {
      if (i && block[i - 1] !== '\n') continue;
      const tail = block.slice(i);
      if (tail === source || tail.startsWith(source + '\n')) {
        return { file, fileBytes, status: 'full' };
      }
      if (source.startsWith(tail)) longest = Math.max(longest, tail.length);
    }
  }
  if (!longest) return { file, fileBytes, status: 'not-confirmed' };
  let end = raw.length - raw.trimStart().length;
  for (let n = 0; n < longest; n++) end += raw.startsWith('\r\n', end) ? 2 : 1;
  const prefix = raw.slice(0, end);
  return {
    file, fileBytes, status: 'prefix', matchedBytes: Buffer.byteLength(prefix),
    firstUnconfirmedLine: prefix.split('\n').length,
  };
}

console.log(JSON.stringify({ files: files.map(compare) }));
