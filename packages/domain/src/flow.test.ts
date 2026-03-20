import { describe, expect, it } from "vitest";
import { createEmptyFlow, stepKinds } from "./flow";

describe("flow domain", () => {
  it("creates a replayable empty flow", () => {
    const flow = createEmptyFlow("Login flow");
    expect(flow.name).toBe("Login flow");
    expect(flow.steps).toEqual([]);
    expect(stepKinds).toContain("click");
  });
});
