import { app, BrowserWindow, ipcMain } from "electron";

import type { Flow } from "@zhi-ce/domain/src/flow";

import { createWindowConfig } from "./host/windowConfig";
import { createFlowIpcHandlers } from "./ipc/flows";

if (process.platform === "linux") {
  app.commandLine.appendSwitch("no-sandbox");
  app.commandLine.appendSwitch("disable-setuid-sandbox");
}

const flowStore = new Map<string, Flow>();
const flowHandlers = createFlowIpcHandlers({
  get(flowId) {
    return flowStore.get(flowId);
  },
});

function registerIpcHandlers() {
  ipcMain.removeHandler("flows:recordFlow");
  ipcMain.removeHandler("flows:replayFromStep");

  ipcMain.handle("flows:recordFlow", async (_event, target: string) => {
    const flow = await flowHandlers.recordFlow(target);
    flowStore.set(flow.id, flow);
    return flow;
  });

  ipcMain.handle(
    "flows:replayFromStep",
    async (_event, payload: { flowId: string; stepId: string }) =>
      flowHandlers.replayFromStep(payload.flowId, payload.stepId),
  );
}

async function createMainWindow() {
  const config = createWindowConfig({
    isPackaged: app.isPackaged,
    mainDirectory: __dirname,
    rendererUrl: process.env.ELECTRON_RENDERER_URL,
  });

  const window = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 1120,
    minHeight: 720,
    backgroundColor: "#efe3cf",
    autoHideMenuBar: true,
    webPreferences: {
      preload: config.preloadPath,
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (config.rendererTarget.kind === "url") {
    await window.loadURL(config.rendererTarget.value);
    return window;
  }

  await window.loadFile(config.rendererTarget.value);
  return window;
}

app.whenReady().then(async () => {
  registerIpcHandlers();
  await createMainWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
