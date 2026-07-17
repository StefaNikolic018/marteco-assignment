import type { ActivityBreakdownEntry } from "@/features/activities/server/types";

type ActivityOverviewProps = {
  severityBreakdown: ActivityBreakdownEntry[];
};

const SEVERITY_COLORS: Record<string, string> = {
  info: "var(--chart-info)",
  warning: "var(--chart-warning)",
  critical: "var(--chart-critical)",
};

function getSegmentWidth(count: number, totalCount: number) {
  if (totalCount === 0) {
    return "0%";
  }

  return `${(count / totalCount) * 100}%`;
}

export function ActivityOverview({ severityBreakdown }: ActivityOverviewProps) {
  const totalCount = severityBreakdown.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <section className="panel overview-summary page-enter" aria-label="Filtered severity chart">
      <div className="overview-summary-copy">
        <h2>Severity mix</h2>
        <p>Server-rendered from SQL aggregates for the full filtered dataset.</p>
      </div>

      <div className="overview-stack" aria-hidden="true">
        {severityBreakdown.map((entry) => (
          <span
            key={entry.key}
            className={`overview-stack-segment overview-stack-${entry.key}`}
            style={{ width: getSegmentWidth(entry.count, totalCount), background: SEVERITY_COLORS[entry.key] }}
          />
        ))}
      </div>

      <div className="overview-legend" role="list" aria-label="Severity legend">
        {severityBreakdown.map((entry) => (
          <div className="overview-legend-item" role="listitem" key={entry.key}>
            <span
              className={`overview-legend-swatch overview-legend-${entry.key}`}
              style={{ background: SEVERITY_COLORS[entry.key] }}
              aria-hidden="true"
            />
            <span className="overview-legend-label">{entry.label}</span>
            <strong className="overview-legend-value">{entry.count.toLocaleString()}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
