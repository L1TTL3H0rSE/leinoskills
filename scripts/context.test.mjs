import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../skills/agent-docs/scripts/context.mjs', import.meta.url));

function run(cwd, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' });
  assert.ifError(result.error);
  return result;
}

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'leinoskills-context-'));
  t.after(() => rmSync(dir, { recursive: true }));
  return dir;
}

test('counts distinct files in order, finds the first excess byte and reports only prose locations', (t) => {
  const dir = fixture(t);
  const rule = 'Rebuild the library before running its consumers if the public exports changed.';
  const first = '# Guide\r\n\r\n' + rule.replace('before running', 'before\r\nrunning') + '\r\n';
  const second = 'Я\n' + '\n' + rule + '\n\n~~~md\n' + rule + '\n~~~';
  writeFileSync(join(dir, 'a.md'), first);
  writeFileSync(join(dir, 'b.md'), second);
  const bytes = Buffer.byteLength(first + second);
  const measure = (limit) => run(dir, '--limit', String(limit), 'a.md', './a.md', 'b.md');
  const result = measure(Buffer.byteLength(first + 'Я\n\n'));
  assert.equal(result.status, 0, result.stderr);
  assert.ok(result.stdout.includes('Total: ' + bytes + ' bytes in 2 distinct files'));
  assert.match(result.stdout, /First byte beyond \d+ at b\.md:3/);
  assert.match(result.stdout, /^Repeated passage: a\.md:3, b\.md:3$/m);
  assert.ok(!result.stdout.includes(rule));
  assert.doesNotMatch(measure(bytes).stdout, /First byte beyond/);
});

test('finds a repeated instruction inside different paragraphs without repeating identical findings', (t) => {
  const dir = fixture(t);
  const rule = 'Run every check, including packaging, for every edit.';
  const secondRule = 'Публикация требует явного разрешения владельца.';
  const shared = rule + ' ' + secondRule;
  writeFileSync(join(dir, 'root.md'), 'Use the guide. ' + shared + '\n\n~~~\n' + shared + '\n~~~\n');
  writeFileSync(join(dir, 'cli.md'), '# CLI\n\n' + shared + ' Follow the CLI guide.');
  const result = run(dir, 'root.md', 'cli.md');
  assert.equal(result.status, 0, result.stderr);
  const repeats = result.stdout.split(/\r?\n/).filter((line) => line.startsWith('Repeated passage'));
  assert.deepEqual(repeats, ['Repeated passage: root.md:1, cli.md:3']);
  assert.ok(!result.stdout.includes(rule));
});

test('counts case variants according to the filesystem', (t) => {
  const dir = fixture(t);
  const rule = 'Check the public entrypoints when changing the shared library exports.';
  writeFileSync(join(dir, 'README.md'), rule);
  const other = join(dir, 'readme.md');
  const sameFile = existsSync(other);
  if (!sameFile) writeFileSync(other, rule);

  const bytes = Buffer.byteLength(rule);
  const result = run(dir, '--limit', String(bytes), 'README.md', 'readme.md');
  assert.equal(result.status, 0, result.stderr);
  if (sameFile) {
    assert.ok(result.stdout.includes('Total: ' + bytes + ' bytes in 1 distinct file'), result.stdout);
    assert.doesNotMatch(result.stdout, /First byte beyond|Repeated passage/);
  } else {
    assert.ok(result.stdout.includes('Total: ' + bytes * 2 + ' bytes in 2 distinct files'), result.stdout);
    assert.match(result.stdout, /First byte beyond \d+ at readme\.md:1/);
    assert.match(result.stdout, /Repeated passage: README\.md:1, readme\.md:1/);
  }
});

test('rejects empty input, invalid limits and missing files', () => {
  for (const args of [[], ['--limit', '-1', cli], [cli + '.missing']]) {
    assert.notEqual(run(tmpdir(), ...args).status, 0);
  }
});

test('link destinations and inline code cannot create repeated sentences on their own', (t) => {
  const dir = fixture(t);
  const target = '../../packages/ui/src/composables/useLatestRead.ts';
  const lines = [
    'Для чтения есть [получение данных](' + target + '). Следуйте правилам запроса.',
    'Внутри формы выдача и подпись используют [разные вызовы](' + target + '). Учитывайте владельца.',
    'See `' + target + '`.',
    'See `' + target + '`.',
    target,
    target,
  ];
  writeFileSync(join(dir, 'links.md'), lines.join('\n\n'));
  const check = () => run(dir, 'links.md');
  const before = check();
  assert.equal(before.status, 0, before.stderr);
  assert.doesNotMatch(before.stdout, /Repeated passage/);
  const rule = 'Always run the [public API validation](' + target + ') before publishing the archive.';
  writeFileSync(join(dir, 'links.md'), 'First path. ' + rule + '\n\nSecond path. ' + rule);
  assert.match(check().stdout, /Repeated passage: links\.md:1, links\.md:3/);
});

function diagnose(cwd, input, ...files) {
  const loaded = fileURLToPath(new URL('../skills/agent-docs/scripts/loaded.mjs', import.meta.url));
  return spawnSync(process.execPath, [loaded, ...files], { cwd, encoding: 'utf8', input });
}

test('matches only diagnostic instructions, reports original UTF-8 bytes and never prints text', (t) => {
  const dir = fixture(t);
  const rule = '# Local rules\r\n' + 'Общие правила для всех пакетов приложения.\r\n';
  const cut = rule + 'Проверь';
  const full = 'Check affected links before publishing.';
  const other = 'PRIVATE unrelated text that may reappear later in a user request';
  writeFileSync(join(dir, 'first.md'), full + '\n');
  writeFileSync(join(dir, 'second.md'), cut + ' код после сборки.');
  writeFileSync(join(dir, 'other.md'), other);
  const message = (role, text) => ({ type: 'message', role, content: [{ type: 'input_text', text }] });
  const wrap = (text) => '# AGENTS.md instructions for fixture\n\n<INSTRUCTIONS>\n' + text + '\n</INSTRUCTIONS>';
  const input = JSON.stringify([
    message('developer', wrap(other)),
    message('user', wrap('PRIVATE\n\n' + full + '\n\n' + cut.replaceAll('\r', ''))),
    message('user', other),
  ]);
  const result = diagnose(dir, input, 'first.md', 'second.md', 'other.md');
  assert.equal(result.status, 0, result.stderr);
  const [a, b, c] = JSON.parse(result.stdout).files;
  assert.equal(a.status, 'full');
  assert.equal(b.status, 'prefix');
  assert.equal(b.matchedBytes, Buffer.byteLength(cut));
  assert.equal(b.firstUnconfirmedLine, 3);
  assert.equal(c.status, 'not-confirmed');
  assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE|Общие правила|affected links/);
});

test('rejects missing or unsupported diagnostics without exposing input', () => {
  for (const input of ['', 'PRIVATE invalid data', '{"error":"PRIVATE"}', '[]']) {
    const result = diagnose(tmpdir(), input, 'AGENTS.md');
    assert.notEqual(result.status, 0);
    assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE/);
  }
});
