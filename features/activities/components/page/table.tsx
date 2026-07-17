import { ActivityTableRow } from "@/features/activities/components/page/table-row";
import { getVisibleActivityRange } from "@/features/activities/lib/activity-formatters";
import type { ActivityListItem, ActivityQuery } from "@/features/activities/server/types";
import { buildActivityHref } from "@/features/activities/lib/activity-url-state";

type ActivityTableProps = {
  items: ActivityListItem[];
  query: ActivityQuery;
  total: number;
  relatedCountByUserId: Record<string, number>;
};

const TABLE_COLUMNS = ["Timestamp", "User", "Category", "Severity", "Message", "Related"] as const;

export function ActivityTable({ items, query, total, relatedCountByUserId }: ActivityTableProps) {
  const { firstItem, lastItem } = getVisibleActivityRange(total, query.page, query.pageSize);

  function renderTableRow(activity: ActivityListItem) {
    const detailHref = buildActivityHref({
      ...query,
      activityId: activity.id,
    });

    return (
      <ActivityTableRow
        key={activity.id}
        href={detailHref}
        message={activity.message}
        relatedCount={relatedCountByUserId[activity.userId] ?? 0}
        timestamp={activity.timestamp}
        userId={activity.userId}
        category={activity.category}
        severity={activity.severity}
      />
    );
  }

  return (
    <>
      <p className="results-summary">
        Showing {firstItem.toLocaleString()}-{lastItem.toLocaleString()} of{" "}
        {total.toLocaleString()} matching rows.
      </p>

      <section className="panel table-wrap page-enter">
        <table>
          <thead>
            <tr>
              {TABLE_COLUMNS.map((column) => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>{items.map(renderTableRow)}</tbody>
        </table>
      </section>
    </>
  );
}
