import {
  formatActivityCategory,
  formatActivitySeverity,
} from "@/features/activities/lib/activity-formatters";
import type { ActivityCategory, ActivitySeverity } from "@/types/activity";

type ActivityPillProps =
  | {
      kind: "category";
      value: ActivityCategory;
    }
  | {
      kind: "severity";
      value: ActivitySeverity;
    };

export function ActivityPill(props: ActivityPillProps) {
  if (props.kind === "category") {
    return <span className="pill pill-category">{formatActivityCategory(props.value)}</span>;
  }

  return (
    <span className={`pill pill-severity pill-severity-${props.value}`}>
      {formatActivitySeverity(props.value)}
    </span>
  );
}
