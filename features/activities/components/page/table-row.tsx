"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { ActivityPill } from "@/features/activities/components/ui/activity-pill";
import { formatActivityTimestamp } from "@/features/activities/lib/activity-formatters";
import type { ActivityCategory, ActivitySeverity } from "@/types/activity";

type ActivityTableRowProps = {
  href: string;
  message: string;
  relatedCount: number;
  timestamp: string;
  userId: string;
  category: ActivityCategory;
  severity: ActivitySeverity;
};

export function ActivityTableRow({
  href,
  message,
  relatedCount,
  timestamp,
  userId,
  category,
  severity,
}: ActivityTableRowProps) {
  const router = useRouter();
  const hasPrefetchedRef = useRef(false);

  function prefetchDetailRoute() {
    if (hasPrefetchedRef.current) {
      return;
    }

    hasPrefetchedRef.current = true;
    router.prefetch(href);
  }

  function openDetail() {
    router.push(href, { scroll: false });
  }

  return (
    <tr
      className="activity-row"
      role="link"
      tabIndex={0}
      aria-label={`Open details for ${message}`}
      onClick={openDetail}
      onMouseEnter={prefetchDetailRoute}
      onFocus={prefetchDetailRoute}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openDetail();
        }
      }}
    >
      <td data-label="Timestamp">
        <span className="timestamp-value">{formatActivityTimestamp(timestamp)}</span>
      </td>
      <td data-label="User">
        <span className="mono-text">{userId}</span>
      </td>
      <td data-label="Category">
        <ActivityPill kind="category" value={category} />
      </td>
      <td data-label="Severity">
        <ActivityPill kind="severity" value={severity} />
      </td>
      <td data-label="Message">
        <span className="activity-row-message">{message}</span>
      </td>
      <td data-label="Related">
        <span className="related-count">{relatedCount}</span>
      </td>
    </tr>
  );
}
