import { describe, expect, it } from "vitest";
import { createFlowRepository } from "./flowRepository";
import { createEmptyFlow } from "@zhi-ce/domain/src/flow";

describe("flowRepository", () => {
  it("persists and reloads a flow", () => {
    const repo = createFlowRepository(":memory:");
    const flow = createEmptyFlow("Smoke flow");
    repo.save(flow);
    expect(repo.get(flow.id)?.name).toBe("Smoke flow");
  });
});
