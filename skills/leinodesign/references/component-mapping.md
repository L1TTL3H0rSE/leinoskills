# Map a design component to its implementation

Use this when the same component is maintained in an editor and in code. Start with a real consumer and the requested direction.

| Task | Authority | How to handle differences |
| --- | --- | --- |
| Document current behavior | Shipped definition, resolved styles and actual uses at the named revision | Reproduce it faithfully. Record observed implementation defects separately |
| Design a new component | Proposed operations and states, then the accepted contract | Test the proposal on a consumer. Keep proposed, accepted, published and implemented status distinct |
| Redesign an existing component | Current public contract plus explicitly accepted changes | Identify intended visual changes. Surface any required change to caller behavior for decision |
| Implement an accepted design | The approved version and its agreed deviations | Follow the project's implementation path. Verify rendered behavior against that version |

## Derive the surface

Inspect public inputs, defaults, emitted events, two-way values, slots, forwarded attributes and conditional children. In Vue include imported prop types, named and default `defineModel`, default slot content and dynamic slot names. Follow a use through wrappers to the element it controls. Treat search hits as candidates.

For each operation map the public input and default to an editor control, its target layer and a consumer test. Document runtime-only behavior such as callbacks and accessible names in the handoff. Check the reverse direction too. Each exposed control needs an implementable operation. A disabled boolean can map to a variant if it preserves independent states and the supported transitions back.

Resolve component-specific media and container conditions at their actual boundaries. Distinguish a documented responsive change from a new proposal. For each style branch ask who owns it, when it applies, what can coexist and which declarations actually win. For example, a close button owns its own focus. A row can have hover conditional on interactivity, selection and a warning at once. Separate semantic meaning from interaction. Verify the computed result for overlapping conditions. A passive group may need no state selector.

## Keep the contract usable

- Enumerate reachable combinations. Distinguish invalid combinations from supported ones omitted in the sample. Cover defaults, real consumers and risky intersections. Keep a compact matrix by delegating independent regions to private parts with stable public controls.
- Choose consistent property names, casing, axis order and corresponding layer names across variants. Bind each control to its actual targets. Try changing the content before switching size, state or family and then switch back.
- Keep visible label, icon, gap and hit area aligned across focus, selection and pending states. Check the outer ring in the parent and the body against adjacent rows. Preserve occupied space when an action temporarily changes appearance.
- For a leading icon, expandable text and trailing action, let the text shrink within the row. For peer columns assign space by their minimum usable widths. Exercise a long value next to a fixed action. Check the resulting width and overflow in the real renderer.
- For every necessary literal outside the scale, record the exact value, unit, source and property it applies to. Keep the exception local. A later system change should expose drift.

For a public addition, show the call a developer would write and a boundary case in the existing story format. Mark it as proposed until exercised. Where independent usability matters, have a consumer unfamiliar with the definition find it by name and description and build a second example.

Use the [consumer trial](components.md#consumer-trial) for a changed boundary. For a code connection inspect the target export, mapped defaults, slot usage and generated example. Verify the example with the relevant consumer. Report connection availability, publication and propagation separately.
