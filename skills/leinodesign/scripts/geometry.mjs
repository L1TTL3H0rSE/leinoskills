// Canonical source in leinodesign. Ship the same file with leino-design-review.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export async function scan(page, { state = 'initial', rules = [], tolerance = 1 } = {}) {
  if (!state || typeof state !== 'string' || !Number.isFinite(tolerance) || tolerance < 0 ||
      !Array.isArray(rules)) throw new Error('Expected state, nonnegative tolerance and rules array');
  const viewport = page.viewportSize();
  const result = await page.evaluate(measure, { rules, tolerance, viewport });
  return { state, rules, tolerance, ...result };
}

// Self-contained for Playwright. No style changes, injected elements, scrolling or focus changes.
async function measure({ rules, tolerance: eps, viewport }) {
  await document.fonts.ready;
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const root = document.documentElement;
  const width = viewport?.width ?? innerWidth;
  const height = viewport?.height ?? innerHeight;
  const findings = [];
  const paths = new Map();
  function path(el) {
    if (!paths.has(el)) {
      let key = el.localName;
      if (el.id && document.getElementById(el.id) === el) key = '#' + CSS.escape(el.id);
      else if (el.parentElement) {
        const pos = Array.prototype.indexOf.call(el.parentElement.children, el) + 1;
        key = path(el.parentElement) + '>' + key + ':nth-child(' + pos + ')';
      }
      paths.set(el, key);
    }
    return paths.get(el);
  }
  const round = n => Math.round(n * 10) / 10;
  const box = r => [r.x, r.y, r.width, r.height].map(round);
  const numberOfLines = rects => new Set(rects.map(r => Math.round(r.top))).size;
  const seen = new Set();
  function report(kind, el, rect, other, detail, rule = null) {
    const target = typeof el === 'string' ? el : path(el);
    const related = other ? path(other) : null;
    const key = JSON.stringify([kind, target, related, rule, detail.edge]);
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ kind, target, related, rule, box: rect && box(rect), ...detail });
  }
  function edges(el, r, owner, horizontal, vertical, kind, rule) {
    const b = owner.getBoundingClientRect();
    const offsets = { top: b.top - r.top, bottom: r.bottom - b.bottom, left: b.left - r.left, right: r.right - b.right };
    for (const [edge, delta] of Object.entries(offsets)) {
      if ((['left', 'right'].includes(edge) ? horizontal : vertical) && delta > eps)
        report(kind, el, r, owner, { edge, px: round(delta), boundary: box(b) }, rule);
    }
  }

  const nodes = new Map();
  const text = [];
  function sticky(el) {
    for (let a = el; a; a = a.parentElement) if (nodes.get(a)?.sticky) return a;
    return null;
  }
  const range = document.createRange();
  const isClip = v => v === 'hidden' || v === 'clip';
  const isScroll = v => v === 'auto' || v === 'scroll';
  const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const docWidth = Math.max(root.scrollWidth, document.body?.scrollWidth ?? 0);
  if (docWidth > width + eps) report('page-scroll-x', root, root.getBoundingClientRect(), null, { px: docWidth - width });

  for (const el of document.querySelectorAll('body, body *')) {
    if (!(el instanceof HTMLElement) || !visible(el) || el.closest('option,script,style,template')) continue;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    if ((!r.width && !r.height) || (r.width <= 1 && r.height <= 1 && (cs.clipPath !== 'none' || cs.clip !== 'auto'))) continue;
    const cx = isClip(cs.overflowX), cy = isClip(cs.overflowY);
    const sx = isScroll(cs.overflowX), sy = isScroll(cs.overflowY);
    nodes.set(el, { r, cx, cy, sx, sy, sticky: cs.position === 'sticky' });
    if (sx && el.scrollWidth > el.clientWidth + eps)
      report('scroll-x', el, r, null, { px: el.scrollWidth - el.clientWidth });
    const parent = el.parentElement;
    const p = nodes.get(parent);
    if (p && cs.position !== 'fixed' && cs.display !== 'inline' && p.r.width && p.r.height)
      edges(el, r, parent, !p.sx, !p.sy, 'outside');

    for (const node of el.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.data.trim()) continue;
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter(b => b.width && b.height);
      if (!rects.length) continue;
      const layer = sticky(el);
      for (const b of rects) {
        text.push({ el, b, layer });
        if (cs.display !== 'inline')
          edges(el, b, el, !cx && !sx, !cy && !sy, 'text-outside');
      }
      if (rects.length > 1) {
        for (const m of node.data.matchAll(/[\p{L}\d]+(?:[:.,/-][\p{L}\d]+)*/gu)) {
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[0].length);
          const count = numberOfLines([...range.getClientRects()]);
          if (count > 1) report('split-token', el, r, null, { lines: count });
        }
      }
      let checkX = true, checkY = true;
      for (let a = el; a; a = a.parentElement) {
        const info = nodes.get(a);
        if (!info) continue;
        if (info.cx || info.cy) for (const b of rects) edges(el, b, a, checkX && info.cx, checkY && info.cy, 'clipped-text');
        if (info.sx) checkX = false;
        if (info.sy) checkY = false;
        if (!checkX && !checkY) break;
      }
    }
  }
  // Sweep individual glyph runs. Container intersections alone include legitimate chart layers.
  text.sort((a, b) => a.b.top - b.b.top);
  for (const [i, { el, b }] of text.entries()) {
    for (let j = i + 1; j < text.length && text[j].b.top < b.bottom - eps; j++) {
      const t = text[j];
      // A sticky header normally slides over scrolling text. Probe focus separately.
      if (el === t.el || text[i].layer !== t.layer) continue;
      const dx = Math.min(b.right, t.b.right) - Math.max(b.left, t.b.left);
      const dy = Math.min(b.bottom, t.b.bottom) - t.b.top;
      if (dx > eps && dy > eps) {
        const [first, second] = path(el) < path(t.el) ? [text[i], t] : [t, text[i]];
        report('text-overlap', first.el, first.b, second.el, { intersection: [round(dx), round(dy)], otherBox: box(second.b) });
      }
    }
  }

  for (const [el, { r }] of nodes) {
    const focused = document.activeElement === el && el !== document.body;
    if (!focused && !el.matches('button,a[href],input,select,textarea,[role=button],[tabindex]')) continue;
    const left = Math.max(0, r.left), right = Math.min(innerWidth, r.right);
    const top = Math.max(0, r.top), bottom = Math.min(innerHeight, r.bottom);
    if (right <= left || bottom <= top) {
      if (focused) report('focus-outside', el, r, null, {});
      continue;
    }
    const hits = [0.2, 0.5, 0.8].map(t => document.elementFromPoint((left + right) / 2, top + (bottom - top) * t));
    const blocked = hits.filter(hit => !el.contains(hit));
    if (blocked.length && (focused || (blocked.length === hits.length && !blocked.every(sticky))))
      report(focused ? 'focus-covered' : 'covered', el, r, blocked[0], { blocked: blocked.length });
  }

  for (const [index, rule] of rules.entries()) {
    const { type, selector } = rule;
    if (!['inside', 'insideY', 'singleLine', 'alignX', 'separate'].includes(type) || !selector)
      throw new Error('Invalid rule ' + index);
    const group = [...document.querySelectorAll(selector)].filter(visible);
    const min = type === 'alignX' || type === 'separate' ? 2 : 1;
    if (group.length < min) report('missing-target', selector, null, null, { matches: group.length }, index);
    for (const [i, el] of group.entries()) {
      const r = el.getBoundingClientRect();
      if (type === 'inside' || type === 'insideY') {
        const owner = rule.container ? el.parentElement?.closest(rule.container) : el.parentElement;
        if (!owner || !visible(owner)) report('missing-container', el, r, null, {}, index);
        else edges(el, r, owner, type === 'inside', true, type, index);
      } else if (type === 'singleLine') {
        range.selectNodeContents(el);
        const count = numberOfLines([...range.getClientRects()].filter(b => b.width && b.height));
        if (count > 1) report(type, el, r, null, { lines: count }, index);
      } else if (type === 'alignX' && i) {
        const ref = group[0].getBoundingClientRect();
        const delta = Math.max(Math.abs(r.left - ref.left), Math.abs(r.right - ref.right));
        if (delta > eps) report(type, el, r, group[0], { px: round(delta), boundary: box(ref) }, index);
      } else if (type === 'separate') {
        for (const other of group.slice(0, i)) {
          const ref = other.getBoundingClientRect();
          if (Math.min(r.right, ref.right) - Math.max(r.left, ref.left) > eps &&
              Math.min(r.bottom, ref.bottom) - Math.max(r.top, ref.top) > eps)
            report(type, el, r, other, { otherBox: box(ref) }, index);
        }
      }
    }
  }
  if (!nodes.size || (nodes.size === 1 && !text.length)) throw new Error('No rendered elements to scan');
  return { width, height, elements: nodes.size, findings };
}

