# High-Volume Activity Explorer Starter

This app is intentionally inefficient. The assignment is to improve it while preserving the required functionality from `../assignment.md`.

## Run

```bash
pnpm install
pnpm seed
pnpm dev
```

Open `http://localhost:3000/activity`.

## Data Volume

The app reads from `data/activities.sqlite`. It does not generate activities during page load.

Seed options:

```bash
pnpm seed
ACTIVITY_COUNT=250000 pnpm seed
ACTIVITY_COUNT=500000 pnpm seed
ACTIVITY_DB_PATH=./data/custom-activities.sqlite ACTIVITY_COUNT=100000 pnpm seed
```

`ACTIVITY_COUNT` defaults to 100,000. Values above 500,000 are capped so the assignment stays within scope.

The current implementation is expected to become slow at high volume because it still loads too much from SQLite and sends too much to the browser.
