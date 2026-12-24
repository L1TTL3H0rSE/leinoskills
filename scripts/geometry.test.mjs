import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { scan, compare, chromiumDriver } from '../skills/leinodesign/scripts/geometry.mjs';

test('standalone designer and reviewer ship identical geometry tools', () => {
  for (const file of ['scripts/geometry.mjs', 'references/geometry.md']) {
    const source = role => readFileSync(new URL('../skills/' + role + '/' + file, import.meta.url), 'utf8');
    assert.equal(source('leinodesign'), source('leino-design-review'));
  }
});

test('compare isolates additions, resolutions and changes and rejects incompatible runs', () => {
  const snapshot = { state: 'open', width: 900, height: 600, tolerance: 1, rules: [] };
  const entry = (target, px) => ({ kind: 'outside', target, px });
  const a = { ...snapshot, findings: [entry('a', 2), entry('b', 3), entry('c', 4)] };
  const b = { ...snapshot, findings: [entry('a', 2), entry('b', 9), entry('d', 4)] };
  const result = compare(a, b);
  assert.deepEqual(result.added, [entry('d', 4)]);
  assert.deepEqual(result.resolved, [entry('c', 4)]);
  assert.deepEqual(result.changed, [{ before: entry('b', 3), after: entry('b', 9) }]);
  assert.deepEqual(result.unchanged, [entry('a', 2)]);
  for (const override of [{ state: 'closed' }, { width: 600 }, { rules: [{}] }, { tolerance: 2 }])
    assert.throws(() => compare(a, { ...b, ...override }), /Different/);
});

test('rendered states, intentional scroll and overlays', {
  skip: process.env.PLAYWRIGHT_CORE ? false : 'Set PLAYWRIGHT_CORE to run Chromium checks'
}, async t => {
  const browser = await chromiumDriver().launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ viewport: { width: 480, height: 640 } });
  await page.setContent(`<style>
    *{margin:0;font:14px/16px monospace}
    #ruler{position:relative;margin-top:64px;height:32px;width:200px}
    #tick{position:absolute;bottom:0;left:100%;transform:translateX(-50%)}
    #title{position:absolute;top:24px;left:180px}
    .clip,.scroll{width:60px;white-space:nowrap}
    .clip{overflow:clip}.scroll{overflow:auto}
    #a,#b{height:10px;width:100px}#b{margin-left:10px}
    #cover{position:fixed;inset:0 auto auto 0;width:128px;height:40px}
    #action{position:absolute;top:4px;left:4px}
    #hide{display:none}
    </style>
    <div id="title">Status</div><div id="ruler"><span id="tick">20:00</span></div>
    <div class="clip"><div><span id="value">Amount 123456</span></div></div>
    <div class="scroll"><span id="ok">Amount 123456</span></div>
    <div id="short" style="height:5px;margin-bottom:20px">Short</div>
    <div id="a"></div><div id="b"></div>
    <div id="hide" class="clip">Hidden detail 123456</div>
    <button id="action">Run</button><div id="cover"></div>`);
  const options = { rules: [
    { type: 'insideY', selector: '#tick' }, { type: 'singleLine', selector: '#tick' },
    { type: 'alignX', selector: '#a,#b' }, { type: 'separate', selector: '#tick,#title' },
    { type: 'inside', selector: '#value', container: '.clip' }
  ] };
  const first = await scan(page, options);
  const has = (s, kind, target) => s.findings.some(f => f.kind === kind && f.target === target);
  assert.ok(has(first, 'covered', '#action'));
  assert.ok(has(first, 'text-outside', '#short'));
  assert.ok(has(first, 'clipped-text', '#value'));
  assert.ok(has(first, 'alignX', '#b'));
  assert.ok(has(first, 'inside', '#value'));
  assert.ok(!has(first, 'clipped-text', '#ok'));
  assert.ok(!first.findings.some(f => f.target === '#hide'));
  assert.ok(!has(first, 'insideY', '#tick'));
  await page.focus('#action');
  await page.addStyleTag({ content: '#ruler { overflow-wrap:anywhere } #b {margin-left:0}' });
  const original = await page.content();
  const second = await scan(page, options);
  assert.equal(await page.content(), original);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'action');
  assert.equal(await page.evaluate(() => document.querySelector('#ruler').scrollHeight), 32);
  for (const kind of ['split-token', 'insideY', 'singleLine', 'outside']) assert.ok(has(second, kind, '#tick'), kind);
  assert.ok(has(second, 'focus-covered', '#action'));
  assert.ok(has(second, 'separate', '#title') || has(second, 'separate', '#tick'));
  assert.ok(second.findings.some(f => f.kind === 'text-overlap'));
  assert.ok(compare(first, second).resolved.some(f => f.kind === 'alignX'));
  const missing = await scan(page, { rules: [{ type: 'inside', selector: '#hide' }] });
  assert.ok(has(missing, 'missing-target', '#hide'));
  await assert.rejects(scan(page, { rules: [{ type: 'typo', selector: 'div' }] }), /Invalid rule/);
  await page.setContent('<div style="width:700px">Wide</div>');
  assert.ok((await scan(page)).findings.some(f => f.kind === 'page-scroll-x'));
});
