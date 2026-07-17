# Architecture Overview

This project keeps the Next.js route layer thin and moves most behavior into a single feature module, `features/activities`.

## Structure

```text
starter-app/
|-- app/
|   |-- activity/
|   |   |-- error.tsx
|   |   |-- loading.tsx
|   |   `-- page.tsx
|   |-- api/activities/route.ts
|   |-- globals.css
|   |-- layout.tsx
|   |-- not-found.tsx
|   `-- page.tsx
|-- docs/
|   |-- architecture-overview.md
|   |-- implementation-log.md
|   `-- performance-baseline.md
|-- features/activities/
|   |-- components/
|   |   |-- page/
|   |   `-- ui/
|   |-- constants.ts
|   |-- lib/
|   `-- server/
|-- lib/database.ts
|-- scripts/
|   |-- benchmark-activities.ts
|   `-- seed-activities.mjs
|-- tests/
`-- types/
```

## Responsibility Split

- `app/*`
  - route entry points, loading/error boundaries, layout, and global styling
- `features/activities/components/page/*`
  - screen-level pieces for `/activity`
- `features/activities/components/ui/*`
  - small reusable display primitives
- `features/activities/server/*`
  - search-param parsing, SQL shaping, and server-side data access
- `features/activities/lib/*`
  - formatting and URL helper logic
- `lib/database.ts`
  - shared SQLite bootstrap and connection setup
- `scripts/*`
  - repeatable seeding and benchmark tooling
- `tests/*`
  - focused parsing and query correctness coverage

## Request Flow

```text
Browser
  -> /activity
    -> app/activity/page.tsx
      -> parseActivityPageSearchParams(...)
      -> getActivityListResult(query)
        -> lib/database.ts
        -> SQLite
      -> optional getActivityDetail(activityId)
        -> lib/database.ts
        -> SQLite
      -> render page components from shaped server data
```

## Client and Server Boundary

The page is server-rendered by default. Client components are used only where they add clear UX value:

- `filters.tsx`
  - debounced URL updates
- `table-row.tsx`
  - row click handling and route prefetch
- `pending-state.tsx`
  - lightweight transition feedback
- `back-to-top-button.tsx`
  - scroll-position-aware UI behavior

That keeps large-data work on the server while limiting client-side JavaScript to small interaction islands.

## Why This Shape Fits The Assignment

- route files stay easy to review
- SQL and UI concerns are not mixed in one file
- feature logic is colocated instead of scattered
- performance work can be measured without extra framework overhead
- the structure is simple enough for an assignment, but still production-oriented

## Production-Oriented Next Steps

If this evolved into a deployed product, the next architectural step would be:

- move from local SQLite to managed PostgreSQL
- add migrations and schema ownership through an ORM such as Drizzle
- introduce environment-based secrets management
- add CI checks and deployment gates before production rollout
