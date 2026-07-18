# High-Volume Activity Explorer

Optimized submission for the provided Next.js assignment focused on large-result-set handling, server/client boundaries, and measurable performance improvements.

## Outcome

Validated datasets:

- `100000` rows for the main before/after comparison
- `250000` rows for follow-up scaling validation

Key outcome:

- reduced the initial 100k browser request from `2.72 s` and `43,533 kB` transferred to `469.50 ms` and `1.0 MB`
- reduced LCP at 100k from `43.42 s` to `0.68 s`
- confirmed the server-driven flow still stays usable at 250k, with a recorded `1.72 s` local LCP and dedicated 250k browser screenshots

Detailed measurements and screenshots:

- [`docs/performance-baseline.md`](docs/performance-baseline.md)
- screenshot assets: [`docs/measurment-results/`](docs/measurment-results)

## Goal

The goal of this submission was to keep the existing functionality intact while fixing the biggest performance issues in a large-data Next.js screen.

Concretely, that meant:

- avoid loading the full activity dataset into the browser
- move expensive filtering, sorting, pagination, and aggregation work to the server
- keep the UI responsive with large seeded datasets
- measure the changes before and after the refactor

## Quick Start

Requirements:

- Node.js `23.10+`
- npm

Install:

```bash
npm install
```

### Run with 100k rows

Seed the default database:

```bash
npm run seed
```

Start the app:

```bash
npm run dev
```

Open:

- `http://localhost:3000/`
- `http://localhost:3000/activity`

### Run with 250k rows

Create a dedicated 250k database.

bash:

```bash
ACTIVITY_DB_PATH=./data/activities-250k.sqlite ACTIVITY_COUNT=250000 npm run seed
```

PowerShell:

```powershell
$env:ACTIVITY_DB_PATH = ".\data\activities-250k.sqlite"; $env:ACTIVITY_COUNT = "250000"; npm run seed
```

Start the app against that database.

bash:

```bash
ACTIVITY_DB_PATH=./data/activities-250k.sqlite npm run dev
```

PowerShell:

```powershell
$env:ACTIVITY_DB_PATH = ".\data\activities-250k.sqlite"; npm run dev
```

Optional cleanup in PowerShell after stopping the dev server:

```powershell
Remove-Item Env:ACTIVITY_DB_PATH
Remove-Item Env:ACTIVITY_COUNT
```

### Validate

```bash
npm test
npm run typecheck
npm run build
```

### Benchmark

The benchmark script measures the same server-side query path used by `/activity`.

250k benchmark:

```bash
npm run benchmark:250k
```

Filtered scenario only:

```bash
npm run benchmark -- --db ./data/activities-250k.sqlite --scenario filtered
```

500k was also explored as an additional stress test, but the main documented comparison in this submission is `100k -> 250k`.

## Documentation Guide

Additional project notes are split by purpose:

- [`docs/performance-baseline.md`](docs/performance-baseline.md)
  - raw measurements, evidence notes, benchmark numbers, and screenshot guidance
- [`docs/architecture-overview.md`](docs/architecture-overview.md)
  - folder structure, responsibility split, and request flow
- [`docs/implementation-log.md`](docs/implementation-log.md)
  - chronological summary of the major technical changes

## Problems Identified

The original starter worked functionally, but its data flow did not fit the dataset size:

- it loaded the full activity dataset from SQLite for the main list request
- it sent all rows, including detail JSON, to the browser
- it filtered, sorted, and aggregated data on the client
- it rendered too many rows at once
- it computed related activity counts inside render with repeated full-list scans

That combination created oversized payloads, expensive browser work, and poor responsiveness.

## What Changed

- moved the main `/activity` flow to a server-rendered page
- made URL search params the source of truth for filters, sorting, pagination, and selected detail
- pushed filtering, sorting, pagination, and summary stats into SQL
- kept summary statistics scoped to the full filtered dataset, not only the visible page
- split list and detail payloads so detail JSON is loaded only for a selected activity
- reviewed actual SQLite query plans before adding indexes
- added targeted indexes for `user_id` and `duration_ms DESC, timestamp_ms DESC`
- replaced the broader overview panel with a compact server-rendered severity chart
- added clear loading, empty, and error states
- added automated tests for parsing, filtering, detail loading, and aggregate correctness
- refactored the feature into clearer `page`, `ui`, `lib`, and `server` responsibilities

## Code Organization

The final structure is split by responsibility:

- `app/activity/page.tsx`
  - thin route entry point
- `features/activities/components/page/*`
  - route-facing screen pieces
- `features/activities/components/ui/*`
  - small reusable view primitives
