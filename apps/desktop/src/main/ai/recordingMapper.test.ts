import { describe, expect, it } from "vitest";
import { mapRecordingToFlow } from "./recordingMapper";

describe("recordingMapper", () => {
  it("turns raw events into a structured flow draft", async () => {
    const flow = await mapRecordingToFlow([
      { type: "open", url: "https://example.test/login" },
      { type: "input", label: "Username", value: "lee" },
    ]);

    expect(flow.steps).toHaveLength(2);
    expect(flow.steps[0].kind).toBe("open");
  });
});
