import { describe, expect, it } from "vitest";
import { createRunRepository } from "./runRepository";

describe("runRepository", () => {
  it("persists and reloads a run with artifact metadata", () => {
    const repo = createRunRepository(":memory:");
    const run = {
      id: "run-1",
      flowId: "flow-1",
      status: "failed",
      startedAt: "2026-03-20T09:00:00.000Z",
      finishedAt: "2026-03-20T09:00:10.000Z",
      artifacts: [
        {
          id: "artifact-1",
          kind: "screenshot",
          path: "artifacts/run-1/step-1.png",
          stepId: "step-1",
        },
      ],
    };

    repo.save(run);

    expect(repo.get(run.id)).toEqual(run);
  });
});
