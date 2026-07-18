# Performance Baseline

This document keeps the supporting measurement notes behind the final README summary.

## Dataset Scope

- baseline dataset: `100000` rows
- follow-up validation dataset: `250000` rows
- exploratory stress test dataset: `500000` rows

## Evidence

### 100k baseline

- Network baseline:
  ![Network baseline at 100k rows](./measurment-results/first-measurment-network-100k.png)
- Performance baseline:
  ![Performance baseline at 100k rows](./measurment-results/first-measurment-performance-100k.png)

### 100k after the server-side refactor

- Network after the server-side list refactor:
  ![Network measurement after the server-side list refactor](./measurment-results/server-measurment-network-100k.png)
- Performance after the server-side list refactor:
  ![Performance measurement after the server-side list refactor](./measurment-results/server-measurment-performance-100k.png)

### 250k follow-up validation

- Network validation at 250k rows:
  ![Network validation at 250k rows](./measurment-results/final-measurment-network-250k.png)
- Performance validation at 250k rows:
  ![Performance validation at 250k rows](./measurment-results/final-measurment-performance-250k.png)

## Baseline Findings at 100k

The original starter had two dominant bottlenecks:

- the main request returned the full dataset instead of a page-sized slice
- the client repeated large in-memory scans during render

Key baseline numbers:

- request duration: `2.72 s`
- waiting for server response: `2.50 s`
- content download: `215.27 ms`
- transfer size in DevTools: `43,533 kB`
- JSON payload size: `43,533,185 bytes`
- LCP: `43.42 s`

## 100k After The Main Refactor

After moving the main list flow to the server:

- request duration: `469.50 ms`
- waiting for server response: `428.47 ms`
- content download: `35.48 ms`
- overall transfer shown in DevTools: `1.0 MB`
- LCP: `0.68 s`

## 250k Validation

Follow-up validation used a dedicated SQLite file:

- dataset size: `250000` rows
- seed time: `10.4 s`
- database size: `131,698,688 bytes` (`~125.6 MB`)

Browser validation from the added screenshots:

- request duration: `6.58 s`
- waiting for server response: `5.18 s`
- content download: `1.38 s`
- transferred size shown in DevTools: `3.0 MB`
- resources shown in DevTools: `9.7 MB`
- LCP: `1.72 s`
- CLS: `0`

Reference request timings:

- initial local production request to `/activity`: `1768.67 ms`
- follow-up local production request to `/activity`: `1918.53 ms`
- filtered local production request: `1913.62 ms`

Reproducible benchmark on 2026-07-17 with `npm run benchmark:250k`:

- unfiltered mean: `687.57 ms`
- filtered mean: `339.14 ms`
- empty-result mean: `0.57 ms`

Targeted optimization checkpoints:

- filtered mean after aggregate consolidation: `108.45 ms`
- isolated filtered benchmark after the compact chart simplification: `180.03 ms`

## 500k Exploratory Check

The `500000`-row run was treated as an extra stress check rather than the main submission comparison.

- seed time: `25.4 s`
- database size: `263,426,048 bytes` (`~251.2 MB`)
- benchmark unfiltered mean: `318.75 ms`
- benchmark filtered mean: `542.77 ms`

## How To Read These Numbers

Not every number measures the same layer:

- browser timings describe request and rendering behavior
- benchmark timings describe server-side query execution paths
- build numbers describe shipped client/runtime cost

The README keeps the concise public summary. This file exists to preserve the underlying measurement context.
