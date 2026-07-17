import {
  ACTIVITY_CATEGORY_VALUES,
  ACTIVITY_SEVERITY_VALUES,
  ACTIVITY_SORT_VALUES,
} from "@/features/activities/constants";
import type { ActivityCategory, ActivitySeverity } from "@/types/activity";
import type { ActivityQuery, ActivitySort } from "@/features/activities/server/types";

export const DEFAULT_ACTIVITY_PAGE = 1;
export const DEFAULT_ACTIVITY_PAGE_SIZE = 50;
export const MAX_ACTIVITY_PAGE_SIZE = 100;

const CATEGORY_VALUES = new Set<ActivityCategory>(ACTIVITY_CATEGORY_VALUES);
const SEVERITY_VALUES = new Set<ActivitySeverity>(ACTIVITY_SEVERITY_VALUES);
const SORT_VALUES = new Set<ActivitySort>(ACTIVITY_SORT_VALUES);

export type ActivityPageSearchParams = Record<string, string | string[] | undefined>;

function parsePositiveInteger(value: string | null, fallback: number) {
  const parsed = Number(value);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

function parseDateParam(value: string | null) {
  if (!value) {
    return "";
  }

  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : "";
}

function parseCategory(value: string | null): ActivityQuery["category"] {
  return value && CATEGORY_VALUES.has(value as ActivityCategory) ? (value as ActivityCategory) : "all";
}

function parseSeverity(value: string | null): ActivityQuery["severity"] {
  return value && SEVERITY_VALUES.has(value as ActivitySeverity) ? (value as ActivitySeverity) : "all";
}

function parseSort(value: string | null): ActivitySort {
  return value && SORT_VALUES.has(value as ActivitySort) ? (value as ActivitySort) : "timestamp";
}

export function parseActivitySearchParams(searchParams: URLSearchParams): ActivityQuery {
  const page = parsePositiveInteger(searchParams.get("page"), DEFAULT_ACTIVITY_PAGE);
  const rawPageSize = parsePositiveInteger(searchParams.get("pageSize"), DEFAULT_ACTIVITY_PAGE_SIZE);

  return {
    search: searchParams.get("q")?.trim() ?? "",
    category: parseCategory(searchParams.get("category")),
    severity: parseSeverity(searchParams.get("severity")),
    fromDate: parseDateParam(searchParams.get("from")),
    toDate: parseDateParam(searchParams.get("to")),
    sort: parseSort(searchParams.get("sort")),
    page,
    pageSize: Math.min(rawPageSize, MAX_ACTIVITY_PAGE_SIZE),
  };
}

function getFirstValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value ?? null;
}

export function toUrlSearchParams(searchParams: ActivityPageSearchParams) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    const normalizedValue = getFirstValue(value);

    if (normalizedValue) {
      params.set(key, normalizedValue);
    }
  }

  return params;
}

export function parseActivityPageSearchParams(searchParams: ActivityPageSearchParams) {
  const params = toUrlSearchParams(searchParams);
  const activityId = params.get("activityId")?.trim() ?? "";

  return {
    query: parseActivitySearchParams(params),
    activityId,
  };
}
