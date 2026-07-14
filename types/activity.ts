export type ActivityCategory = "authentication" | "payment" | "system" | "security";

export type ActivitySeverity = "info" | "warning" | "critical";

export type Activity = {
  id: string;
  timestamp: string;
  userId: string;
  category: ActivityCategory;
  severity: ActivitySeverity;
  message: string;
  durationMs: number;
  details: {
    requestId: string;
    ipAddress: string;
    userAgent: string;
    payload: Record<string, string>;
  };
};
