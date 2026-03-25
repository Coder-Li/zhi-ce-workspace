import { describe, expect, it, vi } from "vitest";

import type { Flow } from "@zhi-ce/domain/src/flow";

import { createPreloadApi } from "./index";

describe("createPreloadApi", () => {
  it("forwards recordFlow calls to the flow bridge", async () => {
    const recordedFlow: Flow = {
      id: "flow-recorded",
      name: "Recorded Flow",
      createdAt: "2026-03-24T00:00:00.000Z",
      updatedAt: "2026-03-24T00:00:00.000Z",
      steps: [],
    };
    const flows = {
      replayFromStep: vi.fn(),
      recordFlow: vi.fn().mockResolvedValue(recordedFlow),
    };
    const api = createPreloadApi(flows);

    const flow = await api.flows.recordFlow("apps/desktop/test-fixtures/login.html");

    expect(flows.recordFlow).toHaveBeenCalledWith("apps/desktop/test-fixtures/login.html");
    expect(flow).toEqual(recordedFlow);
  });
});
