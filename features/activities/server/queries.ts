import { getDatabase } from "@/lib/database";
import {
  buildActivityOrderByClause,
  buildActivityWhereFragment,
  createSeverityBreakdown,
  type SqlFragment,
} from "@/features/activities/server/query-helpers";
import type { Activity } from "@/types/activity";
import type {
  ActivityDetail,
  ActivityListItem,
  ActivityListResult,
  ActivityQuery,
} from "@/features/activities/server/types";
import type { DatabaseSync } from "node:sqlite";

type ActivityListRow = ActivityListItem;
type RelatedCountRow = {
  userId: string;
  count: number;
};

type ActivityDetailRow = Omit<Activity, "details"> & {
  detailsJson: string;
};

type ActivityStatsRow = {
  totalMatching: number | null;
  averageDuration: number | null;
  criticalCount: number | null;
  infoCount: number | null;
  warningCount: number | null;
};

const RELATED_ACTIVITY_COUNT_LIMIT = 3;

function getListOffset(query: ActivityQuery) {
  return (query.page - 1) * query.pageSize;
}

function getActivityListItems(
  database: DatabaseSync,
  query: ActivityQuery,
  whereFragment: SqlFragment,
): ActivityListRow[] {
  const orderByClause = buildActivityOrderByClause(query.sort);

  return database
    .prepare(
      `
        SELECT
          id,
          timestamp,
          user_id AS userId,
          category,
          severity,
          message,
          duration_ms AS durationMs
        FROM activities
        ${whereFragment.clause}
        ${orderByClause}
        LIMIT ?
        OFFSET ?
      `,
    )
    .all(...whereFragment.values, query.pageSize, getListOffset(query)) as ActivityListRow[];
}

function getActivityStatsRow(database: DatabaseSync, whereFragment: SqlFragment): ActivityStatsRow {
  return database
    .prepare(
      `
        SELECT
          COUNT(*) AS totalMatching,
          AVG(duration_ms) AS averageDuration,
          SUM(CASE WHEN severity = 'critical' THEN 1 ELSE 0 END) AS criticalCount,
          SUM(CASE WHEN severity = 'info' THEN 1 ELSE 0 END) AS infoCount,
          SUM(CASE WHEN severity = 'warning' THEN 1 ELSE 0 END) AS warningCount
        FROM activities
        ${whereFragment.clause}
      `,
    )
    .get(...whereFragment.values) as ActivityStatsRow;
}

function getRelatedCountByUserId(
  database: DatabaseSync,
  items: ActivityListItem[],
): Record<string, number> {
  const userIds = [...new Set(items.map((item) => item.userId))];

  if (userIds.length === 0) {
    return {};
  }

  return Object.fromEntries(
    (
      database
        .prepare(
          `
            SELECT user_id AS userId, COUNT(*) AS count
            FROM activities
            WHERE user_id IN (${userIds.map(() => "?").join(", ")})
            GROUP BY user_id
          `,
        )
        .all(...userIds) as RelatedCountRow[]
    ).map(({ userId, count }) => [userId, Math.min(count, RELATED_ACTIVITY_COUNT_LIMIT)]),
  );
}

function buildActivityListResult(
  items: ActivityListItem[],
  query: ActivityQuery,
  statsRow: ActivityStatsRow,
  relatedCountByUserId: Record<string, number>,
): ActivityListResult {
  const totalMatching = Number(statsRow.totalMatching ?? 0);

  return {
    items,
    total: totalMatching,
    page: query.page,
    pageSize: query.pageSize,
    stats: {
      totalMatching,
      averageDuration: Number(statsRow.averageDuration ?? 0),
      criticalCount: Number(statsRow.criticalCount ?? 0),
    },
    severityBreakdown: createSeverityBreakdown(statsRow),
    relatedCountByUserId,
  };
}

export function getActivityListResult(query: ActivityQuery): ActivityListResult {
  const database = getDatabase();
  const whereFragment = buildActivityWhereFragment(query);
  const items = getActivityListItems(database, query, whereFragment);
  const statsRow = getActivityStatsRow(database, whereFragment);
  const relatedCountByUserId = getRelatedCountByUserId(database, items);

  return buildActivityListResult(items, query, statsRow, relatedCountByUserId);
}

export function getActivityDetail(activityId: string): ActivityDetail | null {
  const row = getDatabase()
    .prepare(
      `
        SELECT
          id,
          timestamp,
          user_id AS userId,
          category,
          severity,
          message,
          duration_ms AS durationMs,
          details_json AS detailsJson
        FROM activities
        WHERE id = ?
      `,
    )
    .get(activityId) as ActivityDetailRow | undefined;

  if (!row) {
    return null;
  }

  return mapActivityDetailRow(row);
}

function mapActivityDetailRow(row: ActivityDetailRow): ActivityDetail {
  const { detailsJson, ...activity } = row;

  // Keep JSON parsing at the detail boundary so the list query stays lean.
  return {
    ...activity,
    details: JSON.parse(detailsJson) as Activity["details"],
  };
}
