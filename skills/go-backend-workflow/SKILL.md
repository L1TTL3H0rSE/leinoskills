---
name: go-backend-workflow
description: "Implement or review Go services and libraries, including HTTP/RPC handlers, SQL, generated contracts, concurrency and resource lifetimes."
---

# Go backend

Locate the owning module, workspace and replacements, nearby implementation and tests. Trace the affected request or message through service logic, storage and observable response, events or cache. Check the actual consumers of changed contracts. Root commands may skip modules.

## Ownership and shape

- Parse transport syntax in handlers. Pass context and application arguments to the use case, which owns business validation and ordering across transports. Reuse existing error mapping and wiring. A simple operation may need no new layer.
- Define interfaces near real consumers, including a test fake. Where sqlc already supplies the query interface, use it directly unless an adapter adds semantics. Share inputs and patch types when meanings match. Keep distinct views for redaction, aggregation or versioning.
- Wire dependencies at the composition root. Remove obsolete wrappers, mappers and registrations created by a change. Leave unrelated architecture intact.
- Prefer early exits, direct loops and supported standard library operations. Keep values typed without JSON round trips. Validate external numbers before narrowing. For zero to N items with a known upper bound, preallocate capacity with zero length. Preserve order, duplicates and nil versus empty JSON arrays.
- Comment non-obvious contracts, concurrency and exceptions. Preserve required godoc and generator conventions.

## Failure and lifetime

Propagate request or call context to storage and clients. Release timeouts with `defer cancel()`. Preserve error chains with `%w` and classify via `errors.Is` or `errors.As`. Distinguish missing, denied, unavailable and unexpected failures. Keep internal diagnostics in the established logger or trace, avoid duplicate logs and never disguise failures as empty success.

Look for a batch API before parallelizing per-item reads. Define goroutine ownership, bounds, cancellation, error collection and joining. Close owned resources even on partial startup. Shutdown after request cancellation may require a separate bounded context.

## Writes and boundaries

- Preserve PATCH presence separately from false, zero and empty strings. When JSON null differs from omission, a pointer alone may be insufficient.
- Check rows affected at write time. Keep related writes on transaction-bound queries and handle commit failures. Publish success under the existing delivery contract only once persistence is confirmed. Do not retry the whole mutation on notification failure.
- For access, command replay, SQL, generated contracts or lifecycle changes, read the matching section of [repository adaptation](references/repository-adaptation.md). Use the owning schema and generator. Preserve applied migrations and inspect regenerated types and callers.
- Verify affected wire details such as JSON names, statuses, ordering, protobuf field numbers, message subjects and retry semantics. See [examples](references/examples.md) for specific patterns.

## Verification

Format changed Go files and inspect the complete change including wiring and generated output. Run required checks in affected modules and consumers. Avoid unrelated regeneration, dependency and toolchain changes.

Test observable effects, forwarded arguments and failure behavior. Fakes can verify a use case. SQL, rollback and transaction ordering need appropriate integration evidence. For concurrency changes use relevant race and cancellation checks. Avoid parallel tests sharing mutable process state. State any missing coverage or unavailable dependencies.
