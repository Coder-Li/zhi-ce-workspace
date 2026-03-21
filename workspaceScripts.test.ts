import { describe, expect, it } from "vitest";

import pkg from "./package.json";

describe("workspace scripts", () => {
  it("exposes verify, desktop, and gateway scripts", () => {
    expect(pkg.scripts.verify).toBeDefined();
    expect(pkg.scripts["dev:desktop"]).toBeDefined();
    expect(pkg.scripts["dev:gateway"]).toBeDefined();
  });
});
