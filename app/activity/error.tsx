"use client";

export default function ActivityError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <main>
      <section className="panel callout callout-error page-enter" role="alert">
        <div>
          <h2>Could not render the activity page</h2>
          <p>{error.message}</p>
        </div>
        <button type="button" onClick={reset}>
          Retry
        </button>
      </section>
    </main>
  );
}
