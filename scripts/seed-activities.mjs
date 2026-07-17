import { mkdirSync, rmSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const CATEGORIES = ["authentication", "payment", "system", "security"];
const SEVERITIES = ["info", "info", "warning", "critical"];
const MESSAGES = [
  "User session started",
  "Payment authorization completed",
  "Background job completed",
  "Suspicious login pattern detected",
  "Password reset requested",
  "Webhook delivery failed",
  "Permission policy updated",
  "Invoice synchronization completed",
];

const DEFAULT_ACTIVITY_COUNT = 100_000;
const MAX_ACTIVITY_COUNT = 500_000;
const START_DATE_MS = Date.UTC(2026, 5, 1, 12, 0, 0);
const ACTIVITY_STEP_MS = 30_000;
const MAX_DURATION_MS = 12_000;

const rawCount = Number(process.env.ACTIVITY_COUNT ?? String(DEFAULT_ACTIVITY_COUNT));
const activityCount =
  Number.isInteger(rawCount) && rawCount > 0
    ? Math.min(rawCount, MAX_ACTIVITY_COUNT)
    : DEFAULT_ACTIVITY_COUNT;

const databasePath =
  process.env.ACTIVITY_DB_PATH ?? path.join(process.cwd(), "data", "activities.sqlite");

function hashNumber(index, salt) {
  let value = Math.imul(index + 1, 2_654_435_761) + salt;
  value ^= value >>> 16;
  value = Math.imul(value, 2_246_822_507);
  value ^= value >>> 13;
  return value >>> 0;
}

function pick(values, index, salt) {
  return values[hashNumber(index, salt) % values.length];
}

function getIpAddress(index) {
  return `10.${hashNumber(index, 71) % 255}.${hashNumber(index, 73) % 255}.${
    hashNumber(index, 79) % 255
  }`;
}

mkdirSync(path.dirname(databasePath), { recursive: true });
rmSync(databasePath, { force: true });
rmSync(`${databasePath}-shm`, { force: true });
rmSync(`${databasePath}-wal`, { force: true });

const database = new DatabaseSync(databasePath);

database.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = OFF;
  PRAGMA temp_store = MEMORY;

  CREATE TABLE activities (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    timestamp_ms INTEGER NOT NULL,
    user_id TEXT NOT NULL,
    category TEXT NOT NULL,
    severity TEXT NOT NULL,
    message TEXT NOT NULL,
    duration_ms INTEGER NOT NULL,
    details_json TEXT NOT NULL
  );

  CREATE INDEX idx_activities_timestamp ON activities(timestamp_ms DESC);
  CREATE INDEX idx_activities_duration ON activities(duration_ms);
  CREATE INDEX idx_activities_duration_timestamp
    ON activities(duration_ms DESC, timestamp_ms DESC);
  CREATE INDEX idx_activities_category_severity_timestamp
    ON activities(category, severity, timestamp_ms DESC);
  CREATE INDEX idx_activities_severity_timestamp
    ON activities(severity, timestamp_ms DESC);
  CREATE INDEX idx_activities_user_id ON activities(user_id);
`);

const insert = database.prepare(`
  INSERT INTO activities (
    id,
    timestamp,
    timestamp_ms,
    user_id,
    category,
    severity,
    message,
    duration_ms,
    details_json
  )
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const startedAt = Date.now();
database.exec("BEGIN");

for (let index = 0; index < activityCount; index += 1) {
  const timestampMs = START_DATE_MS - index * ACTIVITY_STEP_MS;
  const details = {
    requestId: `request-${index + 1}-${hashNumber(index, 83) % 1_000_000}`,
    ipAddress: getIpAddress(index),
    userAgent: "Mozilla/5.0 High Volume Assignment Example Browser",
    payload: {
      environment: "production",
      region: "us-east-1",
      traceId: `trace-${index + 1}`,
      source: "activity-service",
    },
  };

  insert.run(
    `activity-${index + 1}`,
    new Date(timestampMs).toISOString(),
    timestampMs,
    `user-${(hashNumber(index, 11) % 8_000) + 1}`,
    pick(CATEGORIES, index, 23),
    pick(SEVERITIES, index, 31),
    pick(MESSAGES, index, 43),
    hashNumber(index, 59) % MAX_DURATION_MS,
    JSON.stringify(details),
  );

  if (index > 0 && index % 10_000 === 0) {
    database.exec("COMMIT");
    database.exec("BEGIN");
    console.log(`Seeded ${index.toLocaleString()} activities...`);
  }
}

database.exec("COMMIT");
database.exec("PRAGMA optimize");
database.close();

console.log(
  `Seeded ${activityCount.toLocaleString()} activities into ${databasePath} in ${(
    (Date.now() - startedAt) /
    1000
  ).toFixed(1)}s`,
);
