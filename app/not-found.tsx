import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <header className="page-header page-enter">
        <h1>Page not found</h1>
        <p className="page-copy">
          The page you requested does not exist in this activity explorer. Head back to the main
          stream to continue testing the assignment flow.
        </p>
      </header>

      <section className="panel callout page-enter">
        <div>
          <h2>Return to the activity feed</h2>
          <p>
            The optimized `/activity` route remains the primary workflow for validation,
            measurement, and review.
          </p>
        </div>
        <Link className="secondary-button inline-link-button" href="/activity">
          Go to /activity
        </Link>
      </section>
    </main>
  );
}
