import { describe, expect, it } from "vitest";

import pkg from "./package.json";

describe("workspace scripts", () => {
  it("exposes verify, desktop, gateway, and desktop app scripts", () => {
    expect(pkg.scripts.verify).toBeDefined();
    expect(pkg.scripts["dev:desktop"]).toBeDefined();
    expect(pkg.scripts["dev:gateway"]).toBeDefined();
    expect(pkg.scripts["app:desktop"]).toBeDefined();
  });
});
