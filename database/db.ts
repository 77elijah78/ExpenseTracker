import * as SQLite from 'expo-sqlite';

let dbInstance: SQLite.SQLiteDatabase | null = null;

// Use openDatabaseSync to avoid the async-open -> async-prepare NPE
// (expo-sqlite 16.0.10 New Architecture race on Android).
export const getDB = (): SQLite.SQLiteDatabase => {
  if (!dbInstance) {
    dbInstance = SQLite.openDatabaseSync("ExpenseTrackerDB.db");
  }
  return dbInstance;
};
