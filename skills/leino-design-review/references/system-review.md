# B3. Verify a design system or handoff

Use when the assignment includes an editable library, component mapping, token transfer or implementation handoff. Limit the inspection to affected contracts. Stay read-only on the original. For a static image, report only what is visible.

## Set an independent expectation

Identify the revision and the consumer. For documentation of current behavior use the implemented contract. For a redesign separate intended departures from protected operations. For a new component check the proposed contract and mark approval status. For implementation use the accepted design and explicitly recorded exceptions.

Use the smallest independent list that can expose a mismatch. A parity claim needs a concrete, nonempty scope. If it is unavailable, state what remains unverified. Separate visual quality, editable structure and downstream behavior. Each needs its own evidence.

| Target | Compare with the expectation |
| --- | --- |
| Tokens and styles | Key, type, scope, unit, value, code name, alias target and resolution per mode. Check alpha on actual backgrounds, font metrics and effect order. Distinguish local overrides from defaults. For a transfer compare both ends with the original accepted values and inspect untouched entries |
| Component | Enumerate required combinations by axis and value, retaining multiplicity. Distinguish invalid and unillustrated states. Inspect the root and relevant descendants in each combination. Match an unambiguous path, layer type, bound property, token identity and permitted literal exceptions |
| Public operation | Trace the exposed property to a visible change and back to the caller. Check conditional defaults, empty content, model updates and slot replacement. Try a local edit, state changes and restoration on an authorized instance copy. For a shared update check propagation separately |
| Screen | Compare expected names, sizes, regions and states. Cover in-scope pages and section children, including the frame root. Confirm instance origins when a library is required. Confirm intended artwork, editable content, effective scale, layout on resize, overlays, clipping, focus and control positions at the affected breakpoints |
| Handoff | Inspect the actual exported symbol, mapping template, rendered example and consuming version. Record untested cross-file imports, publication, runtime actions or exports separately |

## Check the checker

When relying on a new or changed automated check, try a known good case and one isolated change per important failure mode on disposable inputs. Predict which observation should change. Verify the check identifies the right object and reason, that unrelated cases remain stable and that restoring the input restores the result.

- Substitute one equally valued token from another role in a single variant. Verify the binding comparison catches that variant.
- Duplicate one variant and omit another while preserving the total. Require both differences.
- Disconnect a control from its target in one size. Try an ambiguous path, an empty expectation or an omitted root when testing coverage.
- Change opacity while retaining RGB. Verify the affected foreground and background pairs. When tracking existing failures, compare their identities as well as the count.
- For an editable frame check, try a flattened copy at the same dimensions. Verify intentional image content remains allowed.

Use relevant cases only. Prefer existing tests when they already establish the property. If a probe cannot be run, report its scope and avoid claiming that a passing result rules it out.
