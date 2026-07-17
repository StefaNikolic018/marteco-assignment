import Link from "next/link";
import { buildActivityHref } from "@/features/activities/lib/activity-url-state";
import type { ActivityQuery } from "@/features/activities/server/types";

type ActivityPaginationProps = {
  query: ActivityQuery;
  total: number;
};

export function ActivityPagination({ query, total }: ActivityPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
  const previousPage = query.page - 1;
  const nextPage = query.page + 1;

  return (
    <nav className="pagination panel page-enter" aria-label="Activity pagination">
      <span className="pagination-copy">
        Page {query.page} of {totalPages}
      </span>
      <div className="pagination-actions">
        {previousPage >= 1 ? (
          <Link className="pagination-link" href={buildActivityHref({ ...query, page: previousPage })}>
            Previous
          </Link>
        ) : (
          <span className="pagination-disabled">Previous</span>
        )}

        {nextPage <= totalPages ? (
          <Link className="pagination-link" href={buildActivityHref({ ...query, page: nextPage })}>
            Next
          </Link>
        ) : (
          <span className="pagination-disabled">Next</span>
        )}
      </div>
    </nav>
  );
}
