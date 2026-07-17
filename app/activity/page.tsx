import {
  ActivityDetailPanel,
  ActivityFilters,
  ActivityOverview,
  ActivityPagePendingProvider,
  ActivityPagination,
  ActivityPendingSection,
  ActivityStats,
  ActivityTable,
  BackToTopButton,
} from "@/features/activities/components/page";
import { getActivityDetail, getActivityListResult } from "@/features/activities/server/queries";
import {
  parseActivityPageSearchParams,
  type ActivityPageSearchParams,
} from "@/features/activities/server/search-params";

type ActivityPageProps = {
  searchParams?: Promise<ActivityPageSearchParams>;
};

export default async function ActivityPage({ searchParams }: ActivityPageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const { query, activityId } = parseActivityPageSearchParams(resolvedSearchParams);
  const listResult = getActivityListResult(query);
  const selectedActivity = activityId ? getActivityDetail(activityId) : null;

  return (
    <ActivityPagePendingProvider>
      <main>
        <ActivityStats {...listResult.stats} />
        <ActivityFilters query={query} />

        {listResult.total === 0 ? (
          <section className="panel empty-state" role="status">
            <h2>No matching activities</h2>
            <p>
              Try widening the date range, clearing a filter, or searching for a broader message
              fragment.
            </p>
          </section>
        ) : (
          <>
            <ActivityPendingSection kind="overview">
              <ActivityOverview severityBreakdown={listResult.severityBreakdown} />
            </ActivityPendingSection>
            <ActivityPendingSection kind="table">
              <ActivityTable
                items={listResult.items}
                query={query}
                total={listResult.total}
                relatedCountByUserId={listResult.relatedCountByUserId}
              />
            </ActivityPendingSection>
            <ActivityPagination query={query} total={listResult.total} />
          </>
        )}

        {selectedActivity ? <ActivityDetailPanel activity={selectedActivity} query={query} /> : null}
        <BackToTopButton />
      </main>
    </ActivityPagePendingProvider>
  );
}
