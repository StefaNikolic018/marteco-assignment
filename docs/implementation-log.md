# Implementation Log

This document summarizes the main milestones behind the final submission.

## 2026-07-16

### Architecture and data-flow reset

- Moved the `/activity` screen out of a monolithic page into `features/activities`.
- Kept `app/activity/page.tsx` as a thin route entry point.
- Prepared the codebase for server-side filtering, pagination, and detail loading.

### Baseline capture

- Recorded the original 100k browser measurements and screenshots.
- Added a dedicated performance notes document so later changes could be compared against the original state.

### Query-layer optimization

- Moved filtering, sorting, pagination, and aggregate computation into SQL.
- Reviewed SQLite query plans before adding indexes.
- Added targeted support for grouped related-count lookups and duration-based sorting.

### UI and correctness follow-up

- Added loading, empty, error, and not-found states.
- Improved mobile behavior and filter feedback.
- Fixed the empty-result aggregate edge case by normalizing nullable SQLite aggregate values.

## 2026-07-17

### Scope refinement

- Reduced the optional visualization to a compact severity chart rendered from server aggregates.
- Removed broader overview logic that added client complexity without helping the assignment goal enough.

### Larger-dataset validation

- Seeded dedicated `250000` and `500000` row databases for follow-up checks.
- Re-ran benchmarks against the larger datasets to confirm the server-driven flow still behaved predictably.

### Maintainability pass

- Split route-facing components from small UI primitives.
- Centralized repeated constants, labels, and formatting helpers.
- Kept shared abstractions limited to places with clear duplication.

### Navigation polish

- Preserved scroll position when closing the detail panel.
- Added a small floating back-to-top control without moving the page to a client-rendered model.

### Documentation pass

- Added a public architecture overview.
- Refined the performance notes into a clearer dataset-by-dataset reference.

## 2026-07-18

### Repository preparation

- Final repository cleanup, commit grouping, and submission-oriented documentation were prepared on `2026-07-18`.
- The repository was structured so the final push can present the work as a small set of coherent commits instead of one large mixed diff.
- Added the final `250000`- row browser screenshots under `docs/measurment-results/` and linked them from the performance notes.
