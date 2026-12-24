# Browser geometry

Use on rendered HTML in a trusted local browser. Run from a project with Node.js 20+, Playwright and its Chromium, or point `PLAYWRIGHT_CORE` at an installed package directory. The tool installs nothing. For static images or unavailable browser access, inspect visually, record the missing measurements and keep claims limited to observed states.

## One settled page

Run from the Playwright project. Replace `<skill>` with this role's directory. Keep reports outside the product. Opening a URL executes the page in a normal browser. Use approved inputs and local test data.

```sh
node <skill>/scripts/geometry.mjs ./index.html --size 1280x720 --rules rules.json > scan.json
```

Omit `--rules` for advisory checks alone. A later author run can add `--baseline scan.json` with the same options and a different output file. Exit 0 means no strict failures, 1 means a violated contract, 2 means the run failed. Inspect the JSON even on 0. The CLI scans after load, font readiness and two animation frames. Use the existing browser scenario for asynchronous rendering, authentication, phones and interactions.

## In a Playwright scenario

Import from the role's own directory. Call after the intended state is visible, including after scrolling, keyboard movement, opening details, translation, missing data or recovery. A state ID identifies the fixture and action sequence, independent of the version. Keep device, zoom, locale and initial state the same across runs.

```js
import { scan } from './scripts/geometry.mjs';

const result = await scan(page, {
  state: 'compact-open-last',
  rules: [
    { type: 'insideY', selector: '.scale .tick' },
    { type: 'singleLine', selector: '.scale .tick' },
    { type: 'alignX', selector: '.scale, .series' },
    { type: 'inside', selector: '.value', container: '.panel' },
    { type: 'separate', selector: '.toolbar, .summary' }
  ]
});
const failures = result.findings.filter(f => f.rule !== null);
```

Supply only contracts justified by this state. For the CLI, `rules.json` is the same array with JSON quoting. A rule applies to every rendered match. A missing target fails. Containment uses the closest matching ancestor or the immediate parent. Use `insideY` for centered endpoint labels allowed to extend sideways. `singleLine` compares text fragment tops and suits plain labels. `alignX` compares both horizontal edges against the first match. `separate` checks each pair for intersection. Both group rules require at least two matches. Default tolerance is one CSS pixel for distances. Use the library's `tolerance` option for a different threshold.

## Interpret results

- `rule` is the zero-based rule index or null for a candidate. `target` and `related` locate elements. Rectangles are viewport-relative [x, y, width, height] in CSS pixels. A negative coordinate can be normal after scrolling.
- Triage parent escapes, clipped text through ancestors, intersecting text, split tokens, horizontal scrolling, covered controls and obscured focus. Inspect the relevant image and reproduce the action. Deliberate overlays, scroll regions, ellipses and long words can be valid. Check whether lost content can actually be reached. A page that fits the viewport can still hide a whole column.
- Scope is the current document's HTML. Hit testing samples three points and can miss partial coverage or pointer-transparent paint. Cross-layer sticky text is skipped. Canvas, SVG internals, pseudo-elements, shadow trees, embedded documents, color, meaning and optical alignment need separate checks. Test focus by moving it with the keyboard first.
- For authorized comparisons, import `compare` from the same module. `compare(before, after)` groups added, changed, resolved and unchanged signals by selectors, rule, kind and edge. It rejects different state IDs, viewport sizes, rules or tolerances. Structural edits can change selectors. Verify matched content, new failures and worsening measurements on screen. Group repeats by cause before reporting. Never count findings as distinct user defects.
