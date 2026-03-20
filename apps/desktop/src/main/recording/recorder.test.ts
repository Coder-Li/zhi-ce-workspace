import { describe, expect, it } from "vitest";
import { launchChromiumRuntime } from "../runtime/chromiumRuntime";

describe("recorder", () => {
  it(
    "captures open, input, and click events from the controlled browser",
    async () => {
      const runtime = await launchChromiumRuntime();
      const recording = await runtime.record("apps/desktop/test-fixtures/login.html");
      expect(recording.map((event) => event.type)).toEqual(["open", "input", "input", "click"]);
    },
    20000,
  );
});
