import { createStorageDatabase } from "./db";

export interface RunArtifactMetadata {
  id: string;
  kind: string;
  path: string;
  stepId?: string;
}

export interface StoredRun {
  id: string;
  flowId: string;
  status: string;
  startedAt: string;
  finishedAt: string;
  artifacts: RunArtifactMetadata[];
}

type StoredRunRow = Omit<StoredRun, "artifacts">;

export function createRunRepository(filename: string) {
  const db = createStorageDatabase(filename);

  return {
    save(run: StoredRun) {
      const { artifacts, ...runRow } = run;

      db.prepare("insert or replace into runs (id, flow_id, payload) values (?, ?, ?)").run(
        run.id,
        run.flowId,
        JSON.stringify(runRow),
      );

      db.prepare("delete from run_artifacts where run_id = ?").run(run.id);

      const insertArtifact = db.prepare(
        "insert or replace into run_artifacts (id, run_id, payload) values (?, ?, ?)",
      );

      for (const artifact of artifacts) {
        insertArtifact.run(artifact.id, run.id, JSON.stringify(artifact));
      }
    },
    get(id: string): StoredRun | null {
      const runRow = db
        .prepare("select payload from runs where id = ?")
        .get(id) as { payload: string } | undefined;

      if (!runRow) {
        return null;
      }

      const artifactRows = db
        .prepare("select payload from run_artifacts where run_id = ? order by id")
        .all(id) as Array<{ payload: string }>;

      return {
        ...(JSON.parse(runRow.payload) as StoredRunRow),
        artifacts: artifactRows.map((artifactRow) =>
          JSON.parse(artifactRow.payload) as RunArtifactMetadata,
        ),
      };
    },
  };
}
