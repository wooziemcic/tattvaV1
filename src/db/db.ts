import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("tattva_v1.db");

export function initDb() {
  db.execAsync(`
    CREATE TABLE IF NOT EXISTS goals (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      weeklyTargetMin INTEGER NOT NULL,
      progressMin INTEGER NOT NULL,
      archived INTEGER NOT NULL,
      createdAt INTEGER NOT NULL
    );
  `);
}
