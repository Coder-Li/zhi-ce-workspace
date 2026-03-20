import Database from "better-sqlite3";

import { applyStorageSchema } from "./schema";

export type StorageDatabase = Database.Database;

export function createStorageDatabase(filename: string): StorageDatabase {
  const db = new Database(filename);
  applyStorageSchema(db);
  return db;
}
