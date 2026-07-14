import { getDatabase } from "@/lib/database";
import type { Activity } from "@/types/activity";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = getDatabase()
    .prepare(
      `
        SELECT
          id,
          timestamp,
          user_id AS userId,
          category,
          severity,
          message,
          duration_ms AS durationMs,
          details_json AS detailsJson
        FROM activities
        ORDER BY timestamp_ms DESC
      `,
    )
    .all() as Array<
    Omit<Activity, "details"> & {
      detailsJson: string;
    }
  >;

  return Response.json({
    items: rows.map(({ detailsJson, ...activity }) => ({
      ...activity,
      details: JSON.parse(detailsJson) as Activity["details"],
    })),
    total: rows.length,
  });
}
