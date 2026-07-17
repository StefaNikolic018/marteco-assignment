import Link from "next/link";
import { ActivityPill } from "@/features/activities/components/ui/activity-pill";
import { DetailField } from "@/features/activities/components/ui/detail-field";
import {
  formatActivityDuration,
  formatActivityTimestamp,
} from "@/features/activities/lib/activity-formatters";
import type { ActivityDetail, ActivityQuery } from "@/features/activities/server/types";
import { buildActivityHref } from "@/features/activities/lib/activity-url-state";

type ActivityDetailPanelProps = {
  activity: ActivityDetail;
  query: ActivityQuery;
};

export function ActivityDetailPanel({ activity, query }: ActivityDetailPanelProps) {
  return (
    <aside className="detail page-enter">
      <div className="detail-header">
        <div>
          <h2>{activity.message}</h2>
          <p>Selected activity details and raw payload.</p>
        </div>
        <Link className="detail-close" href={buildActivityHref(query)} scroll={false}>
          Close
        </Link>
      </div>

      <dl className="detail-grid">
        <DetailField label="Timestamp">{formatActivityTimestamp(activity.timestamp)}</DetailField>
        <DetailField label="User">{activity.userId}</DetailField>
        <DetailField label="Category">
          <ActivityPill kind="category" value={activity.category} />
        </DetailField>
        <DetailField label="Severity">
          <ActivityPill kind="severity" value={activity.severity} />
        </DetailField>
        <DetailField label="Duration">{formatActivityDuration(activity.durationMs)}</DetailField>
        <DetailField label="Request ID">{activity.details.requestId}</DetailField>
      </dl>

      <pre>{JSON.stringify(activity, null, 2)}</pre>
    </aside>
  );
}
