import { existsSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

let database: DatabaseSync | null = null;

export function getDatabase() {
  if (database) {
    return database;
  }

  const databasePath = process.env.ACTIVITY_DB_PATH ?? path.join(process.cwd(), "data", "activities.sqlite");

  if (!existsSync(databasePath)) {
    throw new Error(`Activity database not found at ${databasePath}. Run pnpm seed first.`);
  }

  database = new DatabaseSync(databasePath);
  database.exec("PRAGMA query_only = ON");

  return database;
}
