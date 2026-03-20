import { describe, expect, it } from "vitest";

import { suggestRepair } from "./repairService";

describe("repairService", () => {
  it("suggests a direct assertion repair when the expected text is wrong", async () => {
    const suggestion = await suggestRepair({
      failureType: "assert",
      locator: { role: "button", name: "Submit" },
      observedText: "Welcome",
    });

    expect(suggestion.summary).toContain("assert");
    expect(suggestion.patch).toEqual({
      kind: "assert",
      assertion: { type: "textVisible", value: "Welcome" },
    });
  });
});
