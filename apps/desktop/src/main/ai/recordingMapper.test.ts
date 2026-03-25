import { describe, expect, it } from "vitest";
import { mapRecordingToFlow } from "./recordingMapper";

describe("recordingMapper", () => {
  it("turns raw events into replayable flow steps", async () => {
    const flow = await mapRecordingToFlow([
      {
        type: "open",
        url: "https://example.test/login",
        screenshotPath: "/tmp/1-open.png",
        locatorCandidates: [],
      },
      {
        type: "input",
        url: "https://example.test/login",
        screenshotPath: "/tmp/2-input.png",
        locatorCandidates: ["#username"],
        value: "lee",
      },
      {
        type: "click",
        url: "https://example.test/login",
        screenshotPath: "/tmp/3-click.png",
        locatorCandidates: ["#login-button"],
      },
    ]);

    expect(flow).toMatchObject({
      name: "Recorded login flow",
      steps: [
        {
          kind: "open",
          name: "Open login",
          url: "https://example.test/login",
        },
        {
          kind: "input",
          name: "Fill #username",
          locator: { selector: "#username" },
          value: "lee",
        },
        {
          kind: "click",
          name: "Click #login-button",
          locator: { selector: "#login-button" },
        },
      ],
    });
  });
});