- `features/activities/lib/*`
  - formatters and URL helpers
- `features/activities/server/*`
  - parsing, SQL helpers, and data-access logic
- `lib/database.ts`
  - SQLite connection and runtime index setup

## Measurements

### Baseline at 100k rows

- request duration: `2.72 s`
- waiting for server response: `2.50 s`
- content download: `215.27 ms`
- transfer size shown in DevTools: `43,533 kB`
- code-level JSON payload size: `43,533,185 bytes`
- LCP: `43.42 s`

### After the server-side list refactor at 100k rows

- request duration: `469.50 ms`
- waiting for server response: `428.47 ms`
- content download: `35.48 ms`
- overall transfer shown in DevTools: `1.0 MB`
- LCP: `0.68 s`

### 250k follow-up

- dataset: dedicated `250000`-row SQLite file
- seed time: `10.4 s`
- SQLite file size: `131,698,688 bytes` (`~125.6 MB`)

Reference request timings against the local production server:

- initial `/activity` request: `1768.67 ms`
- follow-up `/activity` request: `1918.53 ms`
- filtered `/activity?q=payment&category=payment&severity=warning&sort=durationMs`: `1913.62 ms`

Reproducible server-side benchmark on July 17, 2026 with `npm run benchmark:250k`:

- unfiltered mean: `687.57 ms`
- filtered mean: `339.14 ms`
- empty-result mean: `0.57 ms`

Additional targeted measurements during optimization:

- filtered mean after aggregate consolidation: `108.45 ms`
- isolated filtered benchmark after the compact severity-chart simplification: `180.03 ms`

### Build output

- `/` route size: `124 B`
- `/activity` route size: `124 B`
- first-load JS: `108 kB`

Raw notes and screenshots:

- [`docs/performance-baseline.md`](docs/performance-baseline.md)
- [`docs/implementation-log.md`](docs/implementation-log.md)
- [`docs/architecture-overview.md`](docs/architecture-overview.md)

## Trade-offs

- kept `OFFSET/LIMIT` pagination because it is simple, correct, and sufficient for the assignment scope
- kept SQLite because the assignment explicitly targets a local seeded dataset
- used direct SQL instead of adding an ORM during performance work to keep full control over query shape
- kept the main list flow server-driven instead of introducing a client-heavy data layer
- limited the optional chart to severity because it is closer to the assignment wording and cheaper than a broader interactive overview
- made the whole table row clickable and prefetched the detail route for visible rows, accepting a small client-JS increase for a faster detail-opening UX

## How The Solution Was Built

1. Established a baseline with the original client-heavy flow using the `100000`-row dataset and browser measurements.
2. Moved the main list flow from client-side fetching to server-rendered route composition in `app/activity/page.tsx`.
3. Made URL search params the single source of truth so filtering, sorting, pagination, and selected detail became route-driven.
4. Replaced browser-side filtering and aggregation with SQL queries in `features/activities/server/queries.ts`.
5. Split list and detail loading so the large detail JSON payload is fetched only when a row is selected.
6. Reviewed SQLite query plans and added only the indexes that supported the real query shape.
7. Simplified the optional visualization into a small server-rendered severity chart to avoid unnecessary client JS.
8. Improved UX with debounced filters, pending states, clickable rows, preserved scroll behavior, and lightweight loading states.
9. Verified correctness with automated tests and validated the final solution with `typecheck`, `build`, and reproducible benchmarks.

## Tools And Techniques Used

- Next.js App Router for server-rendered route composition
- React client components only where interaction required them
- SQLite with direct SQL for explicit query control
- targeted indexing based on actual query-plan review
- local seed and benchmark scripts for repeatable dataset creation and timing
- Chrome DevTools Network and Performance panels for browser-level evidence
- automated tests for parsing and query correctness

## What I Would Improve With More Time

- move from offset pagination to cursor pagination for larger or more active datasets
- add full-text search support for `message`
- add integration or smoke E2E coverage for the main `/activity` flow
- move to managed PostgreSQL for a production version
- introduce migrations and typed schema management with some ORM
- formalize backup, restore, and recovery procedures for a hosted database
- add a consistent env-file strategy for both the Next.js app runtime and local seed/benchmark scripts
- add a minimal GitHub Actions pipeline for `test`, `typecheck`, and `build`, plus protected production deployment and basic security checks

## Features I Would Add With More Time

- add trend buckets by hour or day as an optional server-rendered chart
- add a small RAG-based investigation assistant that can answer questions such as "show similar critical payment incidents and summarize the common pattern" by retrieving matching historical activities and related operational notes
- add a formatted PDF export for a selected activity so support, operations, or compliance teams can share incident details outside the app
