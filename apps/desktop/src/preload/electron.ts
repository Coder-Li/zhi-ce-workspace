import { contextBridge, ipcRenderer } from "electron";

import { createPreloadApi } from "./index";

const api = createPreloadApi({
  recordFlow(target) {
    return ipcRenderer.invoke("flows:recordFlow", target);
  },
  replayFromStep(flowId, stepId) {
    return ipcRenderer.invoke("flows:replayFromStep", { flowId, stepId });
  },
});

contextBridge.exposeInMainWorld("zhiCe", api);
