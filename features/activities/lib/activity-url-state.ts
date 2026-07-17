import { DEFAULT_ACTIVITY_PAGE, DEFAULT_ACTIVITY_PAGE_SIZE } from "@/features/activities/server/search-params";
import type { ActivityQuery } from "@/features/activities/server/types";

export type ActivityUrlState = ActivityQuery & {
  activityId?: string;
};

export function buildActivitySearchParams(state: ActivityUrlState) {
  const params = new URLSearchParams();

  if (state.search) {
    params.set("q", state.search);
  }

  if (state.category !== "all") {
    params.set("category", state.category);
  }

  if (state.severity !== "all") {
    params.set("severity", state.severity);
  }

  if (state.fromDate) {
    params.set("from", state.fromDate);
  }

  if (state.toDate) {
    params.set("to", state.toDate);
  }

  if (state.sort !== "timestamp") {
    params.set("sort", state.sort);
  }

  if (state.page !== DEFAULT_ACTIVITY_PAGE) {
    params.set("page", String(state.page));
  }

  if (state.pageSize !== DEFAULT_ACTIVITY_PAGE_SIZE) {
    params.set("pageSize", String(state.pageSize));
  }

  if (state.activityId) {
    params.set("activityId", state.activityId);
  }

  return params;
}

export function buildActivityHref(state: ActivityUrlState) {
  const params = buildActivitySearchParams(state).toString();

  return params ? `/activity?${params}` : "/activity";
}
