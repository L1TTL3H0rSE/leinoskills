# Synchronize design tokens and styles

For a transfer between a design tool and source code, identify the accepted baseline, authoritative store, authorized direction and exact scope. Keep candidates separate from decisions. A seed creates starting bindings for exploration. Preserve subsequent edits when resuming.

## Make the round trip verifiable

1. Capture the agreed change independently of the destination. Retain the source revision, keys, types, units, values, aliases, modes and permitted additions, renames or removals. For a partial transfer use an explicit nonempty list. Record the current destination and any unrelated draft changes.
2. Update the authoritative source using the project's existing path. For SCSS include affected mixin branches, typed registries, generated consumers and catalog entries as applicable. Resolve declarations in their selector, theme and breakpoint. Keep different values of the same name in different contexts distinct. Preserve unsupported expressions for resolution by the actual build or an explicit decision.
3. Re-extract the changed scope from that source. Compare it to the frozen decision **before** propagating anything back. Resolve any missing, extra, duplicate or mismatched entry first. For example, a value accepted at 12 px must still resolve to 12 px after a rem conversion.
4. Preview the diff. Apply authorized changes by stable identity, retaining bindings and untouched objects. Read the result back. Check the approved set against the independent record and compare unrelated items with their earlier state. A second preview should propose no additional changes.
5. Check a representative consumer at the affected sizes and modes. Refresh owned documentation from the same material. Record input revisions for each generated output, including typography, motion and breakpoints when used. Verify the consumer actually picked up the change.

If interrupted, keep the last confirmed operation and remaining scope. Inspect live values before resuming a partial write. Separate an intentional proposal from drift in an accepted value. Reconcile compatibility and existing references before replacing an identity.

## Preserve semantics

| Input | What must survive |
| --- | --- |
| Names and bindings | Reversible mapping per collection or style family, collision checks, code spelling, scope, alias target and resolved value in each supported mode. Check actual bindings even when different tokens resolve to the same value |
| Scales | Roles with independent reasons to change stay independent. Keep radius and spacing distinct even where numbers coincide. Introduce a primitive layer when semantic aliases consume it. Check ordering, gaps and real uses before adding a step |
| Color | Preserve alpha in eight-digit hex and distinguish RGB channels from opacity supplied by the consumer. Composite the actual foreground, overlays and background in render order before contrast checks. Use the applicable requirement for that pair and state |
| Dimensions | Keep units and conversion basis. Test percentage radii on a nonsquare shape. A large scalar corner radius gives a capsule where 50% can produce an ellipse |
| Text | Inspect actual family, loaded face, weight, tracking, size and line height with units. Preserve the difference between relative and absolute leading. Verify font substitution, glyphs and wrapping with representative content |
| Effects and motion | Retain layer order, offsets, spread, blur, color and opacity. Distinguish stroke, shadow, backdrop blur and focus outline. Check duration, easing and trigger in a medium that can demonstrate them |

For Figma, inspect the collection, mode, scopes, code syntax, style and variable on the property that owns the value. Confirm alias resolution and ancestry through an instance. Keep composite styles coherent. Record a bounded approximation and the exact implementation rule if the editor cannot represent a value. A screenshot cannot establish binding identity.
