import { describe, expect, it, vi } from "vitest";

import type { FlowDraft } from "../ai/recordingMapper";

import { createFlowIpcHandlers } from "./flows";

describe("createFlowIpcHandlers", () => {
  it("records a target and maps it into a flow", async () => {
    const recording = [
      {
        type: "open" as const,
        url: "file:///login.html",
        screenshotPath: "/tmp/1-open.png",
        locatorCandidates: [],
      },
    ];
    const recordedFlow: FlowDraft = {
      id: "flow-recorded",
      name: "Recorded Flow",
      steps: [{ id: "step-1", kind: "open", name: "Open login.html", url: "file:///login.html" }],
    };
    const runtime = {
      record: vi.fn().mockResolvedValue(recording),
      replay: vi.fn(),
    };
    const launchRuntime = vi.fn().mockResolvedValue(runtime);
    const mapRecording = vi.fn().mockResolvedValue(recordedFlow);
    const handlers = createFlowIpcHandlers(
      {
        get: vi.fn(),
      },
      {
        executeFlow: vi.fn(),
        launchRuntime,
        mapRecording,
      },
    );

    const flow = await handlers.recordFlow("apps/desktop/test-fixtures/login.html");

    expect(launchRuntime).toHaveBeenCalledWith({ headless: false });
    expect(runtime.record).toHaveBeenCalledWith("apps/desktop/test-fixtures/login.html");
    expect(mapRecording).toHaveBeenCalledWith(recording);
    expect(flow).toMatchObject(recordedFlow);
    expect(flow.createdAt).toBeDefined();
    expect(flow.updatedAt).toBeDefined();
  });
});
