import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { resetDatabaseForTests } from "../lib/database";
import { getActivityDetail, getActivityListResult } from "../features/activities/server/queries";
import type { ActivityQuery } from "../features/activities/server/types";

function createTestDatabase() {
  const tempDir = mkdtempSync(path.join(os.tmpdir(), "activity-tests-"));
  const databasePath = path.join(tempDir, "activities.sqlite");
  const database = new DatabaseSync(databasePath);

  database.exec(`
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
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const rows = [
    [
      "activity-1",
      "2026-07-16T12:00:00.000Z",
      Date.parse("2026-07-16T12:00:00.000Z"),
      "user-1",
      "system",
      "critical",
      "Payment failed",
      900,
      JSON.stringify({
        requestId: "r1",
        ipAddress: "10.0.0.1",
        userAgent: "UA",
        payload: { traceId: "t1" },
      }),
    ],
    [
      "activity-2",
      "2026-07-16T11:00:00.000Z",
      Date.parse("2026-07-16T11:00:00.000Z"),
      "user-1",
      "system",
      "critical",
      "Payment retried",
      800,
      JSON.stringify({
        requestId: "r2",
        ipAddress: "10.0.0.2",
        userAgent: "UA",
        payload: { traceId: "t2" },
      }),
    ],
    [
      "activity-3",
      "2026-07-16T10:00:00.000Z",
      Date.parse("2026-07-16T10:00:00.000Z"),
      "user-1",
      "system",
      "warning",
      "Payment pending",
      700,
      JSON.stringify({
        requestId: "r3",
        ipAddress: "10.0.0.3",
        userAgent: "UA",
        payload: { traceId: "t3" },
      }),
    ],
    [
      "activity-4",
      "2026-07-16T09:00:00.000Z",
      Date.parse("2026-07-16T09:00:00.000Z"),
      "user-2",
      "authentication",
      "info",
      "User logged in",
      100,
      JSON.stringify({
        requestId: "r4",
        ipAddress: "10.0.0.4",
        userAgent: "UA",
        payload: { traceId: "t4" },
      }),
    ],
  ];

  for (const row of rows) {
    insert.run(...row);
  }

  database.close();

  return {
    databasePath,
    cleanup() {
      rmSync(tempDir, { recursive: true, force: true });
    },
  };
}

test("getActivityListResult keeps stats scoped to the full filtered dataset, not just the page", () => {
  const fixture = createTestDatabase();
  const previousPath = process.env.ACTIVITY_DB_PATH;
  process.env.ACTIVITY_DB_PATH = fixture.databasePath;
  resetDatabaseForTests();

  try {
    const query: ActivityQuery = {
      search: "Payment",
      category: "system",
      severity: "all",
      fromDate: "",
      toDate: "",
      sort: "timestamp",
      page: 1,
      pageSize: 2,
    };

    const result = getActivityListResult(query);

    assert.equal(result.items.length, 2);
    assert.equal(result.total, 3);
    assert.equal(result.stats.totalMatching, 3);
    assert.equal(result.stats.criticalCount, 2);
    assert.equal(result.relatedCountByUserId["user-1"], 3);
    assert.deepEqual(
      result.severityBreakdown.map((entry) => entry.count),
      [0, 1, 2],
    );
  } finally {
    resetDatabaseForTests();
    process.env.ACTIVITY_DB_PATH = previousPath;
    fixture.cleanup();
  }
});

test("getActivityDetail returns parsed detail JSON for a selected activity", () => {
  const fixture = createTestDatabase();
  const previousPath = process.env.ACTIVITY_DB_PATH;
  process.env.ACTIVITY_DB_PATH = fixture.databasePath;
  resetDatabaseForTests();

  try {
    const detail = getActivityDetail("activity-1");

    assert.ok(detail);
    assert.equal(detail.id, "activity-1");
    assert.equal(detail.details.requestId, "r1");
    assert.equal(detail.details.payload.traceId, "t1");
  } finally {
    resetDatabaseForTests();
    process.env.ACTIVITY_DB_PATH = previousPath;
    fixture.cleanup();
  }
});

test("getActivityListResult applies search case-insensitively in SQL", () => {
  const fixture = createTestDatabase();
  const previousPath = process.env.ACTIVITY_DB_PATH;
  process.env.ACTIVITY_DB_PATH = fixture.databasePath;
  resetDatabaseForTests();

  try {
    const query: ActivityQuery = {
      search: "payment",
      category: "all",
      severity: "all",
      fromDate: "",
      toDate: "",
      sort: "timestamp",
      page: 1,
      pageSize: 20,
    };

    const result = getActivityListResult(query);

    assert.equal(result.items.length, 3);
    assert.equal(result.total, 3);
    assert.deepEqual(
      result.items.map((item) => item.id),
      ["activity-1", "activity-2", "activity-3"],
    );
  } finally {
    resetDatabaseForTests();
    process.env.ACTIVITY_DB_PATH = previousPath;
    fixture.cleanup();
  }
});

test("getActivityListResult normalizes aggregate values when filters return no rows", () => {
  const fixture = createTestDatabase();
  const previousPath = process.env.ACTIVITY_DB_PATH;
  process.env.ACTIVITY_DB_PATH = fixture.databasePath;
  resetDatabaseForTests();

  try {
    const query: ActivityQuery = {
      search: "",
      category: "system",
      severity: "warning",
      fromDate: "2026-07-15",
      toDate: "2026-07-15",
      sort: "timestamp",
      page: 1,
      pageSize: 20,
    };

    const result = getActivityListResult(query);

    assert.equal(result.items.length, 0);
    assert.equal(result.total, 0);
    assert.equal(result.stats.totalMatching, 0);
    assert.equal(result.stats.averageDuration, 0);
    assert.equal(result.stats.criticalCount, 0);
    assert.deepEqual(
      result.severityBreakdown.map((entry) => entry.count),
      [0, 0, 0],
    );
  } finally {
    resetDatabaseForTests();
    process.env.ACTIVITY_DB_PATH = previousPath;
    fixture.cleanup();
  }
});
