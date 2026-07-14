"use client";

import { useEffect, useState } from "react";
import type { Activity, ActivityCategory, ActivitySeverity } from "@/types/activity";

type ApiResponse = {
  items: Activity[];
  total: number;
};

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ActivityCategory | "all">("all");
  const [severity, setSeverity] = useState<ActivitySeverity | "all">("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<"timestamp" | "durationMs">("timestamp");
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetch("/api/activities")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load activities");
        }

        return response.json() as Promise<ApiResponse>;
      })
      .then((data) => {
        setActivities(data.items);
      })
      .catch((error: unknown) => {
        setErrorMessage(error instanceof Error ? error.message : "Unknown error");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const visibleActivities = activities
    .filter((activity) => activity.message.toLowerCase().includes(search.toLowerCase()))
    .filter((activity) => category === "all" || activity.category === category)
    .filter((activity) => severity === "all" || activity.severity === severity)
    .filter((activity) => !fromDate || activity.timestamp >= `${fromDate}T00:00:00.000Z`)
    .filter((activity) => !toDate || activity.timestamp <= `${toDate}T23:59:59.999Z`)
    .sort((first, second) => {
      if (sort === "durationMs") {
        return second.durationMs - first.durationMs;
      }

      return second.timestamp.localeCompare(first.timestamp);
    });

  const totalMatching = visibleActivities.length;
  const averageDuration =
    visibleActivities.reduce((total, activity) => total + activity.durationMs, 0) /
    visibleActivities.length;
  const criticalCount = visibleActivities.filter((activity) => activity.severity === "critical").length;
  const renderedActivities = visibleActivities.slice(0, 5_000);

  if (loading) {
    return <main>Loading all high-volume activities...</main>;
  }

  if (errorMessage) {
    return (
      <main>
        <h1>High-Volume Activity Explorer</h1>
        <section className="panel" role="alert">
          {errorMessage}
        </section>
      </main>
    );
  }

  return (
    <main>
      <h1>High-Volume Activity Explorer</h1>

      <section className="stats">
        <div className="stat">
          <span>Total matching</span>
          <strong>{totalMatching.toLocaleString()}</strong>
        </div>
        <div className="stat">
          <span>Average duration</span>
          <strong>{Number.isNaN(averageDuration) ? 0 : averageDuration.toFixed(0)} ms</strong>
        </div>
        <div className="stat">
          <span>Critical events</span>
          <strong>{criticalCount.toLocaleString()}</strong>
        </div>
      </section>

      <section className="panel controls" aria-label="Activity filters">
        <label>
          Search
          <input
            value={search}
            placeholder="Message"
            onChange={(event) => {
              setSearch(event.target.value);
            }}
          />
        </label>

        <label>
          Category
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value as ActivityCategory | "all");
            }}
          >
            <option value="all">All</option>
            <option value="authentication">Authentication</option>
            <option value="payment">Payment</option>
            <option value="system">System</option>
            <option value="security">Security</option>
          </select>
        </label>

        <label>
          Severity
          <select
            value={severity}
            onChange={(event) => {
              setSeverity(event.target.value as ActivitySeverity | "all");
            }}
          >
            <option value="all">All</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <label>
          From
          <input
            type="date"
            value={fromDate}
            onChange={(event) => {
              setFromDate(event.target.value);
            }}
          />
        </label>

        <label>
          To
          <input
            type="date"
            value={toDate}
            onChange={(event) => {
              setToDate(event.target.value);
            }}
          />
        </label>

        <label>
          Sort
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as "timestamp" | "durationMs");
            }}
          >
            <option value="timestamp">Timestamp</option>
            <option value="durationMs">Duration</option>
          </select>
        </label>
      </section>

      <p>
        Rendering {renderedActivities.length.toLocaleString()} of{" "}
        {visibleActivities.length.toLocaleString()} matching rows.
      </p>

      <section className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Category</th>
              <th>Severity</th>
              <th>Message</th>
              <th>Related</th>
            </tr>
          </thead>
          <tbody>
            {renderedActivities.map((activity) => {
              const relatedActivities = activities
                .filter((item) => item.userId === activity.userId)
                .slice(0, 3);

              return (
                <tr
                  key={activity.id}
                  onClick={() => {
                    setSelectedActivity(activity);
                  }}
                >
                  <td>{new Date(activity.timestamp).toLocaleString()}</td>
                  <td>{activity.userId}</td>
                  <td>{activity.category}</td>
                  <td>{activity.severity}</td>
                  <td>{activity.message}</td>
                  <td>{relatedActivities.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {selectedActivity ? (
        <aside className="detail">
          <button
            type="button"
            onClick={() => {
              setSelectedActivity(null);
            }}
          >
            Close
          </button>
          <h2>{selectedActivity.message}</h2>
          <pre>{JSON.stringify(selectedActivity, null, 2)}</pre>
        </aside>
      ) : null}
    </main>
  );
}
