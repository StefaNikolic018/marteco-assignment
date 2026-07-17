import { getActivityListResult } from "@/features/activities/server/queries";
import { parseActivitySearchParams } from "@/features/activities/server/search-params";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = parseActivitySearchParams(new URL(request.url).searchParams);

  return Response.json(getActivityListResult(query));
}
