import type { D1Database } from "@cloudflare/workers-types";
import Database from "better-sqlite3";
import { drizzle as drizzleBetterSQLite } from "drizzle-orm/better-sqlite3";
import { drizzle as drizzleD1 } from "drizzle-orm/d1";

import * as schema from "./schema";

export const createD1Database = (db: D1Database) => drizzleD1(db, { schema });

export const createNodeDatabase = (filename: string) => {
  const sqlite = new Database(filename);
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      created_at INTEGER DEFAULT (unixepoch('now')) NOT NULL
    );
    CREATE TABLE IF NOT EXISTS accounts (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      instance_url TEXT NOT NULL,
      access_token TEXT NOT NULL,
      created_at INTEGER DEFAULT (unixepoch('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER DEFAULT (unixepoch('now')) NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS schedules (
      id TEXT PRIMARY KEY NOT NULL,
      account_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      interval_seconds INTEGER NOT NULL,
      next_run_at INTEGER NOT NULL,
      last_run_at INTEGER,
      created_at INTEGER DEFAULT (unixepoch('now')) NOT NULL,
      FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
      FOREIGN KEY (message_id) REFERENCES messages(id) ON DELETE CASCADE
    );
  `);
  return drizzleBetterSQLite(sqlite, { schema });
};

export type WorkerDatabase = ReturnType<typeof createD1Database>;
export type NodeDatabase = ReturnType<typeof createNodeDatabase>;

export { schema };
