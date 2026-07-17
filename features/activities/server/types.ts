import type { Activity, ActivityCategory, ActivitySeverity } from "@/types/activity";

export type ActivityListItem = Omit<Activity, "details">;

export type ActivityDetail = Activity;

export type ActivityBreakdownEntry = {
  key: string;
  label: string;
  count: number;
};

export type ActivitySort = "timestamp" | "durationMs";

export type ActivityQuery = {
  search: string;
  category: ActivityCategory | "all";
  severity: ActivitySeverity | "all";
  fromDate: string;
  toDate: string;
  sort: ActivitySort;
  page: number;
  pageSize: number;
};

export type ActivityStats = {
  totalMatching: number;
  averageDuration: number;
  criticalCount: number;
};

export type ActivityListResult = {
  items: ActivityListItem[];
  total: number;
  page: number;
  pageSize: number;
  stats: ActivityStats;
  severityBreakdown: ActivityBreakdownEntry[];
  relatedCountByUserId: Record<string, number>;
};
