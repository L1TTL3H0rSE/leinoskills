# Component contracts

Start with consumer operations. What can vary independently, what must stay linked, and what must survive a change?

| Boundary | Reason |
| --- | --- |
| Local composition | Changes with this screen or flow |
| Private part | Maintains an invariant of its owner |
| Public component | A consumer can use it for a named purpose and receive shared updates while retaining local content |

Neither a domain name nor one consumer precludes a component. Repeated appearance alone is weak evidence.

When a code counterpart is in scope, [map the component contract](component-mapping.md) before deriving editor properties.

## Expose the operation

Use the medium's ordinary controls for editable text, independent visibility, a compatible child choice, arbitrary content or mutually exclusive variants. Expose a stable nested operation only if consumers need it. A routine edit that requires breaking the link or navigating private internals signals a missing capability.

Keep independent states composable. Loading, focus and a selected appearance may coexist. Hover and active may resolve to one paint while focus remains separate. Check actual precedence in the source. Show meaningful combinations and identify gaps without removing capabilities to shrink the matrix.

## Replaceable content

Verify that changing the public input actually replaces the visible content. Try default, custom and empty content and a switch back. Disabling a default icon must leave custom content intact unless the operation hides the entire area. Keep space for an empty region only when the contract calls for it.

Give the outer gap a single owner. Check the net spacing including padding inside supplied content. A full-width table may supply its own inset. A plain paragraph might need the container's. Keep structural actions such as close outside replaceable content but in the correct region. Try a long heading and hiding the section.

## Reuse and change

Inspect the actual sizes, nested defaults, field labels, hints, errors, icons and content areas. Prefer supported settings over styling internal elements. Two versions may give the same size name different geometry. Preserve built-in affordances such as the text value and label of a color field.

When switching families, map values by meaning, apply compatible settings, reacquire affected children and verify content, sizing, icons and state. Preserve meaningful local choices and compare old styling overrides with the new defaults. For variable lists, add and remove items before scaling up. Use repeated rows or a content area instead of a fixed stock of hidden rows.

## Consumer trial

For a new or changed reusable boundary, predict the shared effect and local invariants. Use independent examples with distinct content. Edit one, resize it and switch states. Check the other stays independent. In an authorized sandbox change a shared property and verify propagation to both with local changes intact. Restore temporary changes and verify the end state.

Inspect values, links and rendering. Repeated manual repair signals fragility. Distinguish a compatible edit, an explicit migration and a request beyond the contract. Author checks alone cannot establish that a new consumer can use the artifact unaided.
