import type { StorageDatabase } from "./db";

export function applyStorageSchema(db: StorageDatabase) {
  db.exec(`
    create table if not exists flows (
      id text primary key,
      payload text not null
    );

    create table if not exists runs (
      id text primary key,
      flow_id text not null,
      payload text not null
    );

    create table if not exists run_artifacts (
      id text primary key,
      run_id text not null,
      payload text not null
    );
  `);
}
