---
name: scss-workflow
description: "Write, refactor or review SCSS and Vue styles, including tokens, selectors, visual states, Sass APIs and responsive layout."
---

# SCSS workflow

Identify the intended visual change or preservation requirement. Inspect the template, actual states, style entrypoints and affected consumers. Before renaming a class or changing isolation, check dynamic bindings, fallthrough attributes, slots, teleports and external selectors. Keep markup and shared-library changes within scope.

## Tokens and Sass

- Choose tokens by semantic role. Verify the declaration, exact value, units and inheritance path to the rendered element. Preserve dimensions under scaling. Use fallbacks for genuinely optional values.
- Use custom properties for runtime values, cascade and state. Use Sass constants for compile-time thresholds. Ordinary viewport media conditions cannot resolve `var(--breakpoint)`.
- Separate a CSS-free Sass API from emitted foundations. Check what each build injects into SFCs and standalone styles. Keep global selectors, fonts and other output out of repeated injection. Prefer namespaced `@use` and public `@forward` where the project uses them.
- Inspect typography mixins before using them inside media rules. A declaration and an extension of a shared placeholder behave differently. Avoid extending another component's concrete selector.

## Selectors and state

Follow local naming. Without a convention use BEM block and element names, retain the base class with modifiers and avoid chains of elements. Keep nesting shallow. Check the resulting selector, order and specificity.

Use explicit state when the owner knows it. Prefer a positive attribute value when guaranteed. A relational selector such as `:has()` can express actual descendant focus, inherited disabled state or rendered slot content. Avoid mirroring browser state in JavaScript for styling. Test empty and populated branches.

When multiple parts change together, vary a small set of custom properties at the owner. Direct declarations suit isolated changes. Check combined hover, active, focus, disabled, busy and error precedence. Gate pointer hover where appropriate. Preserve visible keyboard focus on the control or its wrapper.

Use the child's supported props, slots and CSS parameters first. Check scoped transformations and actual DOM ancestry across portals. Justify `:deep()` and `!important` against actual consumer needs. Group repeated rules within one owner. Extract parameterized patterns where they share meaning. Animate named properties and preserve intended timing.

## Geometry

Distinguish layout boxes from painted outlines, shadows and borders before compensating with offsets, negative values or gap arithmetic. Fix the cause at its owner and compare sibling uses before introducing a local mode.

Use grid or flex with gap. Check minimum sizes on shrinking items, fixed icons, bounded scroll containers and visibility of the last action. Choose wrapping, truncation or scrolling by content. Respect existing breakpoints and justify new ones by an observed layout change. Keep local rules near their owner. Expose data-dependent geometry through small parameters and leave ordinary adaptation to CSS.

See [examples](references/examples.md) for state variables, nesting, outer strokes, layout parameters, Sass entrypoints and typography.

## Verify the affected contract

Compile through the real pipeline, including scoped transformations. Use configured lint and required project checks. For packages verify the shipped Sass, emitted CSS, runtime and assets through consumer imports.

For preservation compare generated selectors, specificity, order, values, units and conditions under the same build. Match data, fonts, theme and dimensions to the reference. Wait for fonts and a stable state for static images. Check changed transitions with motion enabled. Inspect constrained width and height, fullscreen when relevant, long text and affected input modes on the target engine.

Give review findings a location, violated constraint or avoidable dependency, and a simpler compatible fix. Matching pixels cannot establish structural clarity. Equivalent notation alone is no defect. Report unrelated visual issues separately.
