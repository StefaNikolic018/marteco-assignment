import path from "node:path";
import { performance } from "node:perf_hooks";
import { parseActivitySearchParams } from "@/features/activities/server/search-params";
import { getActivityListResult } from "@/features/activities/server/queries";
import { resetDatabaseForTests } from "@/lib/database";

type ScenarioName = "unfiltered" | "filtered" | "empty";

type Scenario = {
  description: string;
  params: URLSearchParams;
};

const SCENARIOS: Record<ScenarioName, Scenario> = {
  unfiltered: {
    description: "pageSize=50, sort=timestamp",
    params: new URLSearchParams({
      page: "1",
      pageSize: "50",
      sort: "timestamp",
    }),
  },
  filtered: {
    description: "q=payment, category=payment, severity=warning, sort=durationMs",
    params: new URLSearchParams({
      q: "payment",
      category: "payment",
      severity: "warning",
      sort: "durationMs",
      page: "1",
      pageSize: "50",
    }),
  },
  empty: {
    description: "category=system, severity=warning, from=2026-07-15",
    params: new URLSearchParams({
      category: "system",
      severity: "warning",
      from: "2026-07-15",
      page: "1",
      pageSize: "50",
    }),
  },
};

function parseArgs() {
  const args = process.argv.slice(2);
  const parsed: {
    dbPath: string;
    runs: number;
    scenarioName?: ScenarioName;
  } = {
    dbPath: "./data/activities.sqlite",
    runs: 5,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const nextValue = args[index + 1];

    if (arg === "--db" && nextValue) {
      parsed.dbPath = nextValue;
      index += 1;
      continue;
    }

    if (arg === "--runs" && nextValue) {
      parsed.runs = Number.parseInt(nextValue, 10);
      index += 1;
      continue;
    }

    if (arg === "--scenario" && nextValue) {
      if (nextValue in SCENARIOS) {
        parsed.scenarioName = nextValue as ScenarioName;
      }

      index += 1;
    }
  }

  return parsed;
}

function formatMs(value: number) {
  return `${value.toFixed(2)} ms`;
}

function runScenario(name: ScenarioName, runs: number) {
  const scenario = SCENARIOS[name];
  const query = parseActivitySearchParams(scenario.params);
  const durations: number[] = [];
  let lastResult: ReturnType<typeof getActivityListResult> | null = null;

  // Warm the SQLite page cache and JIT path before recording timings.
  lastResult = getActivityListResult(query);

  for (let run = 0; run < runs; run += 1) {
    const startedAt = performance.now();
    lastResult = getActivityListResult(query);
    durations.push(performance.now() - startedAt);
  }

  const averageMs = durations.reduce((sum, value) => sum + value, 0) / durations.length;

  return {
    averageMs,
    description: scenario.description,
    durations,
    result: lastResult,
  };
}

function printScenarioResult(name: ScenarioName, runs: number) {
  const { averageMs, description, durations, result } = runScenario(name, runs);

  if (!result) {
    throw new Error(`Scenario ${name} did not produce a result.`);
  }

  console.log(`${name.toUpperCase()} (${description})`);
  console.log(`- total matching rows: ${result.total}`);
  console.log(`- returned rows: ${result.items.length}`);
  console.log(`- average across ${runs} runs: ${formatMs(averageMs)}`);
  console.log(`- individual runs: ${durations.map(formatMs).join(", ")}`);
  console.log("");
}

function main() {
  const { dbPath, runs, scenarioName } = parseArgs();
  const resolvedDbPath = path.resolve(process.cwd(), dbPath);

  process.env.ACTIVITY_DB_PATH = resolvedDbPath;
  resetDatabaseForTests();

  console.log(`Database: ${resolvedDbPath}`);
  console.log(`Runs per scenario: ${runs}`);
  console.log("");

  if (scenarioName) {
    printScenarioResult(scenarioName, runs);
    return;
  }

  printScenarioResult("unfiltered", runs);
  printScenarioResult("filtered", runs);
  printScenarioResult("empty", runs);
}

main();
