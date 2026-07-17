"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type ActivityPagePendingContextValue = {
  isPending: boolean;
  setIsPending: (value: boolean) => void;
};

const ActivityPagePendingContext = createContext<ActivityPagePendingContextValue | null>(null);

export function ActivityPagePendingProvider({ children }: { children: ReactNode }) {
  const [isPending, setIsPending] = useState(false);

  return (
    <ActivityPagePendingContext.Provider value={{ isPending, setIsPending }}>
      {children}
    </ActivityPagePendingContext.Provider>
  );
}

export function useActivityPagePending() {
  const context = useContext(ActivityPagePendingContext);

  if (!context) {
    throw new Error("useActivityPagePending must be used within ActivityPagePendingProvider.");
  }

  return context;
}

function OverviewSkeleton() {
  return (
    <section className="panel skeleton-panel pending-skeleton-panel">
      <div className="skeleton-copy-group">
        <div className="skeleton skeleton-text skeleton-label" />
        <div className="skeleton skeleton-text skeleton-copy" />
      </div>
      <div className="skeleton skeleton-stack" />
      <div className="overview-legend">
        <div className="overview-legend-item">
          <div className="skeleton skeleton-dot" />
          <div className="skeleton skeleton-text skeleton-label" />
          <div className="skeleton skeleton-text skeleton-label" />
        </div>
        <div className="overview-legend-item">
          <div className="skeleton skeleton-dot" />
          <div className="skeleton skeleton-text skeleton-label" />
          <div className="skeleton skeleton-text skeleton-label" />
        </div>
        <div className="overview-legend-item">
          <div className="skeleton skeleton-dot" />
          <div className="skeleton skeleton-text skeleton-label" />
          <div className="skeleton skeleton-text skeleton-label" />
        </div>
      </div>
    </section>
  );
}

function TableSkeleton() {
  return (
    <div className="pending-skeleton-table">
      <div className="skeleton skeleton-text skeleton-copy" />
      <section className="panel skeleton-panel pending-skeleton-panel">
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row" />
      </section>
    </div>
  );
}

type ActivityPendingSectionProps = {
  children: ReactNode;
  kind: "overview" | "table";
};

function renderPendingSkeleton(kind: ActivityPendingSectionProps["kind"]) {
  return kind === "overview" ? <OverviewSkeleton /> : <TableSkeleton />;
}

export function ActivityPendingSection({ children, kind }: ActivityPendingSectionProps) {
  const { isPending } = useActivityPagePending();

  return (
    <div className={`pending-section pending-section-${kind}${isPending ? " is-pending" : ""}`}>
      <div className="pending-section-content">{children}</div>
      {isPending ? <div className="pending-section-overlay" aria-hidden="true">{renderPendingSkeleton(kind)}</div> : null}
    </div>
  );
}

export function ActivityPendingSync({ isPending }: { isPending: boolean }) {
  const { setIsPending } = useActivityPagePending();

  useEffect(() => {
    setIsPending(isPending);

    return () => {
      setIsPending(false);
    };
  }, [isPending, setIsPending]);

  return null;
}
