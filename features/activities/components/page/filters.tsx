"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CATEGORY_OPTIONS,
  DEFAULT_ACTIVITY_FILTERS,
  MIN_SEARCH_LENGTH,
  SEARCH_DEBOUNCE_MS,
  SEVERITY_OPTIONS,
  SORT_OPTIONS,
} from "@/features/activities/constants";
import { buildActivityHref } from "@/features/activities/lib/activity-url-state";
import { ActivityPendingSync } from "@/features/activities/components/page/pending-state";
import type { ActivityQuery } from "@/features/activities/server/types";

type ActivityFiltersProps = {
  query: ActivityQuery;
};

type QueryUpdateOptions = {
  resetPage?: boolean;
};

function getHasActiveFilters(query: ActivityQuery) {
  return (
    query.search !== DEFAULT_ACTIVITY_FILTERS.search ||
    query.category !== DEFAULT_ACTIVITY_FILTERS.category ||
    query.severity !== DEFAULT_ACTIVITY_FILTERS.severity ||
    query.fromDate !== DEFAULT_ACTIVITY_FILTERS.fromDate ||
    query.toDate !== DEFAULT_ACTIVITY_FILTERS.toDate ||
    query.sort !== DEFAULT_ACTIVITY_FILTERS.sort
  );
}

export function ActivityFilters({ query }: ActivityFiltersProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(query.search);
  const trimmedSearchValue = searchValue.trim();
  const isSearchTooShort =
    trimmedSearchValue.length > 0 && trimmedSearchValue.length < MIN_SEARCH_LENGTH;
  const isSearchDirty = trimmedSearchValue !== query.search;
  const isWaitingForDebounce = isSearchDirty && !isSearchTooShort && !isPending;
  const hasActiveFilters = getHasActiveFilters(query);

  useEffect(() => {
    setSearchValue(query.search);
  }, [query.search]);

  function replaceQuery(
    updates: Partial<ActivityQuery>,
    { resetPage = true }: QueryUpdateOptions = {},
  ) {
    const nextQuery: ActivityQuery = {
      ...query,
      ...updates,
      page: resetPage ? 1 : updates.page ?? query.page,
    };

    startTransition(() => {
      router.replace(buildActivityHref(nextQuery), { scroll: false });
    });
  }

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      if (isSearchTooShort) {
        return;
      }

      if (!isSearchDirty) {
        return;
      }

      replaceQuery({ search: trimmedSearchValue });
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [isSearchDirty, isSearchTooShort, query, searchValue, trimmedSearchValue]);

  function handleSearchChange(value: string) {
    setSearchValue(value);
  }

  function handleClearFilters() {
    setSearchValue(DEFAULT_ACTIVITY_FILTERS.search);
    replaceQuery(DEFAULT_ACTIVITY_FILTERS);
  }

  function handleCategoryChange(value: ActivityQuery["category"]) {
    replaceQuery({ category: value });
  }

  function handleSeverityChange(value: ActivityQuery["severity"]) {
    replaceQuery({ severity: value });
  }

  function handleFromDateChange(value: string) {
    replaceQuery({ fromDate: value });
  }

  function handleToDateChange(value: string) {
    replaceQuery({ toDate: value });
  }

  function handleSortChange(value: ActivityQuery["sort"]) {
    replaceQuery({ sort: value });
  }

  function renderStatus() {
    if (isPending) {
      return "Updating results...";
    }

    if (isSearchTooShort) {
      return `Type at least ${MIN_SEARCH_LENGTH} characters to search.`;
    }

    if (isWaitingForDebounce) {
      return (
        <span className="filters-status-inline">
          <span className="filters-status-spinner" aria-hidden="true" />
          Waiting for typing to pause...
        </span>
      );
    }

    return "Results are synced to the URL.";
  }

  return (
    <>
      <ActivityPendingSync isPending={isPending} />

      <section
        className={`panel filters-panel${isPending ? " is-pending" : ""}`}
        aria-label="Activity filters"
        aria-busy={isPending}
      >
        <div className="filters-toolbar">
          <p className="filters-copy">
            Filters update the URL and refresh the server-rendered result set. Search updates after a
            short typing pause.
          </p>
          <button
            type="button"
            className="secondary-button"
            disabled={!hasActiveFilters}
            onClick={handleClearFilters}
          >
            Clear filters
          </button>
        </div>

        <div className="controls">
          <label className="control-search">
            Search
            <input
              value={searchValue}
              placeholder="Message"
              onChange={(event) => {
                handleSearchChange(event.target.value);
              }}
            />
          </label>

          <label>
            Category
            <select
              value={query.category}
              onChange={(event) => {
                handleCategoryChange(event.target.value as ActivityQuery["category"]);
              }}
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Severity
            <select
              value={query.severity}
              onChange={(event) => {
                handleSeverityChange(event.target.value as ActivityQuery["severity"]);
              }}
            >
              {SEVERITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            From
            <input
              type="date"
              max={query.toDate || undefined}
              value={query.fromDate}
              onChange={(event) => {
                handleFromDateChange(event.target.value);
              }}
            />
          </label>

          <label>
            To
            <input
              type="date"
              min={query.fromDate || undefined}
              value={query.toDate}
              onChange={(event) => {
                handleToDateChange(event.target.value);
              }}
            />
          </label>

          <label>
            Sort
            <select
              value={query.sort}
              onChange={(event) => {
                handleSortChange(event.target.value as ActivityQuery["sort"]);
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="filters-status" aria-live="polite">
          {renderStatus()}
        </p>
      </section>
    </>
  );
}
