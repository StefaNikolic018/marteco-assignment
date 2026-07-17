import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

let database: DatabaseSync | null = null;

function ensureActivityIndexes(databaseInstance: DatabaseSync) {
  databaseInstance.exec(`
    CREATE INDEX IF NOT EXISTS idx_activities_user_id
      ON activities(user_id);

    CREATE INDEX IF NOT EXISTS idx_activities_duration_timestamp
      ON activities(duration_ms DESC, timestamp_ms DESC);
  `);
}

export function getDatabase() {
  if (database) {
    return database;
  }

  const databasePath = process.env.ACTIVITY_DB_PATH ?? path.join(process.cwd(), "data", "activities.sqlite");

  if (!existsSync(databasePath)) {
    throw new Error(`Activity database not found at ${databasePath}. Seed the selected dataset first.`);
  }

  database = new DatabaseSync(databasePath);
  // Keep startup self-healing so the app benefits from new indexes even before a reseed.
  ensureActivityIndexes(database);
  database.exec("PRAGMA query_only = ON");

  return database;
}

export function resetDatabaseForTests() {
  database?.close();
  database = null;
}