export function compare(before, after) {
  const identity = s => JSON.stringify([s.state, s.width, s.height, s.tolerance, s.rules]);
  if (identity(before) !== identity(after)) throw new Error('Different states, viewports, tolerances or rules');
  const key = f => JSON.stringify([f.kind, f.target, f.related, f.rule, f.edge]);
  const old = new Map(before.findings.map(f => [key(f), f]));
  const added = [], changed = [], unchanged = [];
  for (const f of after.findings) {
    const prev = old.get(key(f));
    if (!prev) added.push(f);
    else if (['px', 'lines', 'blocked', 'intersection'].some(k => JSON.stringify(prev[k]) !== JSON.stringify(f[k])))
      changed.push({ before: prev, after: f });
    else unchanged.push(f);
    old.delete(key(f));
  }
  return { added, changed, resolved: [...old.values()], unchanged };
}

export function chromiumDriver() {
  const fromProject = createRequire(resolve('package.json'));
  if (process.env.PLAYWRIGHT_CORE) return fromProject(process.env.PLAYWRIGHT_CORE).chromium;
  for (const name of ['playwright', 'playwright-core', '@playwright/test']) {
    try { fromProject.resolve(name); } catch { continue; }
    return fromProject(name).chromium;
  }
  throw new Error('Run from a Playwright project or set PLAYWRIGHT_CORE to its absolute package path.');
}

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    size: { type: 'string', default: '1440x900' }, rules: { type: 'string' },
    baseline: { type: 'string' }, help: { type: 'boolean' }
  } });
  if (values.help) {
    console.log('node geometry.mjs FILE_OR_URL [--size 1440x900] [--rules rules.json] [--baseline scan.json]');
    return;
  }
  if (positionals.length !== 1 || !/^[1-9]\d*x[1-9]\d*$/.test(values.size))
    throw new Error('Expected one file or URL and a positive WIDTHxHEIGHT. See --help.');
  const url = /^(https?|file):\/\//.test(positionals[0]) ? positionals[0] : pathToFileURL(resolve(positionals[0])).href;
  const [width, height] = values.size.split('x').map(Number);
  const read = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const browser = await chromiumDriver().launch();
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    const response = await page.goto(url);
    if (response && !response.ok()) throw new Error('Page returned HTTP ' + response.status());
    const report = await scan(page, { rules: values.rules ? read(values.rules) : [] });
    if (errors.length) throw new Error(errors.join('\n'));
    if (values.baseline) report.diff = compare(read(values.baseline), report);
    console.log(JSON.stringify(report, null, 2));
    if (report.findings.some(f => f.rule !== null)) process.exitCode = 1;
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exitCode = 2; });
}
