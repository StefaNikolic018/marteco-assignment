import {
  ACTIVITY_SEVERITY_LABELS,
  ACTIVITY_SEVERITY_VALUES,
} from "@/features/activities/constants";
import type {
  ActivityBreakdownEntry,
  ActivityQuery,
  ActivitySort,
} from "@/features/activities/server/types";
import type { ActivitySeverity } from "@/types/activity";

export type SqlValue = number | string;

export type SqlFragment = {
  clause: string;
  values: SqlValue[];
};

type SeverityStatsShape = {
  infoCount: number | null;
  warningCount: number | null;
  criticalCount: number | null;
};

const SEVERITY_STAT_KEYS: Record<ActivitySeverity, keyof SeverityStatsShape> = {
  info: "infoCount",
  warning: "warningCount",
  critical: "criticalCount",
};

const SEVERITY_BREAKDOWN_CONFIG: Array<{ key: ActivitySeverity; label: string }> =
  ACTIVITY_SEVERITY_VALUES.map((key) => ({
    key,
    label: ACTIVITY_SEVERITY_LABELS[key],
  }));

function getStartOfDayMs(date: string) {
  return Date.parse(`${date}T00:00:00.000Z`);
}

function getEndOfDayMs(date: string) {
  return Date.parse(`${date}T23:59:59.999Z`);
}

export function buildActivityWhereFragment(query: ActivityQuery): SqlFragment {
  const conditions: string[] = [];
  const values: SqlValue[] = [];

  if (query.search) {
    conditions.push("message LIKE ? COLLATE NOCASE");
    values.push(`%${query.search}%`);
  }

  if (query.category !== "all") {
    conditions.push("category = ?");
    values.push(query.category);
  }

  if (query.severity !== "all") {
    conditions.push("severity = ?");
    values.push(query.severity);
  }

  if (query.fromDate) {
    conditions.push("timestamp_ms >= ?");
    values.push(getStartOfDayMs(query.fromDate));
  }

  if (query.toDate) {
    conditions.push("timestamp_ms <= ?");
    values.push(getEndOfDayMs(query.toDate));
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    values,
  };
}

export function buildActivityOrderByClause(sort: ActivitySort) {
  if (sort === "durationMs") {
    return "ORDER BY duration_ms DESC, timestamp_ms DESC";
  }

  return "ORDER BY timestamp_ms DESC";
}

export function createSeverityBreakdown(stats: SeverityStatsShape): ActivityBreakdownEntry[] {
  return SEVERITY_BREAKDOWN_CONFIG.map(({ key, label }) => ({
    key,
    label,
    count: Number(stats[SEVERITY_STAT_KEYS[key]] ?? 0),
  }));
}
