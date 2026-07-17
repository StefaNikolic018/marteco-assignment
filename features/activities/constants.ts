import type { ActivityCategory, ActivitySeverity } from "@/types/activity";
import type { ActivityQuery, ActivitySort } from "@/features/activities/server/types";

type ActivityFilterValue<T extends string> = T | "all";

export const MIN_SEARCH_LENGTH = 2;
export const SEARCH_DEBOUNCE_MS = 350;

export const ACTIVITY_CATEGORY_VALUES = [
  "authentication",
  "payment",
  "system",
  "security",
] as const satisfies readonly ActivityCategory[];

export const ACTIVITY_SEVERITY_VALUES = [
  "info",
  "warning",
  "critical",
] as const satisfies readonly ActivitySeverity[];

export const ACTIVITY_SORT_VALUES = ["timestamp", "durationMs"] as const satisfies readonly ActivitySort[];

export const DEFAULT_ACTIVITY_FILTERS: Pick<
  ActivityQuery,
  "search" | "category" | "severity" | "fromDate" | "toDate" | "sort"
> = {
  search: "",
  category: "all",
  severity: "all",
  fromDate: "",
  toDate: "",
  sort: "timestamp",
};

export const ACTIVITY_CATEGORY_LABELS: Record<ActivityCategory, string> = {
  authentication: "Authentication",
  payment: "Payment",
  system: "System",
  security: "Security",
};

export const ACTIVITY_SEVERITY_LABELS: Record<ActivitySeverity, string> = {
  info: "Info",
  warning: "Warning",
  critical: "Critical",
};

export const ACTIVITY_SORT_LABELS: Record<ActivitySort, string> = {
  timestamp: "Timestamp",
  durationMs: "Duration",
};

export const CATEGORY_OPTIONS: Array<{
  label: string;
  value: ActivityFilterValue<ActivityCategory>;
}> = [
  { label: "All", value: "all" },
  ...ACTIVITY_CATEGORY_VALUES.map((value) => ({
    label: ACTIVITY_CATEGORY_LABELS[value],
    value,
  })),
];

export const SEVERITY_OPTIONS: Array<{
  label: string;
  value: ActivityFilterValue<ActivitySeverity>;
}> = [
  { label: "All", value: "all" },
  ...ACTIVITY_SEVERITY_VALUES.map((value) => ({
    label: ACTIVITY_SEVERITY_LABELS[value],
    value,
  })),
];

export const SORT_OPTIONS: Array<{ label: string; value: ActivitySort }> = ACTIVITY_SORT_VALUES.map(
  (value) => ({
    label: ACTIVITY_SORT_LABELS[value],
    value,
  }),
);
