import type { Flow } from "@zhi-ce/domain/src/flow";

import { createStorageDatabase } from "./db";

export function createFlowRepository(filename: string) {
  const db = createStorageDatabase(filename);

  return {
    save(flow: Flow) {
      db.prepare("insert or replace into flows (id, payload) values (?, ?)").run(
        flow.id,
        JSON.stringify(flow),
      );
    },
    get(id: string): Flow | null {
      const row = db
        .prepare("select payload from flows where id = ?")
        .get(id) as { payload: string } | undefined;

      return row ? (JSON.parse(row.payload) as Flow) : null;
    },
  };
}
