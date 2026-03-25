import { describe, expect, it } from "vitest";

import { createWindowConfig } from "./windowConfig";

describe("createWindowConfig", () => {
  it("uses the dev server URL when Electron runs against the renderer server", () => {
    const config = createWindowConfig({
      isPackaged: false,
      mainDirectory: "/tmp/zhi-ce/out/main",
      rendererUrl: "http://127.0.0.1:5173",
    });

    expect(config).toEqual({
      preloadPath: "/tmp/zhi-ce/out/preload/electron.mjs",
      rendererTarget: {
        kind: "url",
        value: "http://127.0.0.1:5173",
      },
    });
  });

  it("falls back to the built renderer html when no renderer URL exists", () => {
    const config = createWindowConfig({
      isPackaged: true,
      mainDirectory: "/tmp/zhi-ce/out/main",
    });

    expect(config).toEqual({
      preloadPath: "/tmp/zhi-ce/out/preload/electron.mjs",
      rendererTarget: {
        kind: "file",
        value: "/tmp/zhi-ce/out/renderer/index.html",
      },
    });
  });
});
