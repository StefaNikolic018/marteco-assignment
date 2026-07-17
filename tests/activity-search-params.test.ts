import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ACTIVITY_PAGE,
  DEFAULT_ACTIVITY_PAGE_SIZE,
  parseActivityPageSearchParams,
  parseActivitySearchParams,
} from "../features/activities/server/search-params";

test("parseActivitySearchParams falls back to safe defaults", () => {
  const query = parseActivitySearchParams(
    new URLSearchParams({
      q: "  login  ",
      category: "invalid",
      severity: "wrong",
      from: "bad-date",
      to: "2026-07-10",
      sort: "nope",
      page: "-2",
      pageSize: "999",
    }),
  );

  assert.deepEqual(query, {
    search: "login",
    category: "all",
    severity: "all",
    fromDate: "",
    toDate: "2026-07-10",
    sort: "timestamp",
    page: DEFAULT_ACTIVITY_PAGE,
    pageSize: 100,
  });
});

test("parseActivityPageSearchParams keeps activityId alongside query defaults", () => {
  const parsed = parseActivityPageSearchParams({
    q: "error",
    category: "system",
    page: "2",
    activityId: "activity-99",
  });

  assert.equal(parsed.activityId, "activity-99");
  assert.equal(parsed.query.search, "error");
  assert.equal(parsed.query.category, "system");
  assert.equal(parsed.query.page, 2);
  assert.equal(parsed.query.pageSize, DEFAULT_ACTIVITY_PAGE_SIZE);
});

test("parseActivitySearchParams trims search text and keeps valid filter values", () => {
  const query = parseActivitySearchParams(
    new URLSearchParams({
      q: "  Payment Failed  ",
      category: "system",
      severity: "critical",
      from: "2026-07-15",
      to: "2026-07-16",
      sort: "durationMs",
      page: "3",
      pageSize: "25",
    }),
  );

  assert.deepEqual(query, {
    search: "Payment Failed",
    category: "system",
    severity: "critical",
    fromDate: "2026-07-15",
    toDate: "2026-07-16",
    sort: "durationMs",
    page: 3,
    pageSize: 25,
  });
});
