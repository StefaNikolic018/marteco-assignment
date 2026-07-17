import {
  ACTIVITY_CATEGORY_LABELS,
  ACTIVITY_SEVERITY_LABELS,
} from "@/features/activities/constants";
import type { ActivityStats } from "@/features/activities/server/types";
import type { ActivityCategory, ActivitySeverity } from "@/types/activity";

export function formatActivityTimestamp(timestamp: string) {
  return new Date(timestamp).toLocaleString();
}

export function formatActivityCategory(category: ActivityCategory) {
  return ACTIVITY_CATEGORY_LABELS[category];
}

export function formatActivitySeverity(severity: ActivitySeverity) {
  return ACTIVITY_SEVERITY_LABELS[severity];
}

export function formatActivityDuration(durationMs: number) {
  return `${durationMs} ms`;
}

export function formatAverageDuration(durationMs: ActivityStats["averageDuration"]) {
  return `${Number.isNaN(durationMs) ? 0 : durationMs.toFixed(0)} ms`;
}

export function getVisibleActivityRange(total: number, page: number, pageSize: number) {
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return { firstItem, lastItem };
}
