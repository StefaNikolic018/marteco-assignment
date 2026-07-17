import { StatCard } from "@/features/activities/components/ui/stat-card";
import { formatAverageDuration } from "@/features/activities/lib/activity-formatters";
import type { ActivityStats as ActivityStatsValue } from "@/features/activities/server/types";

type ActivityStatsProps = ActivityStatsValue;

const STAT_CARD_CONFIG: Array<{
  className: string;
  label: string;
  value: (stats: ActivityStatsValue) => string | number;
}> = [
  {
    className: "stat-total",
    label: "Total matching",
    value: ({ totalMatching }) => totalMatching.toLocaleString(),
  },
  {
    className: "stat-duration",
    label: "Average duration",
    value: ({ averageDuration }) => formatAverageDuration(averageDuration),
  },
  {
    className: "stat-critical",
    label: "Critical events",
    value: ({ criticalCount }) => criticalCount.toLocaleString(),
  },
];

export function ActivityStats({
  totalMatching,
  averageDuration,
  criticalCount,
}: ActivityStatsProps) {
  const stats = { totalMatching, averageDuration, criticalCount };

  return (
    <section className="stats">
      {STAT_CARD_CONFIG.map((card) => (
        <StatCard
          key={card.className}
          className={card.className}
          label={card.label}
          value={card.value(stats)}
        />
      ))}
    </section>
  );
}
