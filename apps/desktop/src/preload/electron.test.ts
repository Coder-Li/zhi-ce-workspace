import { beforeEach, describe, expect, it, vi } from "vitest";

const exposeInMainWorld = vi.fn();
const invoke = vi.fn();

vi.mock("electron", () => ({
  contextBridge: {
    exposeInMainWorld,
  },
  ipcRenderer: {
    invoke,
  },
}));

describe("electron preload bridge", () => {
  beforeEach(() => {
    exposeInMainWorld.mockReset();
    invoke.mockReset();
  });

  it("exposes record and replay flows APIs through contextBridge", async () => {
    await import("./electron");

    expect(exposeInMainWorld).toHaveBeenCalledWith(
      "zhiCe",
      expect.objectContaining({
        flows: expect.objectContaining({
          recordFlow: expect.any(Function),
          replayFromStep: expect.any(Function),
        }),
      }),
    );

    const api = exposeInMainWorld.mock.calls[0]?.[1];

    await api.flows.recordFlow("apps/desktop/test-fixtures/login.html");
    await api.flows.replayFromStep("flow-recorded", "step-2");

    expect(invoke).toHaveBeenNthCalledWith(
      1,
      "flows:recordFlow",
      "apps/desktop/test-fixtures/login.html",
    );
    expect(invoke).toHaveBeenNthCalledWith(
      2,
      "flows:replayFromStep",
      { flowId: "flow-recorded", stepId: "step-2" },
    );
  });
});
