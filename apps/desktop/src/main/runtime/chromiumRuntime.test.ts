import { existsSync } from "node:fs";

import { describe, expect, it } from "vitest";
import { launchChromiumRuntime } from "./chromiumRuntime";

describe("chromiumRuntime", () => {
  it(
    "records URL context and screenshots for a controlled browser session",
    async () => {
      const runtime = await launchChromiumRuntime();
      const recording = await runtime.record("apps/desktop/test-fixtures/login.html");

      expect(recording[0]?.type).toBe("open");
      expect(recording[0]?.url).toContain("login.html");
      expect(recording[0]?.screenshotPath).toContain(".png");
      expect(existsSync(recording[0]?.screenshotPath ?? "")).toBe(true);
    },
    20000,
  );
});
